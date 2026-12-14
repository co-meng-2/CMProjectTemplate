# 사용자 전역 지침

이 파일은 `C:/CM/Projects` repo의 `global/AGENTS.md`에서 `python tools/setup.py`로 `~/.claude/CLAUDE.md`와 `~/.codex/AGENTS.md`에
설치된다. 설치된 파일을 직접 고치지 말고 repo의 원본을 고친 뒤 다시 설치한다(두 컴퓨터가 같은 파일을 쓴다). 공통 규칙은
`C:/CM/Projects/AGENTS.md`에 있다. 아래의 Claude 세션, Telegram, Stop hook 절은 Claude에만 해당한다.

## Claude 세션 띄우기와 Telegram (2026-12-01 확인, 2026-12-14 보완)
- Telegram 플러그인은 전역에서 꺼져 있다(`~/.claude/settings.json`의 `telegram@claude-plugins-official: false`). 켜진 플러그인은 `--channels`와 상관없이 모든 세션에서 자기 서버(`bun server.ts`)를 띄우고, 한 봇에 서버가 둘이면 사용자 메시지가 사라지거나 여러 번 온다.
- Telegram을 받는 세션은 `claude-tg`(`~/.local/bin/claude-tg.cmd` = `claude --settings ~/.claude/telegram-on.json --channels plugin:telegram@claude-plugins-official <인자>`)로만 띄운다. 예: `claude-tg --dangerously-skip-permissions`. Telegram 서버는 언제나 한 세션에만 있어야 한다.
- 내가(Claude가) **내 셸에서** 다른 세션을 띄울 때는 항상 `claude-fresh`(`~/.local/bin/claude-fresh.cmd`)나 `claude-tg`로 띄운다. 내 셸에서 그냥 `claude`를 띄우면(`wt new-tab`을 거쳐도) `CLAUDECODE`, `CLAUDE_CODE_CHILD_SESSION`, `CLAUDE_CODE_MESSAGING_*` 등 `CLAUDE_*` 변수를 물려받아 자식 세션이 되고, `~/.claude/sessions/<pid>.json`을 남기지 않아 `ListAgents`/`SendMessage`로 찾을 수 없다. 두 스크립트는 이 변수들을 비우고 실행한다.
  - hc worker는 이 규칙 밖이다: hc가 herdr core의 환경(내 셸이 아니다)에서 띄우므로 `hc run`으로 그대로 띄운다.
  - Claude 세션 안에서는 herdr core를 절대 시작하거나 재시작하지 않는다(`hc server start`/`restart`): core는 그 셸의 `CLAUDE_*` 변수를 물려받고, 그 뒤의 모든 hc terminal이 그것을 물려받는다.
- Telegram 세션을 교체할 때(버전 업데이트 등): 새 탭에서 `claude-tg --dangerously-skip-permissions --resume <이전 세션 id> --fork-session "<인수인계 지시>"`로 띄우고, 새 세션이 Telegram으로 인사한 것을 확인한 뒤에야 이전 세션은 자기 Telegram 서버(자식 `bun` 두 개)만 끄고 대비용으로 남는다. 새 세션이 안정되면 이전 세션을 닫는다.
- Telegram 메시지를 받으면 답하기 전에 먼저 ❤ 반응을 단다(수신 확인).
- `claude-tg.cmd`와 `claude-fresh.cmd`는 repo의 `global/bin/*.cmd.in`에서 설치 때 만들어진다(그 컴퓨터의 `claude.exe` 경로가 들어간다). 손으로 고치지 않는다.
- PowerShell에서는 `claude`와 `codex`가 repo의 `global/powershell/launchers.ps1` 함수다(2026-12-14, 사용자 요청): `--tg` = Telegram 켜기(`claude-tg`와 같음), `--yolo` = 모든 권한(Claude `--dangerously-skip-permissions`, Codex `--dangerously-bypass-approvals-and-sandbox`). `claude`는 언제나 `claude-fresh`처럼 `CLAUDE_*` 변수를 비우고 띄운다. `codex`는 herdr 터미널 안(`HC_TERMINAL_ID`가 있을 때)에서 `--no-daemon`을 붙인다: 공용 데몬 위에서는 셸 명령과 hook이 데몬의 환경을 받아 자기 hc 터미널을 모르고, role hook이 비고 `hc run`이 부모를 남기지 않았다(2026-12-14). cmd, Git Bash, `hc run` 줄에는 적용되지 않는다.
- `codex --tg`(2026-12-14): Claude `--tg`처럼 지금 띄운 대화형 Codex 세션이 Telegram을 받는다. repo의 `harness/codex-telegram/src/relay.js`가 옆에서 숨어 돌며 폰 메시지를 `codex queue`로 그 세션에 넣고(터미널에도 보인다), Codex는 MCP 도구 `telegram_notify`로 답한다(안 부르면 relay가 그 차례의 마지막 답을 보낸다). 봇은 Claude와 같은 봇이라 한 번에 하나만: Claude Telegram 서버가 돌면 `codex --tg`가, Codex relay가 돌면 `claude --tg`가 거부된다. codex를 끄면 relay도 끝난다.

## 응답 완료 알림 (Stop hook)
- `~/.claude/settings.json`의 Stop hook이 `~/.claude/notify.ps1`을 실행해 Windows 알림("[<폴더 이름>] 응답 완료")을 띄운다. 알림을 누르면 그 세션의 터미널 창이 앞으로 온다. 원본은 repo의 `global/notify.ps1`이다.

## gdh (godot-hook: "(DEBUG)" 게임 창을 최소화하는 `loader.exe`)
- gdh는 **사용자가 프로젝트의 실행 단어(예: "쉘로 실행")로 직접 요청한 실행에만** 건드린다. 그리고 컴퓨터 표(`C:/CM/Projects/ComputerEnvironments.md`)에서 이 컴퓨터의 gdh 행이 loader를 적고 있을 때만이다(그 행이 감싸는 스크립트도 적는다): 그 실행 전에 끄고, 실행이 끝나면 다시 켠다(`loader`가 돌고 있지 않을 때만 숨김으로 시작). 그 행이 없다고 하면 gdh 단계는 건너뛴다.
- 그 밖의 모든 실행(테스트, bake, 캡처, 에디터, 맵 자체 검사, 모든 worker, subagent, 병렬 세션)은 gdh를 멈추지도 시작하지도 않는다: 병렬 에이전트들이 서로 반대로 껐다 켜서 꺼진 채로 남은 적이 있다.
