
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import GridBackground from "@/components/GridBackground";
import GridSignalEffect from "@/components/GridSignalEffect";
import SystemBar from "@/components/SystemBar";
import InquiryButton from "@/components/InquiryButton";

export const revalidate = 60; // 1 minute revalidation

export default async function LogsPage() {
    const supabase = await createClient();
    const { data: logs, error } = await supabase
        .from("logs")
        .select("*")
        .eq("status", "published")
        .is("deleted_at", null) // Only show non-deleted logs
        .order("published_at", { ascending: false });

    if (error) {
        console.error('Supabase Error:', JSON.stringify(error, null, 2));
        return (
            <div className="p-20 text-center font-mono text-red-500 space-y-4">
                <p>SYSTEM ERROR: CONNECTION_REFUSED</p>
                <p className="text-xs text-foreground/40">{error.message || 'Unknown Error'}</p>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-background relative overflow-hidden">
            <GridBackground />
            <GridSignalEffect />
            <SystemBar />

            <div className="relative z-10 pt-12 md:pt-20 pb-12 md:pb-20 px-4 sm:px-6 max-w-7xl mx-auto">
                <header className="mb-12 md:mb-20 text-center space-y-3 md:space-y-4">
                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tighter text-white">
                        ACCESS CATALOG
                    </h1>
                    <p className="text-foreground/60 font-mono text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
                        공개 채널에서 삭제된 구조적 결함들의 아카이브.
                        <br />
                        접근 권한이 없는 문서는 미리보기만 제공됩니다.
                    </p>
                </header>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">{logs?.map((log) => (
                    <Link
                        key={log.id}
                        href={`/logs/${log.slug}`}
                        className="group relative block bg-sub-layer/30 border border-grid-line hover:border-accent/50 transition-all duration-300 h-full overflow-hidden rounded-lg touch-manipulation"
                    >
                        {/* Card Hover Effect */}
                        <div className="absolute inset-0 bg-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                        <div className="p-6 md:p-8 space-y-4 md:space-y-6 relative z-10 h-full flex flex-col">
                            <div className="space-y-2 flex-grow">
                                <div className="text-xs font-mono text-accent/50 border border-accent/20 inline-block px-2 py-0.5 rounded">
                                    DOC_ID: {log.slug.slice(0, 8).toUpperCase()}
                                </div>
                                <h2 className="text-lg md:text-xl font-bold text-white group-hover:text-accent transition-colors line-clamp-2">
                                    {log.title}
                                </h2>
                                {log.subtitle && (
                                    <p className="text-xs sm:text-sm text-foreground/60 font-mono line-clamp-2">
                                        {log.subtitle}
                                    </p>
                                )}
                                {log.excerpt && (
                                    <p className="text-xs sm:text-sm text-foreground/40 line-clamp-3 pt-2">
                                        {log.excerpt}
                                    </p>
                                )}

                                {/* Tags */}
                                {log.tags && log.tags.length > 0 && (
                                    <div className="flex flex-wrap gap-2 pt-3">
                                        {log.tags.slice(0, 3).map((tag: string, idx: number) => (
                                            <span
                                                key={idx}
                                                className="text-xs font-mono text-accent/70 bg-accent/10 border border-accent/20 px-2 py-0.5 rounded"
                                            >
                                                #{tag}
                                            </span>
                                        ))}
                                        {log.tags.length > 3 && (
                                            <span className="text-xs font-mono text-foreground/40">
                                                +{log.tags.length - 3}
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="pt-6 border-t border-grid-line/50 flex items-center justify-between">
                                <div className="flex flex-col gap-1">
                                    <span className="font-mono text-[10px] text-foreground/30 uppercase tracking-wider">
                                        Access Fee
                                    </span>
                                    {log.price_krw === 0 ? (
                                        <span className="font-mono text-lg font-bold text-blue-400">
                                            FREE
                                        </span>
                                    ) : (
                                        <span className="font-mono text-lg text-accent font-bold">
                                            ₩{log.price_krw.toLocaleString()}
                                        </span>
                                    )}
                                </div>
                                <span className="font-mono text-sm text-accent/70 group-hover:translate-x-1 transition-transform">
                                    VIEW →
                                </span>
                            </div>
                        </div>
                    </Link>
                ))}

                    {(!logs || logs.length === 0) && (
                        <div className="col-span-full py-20 text-center border border-dashed border-grid-line rounded-lg">
                            <p className="text-foreground/40 font-mono">NO_RECORDS_FOUND</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Inquiry Button */}
            <InquiryButton />
        </main>
    );
}
