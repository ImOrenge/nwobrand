PRD: 비공개 로그 플랫폼 MVP
범위: 관리자 대시보드 + 주제(로그) 목록 라우트
문서 정보

버전: v0.1 (MVP)

목적: “주제(비공개 로그)”를 등록/관리하고, 사용자에게 목록/상세를 제공하는 최소 기능 구현

비범위(이번 PRD에서 제외): 결제/구독, 파일 DRM, 정교한 권한 결제 연동, 추천 알고리즘

1. 배경과 목표
배경

카드뉴스/콘텐츠로 유입 → 비공개 로그(유료 문서) 접근으로 전환되는 구조를 구축한다.

공개 영역은 “설명”이 아니라 “접근 게이트” 느낌의 UX를 유지한다.

목표

사용자에게 비공개 로그(주제) 목록을 별도 라우트로 제공한다.

운영자가 대시보드에서 주제를 생성/편집/발행/비공개할 수 있다.

공개 영역에서는 published 로그만 노출되도록 서버/DB 권한을 확정한다.

성공 지표(MVP)

운영자: 주제 1개 생성→발행→공개 목록 노출까지 3분 이내

사용자: /logs에서 1)목록 확인 2)상세 진입 3)CTA 클릭까지 흐름이 막힘 없이 동작

보안: draft/archived 데이터가 공개에서 노출되지 않음(RLS + 서버 방어)

2. 사용자 정의
사용자 유형

Public Visitor(일반 방문자): 비공개 로그 목록/상세(프리뷰) 조회

Admin(관리자): 로그 CRUD, 발행 상태 전환, 접근 링크 관리

3. 핵심 사용자 시나리오
Public Visitor

랜딩(/)에서 CTA → /logs로 이동

/logs에서 최신 발행 로그를 스크롤/검색

클릭하여 /logs/[slug] 진입

TOC/프리뷰 확인 후 “비공개 로그 접근(결제/Access)” CTA 클릭

Admin

/admin 로그인(또는 보호된 접근)

/admin/logs에서 전체 로그 상태 확인(draft/published/archived)

새 로그 작성 /admin/logs/new

편집 /admin/logs/[id]

발행(published)하면 즉시 /logs에 노출 확인

접근 링크(access_url) 업데이트

4. 정보구조(IA) & 라우트 설계
Public

GET /logs : 비공개 로그 목록(= published만)

GET /logs/[slug] : 로그 상세(프리뷰 + TOC + Access CTA)

Admin

GET /admin : 대시보드 홈(지표/빠른 링크)

GET /admin/logs : 로그 리스트(상태 필터/검색)

GET /admin/logs/new : 신규 생성 폼

GET /admin/logs/[id] : 편집 폼(발행/비공개/아카이브 포함)

Admin API(서버)

GET /api/admin/logs : 전체 로그 목록

POST /api/admin/logs : 로그 생성

PATCH /api/admin/logs : 로그 수정/상태 변경

(선택) DELETE /api/admin/logs?id=... : 삭제(운영 정책에 따라 soft delete 권장)

5. 데이터 모델(최소)
Table: logs

필드(필수 중심)

id (uuid, PK)

title (text, required)

subtitle (text, optional)

slug (text, unique, required)

status (text, required): draft | published | archived

excerpt (text, optional) : 목록/상세 상단 프리뷰

toc (jsonb, optional) : string 배열 형태 권장

body_md (text, optional) : 상세 프리뷰용 마크다운

tags (text[], optional)

access_url (text, optional) : 실제 문서(PDF/Notion) 링크 (공개 노출 금지)

price_krw (int, default 9900)

published_at (timestamptz, optional)

created_at/updated_at

6. 권한/보안 요구사항
공개 데이터 제한

Public은 status=published만 SELECT 가능

draft/archived는 URL로 직접 접근해도 노출되면 안 됨

관리자 권한

Admin만 INSERT/UPDATE/DELETE 가능

방법(MVP 제안)

DB: Supabase RLS로 최종 보호

웹: /admin, /api/admin/*는 Basic Auth 또는 Supabase Auth로 1차 보호

서비스 롤 키는 서버에서만 사용, 브라우저 노출 금지

접근 링크 노출 규칙

access_url은 공개 상세에서 기본 숨김

MVP에서는 “결제 URL로 보내기”까지만 구현
(추후: 구매/구독 상태 확인 후 access_url 제공)

7. 기능 요구사항
7.1 Public: /logs (주제 목록 라우트)
필수 기능

발행 로그 목록 렌더링(최신순)

각 항목 표시:

title, subtitle, excerpt(선택)

tags(최대 N개)

Access Fee (price_krw)

published_at(옵션)

클릭 시 /logs/[slug] 이동

UI/UX 요구

디지털 디스토피아/블루네온 톤 유지(여백, HUD grid, 제한된 네온)

“판매 페이지”가 아니라 “접근 카탈로그” 느낌

검색/필터(선택, MVP+):

태그 필터

상태는 이미 published만

7.2 Public: /logs/[slug] (상세 라우트)
필수 기능

slug로 단일 로그 조회

섹션:

Hero(제목/부제)

PR 문구(시스템 메시지 느낌으로 삽입)

TOC 리스트

body_md 프리뷰(선택)

Access Fee + CTA(구매/접근 링크)

FAQ(3개 이내, 추상적)

오류/예외

slug가 없거나 접근 불가면 404(notFound)

toc/body_md가 없으면 “등록되지 않음” 처리

7.3 Admin: /admin/logs (관리자 목록)
필수 기능

전체 로그 목록 표시(draft/published/archived 모두)

상태별 필터:

All / Draft / Published / Archived

검색(필수 or MVP+):

title/slug 기준

리스트에서 클릭 → 편집 페이지 이동

표시 필드

title, status, updated_at, price_krw

7.4 Admin: 신규 생성 /admin/logs/new
필수 입력

title (required)

slug (자동 생성 + 수동 수정 가능)

status (초기 draft)

excerpt, tags, toc, body_md, price_krw, access_url

자동화 규칙

title 입력 시 slug 자동 생성(한글 → slugify 규칙 적용)

status를 published로 변경 시 published_at=now() 자동 세팅(없을 때)

tags 입력: 콤마 구분 문자열 → 배열 변환

toc 입력: 줄바꿈 텍스트 → 배열 변환

7.5 Admin: 편집 /admin/logs/[id]
필수 기능

값 로드 및 수정 저장

상태 전환 버튼:

Draft로 되돌리기

Publish(발행)

Archive(보관)

“발행” 동작:

status → published

published_at set

“비공개(archived/draft)” 동작:

공개 목록에서 즉시 사라져야 함

8. 비기능 요구사항(NFR)
성능

/logs 최초 렌더 2초 내(서버 렌더 + 쿼리 최적화)

목록은 페이지네이션(MVP+), 또는 30개 제한 후 “더 보기”(MVP)

안정성

관리자 저장 실패 시 에러 메시지/재시도 제공

입력 데이터 검증:

slug 중복 방지

title 공백 금지

유지보수성

PR 문구는 컴포넌트/상수로 분리(재사용)

status 변경 로직(발행일 처리)은 단일 함수로 관리

9. 출시 범위(MVP) & 이후 확장
MVP (이번 PRD 범위)

Public: /logs, /logs/[slug]

Admin: /admin/logs, /admin/logs/new, /admin/logs/[id]

Supabase RLS 적용

간단한 관리자 보호(Basic Auth 또는 supabase admin 이메일)

MVP+ (다음 단계)

결제/구독 연동 후 access_url 게이트

사용자 계정/구매 내역 테이블

카드뉴스 → 특정 로그로 딥링크(캠페인 파라미터)

검색/필터 UX 고도화

감사로그(누가 언제 발행/수정했는지)

10. 리스크 및 대응

리스크: 관리자 토큰/키 노출

대응: Service Role Key는 서버에서만 사용, /admin 접근 미들웨어 잠금

리스크: slug 충돌

대응: 자동 생성 시 중복이면 -2, -3 suffix 부여

리스크: draft 노출

대응: RLS + 서버에서 public 쿼리는 anon key만 사용

11. 수용 기준(Acceptance Criteria)
Public 목록

published 로그만 보인다

draft/archived는 어떤 URL로도 노출되지 않는다

항목 클릭 시 상세로 이동한다

Public 상세

slug 정상 동작

TOC/프리뷰 표시

CTA가 노출되고 외부 링크로 이동한다

Admin

생성/편집/발행/비공개가 가능하다

발행하면 즉시 /logs에 나타난다

비공개하면 즉시 /logs에서 사라진다