1) 변경 목표
기존(문제)

toc와 body_md가 서로 독립적으로 편집됨
→ 제목/순서 불일치, Fragment 빠짐, 유지보수 지옥

변경(정답)

toc를 “단일 진실 소스(Single Source of Truth)”로 두고

body_md는 toc를 기준으로 자동 생성되도록

2) 새 폼 구조(UX)
Admin Logs Form 레이아웃

2컬럼(데스크탑) / 1컬럼(모바일)

좌측: Fragment Index Builder (toc 편집)

Fragment 리스트(드래그 정렬)

항목: key, title, teaser, mask

추가/삭제

자동 번호(key: f00, f01…) 부여

우측: Fragment Content Editor (본문 편집)

선택된 Fragment의 본문을 입력(텍스트에디터/textarea)

“미리보기(렌더)” 토글(옵션)

저장 시 body_md는 아래 규칙으로 자동 컴파일

3) toc 저장 형식 (강제 추천)

toc는 “제목 배열” 대신 객체 배열로 고정하는 게 이후 운영이 편해.

[
  { "key": "f00", "title": "Fragment 00 — 접근 조건", "teaser": null, "mask": false },
  { "key": "f01", "title": "Fragment 01 — 설계는 언제나 명분을 먼저 배포한다", "teaser": "명분은 항상 먼저 배포된다.", "mask": true }
]


key: 폼 내부에서 본문 매핑용 (절대 중복 금지)

title: 공개 인덱스 제목

teaser: 공개 상세에서 1문장 단서(선택)

mask: /access/[slug]에서 숨길지 여부

기존 데이터가 “문자열 배열 toc”라면 마이그레이션 로직으로 자동 변환 가능(아래 제공).

4) body_md 컴파일 규칙 (저장 시 자동 생성)

폼에서는 Fragment별 content만 입력받고, 저장 직전에 body_md를 생성한다.

body_md 포맷
## Fragment 00 — 접근 조건

(해당 fragment content)

## Fragment 01 — 설계는 언제나 명분을 먼저 배포한다

(해당 fragment content)

컴파일 규칙

toc 순서 그대로 생성

빈 content는 허용하되(초안), draft에서만 저장 허용

published로 올릴 때는:

모든 Fragment content가 최소 길이 충족(예: 200자 이상) 같은 검증 넣을 수 있음

5) 데이터 변환 함수(필수 유틸)
타입
type TocItem = {
  key: string;       // "f00"
  title: string;     // "Fragment 00 — ..."
  teaser: string | null;
  mask: boolean;
};

type FragmentMap = Record<string, string>; // { "f00": "content...", ... }

컴파일
export function compileBodyMd(toc: TocItem[], fragments: FragmentMap) {
  return toc
    .map((item) => {
      const content = (fragments[item.key] ?? "").trim();
      return `## ${item.title}\n\n${content || "(내용 없음)"}\n`;
    })
    .join("\n");
}

기존 “문자열 배열 toc” → 객체 배열 자동 변환
export function normalizeToc(toc: any): TocItem[] {
  if (Array.isArray(toc) && toc.length > 0 && typeof toc[0] === "string") {
    return toc.map((title: string, i: number) => ({
      key: `f${String(i).padStart(2, "0")}`,
      title,
      teaser: null,
      mask: i % 3 === 1, // 적당히 섞기(원하면 모두 false)
    }));
  }

  if (Array.isArray(toc) && toc.length > 0 && typeof toc[0] === "object") {
    return toc.map((x: any, i: number) => ({
      key: x.key ?? `f${String(i).padStart(2, "0")}`,
      title: String(x.title ?? "").trim(),
      teaser: x.teaser ?? null,
      mask: Boolean(x.mask),
    })).filter(x => x.title);
  }

  return [];
}

6) 폼 변경 명세(필드 매핑)
폼 입력(새 모델)

tocItems: TocItem[]

fragments: FragmentMap (key 기반)

(기존) title, subtitle, slug, status, excerpt, tags, price, access_url, cover_image_url

저장 페이로드(DB로)

toc = tocItems (jsonb)

body_md = compileBodyMd(tocItems, fragments)

나머지 기존 필드 동일

7) UI 컴포넌트 뼈대(핵심만)

아래는 네 기존 Admin 폼에 “toc + fragments 에디터”를 붙이기 위한 최소 골격이야.
(완성형으로 확장 가능)

"use client";
import { useMemo, useState } from "react";

type TocItem = { key: string; title: string; teaser: string | null; mask: boolean };
type FragmentMap = Record<string, string>;

function compileBodyMd(toc: TocItem[], fragments: FragmentMap) {
  return toc.map((it) => `## ${it.title}\n\n${(fragments[it.key] ?? "").trim()}\n`).join("\n");
}

export function LogFragmentsEditor({
  initialToc,
  initialBodyFragments,
  onChange,
}: {
  initialToc: TocItem[];
  initialBodyFragments: FragmentMap;
  onChange: (toc: TocItem[], fragments: FragmentMap, body_md: string) => void;
}) {
  const [toc, setToc] = useState<TocItem[]>(initialToc);
  const [fragments, setFragments] = useState<FragmentMap>(initialBodyFragments);
  const [activeKey, setActiveKey] = useState<string>(initialToc?.[0]?.key ?? "");

  const activeItem = useMemo(() => toc.find(t => t.key === activeKey), [toc, activeKey]);
  const activeContent = fragments[activeKey] ?? "";

  function emit(nextToc: TocItem[], nextFragments: FragmentMap) {
    const md = compileBodyMd(nextToc, nextFragments);
    onChange(nextToc, nextFragments, md);
  }

  function addFragment() {
    const idx = toc.length;
    const key = `f${String(idx).padStart(2, "0")}`;
    const item: TocItem = {
      key,
      title: `Fragment ${String(idx).padStart(2, "0")} — (제목 입력)`,
      teaser: null,
      mask: false,
    };
    const nextToc = [...toc, item];
    const nextFragments = { ...fragments, [key]: "" };
    setToc(nextToc);
    setFragments(nextFragments);
    setActiveKey(key);
    emit(nextToc, nextFragments);
  }

  function updateItem(key: string, patch: Partial<TocItem>) {
    const nextToc = toc.map(it => (it.key === key ? { ...it, ...patch } : it));
    setToc(nextToc);
    emit(nextToc, fragments);
  }

  function updateContent(key: string, content: string) {
    const nextFragments = { ...fragments, [key]: content };
    setFragments(nextFragments);
    emit(toc, nextFragments);
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Left: TOC builder */}
      <div className="rounded-2xl border border-border bg-white/5 p-4">
        <div className="flex items-center justify-between">
          <div className="text-sm text-text-primary">Fragments (toc)</div>
          <button
            onClick={addFragment}
            className="rounded-xl bg-neon-blue px-3 py-2 text-xs font-medium text-bg-primary"
          >
            + Add
          </button>
        </div>

        <div className="mt-3 grid gap-2">
          {toc.map((it) => (
            <button
              key={it.key}
              onClick={() => setActiveKey(it.key)}
              className={`rounded-xl border px-3 py-3 text-left text-sm ${
                it.key === activeKey
                  ? "border-neon-blue bg-neon-blue/10"
                  : "border-border bg-black/20 hover:bg-white/10"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="font-medium text-text-primary">{it.title}</div>
                <div className="text-xs text-text-muted">{it.mask ? "MASK" : "OPEN"}</div>
              </div>
              {it.teaser && <div className="mt-1 text-xs text-text-secondary">{it.teaser}</div>}
            </button>
          ))}
        </div>
      </div>

      {/* Right: content editor */}
      <div className="rounded-2xl border border-border bg-white/5 p-4">
        <div className="text-sm text-text-primary">Fragment Content</div>

        {!activeItem ? (
          <div className="mt-4 text-sm text-text-muted">Fragment를 선택해라.</div>
        ) : (
          <>
            <div className="mt-3">
              <div className="text-xs text-text-muted">TITLE</div>
              <input
                value={activeItem.title}
                onChange={(e) => updateItem(activeKey, { title: e.target.value })}
                className="mt-2 w-full rounded-xl border border-border bg-black/20 px-3 py-2 text-sm outline-none"
              />
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <div className="text-xs text-text-muted">TEASER</div>
                <input
                  value={activeItem.teaser ?? ""}
                  onChange={(e) => updateItem(activeKey, { teaser: e.target.value || null })}
                  className="mt-2 w-full rounded-xl border border-border bg-black/20 px-3 py-2 text-sm outline-none"
                />
              </div>

              <label className="mt-6 flex items-center gap-2 text-sm text-text-secondary">
                <input
                  type="checkbox"
                  checked={activeItem.mask}
                  onChange={(e) => updateItem(activeKey, { mask: e.target.checked })}
                />
                access 라우트에서 마스킹
              </label>
            </div>

            <div className="mt-4">
              <div className="text-xs text-text-muted">BODY</div>
              <textarea
                value={activeContent}
                onChange={(e) => updateContent(activeKey, e.target.value)}
                className="mt-2 min-h-[260px] w-full rounded-xl border border-border bg-black/20 px-3 py-2 text-sm outline-none"
                placeholder="이 Fragment의 본문만 입력해라."
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}


이 컴포넌트를 기존 Admin 폼에 붙여서, 저장 직전에:

toc = tocItems

body_md = compiledBodyMd

로 페이로드를 만들면 끝.