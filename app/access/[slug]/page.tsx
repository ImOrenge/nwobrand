import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import GridBackground from "@/components/GridBackground";
import GridSignalEffect from "@/components/GridSignalEffect";
import SystemBar from "@/components/SystemBar";

export const revalidate = 60; // 1 minute

interface AccessRequestProps {
    params: Promise<{ slug: string }>;
}

export default async function AccessRequestPage({ params }: AccessRequestProps) {
    const { slug } = await params;
    const supabase = await createClient();

    // Query published logs only - security enforced
    const { data: log, error } = await supabase
        .from("logs")
        .select("title, subtitle, slug, excerpt, price_krw, tags, published_at")
        .eq("slug", slug)
        .eq("status", "published")
        .single();

    if (error || !log) {
        notFound();
    }

    // Generate purchase URL with slug substitution
    const purchaseTemplate = process.env.NEXT_PUBLIC_PURCHASE_URL_TEMPLATE || "#";
    const purchaseUrl = purchaseTemplate.replace("{slug}", encodeURIComponent(slug));
    const supportContact = process.env.NEXT_PUBLIC_SUPPORT_CONTACT || "#";

    // Default price if not set
    const accessFee = log.price_krw || 9900;

    return (
        <main className="min-h-screen bg-background relative overflow-hidden text-foreground">
            <GridBackground />
            <GridSignalEffect />
            <SystemBar />

            {/* Hero Section */}
            <section className="relative min-h-[40vh] flex flex-col items-center justify-center text-center px-4 py-16 border-b border-grid-line">
                <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background" />
                <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-accent/5 rounded-full blur-3xl -z-10" />

                <div className="relative z-10 space-y-6 max-w-3xl mx-auto">
                    <div className="inline-block border border-accent/30 px-4 py-2 rounded bg-accent/5 backdrop-blur-sm">
                        <span className="text-xs font-mono text-accent tracking-widest uppercase">
                            ACCESS REQUEST / PENDING
                        </span>
                    </div>

                    <h1 className="text-4xl md:text-5xl font-bold tracking-tighter text-white">
                        접근요청
                    </h1>

                    <p className="text-foreground/70 font-mono text-sm md:text-base leading-relaxed max-w-2xl mx-auto">
                        이 비용은 지식을 구매하는 대가가 아니다.
                        <br />
                        공개 채널을 벗어나는 것에 대한 최소한의 마찰이다.
                        <br />
                        <br />
                        접근은 의무가 아니다. 불편함을 느꼈다면 이미 충분하다.
                    </p>

                    <Link
                        href={`/logs/${slug}`}
                        className="inline-block text-xs font-mono text-accent/60 hover:text-accent transition-colors"
                    >
                        ← 돌아가기
                    </Link>
                </div>
            </section>

            {/* Log Summary Card */}
            <section className="py-16 px-6 border-b border-grid-line bg-sub-layer/10">
                <div className="max-w-2xl mx-auto">
                    <div className="border border-grid-line bg-background/50 backdrop-blur-sm p-8 md:p-12 space-y-6">
                        {/* Corner Accents */}
                        <div className="absolute top-0 left-0 w-3 h-3 border-t border-l border-accent/50" />
                        <div className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-accent/50" />

                        <div className="space-y-4">
                            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
                                {log.title}
                            </h2>

                            {log.subtitle && (
                                <p className="text-lg text-foreground/80 font-mono">
                                    {log.subtitle}
                                </p>
                            )}

                            {log.excerpt && (
                                <p className="text-sm text-foreground/60 font-mono leading-relaxed pt-4 border-t border-grid-line/30">
                                    {log.excerpt}
                                </p>
                            )}

                            {log.tags && log.tags.length > 0 && (
                                <div className="flex flex-wrap gap-2 pt-2">
                                    {log.tags.map((tag: string, idx: number) => (
                                        <span
                                            key={idx}
                                            className="text-xs font-mono text-accent/70 bg-accent/10 border border-accent/20 px-2 py-1 rounded"
                                        >
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Access Fee + CTA */}
            <section className="py-24 px-6 flex flex-col items-center justify-center border-b border-grid-line bg-sub-layer/20">
                <div className="relative border border-grid-line p-10 md:p-12 max-w-lg w-full text-center space-y-8 backdrop-blur-sm">
                    {/* Corner Accents */}
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-accent" />
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-accent" />

                    <div>
                        <h3 className="text-sm font-mono text-foreground/40 uppercase tracking-widest mb-3">
                            Access Fee
                        </h3>
                        <div className="text-6xl font-bold text-white tracking-tighter">
                            ₩{accessFee.toLocaleString()}
                        </div>
                    </div>

                    <p className="text-sm text-foreground/60 font-mono leading-relaxed">
                        결제 후 접근 링크는 별도 채널을 통해 전달됩니다.
                        <br />
                        구매 확인 과정에서 지연이 발생할 수 있습니다.
                    </p>

                    <Link
                        href={purchaseUrl}
                        className="block w-full group relative flex items-center justify-center gap-3 px-8 py-4 bg-accent/10 hover:bg-accent/20 border border-accent text-accent transition-all duration-300 hover:shadow-[0_0_20px_rgba(52,165,255,0.3)]"
                    >
                        <span className="font-mono uppercase tracking-widest text-sm font-bold">
                            결제 페이지로 이동
                        </span>
                        <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </Link>

                    <div className="text-[10px] font-mono text-foreground/20 pt-4 border-t border-grid-line/50">
                        NO_REFUNDS_AFTER_DECRYPTION
                    </div>
                </div>
            </section>

            {/* Delivery Method Notice */}
            <section className="py-16 px-6 border-b border-grid-line">
                <div className="max-w-2xl mx-auto space-y-8">
                    <div className="text-center">
                        <h3 className="text-xs font-mono text-accent/50 uppercase tracking-widest mb-4">
                            Delivery
                        </h3>
                        <p className="text-sm text-foreground/60 font-mono leading-relaxed">
                            결제 완료 후, 접근 링크는 외부 결제처의 자동 발송 시스템 또는 별도 안내를 통해 전달됩니다.
                            <br />
                            <br />
                            시스템 지연 또는 기타 문제 발생 시 아래 문의 채널을 통해 연락 주시기 바랍니다.
                        </p>
                    </div>
                </div>
            </section>

            {/* Support Section */}
            <section className="py-16 px-6 border-b border-grid-line bg-sub-layer/10">
                <div className="max-w-2xl mx-auto text-center space-y-6">
                    <h3 className="text-xs font-mono text-accent/50 uppercase tracking-widest">
                        Support
                    </h3>
                    <p className="text-sm text-foreground/60 font-mono">
                        접근 확인이 필요하거나 문제가 발생한 경우
                    </p>
                    <Link
                        href={supportContact}
                        className="inline-block px-6 py-3 border border-grid-line bg-background/50 hover:bg-accent/10 hover:border-accent/30 text-accent/80 hover:text-accent font-mono text-sm transition-all duration-300"
                    >
                        문의하기 →
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 bg-sub-layer border-t border-grid-line text-center">
                <div className="space-y-4">
                    <div className="text-xs font-mono text-foreground/40 tracking-[0.2em]">
                        PUBLIC UI / PRIVATE BACKEND
                    </div>
                    <Link
                        href="/logs"
                        className="text-xs font-mono text-accent hover:underline"
                    >
                        ← RETURN_TO_CATALOG
                    </Link>
                </div>
            </footer>
        </main>
    );
}
