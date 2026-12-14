Language: Korean
# 모델별 사용량·지능·장단점과 일의 종류별 분류 (2026-12-14, Fable 5.2 조사)
Status: built
Now described in: `AGENTS.md` "Model usage"

읽는 법: 숫자 뒤의 `[n]`은 맨 아래 "출처" 번호다. `[측정]`은 이 컴퓨터의 로그를 내가 직접 센 값, `[판단]`은 근거 숫자가 없는 내 판단이다.

## 0. 결론 먼저

1. **두 구독 모두 정액제다.** Claude는 `Ultra`(조직 유형 `claude_max`, 한도 등급 `default_claude_max_20x`, 추가 사용 꺼짐), Codex는 ChatGPT `pro`(API 키 없음)다 [L1][L2]. 그래서 돈은 더 나가지 않고, 실제 제약은 **주간 한도**다. Claude는 "전 모델 주간 한도 + Fable 전용 주간 한도"가 따로 있고 [5], Codex는 주간 한도 하나다 [L4].
2. **지금은 거의 전부 Claude에 몰려 있다.** 토큰 기준 Claude 6.57B(29일) 대 Codex 0.335B(18일), Codex는 약 5% [측정]. Codex 한도는 대부분 놀고 있다.
3. **제3자 지표(Artificial Analysis)로는 같은 등급에서 GPT 쪽이 과제당 비용이 훨씬 싸고 점수는 같거나 높다.** 예: Opus 5.5 high 52점 $3.46 대 GPT-6.3 Astra high 61점 $1.95; Sonnet 5.5 high 41점 $1.64 대 GPT-6.2 Sol high 55점 $0.56 [8][9]. Claude가 앞서는 곳은 문서형 지식 작업(AA-Briefcase), Fable의 엔지니어링 지수와 환각 억제, 출력 속도(약 2배)다.
4. **권고: 오케스트레이터가 어느 쪽이든, 일의 종류별 표(4절)에 따라 두 회사 모델을 모두 쓴다.** 코드 구현·디버깅·타당성 검토는 Codex 쪽으로 옮기고, Claude 전용 도구(Blender/godot-ai/Recraft MCP, `.claude/commands` 스킬, 아티팩트)와 사용자용 한국어 글, 맵·코스메틱 라인은 Claude에 둔다. 리뷰·비평은 **만든 쪽의 반대 회사**가 한다.
5. **단, 이 지표는 Godot/C#·이 프로젝트의 긴 규칙 파일을 측정한 것이 아니다.** 옮기기 전에 실제 작업 2~3개를 양쪽에 같은 brief로 시켜 비교하는 시험을 권한다(5절).

## 1. 모델 프로필

### 1.1 Claude (API 정가 [1], 사양 [2])

| 항목 | Fable 5.2 `claude-fable-5-2` | Opus 5.5 `claude-opus-5-5` | Sonnet 5.5 `claude-sonnet-5-5` | Haiku 5.5 `claude-haiku-5-5` |
|---|---|---|---|---|
| 입력 / 출력 ($/1M) | 8 / 40 | 4 / 20 | 2 / 10 | 0.10 / 0.50 (프롬프트 100K 초과 시 0.50 / 2.50) |
| 캐시 쓰기 5분 / 1시간 | 10 / 16 | 5 / 8 | 2.50 / 4 | 0.125 / 0.20 |
| 캐시 읽기 | 0.20 | 0.20 | 0.10 | 0.01 |
| fast mode | 16 / 80 | 8 / 40 | 없음 | 없음 |
| 컨텍스트 / 최대 출력 | 1M / 128K | 1M / 128K | 1M / 128K | 1M / 128K |
| 긴 컨텍스트 할증 | 없음 | 없음 | 없음 | 100K 초과 5배 |
| effort 단계 (API 기본) | low~max (high) | low~max (medium) | low~max (high) | low~max (medium) |
| 공식 속도 표기 | Moderate | Moderate | Fast | Fastest |
| 출력 속도 tok/s [8][9][10] | 106~108 | 108~115 | 138~153 | 222~254 |
| 공식 포지션 [2] | 까다로운 추론, 장기 에이전트 작업 | 장기 에이전트 코딩과 지식 작업, "기본값" | 속도와 지능의 균형 | 대량·지연 민감(분류, 추출, 라우팅) |

effort별 제3자 지표 (Intelligence Index / Engineering Index / 과제당 비용 $ / 과제당 분) [7][8][9][10]:

| effort | Fable 5.2 | Opus 5.5 | Sonnet 5.5 | Haiku 5.5 |
|---|---|---|---|---|
| low | 54 / 62 / 3.10 / 5.6 | 35 / 43 / 0.98 / 2.9 | 26 / 33 / 0.51 / 2.5 | 19 / 27 / 0.12 / 2.1 |
| medium | 56 / 65 / 3.80 / 6.7 | 48 / 54 / 2.45 / 6.8 | 31 / 37 / 0.78 / 3.6 | 25 / 32 / 0.34 / 4.0 |
| high | 62 / 70 / 9.08 / 15.4 | 52 / 58 / 3.46 / 9.0 | 41 / 46 / 1.64 / 6.7 | 30 / 37 / 0.66 / 6.4 |
| xhigh | 62 / 70 / 14.83 / 25.2 | 58 / 63 / 6.05 / 15.3 | 50 / 54 / 4.09 / 14.0 | 35 / 41 / 1.09 / 9.5 |
| max | 65 / 73 / 26.54 / 42.1 | 59 / 65 / 10.04 / 25.1 | 55 / 59 / 10.02 / 31.1 | 37 / 43 / 1.87 / 14.8 |

모델별 장단점:
- **Fable 5.2** 장점: 조사한 모델 중 지수 1위(65), Engineering 1위(73), 환각 억제 지표 AA-Omniscience 63~67로 압도적(Astra 38~45) [7]. Anthropic 자체 표에서 컴퓨터 사용 OSWorld 2.1 89.3%, 차트 인식 73.4%, 장기 작업 RLI 41.3% [6]. 단점: 과제당 비용이 Opus의 2.5배, Astra의 4~5배; 한 턴이 수 분~수십 분; **Fable 전용 주간 한도** [5]; high와 xhigh의 지수가 같다(62) → 기본은 high가 맞다. 사이버·생물·화학 질의는 하위 모델로 넘어가는 안전장치가 있다 [6](게임 작업과는 무관).
- **Opus 5.5** 장점: 문서형 지식 작업 Elo 최상위권(xhigh 1753, max 1790) [8], 출력 속도 빠름, 1M 컨텍스트 정가. 단점: **effort에 매우 민감**하다(medium 48 → xhigh 58). medium/high로 돌리면 같은 값의 Astra medium(57)보다 낮다.
- **Sonnet 5.5** 장점: 출력이 가장 빠른 축(145 tok/s), max에서 Terminal-Bench 65.2%·Briefcase 1805로 뛰어남 [9]. 단점: high 이하에서 급락(high 41, medium 31), 환각 지표 19~30으로 낮음. xhigh($4.09, 50점)는 Opus high($3.46, 52점)보다 비싸고 낮다 → **"그 외 전부 Sonnet"은 이 지표로는 효율적인 구간이 없다.**
- **Haiku 5.5** 장점: 가장 빠름(222+ tok/s), 가장 쌈. 단점: 지수 19~37, 환각 지표 2~12. 조회·추출 같은 기계적 일만.

### 1.2 Codex (API 정가 [3], 크레딧 [4], 사양 `~/.codex/models_cache.json` [L3])

| 항목 | `gpt-6.3-astra` (현재 기본) | `gpt-6.2-sol` | `gpt-6.2-astra` | `gpt-6.1-terra` | `gpt-reserve` |
|---|---|---|---|---|---|
| 입력 / 캐시 입력 / 출력 ($/1M) | 8 / 0.40 / 40 | 2 / 0.10 / 10 | 8 / 0.40 / 40 | 1 / 0.05 / 5 | 가격표에 없음 |
| Codex 크레딧 (1M당 입력/캐시/출력) | 200 / 10 / 1,000 | 50 / 2.5 / 250 | 200 / 10 / 1,000 | 25 / 1.25 / 125 | 없음 |
| 272K 초과 시 | 16 / 0.80 / 60 | 4 / 0.20 / 15 | 16 / 0.80 / 60 | 2 / 0.10 / 7.5 | - |
| fast | 2배 | 2배 (ultrafast 6배) | 2배 | 한도 2.5배 | 1.5배 |
| 컨텍스트 기본 / 최대 | 272K / 872K | 500K / 872K | 272K / 872K | 500K / 872K | 272K / 872K |
| effort 단계 (Codex 기본) | low, medium, high, xhigh, max, ultra, persistent (medium) | low~max, ultra (low) | low~max, ultra (low) | low~max, ultra (low) | low~max (medium) |
| 입력 | 글, 이미지, 오디오 | 글, 이미지 | 글, 이미지 | 글, 이미지 | 글, 이미지 |
| 출력 속도 tok/s | 57~61 | 63~67 | 미확인 | 61~67 | 미확인 |
| 공식 포지션 [11] | 가장 어려운 end-to-end 작업(목업→화면, 스토리보드에 맞춘 애니메이션) | 일상 코딩·글·계획 | 이전 세대 Astra | 명료한 글, 화면·이미지 이해, 컴퓨터 사용 | "빠르고 저렴한 에이전트 코딩"(목록에서 숨김, `visibility: hide`) |

1 크레딧 = $0.04로 API 정가와 정확히 비례한다(200 크레딧 = $8) [3][4]. 최대 출력 토큰은 찾지 못했다.

| effort | GPT-6.3 Astra | GPT-6.2 Sol | GPT-6.1 Terra |
|---|---|---|---|
| low | 43 / 49 / 0.39 / 0.9 | 41 / 44 / 0.18 / 1.6 | 29 / 35 / 0.07 / 1.2 |
| medium | 57 / 60 / 1.01 / 2.2 | 52 / 56 / 0.41 / 3.4 | 38 / 43 / 0.17 / 2.9 |
| high | 61 / 65 / 1.95 / 4.0 | 55 / 59 / 0.56 / 5.1 | 43 / 47 / 0.26 / 4.2 |
| xhigh | 62 / 66 / 2.74 / 5.7 | 56 / 60 / 0.65 / 6.1 | 45 / 49 / 0.40 / 6.5 |
| max | 64 / 68 / 6.13 / 12.3 | 57 / 61 / 1.01 / 10.2 | 51 / 55 / 0.96 / 14.9 |
| persistent | 63 / 67 / 18.53 / 22.8 | - | - |

(같은 열 순서: Intelligence / Engineering / 과제당 $ / 과제당 분) [7][8][9][10]

모델별 장단점:
- **gpt-6.3-astra** 장점: 지수 64로 Fable(65)과 사실상 동급인데 과제당 $6.13(Fable $26.54); high에서도 61점 $1.95, 4분. Terminal-Bench 4.1 64~67%로 Fable(60~62%)·Opus(56~60%)보다 높음 [7][8]. 단점: 환각 지표 38~45(Fable 63~67), Engineering 지수는 Fable보다 5점 낮음, 출력 속도 절반(60 tok/s), 기본 컨텍스트 272K(초과 시 2배 요금), low는 급락(43). `persistent`/`ultra`는 비용 3배 이상이거나 하위 에이전트를 스스로 띄운다.
- **gpt-6.2-sol** 장점: 값 대비 최고. high 55점 $0.56 — Sonnet 5.5 max(55점 $10.02)와 같은 점수를 1/18 값에 [9]. 컨텍스트 500K. 단점: 문서형 지식 작업 Elo가 낮음(1535 대 Sonnet 1630~1805), 환각 지표 38.
- **gpt-6.2-astra**: 이전 세대. 6.3과 값이 같으므로 새 작업에 쓸 이유가 없다. (이 컴퓨터의 과거 Codex 사용 90%가 이 모델 xhigh였다 [측정].)
- **gpt-6.1-terra** 장점: 가장 쌈(medium $0.17), 화면·이미지 이해와 컴퓨터 사용 용도로 포지션됨 [11]. 단점: 지수 29~51. 조회·기계적 수정·화면 확인용.
- **gpt-reserve**: 숨김 모델이고 가격·벤치마크가 없다. 쓰지 않는다.

주의: [7]~[10]의 effort별 표는 페이지의 값을 WebFetch의 요약 모델이 열 순서로 맞춰 옮긴 것이다. max와 low의 지수·비용은 페이지 요약문과 일치함이 확인됐고, 중간 단계는 순서 대응이다. 또한 OpenAI 발표문 원문(404)과 Terminal-Bench 과제당 비용 기사(403)는 직접 읽지 못해 쓰지 않았다.

### 1.3 조사에서 찾지 못한 것
- 한국어 글쓰기 품질, 긴 규칙 파일(`CLAUDE.md` 수준) 준수율, Godot/C# 성능을 모델별로 잰 자료: 없음. 4절의 해당 줄은 `[판단]`이다.
- Claude 구독 한도에서 모델별 소모 가중치, 현재 주간 사용률: 지원 문서에 없고 [5] 로컬 로그에도 없다. `/usage`로 사용자가 확인해야 한다.
- ChatGPT Pro가 $100/$200/$500 중 어느 단계인지 [12]: 로컬에는 `pro`로만 적혀 있다.

## 2. 이 컴퓨터의 실제 사용량 [측정]

### 2.1 Claude (`~/.claude/projects/**/*.jsonl`의 `message.usage`, 메시지 id로 중복 제거, 2026-11-16 ~ 12-14, 29일; 그 이전 로그는 없음)

| 모델 | 요청 수 | 출력 토큰 | 캐시 쓰기 | 캐시 읽기 | 전체 토큰 (비중) | API 정가 환산 (비중) |
|---|---|---|---|---|---|---|
| Opus 5.5 | 15,825 | 17.47M (56%) | 87.5M | 3,681M | 3.79B (58%) | 약 $1,523 (62%) |
| Sonnet 5.5 | 9,375 | 9.52M (31%) | 36.5M | 2,273M | 2.32B (35%) | 약 $414 (17%) |
| Fable 5.2 | 1,720 | 3.95M (13%) | 25.8M | 436M | 0.47B (7%) | 약 $503 (21%) |
| Haiku 5.5 | 16 | 0.05M | 0.2M | 0.1M | 0.0004B | $0.1 미만 |
| 합계 | 26,936 | 30.99M | 149.9M | 6,391M | 6.57B | 약 $2,440 |

- 환산은 캐시 쓰기를 5분 단가로 계산한 하한이다. 전부 1시간 단가면 약 $2,910.
- **Fable은 토큰의 7%인데 비용의 21%다.** 12월에는 Fable의 출력 비중이 22%(2.14M / 9.56M)로, 11월 8.5%에서 올랐다.
- Opus 출력의 84%는 Agent-tool 하위 에이전트(sidechain)에서, Sonnet 출력의 77%는 주 세션에서 나왔다.
- 프로젝트별로는 party-runner(두 드라이브의 `Godot-party-runner`)가 대부분이다.

### 2.2 Codex (`~/.codex/state_5.sqlite` `threads.tokens_used`, 2026-11-27 ~ 12-14, 18일)

| 모델 | 스레드 수 | 토큰 (캐시 포함) | 비중 |
|---|---|---|---|
| gpt-6.2-astra | 41 | 301.6M | 90% |
| gpt-6.2-sol | 12 | 23.3M | 7% |
| gpt-6.3-astra | 4 | 10.0M | 3% |
| gpt-6.1-terra | 2 | 0.13M | 0% |
| 합계 | 59 | 335.1M | |

- 세부 토큰은 `~/.codex/sessions/**/rollout-*.jsonl`의 `token_count` 이벤트에 있다(12월 2일 이후 24개 파일만 남음): 입력 45.2M 중 캐시 44.1M(98%), 출력 0.28M. API 환산 약 $36(이 표본). 같은 비율이면 전체 335M은 약 $270 [판단: 비례 추정].
- 남은 세션의 출력 토큰 84%가 `gpt-6.2-astra` `xhigh`였고, 24개 중 15개는 Claude Code가 띄운 것(`originator: Claude Code`)이다.
- **주간 한도 소모율 (rollout의 `rate_limits.primary`, 창 10,080분 = 7일):** 12-11에 gpt-6.2-astra xhigh 24.0M 토큰(API 환산 약 $18.7)으로 7% → 19%. 즉 그때는 주간 한도 100%가 API 환산 약 $156였다. 12-14에는 구독 기간이 새로 시작됐고(`chatgpt_subscription_active_start` 12-14, 한도 초기화 12-21) gpt-6.3-astra 10.0M 토큰(약 $6.05)을 쓰고도 0.0%다. 12-11의 비율이면 약 4%가 찍혀야 하므로 **12-14에 플랜 단계나 한도가 바뀐 것으로 보인다** [판단]. 지금 한도의 크기는 더 써 봐야 안다.

### 2.3 비교
- 토큰: Claude 6.57B 대 Codex 0.335B → Codex 4.9%.
- API 환산: Claude 약 $2,440(29일, 하루 약 $84) 대 Codex 약 $270(18일, 하루 약 $15).

## 3. 비용이 실제로 뜻하는 것

- 정액제이므로 "더 싼 모델"은 돈이 아니라 **한도를 덜 먹는 모델**이다. Codex는 크레딧이 API 단가에 비례하므로 [4] 과제당 비용표가 곧 한도 소모표다. Claude의 가중치는 공개돼 있지 않다.
- 한도 풀이 세 개다: Claude 전 모델 주간, Claude Fable 주간, Codex 주간. 한 풀에 몰아 쓰면 나머지는 버려진다.
- Claude 쪽 구독에는 월별 API 크레딧이 포함된다고 한다 [5](액수 미확인).

## 4. 일의 종류별 분류

"Claude 열"과 "Codex 열"은 그 회사 모델만 쓸 때의 선택, "둘 다 될 때"는 내 추천이다. effort는 괄호 안.

| 일의 종류 | Claude | Codex | 둘 다 될 때 | 이유 |
|---|---|---|---|---|
| 오케스트레이션 | Opus 5.5 (high) | gpt-6.3-astra (medium) | 먼저 띄운 쪽(결정됨) | Claude 쪽은 herdr 훅, 메모리, `.claude/commands` 스킬, 1M 컨텍스트 정가가 있다. Codex 쪽은 272K 기본. |
| 아키텍처·설계 | Opus 5.5 (xhigh) | gpt-6.3-astra (high) | 오케스트레이터 쪽이 쓰고 반대쪽이 검토 | 무승부: 지수는 Astra(61 대 58), 문서형 산출물 Elo는 Opus(1753 대 1643). 사용자가 Fable을 지명하면 Fable (high). |
| 타당성 검토 | Opus 5.5 (xhigh) | gpt-6.3-astra (high) | **Codex** | 읽고 판단하는 일. 61점 $1.95 4분 대 58점 $6.05 15분. 환각 지표는 같다(43). |
| 어렵거나 성능이 중요한 코드 (넷코드, 예측, 엔진) | Opus 5.5 (xhigh) | gpt-6.3-astra (high, 막히면 xhigh) | **Codex**, 반대쪽 리뷰 필수 | Engineering 65~66 대 63, 비용 1/3. 규칙(레이어, nullable)은 테스트가 잡는다. |
| 일반 구현 | Opus 5.5 (medium) | gpt-6.2-sol (high) | **Codex** | Sol high: Engineering 59, $0.56. Opus medium: 54, $2.45. Sonnet high는 46, $1.64로 둘 다에 밀린다. |
| 테스트 작성 | Opus 5.5 (medium) | gpt-6.2-sol (high) | **Codex** | 위와 같음. `docs/Testing.md`를 brief에 적는다. |
| 문서 수정 | Sonnet 5.5 (high) | gpt-6.2-sol (medium) | **Claude** | 문서 규칙이 `CLAUDE.md` 계열에 있고 한국어 문서(`docs/abilities`)가 섞여 있다 [판단]. 문서형 Elo도 Claude가 높다. |
| 기계적 수정·조회 (grep, 경로 일괄 변경) | Haiku 5.5 (medium) 또는 Sonnet 5.5 (low) | gpt-6.1-terra (medium) | 오케스트레이터 쪽 | 일이 작아 터미널을 새로 띄우는 비용이 더 크다. 값만 보면 Terra($0.17)가 가장 싸다. |
| 코드 리뷰·비평 | Opus 5.5 (xhigh) | gpt-6.3-astra (high) | **만든 쪽의 반대 회사** | 다른 계열 모델이 다른 실수를 잡는다 [판단]. 만든 모델의 결론은 주지 않고 diff만 준다. |
| 디버깅 | Opus 5.5 (xhigh) | gpt-6.3-astra (xhigh) | **Codex** | Terminal-Bench 4.1 66.7% 대 59.6%, $2.74 대 $6.05. |
| 시각 작업: Godot 이펙트·셰이더·텍스처 배선 | Opus 5.5 (xhigh) | gpt-6.3-astra (xhigh) + `godot-vfx-a` 플러그인 | **사용자 결정 필요**(아래) | Codex는 전용 VFX 플러그인이 있고 [L2] Astra가 "스토리보드에 맞춘 애니메이션"으로 포지션된다 [11]. 과거 결과물의 품질은 이 조사에서 보지 않았다. |
| 시각 작업: Blender, 3D, 릭 | Opus 5.5 (xhigh) | gpt-6.3-astra (xhigh), 헤드리스 스크립트로만 | **Claude** | Blender MCP와 godot-ai MCP가 Claude 설정에만 있다. Codex `config.toml`의 MCP는 `node_repl` 하나뿐이다 [L2]. |
| 시각 비평 (캡처를 레퍼런스와 대조) | Opus 5.5 (xhigh) | gpt-6.3-astra (medium) | **만든 쪽의 반대 회사** | 차트 인식 자체 표에서 Opus 64.4%, GPT-6 Astra 71.0%, Fable 73.4% [6](6.3이 아닌 이전 Astra 기준). 가장 좋은 눈은 Fable이지만 사용자 지명 때만. |
| 생성 이미지 | Recraft MCP (모델 무관) | Codex `imagegen` (GPT-Image-2) | **Recraft** (사용자 2026-12-13 규칙) | Recraft MCP는 Claude에만 연결돼 있다. Codex가 오케스트레이터일 때의 처리는 사용자 결정(아래). |
| 맵·레벨 제작 (`/vertsec`, `/pitch`, `/platform`) | Opus 5.5 (high) | gpt-6.3-astra (high) | **Claude** | 라인의 절차가 `.claude/commands`와 워크플로 문서에 묶여 있고 bake·캡처 도구를 계속 돌린다 [판단]. |
| 코스메틱 (`/cosmetic`) | Opus 5.5 (xhigh) | gpt-6.3-astra (xhigh) | **Claude** | Blender MCP와 측정 도구(`tools/CLAUDE.md`). |
| 사용자용 한국어 글 (보고, 아티팩트) | 오케스트레이터 모델 또는 Sonnet 5.5 (high) | gpt-6.1-terra (high) 또는 gpt-6.2-sol (medium) | **Claude** | 아티팩트 도구가 Claude 전용이다. 한국어 품질 비교 자료는 없다 [판단]. |
| 웹 조사 | Opus 5.5 (high) | gpt-6.2-sol (high) | **Codex** | 환각 지표: Sol 38, Opus high 42, Sonnet high 19. 값은 $0.56 대 $3.46. 결론은 맡긴 쪽이 원문으로 확인한다. Sonnet은 조사에 쓰지 않는다. |

effort에서 지킬 것:
- Opus 5.5는 판단이 필요한 일에 **xhigh**. medium은 일반 구현까지만.
- Sonnet 5.5를 xhigh 이상으로 올리지 않는다(Opus high가 더 싸고 높다).
- Fable 5.2의 기본은 **high**(xhigh와 지수가 같고 값은 1.6배).
- gpt-6.3-astra는 **medium 이상**(low는 43점). `max`, `ultra`, `persistent`는 Fable처럼 사용자가 말할 때만: `persistent`는 과제당 $18.53, `ultra`는 스스로 하위 에이전트를 띄워 "worker는 터미널을 띄우지 않는다"와 충돌한다.

## 5. 열린 질문: 오케스트레이터가 Claude일 때 Codex 모델에도 일을 주는가

용어: "교차 위임"은 Claude 오케스트레이터가 `hc run`으로 Codex 터미널을 worker로 띄우는 것(그 반대도)이다.

실제 예: 넷코드 수정 하나를 Opus 5.5 xhigh worker에게 주면 지표상 과제당 약 $6.05·15분, gpt-6.3-astra high worker에게 주면 약 $1.95·4분이고 Engineering 지수는 63 대 65다 [8]. 그리고 지금 Codex 주간 한도는 12-14 기준 0%다 [측정].

**추천: 교차 위임을 한다. 누가 오케스트레이터든 4절의 표 한 장을 따른다.**

이유:
1. 한도 풀이 따로다. Codex 풀의 95%가 놀고 있고, Claude는 하루 약 $84어치를 쓰고 있다.
2. 지표상 코드·디버깅·조사에서 GPT 쪽이 과제당 1/3~1/6 값에 같거나 높은 점수다.
3. 만든 쪽과 다른 회사 모델이 리뷰하면 같은 계열의 같은 맹점을 피한다 [판단].
4. Codex가 오케스트레이터일 때 Claude에만 있는 것(Blender/Recraft MCP, 스킬 라인, Fable)을 쓰려면 어차피 교차 위임이 필요하다.

"예"일 때 바뀌는 것과 비용:
- Codex는 `CLAUDE.md`를 읽지 않고 `AGENTS.md`만 읽는다(`docs/Codex.md`). 공용 규칙이 `AGENTS.md`에서도 읽혀야 한다. brief에 이미 worker 역할 글이 들어가므로 brief 형식은 그대로 된다.
- Codex worker에게 godot-ai/Blender MCP가 필요한 일은 주지 않는다(또는 `~/.codex/config.toml`에 MCP를 추가한다: 사용자 결정).
- hc에서 Codex는 `--no-daemon`으로 띄워야 한다(hc 스킬 문서).
- 오케스트레이터의 검증 부담은 같다(보고서와 diff를 읽고 검사를 다시 돌린다).
- Claude 주간 한도 소모가 줄고 Codex 한도 소모가 는다. Codex 한도가 차면 표의 Claude 열로 돌아간다.

"아니오"(각자 자기 회사 모델만)일 때: 규칙이 단순해지고 `AGENTS.md` 이중 관리가 줄지만, Codex 한도는 Codex로 시작한 날에만 쓰이고, Codex 오케스트레이터는 Blender·Recraft·Fable을 못 쓴다.

먼저 할 시험(권고): 이 지표는 이 프로젝트를 잰 것이 아니므로, 실제 작업 3개(넷코드 수정 1, 일반 구현 1, 버그 1)를 같은 brief로 양쪽에 시켜 결과·시간·한도 소모율을 비교한 뒤 표를 확정한다. 시험 전까지 4절의 "Codex" 추천은 가설이다.

사용자가 정해야 하는 것:
1. **교차 위임 예/아니오** (추천: 예).
2. **Godot 이펙트·셰이더 제작을 Codex로 되돌릴지.** 12-13에 Claude Opus로 옮긴 이유를 나는 모른다. 품질 불만이었다면 Claude에 두고, 아니었다면 Codex gpt-6.3-astra xhigh + 반대쪽 비평을 추천한다.
3. **Codex가 오케스트레이터일 때 생성 이미지:** Recraft를 쓰는 Claude worker에게 넘길지(추천, 규칙 유지), Codex `imagegen`을 허용할지.
4. **Astra의 `max`/`ultra`/`persistent`를 Fable처럼 사용자 지명 전용으로 둘지** (추천: 예).

## 6. 이 보고서와 함께 낸 것
- `.herd/model-usage.section.md`: draft의 "Model usage" 절을 바꿀 영어 문안. 위 1, 3, 4번은 추천대로 가정하고 썼고, 2번(Godot 이펙트·셰이더)은 사용자가 정할 때까지 Claude에 둔 것으로 썼다. draft의 "Codex: banned" 절은 내 범위 밖이라 손대지 않았는데, 그 절의 금지 문장은 이제 사실이 아니다.

## 출처
- [1] Claude API 가격: https://platform.claude.com/docs/en/about-claude/pricing
- [2] Claude 모델 개요: https://platform.claude.com/docs/en/about-claude/models/overview
- [3] OpenAI API 가격: https://developers.openai.com/api/docs/pricing
- [4] Codex 크레딧 요율표: https://help.openai.com/en/articles/20001106-codex-rate-card
- [5] Claude Max 플랜 사용량: https://support.claude.com/en/articles/11049741
- [6] Claude Fable 5.2 소개(Anthropic 자체 벤치마크): https://www.anthropic.com/claude/fable
- [7] Artificial Analysis, GPT-6.3 Astra 대 Fable 5.2: https://artificialanalysis.ai/models/comparisons/gpt-6-3-astra-vs-claude-fable-5-2
- [8] 같은 곳, GPT-6.3 Astra 대 Opus 5.5: https://artificialanalysis.ai/models/comparisons/gpt-6-3-astra-vs-claude-opus-5-5
- [9] 같은 곳, GPT-6.2 Sol 대 Sonnet 5.5: https://artificialanalysis.ai/models/comparisons/gpt-6-2-sol-vs-claude-sonnet-5-5
- [10] 같은 곳, GPT-6.1 Terra 대 Haiku 5.5: https://artificialanalysis.ai/models/comparisons/gpt-6-1-terra-vs-claude-haiku-5-5
- [11] Codex 모델 안내: https://learn.chatgpt.com/docs/models
- [12] Codex 가격·플랜: https://learn.chatgpt.com/docs/pricing.md
- [L1] `~/.claude.json` `oauthAccount` (`planDisplayName`, `organizationType`, `organizationRateLimitTier`, `hasExtraUsageEnabled`)
- [L2] `~/.codex/auth.json` (`auth_mode: chatgpt`, id 토큰의 `chatgpt_plan_type`), `~/.codex/config.toml`
- [L3] `~/.codex/models_cache.json` (2026-12-14 수집, 클라이언트 0.177.4)
- [L4] `~/.codex/sessions/**/rollout-*.jsonl`의 `token_count` 이벤트 (`rate_limits`)
- 집계 스크립트: `C:\Users\wo248655\AppData\Local\Temp\claude\s\186628861114\scratchpad\cu.py` (Claude), `C:\Users\wo248655\AppData\Local\Temp\claude\s\186628861114\scratchpad\xu.py` (Codex)
