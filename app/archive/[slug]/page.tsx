import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import GridBackground from "@/components/GridBackground";
import GridSignalEffect from "@/components/GridSignalEffect";
import SystemBar from "@/components/SystemBar";
import { normalizeToc } from "@/lib/admin/log-utils";
import type { TocItem } from "@/lib/admin/log-types";
import { ArchiveFragmentView } from "@/components/ArchiveFragmentView";
import Link from "next/link";

export const revalidate = 0; // Always fresh

interface ArchiveDetailProps {
    params: Promise<{ slug: string }>;
}

export default async function ArchiveDetailPage({ params }: ArchiveDetailProps) {
    const { slug } = await params;
    const supabase = await createClient();

    // Require authentication for archive access
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
        redirect(`/login?redirect=/archive/${slug}`);
    }

    // Fetch log with all fields including deleted_at
    const { data: log, error: logError } = await supabase
        .from("logs")
        .select("*")
        .eq("slug", slug)
        .single();

    if (logError || !log) {
        notFound();
    }

    const isDeleted = !!log.deleted_at;

    // If log is deleted, verify purchase
    // If log is not deleted, any logged-in user can access
    if (isDeleted) {
        const { data: payment, error: paymentError } = await supabase
            .from("payments")
            .select("id, approved_at")
            .eq("log_id", log.id)
            .eq("customer_email", user.email)
            .eq("status", "DONE")
            .maybeSingle();

        // If user hasn't purchased this deleted log, deny access
        if (!payment) {
            redirect(`/logs/${slug}`); // Redirect to public page (will show 404 since deleted)
        }
    }

    // Parse TOC and use fragments directly from database
    const tocItems: TocItem[] = normalizeToc(log.toc ?? []);
    const fragmentContents = log.fragments || {};

    // Debug logging
    console.log('=== DEBUG ARCHIVE PAGE ===');
    console.log('TOC Items:', tocItems);
    console.log('Fragments from DB:', log.fragments);
    console.log('Fragment Contents:', fragmentContents);
    console.log('Body MD length:', log.body_md?.length);
    console.log('=========================');

    return (
        <main className="min-h-screen bg-background relative overflow-hidden text-foreground">
            <GridBackground />
            <GridSignalEffect />
            <SystemBar />

            {/* Header */}
            <section className="relative min-h-[40vh] flex flex-col items-center justify-center text-center px-4 py-20 border-b border-grid-line">
                {/* Cover Image Background */}
                {log.cover_image_url && (
                    <div
                        className="absolute inset-0 bg-cover bg-center opacity-20 blur-sm"
                        style={{ backgroundImage: `url(${log.cover_image_url})` }}
                    />
                )}

                <div className="relative z-10 max-w-4xl">
                    {/* Archive Badge */}
                    <div className="inline-block mb-4 px-4 py-2 border border-purple-500/30 bg-purple-500/10 rounded">
                        <span className="text-xs font-mono text-purple-400 uppercase tracking-widest">
                            ARCHIVE_UNLOCKED
                        </span>
                    </div>

                    {/* Deleted Warning */}
                    {isDeleted && (
                        <div className="mb-6 p-4 border border-orange-500/30 bg-orange-500/10 rounded">
                            <div className="flex items-center gap-3 justify-center">
                                <svg className="w-5 h-5 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                                <span className="text-sm font-mono text-orange-400">
                                    이 컨텐츠는 관리자에 의해 아카이빙되었습니다. 구매하셨기 때문에 계속 열람하실 수 있습니다.
                                </span>
                            </div>
                        </div>
                    )}

                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight text-white">
                        {log.title}
                    </h1>

                    {log.subtitle && (
                        <p className="text-xl text-foreground/70 mb-6 font-mono">
                            {log.subtitle}
                        </p>
                    )}

                    {/* Document ID */}
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-background/50 border border-grid-line rounded font-mono text-xs text-foreground/50">
                        <span>DOC_ID:</span>
                        <span className="text-purple-400">{log.id.split('-')[0].toUpperCase()}</span>
                    </div>
                </div>
            </section>

            {/* Tags */}
            {log.tags && log.tags.length > 0 && (
                <section className="py-12 px-6 border-b border-grid-line bg-sub-layer/20">
                    <div className="max-w-3xl mx-auto">
                        <div className="flex flex-wrap gap-3 justify-center">
                            {log.tags.map((tag: string) => (
                                <span
                                    key={tag}
                                    className="text-sm font-mono text-purple-400/80 bg-purple-500/10 border border-purple-500/30 px-3 py-1.5 rounded-full"
                                >
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Access Info */}
            <section className="py-12 px-6 border-b border-grid-line bg-sub-layer/10">
                <div className="max-w-3xl mx-auto text-center space-y-4">
                    <div className="inline-flex items-center gap-3 px-6 py-3 bg-purple-500/10 border border-purple-500/30 rounded">
                        <svg className="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                        </svg>
                        <span className="font-mono text-sm text-purple-400">
                            FREE ACCESS
                        </span>
                    </div>
                    <p className="text-sm text-foreground/60 font-mono">
                        모든 fragment와 본문 내용을 자유롭게 열람할 수 있습니다
                    </p>
                </div>
            </section>

            {/* Fragment Content */}
            {tocItems && tocItems.length > 0 && (
                <ArchiveFragmentView
                    tocItems={tocItems}
                    fragmentContents={fragmentContents}
                />
            )}

            {/* Body Preview (if available and different from fragments) */}
            {log.body_md && (
                <section className="py-24 px-6 border-b border-grid-line bg-sub-layer/5">
                    <div className="max-w-3xl mx-auto">
                        <div className="text-center mb-8">
                            <h2 className="text-xl font-bold text-white mb-2">ADDITIONAL_CONTENT</h2>
                            <p className="text-sm text-foreground/50 font-mono">
                                추가 내용 및 메모
                            </p>
                        </div>
                        <div className="prose prose-invert prose-purple max-w-none prose-p:font-mono prose-headings:font-bold prose-a:text-purple-400">
                            <div className="text-foreground/80 leading-relaxed">
                                {log.excerpt || '추가 컨텍스트 정보가 제공되지 않았습니다.'}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* Back to Archive */}
            <section className="py-16 px-6 border-b border-grid-line bg-sub-layer/5">
                <div className="max-w-3xl mx-auto text-center">
                    <Link
                        href="/archive"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-background border border-grid-line hover:border-purple-500/50 text-foreground/80 hover:text-purple-400 font-mono text-sm transition-all"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Back to Archive
                    </Link>
                </div>
            </section>
        </main>
    );
}
