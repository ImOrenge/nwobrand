
import { createAdminClient } from '@/lib/supabase/server'
import Link from 'next/link'
import AnalyticsDashboard from '@/components/admin/AnalyticsDashboard'
import MailSendForm from '@/components/admin/MailSendForm'

export const revalidate = 0;

export default async function AdminDashboard() {
    const supabase = await createAdminClient()

    const { count: totalLogs } = await supabase.from('logs').select('*', { count: 'exact', head: true })
    const { count: publishedLogs } = await supabase.from('logs').select('*', { count: 'exact', head: true }).eq('status', 'published')
    const { count: draftLogs } = await supabase.from('logs').select('*', { count: 'exact', head: true }).eq('status', 'draft')

    // Get active subscribers count
    const { count: activeSubscribers } = await supabase
        .from('mail_subscriptions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active')
        .eq('consent', true)

    return (
        <div className="space-y-12">
            {/* Analytics Section */}
            <AnalyticsDashboard />

            {/* Divider */}
            <div className="border-t border-grid-line opacity-30" />

            {/* Mail System Section */}
            <div className="space-y-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-white tracking-widest">MAIL_SYSTEM</h1>
                    <div className="text-xs text-foreground/40 font-mono">{new Date().toISOString()}</div>
                </div>

                <div className="bg-sub-layer/20 p-8 border border-grid-line backdrop-blur-sm">
                    <MailSendForm subscriberCount={activeSubscribers || 0} />
                </div>
            </div>

            {/* Divider */}
            <div className="border-t border-grid-line opacity-30" />

            {/* AI System Section */}
            <div className="space-y-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-white tracking-widest">AI_SYSTEM</h1>
                    <div className="text-xs text-foreground/40 font-mono">{new Date().toISOString()}</div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-purple-500/10 p-6 border border-purple-500/30 backdrop-blur-sm relative group overflow-hidden">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/10 rounded-full -mr-10 -mt-10 blur-xl group-hover:bg-purple-500/20 transition-colors" />
                        <h3 className="text-xs text-purple-400 uppercase tracking-widest mb-2">AI Auto-Reply</h3>
                        <p className="text-sm text-foreground/70 font-mono mb-4">
                            Manage AI prompts and personas for automated inquiry responses
                        </p>
                        <Link
                            href="/admin/ai-prompts"
                            className="inline-block px-4 py-2 bg-purple-500/20 border border-purple-500 text-purple-400 font-mono text-xs hover:bg-purple-500/30 transition-all"
                        >
                            MANAGE PROMPTS →
                        </Link>
                    </div>

                    <div className="bg-sub-layer/30 p-6 border border-grid-line backdrop-blur-sm">
                        <h3 className="text-xs text-foreground/60 uppercase tracking-widest mb-2">Status</h3>
                        <div className="space-y-2 text-xs font-mono">
                            <div className="flex justify-between">
                                <span className="text-foreground/60">Model:</span>
                                <span className="text-purple-400">GPT-4o-mini</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-foreground/60">Provider:</span>
                                <span className="text-white">OpenAI</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-foreground/60">Features:</span>
                                <span className="text-green-400">Active</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Divider */}
            <div className="border-t border-grid-line opacity-30" />

            {/* Log Management Section */}
            <div className="space-y-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-white tracking-widest">LOG_MANAGEMENT</h1>
                    <div className="text-xs text-foreground/40 font-mono">{new Date().toISOString()}</div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-sub-layer/30 p-6 border border-grid-line backdrop-blur-sm relative group overflow-hidden">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-accent/5 rounded-full -mr-10 -mt-10 blur-xl group-hover:bg-accent/10 transition-colors" />
                        <h3 className="text-xs text-accent/70 uppercase tracking-widest mb-2">Total Logs</h3>
                        <p className="text-4xl font-bold text-white font-mono">{totalLogs || 0}</p>
                    </div>
                    <div className="bg-sub-layer/30 p-6 border border-grid-line backdrop-blur-sm relative group overflow-hidden">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-green-500/5 rounded-full -mr-10 -mt-10 blur-xl group-hover:bg-green-500/10 transition-colors" />
                        <h3 className="text-xs text-green-500/70 uppercase tracking-widest mb-2">Published</h3>
                        <p className="text-4xl font-bold text-green-400 font-mono">{publishedLogs || 0}</p>
                    </div>
                    <div className="bg-sub-layer/30 p-6 border border-grid-line backdrop-blur-sm relative group overflow-hidden">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-yellow-500/5 rounded-full -mr-10 -mt-10 blur-xl group-hover:bg-yellow-500/10 transition-colors" />
                        <h3 className="text-xs text-yellow-500/70 uppercase tracking-widest mb-2">Drafts</h3>
                        <p className="text-4xl font-bold text-yellow-400 font-mono">{draftLogs || 0}</p>
                    </div>
                </div>

                <div className="flex gap-4">
                    <Link
                        href="/admin/logs/new"
                        className="px-6 py-3 bg-accent/10 border border-accent text-accent font-bold hover:bg-accent/20 transition hover:shadow-[0_0_15px_rgba(52,165,255,0.3)]"
                    >
                        + NEW_LOG_ENTRY
                    </Link>
                    <Link
                        href="/admin/logs"
                        className="px-6 py-3 border border-grid-line text-foreground hover:text-white hover:border-foreground/50 transition"
                    >
                        MANAGE_DB
                    </Link>
                </div>
            </div>
        </div>
    )
}
