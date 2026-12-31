# ohsorry-data

[오소리웹](https://iidx.in)이 읽는 IIDX 데이터를 만들고 `data.iidx.in` 으로 내보내는 코드 레포입니다. 데이터 파일은 이 레포에 두지 않습니다.

## 하는 일

- **유저 기록**: 업로드한 유저의 기록·성향 리포트·코치 자료를 다시 만들고, 유저 목록을 갱신합니다.
- **곡 자료**: 곡 목록, 곡별 랭킹, 실력대별 점수 분포, 곡 정보와 패턴 조각을 정해진 시각에 갱신합니다.
- **서빙**: Cloudflare Worker 가 허용된 경로의 파일만 내보냅니다.
- **백업**: 유저 기록 스냅샷을 매일 만듭니다. 공개하지 않습니다.

## 폴더

| 폴더 | 내용 |
|---|---|
| `.github/workflows/` | 예약·호출 실행 |
| `.github/scripts/` | 데이터 생성·게시·백업 |
| `cf/` | `data.iidx.in` Worker |
| `supabase/` | Edge 함수 |

## 로컬 검사

```powershell
node --test .github/scripts/*.test.mjs .github/scripts/tests/*.test.mjs cf/test/*.test.mjs
```
