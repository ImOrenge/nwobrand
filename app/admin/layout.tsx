import Link from 'next/link'
import GridBackground from '@/components/GridBackground';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="min-h-screen bg-background font-mono text-foreground relative overflow-hidden">
            <GridBackground />

            <nav className="border-b border-grid-line bg-sub-layer/80 backdrop-blur-sm px-6 py-4 flex items-center justify-between sticky top-0 z-50">
                <div className="flex items-center gap-8">
                    <Link href="/admin" className="font-bold text-xl tracking-widest text-white hover:text-accent transition-colors flex items-center gap-2">
                        <span className="text-accent">#</span> ADMIN_CONSOLE
                    </Link>
                    <div className="flex gap-6 text-xs tracking-wider">
                        <Link href="/admin/logs" className="hover:text-accent transition-colors">/LOGS</Link>
                        <Link href="/admin/inquiries" className="hover:text-accent transition-colors">/INQUIRIES</Link>
                        <Link href="/admin/ai-prompts" className="hover:text-purple-400 transition-colors">/AI_PROMPTS</Link>
                        <Link href="/" target="_blank" className="hover:text-accent transition-colors">/VIEW_SITE ↗</Link>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/logs/new"
                        className="hidden md:inline-flex items-center px-4 py-1.5 border border-accent/50 bg-accent/10 text-accent text-xs font-bold hover:bg-accent/20 hover:shadow-[0_0_10px_rgba(52,165,255,0.3)] transition-all"
                    >
                        + NEW_ENTRY
                    </Link>
                    <div className="text-[10px] text-accent/50 border-l pl-4 border-accent/20">
                        SECURE_CONNECTION_ESTABLISHED
                    </div>
                </div>
            </nav>
            <main className="p-8 max-w-7xl mx-auto relative z-10">
                {children}
            </main>
        </div>
    )
}
