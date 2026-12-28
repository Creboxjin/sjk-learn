# 사이트 안에서 바로 답하게 하기 (선택, 유료)

기본은 무료 방식입니다. 질문을 정리해 방문자의 Claude를 새 탭에서 열며, 설치할 것이 없습니다. 아래는 로그인 없는 방문자에게도 사이트 안에서 답하고 싶을 때만 합니다. 답할 때마다 운영자에게 API 요금이 듭니다.

방문자의 질문은 `브라우저 → 이 중계 서버(Cloudflare) → Claude` 순서로 갑니다. 비밀 키는 중계 서버에만 있습니다. **키를 이 저장소, 채팅, 사이트 파일에 적지 마세요.**

1. [Claude Console](https://platform.claude.com)에서 결제 수단을 등록하고 API 키를 만듭니다. claude.ai 구독과는 요금이 따로입니다. [Spend limits](https://platform.claude.com/spending/spend-limits)에서 한 달 한도도 정해 두세요.
2. [Cloudflare](https://dash.cloudflare.com)에 가입하고 Workers & Pages에서 새 Worker를 만들 때 GitHub 저장소 가져오기를 고릅니다. `sjk-learn`을 고르고 이름은 `sjk-teacher`, 루트 디렉터리는 `chat`, 배포 명령은 `npx wrangler deploy`로 둡니다.
3. 만들어진 Worker의 Settings → Variables and Secrets에서 종류를 **Secret**으로 골라 `ANTHROPIC_API_KEY`에 키를 넣고 배포합니다.
4. Worker 주소(`https://sjk-teacher.….workers.dev`)를 열어 `"ready":true`가 보이는지 확인합니다.
5. 그 주소를 `js/config.js`의 `url`에 넣고 푸시하면 사이트 안에서 답하기 시작합니다.

## 비용 막기

`wrangler.toml`의 `DAILY_USD`(하루 금액), `PER_PERSON`(한 사람의 하루 횟수)로 정합니다. 하루 금액은 실제 사용량으로 세고, 진행 중인 답은 가장 비싼 경우로 미리 잡아 둡니다. 날짜는 한국 시간으로 바뀝니다.

## 남기는 것

질문과 답은 이 서버에 저장하지 않습니다. 횟수를 세려고 접속 주소를 되돌릴 수 없는 값으로 바꿔 두며, 다음 날 첫 질문이 올 때 지웁니다. Anthropic은 자체 정책에 따라 질문과 답을 보관합니다(이 모델은 30일 보관이 필요합니다).

## 고치기

수업을 고친 뒤에는 `node chat/make-lessons.mjs`로 `src/teacher.json`을 다시 만듭니다. 선생님의 말투와 규칙은 `js/teacher.js`에 있습니다. 무료 방식으로 되돌리려면 `js/config.js`의 `url`을 비웁니다.
