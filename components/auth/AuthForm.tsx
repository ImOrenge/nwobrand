
'use client'

import { login, signup, signInWithOAuth, verifyOTP } from '@/lib/auth-actions'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AuthForm({ view }: { view: 'login' | 'signup' }) {
    const router = useRouter()
    const [isPending, setIsPending] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [showOtpInput, setShowOtpInput] = useState(false)
    const [signupEmail, setSignupEmail] = useState('')
    const [otpCode, setOtpCode] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [mailConsent, setMailConsent] = useState(false)

    const handleSubmit = async (formData: FormData) => {
        setIsPending(true)
        setError(null)

        // Validate password match for signup
        if (view === 'signup' && password !== confirmPassword) {
            setError('비밀번호가 일치하지 않습니다')
            setIsPending(false)
            return
        }

        let result
        if (view === 'login') {
            result = await login(formData)
        } else {
            // Signup flow
            const email = formData.get('email') as string
            const consent = formData.get('mailConsent') === 'on'
            setSignupEmail(email)
            setMailConsent(consent)
            console.log('🔵 Starting signup for:', email, 'consent:', consent)
            result = await signup(formData)
            console.log('🔵 Signup result:', result)

            // If signup successful, show OTP input
            if (!result?.error) {
                console.log('✅ Signup successful, showing OTP screen')
                setShowOtpInput(true)
                setIsPending(false)
                return
            } else {
                console.log('❌ Signup failed:', result?.error)
            }
        }

        if (result?.error) {
            setError(result.error)
            setIsPending(false)
        }
        // If login success, redirect happens in server action
    }

    const handleVerifyOtp = async () => {
        setIsPending(true)
        setError(null)

        const result = await verifyOTP(signupEmail, otpCode)

        if (result?.error) {
            setError(result.error)
            setIsPending(false)
        } else if (result?.success) {
            // Navigate to completion page after email is sent
            router.push('/signup/complete')
        }
    }

    const handleOAuth = async (provider: 'google' | 'github') => {
        setIsPending(true)
        const result = await signInWithOAuth(provider)
        if (result?.error) {
            setError(result.error)
            setIsPending(false)
        }
    }

    // If signup and waiting for OTP
    if (view === 'signup' && showOtpInput) {
        return (
            <div className="w-full max-w-md space-y-8 bg-sub-layer/30 p-8 border border-grid-line backdrop-blur-sm relative overflow-hidden">
                {/* Decorative corners */}
                <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-accent" />
                <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-accent" />
                <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-accent" />
                <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-accent" />

                <div className="text-center">
                    <h2 className="text-2xl font-bold text-white tracking-widest uppercase">
                        Verify Email
                    </h2>
                    <p className="mt-2 text-sm text-foreground/60 font-mono">
                        Check your email for the verification code.
                    </p>
                    <p className="mt-1 text-xs text-accent font-mono">
                        {signupEmail}
                    </p>
                    {mailConsent && (
                        <p className="mt-2 text-xs text-green-400/80 font-mono">
                            SIGNAL: ENABLED
                        </p>
                    )}
                </div>

                <div className="space-y-6 mt-8">
                    <div>
                        <label className="block text-xs font-mono text-accent uppercase mb-1">Verification Code</label>
                        <input
                            type="text"
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value)}
                            placeholder="Enter 6-digit code"
                            maxLength={6}
                            className="w-full bg-background border border-grid-line text-white px-3 py-2 text-sm focus:border-accent focus:outline-none transition-colors text-center tracking-widest font-mono text-lg"
                        />
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/50 text-red-400 text-xs p-3 font-mono">
                            ERROR: {error}
                        </div>
                    )}

                    <div className="space-y-3">
                        <button
                            type="button"
                            onClick={handleVerifyOtp}
                            disabled={isPending || otpCode.length !== 6}
                            className="w-full flex justify-center py-2 px-4 border border-accent text-sm font-bold text-accent hover:bg-accent/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed uppercase font-mono tracking-wider"
                        >
                            {isPending ? 'Verifying...' : 'Verify Code'}
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setShowOtpInput(false)
                                setOtpCode('')
                                setError(null)
                            }}
                            className="w-full text-xs text-foreground/40 hover:text-foreground/60 font-mono"
                        >
                            Back to signup
                        </button>
                    </div>
                </div>
            </div>
        )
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

            <form onSubmit={(e) => {
                e.preventDefault()
                const formData = new FormData(e.currentTarget)
                handleSubmit(formData)
            }} className="mt-8 space-y-6">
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
                            minLength={8}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-background border border-grid-line text-white px-3 py-2 text-sm focus:border-accent focus:outline-none transition-colors"
                        />
                        <p className="text-xs text-foreground/40 font-mono mt-1">최소 8자 이상</p>
                    </div>
                    {view === 'signup' && (
                        <div>
                            <label className="block text-xs font-mono text-accent uppercase mb-1">Confirm Password</label>
                            <input
                                type="password"
                                required
                                minLength={8}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full bg-background border border-grid-line text-white px-3 py-2 text-sm focus:border-accent focus:outline-none transition-colors"
                            />
                        </div>
                    )}
                </div>

                {view === 'signup' && (
                    <div className="border-t border-grid-line pt-4 mt-2">
                        <label className="flex items-start gap-3 cursor-pointer group">
                            <input
                                type="checkbox"
                                name="mailConsent"
                                className="mt-1 w-4 h-4 bg-background border border-grid-line text-accent focus:ring-accent focus:ring-offset-0"
                            />
                            <div className="flex-1">
                                <div className="text-xs text-foreground/80 font-mono">
                                    연결 신호 수신에 동의합니다 (선택)
                                </div>
                                <div className="text-xs text-foreground/40 font-mono mt-1">
                                    정기 발송 없음 · 광고/프로모션 없음 · 언제든 해제 가능
                                </div>
                                <div className="text-xs text-foreground/30 font-mono mt-1">
                                    후원/접근/콘텐츠는 변하지 않습니다.
                                </div>
                            </div>
                        </label>
                    </div>
                )}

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
