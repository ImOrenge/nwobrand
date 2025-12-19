import { getMailSubscriptionStatus } from '@/lib/settings-actions'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import MailSettings from '@/components/MailSettings'
import AccountDeletion from '@/components/AccountDeletion'

export default async function SettingsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    const result = await getMailSubscriptionStatus()

    return (
        <div className="min-h-screen bg-background pt-24 pb-16">
            <div className="max-w-3xl mx-auto px-6">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-white tracking-widest uppercase">
                        Settings
                    </h1>
                    <p className="mt-2 text-sm text-foreground/60 font-mono">
                        Manage your account preferences
                    </p>
                </div>

                {/* Account Info */}
                <div className="bg-sub-layer/30 border border-grid-line p-6 mb-6">
                    <h2 className="text-sm font-mono text-accent uppercase mb-4">Account</h2>
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <span className="text-xs font-mono text-foreground/60">Email</span>
                            <span className="text-sm font-mono text-white">{user.email}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-xs font-mono text-foreground/60">User ID</span>
                            <span className="text-xs font-mono text-foreground/40">{user.id.substring(0, 8)}...</span>
                        </div>
                    </div>
                </div>

                {/* Mail Settings Component */}
                <MailSettings subscription={result.subscription} />

                {/* Account Deletion Component */}
                <div className="mt-6">
                    <AccountDeletion />
                </div>
            </div>
        </div>
    )
}
