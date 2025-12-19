📄 NWOS Mail System PRD v1.0
OTP Opt-in + Access Granted Transactional Mail
1. 목적
1.1 OTP Opt-in(선택)

회원가입 시 사용자가 선택한 경우에만, 이후 신호(SIGNAL) 메일을 수신하게 한다.

정기 발송 없음

광고/프로모션 없음

후원/접근/콘텐츠 변화 없음

메일은 “구독”이 아니라 “연결 신호”다

1.2 가입완료 메일(필수 시스템 통지)

OTP 검증 성공 시 비공개 로그 접근허가(ACCESS: GRANTED) 를 알리는 트랜잭션 메일을 발송한다.

동의 여부와 무관하게 발송(시스템 통지)

감정/감사/혜택 카피 금지

링크 1개 제공

2. 범위
포함

회원가입 UI의 “연결 신호 수신 동의(선택)” 체크박스

signup에서 opt-in 상태 pending 저장

verifyOTP 성공 시 opt-in을 active로 승격

verifyOTP 성공 시 가입완료(접근허가) 메일 발송

신호 발송 엔드포인트(/api/mail/signal)로 active 대상만 발송

제외(향후)

뉴스레터 편집기/캠페인

외부 공개 구독 폼(/api/connect) 및 확인메일(/api/connect/confirm)

추적(오픈/클릭) 기본 OFF

추천 금액/후원 요청 메일

3. 용어 정의

OTP: Supabase Email OTP(verifyOtp)

MAIL_CONSENT: 신호 메일 수신 동의(선택)

SIGNAL: 새 로그/상태 변화 알림 메일(문장 1개 + 링크 1개)

ACCESS GRANTED MAIL: 가입완료/접근허가 트랜잭션 메일

mail_status: none | pending | active | unsub

4. 사용자 플로우
4.1 Signup + MAIL_CONSENT=OFF

사용자가 회원가입(이메일/비밀번호) 제출

OTP 발송(Supabase)

OTP verify 성공

ACCESS GRANTED MAIL 발송 ✅

SIGNAL 수신 없음 (mail_status=none)

4.2 Signup + MAIL_CONSENT=ON

회원가입 화면에서 “연결 신호 수신 동의(선택)” 체크

signup 성공 시 mail_status=pending 저장

OTP verify 성공

mail_status: pending → active 승격

ACCESS GRANTED MAIL 발송 ✅

이후 SIGNAL 발송 대상 포함

4.3 OAuth 회원가입/로그인

기본: SIGNAL 비활성(none)

향후: 설정에서 MAIL_CONSENT 토글 제공(별도 PRD)

5. UI/UX 요구사항
5.1 회원가입 체크박스(선택)

라벨: 연결 신호 수신에 동의합니다 (선택)

고지(짧게): 정기 발송 없음 · 광고/프로모션 없음 · 언제든 해제 가능

추가 고지(작게): 후원/접근/콘텐츠는 변하지 않습니다.

기본값: OFF

필수 약관 동의와 시각적으로 분리

5.2 OTP 입력 화면

안내: verification code 입력

(선택) MAIL_CONSENT=ON이면 작은 상태 표시: SIGNAL: ENABLED

6. 데이터 모델
Table: mail_subscriptions
필드	타입	설명
user_id	uuid (PK)	auth.users FK
email	text	가입 이메일
consent	boolean	신호 수신 동의
status	text	none/pending/active/unsub
created_at	timestamptz	생성
updated_at	timestamptz	갱신
상태 전이

none → (signup에서 동의 ON) → pending

pending → (OTP verify 성공) → active

active → (disconnect) → unsub (추후)

unsub → (재동의) → pending → active

7. 서버 로직 요구사항
7.1 signup(formData) (Server Action)

입력

email, password

mailConsent: checkbox

처리

supabase.auth.signUp(email, password)

mailConsent=true 인 경우:

mail_subscriptions.upsert({ status:'pending', consent:true })

결과

성공 시 { ok: true }

실패 시 { error }

규칙

mail_subscriptions 저장 실패가 signup 자체를 실패시키면 안 됨(로그만 남김)

7.2 verifyOTP(email, token) (Server Action)

입력

email

token

처리

supabase.auth.verifyOtp(...)

성공 시:

(opt-in) mail_subscriptions.status pending → active

성공 시:

(transaction) ACCESS GRANTED MAIL 발송 (동의 여부 무관)

결과

성공 시 { ok: true }

실패 시 { error }

규칙

ACCESS 메일 실패가 OTP 성공/로그인 성공을 막으면 안 됨

8. 메일 템플릿 요구사항
8.1 ACCESS GRANTED MAIL (Transactional)

Trigger: OTP verify 성공 직후

Audience: 가입 이메일(1명)

Subject: ACCESS: GRANTED

Body: 감정/감사 금지, 링크 1개

권장 본문:

VERIFIED.

ACCESS ENABLED.

→ https://nwos.kr/access

8.2 SIGNAL MAIL (Notification)

Trigger: 새 로그 게시/상태 변경

Audience: consent=true AND status='active'

Subject: LOG UPDATED (default)

Body: 문장 1개 + 링크 1개

권장 본문:

A new log has been recorded.

→ https://nwos.kr/logs/{slug}

금지:

요약/해설/감사/후원 요청/프로모션

9. API
9.1 POST /api/mail/signal (Internal Only)

보안

헤더: x-internal-key == MAIL_SIGNAL_INTERNAL_KEY

입력(JSON)

url (required)

subject (optional)

line (optional)

처리

DB에서 active 대상 조회 후 Resend 발송

sent/failed 카운트 반환

10. 환경변수

RESEND_API_KEY (server-only)

RESEND_FROM

PUBLIC_APP_URL

SUPABASE_URL

SUPABASE_SERVICE_ROLE_KEY (signal API에서만 필요; 또는 서버 액션에서 관리자 클라이언트 사용 시)

MAIL_SIGNAL_INTERNAL_KEY

11. 보안/운영

Resend/Supabase 키는 서버 환경변수로만 저장

signal API는 내부키 없으면 401

발송 빈도: 월 0~2회 목표(정기 발송 금지)

(권장) 발송 중복 방지 테이블 도입(향후)

12. 성공 지표(KPI)

“구독자 수”가 아니라 active 유지율

OTP 성공 후 ACCESS 메일 도달률

SIGNAL 발송 후 재방문(클릭) 증가(선택적으로만 측정)

13. 실패 조건(즉시 수정)

ACCESS 메일에 감정/감사/혜택 문구가 들어감

SIGNAL 메일이 길어지거나 요약/설명 형태로 변질됨

후원/구매 유도 메일 발송

동의 없이 SIGNAL 대상에 포함되는 버그