# 토스페이먼츠 환경 변수 설정 가이드

## 필요한 환경 변수

`.env.local` 파일에 다음 환경 변수를 추가하세요:

```bash
# Toss Payments Keys (Required)
NEXT_PUBLIC_TOSS_CLIENT_KEY=test_ck_XXXXXXXXXXXXXXXXXX
TOSS_SECRET_KEY=test_sk_XXXXXXXXXXXXXXXXXX
```

## 키 발급 방법

### 1. 토스페이먼츠 개발자센터 가입
- [토스페이먼츠 개발자센터](https://developers.tosspayments.com/) 접속
- 회원가입 및 로그인

### 2. 테스트 키 발급
1. 개발자센터 대시보드 접속
2. **내 앱** 메뉴에서 **새 앱 만들기** 클릭
3. 앱 이름 입력 (예: "비공개 로그 플랫폼")
4. **API 키** 탭에서 테스트 키 확인:
   - **클라이언트 키**: `test_ck_`로 시작 (공개 가능)
   - **시크릿 키**: `test_sk_`로 시작 (절대 노출 금지)

### 3. 환경 변수 설정
1. `.env.local` 파일 열기
2. 발급받은 키 값 복사하여 붙여넣기:

```bash
NEXT_PUBLIC_TOSS_CLIENT_KEY=test_ck_여기에_발급받은_클라이언트_키
TOSS_SECRET_KEY=test_sk_여기에_발급받은_시크릿_키
```

3. 개발 서버 재시작:
```bash
npm run dev
```

## 테스트 카드 번호

테스트 환경에서 사용할 수 있는 카드 번호:

### 일반 성공 테스트
- **카드번호**: 4000-0000-0000-0001
- **유효기간**: 아무거나 (예: 12/25)
- **CVC**: 아무거나 (예: 123)
- **비밀번호**: 아무거나 (예: 00)

### 실패 테스트
토스페이먼츠 문서에서 다양한 에러 시나리오 테스트 카드를 확인하세요.

## 데이터베이스 마이그레이션

환경 변수 설정 후 다음 SQL을 Supabase에서 실행하세요:

```sql
-- supabase/migrations/002_create_payments_tables.sql 파일 내용 실행
```

Supabase Dashboard → SQL Editor에서 해당 파일의 SQL을 실행하면 됩니다.

## 결제 흐름 테스트

1. 로그 상세 페이지(`/logs/[slug]`) 접속
2. "Purchase Access" 버튼 클릭
3. 결제 페이지에서 테스트 카드로 결제
4. 성공 페이지에서 결제 정보 확인
5. 데이터베이스에서 `payments` 테이블 확인

## 프로덕션 배포 시

프로덕션 환경에서는 반드시:
1. **실제 계약 완료** 후 실제 키 발급
2. 테스트 키(`test_`)를 **라이브 키**로 교체
3. 환경 변수에서 `TOSS_SECRET_KEY`가 **절대 노출되지 않도록** 확인

## 문제 해결

### "TOSS_CLIENT_KEY not configured" 오류
- `.env.local`에 `NEXT_PUBLIC_TOSS_CLIENT_KEY`가 올바르게 설정되었는지 확인
- 개발 서버 재시작

### "Payment system not configured" 오류
- `.env.local`에 `TOSS_SECRET_KEY`가 올바르게 설정되었는지 확인
- 키 앞뒤에 공백이 없는지 확인

### 결제 승인 실패
- 테스트 환경에서는 테스트 카드 번호 사용
- 네트워크 오류 확인
- 브라우저 콘솔에서 에러 로그 확인

## 참고 문서

- [토스페이먼츠 개발자 문서](https://docs.tosspayments.com/)
- [결제위젯 연동 가이드](https://docs.tosspayments.com/guides/v2/payment-widget)
- [API 레퍼런스](https://docs.tosspayments.com/reference)
