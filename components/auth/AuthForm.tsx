
'use client'

import { login, signup, signInWithOAuth } from '@/lib/auth-actions'
import { useState } from 'react'

export default function AuthForm({ view }: { view: 'login' | 'signup' }) {
    const [isPending, setIsPending] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleSubmit = async (formData: FormData) => {
        setIsPending(true)
        setError(null)

        let result
        if (view === 'login') {
            result = await login(formData)
        } else {
            result = await signup(formData)
        }

        if (result?.error) {
            setError(result.error)
            setIsPending(false)
        }
        // If success, redirect happens in server action
    }

    const handleOAuth = async (provider: 'google' | 'github') => {
        setIsPending(true)
        const result = await signInWithOAuth(provider)
        if (result?.error) {
            setError(result.error)
            setIsPending(false)
        }
    }

    return (
        <div className="w-full max-w-md space-y-8 bg-sub-layer/30 p-8 border border-grid-line backdrop-blur-sm relative overflow-hidden">
            {/* Decorative corners */}
            <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-accent" />
            <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-accent" />
            <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-accent" />
            <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-accent" />

            <div className="text-center">
                <h2 className="text-2xl font-bold text-white tracking-widest uppercase">
                    {view === 'login' ? 'System Access' : 'New Identity'}
                </h2>
                <p className="mt-2 text-sm text-foreground/60 font-mono">
                    {view === 'login' ? 'Provide credentials to proceed.' : 'Register a new sequence.'}
                </p>
            </div>

            <form action={handleSubmit} className="mt-8 space-y-6">
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-mono text-accent uppercase mb-1">Email</label>
                        <input
                            name="email"
                            type="email"
                            required
                            className="w-full bg-background border border-grid-line text-white px-3 py-2 text-sm focus:border-accent focus:outline-none transition-colors"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-mono text-accent uppercase mb-1">Password</label>
                        <input
                            name="password"
                            type="password"
                            required
                            minLength={6}
                            className="w-full bg-background border border-grid-line text-white px-3 py-2 text-sm focus:border-accent focus:outline-none transition-colors"
                        />
                    </div>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/50 text-red-400 text-xs p-3 font-mono">
                        ERROR: {error}
                    </div>
                )}

                <div className="space-y-3">
                    <button
                        type="submit"
                        disabled={isPending}
                        className="w-full flex justify-center py-2 px-4 border border-accent text-sm font-bold text-accent hover:bg-accent/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed uppercase font-mono tracking-wider"
                    >
                        {isPending ? 'Processing...' : (view === 'login' ? 'Execute Login' : 'Initialize Account')}
                    </button>
                </div>
            </form>

            <div className="relative border-t border-grid-line pt-6 mt-6">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-2 text-xs text-foreground/40 font-mono">
                    OR_CONNECT_WITH
                </div>

                <div className="grid grid-cols-2 gap-4 mt-2">
                    <button
                        type="button"
                        onClick={() => handleOAuth('github')}
                        disabled={isPending}
                        className="flex items-center justify-center px-4 py-2 border border-foreground/20 text-xs font-mono text-foreground/60 hover:text-white hover:border-foreground/40 transition-colors"
                    >
                        GITHUB
                    </button>
                    <button
                        type="button"
                        onClick={() => handleOAuth('google')}
                        disabled={isPending}
                        className="flex items-center justify-center px-4 py-2 border border-foreground/20 text-xs font-mono text-foreground/60 hover:text-white hover:border-foreground/40 transition-colors"
                    >
                        GOOGLE
                    </button>
                </div>
            </div>
        </div>
    )
}
