'use client';

import { useState } from "react";
import type { TocItem } from "@/lib/admin/log-types";

export function TOCPreview({ tocItems }: { tocItems: TocItem[] }) {
    const [expandedItems, setExpandedItems] = useState<string[]>([]);

    const visibleItems = tocItems.filter(item => !item.mask);

    console.log('TOCPreview - All tocItems:', tocItems);
    console.log('TOCPreview - Visible items (not masked):', visibleItems);

    const toggleExpand = (key: string) => {
        setExpandedItems(prev =>
            prev.includes(key)
                ? prev.filter(item => item !== key)
                : [...prev, key]
        );
    };

    if (visibleItems.length === 0) {
        return (
            <section className="py-24 px-6 border-b border-grid-line bg-sub-layer/10">
                <div className="max-w-3xl mx-auto space-y-12">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-white">FRAGMENT_LIST</h2>
                        <span className="text-xs font-mono text-accent border border-accent/30 px-2 py-1 rounded">NO_FRAGMENTS</span>
                    </div>
                    <div className="text-center p-12 border border-dashed border-grid-line rounded-lg">
                        <p className="text-foreground/40 font-mono text-sm">
                            [ NO FRAGMENTS AVAILABLE ]
                        </p>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="py-24 px-6 border-b border-grid-line bg-sub-layer/10">
            <div className="max-w-3xl mx-auto space-y-12">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-white">FRAGMENT_LIST</h2>
                    <span className="text-xs font-mono text-accent border border-accent/30 px-2 py-1 rounded">
                        {visibleItems.length} FRAGMENT{visibleItems.length !== 1 ? 'S' : ''}
                    </span>
                </div>

                <div className="space-y-2">
                    {visibleItems.map((item, index) => {
                        const isExpanded = expandedItems.includes(item.key);
                        const hasTeaser = !!item.teaser;

                        return (
                            <div
                                key={item.key || index}
                                className="group relative bg-background border border-grid-line hover:border-accent/50 transition-all duration-300 overflow-hidden"
                            >
                                {/* Accent line on left */}
                                <div className={`w-1 h-full absolute left-0 top-0 bg-accent transition-all duration-300 ${isExpanded ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}`} />

                                <button
                                    onClick={() => hasTeaser && toggleExpand(item.key)}
                                    disabled={!hasTeaser}
                                    className={`w-full p-4 md:p-6 text-left ${hasTeaser ? 'cursor-pointer' : 'cursor-default'}`}
                                >
                                    <div className="flex flex-col md:flex-row items-start gap-3 md:gap-6">
                                        {/* Header row for mobile: Fragment number and expand icon */}
                                        <div className="flex items-center justify-between w-full md:w-auto md:flex-col md:items-start">
                                            {/* Fragment Number */}
                                            <span className="font-mono text-sm flex-shrink-0 text-accent font-bold">
                                                FRAG_{String(index).padStart(2, '0')}
                                            </span>

                                            {/* Expand/Collapse Icon - Mobile */}
                                            {hasTeaser && (
                                                <div className="flex items-center gap-2 md:hidden">
                                                    <span className="text-xs font-mono text-foreground/40 hidden sm:block">
                                                        {isExpanded ? 'COLLAPSE' : 'EXPAND'}
                                                    </span>
                                                    <span
                                                        className="text-accent font-mono text-sm flex-shrink-0 transition-transform duration-300"
                                                        style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
                                                    >
                                                        ▼
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex-1 space-y-3 w-full">
                                            {/* Title - No blur, always visible */}
                                            <div className="flex flex-wrap items-center gap-2 md:gap-3">
                                                <span className="block text-base md:text-lg text-white font-semibold group-hover:text-accent transition-colors">
                                                    {item.title}
                                                </span>
                                                {!hasTeaser && (
                                                    <span className="text-xs font-mono text-foreground/30 border border-grid-line px-2 py-0.5 rounded">
                                                        LOCKED
                                                    </span>
                                                )}
                                            </div>

                                            {/* Teaser content - shows when expanded */}
                                            {hasTeaser && isExpanded && (
                                                <div className="pt-3 border-t border-grid-line/50">
                                                    <p className="text-sm text-foreground/70 leading-relaxed whitespace-pre-line font-mono animate-in fade-in slide-in-from-top-2 duration-300">
                                                        {item.teaser}
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        {/* Expand/Collapse Icon - Desktop */}
                                        {hasTeaser && (
                                            <div className="hidden md:flex items-center gap-2">
                                                <span className="text-xs font-mono text-foreground/40 hidden lg:block">
                                                    {isExpanded ? 'COLLAPSE' : 'EXPAND'}
                                                </span>
                                                <span
                                                    className="text-accent font-mono text-sm flex-shrink-0 transition-transform duration-300"
                                                    style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
                                                >
                                                    ▼
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </button>

                                {/* Bottom glow effect when expanded */}
                                {isExpanded && (
                                    <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent" />
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Help text */}
                <div className="text-center pt-6 border-t border-grid-line/30">
                    <p className="text-xs font-mono text-foreground/30">
                        [ Click fragments with teasers to preview content ]
                    </p>
                </div>
            </div>
        </section>
    );
}
