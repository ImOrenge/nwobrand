'use client';

import type { TocItem, FragmentMap } from "@/lib/admin/log-types";
import ReactMarkdown from "react-markdown";

interface ArchiveFragmentViewProps {
    tocItems: TocItem[];
    fragmentContents: FragmentMap;
}

export function ArchiveFragmentView({ tocItems, fragmentContents }: ArchiveFragmentViewProps) {
    return (
        <section className="py-24 px-6 border-b border-grid-line bg-sub-layer/10">
            <div className="max-w-3xl mx-auto space-y-12">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-white">FRAGMENT_ARCHIVE</h2>
                    <span className="text-xs font-mono text-purple-400 border border-purple-500/30 px-2 py-1 rounded">
                        {tocItems.length} FRAGMENT{tocItems.length !== 1 ? 'S' : ''} DECRYPTED
                    </span>
                </div>

                {/* Fragment List */}
                <div className="space-y-6">
                    {tocItems.map((item, index) => {
                        const content = fragmentContents[item.key] || '';
                        const hasContent = !!content;

                        return (
                            <div
                                key={item.key || index}
                                className="group relative bg-background border border-grid-line hover:border-purple-500/50 transition-all duration-300 overflow-hidden"
                            >
                                {/* Accent line on left */}
                                <div className="w-1 h-full absolute left-0 top-0 bg-purple-500 opacity-100" />

                                <div className="w-full p-4 md:p-6">
                                    <div className="flex flex-col md:flex-row items-start gap-3 md:gap-6">
                                        {/* Fragment Number */}
                                        <span className="font-mono text-sm flex-shrink-0 text-purple-400 font-bold">
                                            FRAG_{String(index).padStart(2, '0')}
                                        </span>

                                        <div className="flex-1 space-y-4 w-full">
                                            {/* Title */}
                                            <div className="flex items-center gap-3">
                                                <span className="block text-lg text-white font-semibold">
                                                    {item.title}
                                                </span>
                                                {!hasContent && (
                                                    <span className="text-xs font-mono text-foreground/30 border border-grid-line px-2 py-0.5 rounded">
                                                        NO_CONTENT
                                                    </span>
                                                )}
                                            </div>

                                            {/* Fragment Body Content - always visible */}
                                            {hasContent && (
                                                <div className="pt-4 border-t border-purple-500/30">
                                                    <div className="prose prose-invert prose-purple max-w-none prose-p:font-mono prose-headings:font-bold prose-a:text-purple-400 prose-code:text-purple-300 prose-pre:bg-black/50 prose-pre:border prose-pre:border-purple-500/20">
                                                        <ReactMarkdown>{content}</ReactMarkdown>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Bottom glow effect */}
                                <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent" />
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
