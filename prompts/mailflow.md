📄 NWOS — Mail Flow PRD (CONNECT/SIGNAL)
1) 목적

메일은 콘텐츠를 전달하지 않는다.
메일은 연결 상태를 유지하고, 필요할 때만 신호(SIGNAL) 를 보낸다.

모든 로그는 무료 공개

메일 수신 동의는 혜택/잠금해제와 무관

정기 발송 없음

광고/프로모션 없음

2) 용어 정의

CONNECT: 이메일로 연결을 생성하는 행위(선택)

SIGNAL: 상태 변화/새 로그 발생 알림(링크 1개)

MAIL_CONSENT: 메일 수신 동의(법적 동의값)

STATUS: none | pending | active | unsub

3) 사용자 시나리오
S1. 회원가입 + 메일 동의 OFF

회원가입(OTP) 완료

메일링 상태: consent=false, status=none

이후 어떤 SIGNAL도 발송하지 않음

S2. 회원가입 + 메일 동의 ON (권장 플로우)

회원가입 화면에서 “연결 신호 수신 동의(선택)” 체크

signup 성공 시 mail_subscriptions.status=pending 저장

OTP verify 성공 시 status=active로 승격

이후 SIGNAL 발송 대상 포함

S3. OAuth 로그인(구글/깃허브) 유저

가입/로그인 완료 후 기본: none

별도 설정 화면에서 CONNECT를 켜면 pending→active 플로우 진행(확인메일 방식) 또는 즉시 active(로그인 기반) 정책 중 택1

S4. 연결 해제

유저가 설정에서 해제 → status=unsub

이후 SIGNAL 발송 금지

재연결 시 pending→active로 재진입 가능

4) 데이터 모델
Table: mail_subscriptions

user_id (uuid, PK, auth.users FK)

email (text)

consent (boolean)

status (enum text: none/pending/active/unsub)

created_at, updated_at

상태 전이 (State Machine)

none → (사용자 동의) → pending

pending → (OTP verify 성공) → active

active → (disconnect) → unsub

unsub → (재동의) → pending → active

금지 전이

none에서 자동으로 active 금지 (명시적 동의 필요)

unsub에서 자동 복구 금지

5) 트리거 / 발송 정책
발송 트리거

T1: 새 로그 게시(published)

T2: 구조 변경(드물게)

T3: 상태 공지(필요 시)

발송 빈도 제한 (Hard rule)

월 0~2회 목표

동일 트리거로 24시간 내 재발송 금지(중복 방지)

“정기 뉴스레터” 금지

수신 대상 조건

consent = true

status = 'active'

6) 메일 템플릿 규격 (NWOS 톤)
6.1 SIGNAL 메일 (기본)

Subject: LOG UPDATED 또는 STATUS: ACTIVE

Preheader: 비움(또는 매우 짧게)

Body (텍스트 중심):

1문장 + 링크 1개

요약 금지, 감정 금지, CTA 금지

예:

A new log has been recorded.

→ https://nwos.kr/logs/{slug}

금지 카피

“감사합니다”

“도움이 됩니다”

“구독자님”

“이번 주 요약”

7) 회원가입 UI/UX 요구사항
Signup 폼 (체크박스)

라벨: 연결 신호 수신에 동의합니다 (선택)

고지: 정기 발송 없음 · 광고/프로모션 없음 · 언제든 해제 가능

추가 고지(작게): 후원/접근/콘텐츠는 변하지 않습니다.

기본값: OFF

필수 동의(약관/개인정보)와 시각적으로 분리

OTP 화면

본문: “verification code” 안내

(선택) 메일 동의 ON이면 작은 표시:

SIGNAL: ENABLED

8) 시스템 컴포넌트 & API 요구사항
8.1 Server Actions / API

signup(formData)

Supabase auth.signUp()

mailConsent 읽기

mail_subscriptions upsert (pending or none)

verifyOTP(email, token)

Supabase verifyOtp()

성공 시 pending → active 업데이트

8.2 SIGNAL 발송 API (관리자/서버 전용)

POST /api/mail/signal

인증: admin key / internal only

payload: { slug, title?, url }

대상: active subscribers

Resend send loop / batch

중복 방지키: log_id + sent_at_date

8.3 Disconnect

POST /api/mail/disconnect

user auth required

status='unsub'

9) 보안/운영 요구사항

Resend API Key는 서버 환경변수(Vercel)로만

Rate limit (connect/disconnect)

Bot 방어(최소: honeypot 필드)

로그 테이블/메일 테이블은 RLS로 사용자 자기 것만 접근

10) 성공 지표 (NWOS형 KPI)

구독자 수가 아니라 active 유지율

월 발송 0~2회 유지

재방문 증가(메일 클릭 후)

후원 전환은 직접 측정하지 않아도 됨(세계관 훼손 방지)

11) 실패 조건 (즉시 수정)

“후원 요청”이 메일에 들어감

메일이 요약/설명 형태로 길어짐

발송 빈도가 주 1회 이상으로 고정됨

구독자에게 감정/감사 톤이 섞임