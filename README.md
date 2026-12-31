# ohsorry-data

오소리 정적 데이터 파이프라인 — supabase 덤프본과 파생 자산을 **Cloudflare R2 + Worker(`data.iidx.in`)** 로 서빙해 supabase egress 를 줄인다. (2026-08-04 jsdelivr 에서 이전 — 아래 §서빙 참고. 이 repo 는 코드 전용이며 현재 데이터 정본은 R2, 유저·이력 복구용 백업은 R2 스냅샷이다. 과거 git 데이터 이력은 보존한다.)

> ⚠️ **자동 생성 — 직접 편집 금지.** ohSorryAdmin `scripts/dump-data-repo.js` 가 supabase 에서 덤프.

## 구조
- `user/{iidx_id}.json` — 유저별 데이터. `{ _v, user, radars, osPattern, persona, spPersona, reachNps, spReachNps, dp[], sp[] }` + RPC 성공 시 `dpRecent`·`spRecent`(최근 92일 갱신 이력).
  - `spReachNps` = SP 건반·스크 도달 NPS와 레벨 9-12 대역. 실패 시 이전 값을 보존한다. 구현·배포 완료: [공통 페이즈](../docs/phases/phase-sp-reach-nps-20261122/README.md).
  - dp/sp = **슬림 score row** `{ song_id, diff, lamp, ex_score, played_version, date, bp, note_count }` — 원본에 없는 필드는 생략한다. 곡메타(title/textage_song_id/series_no/ac/legen)는 중복 제거하고 아래 `songs.json` 으로 분리. 웹이 `song_id` 로 조인.
  - persona = **DP 성향 리포트** `{ head, oneLiner, prose, report, tags[], nCharts, _v, i18n }` — 웹훅 덤프 시 [persona-lib.mjs](.github/scripts/persona-lib.mjs) 가 gist 해석엔진(persona.js/calcWeakness.js)으로 즉시 생성. `i18n`은 ja/en의 head·report이며 `spPersona`도 같은 리포트 구조다. 표기용: head=헤드라인 한 줄, prose=서사 요약(X/OG 카드 ≤200자), report=상세 리포트 전문(🎯🎲⚡🛠✋📝). 생성 함수는 표본 30차트 미만이면 null을 반환하지만, 덤프는 null·생성 실패 시 R2 이전값을 보존한다. 이전 상태 조회까지 실패하면 덤프를 중단한다.
- `hist/{iidx_id}.json` — **값·자연키 기준 복원용 점수 이력**(git 에 없음 · R2 전용). `scores` 전 행을 명시 필드 배열형으로 담지만 `score_id` 는 정렬에만 쓰고 저장하지 않아 DB 행을 식별자까지 무손실 복원할 수는 없다:
  `[[song_id, diff, lamp, ex_score, played_version, date, date_kst, play_style, bp, note_count], ...]`. 현재 생성본은 10열이며 과거 8열 본문이 남아 있을 수 있다. DBR(`played_version=-10`) 포함.
  - `user/` 의 dp/sp 는 "곡별 최신 1행 · 슬림"이라 `iidx_id`·`date_kst`·`play_style` 이 없어 **supabase 복원이 안 된다.** hist 는 해당 값과 자연키 기준 복원 원본이다([덤프 구현](.github/scripts/dump-user.mjs)). `score_id` 까지 보존하는 별도 DBR history 형식은 [dbr-history.mjs](.github/scripts/dbr-history.mjs) 에 정의돼 있다.
  - 소비처: 웹 `fetchChartScoreHistory`(랭킹모달 점수추이). `user/` 에 합치지 않은 건 카드 첫 로딩에 매번 딸려오면 느려지기 때문.
  - DBR 행도 담지만 웹 `fetchDbrScores`는 공개 CDN의 `dbr/{ID}.json`에 있는 scores를 읽는다. DBR 저장 요청은 Supabase 저장 후 같은 요청에서 R2 사본을 갱신한다. DBR 쓰기가 `users` 웹훅을 안 깨워 다음 업로드 전까지 hist에 안 들어오기 때문에 hist 대신 별도 dbr 사본을 사용한다.
  - **`.gitignore` 대상** — 전 유저 44.5MB 라 커밋하면 이미 219MB 인 `.git` 을 다시 부풀린다. 롤백은 git 이 아니라 R2 스냅샷([snapshot-r2.mjs](.github/scripts/snapshot-r2.mjs))이 맡는다.
  - 갱신은 **변경분만** — 덤프 때 (행수, 최신 `date`) 프로브로 R2 현재본과 대조해 같으면 `scores` 전체 재조회를 건너뛴다. 매번 전체를 읽으면 덤프 1회 supabase 읽기가 +94% 늘어난다(실측 2026-08-09).
  - `user.sp_star`는 소수 둘째 자리까지 저장한다(2026-11-30, `4049c2df3`).
  - `persona.layoutProfile`은 배치 16축의 `{key,label,mean,n}`을 담는다. 표본 미달 축은 null이며 CN 6축은 제외한다.
- `best/{ID}.json` — hist에서 생성하는 채보×버전 최고값. `dp`·`sp`에 slimRow 8필드와 희소 flags를 담고 `histRevision`은 진단용이다.
- `snapshot/daily/YYYY-MM-DD.tar.gz` · `snapshot/monthly/YYYY-MM.tar.gz` — **백업**(git 에 없음 · R2 전용). `user/` + `hist/` + 루트 JSON 을 한 덩어리로 압축. 보존 **일별 30 + 월별 12**.
  - **R2 는 객체 버저닝이 없다** → git 데이터 커밋은 2026-08-09 에 중단했으며, 현재 유저·이력 데이터의 롤백은 R2 스냅샷으로 한다. 월별만으로는 최대 한 달치를 잃으므로 일별이 필수.
  - ⚠️ **sanity check 후에만 생성** — 유실은 스냅샷으로 복구되지만 오염은 오염을 굳힌다. 직전 스냅샷 대비 유저 수·이력 행수·persona 보유 인원이 5% 넘게 줄면 만들지 않고 실패로 알린다(persona 37명 유실 전례).
  - ⚠️ **Worker 허용키가 아니다** — `data.iidx.in` 으로 서빙되지 않는다(백업이지 컨텐츠가 아니다). 접근은 wrangler/REST 로만.
  - `snapshot/index.json` = 회차별 통계(유저 수·이력 행수·persona 보유·용량). 다음 회차 sanity check 의 기준선.
- `songs.json` — 곡 마스터(공유) `[{ song_id, title, ac, legen, textage_song_id, series_no }]`. 웹 `getSongsCache` 가 supabase 대신 이걸 읽음. cron(`*/30 * * * *`, 30분) 갱신. 일일 전체 재생성(`5 18 * * *`, KST 03:05)과 수동 실행에도 포함되며, `dump-user`가 누락 신곡을 감지하면 [refresh-missing-songs.mjs](.github/scripts/refresh-missing-songs.mjs)로 즉시 갱신한다.
- `users-list.json` — 전 유저 목록(웹 `fetchAllUsers` 출력). **실시간 갱신은 webhook 덤프(dump-user)가 R2 에 증분 병합**([merge-user-into-list.mjs](.github/scripts/merge-user-into-list.mjs))으로 담당하고, supabase 전체 재생성은 **1일 1회 cron**(정합성 보정 — 삭제 유저 정리·증분 누락 복구)이다. 증분의 베이스는 git 이 아니라 **R2 현재본**이라, 증분 갱신이 누적된다. 같은 생산자가 `users-list-slim.json`(검색용 iidx_id·dj_name·star·r_star 4키)도 생성·업로드한다.
- `version.json` — 로컬 전체 덤프 타임스탬프 + 유저 수. 현재 Actions는 생성·업로드하지 않으며 ohSorryAdmin 전체 덤프도 로컬 파일만 갱신한다. Worker 허용키이지만 R2 현재값의 최신성 지표로 쓰지 않는다.
- `persona-pop.json` — persona **usernorm(인구 정규화)** 통계 `{ dp, sp }` (각 10피처 `mean`/`sd` + `_relScale`).
  `persona-lib` 이 읽어 `profile.pop` 으로 주입 → 축별 인구 편향 제거. 없으면 persona 는 종전 동작(하위호환).
  생성: ohSorryAdmin `node scripts/buildPersonaPop.js`. 유저가 크게 늘거나 피처 정의가 바뀔 때만 재실행.
  ⚠️ 웹은 이 파일을 읽지 않는다(덤프 시점 전용) — R2 업로드 대상 아님.

### 코드 배치 경계

생태계 책임과 개념 정본은 [통합 구조 지도](../docs/README.md#구조-지도)를 참고한다.

| 폴더 | 넣는 것 | 넣지 않는 것 |
|---|---|---|
| .github/workflows/ | cron·dispatch·생산 단계 연결 | 계산식 본체 |
| .github/scripts/ | 덤프·slice·이력 계약·R2 게시·복구 | UI·공용 엔진 재구현 |
| .github/scripts/vendor/ | 출처와 검사가 명시된 계산 사본 | 독립 계산 정본 |
| .github/scripts/tests/ | 생산·물리 자산·vendor 계약 검사 | 생산 산출물 |
| cf/ | 허용키·캐시·서빙 Worker | 난이도 학습 |
| cf/test/ | Worker 계약 검사 | 생산 코드 |

- DBR history 정본은 `.github/scripts/dbr-history.mjs`다. Web 대응 구현은 Web `tests/dbr-history-parity.test.mjs`로 대조한다.
- 물리 실력선 계산 정본은 Rating `modules/physLine.js`, 생산 사본은 `.github/scripts/vendor/physLine.js`다. `.github/scripts/tests/phys-vendor.test.mjs`가 대조하며 자동 복사 장치는 확인되지 않았다.
- 유저 벡터 slice는 `.github/scripts/uvec-lib.mjs`의 `collectGraph`로 `https://iidx.in/v3/services/uvec-slice.js`와 상대 import 폐쇄를 내려받아 실행한다. Web v3 원본 모듈은 Pages 공개를 유지하며 배포 허용 목록은 Web `build/deploy-pages.js`에서 관리한다. 계산식을 별도 작성하지 않는다.
- 정리 완료: 소비 참조가 없던 `.github/scripts/vendor/patternScoreKernel.js` 사본을 삭제했다.
- 정리 예정: 스크립트 인접 테스트와 `tests/`의 배치 기준, 은퇴한 `backfill-personas.mjs`의 보존 경계. `backfill-personas.mjs`와 관련 기록은 유지한다.
- 새 생산 기능은 기존 생산자·계약·워크플로를 확장하고, 엔진 사본이 필요하면 출처·차이·동기 방법·검사를 명시한다.

### 로컬 검사

PowerShell에서 레포 루트를 기준으로 실행한다.

```powershell
node --test .github/scripts/*.test.mjs .github/scripts/tests/*.test.mjs cf/test/*.test.mjs
```

이는 스크립트 인접·별도 tests·Worker 테스트를 모두 포함하는 명령이다.
물리 vendor만 확인하려면 다음을 실행한다.

```powershell
node --test .github/scripts/tests/phys-vendor.test.mjs
```

## 생성/갱신
- 전체: ohSorryAdmin `node scripts/dump-data-repo.js` (전체 재덤프 + `version.json` 갱신)
- 증분(수동): ohSorryAdmin `node scripts/dump-data-repo.js <iidx_id> ...`
- **자동(실시간)**: 오소리 업로드 → supabase `users` upsert → Database Webhook → Cloudflare Pages `functions/api/dump-trigger.js`(iidx.in/api/dump-trigger)
  → `repository_dispatch(dump-user)` → 이 repo 의 `dump-user` Action 이 그 유저만 재덤프
  → **R2 PUT(매번 — 서빙)**. git 데이터 커밋은 2026-08-09 에 중단했고, 2026-09-04 에 남아 있던 파일도 추적에서 끊었다 — **이 repo 는 코드 전용이다.**
  - Action: [.github/workflows/dump-user.yml](.github/workflows/dump-user.yml) / 덤프: [.github/scripts/dump-user.mjs](.github/scripts/dump-user.mjs)
  - users upsert(업로드 시작) 가 scores 보다 ~1s 먼저지만, Action 기동 지연(수십초)이 디바운스가 되어 race 없음.

### 현행 워크플로와 R2 산출물

cron은 UTC 표현이며 실행 시각·성공·운영 배포 여부는 별도 확인 대상이다. 아래는 체크아웃 코드 기준이다.

| 워크플로 | 기동 조건 | 실행 스크립트 | R2 키 / 동작 |
| --- | --- | --- | --- |
| dump-user | repository_dispatch(dump-user) | dump-user.mjs · refresh-missing-songs.mjs · merge-user-into-list.mjs · user-slice.mjs | user/{ID}.json · hist/{ID}.json · users-list.json · users-list-slim.json · uslice/{ID}.json · uslice/{ID}-{r,h}-{dp,sp}-{NN}.json(NN=00～15); 누락 신곡이면 songs.json 갱신 |
| dump-users-list | */30 * * * * / 5 18 * * * / 수동 | dump-users-list.mjs | 30분: songs.json; 일일(KST 03:05)·수동: users-list.json · users-list-slim.json · songs.json |
| dump-chart-rankings | */30 * * * * / 수동 | dump-chart-rankings.mjs · dump-first-place.mjs | 매 30분·수동 전체 hist를 읽어 ranking/{song_id}-{diff}.json 및 first-place-winners.json 공동 생산; 출력 해시가 달라진 파일만 PUT |
| dump-chart-dist | 35 18 * * * / 수동 | dump-chart-dist.mjs · dump-sp-clear-map.mjs | dist/{dp,sp}/{song_id}-{diff}.json · data/sp-clear-map.json; KST 03:35, 수동 dry_run 기본 false; 예약 실행 후 check_user_recovery로 user.json 결손 점검·복구 |
| dump-dbr-history | 수동만 | dump-dbr-history.mjs | dbr/{ID}.json에 날짜 이력 병합; dry_run 기본 true |
| dump-song-meta | */30 * * * * / 수동 | dump-song-meta.mjs | data/song-meta-{songId}.json; cron apply, 수동 apply 기본 false, --max-writes=500 |
| dump-song-patterns | 10,40 * * * * / 수동 | dump-song-patterns.mjs | data/song-patterns-dp-{textage ID의 UTF-8 hex}.json; cron apply, 수동 dry-run, --max-writes=500 |
| dump-uvec | 20,50 * * * * / 수동 | dump-uvec.mjs | uslice/{ID}-vec-dp.json · meta/uvec-state.json; cron apply, 수동 dry-run, 기본 회당 100명 |
| mirror-gist-r2 | */30 * * * * / 수동 | mirror-gist-r2.mjs | gist의 lib/ · data/ 미러; 수동 dry·force 기본 false |
| repersona-r2 | 수동만 | r2-repersona.mjs | R2 user/{ID}.json의 persona·spPersona·reachNps 재생성; dry 기본 false |
| snapshot-r2 | 0 19 * * * / 수동 | snapshot-r2.mjs | snapshot/daily/YYYY-MM-DD.tar.gz · snapshot/monthly/YYYY-MM.tar.gz · snapshot/index.json; KST 04:00, auto는 매일 + KST 1일 월별 |
| refresh-coach-user | repository_dispatch(refresh-coach-user) / 수동 | refresh-coach-user.mjs · coach-precompute.mjs | 지정 유저의 코치 자산 갱신; 수동 입력 iidx_id 필수, expected_v 선택 |
| backfill-phys | 수동 | backfill-phys-run.mjs | 물리 자산 백필; dry_run 기본 true, shard 분할 지원 |

워크플로는 `.github/workflows/<워크플로>.yml`, 스크립트는 `.github/scripts/`에 있다. `dump-song-meta`는 R2의 songs.json · data/textage-meta.json · data/ohSorryRating-slim.json · data/series-name.json · data/zasa-data.json과 lib/normTitle.js를 읽고, `dump-song-patterns`는 data/patterns-dp-{1112,0810,rest}.json을 읽는다. `dump-uvec`는 iidx.in의 웹 모듈을 실행하되 user/ · arrange/ 및 계산 중 data.iidx.in URL로 요청되는 공통 자산은 같은 키의 R2 REST로 읽는다(d8bc6ffad; Actions의 공개 CDN GET 403 회피). persona-lib의 gist 입력 경로는 별도다.

### 자동 갱신 설정 (1회)
1. **GitHub Action secrets** (이 repo Settings → Secrets and variables → Actions):
   `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `CLOUDFLARE_API_TOKEN`(R2 Object Read & Write). `CLOUDFLARE_ACCOUNT_ID`는 워크플로에 설정되어 있다. 토큰은 이전 덤프 보존·users-list 병합·R2 업로드에 필요하다.
2. **GitHub PAT** — 이 repo 에 `repository_dispatch` 권한(Fine-grained: Contents read/write + Metadata, 또는 Actions). Cloudflare Pages 환경 변수 `GITHUB_DISPATCH_PAT` 에 등록.
3. **Cloudflare Pages 환경 변수** (ohSorryWeb 프로젝트): `GITHUB_DISPATCH_PAT`, `WEBHOOK_SECRET`(임의 랜덤 문자열).
4. **supabase Database Webhook** (Dashboard → Database → Webhooks → New):
   - Table `users`, Events `Insert` + `Update`
   - Type `HTTP Request`, Method `POST`, URL `https://ohsorry.iidx.in/api/dump-trigger`
   - HTTP Header `x-webhook-secret: <위 WEBHOOK_SECRET 와 동일값>`

## 서빙 (Cloudflare R2 + Worker)
```
https://data.iidx.in/user/{iidx_id}.json
https://data.iidx.in/hist/{iidx_id}.json
https://data.iidx.in/users-list.json
https://data.iidx.in/songs.json
https://data.iidx.in/version.json
```
위는 예시다. 전체 허용 경로와 형식은 [데이터 서빙](../docs/data-serving.md)을 참고한다. Worker의 허용 규칙 정본은 `cf/src/index.js`다.
- Worker 소스: [cf/](cf/) (`wrangler deploy`). R2 버킷 `ohsorry-data` 를 그대로 흘려보낸다.
  허용 키만 통과(임의 객체 열람·path traversal 차단), ETag 키로 엣지는 무기한 캐싱하고 업로드 후 30초가 지난 뒤 다음 요청부터 반영하며 브라우저는 60초 캐시한다.
- **현재 유저·이력 데이터 정본은 R2이며 복구용 백업은 R2 스냅샷이다.** git 데이터 커밋은 중단했고 과거 git 이력만 보존한다. R2 는 객체 버저닝이 없어 현재 데이터의 롤백은 스냅샷을 사용한다.
- `dump-user`·`dump-users-list` Action은 git commit/push 없이 **R2 REST PUT**으로 올린다. 대용량 스냅샷 tar.gz 업로드는 wrangler를 사용한다. R2 원본은 PUT 후 갱신되지만 공개 응답은 위 ETag 메모 갱신과 브라우저 캐시를 따른다(purge 불필요).
  `dump-user`는 이전 DP·SP persona를 보존한 유저 덤프부터 업로드하고 신곡 확인·users-list·uslice를 처리한다. 이후 `persona` job이 `r2-repersona.mjs --single=ID`로 R2 현재본의 persona·spPersona만 ETag 조건부 PUT한다(경합 시 최신본으로 한 번 재시도, 재경합은 다음 덤프로 이월). `dispatch-coach-user`는 dump와 persona 성공 뒤에 실행한다. dump·persona는 러너 기본 Node를 사용하며 Node 20 이상을 시작 단계에서 확인한다. 데이터 git 커밋 경로는 없고 새 단일 유저 경로도 git 본을 R2로 올리지 않는다.
  `CLOUDFLARE_API_TOKEN` secret 필요(R2 Object Read & Write). `dump-user`의 users-list 병합은 미설정 시 실패하고 본체 업로드 단계는 warning 후 skip.

> ⚠️ 종전 jsdelivr(`@main`) 는 2026-08-04 폐기. 브랜치 별칭은 "main=어느 커밋" 해석 결과를
> 12h 캐시하는데(`x-jsd-version-type: branch` / `s-maxage=43200`) purge API 는 **파일 경로만**
> 무효화해 그 별칭 캐시를 못 푼다. 그래서 push 직후 purge 를 걸면 아직 구 커밋을 물고 있던
> 오리진이 구본을 재캐시하고 최대 12h 고착된다 — 아래 변경 이력의 두 사고가 모두 이것이다.

## 변경 이력

### 2027-01-01 — 뮤직 랭킹 파일에 등락 비교용 기간을 하나씩 추가

- 보관 기간을 일 8·주 5·월 13개로 하나씩 늘렸다. 웹은 지금처럼 일 7·주 4·월 12개만 보이고, 마지막 하나는 제일 먼 기간의 등락 비교에만 쓴다. 이미 확정한 순위는 그대로고 빠진 기간만 다음 실행에서 채워진다.
- SP·통합 월별은 2026-07부터라 7월에는 비교할 앞 달이 없다.

### 2026-12-31 — 뮤직 랭킹에 SP·DP 통합 순위 추가

- 같은 작업이 `data/music-ranking-all-{day|week|month}.json` 3개를 더 올린다. 곡별은 SP·DP 와 난이도를 모두 합치고, 채보별은 SP·DP 채보를 섞은 100위다. 월별은 2026-07부터다.
- 주간 파일 3개에 `rolling: [now, prev]` 를 더했다. `now` 는 끝난 날까지의 최근 7일이고 `prev` 는 하루 전 기준의 최근 7일이다. 확정하지 않고 실행할 때마다 다시 계산한다. 웹의 「이번 주」와 그 등락에 쓴다.
- 순위 기준을 유저 수에서 갱신 횟수로 바로잡았다. 같은 유저가 같은 채보를 하루에 여러 번 갱신해도 1회로 세고, 곡별 횟수는 채보별 횟수의 합이다. 횟수가 같으면 유저 수, 곡 ID 순이다. 파일의 행 형식은 그대로다.
- 이미 확정한 SP·DP 순위는 저절로 바뀌지 않는다. 배포한 뒤 `music_recompute` 에 `dp-month:2026-11,sp-month:2026-11` 처럼 기간을 적어 다시 계산해야 한다.

### 2026-12-31 — SP 분포 파일에 상위 12명 닉네임 추가

- `dist/sp/{song_id}-{diff}.json` 본문에 `names:[{id,rate,name}]` 을 더했다. `rate` 는 `samples` 와 같은 값이고, 점수율 내림차순 → ID 순으로 12명까지다. 웹 SP 곡 상세의 분포 그래프가 읽는다.
- `v`·`samples` 와 `dist/dp/` 본문은 그대로다. 첫 실행은 SP 파일 약 7,000개를 모두 다시 올려 평소보다 오래 걸린다.

### 2026-12-31 — 페르소나 인구 통계를 새 패턴 정의로 교체

- `persona-pop.json`·`persona-popmean.json`·`persona-popmean-sp.json` 을 DP 404명·SP 423명으로 다시 만들었다. 잭·축연타의 새 정의와 섞인 계단·섞인 트릴·폴리리듬이 들어 있다.
- 양손 조합(`axes.handDiff`, `derived['lay.handdiff']`)은 이전 값을 유지했다. 게시된 피처 자료와 채점표가 이 값의 구성에 맞춰져 있다.

### 2026-12-31 — 뮤직 랭킹 집계 추가와 멈춘 곡별 랭킹 수정

- 곡별 랭킹 작업이 12-26 새벽부터 점수 없는 기록에서 멈추던 문제를 고쳤다. 점수가 없는 행은 점수 순위에서 뺀다.
- 같은 작업이 많이 갱신된 곡 100위를 일(7일)·주(4주)·월(12개월)로 집계해 `data/music-ranking-{dp|sp}-{day|week|month}.json` 에 올린다. SP 월별은 2026-07부터다.
- 업데이트된 날짜(KST) 기준이고, 끝난 기간만 다음 날 06시 뒤 첫 실행에서 확정한다. 확정한 순위는 다시 계산하지 않는다.
- 첫 대량 적재와 한 유저가 하루 131행 이상 올린 날은 뺀다. 유저 수, 갱신한 날 수 순으로 정렬한다.
- 확정한 기간을 다시 계산하려면 작업을 수동 실행하면서 `music_recompute` 에 `dp-month:2026-11` 처럼 적는다.
- 점수 순위와 뮤직 랭킹은 한쪽이 실패해도 다른 쪽은 끝까지 처리하고, 하나라도 실패하면 작업을 실패로 끝낸다.

### 2026-12-31 — 유저 DP 물리 실력선 v4와 새 패턴 세 축

- DP 물리 실력선의 기본 모델이 `phys-line-v4` 가 된다. 잭만 새 정의로 바뀌고 나머지 축은 같다. v4 자료를 먼저 게시해야 한다.
- DP 페르소나에 섞인 계단·섞인 트릴·폴리리듬이 들어간다. 공개하는 배치 축 18개는 그대로다.
- 유저 목록의 DP 물리값은 v4 만 받는다. 유저 재계산이 끝난 뒤 목록을 전부 다시 만든다.
- `growth-shelf.mjs` 를 새 패턴 문구와 v4 설정이 들어간 웹 코드로 다시 만들었다(서열표 계산 변화 없음).

### 2026-12-31 — SP 성향에 다른 곡의 노트수가 적용되던 문제 수정

- SP 성향이 노트수·피처·BPM 을 제목이 아니라 textage 곡 ID 로 찾는다. INF 변종 채보와 AC 채보가 섞이던 186명 435행이 바로잡힌다.
- 메타에 없는 ID 는 같은 제목의 곡이 하나뿐일 때만 그 곡으로 찾는다.
- 기존 유저에게는 다시 계산하거나 다음 기록 갱신 때 반영된다. ohSorryRating 의 같은 날짜 변경과 함께 배포한다.

### 2026-12-31 — 배치·DBR 파일도 10분 넘게 묵은 ETag 메모를 먼저 확인

- `arrange/`·`dbr/` 도 ETag 메모가 10분을 넘으면 R2 의 새 ETag 를 확인한 뒤 응답한다. 저장한 기기와 다른 엣지 지점으로 붙는 기기의 첫 방문에 최대 하루 지난 점수·배치가 나갈 수 있었다.
- 확인이 1.5초를 넘기면 종전처럼 옛 ETag 로 답한다.

### 2026-12-31 — 유저 문서 배치 축에 한손계단 왼손·오른손 추가

- DP `persona.layoutProfile` 이 16축에서 18축이 된다. 기존 16축의 순서와 값은 그대로이고 끝에 `HSTAIR_ONEHAND_L`·`HSTAIR_ONEHAND_R` 이 붙는다.
- 기존 유저에게는 다시 계산(`repersona-r2`)하거나 다음 기록 갱신 때 반영된다.

### 2026-12-31 — 1,000판이 넘는 플레이 기록 문서를 읽고 웹과 같은 서명을 계산

- `plays/{id}.json` 을 11,000행까지 받는다. 웹이 오래된 판 중 채보·배치별 최고 판을 같은 파일에 남기기 때문이다.
- 플레이 기록 서명에서 `detail`·`lane_order_*` 를 빼 웹과 같은 값을 낸다. 야간에 계산한 배치 추천 자료를 웹이 다시 쓸 수 있다.
- ohSorryWeb 보다 먼저 배포한다. 되돌릴 때도 11,000행 허용은 남긴다.

### 2026-12-27 — 일부 유저 재덤프가 DB 시간 초과로 계속 실패하던 문제 수정

- `dump-user` 의 기록 조회 정렬에 `nullsfirst` 를 붙여 DB 가 느린 경로를 고르지 않게 했다. 결과 행과 순서는 같다.

### 2026-12-27 — 성장 서열표 생성본을 웹 새 화면 문구로 갱신

- `growth-shelf.mjs` 를 웹 v4 화면의 문구가 들어간 상태로 다시 만들었다(서열표 계산 변화 없음).

### 2026-12-26 — 성장 서열표 생성본을 웹 최신 문구로 갱신

- `growth-shelf.mjs` 를 웹의 버전 필터·판정 타임라인 문구가 들어간 상태로 다시 만들었다(서열표 계산 변화 없음).

### 2026-12-26 — `inf-csv` 교정에서 점수 날짜와 램프 날짜를 나눠 기록

- 점수를 낸 날 뒤에 다시 친 채보는 두 행으로 나눈다. 점수 행은 점수 날짜에 두고 램프는 그날까지 확인된 값(없으면 0 = 모름)을 쓴다. 램프 행은 마지막 플레이 시각과 원래 등록 시각 중 이른 쪽에 둔다.
- 행을 통째로 점수 날짜로 옮기던 때는 나중에 단 램프가 과거로 찍혀 옛 달의 ★ 이 부풀었다. 규칙 버전은 `2` 이며, `1` 로 교정한 기록을 자동으로 바꾸지는 않는다.

### 2026-12-26 — INF 공식 CSV 로 기록을 교정하는 Edge 함수 `inf-csv`

- `supabase/functions/inf-csv` 가 미리보기·적용·되돌리기를 처리한다. 적용은 백업(`backup/inf-csv/{id}/`) → `scores` 의 섞인 행 정확 삭제 → `hist/{id}.json` 조건부 저장 순서이며, 미리보기 뒤에 기록이 바뀌었으면 멈춘다.
- 공식 CSV 는 이름 속 따옴표를 감싸지 않고 그대로 쓴다. 표준 CSV 해석기를 쓰면 안 된다.
- 덤프는 기록을 게시하기 직전에 `scores` 를 다시 읽어, 그 사이 교정으로 지워진 행을 되살리지 않는다.
- `pending/{id}.json` 에 `growthReplayGeneration` 이 있으면 성장 추이를 처음부터 다시 계산하고, 성공한 뒤 표시를 지운다.
- 배포하려면 Edge 비밀값 `INF_CSV_SECRET`(웹 Pages 와 같은 값)과 ohSorryAdmin `sql/35` 의 함수 정의가 먼저 필요하다.

### 2026-12-26 — 유저 기록 파일은 10분 넘게 묵은 ETag 메모를 먼저 확인

- `user/`·`hist/`·`best/`·`uslice/` 는 ETag 메모가 10분을 넘으면 R2 의 새 ETag 를 확인한 뒤 응답한다. 갱신 뒤 처음 여는 사람에게 최대 하루 지난 기록이 나가던 문제를 고쳤다(곡 상세 「점수 변화」 그래프에서 가져온 이력이 빠져 보임).
- 확인이 1.5초를 넘거나 실패하면 종전처럼 옛 ETag 로 응답한다. 공용 자산(`data/`·`lib/`·`songs.json` 등)은 바뀌지 않는다.

### 2026-12-26 — 성장 추이의 램프 상승을 ★ 을 많이 올린 순으로, 하락 요인을 못 채운 램프로 저장

- 램프 상승은 그 묶음을 월초 상태로 되돌렸을 때 ★ 이 많이 내려가는 순으로 최대 3개를 저장한다. 자리가 남으면 ★ 에 영향이 없는 묶음을 늘어난 비율 순으로 채우고, ★ 을 내린 묶음은 뺀다.
- 하락 요인(네 번째 칸)의 램프는 실제로 깬 램프가 아니라, 올렸다면 ★ 이 올랐을 가장 낮은 램프(EASY·HARD·EXH·FC)다. 같은 구간·같은 램프는 합쳐서 센다.
- 단건 갱신은 저장된 마지막 달부터 다시 계산한다. 백필과 단건 갱신이 `rankGrowthMonths` 를 함께 쓴다.
- `formula` 를 `dp-star+sp-star-v3` 로 올렸다. 옛 growth 는 다음 단건 갱신 때 전체를 다시 계산한다.

### 2026-12-26 — 성장 추이의 DP 과거 점을 계산값 그대로 저장, 하락 요인은 최대 3개

- DP 과거 점에 유지 규칙과 공식 ★ 상한을 적용하지 않고 월말 원계산값(소수 둘째 자리)을 넣는다. 마지막 점은 공식 ★ 이다. 새 DP 달이 생기면 종전 마지막 점을 그 달 원계산값으로 바꾼다.
- 네 번째 칸은 DP·SP 모두 표시 점이 앞 점보다 내려간 달에만 넣고, 빼면 ★ 이 오르는 묶음만 영향이 큰 순서로 최대 3개 저장한다.
- 램프 상승은 같은 곡으로 오른 낮은 램프를 먼저 빼고 3개를 고른다.
- `formula` 를 `dp-star+sp-star-v2` 로 올렸다. 옛 growth 는 다음 단건 갱신 때 전체를 다시 계산한다.

### 2026-12-26 — 성장 추이에 DP 하락 달의 신규 ☆12 묶음 저장

- 공식 DP ★ 은 내려가지 않으므로, 유지 규칙을 뺀 원계산값이 앞 DP 기록 달보다 내려간 달의 DP 월 배열 네 번째 칸에 SP 와 같은 형식으로 묶음을 넣는다. 표시 점과 공식 ★ 은 그대로다.
- 단건 갱신은 이력만 바뀌면 마지막 DP 달만 다시 계산하고, 서열표·계산식·시작일이 바뀌면 전체 달을 다시 계산한다.
- `growth-shelf.mjs` 생성본을 웹의 최신 문구로 다시 만들었다(서열표 계산 변화 없음).

### 2026-12-25 — 성장 추이에 SP ★ 하락 달의 신규 ☆12 묶음 저장

- SP ★ 가 앞 점보다 내려간 달의 SP 월 배열 네 번째 칸에 `[[구간, 램프, 신규 곡 수, 구간 전체 곡 수], ...]` 를 넣는다. 그 달 처음 친 ☆12 를 월말 최고 램프로 묶고, 그 묶음을 뺐을 때 ★ 가 많이 오르는 순서로 둔다.
- 기존 세 칸과 공식 ★ 값, `formula` 는 그대로다. 과거분은 `backfill-growth.mjs` 를 다시 돌려 채운다.

### 2026-12-26 — 이레터 과거 기록 가져오기

- `import-ereter-history.mjs` 로 이레터 갱신 이력을 `hist/{id}.json` 에 넣는다. 기본은 미리보기이고 `--write` 만 R2 에 쓴다. 날짜는 이레터 갱신일, 작품 번호는 그 날짜의 가동작이며, 같은 날 같은 채보가 이미 있으면 넣지 않는다.
- 버전 미상(`played_version=-1`) 행은 이레터 기록이 점수와 램프를 모두 덮으면 지우고, 아니면 그 날짜의 작품 번호로 바꾼다(`--replace-unknown` 필요). 덤프는 이미 덮인 -1 행을 이력에 되살리지 않는다.
- 성장 그래프는 첫 기록이 첫 대량 적재일보다 30일 이상 앞서면 첫 기록부터 그린다.
- 이레터의 `ZENITH`(5110~5112)는 `Zenith`(1564)가 아니라 `ZEИITH`(1677)로, `L'amour et la liberté`(5608~5610)는 229 로 연결한다. 제목만으로 정한 서로 다른 이레터 번호가 같은 채보에 겹치면 넣지 않고 보류한다.

### 2026-12-25 — 공식 피처 점수와 페르소나를 새 점수·새 잔차로 계산

- 공식 피처 점수는 곡 별값과 피처 NPS 를 반영한 `skillScores` 로 계산한다. 페르소나의 대표 10축 잔차는 별값 구간 기준과 「피처 원시값 × 피처 NPS」 가중을 쓴다.
- 인구 통계(`persona-pop.json`·`persona-popmean.json`·`persona-popmean-sp.json`)를 새 잔차로 다시 만들었다(DP 397명·SP 415명). 양손 조합 통계(`axes.handDiff`·`lay.handdiff`)는 이전 값을 유지한다.
- 잔차와 인구 통계의 버전(`residVersion`)이 다르면 그 통계를 쓰지 않는다.

### 2026-12-25 — 프로필 성장 추이 저장

- `user/{id}.json` 최상위에 `growth`(월별 DP·SP ★, 월간 램프 상승, 서열표 구간 첫 진입)를 추가했다. `r2-repersona.mjs --single` 이 persona 와 함께 저장한다. 전 유저 repersona 는 건드리지 않는다.
- 마지막 점은 공식 ★ 과 같고, DP 의 과거 점은 공식 ★ 을 넘지 않는다. 계산이나 자료 조회가 실패하면 기존 growth 를 두고 persona 는 그대로 갱신한다.
- 과거분은 `backfill-growth.mjs` 로 채운다. `--fetch` → `--dry` → `--write` 순서이고, `--write` 만 R2 에 쓴다. hist 원문과 user 문서가 계산 때와 같을 때만 조건부로 저장한다.
- `growth-shelf.mjs` 는 ohSorryWeb 의 `npm run build:growth-shelf` 로 만드는 생성본이다. 손으로 고치지 않는다.

### 2026-12-25 — data Worker `chart-notes/` 공개

- 노트별 채보(`chart-notes/<textage id>.<sp|dp>_<beg|nor|hyp|ano|leg>.json`, 옛 비기너 `sp_beg_old`)를 공개 GET/HEAD 로 허용. 열거 제한 미적용, 그 밖의 이름·중간 경로는 R2 조회 전 404.

### 2026-12-24 — DP 성향 7축 인구 통계 추가

- 변경: DP 페르소나의 DELAY·ZURE·GACHI·DOUBLE_TRILL·DENIM·CN_MULTI·CN_OFFSET이 null이던 원인은 비교용 인구 평균·표준편차가 없어서였다. 12-19에 396명으로 계산한 후보에서 7축(축별 n 232~307)과 `lay.patternDev`(n 1904)만 병합했다. 다른 통계는 그대로다.
- 변경 파일: `persona-popmean.json`.
- 검증: 시험 607/607 통과. 48명 모의 계산에서 30명은 7축 전부, 6명은 일부 표시, 12명은 기록 부족으로 표시 없음. 「패턴 성향」 줄과 관련 태그만 추가되고 다른 본문 변화는 0.
- 커밋: `9df6b513d`.
- 배포 상태: 로컬 커밋 완료 · push·재계산 전.
- 남은 것: 사용자 확인 후 push와 DP repersona, 운영 확인.

### 2026-12-20 — INF DP plays의 페르소나·uvec·코치 사전 계산 반영

- 변경: 페르소나 계산에 plays와 배치 가중을 공급하고 자원이 누락된 행만 제외한다. uvec에 `playsSig`, 상태에 `playsEtag`, 코치 사전 계산 index에 `plays_etag`를 기록한다. 서명 대조는 Web이 서명한 유저에만 적용한다.
- 변경 파일: `.github/scripts/persona-lib.mjs`, `dump-user.mjs`, `r2-repersona.mjs`, `backfill-personas.mjs`, `uvec-lib.mjs`, `dump-uvec.mjs`, `coach-precompute.mjs` 및 관련 시험.
- 검증: 12-20 통합 data 시험 607/607 통과. 14e-2의 행별 자원 누락 중단과 14i의 회차 중단은 수정했다. 상세는 Rating [페이즈 문서](../ohSorryRating/docs/phases/phase-inf-plays-20261219/inf-plays.md)에 기록한다.
- 커밋: `2c29efdd8` `3432c04fe` `3b7c4bcac` `f33557e46` `410ff8fe7` `0439acf0c` `c07e4b16c` `1c6f149c3`.
- 배포 상태: 로컬 커밋 완료 · push·게시 전.
- 남은 것: 사용자 확인 후 data push와 repersona·uvec·코치 사전 계산 재실행, 운영 INF 유저 확인.

### 2026-12-19 — 연습곡 양손 조합 약점 공급과 H6 자료 결함 수정

- persona에 신뢰도·표본 조건을 통과한 양손 조합의 부모 평균 대비 약점 `handDiffWeakness`를 공급한다. 부모 차감을 제거하는 변이를 시험에서 검출했다. 커밋: `d177f3c84` `08e7eb21e`.
- 운영 DP 사용자 347명 중 127명(37%)의 handDiff가 `unregistered_chart`로 전체 실패하던 문제를 점수 자료에 없는 채보만 건너뛰도록 수정했다(`840925921`). 로컬 textage 메타 10-23·textageall 10-27이 신곡 26곡을 누락해 점수 자료를 6651→6684채보로 재생성했다(`1c119f4e4`). 수정 후 배치 사용자 14/14 계산을 확인했다.
- 검증: 12-19 persona·repersona 시험 285/285 통과. 배포 상태: 게시 완료(12-19) — data `06eb10e8d..838ed57b7` push, lib 6개 gist·R2 게시, repersona PUT 550·무변화 5·실패 3 후 CAS 두 명 재실행 PUT 2, 운영 15116402 `handDiffWeakness` 확인. popmean 재계산은 검토 남음.

### 2026-12-18 — persona 표시 신뢰도 조정과 양손 조합 신뢰도 반영

- DP 스크무리 `scrMis`는 사용자 결정으로 무리스크 재정의안을 폐기하고 persona 표시에서 제외했다(Rating `265e884`). 계산·`MURI_NORM`·popmean `muri.scrMis`·8배치 무리스크 고정 벌점·코치 `getSkillProfile`의 `muri.scrMis`는 유지한다(G1). 재정의 실측은 395명 중 270명 표시, 반분 신뢰도 약 0.5이며 기존 gate 0.05에서는 0명 표시다. 기존 `#스크무리내성` 102명·`#스크무리↓` 32명 표시는 0명, 무리 섹션 134명에서 항목을 제거하고 서사 22명의 문장을 교체했다.
- 나선 손별 대비 SB는 −0.4~0.3, 왼손−오른손은 −0.03으로 신호가 없어 그룹 줄 손별 세부와 「세부적으로」 나선 문장을 제거했다(Rating R1 `cae0a94`). 절대값 SB 약 0.9는 공통 요인이다. 395명에서 손별 세부는 309→0명, 나선 문장은 63→0명이다. 합산 세부로 돌아가지 않으며 계산·공급·나선 4축 popmean·`lay.spiralDev`·S6 검사는 유지한다. 근거: `D:/work/scratchpad/persona-encourage/handdiff-spiral-reliability.md`.
- 양손 조합 반분 신뢰도는 배치 반영 엔트리를 차트 ID MD5 첫 바이트의 홀짝으로 나눈 뒤, 각 반쪽 `handDiffForEntries` 결과에서 조합 mean−부모 p mean을 구한다. 유효 사용자 30명 이상 축에 Pearson → Spearman–Brown을 반올림 없이 적용하고, 누락·비유한 값을 제외해 `0.5 <= rel <= 1`인 축만 후보로 쓴다. z 순위·임계 −2.5 및 세부 −1.0, 부모 p 그룹 평가는 유지한다.
- Rating R2 `4c9d6c1`은 로컬 `profile.handDiffSplit`, R3 `3231a1f`는 `axes.handDiff.{f,d}[id].rel`, R4 `53e5ea5`는 `handDiffAxisZ`, R5 `2456ba3`는 7p2 `dpHandDiffSplit`·7p3 `personaPopmeanDpReliability` 정의 버전을 담당한다. data `7fad0767f`는 기존 승인 운영 공급본에 `rel`만 병합했고 다른 필드는 불변임을 확인했다.
- 395명 고정 스냅샷에서 계열 204축 중 `rel` 182축, `rel >= 0.5` 76축이며 세부 768축 중 `rel` 510축, `rel >= 0.5` 198축이다. 같은 profile·운영 μσ 렌더 비교에서 약한 조합 이름은 286→268명, 강한 조합은 224→212명, 조합 연습 문장은 21→6명(그대로 1·교체 5·사라짐 15·새로 0)이다. 다른 섹션·태그 변화는 없다.
- R1~R5 각 한 곳을 깨는 변이에서 테스트가 각각 4·2·1·3·1건 실패했고 변이는 원복했다. Rating persona·analyze/dp·check 96/96, regenerate 11/11 통과. 배포 상태: `게시 완료(12-18) — Rating·data·Web push, persona.js gist·R2(md5 일치), repersona PUT 549·무변화 5·실패 3(CAS 04004817·62048326 only 재실행 PUT 2, C394089343156 원본 없음=정상), 운영 15116402 새 문구 확인`.

### 2026-12-18 — 양손독립 미표시·나선계단 손별 분리·양손 조합 표시

- 사용자 결정으로 `HANDS_INDEP` 「양손이 같이 바쁜 패턴」을 양손협응 줄 세부와 「세부적으로」 후보에서만 제외했다. `decode-textage-pattern.js`의 `calcHandRoleDebug`가 마디 단위로 양손 각각 2노트 이상을 「양손 활성」으로 보는 거친 기준이다. 계산·그룹 평균·인구 통계와 SP는 유지했다. 395명×3언어 대조에서 해당 문구는 930건에서 0건으로 줄고 다른 섹션·태그 변화는 0건이었다. Rating `ec4e383`. 게시·백필 완료: 게시 직후 1차 백필은 gist raw 캐시로 구 엔진이 돌아 재실행했고, CAS 재실행을 포함해 PUT 548·무변화 5다.
- 나선계단의 기존 「오른쪽/왼쪽으로 엇갈려 가는 계단」은 양손 max 합산 2축이었다. 그룹 값·강약·태그는 합산 2축을 유지하고 그룹 줄 세부와 「세부적으로」 문장만 손별 4축으로 분리했다. 순서는 왼손 밖→안·왼손 안→밖·오른손 밖→안·오른손 안→밖이다. ja는 左手 外→内螺旋階段·左手 内→外螺旋階段·右手 外→内螺旋階段·右手 内→外螺旋階段, en은 Left Inward Spiral Stairs·Left Outward Spiral Stairs·Right Inward Spiral Stairs·Right Outward Spiral Stairs다. 「엇갈려」 문구를 제거하고 handDiff 세부 06/07 라벨도 손별 밖→안/안→밖으로 바꿨다.
- 방향 대응은 왼손 SPIRAL_UP=밖→안·DN=안→밖, 오른손 UP=안→밖·DN=밖→안으로 계단과 같다. 디코더·점수 파일·calcWeakness·공개 layoutProfile 16칸·코치·Web은 변경하지 않았다. 4축은 내부 profile에만 존재하며 공개되지 않는다.
- 손별 4축 z의 평균 대비 편차를 전용 분포 `lay.spiralDev`로 표준화한다. 유효 축이 2개 미만이면 세부를 생략하고 합산 세부로 복귀하지 않는다. 생성기와 엔진은 같은 `spiralDetailDeviations` 함수 본문을 사용하며 동기화 검사가 일치를 확인한다.
- 395명 실측에서 위 순서 4축의 인구 n은 308·307·309·306, μ는 7.41·7.26·7.16·7.22, σ는 8.79·8.01·8.50·8.44다. `lay.spiralDev` σ는 0.144(n 1229)다. 유효 축 수 0/1/2/3/4는 85/1/2/3/304명, 세부 표시는 309명이다. 나선 「세부적으로」 문장은 63명이며 왼손 안→밖 25·오른손 밖→안 15·오른손 안→밖 12·왼손 밖→안 11이다.
- 게시 엔진 `ec4e383` 대비 배치 섹션 외 변화 0, 태그 변화 0, 나선·양손 줄과 「세부적으로」 절·그룹 이름 외 변화 0이었다. `undefined`·「엇갈려」는 0건이다. 운영 경로 persona-lib `personaFor` 대조 54명(배치 보유 14명 포함)의 나선계단 줄이 54/54 일치했다.
- 편차 함수의 2축 하한을 변경한 변이는 동기화 검사·엔진 테스트가 실패했고, 로컬 공급의 배치 입력 제거 변이는 공급 테스트가 실패했다. 두 변이는 원복했다. data `e730ffd4c`는 운영 공급본 `persona-popmean.json`에 손별 4축과 `lay.spiralDev`만 추가했다(25줄 추가·기존 줄 변경 0).
- 사용자 결정으로 「양손다른패턴」 이름을 「양손이 서로 다른 패턴」(ja 両手が異なるパターン, en Different patterns in each hand)으로 바꾸고 태그는 유지했다. Rating `2cbb43f`. 그룹 줄에는 「약한 조합: 왼손 X·오른손 Y · 강한 조합: …」 이름만 숫자 없이 표시한다. 후보는 문장 선택과 동일한 `handDiffFamilyCandidates` 코드를 사용하며, 약한 조합은 z<0 중 최소, 강한 조합은 z>0 중 최대다. 395명 중 약한 조합 286명·강한 조합 224명에게 표시됐고 handDiff 문장 변화는 0건이다. 약한 조합 기준을 z<0에서 z≤0으로 바꾼 변이는 테스트가 실패해 원복했다.
- Rating 커밋: A `ec4e383`, S4 `3cbaca7`, S1 `2dde3c5`, S5 `4d2c9fb`, S3 `3d9a98d`, S7 `2cbb43f`, S6 `7e27489`. data 커밋: S2 `f3c7f03c0`, 공급본 `e730ffd4c`. 설계: `D:/work/scratchpad/persona-encourage/astra-10-out.md`, `D:/work/scratchpad/persona-encourage/astra-11-out.md`, 조사: `D:/work/scratchpad/persona-encourage/spiral-survey.md`.
- 테스트: Rating persona·analyze/dp·check 87/87, data 583/583. B·C 배포 상태: 12-18 push·persona.js gist·R2 게시(공개본 바이트 일치)·repersona 전체 백필 완료(1차는 gist raw 캐시로 옛 엔진이 돌아 재실행, 재실행 PUT 550·무변화 5, 실패 1은 원본 없는 C394089343156). 운영 15116402 문서에서 손별 나선 줄·조합 표시 확인. A의 게시·백필 완료와 구분한다.

### 2026-12-18 — 양손이 서로 다른 패턴 운영 연결

- H6 운영 연결은 점수 공급본 `persona-handdiff-scores.json`으로 유저별 `handDiff`를 계산한다. 계산 실패는 해당 유저만 미계산으로 처리한다. `HANDS_DIFFERENT`는 양손이 서로 다른 패턴을 동시에 칠 때의 잔차로, 부모 1개·계열 16×16·세부 64×64를 손별로 따로 측정하고 FLIP·MIRROR를 반영한다. 한 손이라도 RANDOM이면 해당 차트를 제외한다.
- 서로 다른 계열 쌍 중 인구 z가 가장 낮은 값이 −2.5 이하일 때 「양손이 서로 다른 패턴 중 왼손 X·오른손 Y를 연습하자」 한 문장을 낸다. 세부 승격은 `세부 z − 계열 z ≤ −1.0`이고 양손의 기존 ko·ja·en 라벨이 모두 있을 때만 한다. 같은 계열 쌍은 문장을 내지 않는다. 부모는 7번째 배치 그룹 「양손다른패턴」이며 태그는 `#양손다른패턴↑` / `#양손다른패턴↓`다.
- data 커밋 `b68e82bb9`가 운영 공급본 [persona-popmean.json](persona-popmean.json)에 `axes.handDiff`·`lay.handdiff`를 추가했다. 기존 12-04 승인값을 유지하고 `lay.all`·`lay.groupDev`만 재산출했다. 기존 개별 축 인구 통계와 `lay.dev` 변화는 0이다.
- 고정 입력 395명 중 393명 계산, 2명은 `no_valid_residuals`였다. 부모 적격은 304명, 계열 인구 축은 204개, 세부 축은 768개다. 문장은 21명(5.3%)에게 나왔고 세부 승격 0명, 같은 계열 문장 0건, 언어 불일치 0건이다.
- 운영 경로 대조 34명(문장 21명 + 배치 보유)에서 handDiff·ko·ja·en 보고서 전문이 완전히 일치했다. 점수 자원 유지 힙은 59.7MB, 운영식 유저당 p95는 42ms였다. 로컬 전체 실행은 이전 3분 47초에서 새 실행 5분 21초다.
- 변이 확인에서 문턱을 −2.49로 바꾸면 단위 테스트 2건이 실패했고, 생성기에서 7번째 그룹을 제거하면 단위 테스트 1건이 실패했다. 두 변이는 모두 원복했다.
- 관련 data 커밋: `ad2604b81` `323984562` `2f4072efb` `0c7ae28d6` `b68e82bb9`. Rating 1단계: `5f14629` `de6d300` `dfefc5a` `0977ff5` `7026352` `295cb26` `94fe4c8`; H4c·H5: `ccea829` `6a8ee54`; H6: `7c38eb7` `40b7ede` `e9d3cdb`; H7: `6506974` `0200457` `f2c453e` `5d8bff1`.
- 12-18 사용자 요청에 따라 Rating `667d762` `fd567ea` `fa6962b` `c4e078a`에서 ko·ja·en 표시명을 변경했다. 한국어 기준 이름은 「한 손만 계단 치는 패턴」→「한손계단」, 「양손이 같이 계단 치는 패턴」→「양손계단」, 「양손이 거울처럼 치는 계단」→「대칭계단」, 「가장 빽빽한 구간의 동시치기」→「피크 중 동시치기」(12-17 이전 이름으로 복원), 「같은 모양이 빠르게 되풀이되는 패턴」→「고속반복패턴」, 「양손 계단 길이가 맞는/어긋나는 패턴」→「길이가 같은/다른 양손계단」이다. 손이동(`JUMP_WIDE`) 그룹은 표시하지 않지만 계산과 전반 평균에는 남는다.
- 후속 결정 사항이며 미착수: 「스크무리」를 「무리스크」(스크 + 먼 키 동시만, 기존 `simulScratch`)로 재정의하고 나선을 손별 「밖→안/안→밖 나선계단」으로 분리한다.
- 배포 상태: 12-18 push·persona.js gist·R2 게시(공개본 바이트 일치)·repersona 전체 백필 완료(PUT 548·무변화 5, CAS 2명 재실행 PUT 2). 공급본 커밋은 운영 게시 완료를 뜻하지 않는다.

### 2026-12-13 — DP 물리 v3와 성향 7축 공급

- DP 물리 자산 v2/v3 계약을 로더·사용자 생성·백필·코치 갱신에 연결하고 persona에 DP 성향 7축과 한손계단 손별 2축을 공급한다.
- 검증: 전체 45파일 573/573. v3 자산은 6,689차트이며 추천 파생은 1,653/5,036차트다.
- 배포 상태: 로컬 완료 · 게시 전. push·배포·R2 게시 전이다.

### 2026-12-13 — SP persona 성향 7축(딜레이·즈레·가치오시·이중트릴·데님·다중차지·시간차차지)

- SP persona 배치 프로파일에 성향 7축 정의를 더했다(`f6dd460ec`). 7축 점수가 null 인 채보는 관측에서 뺀다(`d52cfd3cf`).
- repersona 에 SP 전용 갱신 경로(`--sp-only`·워크플로 입력 `sp_only`)를 더했다(`981f9fdaa`). 인구 통계가 맞지 않으면 쓰기 0건으로 멈추는 회귀 테스트를 붙였다(`0c06fde30`).
- [persona-popmean-sp.json](persona-popmean-sp.json)에 신규 7축 μ·σ 를 추가했다(`74b46ab1b`). 운영 persona 는 gist `sp-rate-reference.json`(12-03본)을 잔차 기준으로 쓰므로 같은 기준으로 404명 SP 스윕을 따로 돌렸다. 기존 16축이 현행 파일과 ±0.07 안에서 일치하는 것을 확인했고 신규 7축만 더했다. 기존 16축·무리 4축·derived 는 그대로다.
- 404명 사전 측정에서 「🎲 개인차」의 「패턴 성향」 줄이 227명(56.2%)에게 나온다. 테스트 569/569.
- 배포 상태: 2026-12-13 배포 완료 — ohsorry-data push(`2715aa37a`)·Rating push(`2020119`)·엔진 모듈 gist·R2 게시(R2 lib 해시 로컬과 일치)·Web push(`5428e40`, 운영 DELAY 승인값 확인)·repersona `sp_only` 전 사용자 실행(변경 451·그대로 98·실패 1 = R2 user 문서 없는 `C394089343156`).

### 2026-12-13 — SP persona 패턴 편차 정규화와 patternAxes 저장

- [persona-popmean-sp.json](persona-popmean-sp.json)에 배치 전반 대비 패턴 편차 정규화 통계 `lay.patternDev`를 추가했다(`d6e31bf8e`).
- `spPersonaFor`가 `patternAxes`를 저장하도록 했다(`c11de2b8c`).
- 배포 상태: 2026-12-13 push(`7fab63827`)·repersona `sp_only` 변경 451(ETag 불일치 1명 단건 재실행 포함)·그대로 98·실패 1(R2 user 문서 없는 `C394089343156`).

### 2026-12-11 — 유저★ 백필 스크립트 DP 모드와 전 유저 DP 표시 ★ 1회 백필

- [backfill-sp-star.mjs](.github/scripts/backfill-sp-star.mjs)에 `--field=sp|dp`를 더했다. 기본 `sp`는 종전과 같고, `dp`는 `user.star`와 `uslice`의 `u.star`만 고치며 이전 `star`를 null로 넘겨 래칫을 푼다. 커밋 `e2bf482e4`. 테스트 14개가 통과했고 변이(래칫 해제 제거·uslice 키 바꿈)를 검출했다.
- DP SQL은 `IS DISTINCT FROM`으로 값이 다른 행만 바꾼다. `unchanged` 유저도 SQL에 들어간다.
- ohSorryRating `85d4cfe`로 DP 표시 ★ 산식이 바뀌었지만 래칫 때문에 저장값이 자동으로 내려가지 않아 백필했다. dry는 548명 중 변경 210(하락 147, 상승 63), 같음 114, DP ★ 없음 223, 오류 1(user 파일 없음)이다. 변화 중앙은 −0.03, p10은 −0.35, p90은 +0.19이며 약 13분이 걸렸다.
- 예외 3명은 예전 값을 유지했다: `01569673` 9.35, `10761729` 4.03, `29454255` 0.96. 어시스트 클리어가 일반 클리어보다 많고 새 값이 내려가는 유저로, 산식이 어시스트 클리어를 세지 않아 실력보다 낮게 나온다. 🔴 DP 백필을 다시 돌리면 이 3명이 다시 내려가므로 제외해야 한다. 평소 덤프는 래칫이 있어 내려가지 않는다.
- write 중 Cloudflare API 429로 user 1건, uslice 2건이 빠져 따로 채웠다. 🔴 PUT이 429로 실패한 유저는 status가 `changed`로 남아 요약의 `error`에 잡히지 않으므로 유저별 `error` 필드를 확인해야 한다. 원래 uslice만 옛 값이던 `57055672`도 맞췄다.
- 최종 대조에서 R2 user·uslice 324명이 일치했다. Supabase는 관리 API로 207행을 갱신해 불일치 0, `native_star`·`r_star`·`sp_star`·`date` 변화 0이었다. `dump-users-list` 수동 실행 뒤 users-list·slim 불일치도 0이었다.

### 2026-11-30 — SP★(sp_star) 를 소수 둘째 자리까지 저장

- 증상: user.json 의 `sp_star` 가 소수 첫째 자리까지만 올라갔다.
- 원인: `official-score.mjs` 가 커널의 `starRounded`(`onlyOSR.js` 에서 `Math.round(star*10)/10`)를 그대로 썼다. DP `star`·`r_star`·`sp_r_star` 는 이 파일에서 따로 `round(x, n)` 하는데 `sp_star` 만 빠져 있었다.
- 수정: `sp_star = round(spResult.star, 2)`. 커널(onlyOSR·spSkillCpi)은 건드리지 않았다. 기존 user.json 은 다음 dump-user·repersona 때 바뀐다. Supabase `users.sp_star`(`numeric(4,1)`)에는 이 값을 쓰지 않는다.
- 검증: 스크립트 테스트 553/553. repersona 시험 두 곳의 목업에 `star` 를 추가했다.

### 2026-11-29 — user.json R2 병합에서 동결된 user.plays 를 되살리지 않음

- 증상: 11-22 수정(select 에서 plays 제외) 뒤에도 R2 `user/{id}.json` 에 `user.plays`(마지막 2026-10-25)가 남아, 리모트 Play Log 가 INF 응답 전·plays 없는 응답일 때 10월 25일 기록을 보였다.
- 원인: R2 에 쓰기 직전 `mergeSlowUser`(`dump-fast-publish.mjs`)가 `user` 를 `{ ...current.user, ...local.user }` 로 얕게 병합해, 새 덤프에 없는 `plays` 키가 옛 R2 객체에서 그대로 남았다. 경로: `dump-user.mjs` HIST 가드 쓰기·`r2-repersona.mjs`.
- 수정: `mergeSlowUser` 가 user 병합 뒤 `plays` 를 지운다. 다음 dump-user(업로드)·repersona 때 그 유저의 user.json 에서 `user.plays` 가 사라진다. 최근 플레이 정본은 R2 `plays/{id}.json`.
- 검증: `dump-fast-publish` 31 통과·1 실패(`CLI import is inert…`, 수정 전과 같음), 새 시험 `slow merge drops frozen user.plays from the current R2 user` 추가. 변이(삭제 제거) 시 새 시험만 실패. 스크립트 전체 실패 파일은 `dump-fast-publish`·`refresh-missing-songs` 로 수정 전과 같다.

### 2026-11-23 — SP 도달 NPS (배포 완료)

- `spReachNpsFor`와 덤프·백필에 SP 건반·스크 도달 NPS를 연결하고 실패 시 이전 값을 보존한다. SLOW 필드와 Edge 골격 null도 대응한다. 전체 테스트 735/735. 상세는 [공통 페이즈](../docs/phases/phase-sp-reach-nps-20261122/README.md).

### 2026-11-22 — user.json 에 동결된 users.plays 를 싣지 않음

- 증상: `user/{id}.json` 의 `user.plays` 가 2026-10-25 21:49 KST 판에서 멈춰 있었다(코치 `/api/{id}/plays` 는 최신).
- 원인: INF `c5a7ec5`(10-25)부터 최근 플레이는 프로필 RPC `p_plays` 대신 R2 `plays/{id}.json` 에 직접 쓴다. 그 뒤 DB `users.plays` 가 갱신되지 않는데 `dump-user` 가 계속 그 열을 select 해 옛 값을 실었다.
- 수정: `dump-user.mjs` users select 에서 `plays` 를 뺐다. 다음 공식 덤프부터 user.json 에 `user.plays` 가 없다(옛 user.json 의 값도 남기지 않음). 코치는 R2 `plays/` 를 먼저 읽고, 리모트 Play Log 는 INF 응답의 plays 를 쓰므로 바뀌는 것은 낡은 값이 사라지는 것뿐이다.
- 검증: `dump-user-plays` 11/11, 구코드로 되돌리면 새 테스트만 실패. 스크립트 전체에서 실패 4건(`dump-chart-dist`·`dump-fast-publish`·`refresh-missing-songs`)은 수정 전 HEAD 에서도 같다.

### 2026-11-21 — persona 배치 16축 저장

- `personaFor` 반환에 `layoutProfile` 배치 16축을 `{key,label,mean,n}` 으로 저장한다. 표본 미달 축은 null 이며 CN 6축은 제외한다.
- 코치 `getSkillProfile` 의 배치 프로파일은 persona job 저장값을 사용하고, 아직 생성되지 않은 경우 `missing/not_generated` 로 표시한다.
- 검증: `persona-arrange` 16/16 통과, 조각별 변이 검출 확인. 커밋 `1ed7f5973` 은 push 완료다.
- 남은 것: 배치 16축을 자연 갱신으로 채울지 `repersona-r2` 전체 실행(약 512명)으로 채울지 결정. 상세는 [페이즈 문서](../docs/phases/phase-coach-skill-profile-20261121/README.md) 참고.

### 2026-11-16 — user.json 결손 매일 점검·순차 자동 복구

- `dump-user` 가 조용히 반복 실패하면 user.json 의 `user` 가 비어도 아무도 몰랐다. 한 유저는 2주 동안 57회 실패했다. [dump-chart-dist.yml](.github/workflows/dump-chart-dist.yml)에 예약 실행 전용 job `check_user_recovery` 를 추가했다. 조건은 `needs: [dump]`, `if: !cancelled() && schedule` 이고, 권한은 이 job 에만 `contents: write`·`actions: read`, 제한 시간은 75분이다. 이 job 은 분포 게시가 끝난 뒤에 돌고, 앞 job 이 실패해도 돈다. 수동 실행에서는 돌지 않는다.
- [dump-chart-dist.mjs](.github/scripts/dump-chart-dist.mjs)에 `--check-user-recovery` 모드(`runUserRecovery`)를 추가했다. 기존 분포 실행은 바뀌지 않았다.
  - **판정**: R2 `user/` 전체를 8개씩 병렬로 읽는다. `user` 가 비배열 객체가 아니면 이상이다. 다만 Edge 골격(`isEdgeSkeletonUser`) 중 엄격한 ISO `_v` 가 0 이상 2시간 미만 전인 것은 유예한다. 깨진 JSON, 목록에 있는데 404, R2 오류는 검사 오류로 보고 디스패치하지 않은 채 실패한다.
  - **복구**: 한 번 실행에 최대 3명까지 순서대로 처리한다. 순서는 `_v` 없음, 오래된 `_v`, ID 순이다. 디스패치 직전에 다시 확인하고 `dump-user` 를 디스패치한다(204 만 성공, 재시도 없음). 이어서 `created>=T` 인 새 런이 보일 때까지, 그다음 `dump-user` 의 queued·in_progress 가 모두 0이 될 때까지 15초 간격으로 기다리고, R2 를 다시 확인한다. 유저당 20분, 요청당 30초가 상한이다. 성공은 런 결과가 아니라 R2 의 `user` 객체로 판정한다. 동시 디스패치로 users-list 병합이 서로 덮이는 경합을 피하려고 순차로 처리한다.
  - **종료**: 마지막에 전체를 다시 점검한다. 검사 오류, 디스패치·대기 오류, 복구 실패, 상한을 넘겨 처리 못 한 유저, 최종 잔존이 하나라도 있으면 `::error::` 를 남기고 실패한다.
- 검증: `dump-chart-dist` 와 워크플로 시험 36건이 모두 통과했다. 변이는 유예 경계, 미래 `_v`, 3회 상한, 정숙 조건, 새 런 확인, 페이지 넘김, R2 재확인, 잔존 실패, 디스패치 직전 재확인, dump job 에 잘못 넣은 명령까지 전부 검출했다. 실제 R2 로 로컬 실행하니 532명을 두 번 점검해 이상 0명이었고 86초가 걸렸다.

### 2026-11-16 — 신규 유저 Edge 골격 user.json 공식 덤프 통과

- 첫 업로드 때 Edge 빠른 덤프(`supabase/functions/_shared/dump-fast-worker.ts`)가 만드는 골격 user.json(`user`·`radars`·`osPattern`·`persona`·`spPersona`·`reachNps` 가 null, `fastGeneration` 있음)을 Actions `dump-user` 공식 경로의 `readPreviousDump` 가 「이전 공식 user 덤프 형식 오류」로 거부했다. 그래서 `이전 공식 덤프 상태 모름` 으로 매번 실패했고, 해당 유저의 이름·단위·★·r★·persona 가 영구히 비었다. 11월 실패 로그 기준 영향 유저는 5명이다.
- [dump-fast-publish.mjs](.github/scripts/dump-fast-publish.mjs)에 `isEdgeSkeletonUser` 를 추가했다. 느린 필드 6개가 모두 자기 속성이면서 정확히 null 이고 `fastGeneration` 이 유효할 때만 골격으로 본다. [dump-user.mjs](.github/scripts/dump-user.mjs)는 골격이면 `prevOk: true` 로 통과시키고, `calculateOfficialScores` 의 `previousUser` 에는 신규 유저와 같이 DB users 행을 넘긴다. 골격이 아닌 `user: null` 과 깨진 JSON 은 기존대로 중단한다. hist 없이 골격만 있으면 `missing hist` 로 중단하는 동작도 유지한다.
- 검증: 관련 시험 `dump-fast-publish` 31건, `dump-official-score` 11건이 통과했다. 전체 717건 중 실패 2건은 둘 다 이번 변경과 무관하다. `tests/dump-persona-split` 1건은 수정 전에도 실패했고, `snapshot-r2` 는 러너 직렬화 오류로 단독 실행하면 통과한다. 변이 4종 중 3종을 검출했다. 놓친 1종은 `=== null` 을 `== null` 로 바꾼 것으로, JSON 입력에서는 결과가 같다.
- 이미 골격으로 막혀 있는 유저는 push 뒤 `dump-user` 를 다시 디스패치해야 채워진다.

### 2026-11-12 — SP 유저★ 1회 백필 스크립트

- [backfill-sp-star.mjs](.github/scripts/backfill-sp-star.mjs)는 ohsorry-data 커밋 `ca0028572`와 테스트 보강 `06ef2f7c2`에 포함됐다. 업로드 경로의 `historyInputs` → `calculateOfficialScores`를 그대로 써 `sp_cpi`·`sp_star`만 가져오고, 이전 값의 SP 두 필드는 null로 넘겨 새 모델의 보류를 구분한다.
- 기본은 dry이며 `--write`일 때만 R2 `user/{id}.json`과 `uslice/{id}.json`을 If-Match로 고친다. 412 경합은 재시도 없이 기록하고 SQL에서 제외한다. `--null-policy=keep|clear`의 기본은 keep이다.
- Supabase에는 직접 쓰지 않고 `BEGIN; SET LOCAL ohsorry_internal.official_user_write = '1'; UPDATE public.users … sp_cpi, sp_star …; COMMIT;` 형식의 SQL 파일만 만든다. `SET LOCAL`은 users 웹훅 트리거 조건을 꺼 유저별 덤프 생성을 막고, RPC `upsert_user_official`과 달리 `date`를 덮어쓰지 않는다.
- 실행 명령은 `CLOUDFLARE_ACCOUNT_ID=607eea1b073bea6747e6e9b76f2d7b41 node --env-file=D:/work/ohSorryAdmin/.env .github/scripts/backfill-sp-star.mjs --out=<폴더> [--write]`다. Admin `.env`에는 계정 ID가 없다. 533명에 약 10분이 걸렸다. 테스트 8개가 통과했고 변이 10종(dry PUT, previousUser null, SET LOCAL, 412 SQL 제외, keep/clear, uslice, sp_cpi, 종료 코드, unchanged 판정, 412 기록)을 모두 검출했다.
- 2026-11-12 dry는 533명 중 변경 256, 같음 22, 새 모델 보류 35, SP 없음 214, 오류 6이다. 변화(새−옛)는 중앙 −0.6, p10 −1.4, p90 +0.5, 최대 5.4다. 정본 스냅샷 302명 중 297명은 일치하고 5명은 스냅샷 뒤 기록 갱신으로 0.1 차이가 났다. write(keep)에서 R2 user 255·uslice 255를 갱신했고 경합은 0이다. Supabase 현재 값과 다른 255행에 관리 API로 위 SQL을 실행해 재비교 차이 0, 웹훅 덤프 0건, `date` 변경 0행이었다. `dump-users-list` 워크플로를 수동 실행해 users-list를 재생성했고 R2·CDN에서 255명이 일치했다. 재실행 dry의 변경은 0이다.
- 보류 35명은 옛 값을 유지했고 그중 4명은 옛 값 9.7~12.4이며 R2 hist에 SP 기록이 없거나 hist가 비어 재계산할 수 없다. 오류 6명은 기존 데이터 이상으로 user 파일의 `user`가 null인 4명과 user 파일이 없는 2명이며 손대지 않았다. SP 클리어맵 집계 `dump-chart-dist`(KST 03:35)는 다음 정기 실행 때 새 값을 반영한다.

### 2026-11-08 — best/ 버전별 최고값 문서 신설

- `gridFromHistory` 경로를 재사용해 readback된 hist에서 채보×버전 최고값 `best/{id}.json`을 생성한다. slimRow 8필드의 `dp`·`sp`와 희소 flags를 담으며 histRevision은 진단용이다.
- Actions GUARD·누적/PREPARE·비누적 hist 무변경 실행과 Edge hist 게시 모드에서 CAS 및 readback으로 게시한다. 412면 현재 hist로 재계산하며 실패는 경고만 남긴다. Edge 경량 미게시 REST 합성과 repersona는 생성하지 않고 전용 백필은 없다.
- CF Worker에 best 경로와 user·hist와 같은 열거 감속, `fresh=1` 우회, 캐시 헤더·CORS를 적용했다. 비교 입력 검증을 선형 Set 검사로 바꿔 5,385행 실측을 6.5초에서 32ms로 줄였다.
- 테스트와 변이 확인을 완료했고 push했다. Worker 배포 여부는 별도 확인 대상이다.

### 2026-11-07 — SP 클리어 추천 자동 구간표

- `.github/scripts/dump-sp-clear-map.mjs`와 시험, `.github/workflows/dump-chart-dist.yml`의 별도 단계로 저장된 유저 sp★와 유저별 채보 최고 램프를 사용해 SP11 표 4개와 SP12 표 3개를 계산한다. 자산은 `data/sp-clear-map.json`이며 최초 게시 전이다.
- 기본은 무쓰기 관찰이다. 후보 전체는 `SP_CLEAR_MAP_CANDIDATE_JSON` 로그 줄에 남긴다. 최초 게시는 정본 404일 때 `workflow_dispatch` 입력 `sp_clear_map_initial`로만 한다.
- 자동 게시는 `SP_CLEAR_MAP_AUTO_PUBLISH`가 `'true'`일 때만 가능하다. 표 변동이 0.5 이하면 게시하고, 초과하면 보류한 뒤 같은 방향 후보가 3일 연속이면 게시한다. `GUARD_POLICY` 수치는 하루 간격 실측 전 임시값이며 2026-11-07에 스위치를 켰다.
- 검증: 데이터 시험 21건 합격. 실제 297명 기록에서 생산기 표 7개와 측정 정본의 값 차이 0, 곡 키 1,502개 동일. 메모리 R2로 게시 8단계를 확인했고 자산은 약 2.2KB다.

### 2026-11-05 — 웹 크롤 이력 필터와 replay 램프 분리 갱신

- `filterWebCrawlHistoryRows`를 적용했다. replay에서 EX와 램프를 독립적으로 갱신한다.
- 이 처리는 웹 크롤 입력뿐 아니라 INF·CSV 입력에도 적용된다.
- 별칭 규칙에 `song-version-before` scope 를 추가했다. 특정 `played_version` 의 기준 시각 이전 행만 다른 곡으로 옮기며, v34 Zenith 오귀속 이동에 쓴다.

### 2026-11-01 — uslice 요약 `seriesMax`

- [user-slice.mjs](.github/scripts/user-slice.mjs)(`2e1b59d`): 유저 이력의 SP·DP 공통 최신 `played_version`을 uslice 요약 `seriesMax`로 기록한다. DBR `-10`은 제외하며 INF는 0이다.
- 백필은 하지 않는다. 기존 유저는 덤프가 다시 돌 때 새 필드를 얻으며 그전 웹 곡 상세는 통산 점수를 표시한다. 시즌 점수 소비는 요약과 곡 이력 shard를 사용한다.
- 검증: `.github/scripts/*.test.mjs` 486/486 통과. DBR 제외 변이를 테스트가 검출했다. push·배포 전이다.

### 2026-10-26 — dump-fast publish 건너뜀 사유 로그

- `dump-fast/index.ts`: publish 모드에서 `runLightDump` 가 `ok:false` 이거나 `done:false` 면 `console.warn('dump-fast skipped', {id, generation, ok, done, reason})` 를 남긴다. 운영 Edge 가 10-25 13:32Z 이후 모든 깨우기에 409 를 냈지만 사유가 응답 본문에만 있어 어디에도 남지 않았다. 응답·게시 동작은 그대로다.
- 🔴 원인 수정 — `_shared/r2-s3.ts` GET 에 `accept-encoding: identity`. Deno fetch 가 압축을 요청하면 R2 가 약한 ETag(`W/"…"`)를 돌려줘, 워커 `parse` 가 strong ETag 검사에서 pending 마커를 null 로 보고 매번 `pending-changed` 로 건너뛰었다(빠른 게시 전면 미동작, 느린 Actions 경로만 반영). `r2-client.mjs` 는 이미 identity 로 받고 있었다. Deno 에서 같은 어댑터로 pending·user·hist·aliases·songs 5키 모두 strong ETag 확인.

### 2026-10-24 — Edge 경량안 L3 재작업: dump-user user 게시 세대 캡처·S3 CAS (기본 OFF)

- `dump-fast-publish.mjs` 에 CLI 하위명령 `capture-generation`·`publish-actions-user`·`complete-actions-pending` 추가. `dump-user.yml` 은 `vars.FAST_DUMP_LIGHT_GUARD=1` 일 때만 dump 직전 pending 세대를 캡처하고, user 를 R2 S3 `If-Match`(신규 유저는 `If-None-Match: *`)로 게시해 Edge 가 먼저 올린 빠른 4필드를 되돌리지 않는다. 키는 `CLOUDFLARE_R2_ACCESS_KEY_ID`·`CLOUDFLARE_R2_SECRET_ACCESS_KEY`, 미설정이면 실패(REST 폴백 없음).
- 1차 L3(aee0e37bc)는 if 블록 안 들여쓴 heredoc 종료 표지로 GUARD OFF 에서도 전 유저 bash 문법 오류를 내 되돌렸다. 재작업은 새 heredoc·인라인 JS 를 쓰지 않고, OFF 경로 본문은 89cacab16 과 같다.
- `r2-repersona.mjs` 를 돌리는 dump-user `persona` job·`repersona-r2.yml` 「Repersona on R2」 스텝에도 `FAST_DUMP_LIGHT_GUARD`·R2 S3 키 env 를 연결했다(종전엔 dump job 에만 있어 GUARD ON 이어도 L4 보호가 꺼진 채였다).
- `dump-fast-publish.test.mjs`: CLI 6건 + workflow 3건(OFF 본문 고정 대조·ON 순서, 모든 `run:` 블록 `bash -n` 실검사 — here-document 경고도 실패, WSL bash 거부·bash 없으면 실패). 변이 5종(들여쓴 heredoc·OFF 본문 1글자·capture id·If-None-Match·pending R2 키) 검출 확인.

### 2026-10-24 — 덤프 완료 마커·역기록 중복 덤프 제거

- `dump-user.yml`: user·hist 게시가 성공하면(누적 모드는 덤프 스텝의 hist 게시·검증을 인정) `pending/{id}.json` 에 `done`(게시한 user `_v` 원문)을 기록한다. `r2-client.mjs` `mergePendingDone` 이 기존 `since` 를 보존하고 `done` 을 뒤로 돌리지 않으며 ETag 조건부 PUT·충돌 시 재읽기(최대 3회). 마커 스텝은 실패해도 잡을 깨지 않는다(`continue-on-error`). 웹은 대기 중 이 작은 마커만 2초 간격으로 본다.
- `write-official-user.mjs`: 공식값 역기록을 `upsert_user_official`(Admin `sql/37`, service_role 전용 래퍼)로 호출한다. users 트리거가 이 표지가 있는 쓰기만 웹훅을 건너뛰어, 역기록이 같은 유저 덤프를 한 번 더 띄워 앞 실행을 취소하던 문제가 없어진다. 업로더 쓰기는 그대로 덤프를 띄운다.
- `cf/test/pending-poll.test.mjs`: pending 경로가 열거 감속 대상이 아니고 fresh 가 허용됨을 고정.

### 2026-10-24 — replay 잔여 NULL 보충(71317103 비멱등 해결)

- `replayScoreBuffer` 순차 처리 뒤 버퍼를 score_id 순으로 한 번 더 훑어 남은 NULL 만 채운다(note_count 는 같은 채보, BP 는 같은 채보·같은 non-NULL EX, 첫 non-NULL 우선). 날짜를 넘는 보충은 옛 SQL 16번부터 이어진 정본 규칙인데, 뒤에 새로 생긴 행(같은 EX·램프 상승·BP 없음)은 첫 replay 에서 못 채워져 재적용 때 값이 바뀌었다. 71317103 운영 입력: 5,472행·멱등·buildCandidate 통과·10-23 행 BP 115·100. 업로더 동기화 블록은 변경 없음.

### 2026-10-24 — Edge 빠른 경로 1단계: 운영 읽기 전용 그림자 대조

- `dump-fast-core.mjs` 에 `prepareFastDump` 추가 — 별칭 정규화 → replay → 후보 검증 → DP/SP 그리드·Recent 를 기존 덤프와 같은 순서로 계산하고 `fastPatch`(dp·sp·dpRecent·spRecent·fastGeneration·histRevision)를 만든다. 입력은 전부 주입(env·네트워크 없음).
- `supabase/functions/dump-fast`(Edge, `verify_jwt`) — `FAST_DUMP_MODE=shadow` + `x-fast-dump-shadow-secret` 일 때만 동작. iidxId 하나를 받아 R2 hist·user·별칭·songs 를 GET 하고 버퍼를 1000행 페이징(최대 50페이지)으로 SELECT 해 계산한 뒤, Actions 가 게시한 hist 바이트·user 빠른 필드와 해시로 대조한다. 계산 뒤 입력을 다시 읽어 바뀌었으면 판정 보류. 쓰기 능력(PUT·DELETE·RPC·pending)은 처리기에 넘기지 않는다.
- 측정 함수 `fastpath-bench` 코드·테스트·설정 제거(운영 함수는 별도 삭제).

### 2026-10-24 — 날짜 파싱 메모·Edge 측정 함수·dump-fast-core

- `score-history.mjs`(업로더 동기화 블록 정본)·`score-buffer.mjs` 의 `day`·`instant` 가 성공한 파싱 결과만 `Map` 에 메모한다(각 상한 32,768개, 넘으면 비움, 실패 입력 비저장 — 예외 동일). CPU 프로파일상 날짜 파싱이 병합·후보 검증 CPU 의 약 57%였다. 6,259행 normalize+replay+buildCandidate 0.41~0.45초 → 0.14~0.15초(A머신), 옛/새 대조 불일치 0, 실패 입력 캐시 변이 검출 확인. 크롤러 `dbConn.js`·Admin `batchAcUsers.js`·INF `supabaseSync.ts` 사본도 같은 줄로 맞췄다.
- `dump-fast-core.mjs`: `slimRow`·`recentHistoryFromRows`·user 조립을 env 없는 순수 모듈로 옮겼다(dump-user 출력 동일). Edge 빠른 경로와 Actions 가 같은 코드를 쓰기 위한 정본.
- `supabase/functions/fastpath-bench`·`_shared/r2-s3.ts`: Supabase Edge 측정 전용 함수(DB 미접근·`verify_jwt`). 10-24 도쿄 실측(메모 전) 6,460행 계산 p50 0.80~1.35초, buildCandidate 2회가 75%, 48회 중 1회 CPU 2초 초과. 측정 후 삭제 예정. Deno 에는 Node 전역 `Buffer` 가 없어 진입점에서 `node:buffer` 를 공급한다.

### 2026-10-24 — hist 병합 O(n²) 제거

- `replayScoreBuffer` 가 REST 행마다 누적 hist 전체를 `mergeScoreHistory` 로 재검증·복사하던 구조를 호출별 인덱스(naturalKey→슬롯, chartKey→best·NULL 보충 대기)로 바꿨다. 첫 행은 기존 `mergeScoreHistory` 로 처리해 검증 순서·예외 메시지를 보존한다. 별칭 충돌 그룹 재생(`normalizeAliasInputs`)도 같은 replay 를 쓴다. 업로더 공유 동기화 블록과 `buildCandidate` 검증은 변경 없음.
- 운영 실측(10-24, C200074777849 hist 6,259행)에서 normalizeReplay 203초·buildCandidate 408초 뒤 R2 PUT `EPIPE` 로 덤프가 실패했다. 옛/새 대조(84713c014 사본 vs 현재; 기존 테스트 호출 fixture 665건·공개 hist 6명 기반 합성 68건) 불일치 0, 예외 41건 메시지까지 일치. 6,259행 normalize+replay+buildCandidate 합계 836.6초 → 0.41~0.45초(A머신). 변이 3종(best 센티널·BP 보충·차단 등호) 검출 확인.

### 2026-10-24 — dump-user 단계별 시간 로그

- `dump-user.mjs` 를 CLI 로 실행할 때 첫 로그 「이전 덤프 읽음」 전까지의 단계별 경과시간을 `[timing] <단계> <ms>ms` 로 출력한다(리소스 로드·준비 단계 R2/Supabase 읽기·페이지별 scores 조회·hist/후보 PUT·병렬 조회 9항목·공식 계산·전체). 업로드 후 그리드·리센트 반영 지연(중앙값 약 2분·최대 약 6분)의 원인 측정용이며 동작 변경은 없다. 모듈 import·테스트에서는 출력하지 않는다.

### 2026-10-24 — 버퍼화 5단계: hist 기반 곡별 랭킹·1위 집계

- `dump-chart-rankings.yml` 이 매 30분·수동 실행마다 전체 hist를 읽어 곡별 랭킹과 `first-place-winners.json` 을 함께 생산한다. 입력 캐시는 없고 출력만 해시 비교해 변경된 ranking을 PUT하며, 1위 내용이 같으면 `_v` 를 유지한다. `dump-users-list.yml` 은 30분 songs, 일일·수동 users 관련 목록과 songs를 담당한다. `dump-user` 의 dirty marker와 `dump-chart-rankings` 의 기존 일일 18:20·증분 설명은 현행이 아니다.
- 신규 역할: `ranking-from-history.mjs` 집계, `ranking-history-input.mjs` 전체 입력 수집, `r2-client.mjs` R2 요청, `dump-first-place.mjs` 1위 출력, `dump-chart-rankings.mjs` 게시, `compare-history-rankings.mjs` 운영 대조. 테스트는 `.github/scripts/*.test.mjs` 에 있다.
- 채보 대표행의 최종 결정 키는 `JSON.stringify(normalized10ColumnRow)` 이며, 동률은 earliest-date·ID 순으로 정한다. 상세 규칙은 [data-serving.md](../docs/data-serving.md) 「5단계 결과 — hist 기반 랭킹·1위」를 따른다.
- `RANKING_HISTORY_MODE` 는 repository variable 이다. 미설정은 실패, `observe` 는 공개 게시 없이 계획만 기록, `publish` 만 게시한다. users 조회를 위해 Supabase 자격증명은 남지만 scores 및 ranking/1위 RPC는 호출하지 않는다.
- 운영 통과 기준은 전 채보 대조에서 실제 SQL 후보 행에 해당하는 `SQL 미정 일치` 이외 차이가 0인 것이다. 같은 EX 라는 이유만으로 허용하지 않는다. A 머신에서 push 전 실제 CLI `compare-history-rankings.mjs` 로 운영 읽기 전용 대조를 통과시키고, repository variable 을 `RANKING_HISTORY_MODE=publish` 로 설정한 뒤 push 한다. observe 경유는 파일 갱신 공백을 만들 수 있어 사용하지 않는다.
- 옛 SQL 랭킹 RPC·1위 MV 예약의 은퇴는 운영 의존을 확인한 뒤 별도로 수행하며 자동 완료로 보지 않는다.
- 부분 게시 실패와 재실행은 실패 키를 확인해 이어서 처리하고, 공개 복구 자료로 마지막 정상 파일을 보존한다. scores 삭제 후 DB 폴백은 금지한다. 전체 테스트는 `node --test .github/scripts/*.test.mjs` 로 실행하며 PowerShell glob 전달이 실패하면 `$rankingTests = @(Get-ChildItem .github/scripts -Filter *.test.mjs | ForEach-Object FullName); node --test $rankingTests` 를 쓴다. `node --test` 는 skipped가 있어도 exit 0이므로 pass/fail/skipped 수를 확인한다.

### 2026-10-23 — 버퍼화 4단계: 누적 hist·조건부 삭제·업로드 필터

- 누적 hist CAS·별칭 정규화·후보/manifest v2 지문과 snapshot 검증 기반 조건부 삭제를 반영했다. append 폐기, 기존 입력 의미 유지. 업로드 필터 정본은 `score-history.mjs` `filterScoreHistoryRows`; dbConn·INF·Admin 동기 사본 패리티 시험 `.github/scripts/tests/score-upload-filter.test.mjs` 는 로컬 수동 실행이며 CI 글롭 밖이다.
- 🔴 기존 3단계 배포 안내 대신 [data-serving.md](../docs/data-serving.md)의 「4단계 결과」를 따른다. 빈 별칭표 선게시 → data(누적 OFF) → gist → Web → Admin → INF → 구 업로더 비중 확인·SQL 03 → 01 → 누적 ON·운영 읽기 전용 대조 → 다음 daily snapshot 직후 89388691 시범 삭제 순이다. compact cron 중단으로 DB 가 증가한다. 운영 배포·삭제는 대기.
- 전 유저 삭제 확대·필터 O(n²) 최적화(3천 행 1.9초)·삭제 후 재유입 행 수 측정은 후속이다. 랭킹·1위 집계는 2026-10-24 5단계 결과를 따른다. 버전 bump 없음.

### 2026-10-22 — 버퍼화 3단계 운영 대조 수정·준비 모드 덤프 누락 수정

- 스위치 ON 전 운영 R2 읽기 전용 대조에서 찾은 공식 계산 결함 수정: DP 엔진 입력의 textage 키 제거(★·native★ 가 lv11floor 0.02 로 나오던 문제), `osPattern` 을 R2·DB 열 이름(`notes`…)으로, 피처 `soflan` 을 커널 키 `SOF-LAN` 에서, SP 이력 없는 유저는 SP r★ 미계산. 대조 6명 ★·native★·osPattern 37축 일치.
- `dump-user.yml`: 준비 모드 전역 그룹(`score-buffer-prepare`, cancel-in-progress false)을 없애고 모든 모드 `dump-{id}` + cancel-in-progress true 로 복원 — 전역 그룹은 대기 run 을 취소해 다른 유저 덤프를 잃었다(10-22 ON 7분 동안 4건, 누락 유저 수동 재디스패치). 4단계 삭제 실행 전에는 hist 작성자 전체 잠금을 따로 만든다.
- 테스트 463/463.

### 2026-10-22 — Supabase scores 버퍼화 3단계: 공식값 users 역기록(기본 꺼짐)

- `SCORE_BUFFER_PREPARE=1` 일 때만. `dump-user.yml` 이 R2 user 게시에 성공한 뒤 `write-official-user.mjs` 로 공식 ★·native★·r★·SP CPI/★·SP r★ tuple 을 `upsert_user`(sql/33 14인자), `osPattern` 을 `upsert_user_feature_score` 로 다시 쓴다. 새 RPC·DDL 없음.
- 웹훅 루프 차단: 쓰기 직전 DB 행에 RPC 의 실효 규칙(COALESCE·SP tuple 보존·동일 모델 GREATEST)을 적용해 바뀌는 게 없으면 POST 를 생략한다. 값이 바뀐 업로드당 덤프 1회가 더 돌 수 있다(묶음 2 C10 에서 제거 예정).
- dj_name·ereter_star·rank·plays 는 DB 최신값 재전송. 역기록 실패는 후속 스텝·persona·코치 job 을 막지 않고 마지막 `official-write-check` job 에서 실패로 드러난다.
- `tests/dump-persona-split` 테스트를 2단계 S6 concurrency 분기에 맞춰 갱신. 테스트 463/463.

### 2026-10-22 — Supabase scores 버퍼화 3단계 묶음 1: 덤프가 R2 hist 로 공식 계산(기본 꺼짐)

- 전부 `SCORE_BUFFER_PREPARE=1` 일 때만 동작한다. 미설정이면 덤프·repersona 는 이전과 같다.
- `official-score.mjs` 신설: hist grid 로 공식 ★·native★·r★·SP CPI/★·SP r★ tuple·`osPattern`(os_*)을 계산하는 순수 어댑터. ★ 래칫·SP r★ few_plays 규칙은 크롤러 정본(`calcOhsorryCore.js`)과 같다.
- `persona-lib.mjs`: `historyInputs()`(hist→DP/SP grid·차트·SP r★ 전 시즌 행)·`loadPersonaResources({official:true})`(Rating 모듈·ereter/CPI/피처 자산, 누락 시 예외).
- `dump-user.mjs`: 준비 경로에서 hist 게시·재다운로드 검증 뒤 그 hist 로 공식값을 R2 user 에 반영(이전값은 R2 우선, 404 신규만 users). 갱신 이력 RPC 는 유지.
- `r2-repersona.mjs`: 단일·배치 재계산을 R2 hist 기반 공식 계산·조건부 PUT(412 1회 재시도)으로.
- `patternScoreKernel.js` 를 운영 gist 에 게시(10-22, Rating 원본·크롤러 inline 사본 패리티 통과).
- 테스트 451/452(실패 1 = `tests/dump-persona-split` 워크플로 순서 검사, 2단계 S6 부터 기존 실패).

### 2026-10-22 — Supabase scores 버퍼화 2단계: 삭제 후보·게이트 준비(기본 꺼짐)

- 전부 `SCORE_BUFFER_PREPARE=1`(repo 변수) 일 때만 동작한다. 미설정이면 덤프·워크플로·snapshot 동작은 이전과 같다.
- `score-buffer.mjs` 신설: 덤프가 읽은 scores 행과 R2 에서 재다운로드한 hist 를 자연키·10열(날짜는 마이크로초)로 대조해 `meta/scores-delete-{id}.json` 후보 `{score_ids, hist:{key, sha256}}` 를 만든다.
- `dump-user.mjs`: 준비 모드에서 score_id 포함 전체 조회 → hist 조건부 PUT → 원본 재다운로드 대조 → 후보 조건부 PUT(`publishPreparedHist`). `dump-user.yml` 은 준비 모드에서만 전역 직렬 그룹·셸 hist PUT 생략.
- `snapshot-r2.mjs`: 준비 모드 daily 에서 후보·`scores-delete-manifest.json` 을 tar 에 동봉하고, 업로드한 tar 를 원본에서 다시 받아 검증한 뒤 `score-delete-gate.mjs` 로 삭제 계획만 세운다(`execute=false` 고정 — 실제 삭제는 4단계). 상위 실행부를 `main()`·CLI 가드로 감쌌다(dry-run 스모크로 기본 경로 확인).
- `score-delete-gate.mjs` 신설: 후보·hist 해시·snapshot 식별 검증, 200개 배치, 실행 시 `all-hist-writers` 잠금·삭제 어댑터 필수.
- 테스트 264/264(신규 snapshot 순수 JS tar 테스트 포함).

### 2026-10-22 — DBR R2 이관: 원본 대조 `--verify`·일반 hist 에서 DBR 제외

- `dump-dbr-history.mjs`: DB DBR 행과 R2 `dbr/{id}.json` history 를 자연키로 대조하는 coverage(누락·불일치·미완료·R2 추가 행) 보고, `--verify` 는 쓰기 없이 문제 시 종료코드 1. style 필터를 빼고 style≠1 은 오류로 중단.
- `dump-user.mjs`: hist 본문·행수·최신일 probe 에 `played_version=neq.-10`. DBR 행만 있던 hist 의 0행 전환만 허용하고 일반 hist 급감 방어는 유지.
- 🔴 F(hist 제외) 커밋은 운영 `--verify` 통과 뒤에만 push — 웹 v3 Recent 가 이력 미완료 유저에서 hist DBR 행으로 폴백하기 때문.
- 테스트 241/241.

### 2026-10-21 — Supabase scores 버퍼화 1단계: hist 기반 best 병합·grid 순수 모듈

- `.github/scripts/score-history.mjs` 신설: `mergeScoreHistory(hist, incoming)`(upsert_scores 의 historical-best·당일 교체·NULL 보충을 hist 10열 배열 위에서 재현)와 `gridFromHistory(iidxId, hist, songs, playStyle)`(make_grid_data 의 EX·램프 대표 분리·시즌 통합·DBR 제외). 날짜는 PostgREST timestamptz 원문을 보존하고 마이크로초로 비교한다(`dbr-history.mjs` 의 `instant()` 규칙).
- 현행 SQL 과 의도적으로 다른 점 2개: 같은 날 교체 때 새 값이 NULL 이면 기존 note_count·(EX 동일 시)BP 를 보존(재병합 멱등성), 한 요청 안 같은 채보 중복은 요청 전체 거부.
- 아직 운영 경로에 연결하지 않았다(import·workflow 변경 없음). 테스트 12개(`score-history.test.mjs`·`score-grid.test.mjs`), 결함 주입 4종 모두 검출 확인.
- 배경: Supabase 를 덤프 후 즉시 비울 수 있는 입력 버퍼로 만드는 재설계의 첫 조각.

### 2026-10-17 — r2-client 에 S3 호환 클라이언트 `s3R2Client`

- `.github/scripts/r2-client.mjs`: R2 S3 API(`<account>.r2.cloudflarestorage.com`, SigV4·region auto, ListObjectsV2 XML) 클라이언트를 명시 생성 API 로 추가했다. 기존 REST 클라이언트와 기본 선택은 그대로다. 자격증명은 `R2_ACCESS_KEY_ID`/`R2_SECRET_ACCESS_KEY` 또는 `CLOUDFLARE_R2_ACCESS_KEY_ID`/`CLOUDFLARE_R2_SECRET_ACCESS_KEY`.
- 이유: Cloudflare REST API 는 토큰당 5분 1200건 전역 제한이 있어 곡 피처 slice 수천 개 게시가 429·300초 대기에 걸렸다. S3 경로는 이 제한 밖이다(실측: 목록 4,465개 3.1초, 단일 PUT ETag=md5 확인).
- 재시도: 통신 오류·5xx 1/2/4/8초 4회, 429 는 별도 예산으로 Retry-After 존중. 테스트 6개 추가(서명 변이 시 3건 실패 확인).

### 2026-10-17 — 덤프·users-list 에 SP r★ 3열

- `user/{ID}.json` 의 `user`, `users-list.json` 행(일일 전체·증분 병합), uslice `summary.u` 에 `sp_r_star`·`sp_r_star_model_id`·`sp_r_star_formula_version` 을 DB 값 그대로 싣는다(null 보존, 음수 허용, 증분은 최신 덤프 값). slim·검색 projection 은 불변.
- 값은 크롤러(calcOhsorryCore v0.0.415)가 `users` 에 저장한 SP r★(U1, modelId 별). 웹 v3 SP 모드가 r★ 표시와 SP Σ 랭킹에 쓴다.

### 2026-10-17 — users-list 에 피처 NPS 원값(dp_feature_nps·sp_feature_nps)

- `users-list.json` 행에 `dp_feature_nps`·`sp_feature_nps` 추가 — 9키(NOTES·CHORD·PEAK·CHARGE·SCRATCH·PHRASE·JACK·TRILL·RAND) number|null 객체 또는 null. 값은 `phys/user/{ID}.json`(phys-line-v2, notes/s/hand)·`phys/user-sp/{ID}.json`(phys-line-sp-v1, notes/s/side) 의 `absolute.axes[축].line` 원값. 실력선에 SOF-LAN 축이 없어 9축. 퍼센타일·종합값은 저장하지 않는다(웹 계산).
- 공통 추출 `feature-nps.mjs`(schema·ID·모델/선/평균 버전·status=ready·stale 검증, 404 는 null, 통신·JSON 오류는 실패).
- 일일 전체 생성(`dump-users-list.mjs`)이 유저별 R2 GET 2회를 동시 4(`pool`)로 붙인다. `--users`/기본 실행은 R2 인증이 필요해 `dump-users-list.yml` Build 에 Cloudflare env 추가. `--songs` 는 무변경.
- 증분 병합(`merge-user-into-list.mjs`)은 기존 행의 두 필드를 보존만 한다(신규 유저 null). 개별 갱신 뒤 NPS 는 최대 하루 지연되고 일일 생성이 보정한다.
- 검증: `.github/scripts` 전체 370/370 · 변이(증분 보존 제거) 검출. 실제 Actions·R2 실행은 미검증.

### 2026-10-15 — user 덤프에 plays 포함

- `dump-user.mjs` 의 users 명시 select 에 `plays` 추가 — 기존 `user/{id}.json` 의 `user.plays` 로 INF 기록기 최근 최대 100판(원본 19열 문자열)이 실린다. 새 R2 키·워크플로 변경 없음.
- 🔴 Admin `sql/31`(users.plays 컬럼) 운영 적용 뒤에 반영해야 한다 — 컬럼이 없으면 덤프 select 가 실패한다.

### 2026-10-12 — SP 물리 실력선(phys-line-sp-v1) 생산·백필 경로

- `phys-lib`: SP 유저 evidence 를 `phys/user-sp/{ID}.json` 에 생산(dump.sp, 19축·notes/s/side, SP 기록과 정배 자산 비교 가정). DP `phys/user/` 경로 불변.
- `phys-assets`·vendor `physLine`: phys-line-sp-v1 자산 읽기·검증과 계산 계약 동기화.
- `refresh-coach-user`: DP 뒤 독립 SP 단계. dump-user 의 `SP_PHYS_*` 는 Repository variables 를 설정해야 켜진다 — 비어 있으면 건너뛴다(SP 자산 게시 전 활성화 금지).
- `backfill-phys`: 워크플로 입력 `model_version: phys-line-sp-v1` 로 SP 백필(모델별 체크포인트). shard resume 회귀 없음.
- CDN Worker: `phys/user-sp/{ID}.json` 공개 허용(Worker 배포는 별도).

### 2026-10-09 — 코치 추천 사전계산 producer

- `coach-precompute.mjs`: R2 `engine/coach-recs/current.json` 이 가리키는 웹 코치 엔진 묶음(지문 재검증)으로 기본 32칸을 계산해 `uslice/{ID}-coach-recs-{generation}-{cell}.json` + index `uslice/{ID}-coach-recs.json` 게시. 원본 변경 감지 시 index 미게시, 실패 시 이전 index 보존.
- dump-user·refresh-coach-user 는 기존 단계 뒤에 사전계산 step(continue-on-error — 기존 덤프·persona·물리 갱신에 영향 없음). repersona-r2 에 `coach_only` 입력(전체 백필).

### 2026-10-09 — persona·spPersona 에 축별 성향 수치 `rel` 추가

- 덤프 `persona.rel`·`spPersona.rel` = persona 엔진이 문장을 만들 때 쓴 최종 10축 수치(NOTES·CHORD·PEAK·CHARGE·SCRATCH·SOF-LAN·PHRASE·JACK·TRILL·RAND). 본인 평균 대비 중심값(_relScale 포함, 무차원), 결측은 null. 웹 v3 Analysis 막대가 문장과 같은 값·같은 시점으로 그리기 위함이다. 새 산식 없음 — 같은 `rich.persona` 에서 복사만 한다.
- 기존 유저는 `repersona-r2` 로 백필한다.

### 2026-10-09 — data Worker 유저 물리 실력선 공개 경로

- `phys/user/{ID}.json`(ID = AC 8자리·INF 대문자 1자+12자리)을 기존 공개 자산과 같은 ETag·캐시·CORS 경로로 서빙한다. 웹 v3 추천의 물리 판정이 코치 `/api/{ID}/profile` 을 거치지 않고 유저 실력선을 직접 읽기 위함이다. 다른 `phys/` 하위 경로는 계속 막는다.

### 2026-10-08 — 미사용 vendor 삭제·코드 배치 안내

- 소비 참조가 없는 `.github/scripts/vendor/patternScoreKernel.js` 사본을 삭제하고 물리 계산 vendor 설명을 `physLine.js`로 명확히 했다.
- 생산/서빙/vendor/테스트 경계와 DBR history·물리 실력선·유저 벡터 정본 관계, dump-uvec 의 Web v3 원본 모듈 소비(Pages 공개 유지 조건)를 안내하고 별도 tests 폴더까지 포함하는 로컬 검사 명령을 추가했다.

### 2026-10-06 — data Worker `chart-graph/` 공개

- 곡 상세 노트 그래프(`chart-graph/<textage id>.json`)와 DP 패턴 구간(`chart-graph/<id>.dp_<nor|hyp|ano|leg|beg>.runs.json`)을 공개 GET/HEAD 로 허용. 열거 제한 미적용, 그 밖의 경로·확장자·점 경로 탈출은 R2 조회 전 404.

### 2026-10-05 — 폐기된 물리 시그모이드 서비스 경로 제거

- 미사용 피팅 pool·vendor·전용 재현 테스트 제거, 실력선 v1/v2 생산·백필·공용 자산 계약 유지.

### 2026-10-05 — 코치 모집단 층 제거

- 코치 전용 동일 ★대 백분위 생산·야간 작업·API 계약을 제거. 업로드 물리 실력선과 공용 R2 rate gate는 유지. 웹 Analysis 상대평가와 persona 잔차는 유지.

### 2026-10-05 — 실력선 phys-line-v2 생산 경로

- 자산 로더·생산자·백필이 `phys-line-v2`(35축·DP 전채보 자산)를 읽는다. v1 경로 보존, repo variable `PHYS_MODEL_VERSION` 로 전환.
- 백필 checkpoint 키에 manifest 해시 포함(자산이 바뀌면 이전 진행 기록을 쓰지 않음), shard 당 1 req/s 게이트.

### 2026-10-05 — 코치 절대 실력: θ 피팅 → 피처별 평균 NPS 실력선(DBR 방식)

- 채보 축별 평균 NPS(`phys-line-v1` 자산) × 램프 가중(FC 1.00·EXH 0.95·HC 0.88·EASY/NORMAL 0.77·ASSIST 0.66·FAILED 0)으로 DBR 실력선과 같은 교차 보간 → 축별 50% 실력선·85% 안정선. 모델 피팅 없음, 유저 1명 수 ms.
- dump-user 후속 job 이 실력선을 직접 계산(별도 `refresh-coach-user` 기동 제거 → 업로드당 Actions job 1개 감소). 버전은 repo variables `PHYS_*`.

### 2026-10-05 — 코치 물리 실력 생산 (`refresh-coach-user`)

- θ 계약 버전은 `phys-clear-v1` / `q-samehand-2s-v1` / `ta-20261004` 이다. 불변 모델·차트·번들 자산은 R2 `phys/model/…`, `phys/chart/…`, `phys/bundle/…` 에 두고 `phys/manifest/…` manifest 가 자산과 버전을 고정한다.
- 생산 순서는 업로드 → `dump-user` 가 덤프를 R2 에 저장 → 별도 `refresh-coach-user` 계산 → 유저 결과를 R2 에 저장 → ohSorryWeb 이 읽기다. `dump-user` 는 계산하지 않는다. dump 성공과 후속 계산은 별도 job 이며, 계산 실패는 덤프 성공을 되돌리지 않는다.
- 업로드마다 `refresh-coach-user`가 `phys/user/<ID>.json` 물리 실력선을 갱신한다. 기존 유저 백필은 `backfill-phys.yml`이 담당한다.
- 실패 시 직전 성공 산출물은 stale 상태로 남고, 성공본이 한 번도 없으면 missing 이다. 산출 상태는 워크플로 실행 상태와 별도로 판정한다. ohSorryWeb profile·analysis 는 `skill_evidence` 와 `getSong?iidxId=` 병목 결과를 소비한다. Knowledge 는 v4 다.
- 관련 구현: `phys-lib.mjs`·`phys-assets.mjs`·`backfill-phys.mjs`. Rating 비공개라 물리 계산은 `vendor/physLine.js` 사본을 사용한다.

### 2026-10-04 — persona popmean 갱신 (디코더 시간축 수정 반영)

- 디코더 시간축 수정으로 패턴·피처 스코어가 바뀌어 persona 정규화 기준을 다시 만들었다. DP 336명 · SP 260명 표본. R2·gist 의 같은 이름 자산과 동일 바이트.
- **10-04 밤 시간축 산출물 운영 배포 완료**: 재생성 전 백업 = 운영 R2 바이트 일치(10-01 변경은 10-03 이미 배포). R2·gist에 patterns 4종 · feature-scores slim/meta/1112(08-31 판 현행화, 코치 소비) · sp-feature-scores-slim · sp-fallback-tier · sp-osr · dbr-inf-recommend · rhythm 3종 · weakness-popmean · persona-popmean(+sp) 게시 완료. ohsorry-data 루트 popmean 동기화(`7d421b16e`), 곡별 피처 slice 4,425, Supabase DP 백필 ok 363/skip 131/실패 0, dump-user 494명 재덤프(1명 실패), users-list 전체 재생성, uvec 남은 대상 0.
- 후속: `C248717108787` anon scores 조회 statement timeout `57014`(기존 문제). dump-uvec은 처리 중 한 유저의 `user/`·`arrange/` ETag 변경 시 「목록 이후 입력 변경」으로 회차 전체 중단하므로 유저 단위 skip으로 변경해야 한다. 임시 우회 `--max-users 60` 반복.

### 2026-10-04 — dump-uvec: 지워진 vec 복구 · 실패 유저의 회차 독점 해소

- 입력·완료 상태가 같아도 원격 `uslice/{ID}-vec-dp.json` 이 없으면 다시 만든다 — hist 만 바뀌어 Admin 이 vec 를 지운 유저가 영영 복구되지 않던 문제(웹은 전체 폴백이라 결과는 맞았지만 slice 절감이 사라졌다). `vec:null` 객체는 정상 존재로 본다.
- 계산 실패 유저가 매 회차 상한을 독점해 뒤 유저가 생산되지 않던 문제 — `meta/uvec-state.json` 의 `cursor` 로 회차마다 시작 위치를 돌린다. 실패는 완료로 기록하지 않고 다음 순환에 재시도, 회당 `maxUsers` 상한은 그대로.

### 2026-10-03 — README 를 현행 워크플로에 맞춤

- 현행 워크플로 11개·cron·R2 산출물 표 추가, git 데이터 커밋 중단·REST 업로드·ETag 메모 반영, songs cron 30분, Actions secrets 에 R2 토큰, `version.json` 은 현행 공유 자산 아님, 트리거는 CF Pages `functions/api/dump-trigger.js`(Vercel 아님).
- hist 는 `score_id` 를 담지 않는다 — 복원 범위를 값·자연키 기준으로 명시.

### 2026-10-02 — dump-uvec: 공통 자산을 R2 REST 로 읽기

- Actions 첫 수동 실행에서 `data.iidx.in` 공개 CDN 요청(songs·textage-meta·rating·zasa 등)이 전부 HTTP 403 — Cloudflare 존 보호가 데이터센터 IP 를 막는다(Worker 코드엔 403 없음). 웹 모듈(iidx.in)은 통과.
- 생산기는 `data.iidx.in` 자산을 같은 키의 R2 객체로 REST GET 한다(Worker 는 R2 바이트를 그대로 내보낸다). 입력 키는 본문 해시. REST 조회 장애는 회차 중단.

### 2026-10-02 — R6: 유저 벡터 slice 재계산기 · Worker `-vec-dp` 허용 (로컬 구현, 미게시·미배포)

- `dump-uvec.mjs`: iidx.in 에 배포된 웹 v3 모듈(`v3/services/uvec-slice.js` import 그래프)을 받아 `computeUvecSlice` 로 `uslice/{ID}-vec-dp.json`을 만든다 — 벡터 계산식 손사본 없음. `user/`·`arrange/` 원문은 R2 REST로 읽는다.
- 재계산 대상: user/·arrange/ ETag 변경 · 신규 · 입력 키(웹 모듈·계산 중 받은 자산 ETag 묶음) 변경 시 전원. 상태는 `meta/uvec-state.json`. 회당 100명·요청 간격 250ms·429 대기. 유저 데이터 때문의 계산 실패는 건너뛰고 다음 회차 재시도, 입력·자산 조회 장애는 회차 중단. 기본 dry-run, workflow `dump-uvec` cron(20·50분) = apply.
- Worker `USLICE_RE`에 `-vec-dp` 추가(배포 전엔 웹이 404 → 전체 경로로 폴백).

### 2026-10-02 — R6: 곡 패턴 slice 생성 (로컬 구현, 미게시)

- R2 `data/patterns-dp-{1112,0810,rest}.json` 3밴드에서 곡별 `data/song-patterns-dp-<textage ID hex>.json`(`{ v:1, id, c }`)을 만든다. 같은 채보가 두 밴드에 있으면 중단한다. 곡 상세 best 배치가 패턴 밴드 전체(4.4~16MB)를 받지 않게 하는 입력이다.
- 기본 dry-run, `--apply`에서만 md5 증분 PUT·DELETE. 회당 최대 500건, 요청 간격 250ms, 기존 대비 5%(최소 20건) 초과 삭제는 중단. workflow `dump-song-patterns`는 cron(10·40분) = apply, 수동 = dry-run.

### 2026-10-02 — R2: 곡 상세 공용 메타 묶음 생성 (로컬 구현, 미게시)

- R2의 songs·textage-meta·rating-slim·series-name·zasa 원본 5개에서 `data/song-meta-<songId>.json` 계약 v1을 생성한다. 같은 제목의 모든 변종 id·버전과 원본 순서, DP/SP 제목 폴백 후보를 보존한다.
- 기본 dry-run이며 `node .github/scripts/dump-song-meta.mjs --apply`에서만 변경된 md5의 PUT·사라진 곡 DELETE를 수행한다. 원본 조회/파싱/검증 또는 목록 실패 시 쓰기 전에 중단한다. 회당 PUT+DELETE 최대 500건, 페이지·재시도 포함 실제 REST 요청 간격 최소 250ms다.
- 새 workflow는 30분 cron과 수동 dispatch를 제공하고 동시 실행을 막는다. 수동은 기본 dry-run, cron은 apply이며 나머지는 다음 회차로 넘긴다. 기존 전체 자산·Worker는 유지한다.
- 🔴 곡명 norm 은 R2 `lib/normTitle.js`(마스터 게시본)를 받아 쓴다 — 손사본 금지. 기존 묶음 대비 5%(최소 20건)를 넘는 삭제는 원본 이상으로 보고 중단한다.

### 2026-10-02 — Wk: Worker uslice 서빙 허용

- 계약의 USLICE_RE를 그대로 허용하고 요약·기록·이력에 fresh=1 우회와 기존 열거 감속을 적용한다.
- 허용·거부 키, fresh 메모 우회, 캐시 HIT 감속 및 공용 경로 제외를 로컬 Worker 테스트로 검증한다. Worker 정규식은 계약대로 두 자리 NN을 허용하며 생산자는 00~15만 생성한다.
- `node --test .github/scripts/*.test.mjs cf/test/*.test.mjs`로 전체 테스트를 실행한다. 로컬 크기 분포는 `node .github/scripts/user-slice-sample.mjs 4f761cb18^`로 계산한다(Git의 과거 user 원본과 현재 로컬 hist 샘플, 네트워크·파일 쓰기 없음).

### 2026-10-02 — R4d: 유저 곡 이력 slice 추가

- hist 정본의 song_id(0번째)·play_style(7번째, SP=0/DP=1)로 모드·곡별 이력 shard를 추가한다. 8열 과거 행과 10열 현재 행, DBR 및 행 순서를 변형 없이 보존한다.
- 모드 정보가 전부 없으면 경고와 함께 DP만 생성한다. 일부 누락·알 수 없는 모드는 slice 실패로 처리하고 본체 덤프는 유지한다.

### 2026-10-02 — R3d: 유저 곡 기록 slice 증분 생산

- 고정 16 shard로 DP/SP 기록과 요약을 계산한다. 요약 u 는 곡 셸이 읽는 dj_name·star·r_star·sp_star 원문. 원본 user/hist JSON 생성·PUT은 유지하며 백필 없이 다음 단일 유저 덤프부터 생성한다.
- shard 목록 1회와 MD5 비교로 변경분만 PUT → 요약 PUT(같은 내용이면 생략) → 빈 shard DELETE 순서. 삭제를 요약보다 먼저 하면 옛 요약이 지워진 shard 를 가리켜 소비처가 장애로 읽는다.
- slice 계산·업로드 실패는 경고와 rc=1로 기록하고 본 덤프와 격리한다. 본체 PUT 뒤 별도 continue-on-error 단계에서 업로드한다.
- REST 공용 한도 1,200건/5분을 기준으로 slice 요청을 순차 250ms 간격으로 보낸다. 429 는 Retry-After 를 따르되 60초로 자르고(공용 `r2-client` — users-list 병합의 GET→PUT 레이스 창을 벌리지 않기 위해), 지시가 없으면 종전 백오프. 분산 실행 전체의 선제적 한도 보장은 하지 않는다.

### 2026-10-01 — DBR 백필: REST GET 에 ETag 가 없을 때 목록 ETag 사용

- Cloudflare REST 객체 GET 응답에 strong ETag 가 없어 dry-run 이 중단되던 것 수정: 목록 항목 etag 를 쓰고 GET 본문 md5 와 대조(불일치면 중단). `--apply` 는 PUT 직후 목록 etag 로 올린 본문을 검증. REST 가 조건부 헤더를 무시할 수 있다는 한계는 스크립트 머리 주석에 명시.

### 2026-10-01 — DBR 날짜 이력 백필 생성기 (R-5d, 🔴 미실행)

- `dump-dbr-history.mjs` + 수동 workflow `dump-dbr-history.yml`(dry_run 기본): DBR 행을 score_id 키셋 페이징으로 읽어 유저별 `dbr/{ID}.json` history 병합(scores 보존·기존 보유자 포함·ETag 조건부 PUT). `r2-client.mjs` 에 fetch 주입·조건부 읽기/PUT 헬퍼 추가(기존 함수 기본 동작 무변경).

### 2026-10-01 — DBR 날짜 이력 계약·계산기 (R-5a, 로컬)

- `dbr-history.mjs`: `dbr/{ID}.json` 호환 확장용 `history`(hist 10열 + score_id) 정규화·병합(같은 날 교체)·검증과 DBR Recent 날짜 목록·날짜별 행·직전값 계산(make_recent_* 패리티). 아직 덤프·업로드 연결 없음.

### 2026-10-01 — dump-user 가 신곡을 보면 songs.json 즉시 재생성

- 유저 덤프의 song_id(user dp/sp + hist) 중 R2 songs.json 에 없는 것이 있으면 Supabase songs 로 재생성해 R2 업로드(refresh-missing-songs.mjs). 없으면 비교만.
- 생성 로직은 dump-users-list 와 공용(songs-lib.mjs — 출력 바이트 동일, 비배열 페이지는 부분 결과 대신 오류).
- R2/Supabase 조회 실패·빈 결과·곡 수 감소·새로 찾은 곡 0 이면 업로드하지 않음. 단계 실패는 continue-on-error 로 본 덤프·users-list 병합을 막지 않음. 30분 예약·1일 1회 전체 재생성은 유지.

### 2026-09-30 — persona 가 유저 배치 입력(§27 A-5)을 반영

- dump-user 가 Supabase chart_arrange(DP) 를 읽어 persona 계산 입력 차트에 arrange 로 전달(persona-lib attachArrange). 정규화·랜덤 채보 제외는 gist calcWeakness normArrange.
- persona layoutProfile 도 entry.arrange 가 있으면 arrangeFeatureScores 로 변환해 읽음. nCharts·MAX- 통계·reachNps 는 전체 차트 기준 유지, 배치 없는 유저는 출력 바이트 동일.
- r2-repersona 도 실행당 1회 전량 조회 후 같은 결합(dp-arrange.mjs 공용 조회 — 페이징·전체 행수 검증, 실패 시 fail-closed). repersona-r2.yml 에 Supabase 시크릿 전달.
- 테스트: persona-arrange.test.mjs · dp-arrange.test.mjs.

### 2026-09-30 — `dump-chart-dist` 신설: 곡 상세 §17 실력대 분포 공개 파일 (미배포)

- 차트당 익명 `[r★, rate]` 쌍 목록을 `dist/dp/{song_id}-{diff}.json` · `dist/sp/{song_id}-{diff}.json` 로 만든다. 본문 `{"v":1,"samples":[[r,rate],...]}` — rate 내림차순 → r 오름차순(null 은 뒤), r 소수 2자리 · rate 4자리.
- 원천은 R2 전용: `user/` 전량 + `users-list-slim.json`(r★) + `songs.json` · `data/textage-meta.json`(노트수). Supabase 는 읽지 않는다. Rate = EX/(노트×2), 노트수는 웹 `viewRowToChart` 와 같은 규칙(INF 는 `note_count` 우선). 한 유저·한 차트당 1표본(최댓값). SP 표본의 r★ 는 null.
- 변경 판정은 `dump-chart-rankings` 와 같은 R2 목록 etag = 본문 md5. 원격에만 남은 `dist/` 키는 삭제. 원천 누락·유저 덤프 읽기 실패·유저 0명이면 쓰기 전에 중단(fail-closed). `--dry-run` 지원.
- 워크플로 `dump-chart-dist.yml` — 매일 KST 03:35(03:05 users-list · 03:20 ranking 뒤), 수동 `dry_run` 입력.
- Worker `cf/src/index.js`: `dist/(dp|sp)/{id}-{diff}.json` 공개 경로 허용.
- 🔴 push·Worker 배포·첫 백필 전(외부 노출 승인 대기). 실측(09-26 스냅샷): DP 6,803차트 · 차트당 중앙값 22명 · DP 총 약 4.4MB.

### 2026-09-29 — `dump-chart-rankings` 변경 판정을 R2 목록 etag 로 (매번 전량 PUT·429 해소)

- 증상: `--all` 을 연달아 두 번 돌려도 `PUT 6455, skip 0` — 같은 내용을 매번 전부 PUT 해 Cloudflare API 한도(5분 1200건) 429 로 수백 차트가 실패했다.
- 원인: `putIfChanged` 의 판정(`cdnEtag` = data.iidx.in HEAD)이 GitHub 러너에서 일치하지 못했다(로컬에선 정상). CDN 경로에 판정을 기대지 않는다.
- 수정: 시작 시 `listEntries('ranking/')` 로 R2 정본 etag 를 한 번 받아(1000건/요청) 본문 md5 와 비교한다. 목록 조회 실패는 작업 실패(마커 보존). `--all` 의 ranking 키 재조회도 이 목록으로 대체.
- `r2-client`: `listEntries(prefix)` 추가, `list()` 는 그 key 만 반환(요청 URL 불변).

### 2026-09-29 — R2 REST 목록 URL 수정 (`dump-chart-rankings` 첫 실행 404)

- 증상: `dump-chart-rankings` 첫 운영 실행이 `R2 LIST ranking-state/dirty/ HTTP 404` 로 실패.
- 원인: `list()` 가 `.../objects/?prefix=` 로 요청했다. objects 뒤 슬래시가 있으면 Cloudflare 는 빈 키 GET 으로 해석해 404(10007)를 준다. 목록은 `.../objects?prefix=` 여야 한다.
- 실측으로 응답 구조(`result[].key` · `result_info.cursor`, 마지막 페이지는 `result_info` 없음)도 확인했다.
- `r2-client.test.mjs` 추가: 실제 요청 URL 문자열·커서 페이징·404 throw·단건 경로 불변을 단정.

### 2026-09-29 — `pending/{ID}.json` 공개 경로 (업로드 직후 덤프 대기 마커)

- 왜: 웹 본인 stale probe 가 Supabase 최신 점수일을 읽던 것을 R2 로 옮긴다 — ohSorryWeb dump-trigger 가 dispatch 성공 뒤 `{since}` 를 쓰고, 웹은 since > user `_v` 면 `user/?fresh=1` 을 폴링한다.
- `?fresh=1` 허용: 폴링은 엣지 캐시를 건너뛰어야 한다.
- 열거 감속 제외: 방문당 1회인 폴링 경로라 감속 대상에 넣지 않는다.
- 마커는 지우지 않고 웹이 10분 넘은 것을 무시한다.

### 2026-09-29 — `ranking/{song_id}-{diff}.json` 곡 랭킹 R2 사본 + dirty 마커 증분 덤프

- 왜: 웹이 곡 상세를 열 때마다 RPC `get_chart_ranking_v2` 를 부르던 것 — 런타임 Supabase 읽기 제거.
- `dump-user` 가 이전 R2 덤프와 새 DP grid 를 비교해 바뀐 차트를 비공개 `ranking-state/dirty/{id}-{ms}.json` 마커로 남김(user PUT 보다 먼저).
- `dump-chart-rankings` 워크플로 30분 증분 + KST 03:20 `--all` 대조, 내용이 바뀐 파일만 PUT, 0행이면 삭제, 실패 시 마커 보존.
- Worker `ranking/` 허용(열거 감속·`?fresh=1` 제외), `ranking-state/` 는 비공개.
- 🔴 첫 배포 전 `--all` 1회 백필 필요.

### 2026-09-29 — `first-place-winners.json` 공개 자산 추가 (곡별 DP 1위의 R2 사본)

- 왜: 웹 v1 이 페이지 로드마다 Supabase RPC `get_first_place_winners` 를 전량 페이징하던 것을 R2 로 옮겨 런타임 Supabase 읽기를 제거한다.
- 생산: `dump-users-list` 워크플로 두 주기 모두에서 `.github/scripts/dump-first-place.mjs` 로 생성한다. 형식은 `{_v,n,w:{iidx_id:[[song_id,diff],...]}}` 이며, 순서 고정 페이징과 Content-Range 총수 대조를 수행하고 실패 시 업로드하지 않아 이전 사본을 유지한다.
- Worker: `ALLOWED_ROOT` 를 추가하고 열거 감속에서 제외했다(페이지 진입마다 받는 공용 단일 자산).

### 2026-09-29 — `arrange/{ID}.json` · `dbr/{ID}.json` 공개 경로 추가 (배치·DBR 점수의 R2 사본)

- 왜: 웹·코치가 배치 입력과 DBR 점수를 Supabase 에서 직접 읽던 것을 R2 로 옮긴다(egress 절감). 사본은 ohSorryWeb Pages Functions 가 저장할 때 R2 바인딩으로 갱신한다.
- 두 키는 `user/`·`hist/` 와 같이 엣지 60초 무리 · `?fresh=1` 원본 직독 허용(저장 직후 본인 재조회용).
- 열거 감속(`RL_ENUM`)에는 **넣지 않았다** — 프로필 1회에 `user/` 와 함께 요청되고 Rival 은 라이벌 수만큼 곱해져 사람도 20건/분에 닿는다. 옮기기 전엔 Supabase anon 으로 한도 없이 공개였으므로 후퇴가 아니다.

### 2026-09-27 — 캐시 미스 본문을 버퍼링해 엣지 캐시를 한 번에 채움 · `x-ohs-cache` 진단 헤더

- 미스 때 R2 스트림을 clone 해 `waitUntil(cache.put)` 하던 것을, 본문을 다 받은 뒤 `await cache.put` 하고 응답하도록 바꿨다(GET · 32MB 이하). 한국 요청이 가는 LAX 콜로에서 APAC R2 스트림이 수십 초라 `waitUntil` 30초 한도에 걸려 저장이 취소되고, 같은 파일이 여러 번 미스 났다(실측 `feature-scores-slim.json` 90s→69s→41s→1.75s).
- HEAD 는 캐시에 넣지 않는다(Cache API 는 GET 만 받는다). 32MB 초과는 종전 스트리밍.
- 응답에 `x-ohs-cache: HIT|MISS`(CORS expose 포함). 304 에는 없다.

### 2026-09-26 — ETag 메모를 stale-while-revalidate 로 (미국 콜로 HIT 인데 3.5초)

- 왜: APAC 버킷의 R2 `head`가 미국 서부 콜로에서 약 3초 걸려 본문 HIT에도 TTFB가 3.5초가 됐다.
- 어떻게: 30초가 지나도 기존 ETag로 즉시 응답하고, R2 `head` 갱신은 백그라운드에서 수행한다.
- 반영 지연 변화: 업로드 후 30초가 지난 뒤 다음 요청부터 새 본문이 반영된다(삭제는 백그라운드 확인 뒤 다음 요청부터 404).

### 2026-09-26 — 약한 ETag 로 304 가 안 나던 문제

- CF 가 압축하며 응답 ETag 를 `W/"…"` 로 바꿔 내보내는데, 워커는 R2 `httpEtag`(`"…"`)와 문자열 그대로 비교해 **브라우저 재검증이 늘 200** 이었다(기존 코드부터 있던 결함, 2026-09-26 라이브 실측).
- `if-none-match` 를 `W/` 를 뗀 값으로 비교하고, 목록형(`a, b`)과 `*` 도 받는다.
- 참고: R2 버킷 위치는 **APAC** 인데 한국발 요청이 미국 서부 콜로(SJC·LAX)로 라우팅돼, 캐시 미스 한 건이 4~10초 걸릴 수 있다. ETag 키 무기한 캐싱으로 이 비용은 파일·콜로별 최초 1회만 낸다.

### 2026-09-26 — 엣지 캐시를 ETag 키로 (무기한 캐싱 + 업로드 후 최대 30초 반영)

- 고정 캐시 키의 TTL 만료를 기다리던 한계를 없애고, `/<key>?etag=<ETag>`를 본문 캐시 키로 사용해 엣지에서 1년 캐싱한다.
- R2 업로드로 ETag가 바뀌면 새 캐시 키가 되어 purge 없이 새 본문을 사용한다. ETag 조회는 요청마다 R2 `head`를 치지 않도록 30초 캐시한다.
- 따라서 업로드 후 반영은 최대 30초이며, 브라우저 캐시는 60초다.
- Cloudflare 존의 Browser Cache TTL이 HIT 응답의 `max-age`를 14400으로 덮어쓸 수 있으므로 `Respect Existing Headers`로 설정해야 한다.

### 2026-09-26 — data.iidx.in 감속을 유저 열거 경로에만 (공용 자산 제외)

2026-09-24 에 넣은 IP 감속의 전 경로 공통 한도(`RL_BURST` 25/10초 → +3초 · `RL_STEADY` 90/60초 → +10초)가
**정상 사용자를 때리고 있었다.** v3 Recs·DBR 첫 진입이 공용 자산 15~19건을 받고 순차 await 단계마다 지연이 쌓여
**첫 진입 20초+**(사용자 실측 · curl 로 느린 응답 TTFB 가 3초 근처로 몰림). IP 단위라 한 공유기 뒤 기기가 한 바구니다.

- 공용 자산(`songs.json` · `data/` · `lib/`)은 감속하지 않는다 — 공개 레포에도 그대로 있는 파일이다.
- 브레이크는 유저 열거 경로(`user/` · `hist/` · `users-list*`)의 `RL_ENUM`(12/60초 → +10초)만 남긴다. 같은 날 한도를 **20/60초**로 올렸다(사용자 결정).
- `wrangler.toml` 에서 `RL_STEADY`·`RL_BURST` 바인딩 제거.

### 2026-09-22 — 격자 칸이 죽던 경로 둘을 막았다 (표본하한 `80` · 자 간 위반 clamp)

`bands` 선택기가 **정상인 칸을 두 경로로 버리고 있었다.** 실유저 24명 중 2명이 그 때문에
낮은 대역을 받거나 빈 화면이었다. 정본 `nps-reach.md` §7.2-7.

- **표본하한 `100` → `80`**(`BAND_MIN_PLAYED`). §5.5-3b④ 가 실측으로 「80 과 100 은 결과가 동일」을
  확인한 구간의 하단이다. `100` 이면 **81곡짜리 대역이 통째로 표본부족**이 되어 칸이 사라졌다.
- **자 간 단조성(`peak >= avg`) 위반 칸을 clamp 로 살린다.** `reachNps` 는 위반 시 신뢰도가 낮은 쪽
  (`boundaryTotal` 이 작은 쪽)을 `null` 로 지우는데(§5.2), 격자는 `avg`·`peak` 을 **둘 다** 써야
  칸이 선다. 지워진 쪽을 남은 쪽 값으로 끌어올린다 — 도달선이 **높아지는** 방향이라
  「이미 쉬운 곡이 도전으로 올라오는」 위험은 커지지 않는다.
  🔴 **`reachNps` 전역 동작은 무변경** — 격자 호출 경로에서만 보정한다.

**실측(24명 전수, 수정 전후 대조)**: 변화 2명 · **하락/상실 0명** · 나머지 22명 선택 칸 동일.

| 유저 | 수정 전 | 수정 후 | 경로 |
|---|---|---|---|
| ★6.86 | **빈 화면** | `10/exh` (64%, n=81) | 표본하한 |
| ★13.77 | `10/fc` | **`11/exh`** (31%) | clamp (`peak 11.5 < avg 14.04`) |

남은 빈 화면 2명은 별값 `0.02` 둘로 **cold start** 라 현행 추천도 0곡이다.

### 2026-09-22 — 덤프 `reachNps` 에 대역별 NPS 도달선(`bands`) 추가

3섹션 NPS 교체(정본 `nps-reach.md` §7.2-6)가 쓸 「이미 선택된 대역별 단일 도달선」이다.
**코치 Worker 는 CPU 예산이 10ms** 이고 이미 `1102`(Exceeded Resources)로 죽은 전례가 있어서,
격자를 요청 중에 계산할 수 없다 ⇒ 덤프 생산 시점에 미리 골라 싣는다.

- zasa 대역 `9~12` × 램프 4기준(`ec/hc/exh/fc`) 격자에서 **대역마다 칸 하나**를 고른다.
  🔴 **스코어 기준(a/aa/aaa)은 쓰지 않는다** — 섞이면 *이미 깬 쉬운 곡*이 도전으로 올라온다(§5.5-3b).
- 선택 규칙: **50% 최근접 → 동률이면 `played` 큰 쪽 → `ec,hc,exh,fc` 순**.
- 판정 순서·임계값은 `ohSorryRating/scripts/experiments/rec-landscape/08-nps-sections-probe.js:29`
  의 `cell()` 과 동일하다(`played>=100`, `0.30<=rate<=0.70`). 식을 새로 만들지 않았다.
- 폴백 도달선(§3.3)인 칸은 정상 칸으로 치지 않는다 — 달성 중앙값이라 stress 가 과대평가된다.
- `status` 는 확정된 6종만 쓴다. `status !== 'ok'` 인 대역에는 `avg`/`peak` 를 **넣지 않는다**
  (있으면 엔진이 쓴다고 오해한다).

🔴 **기존 `avg`/`peak`/`meta` 는 그대로다**(additive). `bands` 계산이 실패해도 그쪽이 죽지 않게
try/catch 로 감쌌다. `dump-user.mjs`·`r2-repersona.mjs` 는 **무변경** — `bands` 가 `reachNps` 안에
들어가서 `r2-repersona.mjs:162` 의 비교 스냅샷에 자동으로 포함된다.

실데이터 검증(유저 3명, star `1.13`/`7.96`/`13.77`): 대역별 status 가 정상 분포했고,
★1.13 의 대역 11 도달선 `avg=11.6` 이 관측 원자료에서 역산한 `11.80` 과 일치했다.
⚠️ R2 백필은 자격증명이 없어 실행하지 못했다 — 배포 시 `--only=<id> --dry` 부터 확인할 것.

### 2026-09-22 — `backfill-personas.mjs` 도 같은 `songs.json` ENOENT 를 안고 있었다

앞 항목이 `r2-repersona.mjs` 에서 고친 것과 **같은 문제**다. `4f761cb18`(데이터 git 추적 종료)가
`songs.json` 을 체크아웃에서 없았는데 이 스크립트도 모듈 최상단에서 `fs.readFileSync('songs.json')` 을
하고 있어 ENOENT 로 즉사한다. ⇒ `r2-client.mjs` 의 `getText('songs.json')` 으로 바꿈고,
**없으면 `exit 1`** 한다(빈 맵으로 진행하면 차트가 전멸해 persona 를 지운 채 써버린다).

⚠️ 이 스크립트는 **어느 워크플로도 부르지 않는다**(수동 로컬 도구). 프로덕션 장애가 아니라
보존된 도구가 실행 불능이던 것을 고친 것이다. R2 서빙본 백필은 `r2-repersona.mjs` 를 쓴다.

⚠️ 런타임 검증은 못 했다 — `getText` 가 R2 자격증명을 요구하고 로컬엔 `user/` 폴더도 없다.
확인한 것은 `node --check` · `getText` named export 존재 · 이 파일이 이미 top-level await 를 쓰고 있다는 점이다.

### 2026-09-22 — 도달 NPS 를 덤프에 실어 보낸다 + `r2-repersona` 가 3주간 죽어 있었다

앞 항목에서 helper 만 만들고 멈췄던 배선을 끝냈다. 코치 Worker 는 CPU 10ms 예산 때문에
전 레벨로 재질 수 없으니, 덤프가 `user/{id}.json` 에 `reachNps` 를 실어 주고 워커는 읽기만 한다.

- **`dump-user.mjs`** — 신규 덤프에 `reachNps` 필드 추가. persona 와 **같은 차트 배열**(`dpCharts`)을
  재사용해 두 값이 갈라지지 않게 했다.
- **`r2-repersona.mjs`** — 기존 R2 본도 제자리에서 같이 재산출한다(전체 재덤프 불필요).
  🔴 변화 비교 대상에 `reachNps` 를 넣었다 — 안 넣으면 persona 가 같은 유저는 도달 NPS 가
  새로 생겨도 **PUT 이 생략**된다.

🔴 **그 과정에 `r2-repersona.mjs` 가 2026-09-04 부터 실행 자체가 불가능했던 것을 발견했다.**
그날 데이터 파일 git 추적을 끊으면서 `songs.json` 이 체크아웃에서 사라졌는데,
이 스크립트는 여전히 `fs.readFileSync('songs.json')` 을 **모듈 최상단에서** 하고 있어
ENOENT 로 즉사한다. 그 커밋의 「소비처 전수 확인」이 이 파일을 놓쳐다.
⇒ `r2GetText('songs.json')` 으로 바꿈(`backfill-user-rstar.mjs` 가 이미 쓰던 사상).
REST probe 뒤로 옵긴다 — 이 GET 도 그 경로를 타기 때문이고, **없으면 중단**한다
(빈 맵으로 진행하면 전 유저 차트가 0건이 돼 persona 를 통째로 지우며 PUT 한다).

⚠️ `backfill-personas.mjs` 도 같은 ENOENT 를 안고 있다(이번 범위 밖). R2 에 없는 유저를
git `user/` 로 폴백하는 가지도 같은 이유로 죽어 있다 — `miss` 로 조용히 세고 넘어간다.

**실유저 검증**(`C200074777849`, 공개 CDN 본 4,224 슬림 row): 복원 4,224 → 차트 **4,163**,
`avg exh` **10.046** · `aa` **10.159** · `peak exh` **17.503** — helper 추가 시 측정값과 일치.
계산 **15ms**(Node 덤프라 무관). `meta.fallback` 은 6기준 전부 `false`.

### 2026-09-22 — 도달 NPS 를 전 레벨로 계산하는 helper `reachNpsFor` (코치가 lv11~12 만 보고 있었다)

코치 `/analysis` 의 `reach_nps` 가 **레벨 11~12 기록으로만** 계산돼 틀렸다. 코치 워커가
`data/patterns-dp-1112.json` 하나만 로드하기 때문이다. 실유저 `C200074777849` 에서
`exh`/`aa`/`aaa` 가 **전부 3.83** 이라는 무의미한 바닥값이 나왔다 — 그 유저는 lv11~12 에서 EXH 를
거의 못 깨서 도달선이 최하단 빈으로 붕괴했고, `fallback` 플래그로도 안 잡혔다.

🔴 **해법은 워커에서 계산하지 않는 것이다.** 전 레벨 patterns 를 워커에 얹으면 16.6MB 라 메모리가
못 버티고, 격자까지 넣으면 4,224레코드에서 CPU 10ms 예산을 초과한다(`1102` 전례).
⇒ **덤프 파이프라인에서 미리 계산해 싣는다.**

- **새 자산도 새 배급 경로도 필요 없었다** — `loadPersonaResources()` 가 patterns **3밴드
  (`dp-0810`·`dp-1112`·`dp-rest`)를 이미 전부 로드해 deep-merge** 하고 있었다.
  🔴 `patterns-all-slim` 은 쓰지 않는다(Gist 사본이 갱신되지 않는다는 기존 주석 그대로).
- 조인은 제목 정규화가 아니라 **`textage_song_id` + DP 차트 키**로 한다(동명이곡 충돌 회피).
  이를 위해 `chartsFromGridRows()` 산출물에 `textageSongId` 를 **추가**했다(기존 필드는 불변).
- 🔴 **「값 없음」과 「계산 실패」를 가른다** — 조인 0건은 12값 `null` + `total:0` 으로 **정상 반환**하고,
  자산·모듈 로드 실패는 **예외를 그대로 전파**해 호출부가 이전값 보존을 판단한다.
  이 레포는 fail-open 으로 원본을 지운 전례가 있다.
- `meta` 는 통째로 싣지 않고 `fallback`·`total` 만 추린다(덤프가 유저마다 700KB 다).

**실유저 검증**(`C200074777849`): 조인 **1,347 → 4,163** 레코드, 레벨 **1~12 전부**
(lv1 2곡 · lv10 892곡 · lv12 658곡). `avg exh` 3.83 → **10.05**, `aa` 3.83 → **10.16**,
`peak exh` 9.33 → **17.50**. **exh/aa/aaa 동일값 붕괴가 풀렸고** 단조성(ec 16.02 > hc 13.11 > exh 10.05)도 정상.

⚠️ 아직 **덤프에 싣지는 않았다**(`dump-user.mjs` 배선과 R2 백필은 후속). helper 만 추가한 상태다.

### 2026-09-20 — 워커 허용목록에 `users-list-slim.json` 추가 (산출은 됐는데 못 내주고 있었다)

🔴 **바로 위 항목의 후속 결함이다 — 자산을 만들어 올려도 여전히 404 였다.** 증분 병합은
`users-list-slim 갱신: 총 459 명 | 30956 bytes` 를 남기며 **R2 PUT 에 성공**하고 있었는데,
`cf/src/index.js` 의 `ALLOWED_ROOT` 에 키가 없어 **워커가 객체를 보지도 않고 404** 를 냈다.

- 🔴 **"초록인데 404" 의 정체** — 생산자(Actions)와 배급자(워커)가 다른 레포 파일이 아니라 **다른
  계층**이라, 생산 쪽만 고치면 끝난 것처럼 보인다. **새 루트 키를 만들면 워커 허용목록도 같이 열어라.**
  `user/`·`hist/`·`data/` 는 정규식이라 저절로 열리지만 **루트 키만 명시 집합**이다.
- `?fresh=1` 엣지 우회 대상에도 같이 넣었다 — 본체와 같은 생산자·같은 시점이라 본체만 신선하고
  슬림은 낡는 상태를 만들면 안 된다. 같은 이유로 엣지 TTL 도 본체와 같은 60초(별도 분류 없음).


### 2026-09-20 — `users-list-slim.json` 을 실제로 산출한다 (일주일간 404 였다)

🔴 **사고 — 웹이 찾는 슬림 자산이 프로덕션에 없었다.** `data.iidx.in/users-list-slim.json` 은
**404**(루트·`data/` 양쪽)였고, 오소리웹 v3 의 `users-list.js` 폴백 배열이 **항상** 2번째
`users-list.json`(실측 **77,066 B** gzip)으로 떨어지고 있었다. 정본이 약속한 **72 KB → 약 20 KB** 는
실현된 적이 없다.

- **왜 아무도 몰랐나** — 404 를 폴백이 조용히 흡수하고 `console.warn` 만 남긴다. 어디도 빨개지지 않는다.
  🔴 **「없으면 폴백한다」는 규칙은 「없는 게 맞는지」를 따로 검증하지 않으면 무조건 통과 경로가 된다.**
- **왜 없었나** — 산출 코드는 `ohSorryAdmin/scripts/dump-data-repo.js` 에만 있었고(2026-09-13 도입),
  그것은 **수동 전체 덤프일 때만** 돈다. 그런데 `users-list.json` 의 **현행 생산자는 이 레포의 Actions**
  (`merge-user-into-list` 증분 + `dump-users-list` 1일 1회)다. ⇒ 슬림이 붙을 자리에 안 붙어 있었다.

- **`.github/scripts/users-list-slim.mjs` 신설** — `toSlim(list)` 공유 모듈.
  🔴 **공유로 둔 이유는 이것이 이 계약의 세 번째 중복이기 때문이다** — 같은 구조의 중복(dumpUser 스키마
  이중 구현)이 **persona 37명 유실**을 냈다(2026-08-04 항목). 비배열·빈 배열이면 **throw** 한다
  (빈 목록을 PUT 하면 **R2 가 유일본**이라 전 유저 검색이 되돌릴 수 없이 날아간다).
- **`dump-users-list.mjs`** — full 을 쓴 직후 슬림도 쓴다. `--songs` 모드에서는 **쓰지 않는다**
  (그 분기는 full 을 재생성하지 않으므로, 슬림만 최신인 상태를 만들면 안 된다).
- **`dump-users-list.yml`** — 전체 재생성 분기의 `FILES` 에만 추가. `*/30`(songs 전용)은 그대로.
- **`merge-user-into-list.mjs`** — 검증 통과 직후 슬림도 PUT.
  🔴 **슬림의 원본은 `after`(PUT 뒤 다시 읽은 R2 확정본)이지 내가 만든 `list` 가 아니다.**
  `list` 를 쓰면 그 사이 다른 실행이 넣은 유저를 슬림에서 지운다 — 이 파일이 **253명 중 102명을
  옛 값으로 덮은** 사고를 낸 바로 그 지점이다. ⚠️ 슬림 PUT 은 **재시도 루프에 얹지 않는다**
  (full 은 검증까지 끝났으므로 슬림 실패로 다시 병합하면 안 된다).
  - 슬림 PUT 실패는 `::error::` + `exit 1` 로 **빨갛게 끝낸다.** full 성공은 메시지에 갈라 적는다.
    조용히 삼키면 이번 사고가 그대로 재현된다.

- **실측**(459명 기준, 2026-09-20): 비압축 252,031 → **30,956 B**, gzip **77,066 → 6,683 B(91.3% 감소)**.
  `--no-upload` 로컬 실행으로 증분 경로까지 검증했다(슬림 459명 4키 · 방금 병합한 유저 반영 확인).

### 2026-09-20 — 엣지 캐시 우회 `?fresh=1` 추가 (업로드→웹 반영 60초 단축)

크롤링 후 웹에 반영되기까지 1분이 넘었다. 구간을 갈라 보면 `Actions 큐+잡 20~26초` +
**`엣지 캐시 TTL 60초`** 인데, 뒤쪽 60초는 순수한 대기였다.

🔴 **purge 로는 못 푼다.** [cf/src/index.js](cf/src/index.js) 44~52 행에 이미 적어둔 그대로다 —
Cache API(`caches.default`)는 콜로별이라 `cache.delete` 가 그 데이터센터만 지우고, 존 단위
URL purge 는 Cache API 에 아예 안 먹는다. 전역 purge 가 되는 `ctx.cache.purge()` 는
**Workers Caching 이라는 다른 저장소** 용이다. 그래서 무효화가 아니라 **우회**로 간다 —
R2 원본 직독은 read-after-write 강한 일관성이라 방금 PUT 한 것이 바로 보인다.

**동작**

`?fresh=1` 이 붙으면 `cache.match` 를 건너뛰고 R2 에서 직접 읽는다. 그러고도
**`cache.put` 은 그대로 한다** — 폴링이 콜로 캐시를 갱신하는 부수효과가 생겨, 같은 콜로의
다른 사용자도 60초를 기다리지 않는다. 캐시 키는 지금처럼 **쿼리를 버린 정규 키**다.
`fresh=1` 을 캐시 키에 넣으면 일반 요청이 갱신본을 못 보고 캐시만 파편화된다.

**🔴 허용 키를 `user/` · `hist/` · `users-list.json` 으로 제한했다.**

`lib/` · `data/` · `songs.json` 에 `fresh=1` 이 와도 **조용히 무시하고** 평소 캐시 경로로 보낸다.
거부가 아니라 무시인 것은, 막는 게 목적이 아니라 비용이 목적이기 때문이다 —
`data/ohSorryRating.json` raw 2.15MB 등 **용량의 대부분이 그쪽**이라 우회가 열리면
R2 Class B 읽기와 egress 가 폭증한다. 고회전·소용량 키에만 연다.

`if-none-match` → 304 경로는 그대로 뒀다. 폴링 쪽에서 **「아직 안 바뀜」 신호로 쓴다.**

**⚠️ 소비처 주의** — 브라우저 `max-age` 는 여전히 60초다. 폴링하는 쪽이 같은 URL 을 반복
호출하면 **브라우저 자체 캐시에 막혀 폴링이 무의미해진다.** 호출부는 `cache: 'no-store'` 를
반드시 붙일 것.

**남는 지연** — Actions 큐+잡 20~26초는 그대로다. 이 변경으로 없어지는 건 엣지 60초뿐이고,
다른 콜로에서 보는 남들은 여전히 최대 60초 낡은 것을 본다(그건 Workers Caching 이전이라야 풀린다).

### 2026-09-04 — persona 보존 장치가 **한 번도 작동하지 않고 있었다** (R2 자격증명 누락)

바로 위 항목에서 만든 보존 장치가 배포된 뒤로도 **전혀 발동하지 않았다.** 워크플로 로그에 기존 유저가
매번 이렇게 찍히고 있었다:

```
이전 덤프 없음(신규 유저, C310967548465)
```

R2 에는 멀쩡히 있는데(`user/C310967548465.json` → HTTP 200, 136KB) 스크립트만 없다고 본 것이다.

**원인 두 겹**

1. 🔴 **[dump-user.yml](.github/workflows/dump-user.yml) 의 `Dump user from supabase` 스텝에 `CLOUDFLARE_*` 가 없었다.**
   앞뒤 스텝(R2 현재본 받기 · users-list 병합 · Upload)에는 전부 있는데 이 스텝만 빠졌다. 이전 덤프를
   **로컬 `user/` 폴더가 아니라 R2 에서 직접 읽도록 바꾼 게 바로 위 항목인데**, 그때 워크플로 env 를
   같이 안 옮겼다. 위 항목 말미에 *"그래서 R2 자격증명이 필요하다"* 라고 적어놓고도 그랬다.
2. 🔴 **`r2-client.getText` 의 wrangler 폴백이 `catch { return null; }` 이었다.**
   토큰이 없으니 `useRest === false` → wrangler 폴백 → Actions 에 인증정보가 없어 실패 → 그 실패가
   **`null` 로 뭉개져 404(신규 유저)와 구분되지 않았다.** 호출부는 세 상태를 제대로 가르게 고쳐놨지만,
   **그 아래 계층이 두 상태를 이미 합쳐서 올려보내고 있었다.**

**같은 날 네 번째 fail-open 이다.** 앞의 셋과 판박이 — 조회 실패를 값의 부재로 바꾸면 그게 곧 삭제다.
이번엔 호출부만 고치고 **그 호출부가 의존하는 계층은 안 봤다**는 점이 새롭다.

**수정**

- 워크플로 dump 스텝에 `CLOUDFLARE_API_TOKEN` · `CLOUDFLARE_ACCOUNT_ID` 추가. 왜 필수인지 주석으로 박았다.
- [r2-client.mjs](.github/scripts/r2-client.mjs) `getText` 의 wrangler 폴백도 REST 와 같은 규약을 지킨다 —
  키 없음 문구(R2 에러 10007)만 `null`, 나머지 실패는 **throw**. 문구 매칭이 빗나가도 안전한
  쪽(throw)으로 떨어진다. 호출부 3곳 모두 이미 throw 를 제대로 받는다:
  `dump-user`(→ 보존 경로), `merge-user-into-list`(→ 재시도 후 중단), `backfill-user-rstar`(→ `unavailable`
  이 아니라 `failed` 로 집계 + 종료코드 1).

**검증** — 다섯 상태를 실제로 확인했다.

| 경로 | 상황 | 결과 |
|---|---|---|
| REST | 존재하는 키 | 133,035B ✅ |
| REST | 없는 키 | `null` ✅ |
| REST | 인증 실패 | throw ✅ |
| wrangler | 존재하는 키 | 133,035B ✅ |
| wrangler | 없는 키 | `null` ✅ |

⚠️ 이 사고는 **아무 데이터도 지우지 않았다** — 보존이 필요한 회차(persona 산출 실패)가 마침 없었다.
방어가 통째로 없는 상태로 하루를 보낸 것이지, 이미 새어나간 건 아니다.

### 2026-09-04 — persona / spPersona 도 null 로 덮어쓰지 않게 (fail-open 차단)

같은 날 `users.star` 가 null 로 덮어써진 사고와 **같은 구조**가 여기에도 있었다. 그런데 더 나쁘다 — R2 `user/{id}.json` 은 **파일 통째 PUT** 이라 DB 의 `COALESCE` 같은 안전망이 아예 없고, R2 는 객체 버저닝도 없다(롤백은 일별 스냅샷뿐).

**새고 있던 곳 4개**

1. 🔴 `spPersonaFor` 는 **`return null` 을 한다**(`persona-lib.mjs:406` 등 — 표본 부족 시). **throw 가 아니라서 `catch` 가 안 걸리고**, 기존 복구 로직이 **아예 발동하지 않은 채** `spPersona: null` 이 기록됐다. `personaFor` 도 같은 계약이다.
2. 🔴 `rpcGrid(id, 0).catch(() => [])` — **SP RPC 실패가 "SP 데이터 없음"(빈 배열)으로 둔갑**했다. `spPersona` 만이 아니라 **`sp` 점수 행까지 빈 배열로 덮어쓴다.**
3. 복구 시도가 `try { readFileSync } catch { }` — **빈 catch**. 게다가 그 파일은 워크플로가 R2 에서 받아둔 것이라 **R2 GET 이 실패하면 그냥 없다.**
4. 같은 파일을 persona 용 · spPersona 용으로 **두 번 각각** 읽었다.

**수정** — [dump-user.mjs](.github/scripts/dump-user.mjs)

- 이전 덤프를 `r2-client.mjs` 의 `getText` 로 **한 번만** 읽고 세 상태를 구별한다: **있음 / 정당한 부재(404 = 신규 유저) / 모름(조회 실패)**. 마지막을 "없음" 으로 바꾸는 게 곧 삭제다.
- 산출값이 **`null` 인 경우도 throw 와 똑같이 실패로 취급**한다. 3번 구멍이 정확히 이 차이에서 생겼다.
- 산출 실패 + 이전 상태 **모름** → **덤프 중단**(`::error::` + 0 아닌 종료). 업로드 스텝이 `steps.dump.outcome == 'success'` 조건이라 아무것도 안 올라가고, 다음 업로드가 재시도한다. supabase 가 원본이라 잃는 건 그 회차뿐이다.
- SP RPC 는 **실패**와 **정상적인 빈 결과**를 구별한다. 실패면 이전 덤프의 `sp`·`spPersona` 를 재사용해 **DP 갱신은 계속 반영**되게 하고, 이전 덤프를 모르면 중단한다.
- 🔴 **검수 중 잡은 버그** — `let sp, spPersona;` 로 `undefined` 시작이라, `spPersonaFor` 가 **throw 하면 `spPersona === null` 가드가 안 걸리고** `JSON.stringify` 가 키를 빼서 **필드가 통째로 사라졌다.** 막으려던 바로 그 wipe 였다. `null` 초기화로 수정.
- `prev.sp` 가 배열이 아니면(옛 포맷·깨짐) 그것도 "모름" 으로 보고 중단한다.

⚠️ **`opts.baseDir` 제거** — persona 보존값을 로컬 `user/{id}.json` 에서 읽던 인자인데, 같은 날 그 폴더를 git 추적에서 끊어 로컬본이 없어졌다. 이제 R2 에서 직접 읽는다. 그래서 **R2 자격증명이 필요**하다 — 없으면 `r2-client` 가 wrangler 폴백을 타서 유저마다 프로세스를 스폰한다(전체 재덤프면 치명적). `ohSorryAdmin/scripts/dump-data-repo.js` 는 3번째 인자를 아직 넘기지만 무시된다(무해).

⚠️ **손대지 않은 것** — `rpcUpdateHistory(...).catch(() => null)` 에도 같은 fail-open 이 있다(HTTP 실패가 `null` 이 되고, 조건부 스프레드 때문에 기존 `dpRecent`/`spRecent` 가 새 객체에서 사라진다). 웹이 RPC 폴백을 갖고 있어 영향이 작다고 보고 이번엔 남겼다. `radars` · `osPattern` 은 실패하면 덤프 전체가 중단되므로 같은 구멍이 없다.

### 2026-09-04 — 데이터 파일 git 추적 종료 (`user/` 380개 · 84MB)

`dump-user` 의 `checkout` 단계가 11s 였다. **워킹트리 130MB 를 매 실행 받아오고 있었다.**

2026-08-09(§4)에 데이터 **커밋**은 중단했지만 **기존 파일은 지우지 않아** 계속 체크아웃되고 있었다. 그런데 실제로는:

- `user/$ID.json` — 받아온 직후 **R2 현재본이 덮어쓴다**(체크아웃본은 낡은 사본)
- 나머지 379개 — **한 번도 안 읽는다**
- `songs.json` · `users-list.json` — `dump-users-list.mjs` 가 **supabase 에서 새로 만들어** PUT 한다. 읽는 코드 0건

즉 84MB 를 받아 1개를 덮어쓰고 379개를 버리고 있었다. `git rm -r user songs.json users-list.json version.json` — **추적 396 → 22 파일, 워킹트리 130MB → 602KB.**

**소비처 전수 확인 후 지웠다** — CF Worker(`cf/src/index.js`)는 github raw 폴백이 없고, 다른 5개 레포에도 이 repo 를 raw 로 참조하는 곳이 0건이다. 주의할 곳 둘은 이렇게 정리했다:

- [r2-repersona.mjs](.github/scripts/r2-repersona.mjs) — 대상 목록은 **R2 `users-list.json` 이 1순위**고 git `user/` 는 폴백이었다. 코드 자신이 *"§4 이후 굳은 목록이라 신규 유저가 빠질 수 있다"* 고 경고한다. 폴백이 사라지면 `::error::` 내고 중단하는데, **굳은 목록으로 조용히 도는 것보다 낫다.**
- [backfill-personas.mjs](.github/scripts/backfill-personas.mjs) — 로컬 1회성 git 작업본 정리용으로 사용하던 은퇴 스크립트다. 파일과 관련 기록은 보존한다.

**남긴 것** — `persona-pop.json` · `persona-popmean.json` · `persona-popmean-sp.json`(합 16KB, `persona-lib` 가 읽는다) · `cf/` · `README.md`.

🔴 **히스토리는 안 지웠다.** 과거 커밋에 파일이 그대로 있어 `git checkout <commit> -- user/` 로 언제든 꺼낼 수 있고 `.git` 224MB 도 그대로다. 되돌리기는 한 줄이다.

⚠️ `.gitignore` 에 4개를 넣었다 — 워크플로가 로컬에 만드는 중간 산출물이라, 안 넣으면 누가 `git add -A` 한 번에 84MB 가 되돌아온다.

### 2026-09-04 — wrangler 제거, R2 REST 로 교체 (업로드→웹 반영 4.5배 지연 해소)

업로드 후 웹 반영이 갑자기 느려졌다. **우리 코드 변경이 아니었다.**

- `dump-user` 실행시간 **9/3 중앙값 59s → 9/4 265s**(최대 129s → 503s). 큐 대기는 0초라 잡 자체가 느려진 것.
- 단계별로 쪼개니 **`R2 user 현재본 받기` 하나가 188s → 334s** 로 전체를 지배했다. 본문은 `npx --yes wrangler@4` 다.
- 🔴 **`wrangler 4.129.0` 이 `2026-09-03T17:50:56Z` 에 배포됐다.** 그 시각으로 자르면 배포 전 36건 중앙값 **59s** / 배포 후 62건 중앙값 **261s** 로 경계가 정확히 일치한다. 패키지가 커진 게 아니다(15.17MB → 15.18MB, deps·optionalDeps·scripts 동일) — **`@4` 라는 가변 태그가 새 버전으로 해석되며 콜드 설치가 되는 것**이다.
- 🔴 **`npx` 는 잡 안에서 캐시된다.** 그래서 첫 호출만 비싸고 이후 스텝은 5~7s 였다. 즉 **한 군데라도 남기면 비용이 그쪽으로 옮겨갈 뿐**이라 전부 걷어내야 했다.

버전 고정이 아니라 **wrangler 자체를 제거**했다. 다음 릴리스에 또 터지면 안 된다.

- [dump-user.yml](.github/workflows/dump-user.yml) — GET 2곳·PUT 1곳을 `curl` R2 REST 로. [dump-users-list.yml](.github/workflows/dump-users-list.yml) — PUT 1곳.
- [merge-user-into-list.mjs](.github/scripts/merge-user-into-list.mjs) — **자체 wrangler 래퍼**(`r2-client.mjs` 를 안 쓰고 `npx` 를 직접 부르고 있었다)를 제거하고 `getText`/`putText` 로 교체. 임시 파일 경유도 같이 사라졌다.
  - 🔴 **실패 의미가 달라져 분기를 다시 맞췄다** — 종전 `r2Get` 은 모든 실패에 throw 였지만 `getText` 는 **404 만 `null`**, 나머지는 throw. `putText` 는 **throw 하지 않고 `{ok:false}` 를 반환**한다. `res.ok` 확인을 빠뜨리면 실패가 조용히 성공이 된다.
  - "베이스가 없거나 깨졌으면 중단한다" 정책과 GET→PUT→검증→재시도(5회) 구조는 **무변경**.
- 🔴 **다운로드 실패가 무음이던 것도 같이 고쳤다** — 종전 `>/dev/null 2>&1 || rm -f` 라 토큰이 죽어도 아무도 모른 채 매번 전체 재생성만 했다. **404(정상적 부재)와 401/403/5xx 를 구분**해 후자는 `::warning::` 을 남긴다.
- `users-list.json` 은 여전히 merge 스크립트만 PUT 한다(Upload 스텝은 `user/`·`hist/` 만) — 로컬 파일 쓰기가 사라져도 안전함을 확인했다.

⚠️ **남은 wrangler 사용처** — `snapshot-r2.mjs` · `r2-repersona.mjs` · `r2-client.mjs`(REST 우선, wrangler 는 폴백) 에 남아 있다. 이번 범위 밖(다른 워크플로)이지만 **같은 함정을 그대로 안고 있다.**

### 2026-08-29 — persona 성향축(점수형↔램프형)에 `star`·`r_star` 공급

`ohSorryRating/modules/persona.js` 가 같은 날 개정돼 gist·R2 배포됐다(트랙 A-2). 엔진이 「클리어 실력 대비 점수 높음/낮음」을 판정하려면 profile 에 **클리어 별값과 점수 별값이 둘 다** 실려야 하는데, 종전 이 profile 에는 `star` 조차 없었다. 사유·실측은 ohSorryRating CHANGELOG 및 `d:/work/docs/weakness-clear-vs-score.md` 참조.

- [.github/scripts/persona-lib.mjs](.github/scripts/persona-lib.mjs) — `personaFor(allCharts, R, userRow)` 로 3번째 인자(**선택**) 추가, profile 에 `star: recBaseStar(userRow)`·`rStar: userRow.r_star` 주입. `recBaseStar` 정책은 `ohSorryWeb/user/components/helpers.js` 의 `recBaseStarOf` 와 1:1(★0.5~2 는 `star` 우선, 그 외 `native_star`). `spPersonaFor` 는 손대지 않았다 — SP 는 `r_star` 가 없다.
- [.github/scripts/dump-user.mjs](.github/scripts/dump-user.mjs) — 웹훅 즉시생성 경로에 `user[0]` 전달(이미 `star,r_star,native_star` 를 조회하고 있었다).
- [.github/scripts/backfill-personas.mjs](.github/scripts/backfill-personas.mjs) · [.github/scripts/r2-repersona.mjs](.github/scripts/r2-repersona.mjs) — `data.user` 전달.

⚠️ **인자를 안 넘기면 섹션이 생략된다**(선택 인자). 그런데 DP 는 종전 문장도 함께 사라지므로, persona.js 배포만 하고 이 repo 를 늦게 푸시하면 그 사이 플레이한 유저는 스타일 줄이 빈 persona 를 받는다. **두 배포는 붙여서 할 것.**
- 기존 유저 전수 반영(`repersona-r2`)은 **돌리지 않았다** — 각자 다음 플레이 때 `dump-user` 가 갱신한다.

### 2026-08-24 — SP persona 배치축 개편 반영 (레인 의존 축 제거 + 축연타)

`ohSorryRating/modules/persona.js` 가 같은 날 개정됐다(gist 배포). SP 는 대부분 RANDOM + 고정 손배치라 정배 기준 레인 축(나선·중앙트릴·손이동)이 의미가 없어 배치 그룹에서 빠지고, RANDOM 불변인 **축연타(`AXIS_SPEED`)** 가 들어왔다. 사유·실측은 ohSorryRating CHANGELOG 참조.

- [.github/scripts/persona-lib.mjs](.github/scripts/persona-lib.mjs) `SP_LAYOUT_DEFS` 에 `AXIS_SPEED` 공급 추가 — 웹훅 즉시생성이 새 축을 못 채우면 배치 그룹이 통째로 빈다. `ohSorryRating` 의 같은 이름 상수와 1:1.
- [persona-popmean-sp.json](persona-popmean-sp.json) 교체(n=161 → 190) — 축 목록이 바뀌면 `lay.all`/`lay.groupDev` 분포가 통째로 달라진다. 구본을 두면 `AXIS_SPEED` 가 μ/σ 없이 raw 잔차로 나와 `축연타: 약함 (-7.7 편차)` 처럼 찍힌다.
- 기존 유저 반영은 `repersona-r2` 워크플로 수동 기동(persona/spPersona 필드만 read-modify-write).

### 2026-08-16 — persona 산출 경로에서 bp(미스카운트) 누락 수정

`ohSorryRating/modules/calcWeakness.js`(같은 날 개정, gist 배포됨)가 `missCount` 있는 차트에 한해 잔차를 보정하도록 바뀌었는데, 이 repo 의 persona 산출 체인은 raw row 에서 `bp` 를 읽고도 중간에서 버리고 있어 웹훅 즉시생성·백필 어느 쪽도 보정이 반영되지 않고 있었다.

- [.github/scripts/persona-lib.mjs](.github/scripts/persona-lib.mjs) `chartsFromGridRows`: 반환 차트 객체에 `missCount: r.bp` 추가.
- [.github/scripts/backfill-personas.mjs](.github/scripts/backfill-personas.mjs), [.github/scripts/r2-repersona.mjs](.github/scripts/r2-repersona.mjs) `rowsOf`: 슬림 row → grid row 복원 시 `bp` 필드 보존(누락돼 있었음).
- 확인: `scores` 테이블 기준 현재 `bp` 보유 유저는 DP/SP 합쳐 2명(`C200074777849`, `15116402`)뿐 — bp 도입 초기라 극소수.

### 2026-08-15 — scores 에 bp(미스카운트)/note_count(총 노트수) 컬럼 추가

- [dump-user.mjs](.github/scripts/dump-user.mjs): `SCORE_KEEP`/`HIST_COLS` 끝에 `bp`, `note_count` 추가 — 기존 소비처(웹 `HIST_I` 등)가 위치기반 인덱스라 배열 중간이 아닌 끝에 추가.
- **왜** — INFOhSorry(Reflux TSV 메모리 리딩)는 이미 missCount/noteCount 를 파싱하고 있었지만 supabase upsert row 에는 빠져있어 저장이 안 되고 있었다. `scores` 테이블에 두 컬럼 추가 + `upsert_scores` RPC 재정의(`ohSorryAdmin/sql/14_scores_bp_notecount.sql`, 운영 DB 적용 완료) 후 R2 덤프 파이프라인도 맞춰 반영.
- ⚠️ INFOhSorry 쪽 실제 업로드 코드(`supabaseSync.ts`)는 아직 두 값을 안 보냄 — 당장은 두 컬럼 다 NULL 로 쌓인다. 후속 작업 필요.

### 2026-08-14 — users-list 병합에 검증-재시도 도입 (동시쓰기 레이스 실증 후)

- **무슨 일이 있었나**: 별값 백필로 `users` 386명을 한꺼번에 UPDATE → Database Webhook 이 **386번 발화** → `dump-user` 386개가 동시에 실행. `users-list.json` 은 read-modify-write 라 겹친 실행끼리 서로를 덮어써 **253명 중 102명(40.3%)이 옛 값으로 고착**됐다. 목록 자체(386명·결손 0)는 온전했지만 개별 star 값이 뒤처졌다.
- **근본 원인**: 종전 워크플로는 **병합 스텝에서 GET 하고, 한참 뒤 업로드 스텝에서 PUT** 했다. 그 사이(수십 초)가 통째로 레이스 창이었다. 평소엔 동시 실행이 드물어 잘 안 터지지만, 대량 업데이트가 한 번 들어오면 40% 가 어긋난다.
- **수정** — [merge-user-into-list.mjs](.github/scripts/merge-user-into-list.mjs) 가 **GET → merge → PUT → 검증 → 재시도**를 전부 담당한다:
  - GET 직후 바로 PUT 해 **레이스 창을 최소화**
  - PUT 뒤 다시 읽어 **내 항목의 `date` 가 실제로 반영됐는지 검증**, 덮였으면 **지수 백오프 + 지터로 최대 5회 재시도**
  - 5회 모두 실패하면 `::error::` 로 남기고 종료 — 카드(`user/`·`hist/`)는 다음 스텝이 정상 업로드하므로 서빙은 멀쩡하고, 목록만 1일 1회 전체 재생성으로 밀린다
  - `--no-upload`(로컬 병합만) 옵션 추가 — 테스트용
- [dump-user.yml](.github/workflows/dump-user.yml): 병합 스텝의 `wrangler r2 object get` 제거(스크립트가 담당), **업로드 스텝의 `users-list.json` PUT 제거** — 여기서 또 올리면 검증을 통과한 최신본을 이 잡의 낡은 로컬 사본으로 되돌린다.
- ⚠️ **`wrangler` 는 `--if-match` 를 지원하지 않는다**(옵션 자체가 없음). 낙관적 잠금(조건부 PUT)을 쓰려면 S3 API 직접 호출 + 별도 Access Key 가 필요하다. 검증-재시도는 차선책이며, 완전한 상호배제가 아니다 — 최종 보정은 여전히 1일 1회 전체 재생성이 담당한다.
- 📌 **users 를 대량 UPDATE 하는 작업(백필 등)은 webhook 을 인원수만큼 발화시킨다.** 386개가 큐에 쌓여 전부 빠지는 데 40여 분이 걸렸다. 앞으로 대량 백필 시에는 이 점을 감안할 것.

### 2026-08-10 — 스코어링 마스터 칭호 기준 교체 (persona-lib)

- [persona-lib.mjs](.github/scripts/persona-lib.mjs): `maxMinusStatsOf()` 신설 — **어나더+(ANOTHER/LEGGENDARIA) 채보 중 MAX-권(스코어율 ≥ 17/18) 비율**을 DP(`c.noteCount`)/SP(`spKeymaps.noteByKey` 조회) profile 에 `maxMinusStats: { share, tot }` 로 주입(표본 <30 이면 null). 판정 자체는 persona.js(gist) 가 `share ≥ 0.70` 으로 수행 — 종전 overallResid p90 기준 폐기.
- **왜** — SP 부여율이 인구 표류로 설계(~10%)에서 17.4%까지 벌어짐. 새 기준 실측: DP 7.9% / SP 3.8%. ⚠️ ohSorryRating 의 persona.js·dump 스크립트 2종과 **4곳 산식 1:1 동기** — 반영에는 persona.js gist 재배포 + 이 repo push + 전수 백필(r2-repersona) 필요.

### 2026-08-09 — r2-client 토큰을 `CLOUDFLARE_R2_TOKEN` 우선으로

- [r2-client.mjs](.github/scripts/r2-client.mjs): REST 토큰을 `CLOUDFLARE_R2_TOKEN`(로컬 .env) 우선, 없으면 `CLOUDFLARE_API_TOKEN`(Actions 시크릿 이름)으로.
- **왜** — 로컬 `.env` 의 CF 토큰이 용도별로 3개(DNS·Pages·R2)가 되면서 이름으로 구분하게 됐다. 종전 로컬 `CLOUDFLARE_API_TOKEN` 은 DNS 토큰이라 **R2 권한이 없어**(실측 403) 로컬 실행(dump-data-repo 등)의 REST 가 조용히 실패했다. Actions 는 R2 권한 있는 토큰이 `CLOUDFLARE_API_TOKEN` 시크릿으로 등록돼 있어 **무영향**.

### 2026-08-09 — git 데이터 커밋 중단, R2 가 유일본 (CF 통합 §4)

- [dump-user.yml](.github/workflows/dump-user.yml) / [dump-users-list.yml](.github/workflows/dump-users-list.yml): **commit/push 스텝 제거.** 권한도 `contents: write` → `read`. 덤프 산출물은 R2 PUT 만 한다.
- **왜** — `.git` 이 219.7MB / 커밋 13,571개까지 불었고 계속 늘고 있었다. 롤백 수단은 이제 **R2 스냅샷**(§2, 일별 30 + 월별 12)이 맡는다. hist 가 무손실(§1)이라 오히려 복원력이 낫다. 기존 git 이력은 지우지 않는다 — 더 늘지 않을 뿐.
- `dump-user.yml` 의 **"1일 1커밋 판정" 스텝 삭제** — 커밋 자체가 없어져 판정할 것이 없다.
- ⚠️ **`merge-user-into-list.mjs` 가 빈 베이스에서 중단한다** — 종전엔 파싱 실패 시 빈 배열로 시작했다. git 이 데이터를 들고 있을 때는 cron 전체 재생성이 복구했지만, 이제 **R2 가 유일본**이라 빈 목록을 PUT 하면 전 유저가 사라진다. 워크플로도 R2 취득 실패 시 폴백 없이 중단한다(종전엔 git 본 폴백).
  - 중단해도 서빙은 멀쩡하다 — R2 의 기존 목록이 남고, 그 유저의 `user/`·`hist/` 는 다음 스텝이 올린다. 목록 반영만 다음 회차/전체 재생성으로 밀린다.
- ⚠️ **`r2-repersona.mjs` 의 대상 목록을 R2 `users-list.json` 기준으로 변경** — 종전엔 git 의 `user/` 폴더를 readdir 했는데, 커밋을 멈추면 그 폴더가 그 시점에서 굳어 **이후 가입한 유저가 영영 대상에서 빠진다.** REST probe 도 고정 키(`users-list.json`)로 옮겨 목록 취득보다 먼저 돌게 했다.
- 📌 **repo 의 `user/`·`users-list.json`·`songs.json`·`version.json` 은 이 시점의 스냅샷으로 굳는다.** 현재값이 아니다 — 현재값은 R2(`data.iidx.in`)뿐이다. 이 파일들을 소스로 R2 에 PUT 하지 말 것(유저 점수가 롤백된다).
- 검증(2026-08-09): `dump-user` 실유저 트리거·`dump-users-list` 수동 실행 모두 전 스텝 success, **git 커밋 0**, R2 만 갱신. 서빙 확인 — users-list 371명 / songs 2,216곡 / 카드 `_v` 방금 시각 / hist 3,274행 / persona 정상.

### 2026-08-09 — gist → R2 미러 워크플로 신설 (이중 배포 안전망 · CF 통합 §3)

- **[mirror-gist-r2.mjs](.github/scripts/mirror-gist-r2.mjs)** + **[mirror-gist-r2.yml](.github/workflows/mirror-gist-r2.yml)** — gist `c3da608…` 의 현재 내용을 `lib/`·`data/` 로 미러. cron `*/30`.
- **왜** — 주요 배포 경로는 공용 퍼블리셔(ohSorryAdmin `publishAsset.js`)가 gist·R2 양쪽에 동시에 올리지만, gist 를 갱신하는 생산자는 그 외에도 있다(`parseTextage`·`fetchEreterData`·`fetchZasaData`·`uploadGist`). 생산자를 하나씩 쫓으면 **새로 생길 때마다 또 놓치므로**, gist 전체를 주기적으로 흘려보내 빠짐없이 덮는다.
- **비용** — gist 메타 1회 GET 으로 `updated_at` 을 보고 직전과 같으면 **파일을 하나도 받지 않는다.** 바뀐 회차에만 전 파일을 받아 md5 를 R2 etag 와 대조하고 다른 것만 올린다. gist 는 공개라 인증도 불필요(시크릿 하나 덜 둔다).
- `--force` 는 `updated_at` 게이트를 무시한 전수 대조 — **초기 이관도 이걸로 한다**(로컬 wrangler 로 42회 스폰하는 것보다 빠르고 안전).
- 상태는 `mirror/gist-state.json`(Worker 허용키가 아니라 비공개). **실패가 있으면 상태를 갱신하지 않는다** — 갱신하면 `updated_at` 게이트에 걸려 실패분이 영영 안 올라간다.
- ⚠️ **etag 비교 시 `W/` 접두사를 벗긴다** — node fetch 가 gzip 을 요청해 CF 가 약한 검증자를 준다. 안 벗기면 매 회차 전 파일을 재업로드한다(§1 백필에서 겪은 것과 같은 함정).
- ⚠️⚠️ **gist 쓰기를 중단하는 순간(§3 ③) 이 워크플로를 반드시 끄거나 지울 것.** 그때부터 R2 가 최신이고 gist 는 화석인데, 미러가 계속 돌면 **낡은 gist 내용으로 R2 를 되돌린다.** 같은 이유로 이중 배포 기간에는 "R2 에만" 수동 업로드해서도 안 된다.
- **초기 이관 완료(2026-08-09)** — `force=true` 로 42개 전부, 실패 0, 약 3초. 검증: content-type 확장자대로, 내용 gist 와 md5 일치, `OSR13.5+.js` 정상, 비허용 키(`lib/evil.txt`·`data/*.js`·`mirror/gist-state.json`) 전부 404. 재실행 시 게이트가 걸려 파일 취득 0.
- 📌 이 시점에서 **읽는 쪽은 아직 아무도 없다** — 웹·INF 모두 gist 를 본다.

### 2026-08-09 — Worker 에 `lib/`·`data/` 허용 + 확장자별 content-type (CF 통합 §3)

- [cf/src/index.js](cf/src/index.js): 허용키에 `lib/<name>.(js|css)` · `data/<name>.json` 추가 — 종전 gist `c3da608…` 이 뿌리던 코어 JS·데이터 JSON 42개의 이전 대상. gist raw 는 `max-age=300` 고정이라 캐시를 우리가 못 쥐었는데 R2 로 오면 Worker 가 쥔다.
- **content-type 을 확장자로 결정**하도록 변경 — 종전엔 전부 `application/json` 이었다. JSON 만 서빙할 땐 맞았지만 JS·CSS 까지 그렇게 내보내면 `<link rel=stylesheet>` 같은 소비처가 깨진다.
- 파일명 문자 클래스에 `.`·`+` 를 포함 — `OSR13.5+.js`·`patterns-dp-0810.json` 이 실재한다. `..` 는 `keyOf` 가 먼저 막으므로 traversal 위험 없음.
- 배포는 ohSorryAdmin `scripts/publishAsset.js`(gist + R2 이중 배포).

### 2026-08-09 — R2 스냅샷 백업 신설 (일별 30 + 월별 12 · CF 통합 §2)

- **[snapshot-r2.mjs](.github/scripts/snapshot-r2.mjs)** + **[snapshot-r2.yml](.github/workflows/snapshot-r2.yml)** — `user/` + `hist/` + 루트 JSON 을 tar.gz 한 덩어리로 묶어 `snapshot/` 에 보관. cron **UTC 19:00 = KST 04:00**(전체 재생성 KST 03:05 직후라 정합성 보정이 반영된 상태를 담는다). KST 1일이면 monthly 도 같이 만든다 — 다운로드를 재사용하므로 추가 비용이 없다.
- **왜** — R2 는 객체 버저닝이 없다. §4 로 git 데이터 커밋을 중단하면 이게 유일한 롤백 수단이 된다. 낱개 복사가 아니라 tar.gz 인 이유는 371×2 개를 개별로 두면 Class A 요청만 늘고 관리가 번거롭기 때문.
- ⚠️ **sanity check 후에만 생성** — 직전 스냅샷(`snapshot/index.json`) 대비 유저 수·이력 행수·persona/spPersona 보유 인원이 5%(`--max-drop`) 넘게 줄면 **만들지 않고 `::error::` 로 실패**시킨다. 임계 이하 감소는 `⚠️` 로 표시만. 첫 회차엔 대조 대상이 없으므로 **`user/` 누락 비율**을 절대 가드로 따로 본다.
- **보존 정리는 객체 목록 API 를 쓰지 않는다** — 키가 날짜로 결정되므로 지울 키를 직접 계산한다(daily 는 31~40일 전, monthly 는 13~15개월 전). 실행을 한 번 걸러도 유실 없이 정리되고, 없는 키 DELETE 는 무해하다.
- R2 접근은 **REST 우선 + wrangler 폴백** — 정본 [r2-repersona.mjs](.github/scripts/r2-repersona.mjs) 와 같은 구조. GET 이 742회라 REST 가 필수다. 단 **tar.gz 단일 PUT 은 wrangler** — 호출이 1회뿐이라 스폰 비용이 무의미하고 큰 파일 멀티파트를 알아서 처리한다.
- ⚠️ `snapshot/` 은 **Worker 허용키가 아니다** — 서빙 대상이 아니라 백업이다.
- **첫 회차 실행 완료(2026-08-09)** — `snapshot/daily/2026-08-09.tar.gz`. 371명 / hist 728,388행 / persona 267 / spPersona 164, 원본 **129.0MB → 10.9MB(8%)**. 742 GET 39초, 전체 42초. 보존 정리 13/13 키 처리. 스냅샷 42개 총량 ≈ **458MB**(계획 추정 1.34GB보다 여유).
- 검증: R2 에서 되받아 압축 해제 → `user/` 371 + `hist/` 371 + 루트 JSON 3개, 총 행수·persona 수가 실행 로그와 **정확히 일치**, hist row 8필드 온전. `data.iidx.in/snapshot/...` 은 `경로 없음`(비공개 확인).
- sanity check 4개 시나리오(dry) — 동일/소폭감소(2.2%)는 통과, 이력 6.2% 급감·persona 87.5% 급감은 차단. 보존 키 계산 정확(KST 2026-08-09 기준 daily 07-10 이전 · monthly 2025-08 이전).
- ⚠️ tar 에 절대경로를 넘기지 않는다 — GNU tar 가 `C:\` 의 콜론을 원격 호스트로 읽어 죽는다(로컬 dry 실측). `cwd` + 상대경로로 통일.

### 2026-08-09 — 무손실 점수 이력 `hist/{id}.json` 신설 (R2 전용 · CF 통합 §1)

- [dump-user.mjs](.github/scripts/dump-user.mjs): `fetchUserHist` / `histProbe` / `histUnchanged` / `updateHistFile` 추가. `scores` 전 행·전 필드를 배열형 `hist/{id}.json` 으로. DBR(`played_version=-10`) 포함, `score_id` 오름차순 페이징.
- **왜** — `user/` 덤프는 곡별 최신 1행 슬림이라 스냅샷을 떠도 supabase 를 복원할 수 없다(`iidx_id`·`date_kst`·`play_style` 없음). 계획 §2 월별/일별 스냅샷이 의미를 가지려면 이게 먼저다.
- **변경분만 재생성** — (행수 `count=exact`, 최신 `date` 1행) 프로브로 R2 현재본과 대조. 응답 본문이 사실상 없어 egress ~0. webhook 은 `users.date` 갱신만으로도 발화해(INF 15분 자동동기화) 점수가 안 바뀐 회차가 많은데, 매번 전체를 읽으면 덤프 1회 supabase 읽기가 **516KB → 1000KB(+94%)** 로 늘어난다(실측 2026-08-09, 하루 ~70회 덤프 = 월 800MB).
- [dump-user.yml](.github/workflows/dump-user.yml): 덤프 전 `wrangler r2 object get` 으로 hist 현재본 취득(실패해도 무해 — 전체 재생성으로 폴백) + R2 PUT 대상에 hist 추가.
- [cf/src/index.js](cf/src/index.js): 허용키에 `hist/[A-Za-z0-9]+.json` 추가.
- `.gitignore` 에 `hist/` — 전 유저 44.5MB. 롤백 수단은 git 이 아니라 계획 §2 스냅샷.
- 있던 이력이 0행이 되면 **덮어쓰지 않고 실패**시킨다(R2 가 유일한 보관처라 빈 파일이 곧 유실).
- 검증(2026-08-09): hist 행수 == supabase `count` (3,274), 곡·난이도·스타일 유니크 1,819 == `user/` 덤프 dp+sp 1,819. DBR 상위 5명 `fetchDbrScores` 재현 결과 전원 동일. 점수추이 `playStyle` 지정 70건 전건 동일.
- 웹 소비는 점수추이(`fetchChartScoreHistory`)만 전환. `fetchDbrScores` 는 supabase 유지 — DBR 쓰기가 `users` 웹훅을 안 깨워 다음 업로드 전까지 hist 에 반영되지 않는다.

### 2026-08-08 — SP persona 잔차 기준선을 인구 rate 기준으로 전환

`spResidRows` 가 `rate − **본인의** gameLevel 평균`(self-relative)으로 재던 것을 **인구 평균 rate**(`sp-rate-reference.json` 의 `byGameLevel`) 기준으로 바꿨다. SP 유저풀이 10~20명이던 시절의 임시안이라 실력이 값에서 지워졌고, SP★16 유저에게도 "대부분의 배치가 연습이 필요하다" 가 붙었다.

- `overallResid` 는 잔차 평균으로 통합(종전엔 여기서만 따로 계산). 이제 `feats`/`layoutProfile`/`muriProfile`/`bpmProfile`/`kensei`/스크·키리듬이 전부 인구 기준 위에 선다.
- ⚠️ `ohSorryRating/scripts/analyze/sp/dump-sp-user-personas.js` 의 `spResidRows` 와 **1:1 동기**. 한쪽만 바꾸면 분석본과 서빙본이 조용히 갈린다.
- `persona-popmean-sp.json` 은 이 기준으로 재생성한 것으로 교체(축 μ −0.4~−2.0 → −1.0~−3.0). 스케일이 다르니 **둘을 섞으면 안 된다**.
- 검증(161명): 전반 판정별 SP★ 중앙값 `골고루 12.40 / 무난 7.40 / 연습 필요 3.20`, `overallResid ↔ SP★ r = 0.782`.
- ⚠️ **`persona-pop.json` 의 sp 도 같이 재생성해야 한다**(10피처 usernorm). 기준선이 바뀌면 축 분포가 통째로 달라진다 — 실측 SP `sd 0.16 → 10.34`(65배). 옛 sd 로 새 잔차를 나누면 z 가 65배로 뻥튀기돼 `물량(-63.1, 압도적)` 같은 값이 나온다(스모크에서 잡았다). 생성은 `ohSorryAdmin/scripts/buildPersonaPop.js`. DP 는 기준선 무변경이라 `_relSd 4.844 → 4.841` 로 사실상 그대로.

### 2026-08-08 — persona 배치 그룹 재편에 맞춰 popmean 2종 재생성

ohSorryRating 이 배치 `배치·리듬`(기타 묶음) 그룹을 **손이동·고속반복·피크 중 동시치기 3개 그룹**으로 쪼개면서 파생 키가 바뀌었다. 그 산출물을 여기로 옮긴다.

- `persona-popmean.json` (DP) — n 265→**266**. `lay.jumpwide`·`lay.loopfast`·`lay.peakchord` 신설, 구 `lay.etc` 제거. `lay.groupDev` σ 0.159→0.183(그룹 수 4→6).
- `persona-popmean-sp.json` (SP) — n 159→**160**. `lay.spjump`·`lay.sploop`·`lay.sppeak` 신설.
- 두 파일 모두 **전수 재덤프 후** 생성했다(DP 266명 / SP 160명). ⚠️ 부분 덤프로 돌리면 `MIN_USERS`(30) 미달로 전 축이 빈 파일이 나온다.
- 기존 유저 반영은 `repersona-r2` 워크플로(persona.js gist 갱신 후 실행).

### 2026-08-08 — SP persona 배치 섹션 + `persona-popmean-sp.json`

`spPersonaFor` 에 `layoutProfile`(SP 배치 9축)을 붙이고 SP 전용 usernorm baseline 을 싣는다.

- ⚠️ **`persona-popmean.json`(DP)과 절대 섞지 말 것** — 실측 μ 부호가 반대(SP 음수 / DP 양수)고 σ 스케일이 5배 차이난다. SP 는 gl-mean 중심 self-relative, DP 는 rateRef 절대 잔차라서다. 그래서 파일과 주입 필드(`popmeanSp`)를 분리했다.
- `SP_LAYOUT_DEFS` 는 **3곳 동기화** — 여기 / `ohSorryRating/scripts/analyze/sp/dump-sp-user-personas.js` / `ohSorryRating/modules/persona.js`(그룹).
- 생성은 `gen-persona-popmean.js <sp-user-personas.jsonl> --sp`.

### 2026-08-07 — persona 배치 축 usernorm (`persona-popmean.json`)

배치/무리/지구력 축의 인구 μ/σ 를 repo 루트에 싣는다. `persona-pop.json`(10피처 usernorm)과 같은 방식 — `persona-lib.mjs` 가 로컬 파일로 읽어 profile 에 `popAxes`/`popDerived` 로 주입한다.

- 없으면 persona 가 종전 raw 경로(자기중심화만)로 폴백 — 하위호환.
- ⚠️ **DP 전용**. supabase `make_grid_data`(전 레벨) DP 잔차로 잰 통계라 SP profile 에 주입하면 스케일이 어긋난다.
- 생성은 `ohSorryRating/scripts/analyze/dp/gen-persona-popmean.js` (전수 스윕 jsonl → 2-pass). 언어화 규칙·계층 구조는 ohSorryRating CHANGELOG 참조.
- 갱신 시점: 배치 축을 추가/변경했거나 유저 모집단이 크게 늘었을 때. 상시 파이프라인 아님.

### 2026-08-06 — users-list: R2 실시간 증분 + supabase 전체 재생성은 1일 1회

바로 아래 "1일 1커밋 제한"이 만든 회귀를 막고, 목록 갱신 책임을 R2 로 옮긴다.

- **문제**: `dump-user` 의 users-list 병합 베이스가 `git reset --hard origin/main` 한 **git 본**이었다.
  커밋을 건너뛴 회차의 병합분은 git 에 없으므로, 다음 다른 유저의 실행이 그걸 덮어 **R2 의 항목이
  이전 값으로 되돌아갔다**(예: A 10:00 커밋 → A 10:15 스킵/R2만 → B 10:20 커밋 시 A 가 10:00 으로 회귀).
- **해결**: [dump-user.yml](.github/workflows/dump-user.yml) 이 병합 전에 **R2 현재본**을 베이스로 받아온다
  (`wrangler r2 object get`). R2 가 누적자가 되고 git 은 하루 1스냅샷이 된다.
  - HTTP(`data.iidx.in`)가 아니라 wrangler 직접 읽기인 이유: Worker 엣지 캐시(60초)를 우회해야 하는데
    쿼리 cache-bust 가 안 통한다(캐시 키에서 쿼리를 버림 — [cf/src/index.js](cf/src/index.js)).
    R2 원본 직접 읽기는 read-after-write 강한 일관성이라 방금 다른 실행이 올린 것도 보인다.
  - ⚠️ **취득본 검증 필수** — `merge-user-into-list` 는 파싱 실패 시 빈 배열로 시작한다. 깨지거나 빈
    파일을 베이스로 넘기면 전 유저 목록이 통째로 날아간다. "JSON 배열 + 비어있지 않음"을 확인하고
    실패 시 git 본으로 폴백한다(검증됨: 파손·빈배열 둘 다 목록 보존).
- [dump-users-list.yml](.github/workflows/dump-users-list.yml): cron 을 **둘로 분리**하고
  `github.event.schedule` 로 범위를 고른다.
  - `*/30` → **songs.json 만.** 신곡 반영이 늦으면 슬림 row 의 곡메타 조인이 비어 곡명이 안 뜬다.
    songs 는 거의 안 바뀌어 "변경 시만 commit" 가드에 걸리므로 커밋은 잘 안 생긴다.
  - `5 18 * * *`(KST 03:05) → **users-list + songs 전체 재생성.** 수동 실행(workflow_dispatch)도 전체.
  - ⚠️ 전체 재생성이 도는 몇 분 사이 들어온 업로드는 덮일 수 있다(job 시작 시점의 supabase 를 읽으므로).
    다음 dump-user 증분이 복구한다.
- [dump-users-list.mjs](.github/scripts/dump-users-list.mjs): `--songs` / `--users` 인자로 산출물 선택
  (인자 없으면 종전대로 둘 다).
- `put()` errexit 버그를 이 워크플로에도 적용 — 첫 PUT 실패에서 스텝이 죽어 뒤 파일 PUT 이 통째로
  스킵되던 문제. R2 스텝 조건도 "빌드 성공"으로 바꿔 push 실패가 서빙을 막지 않게 했다.

### 2026-08-06 — user 덤프 git 커밋을 유저당 1일 1회로 제한 (R2 PUT 은 매번 유지)

- **배경**: INF 자동동기화가 15분 주기로 **조건 없이** 업로드 → `upsert_user` 가 `date=now()` 를 쓰므로
  웹훅이 매번 발화 → 커밋이 쌓였다. 실측: 최근 auto dump 커밋 125건 중 **53.6%(67건)** 가
  타임스탬프(`_v` / `persona._v` / `spPersona._v` / `user.date`) 4개만 바뀐 무의미 커밋.
- [dump-user.yml](.github/workflows/dump-user.yml): 덤프 **전에** 커밋되어 있는 `user/{id}.json` 의 `_v` 를
  KST 날짜로 환산해 오늘과 비교 → 같으면 git 커밋/push 를 skip 한다(users-list 병합은 그대로 수행해
  R2 에는 최신 목록이 올라감). 신규 유저·`_v` 없음·JSON 파싱 실패는 **fail-open**(커밋 진행).
  - `git log -- <path>` 를 안 쓰는 이유: checkout 이 shallow(depth=1)라 파일별 이력을 못 본다.
    커밋을 건너뛴 회차는 git 에 안 들어가므로 **git 의 `_v` = "마지막으로 커밋된 덤프 시각"** 이 되어
    이 판정의 기준으로 정확히 맞는다.
- **R2 PUT 은 종전대로 매 업로드마다** — 서빙 신선도는 불변(카드/목록은 계속 15분 주기로 최신).
  대신 실행 조건을 "덤프 성공"으로 바꿨다(`if: !cancelled() && steps.dump.outcome == 'success'`).
  종전엔 push 5회 실패 → `exit 1` → 기본 `if: success()` 로 **R2 스텝이 통째로 스킵**돼,
  그 유저가 다시 업로드할 때까지 R2 가 구본으로 고착됐다(2026-08-04 동시 8건 실증).
- R2 `put()` 이 첫 실패에서 스텝을 죽여 `users-list.json` PUT 이 아예 실행되지 않던 문제 수정 —
  `... || { echo warning; return 1; }` 이 기본 셸 `bash -e` 의 errexit 에 걸렸다. 이제 둘 다 시도하고
  하나라도 실패하면 스텝을 실패로 끝낸다(`::error::`).
- ⚠️ **git 과 R2 가 의도적으로 어긋난다** — R2 는 항상 최신, git 은 유저당 최대 24시간 전 스냅샷.
  덤프 로직 사고 시 git 롤백은 최대 하루치 차이가 난다(supabase 가 SSOT 라 재덤프로 복구 가능).

### 2026-08-05 — persona 전체 재생성 (📝 요약 JA/EN 서사형 번역)
- 엔진 개정([ohSorryRating `persona.js`](https://github.com/) `buildProse(x, lang)`) — 리치 리포트 📝 요약이
  ko 만 서사형 문장이고 ja/en 은 피처 나열이었다. ko 문장 구조를 그대로 옮겨 3언어 모두 문장으로.
- `backfill-personas.mjs --force` 로 **358명 전체 재생성**(DP 263 / SP 153, 실패 0).
- 검증: 변경 354파일의 리포트 diff 가 **ja/en 요약 줄 832건뿐**((263+153)×2), ko report·prose·persona 보유 인원 변동 0.
- R2 는 워크플로(단일 유저 PUT) 경로가 아니라 **로컬 일괄 PUT** 으로 반영.

### 2026-08-04 — 서빙을 jsdelivr → Cloudflare R2 + Worker (`data.iidx.in`) 로 이전
- **문제**: jsdelivr `@main` 의 별칭 해석 캐시(12h)를 purge API 로 풀 수 없어, push 직후 purge 가
  오히려 구본을 12h 고착시켰다. 2026-07-17(유저 5명)에 이어 2026-08-04 SP 랭킹 배포에서 재발 —
  DB·GitHub·jsdelivr 오리진(`@커밋해시`)은 전부 최신인데 `@main` 만 구 커밋을 가리켰다.
  재발 방지로 넣었던 `purge_verify` 5회 루프가 역설적으로 레이스를 키우고 있었다(45분 무효화 전례도 동일 원인).
- **해결**: 서빙을 R2 로 옮기고 [cf/](cf/) Worker 가 `data.iidx.in` 으로 뿌린다. 별칭 개념이 없어
  PUT 즉시 반영이고, 캐시 정책(`max-age=60` + etag 304)도 우리가 쥔다.
  Worker 는 R2 객체를 JSON 파싱 없이 스트림 pass-through 라 무료 플랜(CPU 10ms/요청)으로 충분.
- 워크플로 2종의 `purge_verify` → `wrangler r2 object put`. **git commit/push 는 그대로 유지** —
  R2 는 객체 버저닝이 없어 롤백 수단이 git 이력뿐이다.
- 초기 업로드: `user/` 358 + `users-list`/`songs`/`version` 3.
- 짝 변경: ohSorryWeb `DATA_CDN_URL` → `https://data.iidx.in/`.

### 2026-08-04 — SP 오소리 피처 스코어 덤프 (`sp_pattern_score` / osPattern 두 행)
- [dump-user.mjs](.github/scripts/dump-user.mjs): `user_ohsorry_radars` 조회에서 **`play_style=eq.1` 필터 제거** → `osPattern` 에 SP(0)/DP(1) **두 행**이 담긴다. 오소리웹 SP 분석탭의 피처별 랭킹/상대평가용.
- [merge-user-into-list.mjs](.github/scripts/merge-user-into-list.mjs) · [dump-users-list.mjs](.github/scripts/dump-users-list.mjs): users-list 엔트리에 **`sp_pattern_score`**(play_style=0 의 10 피처) 추가. 기존 `os_pattern_score`(DP)도 `play_style` **명시 매칭**으로 정리.
- ⚠️ **소비처는 반드시 `play_style` 로 골라야 한다.** 배열 순서에 기대면 SP 값이 DP 자리로 들어간다 — 웹 `osPatternFromRows` 가 `rows[0]` 을 쓰고 있어 같이 고쳤다(ohSorryWeb 2026-08-04).
- 짝 변경: ohSorry dbConn 0.0.414(SP 계산·적재), ohSorryAdmin `sql/12_sp_feature_score.sql` + `dump-data-repo.js`, ohSorryRating SP 백필.

### 2026-07-25 — users-list cron 간격 5분 → 15분 → 30분

- [dump-users-list.yml](.github/workflows/dump-users-list.yml): `*/5` → `*/15` → `*/30`.
- 이유: `*/5` 로 적혀 있어도 GitHub Actions 스로틀로 **실제 실행이 57분~4시간 49분 간격**이었다(실측 2026-07-24: 04:21 → 09:10 = 4h49m, 하루 10여 회). 워크플로 실패는 0건 — 실행 자체가 드롭된 것.
- 고빈도 `schedule` 일수록 드롭 비율이 높으므로 **간격을 낮춰 실행률을 높이는 쪽**이 실질 반영이 빠르다. 표기와 실제의 괴리도 줄어든다.
- 목록 실시간성은 이 cron 이 아니라 webhook 병합(2026-07-17 `merge-user-into-list.mjs`)이 담당한다. 이 cron 은 전체 정합성 보정용.

### 2026-07-18 — dump-user 에 dpRecent/spRecent(최근 92일 갱신 이력) 필드 추가
- [dump-user.mjs](.github/scripts/dump-user.mjs): `make_update_history` RPC(ohSorryAdmin sql/10)로 최근 92일 갱신 이력 `[{song_id,diff,date_kst}]` 을 `dpRecent`(DP, ps=1) / `spRecent`(SP, ps=0) 필드로 덤프 — 웹 ④(DP)·SP 연습추천 피처 recency(방치 가점/집중 감점)가 소비. RPC 미적용/실패 시 필드 생략(웹이 RPC fallback → 그것도 실패면 가점 0).

### 2026-07-17 — jsdelivr purge 검증-재시도 (stale 고착 방지)
- push 직후 즉시 purge 가 jsdelivr 오리진의 구 커밋을 재캐시해 **최대 12h stale 로 고착**되는 레이스 실증(유저 5명 — 서열표/카드에 신규 데이터 미반영, "하나도 안 뜸" 증상). 재purge 로 즉시 해소됨을 확인.
- [dump-user.yml](.github/workflows/dump-user.yml) / [dump-users-list.yml](.github/workflows/dump-users-list.yml): purge 후 CDN 내용 sha1 을 로컬 파일과 대조, 불일치 시 재purge(최대 5회, 5초 간격). 실패 시 warning annotation.

### 2026-07-17 — webhook 덤프 시 users-list.json 즉시 병합
- 신규 유저(특히 SP 입력)가 유저 목록에 한참 안 보이던 문제: users-list cron(`*/5`)이 GitHub Actions 스로틀로 실제 1~3시간 간격 실행되던 것이 원인(별값 계산 자체는 정상).
- [dump-user.yml](.github/workflows/dump-user.yml): 유저 덤프 push 시 [merge-user-into-list.mjs](.github/scripts/merge-user-into-list.mjs)(신규)로 해당 유저 1명을 users-list.json 에도 병합 + jsdelivr purge 추가. 목록 실시간화(전체 정합성은 기존 cron 이 계속 보정).
- push 재시도 방식 변경: rebase → **origin/main reset 후 재적용**(users-list.json 이 단일 라인 JSON 이라 동시 실행 간 rebase 병합 불가 → 충돌 자체를 회피).
