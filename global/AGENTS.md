# 사용자 전역 지침

이 파일은 `C:/CM/Projects` repo의 `global/AGENTS.md`에서 `python tools/setup.py`로 `~/.claude/CLAUDE.md`와 `~/.codex/AGENTS.md`에
설치된다. 설치된 파일을 직접 고치지 말고 repo의 원본을 고친 뒤 다시 설치한다(두 컴퓨터가 같은 파일을 쓴다). 공통 규칙은
`C:/CM/Projects/AGENTS.md`에 있다. 아래의 Claude 세션, Telegram 절과 그 세부(Stop hook 포함)는 Claude에만 해당한다.

## Claude 세션 띄우기와 Telegram (2026-12-01 확인, 2026-12-14 보완)
- Telegram을 받는 세션은 `claude-tg`로만 띄운다. Telegram 서버는 언제나 한 세션에만 있어야 한다.
- 내가(Claude가) **내 셸에서** 다른 세션을 띄울 때는 항상 `claude-fresh`(`~/.local/bin/claude-fresh.cmd`)나 `claude-tg`로 띄운다.
  - hc worker는 이 규칙 밖이다: `hc run`으로 그대로 띄운다.
  - Claude 세션 안에서는 herdr core를 절대 시작하거나 재시작하지 않는다(`hc server start`/`restart`): core는 그 셸의 `CLAUDE_*` 변수를 물려받고, 그 뒤의 모든 hc terminal이 그것을 물려받는다.
- Telegram 메시지를 받으면 답하기 전에 먼저 ❤ 반응을 단다(수신 확인).
- 이 절의 이유와 세부(Telegram 플러그인 설정, `claude-tg`/`claude-fresh`가 하는 일, Telegram 세션 교체, PowerShell의 `claude`/`codex`
  함수, `codex --tg`)와 응답 완료 알림(Stop hook): 다른 세션이나 Telegram을 다루기 전에 `C:/CM/Projects/docs/global-tools.md`를 읽는다.

## gdh (godot-hook: "(DEBUG)" 게임 창을 최소화하는 `loader.exe`)
- gdh는 **사용자가 프로젝트의 실행 단어(예: "쉘로 실행")로 직접 요청한 실행에만** 건드린다. 그 조건과 절차: `C:/CM/Projects/docs/global-tools.md` "gdh".
- 그 밖의 모든 실행(테스트, bake, 캡처, 에디터, 맵 자체 검사, 모든 worker, subagent, 병렬 세션)은 gdh를 멈추지도 시작하지도 않는다: 병렬 에이전트들이 서로 반대로 껐다 켜서 꺼진 채로 남은 적이 있다.
