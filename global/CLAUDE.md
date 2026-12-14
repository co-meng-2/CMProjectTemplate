# 사용자 전역 지침

이 파일은 `C:/CM/Projects` repo의 `global/CLAUDE.md`에서 `python tools/setup.py`로 설치된다. `~/.claude/CLAUDE.md`를 직접 고치지 말고
repo의 원본을 고친 뒤 다시 설치한다(두 컴퓨터가 같은 파일을 쓴다).

## Temporary: until C:/CM/Projects/CLAUDE.md is live
이 절은 `C:/CM/Projects/CLAUDE.md`(지금은 `CLAUDE.draft.md`)가 실제로 적용되면 그쪽으로 옮기고 여기서 지운다.

- 항상 한국어로 대답할 것. (코드, 명령어, 파일 경로, 고유 기술 용어는 원문 그대로 유지)

### 질문과 인터뷰 (`interview-me` 스킬, 2026-11-22)
- 오타 수정, 단순 조회, 지시가 명확한 작업은 질문 없이 바로 수행한다.
- 요청에 상위 목표(Why), 대상(Who), 완료 기준(Success), 제약 조건(Constraint) 중 하나라도 빠져 있어서 방향이 달라질 수 있다면, 계획·코드 작성 전에 반드시 `interview-me` 스킬을 먼저 실행한다. (살아 있는 사용자가 필요하다: `/loop`, 예약 실행 등 비대화형 실행에서는 인터뷰 대신 빠진 점을 blocker로 보고한다.)
- 인터뷰로 의도가 확정되면(사용자의 명시적 "예") 목표(Why)와 하지 않을 것(Out of scope)을 파일로 저장하고(기본 위치: 프로젝트의 `docs/intent/<topic>.md`), 새 세션에서 깔끔하게 구현할 수 있도록 그 자리에서 턴을 멈춘다.

## Claude 세션 띄우기와 Telegram (2026-12-01 확인, 2026-12-14 보완)
- Telegram 플러그인은 전역에서 꺼져 있다(`~/.claude/settings.json`의 `telegram@claude-plugins-official: false`). 켜진 플러그인은 `--channels`와 상관없이 모든 세션에서 자기 서버(`bun server.ts`)를 띄우고, 한 봇에 서버가 둘이면 사용자 메시지가 사라지거나 여러 번 온다.
- Telegram을 받는 세션은 `claude-tg`(`~/.local/bin/claude-tg.cmd` = `claude --settings ~/.claude/telegram-on.json --channels plugin:telegram@claude-plugins-official <인자>`)로만 띄운다. 예: `claude-tg --dangerously-skip-permissions`. Telegram 서버는 언제나 한 세션에만 있어야 한다.
- 내가(Claude가) **내 셸에서** 다른 세션을 띄울 때는 항상 `claude-fresh`(`~/.local/bin/claude-fresh.cmd`)나 `claude-tg`로 띄운다. 내 셸에서 그냥 `claude`를 띄우면(`wt new-tab`을 거쳐도) `CLAUDECODE`, `CLAUDE_CODE_CHILD_SESSION`, `CLAUDE_CODE_MESSAGING_*` 등 `CLAUDE_*` 변수를 물려받아 자식 세션이 되고, `~/.claude/sessions/<pid>.json`을 남기지 않아 `ListAgents`/`SendMessage`로 찾을 수 없다. 두 스크립트는 이 변수들을 비우고 실행한다.
  - hc worker는 이 규칙 밖이다: hc가 herdr core의 환경(내 셸이 아니다)에서 띄우므로 `hc run`으로 그대로 띄운다.
  - Claude 세션 안에서는 herdr core를 절대 시작하거나 재시작하지 않는다(`hc server start`/`restart`): core는 그 셸의 `CLAUDE_*` 변수를 물려받고, 그 뒤의 모든 hc terminal이 그것을 물려받는다.
- Telegram 세션을 교체할 때(버전 업데이트 등): 새 탭에서 `claude-tg --dangerously-skip-permissions --resume <이전 세션 id> --fork-session "<인수인계 지시>"`로 띄우고, 새 세션이 Telegram으로 인사한 것을 확인한 뒤에야 이전 세션은 자기 Telegram 서버(자식 `bun` 두 개)만 끄고 대비용으로 남는다. 새 세션이 안정되면 이전 세션을 닫는다.
- Telegram 메시지를 받으면 답하기 전에 먼저 ❤ 반응을 단다(수신 확인).
- `claude-tg.cmd`와 `claude-fresh.cmd`는 repo의 `global/bin/*.cmd.in`에서 설치 때 만들어진다(그 컴퓨터의 `claude.exe` 경로가 들어간다). 손으로 고치지 않는다.

## 응답 완료 알림 (Stop hook)
- `~/.claude/settings.json`의 Stop hook이 `~/.claude/notify.ps1`을 실행해 Windows 알림("[<폴더 이름>] 응답 완료")을 띄운다. 알림을 누르면 그 세션의 터미널 창이 앞으로 온다. 원본은 repo의 `global/notify.ps1`이다.

## gdh (godot-hook: "(DEBUG)" 게임 창을 최소화하는 `loader.exe`)
- gdh는 **사용자가 프로젝트의 실행 단어(예: "쉘로 실행")로 직접 요청한 실행에만** 건드린다. 그리고 컴퓨터 표(`C:/CM/Projects/ComputerEnvironments.md`)에서 이 컴퓨터의 gdh 행이 loader를 적고 있을 때만이다(그 행이 감싸는 스크립트도 적는다): 그 실행 전에 끄고, 실행이 끝나면 다시 켠다(`loader`가 돌고 있지 않을 때만 숨김으로 시작). 그 행이 없다고 하면 gdh 단계는 건너뛴다.
- 그 밖의 모든 실행(테스트, bake, 캡처, 에디터, 맵 자체 검사, 모든 worker, subagent, 병렬 세션)은 gdh를 멈추지도 시작하지도 않는다: 병렬 에이전트들이 서로 반대로 껐다 켜서 꺼진 채로 남은 적이 있다.
- gdh가 최소화한 창은 렌더 간격이 달라진다: 시간 측정 보고에는 gdh가 돌고 있었는지 적는다.
