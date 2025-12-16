# Log Form JSON 구조 가이드

## 올바른 JSON 형식

```json
{
  "version": "1.0",
  "exportedAt": "2025-12-16T09:30:00.000Z",
  "data": {
    "title": "로그 제목",
    "subtitle": "부제목",
    "slug": "log-slug",
    "status": "draft",
    "excerpt": "미리보기 텍스트",
    "tags": ["tag1", "tag2"],
    "tocItems": [
      {
        "key": "f00",
        "title": "Fragment 00 — 제목",
        "teaser": "한 줄 요약 (선택)",
        "mask": false
      }
    ],
    "fragments": {
      "f00": "헤딩 없이 바로 본문을 작성합니다.\n\n여러 단락 가능."
    },
    "bodyMd": "# Fragment 00 — 제목\n\n헤딩 없이 바로 본문을 작성합니다.\n\n여러 단락 가능.\n\n",
    "priceKrw": 9900,
    "accessUrl": "",
    "coverImageUrl": ""
  }
}
```

## 중요 규칙

### 1. Fragment Body (올바른 형식)
```json
"fragments": {
  "f01": "본문 내용만 씁니다. ## 같은 헤딩 넣지 마세요!"
}
```

❌ **잘못된 예**:
```json
"f01": "## Trigger\n\n본문..."  // NO! 헤딩 포함하면 안됨
```

✅ **올바른 예**:
```json
"f01": "의심은 대개 극단적인..."  // YES! 헤딩 없이 바로 본문
```

### 2. bodyMd 필드
- `bodyMd`는 `compileBodyMd(tocItems, fragments)`의 결과입니다
- 자동으로 각 fragment에 헤딩(`# title`)을 추가합니다
- Import 시 자동 생성되지만, 명시적으로 포함하는 것이 좋습니다

### 3. tocItems
- `key`: f00, f01, f02... (순서대로)
- `title`: Fragment 제목 (bodyMd의 헤딩으로 사용됨)
- `teaser`: 선택 사항, 한 줄 요약
- `mask`: false (공개) / true (비공개)

## 수정된 나사 JSON 예시

```json
{
  "version": "1.0",
  "exportedAt": "2025-12-16T09:30:00.000Z",
  "data": {
    "title": "나사가 세상을 속이는 이유",
    "subtitle": "우주를 설명하는 조직이, 왜 인식을 관리하는가",
    "slug": "why-nasa-deceives-the-world",
    "status": "draft",
    "excerpt": "나사는 우주를 탐사하는 기관으로 알려져 있다...",
    "tags": ["nasa", "space-narrative", "perception"],
    "tocItems": [
      { "key": "f01", "title": "Fragment 01 — Trigger", "teaser": "의심은 어디서 시작되는가", "mask": false },
      { "key": "f02", "title": "Fragment 02 — Public Image", "teaser": "과학이 이미지가 되는 순간", "mask": false }
    ],
    "fragments": {
      "f01": "의심은 대개 극단적인 주장으로 시작되지 않는다.\n\n나사에 대한 의문 역시 그렇다...",
      "f02": "나사는 오랫동안 하나의 얼굴을 유지해왔다.\n\n인류의 꿈을 대표하는 조직..."
    },
    "bodyMd": "# Fragment 01 — Trigger\n\n의심은 대개 극단적인...\n\n# Fragment 02 — Public Image\n\n나사는 오랫동안...\n\n",
    "priceKrw": 9900,
    "accessUrl": "",
    "coverImageUrl": ""
  }
}
```

## 흐름

1. **Fragment 편집** → `fragments` 객체 업데이트
2. **자동 변환** → `compileBodyMd(tocItems, fragments)` → `bodyMd` 생성
3. **DB 저장** → `bodyMd` 필드에 저장
4. **다시 편집** → `parseBodyMdToFragments(tocItems, bodyMd)` → `fragments` 복원
