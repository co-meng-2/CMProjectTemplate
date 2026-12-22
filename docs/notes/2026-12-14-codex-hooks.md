Language: Korean
# codex-hooks 보고 (codex-cli 0.177.4, 2026-12-14)
Status: built
Now described in: `harness/plugin/herdr/orchestrator.md`, `harness/plugin/herdr/worker.md`

모든 시험은 scratch `CODEX_HOME`(임시 폴더, `auth.json` 복사본 + 최소 `config.toml`)에서 했고, 끝난 뒤 폴더째 지웠다(인증 복사본 포함).
실제 `~/.codex/config.toml`과 repo는 건드리지 않았다(확인: `scratchmkt`/`hooks.state` 0건, `~/.codex/hooks.json` 없음). 시험 터미널 t3x, t3y는 kill/rm 했다.

## 1. Codex hooks: 이벤트, 위치, 형식, 출력, trust, 비대화형 실행

- **있다.** `codex features list` → `hooks  stable  true`.
- **이벤트**(문서 https://learn.chatgpt.com/docs/hooks, developers.openai.com/codex/hooks에서 리다이렉트됨): `SessionStart`(matcher = source:
  `startup|resume|clear|compact|fork`), SessionEnd, PreToolUse, PermissionRequest, PostToolUse, Pre/PostCompact, SubagentStart/Stop,
  UserPromptSubmit, Stop, Interrupt, Pre/PostModelRequest.
- **위치**(문서): `$CODEX_HOME/hooks.json`(사용자), 신뢰된 프로젝트의 `.codex/hooks.json`, `config.toml`의 인라인 `[hooks]`, 시스템
  `%ProgramData%\OpenAI\Codex\hooks.json`, plugin(`hooks/hooks.json` 기본 또는 매니페스트 `hooks`).
  - 직접 확인: `config.toml`이 옆에 있어도 `$CODEX_HOME/hooks.json`은 읽힌다. 문서 요약에 있던 "옆에 config.toml이 없을 때만"은 이 버전에서 틀렸다.
- **형식**: Claude Code와 같다. `{"hooks":{"SessionStart":[{"matcher":"...","hooks":[{"type":"command","command":"...","timeout":10}]}]}}`.
- **stdin**(직접 받은 값): `{"session_id","transcript_path","cwd","hook_event_name":"SessionStart","model","permission_mode":"default","source":"startup"}`.
  `cwd`가 있으니 `guard.mjs`의 `projectsSession()`은 그대로 동작한다.
- **출력이 모델에 닿는 방식**(직접 확인): stdout 평문이 그대로 **developer 메시지**로 들어간다. rollout jsonl:
  `"role":"developer", ... "text":"SENTINEL-user: ..."`, `content_item_kinds:["hooks.additional_context"]`, provenance `{"type":"harness","hook":true}`.
  JSON `hookSpecificOutput.additionalContext`도 지원된다(문서). 약 2,500 토큰을 넘으면 파일로 빠지고 미리보기만 남는다(문서; `additionalContextLimit`로 조절).
  지금의 `orchestrator.md`(40줄)는 이 한도 안에 든다.
- **hook trust**:
  - 새 hook이나 바뀐 hook은 trust 전까지 **조용히 건너뛴다.** `codex exec`는 경고도 없이 `NONE`이었다(시험 H, 첫 시험).
  - TUI는 시작할 때 "Hooks need review / 1 hook is new or changed" 화면을 띄운다(1 Review, 2 Trust all and continue, 3 Continue without trusting). `/hooks`로도 볼 수 있다.
  - trust는 `config.toml`에 저장된다(직접 확인):
    ```toml
    [hooks.state.'C:\...\home\hooks.json:session_start:0:0']          # user hooks.json: 정의 해시만
    trusted_hash = "sha256:35aa..."
    [hooks.state."projects@scratchmkt:hooks/hooks.json:session_start:0:0"]   # plugin: 정의 + 내용 해시
    trusted_hash = "sha256:cfaa..."
    trusted_content_hash = "sha256:8542..."
    ```
  - **비대화형**: 한 번 trust된 hook은 `codex exec`에서도 돈다(시험 1, F). trust가 없을 때는 `--dangerously-bypass-hook-trust`(`codex`와
    `codex exec` 둘 다에 있음)로 그 실행만 돈다. 실행하면 `warning: ... Enabled hooks may run without review`가 찍힌다. 이 값은 설정 키가 아니다:
    `-c bypass_hook_trust=true`는 `Error: unknown configuration field`가 났고, profile 파일 안에 넣으면 "unrecognized setting"으로 무시됐다.
- **hc 아래 대화형**(직접 확인): `hc run --bg` 터미널의 `codex --no-daemon` TUI에서 trust한 뒤 물으니 답이 `HERON-PLUGIN`이었고, hook은 `HC_TERMINAL_ID=t3x`를 받았다.

## 2. plugin이 hooks를 실을 수 있나, harness/plugin 하나로 둘 다 되나

- **된다**(CLI에서 직접 확인). 시험한 plugin 구조는 harness와 같다: `.claude-plugin/plugin.json` + `.codex-plugin/plugin.json`(`hooks` 키 없음)
  + `hooks/hooks.json`(`node "${CLAUDE_PLUGIN_ROOT}/scripts/sentinel.mjs"`). 로컬 marketplace(`<root>/.agents/plugins/marketplace.json`)로 넣었다:
  `codex plugin marketplace add <root>`, 그다음 `codex plugin add projects@<mkt>`. 결과 `hook: SessionStart Completed`, 답 `PELICAN-PLUGIN`.
  - Codex는 `hooks/hooks.json`을 기본으로 찾는다(문서: "Codex discovers `hooks/hooks.json` by default when the ... manifest doesn't define `hooks`").
  - `${CLAUDE_PLUGIN_ROOT}`를 펼쳐 준다. env에는 `PLUGIN_ROOT`와 `CLAUDE_PLUGIN_ROOT` 둘 다 cache 경로로 들어왔다(직접 확인).
  - 실제 예: bundled `browser` plugin이 `.codex-plugin/plugin.json` 안에 `hooks`를 inline으로 둔다.
  - Codex용으로는 `.codex-plugin/plugin.json` 하나만 더 있으면 된다(`name`, `version`, `description`; 필요하면 `"skills": "./skills/"`).
- **큰 함정 두 가지**(직접 확인):
  1. **plugin은 복사본으로 돈다**: `~/.codex/plugins/cache/<mkt>/<plugin>/<version>/`. 원본 스크립트를 고쳐도 cache는 그대로였다(`grep -c HERON` = 0).
     `codex plugin add`를 다시 해야 갱신된다.
  2. **plugin hook의 `trusted_content_hash`는 plugin 폴더 전체에 걸린다**:
     - 스크립트를 고치면 trust가 풀렸다(시험 2, A).
     - hook과 무관한 `herdr/orchestrator.md`를 하나 추가해도 풀렸다(시험 D).
     - 원래 내용으로 되돌리면 다시 돌았다(시험 B, E).
     - 풀린 hook은 `hook: SessionStart Failed`로 끝나고 출력이 없다.

     그래서 harness plugin(skills, role text 포함)을 한 번 고칠 때마다 Codex에서 다시 trust해야 한다.

## 3. orchestrator와 worker를 role.mjs처럼 가를 수 있나

- `role.mjs`가 보는 것:
  - `HC_TERMINAL_ID`가 없으면 조용히 끝난다.
  - stdin의 `agent_type`이 있으면 subagent로 보고 끝난다.
  - `hc get <id> --json`에서 `parent != null` 또는 `labels.role == "worker"`이면 worker, 아니면 orchestrator다.
  - `guard.mjs`는 stdin `cwd`가 `C:\CM\Projects` 아래일 때만 계속한다.
- Codex hook에는 `HC_TERMINAL_ID`가 **들어온다**: exec 시험에서 `fake42`, hc 아래 TUI에서 `t3x`. stdin에 `cwd`도 있다. hook은 sandbox 밖에서 돌기 때문에
  `hc get`을 그대로 부를 수 있다. 그러니 `role.mjs`는 고치지 않아도 Codex에서 동작한다(실제 `role.mjs`를 Codex에서 돌린 시험은 하지 않았다. 구성 요소마다 따로 확인했다).
- 남은 점:
  - Codex subagent가 `SessionStart`를 일으키는지, 그때 stdin에 `agent_type`이 오는지는 확인하지 않았다. 문서상 subagent 쪽 필드는 SubagentStart/Stop 이벤트에 있다.
  - role text(`orchestrator.md`, `worker.md`)는 Claude 용어로 쓰여 있다. 예: "Agent tool", `-- claude --model ...` 실행 줄. Codex orchestrator가 worker를 띄울 실행 줄도 필요하다.

## 4. 증거(직접 실행)

| 시험 | 설정 | 결과 |
|---|---|---|
| exec, user hooks.json, trust 없음 | `codex exec` | hook 안 돎, `NONE` |
| exec, user hooks.json, bypass | `--dangerously-bypass-hook-trust` | `hook: SessionStart Completed`, rollout에 developer 메시지로 sentinel |
| exec, plugin(hooks/hooks.json), trust 없음 / bypass | 위와 같음 | `NONE` / `PELICAN-PLUGIN` |
| 대화형 TUI, hc 아래(t3x) | "Trust all" 뒤 질문 | `HERON-PLUGIN`, hook env `HC_TERMINAL_ID=t3x` |
| exec, plugin trust 뒤 | bypass 없음 | `HERON-PLUGIN` |
| plugin 스크립트 수정 / md 추가 + 재설치 | bypass 없음 | `SessionStart Failed`, `NONE` |
| 원래 내용으로 복구 | bypass 없음 | 다시 `HERON-PLUGIN` |
| user hooks.json trust(t3y), 외부 스크립트 수정 | bypass 없음 | 고치기 전 `KITE-USER`, 고친 뒤 `HAWK-USER` (trust 유지) |
| user hooks.json 정의 변경(timeout 10→12) | bypass 없음 | 건너뜀, `NONE` |

## 5. profile과 실행별 model, effort

- `-p, --profile <name>`은 `$CODEX_HOME/<name>.config.toml`을 기본 설정 위에 겹친다(`--help` 문구). 시험: `wk.config.toml`에
  `model_reasoning_effort = "high"`를 넣으니 배너가 `reasoning effort: high`였다. 옛 `[profiles.x]` 표 방식이 아니다.
- 실행마다: `-m <model>`, `-c model_reasoning_effort=<low|medium|high|xhigh|...>`. `-c`는 "Deprecated"라고 표시되지만 동작한다(배너 `medium`).
  기본값은 `~/.codex/config.toml`의 `model`, `model_reasoning_effort`다(지금 `gpt-6.3-astra`, `medium`).

## 권장 설계

**plugin hook 말고 사용자 `~/.codex/hooks.json`을 쓴다.** 이것이 저장소의 원본 스크립트를 직접 가리킨다. 이유:
- user hook의 trust는 정의 해시(`trusted_hash`)에만 걸린다. `role.mjs`, `orchestrator.md`, `worker.md`, skills를 고쳐도 trust가 유지된다(시험 G).
- cache 복사본이 아니어서 고친 내용이 다음 세션에 바로 반영된다.

1. `setup.py`가 쓰는 파일 `%USERPROFILE%\.codex\hooks.json`(원본: Projects repo의 예 `global/codex/hooks.json.in`, 설치 때 경로를 채운다):
   ```json
   {"hooks":{"SessionStart":[
     {"hooks":[{"type":"command","command":"node \"C:/CM/Projects/harness/plugin/scripts/role.mjs\"","timeout":10}]},
     {"matcher":"startup|resume","hooks":[{"type":"command","command":"node \"C:/CM/Projects/harness/plugin/scripts/check_remote.mjs\"","timeout":30}]}
   ]}}
   ```
   `role.mjs`는 `CLAUDE_PLUGIN_ROOT`를 쓰지 않고 `import.meta.url`로 `herdr/`를 찾는다. 그래서 그대로 쓸 수 있다.
   `check_remote.mjs`가 `CLAUDE_PLUGIN_ROOT`에 기대는지는 확인하지 않았다. 기댄다면 그 줄은 빼거나 경로를 넣어야 한다.
   - `hooks.json`의 내용(경로, 시간 제한)이 바이트 단위로 바뀌지 않게 쓴다. 바뀌면 trust가 다시 필요하다.
   - `config.toml`은 사용자가 쓰는 파일이므로 `setup.py`가 `[hooks]`를 직접 쓰지 않는다.
2. **사용자가 한 번 할 일**(컴퓨터마다, 그리고 `hooks.json`이 바뀔 때마다): herdr 밖에서 `codex`를 한 번 띄운다. "Hooks need review" 화면에서
   "Trust all and continue"(또는 `/hooks`)를 고른다. 그러면 `[hooks.state.'C:\Users\<u>\.codex\hooks.json:session_start:N:0']`가 저장된다.
   `setup.py`가 해시를 직접 계산해 쓰는 방법은 쓰지 않는다: 알고리즘이 문서에 없고 버전마다 바뀔 수 있다.
3. Codex 전용 role 문구:
   - `role.mjs`가 Codex 세션을 알아보게 한다. 예: stdin에 Codex만 주는 필드(`turn_id`나 `permission_mode`, 확인 필요)가 있거나,
     hook command에 인자 `--codex`를 붙인다.
   - 알아보면 `herdr/orchestrator.codex.md`처럼 Agent tool과 `claude` 실행 줄 대신 Codex 용어를 쓴 판을 낸다. 공통 내용은 한 파일에 두고 차이만 덧붙인다.
4. hc worker로 띄우는 Codex(비대화형 `codex exec`)는 trust가 이미 있으면 그대로 된다. trust가 없는 컴퓨터를 대비해 템플릿에
   `--dangerously-bypass-hook-trust`를 넣는 것은 권하지 않는다(아래 위험 참고).
5. Codex를 harness 스킬 공급원으로도 쓰려면 plugin(`.codex-plugin/plugin.json` + marketplace) 설치를 따로 둔다. 다만 거기에는 hook을 싣지 않는다.
   `.codex-plugin/plugin.json`에 hook을 막는 `"hooks"` 키를 둘지는 확인하지 않았다. 지금은 `hooks/hooks.json`이 있으면 자동으로 잡히므로,
   Codex용 plugin을 만든다면 이 중복을 꼭 시험한다.

## 위험

- **조용한 실패**: trust가 없거나 `hooks.json`이 바뀌면 hook을 경고 없이 건너뛴다(exec는 `hook:` 줄도 없다). 그러면 orchestrator가 role text 없이 시작한다.
  대책:
  - `setup.py`가 설치 뒤 `codex exec`로 sentinel 질의를 한 번 돌려 확인한다(예: role 파일에 확인용 단어를 둔다).
  - 또는 `config.toml`에 `hooks.json` 경로 키를 가진 `hooks.state` 항목이 있는지 검사한다.
- **plugin 경로를 쓰면**: 편집할 때마다 trust가 풀리고 cache 재설치가 필요하다. harness는 자주 바뀌므로 쓸 수 없다고 판단한다(시험 2, D).
- `--dangerously-bypass-hook-trust`를 상시로 쓰면 그 실행에서 켜진 **모든** hook(다른 plugin 것 포함)이 검토 없이 돈다.
- 문서는 plugin lifecycle hook을 "Codex desktop에서 수동 설치한 plugin"에서 지원한다고 적는다. CLI에서는 되지만 공식 보장은 아니다.
- Codex 0.177.x는 빠르게 바뀐다. 실제로 `plugin_hooks` feature는 이미 removed로 표시되고, `-c`는 deprecated다. 해시 형식이나 `hooks.state` 키 형식도 바뀔 수 있다.
- role text는 Claude 용어를 쓴다. Codex orchestrator가 그대로 받으면 없는 도구("Agent tool")를 언급하게 된다.
- `codex exec`는 approval이 `on-request`이면 승인 요청을 바로 거절한다(실행 중 경고로 확인). hc worker용 Codex에는 `-a never`나 그에 맞는 sandbox 설정이 필요하다(별도 과제).
