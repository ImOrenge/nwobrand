
import { createAdminClient } from '@/lib/supabase/server'
import Link from 'next/link'

export const revalidate = 0;

export default async function AdminLogsList() {
    const supabase = await createAdminClient()
    const { data: logs } = await supabase.from('logs').select('*').order('created_at', { ascending: false })

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-white tracking-widest">DATABASE_RECORDS</h1>
                <Link
                    href="/admin/logs/new"
                    className="px-4 py-2 border border-accent bg-accent/10 text-accent text-sm font-bold hover:bg-accent/20 transition"
                >
                    + INIT_NEW_LOG
                </Link>
            </div>

            <div className="border border-grid-line bg-sub-layer/30 backdrop-blur-sm">
                <table className="w-full text-sm text-left">
                    <thead className="text-xs text-foreground/40 uppercase bg-black/20 border-b border-grid-line">
                        <tr>
                            <th className="px-6 py-4 font-normal tracking-wider">Title</th>
                            <th className="px-6 py-4 font-normal tracking-wider">Slug</th>
                            <th className="px-6 py-4 font-normal tracking-wider">Status</th>
                            <th className="px-6 py-4 font-normal tracking-wider">Access Fee</th>
                            <th className="px-6 py-4 font-normal tracking-wider">Timestamp</th>
                            <th className="px-6 py-4 font-normal tracking-wider">Ops</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-grid-line/50">
                        {logs?.map((log) => (
                            <tr key={log.id} className="hover:bg-accent/5 transition-colors group">
                                <td className="px-6 py-4 font-medium text-white group-hover:text-accent transition-colors">{log.title}</td>
                                <td className="px-6 py-4 text-foreground/50 font-mono text-xs">{log.slug}</td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex px-2 py-0.5 text-[10px] font-bold border uppercase tracking-wider
                                ${log.status === 'published' ? 'border-green-500/50 text-green-400 bg-green-500/10' :
                                            log.status === 'draft' ? 'border-yellow-500/50 text-yellow-400 bg-yellow-500/10' : 'border-gray-500/50 text-gray-400 bg-gray-500/10'
                                        }
                            `}>
                                        {log.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    {log.price_krw === 0 ? (
                                        <span className="inline-flex px-2 py-0.5 text-[10px] font-bold border uppercase tracking-wider border-blue-500/50 text-blue-400 bg-blue-500/10">
                                            FREE
                                        </span>
                                    ) : (
                                        <span className="text-foreground/70 font-mono text-xs">
                                            ₩{log.price_krw.toLocaleString()}
                                        </span>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-foreground/50 font-mono text-xs">
                                    {new Date(log.created_at).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4">
                                    <Link href={`/admin/logs/${log.id}`} className="text-accent hover:text-white hover:underline decoration-1 underline-offset-4 text-xs font-mono">
                                        [ EDIT ]
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {(!logs || logs.length === 0) && (
                    <div className="p-10 text-center text-foreground/40 font-mono border-t border-grid-line">
                        NO_DATA_AVAILABLE
                    </div>
                )}
            </div>
        </div>
    )
}
