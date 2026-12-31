// ohsorry-data 서빙 Worker — R2 의 정적 덤프를 data.iidx.in 으로 뿌린다.
//
// 왜 jsdelivr 를 떠났나:
//   jsdelivr 의 `@main` 은 가변 포인터라 "main = 어느 커밋" 해석 결과를 12h 캐시한다
//   (응답 헤더 x-jsd-version-type: branch / s-maxage=43200). purge API 는 **파일 경로**만
//   무효화하고 이 별칭 해석 캐시는 건드리지 못한다. 그래서 push 직후 purge 를 걸면
//   아직 구 커밋을 물고 있던 오리진이 구본을 재캐시하고 최대 12h 고착된다
//   (2026-07-17 유저 5명 / 2026-08-04 users-list SP 랭킹 — 두 번 실증).
//   → 캐시 정책을 우리가 쥐려고 R2 직접 서빙으로 옮겼다. 여기엔 별칭 개념 자체가 없다.
//
// 하는 일은 R2 객체를 그대로 흘려보내는 것뿐이다(JSON 파싱 안 함). CPU 를 거의 안 써서
// Workers 무료 플랜(요청당 CPU 10ms)으로 충분하다.
//
// 유저·이력 데이터 정본은 R2. Action 이 덤프를 R2 REST PUT 으로 올린다.

// first-place-winners.json은 페이지 진입마다 받는 공용 단일 자산이므로 열거 감속 대상에 넣지 않는다.
const ALLOWED_ROOT = new Set(['users-list.json', 'users-list-slim.json', 'songs.json', 'version.json', 'first-place-winners.json']);
const USER_RE = /^user\/[A-Za-z0-9]+\.json$/;
// hist/{id}.json — 무손실 점수 이력(scores 전 행·전 필드 배열형). 웹 랭킹모달의 점수 추이 그래프 소스이자,
//   user/ 슬림 덤프로는 불가능한 supabase 복원의 원본이다.
//   user/ 와 분리한 이유: 카드 첫 로딩에 딸려오면 응답이 느려지는데, 정작 필요한 건 모달을 열 때뿐이다.
const HIST_RE = /^hist\/[A-Za-z0-9]+\.json$/;
const BEST_RE = /^best\/[A-Za-z0-9]+\.json$/;
// 코치 auth.js의 validIidxId와 같은 AC 8자리·INF 대문자 1자+12자리 검사다.
const PHYS_USER_RE = /^phys\/user\/(\d{8}|[A-Z]\d{12})\.json$/;
// SP 코치 공개 자산은 DP 물리 유저 자산과 같은 ID 검사를 사용하되 별도 경로로 한정한다.
const PHYS_USER_SP_RE = /^phys\/user-sp\/(\d{8}|[A-Z]\d{12})\.json$/;
// 곡 기록·이력 조각 및 요약 — 계약의 키 정규식을 그대로 사용한다.
const USLICE_RE = /^uslice\/[A-Za-z0-9]+(-[rh]-(dp|sp)-\d{2}|-vec-dp)?\.json$/;
const ARRANGE_RE = /^arrange\/[A-Za-z0-9]+\.json$/;
const DBR_RE = /^dbr\/[A-Za-z0-9]+\.json$/;
const RANKING_RE = /^ranking\/\d+-\d+\.json$/; // 곡 상세에서 1건씩 조회하는 공개 집계 자산
const DIST_RE = /^dist\/(dp|sp)\/\d+-\d+\.json$/; // 곡 상세 §17 실력대 분포 — 차트당 익명 [r★, rate] 쌍
const PENDING_RE = /^pending\/[A-Za-z0-9]+\.json$/; // 업로드 직후 덤프 대기 마커 — dump-trigger 가 씀
// lib/ · data/ — 종전 gist `c3da608…` 이 뿌리던 코어 JS·데이터 JSON (CF 통합 §3).
//   gist raw 는 `max-age=300` 고정이라 캐시를 우리가 못 쥐었다. R2 로 옮기면 Worker 가 쥔다.
//   파일명에 `.`·`+` 가 들어가는 것이 실재한다(`OSR13.5+.js`, `patterns-dp-0810.json`) → 문자 클래스에 포함.
//   `..` 는 위 keyOf 가 먼저 막으므로 여기서 `.` 을 허용해도 traversal 이 되지 않는다.
const LIB_RE = /^lib\/[A-Za-z0-9._+-]+\.(js|css)$/;
const DATA_RE = /^data\/[A-Za-z0-9._+-]+\.json$/;
const CHART_GRAPH_RE = /^chart-graph\/[a-z0-9_]+\.json$/;
const CHART_GRAPH_RUNS_RE = /^chart-graph\/[a-z0-9_]+\.dp_(?:beg|nor|hyp|ano|leg)\.runs\.json$/;
// 노트별 채보 — `sp_beg_old` 는 옛 비기너 채보로 실제 게시 파일이 있다.
const CHART_NOTES_RE = /^chart-notes\/[a-z0-9_]+\.(?:(?:sp|dp)_(?:beg|nor|hyp|ano|leg)|sp_beg_old)\.json$/;

// 확장자별 content-type. 종전엔 전부 application/json 으로 내보냈는데, JSON 만 서빙할 때는
//   맞았지만 lib/ 의 JS·CSS 까지 그렇게 내보내면 `<link rel=stylesheet>` 같은 소비처가 깨진다.
const CT = {
  js: 'application/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  json: 'application/json; charset=utf-8',
};
const contentTypeOf = (key) => CT[key.slice(key.lastIndexOf('.') + 1).toLowerCase()] || 'application/octet-stream';

// 브라우저 캐시는 짧게 — 덤프는 webhook 으로 수시 갱신되므로 신선도가 우선.
//
// 🔴 **엣지 TTL 을 키에 따라 가른다**(2026-09-17). 종전에는 `public, max-age=60` **하나를 모든 키에**
//    똑같이 줬고 `s-maxage` 가 없어 **엣지 TTL 도 60초**였다 — `caches.default` 를 쓰고 있었는데도
//    사실상 매 요청이 R2 원본까지 갔다.
//
// 🔴 **왜 30일이 아니라 1시간인가 — purge 가 불가능하기 때문이다.** (CF 문서 실측, 2026-09-17)
//    ⓐ Cache API(`caches.default`)는 **콜로별**이다 —
//       「the contents of the cache do not replicate outside of the originating data center」
//       「`cache.delete` only purges content of the cache in the data center that the Worker was invoked」
//    ⓑ **존 단위 URL purge 는 `caches.default` 에 안 먹는다**(purge-by-URL 미지원).
//    ⓒ 전역 purge 가 되는 `ctx.cache.purge()` 는 **Workers Caching** 이라는 *다른 저장소* 용이고
//       Cache API 와 서로 영향을 주지 않는다.
//    ⇒ **무효화 수단이 없으므로 TTL 이 곧 최대 낡음이다.** 30일을 걸면 30일 낡은 것이 나갈 수 있다.
//    📌 더 길게 가려면 Worker 를 Cache API → **Workers Caching** 으로 옮기고 Cache-Tag + `cache.purge()`
//       를 써야 한다. 별건이고 「Workers Caching 활성화」가 선행 조건이다.
//
//   | 키 | 누가 쓰나 | 엣지 TTL | 근거 |
//   |---|---|---|---|
//   | `lib/` · `data/`  | 사람이 `publishAsset.js` 로 · `mirror-gist-r2.mjs`(30분, diff 시에만) | **1시간** | 사람이 올릴 때만 바뀐다. 최대 1시간 낡음을 감수. 이 무리가 **용량의 대부분**이다(`data/ohSorryRating.json` raw 2.15MB · `data/feature-scores-slim.json` 압축 1.17MB · `data/textage-meta.json`) |
//   | `songs.json`      | `dump-users-list.mjs`(30분, diff 게이트 없이 매번 PUT) | 60초 | 🔴 **신선도가 목적인 자산이다** — 신곡이 늦으면 슬림 row 의 곡메타 조인이 비어 **곡명이 안 뜬다**(그 스크립트 주석). 30분 주기에 캐시를 더하면 최악 낡음이 배가 된다 |
//   | `users-list.json` | 유저 활동마다 증분(`merge-user-into-list.mjs`) | 60초 | 진짜 고회전 |
//   | `users-list-slim.json` | `users-list.json` 과 **같은 생산자·같은 시점**(증분·전체 재생성 양쪽) | 60초 | 본체와 같은 회전이다. 🔴 본체와 TTL 을 다르게 두지 마라 — v3 검색이 랭킹보다 낡은 명단을 보게 된다 |
//   | `user/` · `hist/` · `arrange/` · `dbr/` | 유저별 덤프·live 사본 | 60초 | 업로드/저장 직후 반영돼야 한다 |
//
// ⚠️ `version.json` 은 **R2 에 쓰는 코드가 없다**(죽은 키). 분류에서 뺀다.
// ⚠️ 브라우저 `max-age` 는 **전부 60초 그대로** 둔다 — 엣지만 길게 잡는다.
// 종전에는 고정 캐시 키에 lib/data 1시간, 나머지 60초 TTL을 줬다. Cache API는 purge가
// 콜로별이라 불가능해 TTL이 최대 낡음이었다. 이제 본문 키는 `/<key>?etag=<ETag>`이고
// 엣지는 1년 캐싱한다. 새 업로드는 새 ETag/새 키가 되므로 purge가 필요 없고 옛 항목은
// 더 이상 쓰이지 않아 저절로 밀려난다.
// ETag 메모는 30초다. 매 요청 R2 head(Class B)를 피하는 절충이며 업로드 후 반영은 최대
// 30초(종전 60초~1시간보다 짧음)다. 메모를 없애면 즉시 반영되지만 매번 Class B 1건이다.
// 🔴 CF 존의 Browser Cache TTL이 HIT 응답의 브라우저 max-age를 14400으로 덮어쓴다
// (2026-09 실측). 코드로 막을 수 없으니 대시보드에서 Respect Existing Headers로 바꿔라.
// R2는 같은 내용이면 ETag도 같다(내용 해시). 30분마다 무조건 PUT하는 songs.json도
// 내용이 같으면 캐시가 유지된다.
const BROWSER_MAX_AGE = 60;
const ETAG_MEMO_TTL = 30;
const ETAG_MEMO_KEEP = 86400;
const EDGE_FOREVER = 31536000;
const CACHE_CONTROL = `public, max-age=${BROWSER_MAX_AGE}, s-maxage=${EDGE_FOREVER}`;
// 미스 응답을 통째로 버퍼링할 상한 — 버퍼를 캐시용·응답용 두 벌 들고 있으므로 Worker 메모리 128MB 대비 여유를 둔다. 넘으면 종전 스트리밍.
const BUFFER_MAX_BYTES = 32 * 1024 * 1024;

function etagMemo(etag) {
  return new Response(JSON.stringify({ etag, t: Date.now() }), {
    headers: {
      'cache-control': `public, s-maxage=${ETAG_MEMO_KEEP}`,
      'content-type': 'text/plain',
    },
  });
}

// ETag 메모: 30초가 지나면 들고 있는 ETag 로 즉시 응답하고 R2 head 는 백그라운드(`ctx.waitUntil`)로 돌린다. 이유: APAC 버킷 × 미국 콜로에서 head 한 번이 ~3초(2026-09-26 라이브 실측 — 본문 HIT 인데 TTFB 3.5초). 대가: 업로드 후 반영은 30초가 지난 뒤 그다음 요청부터(한 요청 늦음). R2 에서 지워진 파일은 백그라운드 head 가 null 이면 메모를 지워 다음 요청부터 404.
// 옛 평문 메모도 읽을 수 있으므로 JSON 메모로 변환하면서 하위호환한다.
async function refreshEtagMemo(env, cache, etagReq, key) {
  try {
    const h = await env.DATA.head(key);
    if (!h) { await cache.delete(etagReq); return null; }
    await cache.put(etagReq, etagMemo(h.httpEtag));
    return h.httpEtag;
  } catch (_) { return undefined; }   // 확인 실패 — 호출부는 들고 있던 ETag 를 유지한다
}
// 유저 기록 파일은 메모가 이보다 묵었으면 새 ETag 를 먼저 확인한다. 안 그러면 갱신 뒤 처음 여는 사람이 최대 하루 지난 기록을 본다(2026-12-26 곡 상세 그래프에서 이력 누락 확인).
// 배치(arrange/)·DBR(dbr/)도 같다. 저장한 기기는 ?fresh=1 로 메모를 갱신하지만, 다른 콜로로 붙는 기기에는 옛 메모가 남는다(2026-12-31).
// 확인이 늦으면 기다리지 않고 옛 ETag 로 답한다 — 웹의 요청 제한 시간(2.5초)보다 짧아야 한다.
const USER_MEMO_MAX = 600;
const USER_MEMO_WAIT_MS = 1500;
const isUserFile = (key) => USER_RE.test(key) || HIST_RE.test(key) || BEST_RE.test(key) || USLICE_RE.test(key) || ARRANGE_RE.test(key) || DBR_RE.test(key);

function corsHeaders() {
  return {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET,HEAD,OPTIONS',
    'access-control-allow-headers': 'content-type,if-none-match',
    'access-control-expose-headers': 'etag, x-ohs-cache',
    'access-control-max-age': '86400',
  };
}

function notFound(msg) {
  return new Response(JSON.stringify({ error: msg }), {
    status: 404,
    headers: { 'content-type': 'application/json; charset=utf-8', ...corsHeaders() },
  });
}

// 허용 키만 통과 — path traversal(`..`, 인코딩 우회)과 임의 객체 열람 차단.
function keyOf(pathname) {
  const key = decodeURIComponent(pathname).replace(/^\/+/, '');
  if (key.includes('..') || key.includes('//')) return null;
  if (ALLOWED_ROOT.has(key)) return key;
  if (USER_RE.test(key)) return key;
  if (PHYS_USER_RE.test(key)) return key;
  if (PHYS_USER_SP_RE.test(key)) return key;
  if (HIST_RE.test(key)) return key;
  if (BEST_RE.test(key)) return key;
  if (USLICE_RE.test(key)) return key;
  if (ARRANGE_RE.test(key)) return key;
  if (DBR_RE.test(key)) return key;
  if (PENDING_RE.test(key)) return key;
  if (RANKING_RE.test(key)) return key;
  if (DIST_RE.test(key)) return key;
  if (LIB_RE.test(key)) return key;
  if (DATA_RE.test(key)) return key;
  if (CHART_GRAPH_RE.test(key) && key !== 'chart-graph/manifest.json') return key;
  if (CHART_GRAPH_RUNS_RE.test(key)) return key;
  if (CHART_NOTES_RE.test(key)) return key;
  return null;
}

// ── 동일 IP 연속 접속 감속 (2026-09-24) ───────────────────────────────────────
//
// 🔴 **막지 않는다 — 늦출 뿐이다.** 429 를 주면 정상 사용자가 화면을 못 보는데,
//    이 워커가 뿌리는 것은 화면을 그리는 데 *반드시* 필요한 데이터다.
//    반면 대량 수집은 **시간당 처리량**이 전부라, 한 건에 몇 초를 더하면 채산이 무너진다.
//
// 🔴 **왜 여기냐** — 이 워커는 `caches.default` 를 *자기 안에서* 쓴다.
//    즉 **캐시 히트든 미스든 모든 요청이 이 코드를 지나간다** ⇒ 연속 접속이 실제로 세어진다.
//    ⚠️ 오소리웹(CF Pages)에 걸어도 소용없다 — 데이터가 거기 있지 않다.
//
// 🔴 **저장소를 새로 두지 않는다.** CF 네이티브 Rate Limiting 바인딩이라
//    KV·Durable Object 가 필요 없다(= 추가 비용 0, 지연 사실상 0).
//    ⚠️ **콜로(데이터센터)별로 센다** — 전 세계 합계가 아니다. 한 사람이 한 콜로를 쓰는 한 유효하다.
//
// ⚠️ **한도는 추정값이다.** 실제 정상 사용 분포를 재고 넣은 것이 아니다.
//    그래서 **막지 않고 늦추는** 설계를 골랐다 — 숫자가 틀려도 최악이 「좀 느리다」에 그친다.
//    🔴 숫자를 조일 거면 먼저 재라. 월요일에 500명이 들어온 전례가 있다(평소 30명).
//
// ⚠️ **결정된 수집가는 못 막는다** — IP 를 돌리면 그만이다. 이것은 **채산을 깎는 장치**지 봉쇄가 아니다.

// 🔴🔴 **지연은 창(window)보다 *짧아야* 한다 — 안 그러면 지연이 스스로 창을 비운다.**
//    2026-09-24 라이브 실측: 두 단계 다 10초로 두었더니 **130건에 지연이 5번**밖에 안 걸렸고
//    실효 감속이 **3.4배**에 그쳤다. 10초 자는 동안 BURST 창(10초)이 통째로 흘러
//    카운터가 리셋됐기 때문이다. ⚠️ **시뮬레이션은 이것을 못 잡았다** — 지연만큼 시계를 안 돌렸다.
//    🔴 「배포됐다」와 「동작한다」는 다르다. 반드시 라이브로 재라.
//
// 🔴 2026-09-26 — 공용 자산(songs/data/lib) 감속을 **뺐다.** 전 경로 공통 한도(RL_BURST 25/10초 → +3초,
//    RL_STEADY 90/60초 → +10초)가 정상 사용자를 때렸다: v3 Recs·DBR 첫 진입이 공용 자산 15~19건을 받고
//    순차 await 단계마다 지연이 쌓여 **첫 진입 20초+**(사용자 실측, 느린 응답 TTFB 가 3초 근처로 몰림).
//    IP 단위라 한 공유기 뒤 기기가 전부 한 바구니다. 공용 자산은 공개 레포(ohsorry-data)에도 그대로 있어
//    늦출 이유가 약하다. ⇒ 브레이크는 열거 경로(RL_ENUM)에만 둔다. 공용 자산 한도를 되살리지 마라.
const ENUM_MS = 10000;       // 열거 경로 초과 — 유저 덤프 순회. 사람은 여기 거의 안 닿는다

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 🔴 `CF-Connecting-IP` 가 없으면 **감속하지 않는다.** 없을 때 한 바구니(`unknown`)에 몰면
//    서로 남남인 요청들이 같은 한도를 나눠 쓰게 되어 **무고한 감속**이 난다.
//    「모른다」와 「같다」를 섞지 않는다.
function ipOf(req) {
  return req.headers.get('CF-Connecting-IP') || null;
}

// 초과했으면 대기 시간(ms), 아니면 0. 🔴 **바인딩이 없으면 0 을 준다** —
//    감속 장치가 없다고 서빙이 죽으면 안 된다(이건 방어지 기능이 아니다).
// 🔴🔴 **열거 경로와 공용 자산을 가른다 — 이것이 이 장치의 핵심이다.**
//    2026-09-24 라이브 실측으로 알게 된 것: **지연을 얼마로 주든 처리량 상한은 `한도 ÷ 창` 으로 고정된다.**
//    STEADY 90/60초 = 1.5 req/s 이고 무제한이 6 req/s 였으니 **딱 4배**다(실측 3.8배와 일치).
//    ⇒ **지연 길이는 사실상 무의미하고, 한도를 내리면 정상 사용자가 걸린다.** 막다른 길이다.
//
//    빠져나갈 길은 **비대칭**뿐이다:
//      · 공용 자산(songs/data/lib) — 사람도 한 화면에 **19건**을 받는다. 조이면 안 된다.
//      · 유저 덤프(user/·hist/·users-list) — 사람은 한 화면에 **1~2건**, 수집기는 **유저 수만큼**.
//    ⇒ **열거 경로에만 강하게 건다.** 사람은 분당 10명을 열어보지 않는다.
//
// 🔴 `users-list*` 도 열거에 넣는다 — 그것이 **수집기의 진입점**이다(한 번 받으면 전 유저 ID 를 안다).
function isEnumerationKey(key) {
  // 🔴 `arrange/`·`dbr/` 는 넣지 않는다(2026-09-29) — 프로필 1회에 `user/` 와 함께 요청되고 Rival 은 라이벌 수만큼 곱해져
  //    사람도 20건/분(RL_ENUM)에 닿는다. 옮기기 전엔 Supabase anon 으로 한도 없이 공개였으므로 빼도 후퇴가 아니다.
  return USER_RE.test(key) || HIST_RE.test(key) || BEST_RE.test(key) || USLICE_RE.test(key)
      || key === 'users-list.json' || key === 'users-list-slim.json';
}

async function throttleDelay(req, env, key) {
  const ip = ipOf(req);
  if (!ip) return 0;
  if (!isEnumerationKey(key)) return 0;
  try {
    // 열거 경로만 감속한다(위에서 공용 자산은 이미 0 으로 돌려보냈다). 사람은 거의 안 닿는다.
    if (env.RL_ENUM && !(await env.RL_ENUM.limit({ key: ip })).success) {
      return ENUM_MS;
    }
  } catch (e) {
    return 0;   // 바인딩 이상 — 감속을 포기하고 서빙은 계속한다
  }
  return 0;
}

export default {
  async fetch(req, env, ctx) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders() });
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return new Response('Method Not Allowed', { status: 405, headers: corsHeaders() });
    }

    const url = new URL(req.url);
    const key = keyOf(url.pathname);
    if (!key) return notFound('경로 없음');

    // 🔴 **캐시 조회 *전* 에 건다.** 뒤에 두면 캐시 히트가 세어지지 않아
    //    연타의 대부분(같은 파일 반복 요청)을 놓친다.
    const delayMs = await throttleDelay(req, env, key);
    if (delayMs) await sleep(delayMs);

    // 엣지 캐시 — 쿼리스트링은 키에서 무시(캐시 파편화 방지). 웹이 붙이는 cache-bust 도 같은 객체를 본다.
    const cache = caches.default;
    // purge는 콜로별 Cache API에서 URL 단위로 지원되지 않으므로, R2 원본을 직접 읽어 우회한다.
    // R2 Class B 읽기와 egress 폭증을 막기 위해 고회전·소용량인 user/hist·arrange/dbr(저장 직후 본인 재조회)·pending(폴링 판정용, 소용량)과 users-list만 허용한다.
    const fresh = url.searchParams.get('fresh') === '1'
      && (USER_RE.test(key) || HIST_RE.test(key) || BEST_RE.test(key) || USLICE_RE.test(key) || ARRANGE_RE.test(key) || DBR_RE.test(key) || PENDING_RE.test(key) || key === 'users-list.json' || key === 'users-list-slim.json');
    const origin = url.origin;
    // 외부에서 /__etag/... 로 요청해도 keyOf 가 허용하지 않으므로 ETag 메모를 오염시킬 수 없다.
    const etagReq = new Request(origin + '/__etag/' + key);
    let etag = null;
    if (!fresh) {
      const memo = await cache.match(etagReq);
      if (memo) {
        const memoText = await memo.text();
        let entry;
        if (memoText.startsWith('{')) {
          try { entry = JSON.parse(memoText); } catch (_) {}
        } else {
          entry = { etag: memoText, t: 0 };
        }
        if (entry && entry.etag) {
          etag = entry.etag;
          const memoAge = Date.now() - (Number(entry.t) || 0);
          if (memoAge > ETAG_MEMO_TTL * 1000) {   // t 가 없거나 깨졌으면 stale 로 본다
            const refresh = refreshEtagMemo(env, cache, etagReq, key);
            ctx.waitUntil(refresh);
            if (memoAge > USER_MEMO_MAX * 1000 && isUserFile(key)) {
              const latest = await Promise.race([refresh, new Promise((resolve) => setTimeout(resolve, USER_MEMO_WAIT_MS))]);
              if (latest !== undefined) etag = latest;
            }
          }
        }
      }
    }
    if (!etag) {
      const head = await env.DATA.head(key);
      if (!head) return notFound('덤프 없음: ' + key);
      etag = head.httpEtag;
      ctx.waitUntil(cache.put(etagReq, etagMemo(etag)));
    }

    // 🔴 약한 ETag(`W/"…"`)를 떼고 비교한다 — CF 가 압축하며 응답 ETag 를 `W/` 로 바꿔 내보내므로
    //    브라우저는 `W/"…"` 를 되돌려 보내는데, R2 `httpEtag` 는 `"…"` 다. 그대로 비교하면 **304 가 영영 안 난다**
    //    (2026-09-26 라이브 실측). 목록형(`a, b`)도 받는다.
    const inm = req.headers.get('if-none-match');
    const bareEtag = (e) => e.trim().replace(/^W\//, '');
    if (inm && (inm.trim() === '*' || inm.split(',').some((e) => bareEtag(e) === bareEtag(etag)))) {
      return new Response(null, {
        status: 304,
        headers: { etag, 'cache-control': CACHE_CONTROL, ...corsHeaders() },
      });
    }

    const bodyReq = new Request(origin + '/' + key + '?etag=' + encodeURIComponent(etag), req);
    const hit = await cache.match(bodyReq);
    if (hit) {
      const out = new Response(hit.body, hit);
      out.headers.set('x-ohs-cache', 'HIT');
      return out;
    }

    const obj = await env.DATA.get(key);
    if (!obj) return notFound('덤프 없음: ' + key);

    // R2 etag 로 조건부 요청 지원 — 브라우저 재검증 시 304 로 본문 전송을 없앤다.
    const realKey = obj.httpEtag === etag
      ? bodyReq
      : new Request(origin + '/' + key + '?etag=' + encodeURIComponent(obj.httpEtag), req);
    if (obj.httpEtag !== etag) ctx.waitUntil(cache.put(etagReq, etagMemo(obj.httpEtag)));

    const responseHeaders = {
      'content-type': contentTypeOf(key),
      'cache-control': CACHE_CONTROL,
      etag: obj.httpEtag,
      ...corsHeaders(),
    };

    // 🔴 미스 때 R2 스트림을 clone 해 waitUntil 로 cache.put 하면, 스트림이 수십 초라 waitUntil 30초 한도에 걸려 저장이 취소된다(2026-09-27 LAX 실측 90s→69s→41s→1.75s).
    //    그래서 본문을 다 받은 뒤 캐시 저장을 await 로 끝내고 응답한다. 소비자는 JSON 을 끝까지 받은 뒤 쓰므로 총 시간은 같다.
    if (req.method === 'GET' && obj.size <= BUFFER_MAX_BYTES) {
      const buf = await obj.arrayBuffer();
      const cacheRes = new Response(buf.slice(0), { headers: responseHeaders });
      try {
        await cache.put(realKey, cacheRes);
      } catch (e) {
        console.warn('cache.put failed:', e);
      }
      const res = new Response(buf, { headers: { ...responseHeaders, 'x-ohs-cache': 'MISS' } });
      return res;
    }

    const res = new Response(obj.body, {
      headers: {
        ...responseHeaders,
        'x-ohs-cache': 'MISS',
      },
    });
    if (req.method === 'GET') ctx.waitUntil(cache.put(realKey, res.clone()));
    return res;
  },
};
