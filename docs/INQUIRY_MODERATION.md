# Inquiry System: Profanity Filter & Ban System

## 구현된 기능

### 1. 비속어 필터링
- **한국어 + 영어 비속어** 감지
- 제목과 메시지 모두 검사
- 감지된 비속어 단어 표시

### 2. 3진 아웃 시스템
- **1차 위반**: 경고 메시지 (1/3)
- **2차 위반**: 경고 메시지 (2/3)
- **3차 위반**: 24시간 문의 생성 밴

### 3. 하루 밴
- 3회 위반 시 자동으로 24시간 밴
- 남은 시간 표시
- 밴 해제 후 자동으로 다시 문의 가능

## 데이터베이스

### 새 테이블: `inquiry_violations`
```sql
- user_id: UUID
- violation_type: 'profanity' | 'spam' | 'abuse'
- violation_count: integer (1~3)
- banned_until: timestamptz (nullable)
- created_at, updated_at
```

## 사용 방법

### 마이그레이션 실행
```bash
supabase db push
```

### 비속어 목록 수정
파일: `lib/profanity-filter.ts`
```typescript
const PROFANITY_WORDS = [
    '씨발', '병신', ... // 여기에 추가
]
```

## 에러 메시지 예시

**1차 위반:**
```
⚠️ Profanity detected: "씨발". Warning 1/3. 
After 3 violations, you will be banned for 24 hours.
```

**3차 위반 (밴):**
```
🚫 Profanity detected. This is your 3rd violation. 
You are banned from creating inquiries for 24 hours.
```

**밴 상태에서 문의 시도:**
```
🚫 You are temporarily banned from creating inquiries. 
Ban expires in 18 hour(s). Reason: Multiple profanity violations.
```

## 관리자 기능

관리자는 Supabase Dashboard에서:
- `inquiry_violations` 테이블 확인
- 수동으로 `banned_until` 제거 가능
- 위반 횟수 초기화 가능

## 파일 변경사항

### 새로 생성:
- `supabase/migrations/20251219_inquiry_violations.sql`
- `lib/profanity-filter.ts`

### 수정:
- `lib/inquiry-actions.ts` - `createInquiry()` 함수 업데이트
- `components/InquiryModal.tsx` - 에러 메시지 처리 개선
