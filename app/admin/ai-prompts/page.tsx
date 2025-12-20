import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import AIPromptManager from '@/components/admin/AIPromptManager'

export default async function AIPromptsPage() {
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

    return (
        <div className="min-h-screen bg-background p-6">
            <div className="max-w-6xl mx-auto">
                <AIPromptManager />
            </div>
        </div>
    )
}
