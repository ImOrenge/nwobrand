import { getAdminInquiries } from '@/lib/inquiry-actions'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import InquiryList from '@/components/admin/InquiryList'

export default async function AdminInquiriesPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Check if user is admin
    const isAdmin = user.user_metadata?.is_admin === true
    if (!isAdmin) {
        redirect('/')
    }

    const { inquiries, error } = await getAdminInquiries()

    if (error) {
        console.error('Failed to load inquiries:', error)
    }

    return (
        <div className="min-h-screen bg-background pt-24 pb-16">
            <div className="max-w-7xl mx-auto px-6">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-white tracking-widest uppercase">
                        Inquiries
                    </h1>
                    <p className="mt-2 text-sm text-foreground/60 font-mono">
                        Manage customer support inquiries in real-time
                    </p>
                </div>

                {/* Inquiry List Component */}
                <div className="h-[calc(100vh-250px)]">
                    <InquiryList initialInquiries={inquiries} />
                </div>
            </div>
        </div>
    )
}
