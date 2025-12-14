import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { logout } from '@/lib/auth-actions'
import { isAdmin } from '@/lib/is-admin'

export default async function SystemBar() {
    const supabase = await createClient()
    const { data: { session } } = await supabase.auth.getSession()
    const isAdminUser = await isAdmin()

    return (
        <div className="w-full h-12 border-b border-grid-line bg-sub-layer/50 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-50">
            <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full animate-pulse shadow-[0_0_8px] ${session ? 'bg-green-500 shadow-green-500' : 'bg-accent shadow-accent'}`} />
                <span className="text-xs font-mono text-accent tracking-widest uppercase">
                    {session ? `USER: ${session.user.email}` : 'Access Level: Guest'}
                </span>
            </div>
            <div className="flex items-center gap-6">
                {session ? (
                    <form action={logout}>
                        <button type="submit" className="text-xs font-mono text-red-400 hover:text-red-300 uppercase tracking-wider">
                            [ TERMINATE_SESSION ]
                        </button>
                    </form>
                ) : (
                    <div className="flex gap-4 text-xs font-mono">
                        <Link href="/login" className="text-accent hover:text-white uppercase tracking-wider">
                            [ LOGIN ]
                        </Link>
                        <Link href="/signup" className="text-foreground/60 hover:text-white uppercase tracking-wider">
                            [ REGISTER ]
                        </Link>
                    </div>
                )}

                {isAdminUser && (
                    <Link href="/admin" className="text-xs font-mono text-green-400 hover:text-green-300 uppercase tracking-wider border-l border-grid-line pl-6">
                        [ ADMIN_DASHBOARD ]
                    </Link>
                )}

                <div className="hidden sm:flex items-center gap-4 border-l border-grid-line pl-4">
                    <span className="text-[10px] font-mono text-foreground/40">
                        SECURE_V4.2
                    </span>
                    <div className="w-12 h-1 bg-grid-line overflow-hidden rounded-full">
                        <div className="h-full w-1/3 bg-accent/50 animate-[shimmer_2s_infinite_linear]" />
                    </div>
                </div>
            </div>
        </div>
    );
}
