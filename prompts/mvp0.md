EPIC 0. 공통 기반 세팅
T-0-1. 프로젝트 환경 세팅

설명

Next.js App Router

Tailwind + Digital Dystopia 팔레트 적용

Supabase 연결

체크리스트

Next.js(App Router) 생성

Tailwind 설치 및 config 적용

globals.css에 glass / hud-grid 유틸 추가

Supabase anon key 연결 확인

환경변수 분리(local / prod)

산출물

/app

/lib/supabase/client.ts

/lib/supabase/server.ts

EPIC 1. Public 영역 – 로그 상세 (2번)
T-1-1. /logs/[slug] 라우트 생성

설명

비공개 로그 상세 페이지

published 로그만 접근 가능

체크리스트

/app/logs/[slug]/page.tsx 생성

slug 기반 Supabase 단건 조회

notFound 처리

레이아웃에 HUD grid 적용

산출물

app/logs/[slug]/page.tsx

T-1-2. HERO + 시스템 PR 문구 삽입

설명

타이틀/부제/상단 시스템 메시지

체크리스트

title / subtitle 렌더링

PR 문구 컴포넌트 삽입

“이 페이지는 설득을 위해 존재하지 않는다”

PUBLIC CHANNEL / ACCESS LEVEL 표시

산출물

Hero 섹션 JSX

PR 텍스트 상수 분리(권장)

T-1-3. TOC(Fragment) 섹션 구현

설명

목차 프리뷰 (설명 없음)

체크리스트

toc(jsonb) 배열 렌더링

항목 없을 시 fallback

“요약을 거부한다” PR 문구 삽입

산출물

TOC 섹션 JSX

T-1-4. 본문 프리뷰(body_md) 렌더링

설명

마크다운 프리뷰(선택)

체크리스트

react-markdown 설치

dark theme 스타일 적용

body_md 없을 시 섹션 숨김

산출물

Preview 섹션 JSX

T-1-5. Access Fee + CTA 게이트

설명

가격 표시 + 접근 버튼

체크리스트

price_krw 표시

Access Fee 라벨

CTA 버튼 연결

PR 문구 삽입

“이 비용은 지식을 구매하는 대가가 아니다”

산출물

CTA 섹션 JSX

T-1-6. FAQ & Footer

설명

질문 최소화용 섹션

체크리스트

FAQ 3개 고정 렌더

PR 문구 삽입

Footer “PUBLIC UI / PRIVATE BACKEND”

산출물

FAQ / Footer JSX

EPIC 2. Public 영역 – 로그 목록
T-2-1. /logs 목록 라우트

설명

published 로그 카탈로그

체크리스트

/app/logs/page.tsx

Supabase 목록 조회

최신순 정렬

draft/archived 미노출 확인(RLS)

산출물

logs 목록 페이지

T-2-2. 로그 카드 UI

설명

접근 카탈로그 카드

체크리스트

title / subtitle

excerpt

tags

Access Fee

hover 효과

산출물

LogCard 컴포넌트(선택)

EPIC 3. Admin 영역 – 보호 & API
T-3-1. /admin 접근 보호

설명

관리자 영역 잠금

체크리스트

middleware.ts 생성

/admin, /api/admin 보호

Basic Auth or Token 방식

산출물

middleware.ts

T-3-2. Admin API – 로그 CRUD

설명

서버 전용 CRUD

체크리스트

/api/admin/logs route handler

GET: 전체 목록

POST: 생성

PATCH: 수정/상태 변경

Service Role Key 사용

에러 핸들링

산출물

app/api/admin/logs/route.ts

EPIC 4. Admin 영역 – UI
T-4-1. 관리자 로그 목록 /admin/logs

설명

전체 로그 관리 화면

체크리스트

전체 로그 로드

상태 표시(draft/published/archived)

클릭 시 편집 이동

“새 로그” 버튼

산출물

app/admin/logs/page.tsx

T-4-2. 신규 생성 /admin/logs/new

설명

주제 등록 화면

체크리스트

title 입력

slug 자동 생성

excerpt / tags

toc textarea → 배열 변환

price / access_url

저장(POST)

산출물

app/admin/logs/new/page.tsx

T-4-3. 편집 /admin/logs/[id]

설명

수정/발행/비공개

체크리스트

기존 데이터 로드

수정 저장(PATCH)

Publish 버튼

Draft / Archive 전환

published_at 자동 처리

산출물

app/admin/logs/[id]/page.tsx

EPIC 5. 품질 & 검증
T-5-1. 접근 통제 검증

draft URL 직접 접근 시 404

published만 공개 노출

T-5-2. 운영 테스트

로그 1개 생성 → 발행 → /logs 노출 확인

비공개 전환 시 즉시 숨김

🧊 실행 순서 요약 (중요)

1️⃣ EPIC 1 (상세 페이지)
2️⃣ EPIC 2 (목록)
3️⃣ EPIC 3 (보안/API)
4️⃣ EPIC 4 (관리자 UI)
5️⃣ EPIC 5 (검증)