// lib/admin/log-utils.ts

import type { TocItem, FragmentMap } from "./log-types";

export function slugify(input: string): string {
  if (!input) return "";

  // 1) 소문자
  let s = input.trim().toLowerCase();

  // 2) 한글/영문/숫자 외 문자 → 공백
  // 한글 유지는 가능하지만 URL 가독성 때문에 보통 영문화를 선호.
  // 여기서는 "한글 유지 가능" 전략으로 가되, 구분자만 정리.
  s = s
    .replace(/['"“”‘’]/g, "")
    .replace(/[^a-z0-9가-힣\s-]/g, " ")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  // 너무 길면 잘라냄
  if (s.length > 80) s = s.slice(0, 80).replace(/-$/g, "");

  return s;
}

export function parseTags(input: string): string[] {
  // "태그1, 태그2  ,태그3" → ["태그1","태그2","태그3"]
  return (input || "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 30);
}

export function tagsToString(tags: unknown): string {
  return Array.isArray(tags) ? tags.join(", ") : "";
}

export function parseToc(input: string): string[] {
  // 줄바꿈 기반: 빈 줄 제거
  return (input || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 60);
}

export function tocToString(toc: unknown): string {
  return Array.isArray(toc) ? toc.join("\n") : "";
}

// ============================================================
// Fragment-based editing utilities
// ============================================================

/**
 * Compiles body_md from TOC and fragment content map
 * This is the single source of truth for generating markdown content
 */
export function compileBodyMd(toc: TocItem[], fragments: FragmentMap): string {
  return toc
    .map((item) => {
      const content = (fragments[item.key] ?? "").trim();
      return `# ${item.title}\n\n${content || "(내용 없음)"}\n`;
    })
    .join("\n");
}

/**
 * Normalizes TOC to new TocItem[] format
 * Handles migration from old string[] format
 */
export function normalizeToc(toc: any): TocItem[] {
  // Handle old string[] format - migrate to object format
  if (Array.isArray(toc) && toc.length > 0 && typeof toc[0] === "string") {
    return toc.map((title: string, i: number) => ({
      key: `f${String(i).padStart(2, "0")}`,
      title,
      teaser: null,
      mask: false,
    }));
  }

  // Handle new object[] format - validate and normalize
  if (Array.isArray(toc) && toc.length > 0 && typeof toc[0] === "object") {
    return toc
      .map((x: any, i: number) => ({
        key: x.key ?? `f${String(i).padStart(2, "0")}`,
        title: String(x.title ?? "").trim(),
        teaser: x.teaser ?? null,
        mask: Boolean(x.mask),
      }))
      .filter((x) => x.title);
  }

  return [];
}

/**
 * Extracts fragment content from existing body_md based on TOC structure
 * Used for migrating old data to fragment-based editing
 */
export function parseBodyMdToFragments(toc: TocItem[], bodyMd: string): FragmentMap {
  const fragments: FragmentMap = {};
  if (!bodyMd) {
    // Initialize empty fragments for each TOC item
    toc.forEach((item) => {
      fragments[item.key] = "";
    });
    return fragments;
  }

  toc.forEach((item, i) => {
    // Changed from ## to # to match actual body_md format (H1 instead of H2)
    const currentHeading = `# ${item.title}`;
    const nextHeading = i < toc.length - 1 ? `# ${toc[i + 1].title}` : null;

    const startIdx = bodyMd.indexOf(currentHeading);
    if (startIdx === -1) {
      fragments[item.key] = "";
      return;
    }

    const contentStart = startIdx + currentHeading.length;
    const endIdx = nextHeading ? bodyMd.indexOf(nextHeading, contentStart) : bodyMd.length;

    fragments[item.key] = bodyMd.substring(contentStart, endIdx).trim();
  });

  return fragments;
}

// ============================================================
// JSON Import/Export utilities
// ============================================================

export type LogFormData = {
  title: string;
  subtitle: string;
  slug: string;
  status: "draft" | "published" | "archived";
  excerpt: string;
  tags: string[];
  tocItems: TocItem[];
  fragments: FragmentMap;
  bodyMd: string; // User-written markdown preview content
  priceKrw: number;
  accessUrl: string;
  coverImageUrl: string;
};

/**
 * Export log form data to JSON format
 */
export function exportLogToJson(formData: LogFormData): string {
  const data = {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    data: {
      title: formData.title.trim(),
      subtitle: formData.subtitle?.trim() || "",
      slug: formData.slug.trim(),
      status: formData.status,
      excerpt: formData.excerpt?.trim() || "",
      tags: formData.tags || [],
      tocItems: formData.tocItems || [],
      fragments: formData.fragments || {},
      bodyMd: formData.bodyMd?.trim() || "",
      priceKrw: formData.priceKrw,
      accessUrl: formData.accessUrl?.trim() || "",
      coverImageUrl: formData.coverImageUrl?.trim() || "",
    },
  };

  return JSON.stringify(data, null, 2);
}

/**
 * Validate imported JSON structure
 */
export function validateLogJson(jsonData: any): { valid: boolean; error?: string } {
  if (!jsonData || typeof jsonData !== "object") {
    return { valid: false, error: "Invalid JSON format" };
  }

  const data = jsonData.data || jsonData; // Support both wrapped and unwrapped format

  // Check required fields
  if (!data.title || typeof data.title !== "string") {
    return { valid: false, error: "Missing or invalid 'title' field" };
  }

  if (!data.slug || typeof data.slug !== "string") {
    return { valid: false, error: "Missing or invalid 'slug' field" };
  }

  if (data.status && !["draft", "published", "archived"].includes(data.status)) {
    return { valid: false, error: "Invalid 'status' value" };
  }

  // Validate tocItems if present
  if (data.tocItems) {
    if (!Array.isArray(data.tocItems)) {
      return { valid: false, error: "'tocItems' must be an array" };
    }

    for (const item of data.tocItems) {
      if (!item.key || !item.title) {
        return { valid: false, error: "Each TOC item must have 'key' and 'title'" };
      }
    }
  }

  // Validate fragments if present
  if (data.fragments && typeof data.fragments !== "object") {
    return { valid: false, error: "'fragments' must be an object" };
  }

  return { valid: true };
}

/**
 * Import JSON data to log form data
 */
export function importLogFromJson(jsonString: string): LogFormData {
  const parsed = JSON.parse(jsonString);
  const data = parsed.data || parsed; // Support both wrapped and unwrapped format

  // Normalize and provide defaults
  return {
    title: String(data.title || "").trim(),
    subtitle: String(data.subtitle || "").trim(),
    slug: String(data.slug || "").trim(),
    status: data.status || "draft",
    excerpt: String(data.excerpt || "").trim(),
    tags: Array.isArray(data.tags) ? data.tags : [],
    tocItems: normalizeToc(data.tocItems || data.toc || []),
    fragments: data.fragments || {},
    bodyMd: String(data.bodyMd || data.body_md || "").trim(),
    priceKrw: Number.isFinite(data.priceKrw) ? data.priceKrw : 9900,
    accessUrl: String(data.accessUrl || data.access_url || "").trim(),
    coverImageUrl: String(data.coverImageUrl || data.cover_image_url || "").trim(),
  };
}
