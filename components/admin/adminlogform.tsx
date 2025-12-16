"use client";

import { useMemo, useState } from "react";
import { parseTags, slugify, tagsToString, normalizeToc, parseBodyMdToFragments, exportLogToJson, importLogFromJson, validateLogJson } from "@/lib/admin/log-utils";
import type { TocItem, FragmentMap } from "@/lib/admin/log-types";
import { LogFragmentsEditor } from "./LogFragmentsEditor";

type LogStatus = "draft" | "published" | "archived";

export type AdminLog = {
  id?: string;
  title: string;
  subtitle?: string | null;
  slug: string;
  status: LogStatus;
  excerpt?: string | null;
  toc?: string[] | TocItem[] | null; // Support both old and new format
  body_md?: string | null;
  fragments?: FragmentMap | null; // Fragment bodies
  tags?: string[] | null;
  price_krw?: number | null;
  access_url?: string | null;
  cover_image_url?: string | null;
  published_at?: string | null;
};

type Props = {
  mode: "create" | "edit";
  initial?: Partial<AdminLog>;
  onSaved?: (log: AdminLog) => void;
};

async function apiCreate(payload: any) {
  const res = await fetch("/api/admin/logs", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error || "Create failed");
  return json.log as AdminLog;
}

async function apiUpdate(payload: any) {
  const res = await fetch("/api/admin/logs", {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error || "Update failed");
  return json.log as AdminLog;
}

export default function AdminLogForm({ mode, initial, onSaved }: Props) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [subtitle, setSubtitle] = useState(initial?.subtitle ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [status, setStatus] = useState<LogStatus>((initial?.status as LogStatus) ?? "draft");

  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "");
  const [tagsInput, setTagsInput] = useState(tagsToString(initial?.tags));

  // Fragment-based editing state
  const normalizedToc = useMemo(() => normalizeToc(initial?.toc ?? []), [initial?.toc]);
  const initialFragments = useMemo(
    () => initial?.fragments || {},
    [initial?.fragments]
  );
  const [tocItems, setTocItems] = useState<TocItem[]>(normalizedToc);
  const [fragments, setFragments] = useState<FragmentMap>(initialFragments);
  const [bodyMd, setBodyMd] = useState(initial?.body_md ?? "");

  const [priceKrw, setPriceKrw] = useState<number>(Number(initial?.price_krw ?? 9900));
  const [accessUrl, setAccessUrl] = useState(initial?.access_url ?? "");
  const [coverImageUrl, setCoverImageUrl] = useState(initial?.cover_image_url ?? "");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  // File input ref for JSON import
  const fileInputRef = useState<HTMLInputElement | null>(null)[0];

  const canSave = useMemo(() => {
    if (!title.trim()) return false;
    if (!slug.trim()) return false;
    if (!["draft", "published", "archived"].includes(status)) return false;
    return true;
  }, [title, slug, status]);

  function autoSlugFromTitle(nextTitle: string) {
    // 사용자가 slug를 비워둔 상태이거나, 아직 초기 자동값인 상태면 자동 업데이트
    if (!slug || slug === slugify(title)) {
      setSlug(slugify(nextTitle));
    }
  }

  function handleFragmentsChange(newToc: TocItem[], newFragments: FragmentMap) {
    setTocItems(newToc);
    setFragments(newFragments);
    // Do NOT update bodyMd - it's independent preview content
  }

  function handleExportJson() {
    if (typeof window === 'undefined') return

    try {
      const formData = {
        title,
        subtitle: subtitle || "",
        slug,
        status,
        excerpt: excerpt || "",
        tags: parseTags(tagsInput),
        tocItems,
        fragments,
        bodyMd,
        priceKrw,
        accessUrl: accessUrl || "",
        coverImageUrl: coverImageUrl || "",
      };

      const jsonString = exportLogToJson(formData);
      const blob = new Blob([jsonString], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `log-${slug || "untitled"}-${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setOk("JSON 파일이 다운로드되었습니다.");
    } catch (e: any) {
      setError(`Export 실패: ${e?.message || "Unknown error"}`);
    }
  }

  function handleImportJson(event: React.ChangeEvent<HTMLInputElement>) {
    if (typeof window === 'undefined') return

    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const jsonString = e.target?.result as string;
        const parsed = JSON.parse(jsonString);

        // Validate JSON structure
        const validation = validateLogJson(parsed);
        if (!validation.valid) {
          setError(`유효하지 않은 JSON: ${validation.error}`);
          return;
        }

        // Import data
        const imported = importLogFromJson(jsonString);

        // Update all form states
        setTitle(imported.title);
        setSubtitle(imported.subtitle);
        setSlug(imported.slug);
        setStatus(imported.status);
        setExcerpt(imported.excerpt);
        setTagsInput(tagsToString(imported.tags));
        setTocItems(imported.tocItems);
        setFragments(imported.fragments);
        setBodyMd(imported.bodyMd); // Import bodyMd directly - it's preview content
        setPriceKrw(imported.priceKrw);
        setAccessUrl(imported.accessUrl);
        setCoverImageUrl(imported.coverImageUrl);

        setOk("JSON 데이터를 성공적으로 불러왔습니다.");
        setError(null);
      } catch (e: any) {
        setError(`Import 실패: ${e?.message || "Invalid JSON file"}`);
      }
    };
    reader.readAsText(file);

    // Reset file input
    event.target.value = "";
  }

  async function handleSave(nextStatus?: LogStatus) {
    setSaving(true);
    setError(null);
    setOk(null);

    try {
      const finalStatus = nextStatus ?? status;
      const payload: any = {
        title: title.trim(),
        subtitle: subtitle?.trim() || null,
        slug: slug.trim(),
        status: finalStatus,
        excerpt: excerpt?.trim() || null,
        toc: tocItems, // Save as TocItem[] (new format)
        body_md: bodyMd?.trim() || null, // Independent preview content, not compiled from fragments
        tags: parseTags(tagsInput),
        price_krw: Number.isFinite(priceKrw) ? priceKrw : 9900,
        access_url: accessUrl?.trim() || null,
        cover_image_url: coverImageUrl?.trim() || null,
      };

      // Publish 시 published_at 자동 세팅을 API/DB에서 처리하도록 해도 되고,
      // 여기서도 보조로 넣을 수 있음(중복 상관 없음).
      if (finalStatus === "published") {
        payload.published_at = initial?.published_at ?? new Date().toISOString();
      } else {
        // draft/archived로 내릴 때 published_at 유지 여부는 정책 선택.
        // 여기선 유지(과거 발행 기록)로 둠. 지우고 싶으면 null로 설정.
      }

      let saved: AdminLog;

      if (mode === "create") {
        saved = await apiCreate(payload);
      } else {
        if (!initial?.id) throw new Error("Missing log id");
        saved = await apiUpdate({ id: initial.id, ...payload });
      }

      setStatus(saved.status);
      setOk("저장 완료");
      onSaved?.(saved);
    } catch (e: any) {
      setError(e?.message ?? "Unknown error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-3xl border border-border bg-white/5 p-6">
      <div className="flex items-start justify-between gap-6">
        <div>
          <div className="text-xs tracking-widest text-text-muted">
            {mode === "create" ? "NEW LOG" : "EDIT LOG"}
          </div>
          <h1 className="mt-2 text-2xl font-semibold">
            {mode === "create" ? "새 비공개 로그" : "비공개 로그 편집"}
          </h1>
        </div>

        <div className="text-right">
          <div className="text-xs text-text-muted">STATUS</div>
          <div className="mt-1 inline-flex items-center gap-2 rounded-full border border-border bg-black/20 px-4 py-2 text-sm">
            <span className="h-2 w-2 rounded-full bg-neon-blue" />
            {status.toUpperCase()}
          </div>
        </div>
      </div>

      {/* JSON Import/Export Section */}
      <div className="mt-6 rounded-2xl border border-border bg-black/20 p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="text-sm text-text-primary">JSON Import/Export</div>
          <div className="text-xs text-text-muted">폼 데이터 백업 및 불러오기</div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="rounded-xl border border-border bg-white/5 px-4 py-2 text-sm text-text-primary hover:bg-white/10"
          >
            📥 Export JSON
          </button>
          <button
            type="button"
            onClick={() => document.getElementById("json-file-input")?.click()}
            className="rounded-xl border border-border bg-white/5 px-4 py-2 text-sm text-text-primary hover:bg-white/10"
          >
            📤 Import JSON
          </button>
          <input
            id="json-file-input"
            type="file"
            accept=".json,application/json"
            onChange={handleImportJson}
            className="hidden"
          />
        </div>
      </div>

      {/* alerts */}
      {(error || ok) && (
        <div className="mt-6">
          {error && (
            <div className="rounded-2xl border border-status-danger/40 bg-status-danger/10 p-4 text-sm text-text-primary">
              {error}
            </div>
          )}
          {ok && (
            <div className="rounded-2xl border border-status-ok/40 bg-status-ok/10 p-4 text-sm text-text-primary">
              {ok}
            </div>
          )}
        </div>
      )}

      {/* form grid */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Field label="제목 (title)" required>
          <input
            className="w-full rounded-2xl border border-border bg-black/20 px-4 py-3 text-sm outline-none focus:border-border-strong"
            value={title}
            onChange={(e) => {
              const v = e.target.value;
              setTitle(v);
              autoSlugFromTitle(v);
            }}
            placeholder="예: 삭제된 로그 01 — Hidden Protocol"
          />
        </Field>

        <Field label="Slug" required hint="URL 경로 (/logs/[slug])로 사용">
          <input
            className="w-full rounded-2xl border border-border bg-black/20 px-4 py-3 text-sm outline-none focus:border-border-strong"
            value={slug}
            onChange={(e) => setSlug(slugify(e.target.value))}
            placeholder="예: deleted-log-01"
          />
          <div className="mt-2 text-xs text-text-muted">
            Preview: <span className="text-neon-blue">/logs/{slug || "..."}</span>
          </div>
        </Field>

        <Field label="부제 (subtitle)">
          <input
            className="w-full rounded-2xl border border-border bg-black/20 px-4 py-3 text-sm outline-none focus:border-border-strong"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="예: 공개 채널에서 누락된 구조 기록"
          />
        </Field>

        <Field label="상태 (status)" hint="draft는 공개 목록에 노출되지 않음">
          <select
            className="w-full rounded-2xl border border-border bg-black/20 px-4 py-3 text-sm outline-none focus:border-border-strong"
            value={status}
            onChange={(e) => setStatus(e.target.value as LogStatus)}
          >
            <option value="draft">draft</option>
            <option value="published">published</option>
            <option value="archived">archived</option>
          </select>
        </Field>

        <Field label="요약 (excerpt)" span2 hint="목록/상세 상단에 노출되는 프리뷰 문장">
          <textarea
            className="min-h-[96px] w-full rounded-2xl border border-border bg-black/20 px-4 py-3 text-sm outline-none focus:border-border-strong"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="예: 이해하기 쉬운 설명이 늘어날수록, 구조는 더 깊게 숨겨진다."
          />
        </Field>

        <Field label="태그 (tags)" hint="콤마(,)로 구분" span2>
          <input
            className="w-full rounded-2xl border border-border bg-black/20 px-4 py-3 text-sm outline-none focus:border-border-strong"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="예: 15분도시, 디지털ID, 통제, 프레임"
          />
          <div className="mt-2 text-xs text-text-muted">
            저장 시: {JSON.stringify(parseTags(tagsInput))}
          </div>
        </Field>

        {/* Body Markdown Preview */}
        <Field label="미리보기 콘텐츠 (body_md)" span2 hint="공개 페이지 CONTENT_PREVIEW 섹션에 표시됨">
          <textarea
            className="min-h-[200px] w-full rounded-2xl border border-border bg-black/20 px-4 py-3 text-sm font-mono leading-relaxed outline-none focus:border-border-strong"
            value={bodyMd}
            onChange={(e) => setBodyMd(e.target.value)}
            placeholder="# Opening Record&#10;&#10;이 글은 설명을 위해 쓰이지 않았다.&#10;정반합을 이해시키기 위한 기록도 아니다.&#10;다만 반복되는 패턴이 관측되었다.&#10;&#10;## Fragmented Context&#10;&#10;정치에서 대립은 자주 등장한다..."
          />
        </Field>

        {/* Fragment-based editor - separate from body_md */}
        <div className="md:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-sm text-text-primary">
              Fragments <span className="text-neon-blue">*</span>
            </div>
            <div className="text-xs text-text-muted">
              TOC와 본문을 Fragment 단위로 관리 (body_md와 독립적)
            </div>
          </div>
          <LogFragmentsEditor
            initialToc={tocItems}
            initialFragments={fragments}
            onChange={handleFragmentsChange}
          />
        </div>

        <Field label="가격 (price_krw)" hint="Access Fee" >
          <input
            type="number"
            className="w-full rounded-2xl border border-border bg-black/20 px-4 py-3 text-sm outline-none focus:border-border-strong"
            value={priceKrw}
            onChange={(e) => setPriceKrw(Number(e.target.value))}
            min={0}
          />
        </Field>

        <Field label="접근 URL (access_url)" hint="실제 PDF/Notion 링크 — 공개에선 숨김">
          <input
            className="w-full rounded-2xl border border-border bg-black/20 px-4 py-3 text-sm outline-none focus:border-border-strong"
            value={accessUrl}
            onChange={(e) => setAccessUrl(e.target.value)}
            placeholder="https://..."
          />
        </Field>

        <Field label="커버 이미지 URL (cover_image_url)" span2>
          <input
            className="w-full rounded-2xl border border-border bg-black/20 px-4 py-3 text-sm outline-none focus:border-border-strong"
            value={coverImageUrl}
            onChange={(e) => setCoverImageUrl(e.target.value)}
            placeholder="https://... (선택)"
          />
        </Field>
      </div>

      {/* actions */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs tracking-widest text-text-muted">
          PUBLIC UI / PRIVATE BACKEND
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            disabled={!canSave || saving}
            onClick={() => handleSave()}
            className="rounded-2xl border border-border bg-white/5 px-6 py-3 text-sm text-text-primary hover:bg-white/10 disabled:opacity-50"
          >
            {saving ? "저장 중..." : "저장"}
          </button>

          <button
            disabled={!canSave || saving}
            onClick={() => handleSave("draft")}
            className="rounded-2xl border border-border bg-black/20 px-6 py-3 text-sm text-text-secondary hover:bg-white/10 disabled:opacity-50"
          >
            Draft로
          </button>

          <button
            disabled={!canSave || saving}
            onClick={() => handleSave("archived")}
            className="rounded-2xl border border-border bg-black/20 px-6 py-3 text-sm text-text-secondary hover:bg-white/10 disabled:opacity-50"
          >
            Archive
          </button>

          <button
            disabled={!canSave || saving}
            onClick={() => handleSave("published")}
            className="rounded-2xl bg-neon-blue px-6 py-3 text-sm font-medium text-bg-primary shadow-glow-soft hover:shadow-glow-strong disabled:opacity-60"
          >
            Publish
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  required,
  hint,
  children,
  span2,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
  span2?: boolean;
}) {
  return (
    <div className={span2 ? "md:col-span-2" : ""}>
      <div className="flex items-center justify-between">
        <div className="text-sm text-text-primary">
          {label} {required && <span className="text-neon-blue">*</span>}
        </div>
        {hint && <div className="text-xs text-text-muted">{hint}</div>}
      </div>
      <div className="mt-2">{children}</div>
    </div>
  );
}
