
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import GridBackground from "@/components/GridBackground";
import GridSignalEffect from "@/components/GridSignalEffect";
import SystemBar from "@/components/SystemBar";
import ReactMarkdown from "react-markdown";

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
        .single();

    if (error || !log) {
        notFound();
    }

    // Parse TOC if it's a string, or use as is
    const tocItems: string[] = Array.isArray(log.toc)
        ? log.toc
        : typeof log.toc === 'string'
            ? JSON.parse(log.toc)
            : [];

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

            {/* TOC Preview */}
            {tocItems.length > 0 && (
                <section className="py-24 px-6 border-b border-grid-line">
                    <div className="max-w-3xl mx-auto space-y-12">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold text-white">FRAGMENT_LIST</h2>
                            <span className="text-xs font-mono text-accent border border-accent/30 px-2 py-1 rounded">ENCRYPTED</span>
                        </div>

                        <div className="space-y-px bg-grid-line border border-grid-line">
                            {tocItems.map((item, index) => (
                                <div key={index} className="p-6 bg-background flex items-center gap-6 opacity-70">
                                    <span className="font-mono text-sm text-accent">FRAG_{String(index).padStart(2, '0')}</span>
                                    <span className="text-lg blur-[2px] hover:blur-none transition-all duration-300 select-none">
                                        {item}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Body Preview */}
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

            {/* Access Fee */}
            <section className="py-32 px-6 flex flex-col items-center justify-center border-b border-grid-line bg-sub-layer/20">
                <div className="relative border border-grid-line p-12 max-w-lg w-full text-center space-y-8 backdrop-blur-sm glass">
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-accent" />
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-accent" />

                    <div>
                        <h3 className="text-sm font-mono text-foreground/40 uppercase tracking-widest mb-2">Access Fee</h3>
                        <div className="text-6xl font-bold text-white tracking-tighter">
                            ₩{log.price_krw.toLocaleString()}
                        </div>
                    </div>

                    <p className="text-sm text-foreground/60 font-mono">
                        이 비용은 지식을 구매하는 대가가 아닙니다.
                        <br />
                        시스템의 통제를 벗어나는 비용입니다.
                    </p>

                    <Link href={`/payment/checkout?logId=${log.id}`} className="w-full group relative flex items-center justify-center gap-3 px-8 py-4 bg-accent/10 hover:bg-accent/20 border border-accent text-accent transition-all duration-300 hover:shadow-[0_0_20px_rgba(52,165,255,0.3)]">
                        <span className="font-mono uppercase tracking-widest text-sm font-bold">Purchase Access</span>
                        <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </Link>

                    <div className="text-[10px] font-mono text-foreground/20 pt-4 border-t border-grid-line/50">
                        NO_REFUNDS_AFTER_DECRYPTION
                    </div>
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
