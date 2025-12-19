
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import GridBackground from "@/components/GridBackground";
import GridSignalEffect from "@/components/GridSignalEffect";
import SystemBar from "@/components/SystemBar";
import ReactMarkdown from "react-markdown";
import { normalizeToc } from "@/lib/admin/log-utils";
import type { TocItem } from "@/lib/admin/log-types";
import { TOCPreview } from "@/components/TOCPreview";

export const revalidate = 60; // 1 minute

interface LogDetailProps {
    params: Promise<{ slug: string }>;
}

export default async function LogDetailPage({ params }: LogDetailProps) {
    const { slug } = await params;
    const supabase = await createClient();

    const { data: log, error } = await supabase
        .from("logs")
        .select("*")
        .eq("slug", slug)
        .eq("status", "published")
        .is("deleted_at", null) // Block access to deleted logs
        .single();

    if (error || !log) {
        notFound();
    }

    // Normalize TOC to handle both old (string[]) and new (TocItem[]) formats
    const tocItems: TocItem[] = normalizeToc(log.toc ?? []);

    return (
        <main className="min-h-screen bg-background relative overflow-hidden text-foreground">
            <GridBackground />
            <GridSignalEffect />
            <SystemBar />

            {/* Hero Section */}
            <section className="relative min-h-[50vh] flex flex-col items-center justify-center text-center px-4 py-20 border-b border-grid-line">
                {/* Cover Image Background */}
                {log.cover_image_url && (
                    <div
                        className="absolute inset-0 bg-cover bg-center opacity-20 blur-sm"
                        style={{ backgroundImage: `url(${log.cover_image_url})` }}
                    />
                )}
                <div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />
                <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-accent/5 rounded-full blur-3xl -z-10" />

                <div className="space-y-6 max-w-4xl mx-auto">
                    <div className="inline-block border border-accent/20 px-3 py-1 rounded-full bg-accent/5 backdrop-blur-sm">
                        <span className="text-xs font-mono text-accent">SECURE_LOG_ENTRY // {log.slug.toUpperCase()}</span>
                    </div>

                    <h1 className="text-4xl md:text-6xl font-bold tracking-tighter leading-tight text-white whitespace-pre-line">
                        {log.title}
                    </h1>

                    {log.subtitle && (
                        <p className="text-xl md:text-2xl text-foreground/60 font-mono whitespace-pre-line">
                            {log.subtitle}
                        </p>
                    )}
                </div>
            </section>

            {/* Tags Section */}
            {log.tags && log.tags.length > 0 && (
                <section className="py-8 px-6 border-b border-grid-line bg-sub-layer/20">
                    <div className="max-w-3xl mx-auto">
                        <div className="flex flex-wrap gap-3 justify-center">
                            {log.tags.map((tag: string, idx: number) => (
                                <span
                                    key={idx}
                                    className="text-sm font-mono text-accent/80 bg-accent/10 border border-accent/30 px-3 py-1.5 rounded-full"
                                >
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Context / PR Text */}
            <section className="py-24 px-6 border-b border-grid-line bg-sub-layer/30">
                <div className="max-w-3xl mx-auto text-center space-y-8">
                    <h3 className="text-xs font-mono text-accent/50 uppercase tracking-widest">
                        System Message
                    </h3>
                    <p className="text-foreground/80 leading-relaxed font-mono whitespace-pre-line text-lg">
                        이 기록은 공개된 시스템의 표면 아래에 존재합니다.
                        <br />
                        당신이 보게 될 내용은 정제되지 않은 구조적 진실입니다.
                    </p>
                </div>
            </section>

            {/* Fragments List (TOC Accordion) */}
            {tocItems && tocItems.length > 0 && (
                <TOCPreview tocItems={tocItems} />
            )}

            {/* Body Preview - Only show if body_md exists and is different from fragments */}
            {log.body_md && (
                <section className="py-24 px-6 border-b border-grid-line bg-sub-layer/10">
                    <div className="max-w-3xl mx-auto space-y-12">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold text-white">CONTENT_PREVIEW</h2>
                            <span className="text-xs font-mono text-accent border border-accent/30 px-2 py-1 rounded">PARTIAL_DECRYPTION</span>
                        </div>
                        <div className="prose prose-invert prose-blue max-w-none prose-p:font-mono prose-headings:font-bold prose-a:text-accent">
                            <ReactMarkdown>{log.body_md}</ReactMarkdown>
                        </div>
                        <div className="relative p-8 text-center border border-dashed border-grid-line bg-background/50 backdrop-blur-sm rounded-lg overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10" />
                            <p className="relative z-20 text-foreground/40 font-mono">
                                [ SYSTEM NOTICE: FULL CONTENT_ENCRYPTED ]
                                <br />
                                PLEASE_PURCHASE_ACCESS_KEY
                            </p>
                        </div>
                    </div>
                </section>
            )}

            {/* Free Archive Access */}
            <section className="py-32 px-6 flex flex-col items-center justify-center border-b border-grid-line bg-sub-layer/20">
                <div className="relative border border-grid-line p-12 max-w-lg w-full text-center space-y-8 backdrop-blur-sm glass">
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-accent" />
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-accent" />

                    <div>
                        <h3 className="text-sm font-mono text-foreground/40 uppercase tracking-widest mb-2">Free Access</h3>
                        <div className="text-6xl font-bold text-white tracking-tighter">
                            무료
                        </div>
                    </div>

                    <p className="text-sm text-foreground/60 font-mono">
                        모든 로그는 자유롭게 열람할 수 있습니다.
                        <br />
                        로그인 후 개인 아카이브에 저장 가능합니다.
                    </p>

                    <Link href={`/archive/${slug}`} className="w-full group relative flex items-center justify-center gap-3 px-8 py-4 bg-accent/10 hover:bg-accent/20 border border-accent text-accent transition-all duration-300 hover:shadow-[0_0_20px_rgba(52,165,255,0.3)]">
                        <span className="font-mono uppercase tracking-widest text-sm font-bold">아카이브에 저장</span>
                        <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </Link>

                    <div className="text-[10px] font-mono text-foreground/20 pt-4 border-t border-grid-line/50">
                        LOGIN_REQUIRED_FOR_ARCHIVE
                    </div>
                </div>
            </section>

            {/* Donation Notice */}
            <section className="py-16 px-6 border-b border-grid-line bg-sub-layer/10">
                <div className="max-w-2xl mx-auto text-center space-y-6">
                    <div className="inline-block px-4 py-2 border border-grid-line bg-background/50">
                        <span className="text-xs font-mono text-foreground/40 uppercase tracking-widest">
                            COMMUNITY_SUPPORTED
                        </span>
                    </div>
                    <h3 className="text-lg font-bold text-white">이 기록은 후원으로 운영됩니다</h3>
                    <p className="text-sm text-foreground/60 font-mono leading-relaxed">
                        모든 로그는 무료로 공개됩니다.
                        <br />
                        후원은 선택이며, 이 구조를 유지하기 위한 방법입니다.
                    </p>
                    <Link
                        href="/support"
                        className="inline-block px-6 py-3 border border-grid-line hover:border-accent/30 bg-background/50 hover:bg-accent/5 text-foreground/80 hover:text-accent font-mono text-sm transition-all duration-300"
                    >
                        후원 안내 보기 →
                    </Link>
                </div>
            </section>

            {/* FAQ Section */}
            <section className="py-24 px-6 border-b border-grid-line">
                <div className="max-w-3xl mx-auto space-y-12">
                    <h2 className="text-xl font-bold text-white text-center tracking-widest">F.A.Q</h2>
                    <div className="grid gap-6">
                        <div className="p-6 border border-grid-line bg-sub-layer/20">
                            <h3 className="font-bold text-white mb-2">Q. 구매하면 내용을 평생 볼 수 있나요?</h3>
                            <p className="text-sm text-foreground/60 font-mono">A. 한 번의 접근으로 영구적인 키를 획득합니다. 시스템이 유지되는 한 유효합니다.</p>
                        </div>
                        <div className="p-6 border border-grid-line bg-sub-layer/20">
                            <h3 className="font-bold text-white mb-2">Q. 환불이 가능한가요?</h3>
                            <p className="text-sm text-foreground/60 font-mono">A. 정보의 특성상 복호화(열람) 이후에는 환불이 불가능합니다. 신중히 접근하세요.</p>
                        </div>
                        <div className="p-6 border border-grid-line bg-sub-layer/20">
                            <h3 className="font-bold text-white mb-2">Q. 결제 내역은 남나요?</h3>
                            <p className="text-sm text-foreground/60 font-mono">A. 외부 결제 시스템(PG)에는 기록되나, 이 플랫폼 내에서의 활동은 익명으로 처리됩니다.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 bg-sub-layer border-t border-grid-line text-center">
                <div className="space-y-4">
                    <div className="text-xs font-mono text-foreground/40 tracking-[0.2em]">
                        PUBLIC UI / PRIVATE BACKEND
                    </div>
                    <Link href="/logs" className="text-xs font-mono text-accent hover:underline">
                        ← RETURN_TO_CATALOG
                    </Link>
                </div>
            </footer>
        </main>
    );
}
