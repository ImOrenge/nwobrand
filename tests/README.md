# E2E Testing Guide

이 프로젝트의 End-to-End (E2E) 테스트 가이드입니다.

## 개요

Playwright를 사용하여 주요 사용자 플로우를 자동으로 테스트합니다:
- 📋 Logs 페이지 - 로그 목록 및 상세 페이지
- 💳 Payment Widget - 결제 위젯 통합
- ✅ Payment Success - 결제 성공 처리

## 설치

Playwright와 브라우저는 이미 설치되어 있습니다. 만약 재설치가 필요한 경우:

```bash
npm install -D @playwright/test
npx playwright install
```

## 테스트 실행

### 모든 테스트 실행
```bash
npm run test:e2e
```

### UI 모드로 실행 (추천)
테스트를 시각적으로 확인하며 실행:
```bash
npm run test:e2e:ui
```

### 디버그 모드로 실행
단계별로 테스트 디버깅:
```bash
npm run test:e2e:debug
```

### 특정 테스트 파일만 실행
```bash
npx playwright test logs.spec.ts
npx playwright test payment.spec.ts
npx playwright test payment-success.spec.ts
```

### 특정 테스트만 실행
```bash
npx playwright test --grep "should display logs list correctly"
```

## 테스트 구조

```
tests/
├── e2e/                          # E2E 테스트 파일
│   ├── logs.spec.ts              # Logs 페이지 테스트
│   ├── payment.spec.ts           # Payment Widget 테스트
│   └── payment-success.spec.ts   # Payment Success 페이지 테스트
└── helpers/                      # 테스트 헬퍼 유틸리티
    ├── test-data.ts              # Mock 데이터 생성
    └── supabase-mock.ts          # Supabase API 모킹
```

## 테스트 작성 가이드

### 기본 테스트 구조

```typescript
import { test, expect } from '@playwright/test';

test.describe('Feature Name', () => {
  test.beforeEach(async ({ page }) => {
    // 각 테스트 전 실행되는 설정
  });

  test('should do something', async ({ page }) => {
    // 페이지 이동
    await page.goto('/path');
    
    // 요소 확인
    await expect(page.locator('selector')).toBeVisible();
  });
});
```

### Mock 데이터 사용

```typescript
import { createMockLogs } from '../helpers/test-data';
import { SupabaseMock } from '../helpers/supabase-mock';

const mockLogs = createMockLogs(3);
const supabaseMock = new SupabaseMock(page);
supabaseMock.setLogs(mockLogs);
await supabaseMock.setupMocking();
```

## 주요 테스트 시나리오

### Logs 페이지 테스트
- ✅ 로그 목록 표시
- ✅ 태그 표시
- ✅ 가격 정보 표시
- ✅ 상세 페이지 이동
- ✅ 빈 상태 처리
- ✅ 에러 상태 처리

### Payment Widget 테스트
- ✅ 위젯 로딩 상태
- ✅ 결제 수단 렌더링
- ✅ 약관 동의 렌더링
- ✅ 결제 요청 플로우
- ✅ 에러 처리

### Payment Success 테스트
- ✅ 결제 성공 정보 표시
- ✅ 주문 정보 확인
- ✅ 금액 포맷팅
- ✅ API 호출 검증
- ✅ 에러 처리

## 테스트 결과 확인

### HTML 리포트
테스트 실행 후 자동으로 생성됩니다:
```bash
npx playwright show-report
```

### 스크린샷 및 비디오
실패한 테스트의 스크린샷과 비디오는 다음 위치에 저장됩니다:
- `test-results/` - 스크린샷
- `test-results/` - 비디오 (실패 시에만)

## 트러블슈팅

### 테스트가 실패하는 경우

1. **개발 서버가 실행 중인지 확인**
   ```bash
   npm run dev
   ```

2. **브라우저가 설치되었는지 확인**
   ```bash
   npx playwright install
   ```

3. **특정 테스트를 디버그 모드로 실행**
   ```bash
   npm run test:e2e:debug
   ```

### 타임아웃 에러

`playwright.config.ts`에서 타임아웃 설정을 조정:
```typescript
use: {
  timeout: 30000, // 30초
}
```

### 네트워크 요청이 실패하는 경우

Mock이 제대로 설정되었는지 확인:
```typescript
await page.route('**/api/path', async (route) => {
  await route.fulfill({ ... });
});
```

## CI/CD 통합

GitHub Actions 등에서 실행하려면:

```yaml
- name: Install dependencies
  run: npm ci

- name: Install Playwright Browsers
  run: npx playwright install --with-deps

- name: Run E2E tests
  run: npm run test:e2e
```

## 베스트 프랙티스

1. **독립적인 테스트 작성** - 각 테스트는 다른 테스트에 의존하지 않아야 합니다
2. **명확한 테스트 이름** - 테스트 이름만 보고도 무엇을 테스트하는지 알 수 있어야 합니다
3. **적절한 대기** - `waitForSelector`, `waitForTimeout` 등을 적절히 사용
4. **데이터 격리** - Mock 데이터를 사용하여 실제 데이터베이스에 영향을 주지 않습니다
5. **에러 케이스 포함** - 정상 케이스뿐만 아니라 에러 케이스도 테스트

## 추가 리소스

- [Playwright 공식 문서](https://playwright.dev/)
- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [Playwright API Reference](https://playwright.dev/docs/api/class-playwright)
