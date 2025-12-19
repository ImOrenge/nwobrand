import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import GridBackground from "@/components/GridBackground";
import GridSignalEffect from "@/components/GridSignalEffect";
import SystemBar from "@/components/SystemBar";
import InquiryButton from "@/components/InquiryButton";

export const revalidate = 0; // Always fresh data for archive

export default async function ArchivePage() {
    const supabase = await createClient();

    // Require authentication for archive access
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
        redirect('/login?redirect=/archive');
    }

    // Fetch all published logs that are not deleted
    // All logged-in users can access these for free
    const { data: logs, error: logsError } = await supabase
        .from('logs')
        .select('id, slug, title, subtitle, excerpt, cover_image_url, tags, published_at, created_at')
        .eq('status', 'published')
        .is('deleted_at', null)
        .order('published_at', { ascending: false });

    const availableLogs = logs || [];

    // Also fetch purchased logs that were deleted (to preserve access)
    const { data: purchasedData, error: purchaseError } = await supabase
        .from('payments')
        .select(`
            log_id,
            approved_at,
            logs (
                id,
                slug,
                title,
                subtitle,
                excerpt,
                cover_image_url,
                tags,
                published_at,
                deleted_at
            )
        `)
        .eq('customer_email', user.email)
        .eq('status', 'DONE')
        .not('logs.deleted_at', 'is', null); // Only get deleted logs

    // Extract deleted but purchased logs
    const deletedPurchasedLogs = (purchasedData || [])
        .filter(payment => payment.logs)
        .map(payment => ({
            ...(payment.logs as any),
            purchased_at: payment.approved_at,
            is_deleted: true
        }));

    // Combine: all active logs + purchased deleted logs
    const allLogs = [
        ...availableLogs.map(log => ({ ...log, is_deleted: false })),
        ...deletedPurchasedLogs
    ];

    return (
        <main className="min-h-screen bg-background relative overflow-hidden text-foreground">
            <GridBackground />
            <GridSignalEffect />
            <SystemBar />

            {/* Header */}
            <section className="relative min-h-[30vh] md:min-h-[35vh] flex flex-col items-center justify-center text-center px-4 sm:px-6 py-12 sm:py-16 md:py-20 border-b border-grid-line">
                <div className="relative z-10 max-w-4xl">
                    <div className="inline-block mb-3 md:mb-4 px-3 md:px-4 py-1.5 md:py-2 border border-purple-500/30 bg-purple-500/10 rounded">
                        <span className="text-xs font-mono text-purple-400 uppercase tracking-widest">
                            PERSONAL_ARCHIVE
                        </span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 md:mb-6 tracking-tight text-white leading-tight">
                        구매한 로그 아카이브
                    </h1>
                    <p className="text-base sm:text-lg md:text-xl text-foreground/60 font-mono max-w-2xl mx-auto leading-relaxed">
                        결제 완료된 로그의 전체 내용을 열람할 수 있습니다
                    </p>
                    <div className="mt-4 md:mt-6 text-xs sm:text-sm font-mono text-purple-400">
                        [ {allLogs.length} LOG{allLogs.length !== 1 ? 'S' : ''} AVAILABLE ]
                    </div>
                </div>
            </section>

            {/* Archive List */}
            <section className="py-16 md:py-24 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto">{allLogs.length === 0 ? (
                    // Empty State
                    <div className="text-center py-12 md:py-20">
                        <div className="inline-block p-6 md:p-8 border border-dashed border-grid-line rounded-lg bg-sub-layer/10">
                            <p className="text-foreground/40 font-mono text-xs sm:text-sm mb-4">
                                [ NO LOGS AVAILABLE ]
                            </p>
                            <p className="text-foreground/60 text-sm sm:text-base mb-6">
                                아직 공개된 로그가 없습니다
                            </p>
                            <Link
                                href="/logs"
                                className="inline-block px-4 sm:px-6 py-2.5 sm:py-3 bg-purple-600 hover:bg-purple-500 text-white text-sm sm:text-base font-semibold rounded transition-colors touch-manipulation"
                            >
                                로그 둘러보기
                            </Link>
                        </div>
                    </div>
                ) : (
                    // Grid of Purchased Logs
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                        {allLogs.map((log: any) => (
                            <Link
                                key={log.id}
                                href={`/archive/${log.slug}`}
                                className="group relative bg-background border border-grid-line hover:border-purple-500/50 transition-all duration-300 overflow-hidden touch-manipulation"
                            >
                                {/* Accent line on left */}
                                <div className="w-1 h-full absolute left-0 top-0 bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />

                                {/* Cover Image */}
                                {log.cover_image_url && (
                                    <div className="aspect-video bg-sub-layer/20 overflow-hidden">
                                        <img
                                            src={log.cover_image_url}
                                            alt={log.title}
                                            className="w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-all duration-300"
                                        />
                                    </div>
                                )}

                                <div className="p-4 sm:p-6 space-y-3">
                                    {/* Status Badges */}
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="text-xs font-mono text-purple-400 border border-purple-500/30 px-2 py-0.5 rounded">
                                            UNLOCKED
                                        </span>
                                        {log.is_deleted && (
                                            <span className="text-xs font-mono text-orange-400 border border-orange-500/30 bg-orange-500/10 px-2 py-0.5 rounded">
                                                ARCHIVED_BY_ADMIN
                                            </span>
                                        )}
                                        {log.purchased_at && (
                                            <span className="text-xs font-mono text-foreground/40">
                                                {new Date(log.purchased_at).toLocaleDateString('ko-KR')}
                                            </span>
                                        )}
                                    </div>

                                    {/* Title */}
                                    <h3 className="text-lg font-bold text-white group-hover:text-purple-400 transition-colors line-clamp-2">
                                        {log.title}
                                    </h3>

                                    {/* Subtitle */}
                                    {log.subtitle && (
                                        <p className="text-sm text-foreground/60 line-clamp-1">
                                            {log.subtitle}
                                        </p>
                                    )}

                                    {/* Tags */}
                                    {log.tags && log.tags.length > 0 && (
                                        <div className="flex flex-wrap gap-2 pt-2">
                                            {log.tags.slice(0, 3).map((tag: string) => (
                                                <span
                                                    key={tag}
                                                    className="text-xs font-mono text-purple-400/80 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-full"
                                                >
                                                    #{tag}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Bottom glow effect */}
                                <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            </Link>
                        ))}
                    </div>
                )}
                </div>
            </section>

            {/* Inquiry Button */}
            <InquiryButton />
        </main>
    );
}
