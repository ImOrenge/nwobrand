'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'

export default function AccountDeletion() {
    const [isPending, startTransition] = useTransition()
    const [confirmed, setConfirmed] = useState(false)
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
    const router = useRouter()

    const handleDelete = async () => {
        if (!confirmed) {
            setMessage({ type: 'error', text: 'Please confirm deletion by checking the box' })
            return
        }

        if (!confirm('⚠️ FINAL WARNING: This action is IRREVERSIBLE. Your account will be permanently deleted. Continue?')) {
            return
        }

        startTransition(async () => {
            try {
                const res = await fetch('/api/account/delete', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ confirmed: true }),
                })

                const data = await res.json()

                if (res.ok) {
                    setMessage({ type: 'success', text: 'Account deleted. Redirecting...' })
                    // Redirect to home after successful deletion
                    setTimeout(() => router.push('/'), 2000)
                } else {
                    setMessage({ type: 'error', text: data.error || 'Failed to delete account' })
                }
            } catch (error) {
                setMessage({ type: 'error', text: 'Network error' })
            }
        })
    }

    return (
        <div className="bg-sub-layer/30 border border-red-500/30 p-6">
            <h2 className="text-sm font-mono text-red-400 uppercase mb-4">Danger Zone</h2>

            <div className="space-y-4">
                {/* Warning Message */}
                <div className="bg-red-500/10 border border-red-500/30 p-4">
                    <div className="text-xs font-mono text-red-400 leading-relaxed space-y-2">
                        <p className="font-bold">⚠️ ACCOUNT DELETION WARNING</p>
                        <p>• This action is PERMANENT and IRREVERSIBLE</p>
                        <p>• Your account will be completely deleted</p>
                        <p>• All purchases and subscriptions will be removed</p>
                        <p>• You will lose access to purchased logs</p>
                        <p>• Analytics data will be preserved (anonymized)</p>
                    </div>
                </div>

                {/* Confirmation Checkbox */}
                <label className="flex items-start gap-3 cursor-pointer group">
                    <input
                        type="checkbox"
                        checked={confirmed}
                        onChange={(e) => setConfirmed(e.target.checked)}
                        className="mt-1 w-4 h-4 accent-red-500 cursor-pointer"
                        disabled={isPending}
                    />
                    <span className="text-xs font-mono text-foreground/80 group-hover:text-foreground transition-colors">
                        I understand this action is permanent and irreversible. I want to delete my account.
                    </span>
                </label>

                {/* Delete Button */}
                <button
                    onClick={handleDelete}
                    disabled={!confirmed || isPending}
                    className="w-full bg-red-500/20 border border-red-500 text-red-400 px-4 py-3 text-sm font-mono hover:bg-red-500/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isPending ? 'DELETING ACCOUNT...' : 'DELETE ACCOUNT PERMANENTLY'}
                </button>

                {/* Message feedback */}
                {message && (
                    <div className={`p-3 border text-xs font-mono ${message.type === 'success'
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
