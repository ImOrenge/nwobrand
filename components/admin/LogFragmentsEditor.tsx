"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import type { TocItem, FragmentMap } from "@/lib/admin/log-types";

type LogFragmentsEditorProps = {
    initialToc: TocItem[];
    initialFragments: FragmentMap;
    onChange: (toc: TocItem[], fragments: FragmentMap) => void;
};

export function LogFragmentsEditor({
    initialToc,
    initialFragments,
    onChange,
}: LogFragmentsEditorProps) {
    const [toc, setToc] = useState<TocItem[]>(initialToc);
    const [fragments, setFragments] = useState<FragmentMap>(initialFragments);
    const [activeKey, setActiveKey] = useState<string>(initialToc?.[0]?.key ?? "");

    // Track if this is the initial mount
    const isInitialMount = useRef(true);
    // Track previous props to detect meaningful changes (e.g., JSON import)
    const prevPropsRef = useRef({ initialToc, initialFragments });

    // Sync internal state with props ONLY when they meaningfully change (e.g., from JSON import)
    // Use JSON comparison to avoid false positives from object reference changes
    useEffect(() => {
        // Skip on initial mount
        if (isInitialMount.current) {
            isInitialMount.current = false;
            prevPropsRef.current = { initialToc, initialFragments };
            console.log('LogFragmentsEditor: Initial mount, initialFragments:', initialFragments);
            return;
        }

        const prevTocJson = JSON.stringify(prevPropsRef.current.initialToc);
        const prevFragmentsJson = JSON.stringify(prevPropsRef.current.initialFragments);
        const currentTocJson = JSON.stringify(initialToc);
        const currentFragmentsJson = JSON.stringify(initialFragments);

        // Only update if the actual data has changed, not just the reference
        if (prevTocJson !== currentTocJson || prevFragmentsJson !== currentFragmentsJson) {
            console.log('LogFragmentsEditor: Syncing state with new props (external change detected)');
            console.log('  Previous fragments:', prevPropsRef.current.initialFragments);
            console.log('  New fragments:', initialFragments);
            setToc(initialToc);
            setFragments(initialFragments);
            // Update active key if current one doesn't exist in new toc
            if (initialToc.length > 0 && !initialToc.find(t => t.key === activeKey)) {
                setActiveKey(initialToc[0].key);
            }
            // Update ref
            prevPropsRef.current = { initialToc, initialFragments };
        }
    }, [initialToc, initialFragments, activeKey]); // Added activeKey back to dependencies

    const activeItem = useMemo(() => toc.find((t) => t.key === activeKey), [toc, activeKey]);
    const activeContent = useMemo(() => {
        const content = fragments[activeKey] ?? "";
        console.log('activeContent recalculated:', { activeKey, content, allFragments: fragments });
        return content;
    }, [fragments, activeKey]);

    function emit(nextToc: TocItem[], nextFragments: FragmentMap) {
        // Do NOT compile bodyMd from fragments - bodyMd is independent preview content
        onChange(nextToc, nextFragments);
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

    function deleteFragment(key: string) {
        const nextToc = toc.filter((it) => it.key !== key);
        const nextFragments = { ...fragments };
        delete nextFragments[key];
        setToc(nextToc);
        setFragments(nextFragments);
        // Select first item if deleted active
        if (activeKey === key && nextToc.length > 0) {
            setActiveKey(nextToc[0].key);
        }
        emit(nextToc, nextFragments);
    }

    function updateItem(key: string, patch: Partial<TocItem>) {
        const nextToc = toc.map((it) => (it.key === key ? { ...it, ...patch } : it));
        setToc(nextToc);
        emit(nextToc, fragments);
    }

    function updateContent(key: string, content: string) {
        const nextFragments = { ...fragments, [key]: content };
        setFragments(nextFragments);
        emit(toc, nextFragments);
    }

    function moveFragment(fromIndex: number, toIndex: number) {
        if (fromIndex === toIndex) return;
        const nextToc = [...toc];
        const [moved] = nextToc.splice(fromIndex, 1);
        nextToc.splice(toIndex, 0, moved);
        setToc(nextToc);
        emit(nextToc, fragments);
    }

    return (
        <div className="grid gap-4 md:grid-cols-2">
            {/* Left: TOC builder */}
            <div className="rounded-2xl border border-border bg-white/5 p-4">
                <div className="flex items-center justify-between">
                    <div className="text-sm text-text-primary">Fragments (toc)</div>
                    <button
                        type="button"
                        onClick={addFragment}
                        className="rounded-xl bg-neon-blue px-3 py-2 text-xs font-medium text-bg-primary hover:shadow-glow-soft"
                    >
                        + Add
                    </button>
                </div>

                <div className="mt-3 grid gap-2">
                    {toc.length === 0 ? (
                        <div className="rounded-xl border border-border bg-black/20 px-4 py-8 text-center text-sm text-text-muted">
                            Fragment를 추가해라.
                        </div>
                    ) : (
                        toc.map((it, idx) => (
                            <div
                                key={it.key}
                                className={`group rounded-xl border px-3 py-3 text-left text-sm transition-all ${it.key === activeKey
                                    ? "border-neon-blue bg-neon-blue/10"
                                    : "border-border bg-black/20 hover:bg-white/10"
                                    }`}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setActiveKey(it.key)}
                                        className="flex-1 text-left"
                                    >
                                        <div className="font-medium text-text-primary">{it.title}</div>
                                        {it.teaser && (
                                            <div className="mt-1 text-xs text-text-secondary">{it.teaser}</div>
                                        )}
                                    </button>
                                    <div className="flex items-center gap-2">
                                        <div className={`text-xs font-medium ${it.mask ? "text-status-danger" : "text-neon-blue"}`}>
                                            {it.mask ? "🔒" : "🔓"}
                                        </div>
                                        {/* Move buttons */}
                                        <div className="flex flex-col gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                                            <button
                                                type="button"
                                                onClick={() => moveFragment(idx, Math.max(0, idx - 1))}
                                                disabled={idx === 0}
                                                className="text-xs text-text-muted hover:text-neon-blue disabled:opacity-30"
                                                title="Move up"
                                            >
                                                ▲
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => moveFragment(idx, Math.min(toc.length - 1, idx + 1))}
                                                disabled={idx === toc.length - 1}
                                                className="text-xs text-text-muted hover:text-neon-blue disabled:opacity-30"
                                                title="Move down"
                                            >
                                                ▼
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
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
                                className="mt-2 w-full rounded-xl border border-border bg-white/90 px-4 py-3 text-base text-gray-900 placeholder:text-gray-400 outline-none focus:border-neon-blue focus:bg-white"
                                placeholder="Fragment 제목"
                            />
                        </div>

                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                            <div>
                                <div className="text-xs text-text-muted">TEASER</div>
                                <input
                                    value={activeItem.teaser ?? ""}
                                    onChange={(e) =>
                                        updateItem(activeKey, { teaser: e.target.value || null })
                                    }
                                    className="mt-2 w-full rounded-xl border border-border bg-white/90 px-4 py-3 text-base text-gray-900 placeholder:text-gray-400 outline-none focus:border-neon-blue focus:bg-white"
                                    placeholder="1문장 단서 (선택)"
                                />
                            </div>

                            <div>
                                <div className="text-xs text-text-muted">미리보기 가시성</div>
                                <button
                                    type="button"
                                    onClick={() => updateItem(activeKey, { mask: !activeItem.mask })}
                                    className={`mt-2 w-full rounded-xl border px-4 py-2 text-sm font-medium transition-all ${activeItem.mask
                                        ? "border-status-danger/40 bg-status-danger/10 text-status-danger hover:bg-status-danger/20"
                                        : "border-neon-blue/40 bg-neon-blue/10 text-neon-blue hover:bg-neon-blue/20"
                                        }`}
                                >
                                    {activeItem.mask ? "🔒 MASKED" : "🔓 VISIBLE"}
                                </button>
                            </div>
                        </div>

                        <div className="mt-4">
                            <div className="flex items-center justify-between">
                                <div className="text-xs text-text-muted">BODY</div>
                                <button
                                    type="button"
                                    onClick={() => deleteFragment(activeKey)}
                                    className="rounded-lg border border-status-danger/40 bg-status-danger/10 px-2 py-1 text-xs text-status-danger hover:bg-status-danger/20"
                                >
                                    삭제
                                </button>
                            </div>
                            <textarea
                                value={activeContent}
                                onChange={(e) => updateContent(activeKey, e.target.value)}
                                className="mt-2 min-h-[320px] w-full rounded-xl border border-border bg-white/90 px-4 py-3 text-base leading-relaxed text-gray-900 placeholder:text-gray-400 outline-none focus:border-neon-blue focus:bg-white font-mono"
                                placeholder="이 Fragment의 본문만 입력해라."
                            />
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
