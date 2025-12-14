
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export const config = {
    matcher: ['/admin/:path*'],
}

export async function middleware(req: NextRequest) {
    const { createClient } = await import('@/lib/supabase/server')
    const supabase = await createClient()

    // Check if user is authenticated
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
        // Not logged in - redirect to login
        const url = new URL('/login', req.url)
        url.searchParams.set('redirect', req.nextUrl.pathname)
        return NextResponse.redirect(url)
    }

    // Check if user has admin privileges
    const isAdmin = session.user.user_metadata?.is_admin === true

    if (!isAdmin) {
        // Logged in but not admin - show 403 Forbidden
        return new NextResponse('Forbidden: Admin access required', {
            status: 403,
        })
    }

    // User is authenticated and has admin privileges
    return NextResponse.next()
}
