'use client'

import { useState, useTransition } from 'react'
import type { MailSubscription } from '@/lib/mail-subscription'

export default function MailSettings({ subscription }: { subscription: MailSubscription | null }) {
    const [isPending, startTransition] = useTransition()
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

    const handleDisconnect = async () => {
        if (!confirm('Stop receiving SIGNAL emails? You can reconnect anytime.')) {
            return
        }

        startTransition(async () => {
            try {
                const res = await fetch('/api/mail/disconnect', {
                    method: 'POST',
                })

                const data = await res.json()

                if (res.ok) {
                    setMessage({ type: 'success', text: 'Successfully disconnected from SIGNAL emails' })
                    // Reload to refresh subscription status
                    setTimeout(() => window.location.reload(), 1500)
                } else {
                    setMessage({ type: 'error', text: data.error || 'Failed to disconnect' })
                }
            } catch (error) {
                setMessage({ type: 'error', text: 'Network error' })
            }
        })
    }

    const handleReconnect = async () => {
        if (!confirm('Reconnect to SIGNAL emails? You will receive notifications when new logs are published.')) {
            return
        }

        startTransition(async () => {
            try {
                const res = await fetch('/api/mail/reconnect', {
                    method: 'POST',
                })

                const data = await res.json()

                if (res.ok) {
                    setMessage({ type: 'success', text: 'Successfully reconnected to SIGNAL emails' })
                    // Reload to refresh subscription status
                    setTimeout(() => window.location.reload(), 1500)
                } else {
                    setMessage({ type: 'error', text: data.error || 'Failed to reconnect' })
                }
            } catch (error) {
                setMessage({ type: 'error', text: 'Network error' })
            }
        })
    }

    const getStatusDisplay = (status: string) => {
        switch (status) {
            case 'active':
                return { text: 'ACTIVE', color: 'text-green-400' }
            case 'pending':
                return { text: 'PENDING', color: 'text-yellow-400' }
            case 'unsub':
                return { text: 'DISCONNECTED', color: 'text-gray-400' }
            case 'none':
            default:
                return { text: 'INACTIVE', color: 'text-gray-400' }
        }
    }

    const statusDisplay = subscription ? getStatusDisplay(subscription.status) : { text: 'UNKNOWN', color: 'text-gray-400' }

    return (
        <div className="bg-sub-layer/30 border border-grid-line p-6">
            <h2 className="text-sm font-mono text-accent uppercase mb-4">Mail Notifications</h2>

            {/* Status */}
            <div className="space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-grid-line">
                    <div>
                        <div className="text-xs font-mono text-foreground/60 mb-1">SIGNAL Status</div>
                        <div className={`text-sm font-mono font-bold ${statusDisplay.color}`}>
                            {statusDisplay.text}
                        </div>
                    </div>
                    {subscription?.consent && (
                        <div className="text-xs font-mono text-foreground/40">
                            Consent: <span className="text-green-400">✓</span>
                        </div>
                    )}
                </div>

                {/* Description */}
                <div className="text-xs font-mono text-foreground/40 leading-relaxed space-y-1">
                    <p>• No regular mailings</p>
                    <p>• No ads or promotions</p>
                    <p>• Disconnect anytime</p>
                    <p>• Support/access/content unchanged</p>
                </div>

                {/* Actions */}
                {subscription?.status === 'active' && (
                    <div className="pt-4">
                        <button
                            onClick={handleDisconnect}
                            disabled={isPending}
                            className="w-full bg-background border border-grid-line text-foreground/80 px-4 py-2 text-sm font-mono hover:border-accent transition-colors disabled:opacity-50"
                        >
                            {isPending ? 'DISCONNECTING...' : 'DISCONNECT SIGNALS'}
                        </button>
                    </div>
                )}

                {subscription?.status === 'unsub' && (
                    <div className="pt-4 space-y-3">
                        <p className="text-xs font-mono text-foreground/60 text-center">
                            You have disconnected from SIGNAL emails.
                        </p>
                        <button
                            onClick={handleReconnect}
                            disabled={isPending}
                            className="w-full bg-accent/10 border border-accent text-accent px-4 py-2 text-sm font-mono hover:bg-accent/20 transition-colors disabled:opacity-50"
                        >
                            {isPending ? 'RECONNECTING...' : 'RECONNECT SIGNALS'}
                        </button>
                    </div>
                )}

                {(!subscription || subscription.status === 'none') && (
                    <div className="pt-4">
                        <p className="text-xs font-mono text-foreground/60 text-center">
                            SIGNAL notifications are not enabled for this account.
                        </p>
                    </div>
                )}

                {/* Message feedback */}
                {message && (
                    <div className={`mt-4 p-3 border text-xs font-mono ${message.type === 'success'
                        ? 'bg-green-500/10 border-green-500/50 text-green-400'
                        : 'bg-red-500/10 border-red-500/50 text-red-400'
                        }`}>
                        {message.text}
                    </div>
                )}
            </div>
        </div>
    )
}
