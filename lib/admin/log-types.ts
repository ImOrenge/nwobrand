// lib/admin/log-types.ts

export type TocItem = {
    key: string;          // "f00", "f01", etc. - unique identifier
    title: string;        // "Fragment 00 — Title"
    teaser: string | null; // Optional preview text for /access/[slug]
    mask: boolean;        // Hide in /access/[slug]?
};

export type FragmentMap = Record<string, string>; // { "f00": "content..." }
