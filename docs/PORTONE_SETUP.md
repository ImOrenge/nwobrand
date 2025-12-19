# PortOne 설정 가이드

이 가이드는 PortOne SDK를 사용하여 결제 시스템을 설정하는 방법을 설명합니다.

## 1. PortOne 계정 생성

1. [PortOne 관리자 콘솔](https://admin.portone.io)에 접속합니다
2. 회원가입 또는 로그인을 진행합니다
3. 새 상점을 생성합니다

## 2. 채널 설정

1. 관리자 콘솔에서 **결제 연동** 탭으로 이동합니다
2. **채널 연동** 메뉴에서 사용할 PG사를 선택합니다
3. PG사의 인증 정보를 입력하여 채널을 추가합니다
4. 생성된 **채널 키(Channel Key)**를 복사합니다

## 3. API Secret 발급

1. 관리자 콘솔의 **개발자** 탭으로 이동합니다
2. **V2 API Secret** 섹션에서 새 시크릿을 발급받습니다
3. 발급받은 API Secret을 안전하게 보관합니다

## 4. Store ID 확인

1. 관리자 콘솔의 **결제 연동** 페이지에서 **Store ID**를 확인합니다
2. Store ID는 `store-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx` 형식입니다

## 5. 환경 변수 설정

프로젝트의 `.env.local` 파일에 다음 환경 변수를 추가합니다:

```bash
# PortOne 클라이언트 설정 (브라우저에서 사용)
NEXT_PUBLIC_PORTONE_STORE_ID=store-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
NEXT_PUBLIC_PORTONE_CHANNEL_KEY=channel-key-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx

# PortOne 서버 설정 (API 호출용, 절대 노출하면 안 됨)
PORTONE_API_SECRET=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

> **⚠️ 주의**: `PORTONE_API_SECRET`은 서버에서만 사용되며, 절대 클라이언트 코드에 포함하거나 Git에 커밋하지 마세요!

## 6. 데이터베이스 마이그레이션 실행

PortOne을 지원하기 위해 데이터베이스 스키마를 업데이트해야 합니다:

```bash
# Supabase CLI를 사용하는 경우
npx supabase db push

# 또는 직접 마이그레이션 파일 실행
# supabase/migrations/003_add_portone_support.sql 파일을 Supabase 콘솔에서 실행
```

## 7. 테스트 결제 진행

1. 개발 서버를 재시작합니다:
   ```bash
   npm run dev
   ```

2. 브라우저에서 로그 페이지로 이동하여 "구매하기" 버튼을 클릭합니다

3. 테스트 카드 정보를 입력합니다:
   - **카드번호**: PortOne 테스트 콘솔에서 제공하는 테스트 카드 사용
   - **유효기간**: 임의의 미래 날짜
   - **CVC**: 임의의 3자리 숫자

4. 결제가 성공적으로 완료되면 `/payment/success` 페이지로 리다이렉트됩니다

## 8. 실제 운영 환경 설정

실제 운영 환경에서는 다음 사항을 확인하세요:

1. **PG사 실계약**: 테스트 PG가 아닌 실제 계약한 PG사의 채널을 사용합니다
2. **환경 변수 분리**: 개발/스테이징/운영 환경별로 다른 Store ID와 Channel Key를 사용합니다
3. **HTTPS 필수**: 결제는 반드시 HTTPS 환경에서만 작동합니다
4. **Webhook 설정**: PortOne 콘솔에서 결제 완료 Webhook URL을 설정합니다

## 트러블슈팅

### 결제창이 열리지 않는 경우

- 브라우저 콘솔에서 에러 메시지를 확인합니다
- `NEXT_PUBLIC_PORTONE_STORE_ID`와 `NEXT_PUBLIC_PORTONE_CHANNEL_KEY`가 올바르게 설정되었는지 확인합니다
- 채널이 활성화 상태인지 PortOne 콘솔에서 확인합니다

### 결제 승인이 실패하는 경우

- `PORTONE_API_SECRET`이 올바르게 설정되었는지 확인합니다
- 서버 로그에서 PortOne API 응답을 확인합니다
- 결제 금액이 일치하는지 확인합니다

### 데이터베이스 저장이 실패하는 경우

- `003_add_portone_support.sql` 마이그레이션이 실행되었는지 확인합니다
- Supabase 콘솔에서 `payments` 테이블에 `portone_response` 컬럼이 존재하는지 확인합니다

## 참고 자료

- [PortOne V2 개발자 문서](https://developers.portone.io/opi/ko?v=v2)
- [PortOne SDK Reference](https://developers.portone.io/sdk/ko/v2-sdk/payment-response)
- [PortOne API Reference](https://developers.portone.io/api/rest-v2/payment)
