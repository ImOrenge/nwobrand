'use client'

import { useState, useEffect, useTransition } from 'react'
import { createClient } from '@/lib/supabase/client'
import { createInquiry } from '@/lib/inquiry-actions'
import type { Inquiry } from '@/lib/inquiry-actions'

interface InquiryModalProps {
    isOpen: boolean
    onClose: () => void
    hasPending: boolean
}

export default function InquiryModal({ isOpen, onClose, hasPending }: InquiryModalProps) {
    const [view, setView] = useState<'form' | 'history'>('form')
    const [title, setTitle] = useState('')
    const [message, setMessage] = useState('')
    const [email, setEmail] = useState('') // For anonymous users
    const [inquiries, setInquiries] = useState<Inquiry[]>([])
    const [selectedInquiry, setSelectedInquiry] = useState<string | null>(null) // For detail view
    const [isPending, startTransition] = useTransition()
    const [error, setError] = useState<string | null>(null)
    const [isAnonymous, setIsAnonymous] = useState(false)
    const [anonymousCount, setAnonymousCount] = useState(0)

    // Load user's inquiries and check if anonymous
    useEffect(() => {
        if (!isOpen) return

        const loadInquiries = async () => {
            const supabase = createClient()
            const { data: { user } } = await supabase.auth.getUser()

            if (!user) {
                setIsAnonymous(true)
                // Check anonymous inquiry count from localStorage
                const count = parseInt(localStorage.getItem('anonymous_inquiry_count') || '0')
                setAnonymousCount(count)
                return
            }

            setIsAnonymous(false)
            const { data } = await supabase
                .from('inquiries')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })

            if (data) {
                setInquiries(data as Inquiry[])
            }
        }

        loadInquiries()

        // Subscribe to real-time updates
        const supabase = createClient()
        supabase.auth.getUser().then(({ data }) => {
            if (!data.user) return

            const channel = supabase
                .channel('user-inquiry-updates')
                .on(
                    'postgres_changes',
                    {
                        event: '*',
                        schema: 'public',
                        table: 'inquiries',
                        filter: `user_id=eq.${data.user.id}`
                    },
                    (payload) => {
                        if (payload.eventType === 'INSERT') {
                            setInquiries(prev => [payload.new as Inquiry, ...prev])
                        } else if (payload.eventType === 'UPDATE') {
                            setInquiries(prev =>
                                prev.map(inq => inq.id === payload.new.id ? payload.new as Inquiry : inq)
                            )
                        }
                    }
                )
                .subscribe()

            return () => {
                supabase.removeChannel(channel)
            }
        })
    }, [isOpen])

    const handleSubmit = () => {
        if (!title.trim() || !message.trim()) {
            setError('Please fill in all fields')
            return
        }

        // For anonymous users
        if (isAnonymous) {
            if (anonymousCount >= 3) {
                setError('🚫 You have reached the maximum of 3 inquiries for anonymous users. Please sign up to continue.')
                return
            }

            if (!email.trim() || !email.includes('@')) {
                setError('Please enter a valid email address')
                return
            }
        }

        startTransition(async () => {
            setError(null)
            const result = await createInquiry(
                title.trim(),
                message.trim(),
                isAnonymous ? email.trim() : undefined
            )

            if (result.success) {
                // For anonymous users, increment count
                if (isAnonymous) {
                    const newCount = anonymousCount + 1
                    localStorage.setItem('anonymous_inquiry_count', newCount.toString())
                    setAnonymousCount(newCount)
                }

                setTitle('')
                setMessage('')
                setEmail('')

                if (isAnonymous) {
                    setError('✅ Inquiry submitted! We\'ll respond to your email.')
                } else {
                    setView('history')
                }
            } else {
                // Handle different error types
                if ((result as any).banned) {
                    setError(`🚫 ${result.error}`)
                } else if ((result as any).profanity) {
                    setError(`⚠️ ${result.error}`)
                } else {
                    setError(result.error || 'Failed to create inquiry')
                }
            }
        })
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending': return 'text-yellow-400'
            case 'accepted': return 'text-blue-400'
            case 'answered': return 'text-green-400'
            case 'rejected': return 'text-red-400'
            case 'closed': return 'text-gray-400'
            default: return 'text-foreground/60'
        }
    }

    const toggleInquiryDetail = (id: string) => {
        setSelectedInquiry(selectedInquiry === id ? null : id)
    }

    if (!isOpen) return null

    return (
        <>
            {/* Overlay */}
            <div
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity"
                onClick={onClose}
            />

            {/* Modal */}
            <div
                className="fixed bottom-24 right-6 w-[400px] max-h-[600px] bg-background border-2 border-accent shadow-2xl z-50 flex flex-col animate-in slide-in-from-bottom-4 fade-in duration-300"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-grid-line">
                    <h2 className="text-sm font-mono text-accent uppercase tracking-wider">
                        1:1 Inquiry
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-foreground/60 hover:text-white transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </button>
                </div>

                {/* Tab Navigation */}
                <div className="flex border-b border-grid-line">
                    <button
                        onClick={() => setView('form')}
                        className={`flex-1 px-4 py-2 text-xs font-mono uppercase transition-colors ${view === 'form'
                            ? 'text-accent border-b-2 border-accent bg-accent/5'
                            : 'text-foreground/60 hover:text-foreground'
                            }`}
                    >
                        New Inquiry
                    </button>
                    <button
                        onClick={() => setView('history')}
                        className={`flex-1 px-4 py-2 text-xs font-mono uppercase transition-colors ${view === 'history'
                            ? 'text-accent border-b-2 border-accent bg-accent/5'
                            : 'text-foreground/60 hover:text-foreground'
                            }`}
                    >
                        History ({inquiries.length})
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-4">
                    {view === 'form' ? (
                        <div className="space-y-4">
                            {isAnonymous && (
                                <div className="bg-blue-400/10 border border-blue-400/30 p-3 text-xs font-mono text-blue-400">
                                    📝 Anonymous users can submit up to 3 inquiries ({3 - anonymousCount} remaining)
                                </div>
                            )}

                            {hasPending && (
                                <div className="bg-yellow-400/10 border border-yellow-400/30 p-3 text-xs font-mono text-yellow-400">
                                    ⚠️ You have a pending inquiry. Please wait for admin response.
                                </div>
                            )}

                            {isAnonymous && (
                                <div>
                                    <label className="block text-xs font-mono text-foreground/60 mb-2 uppercase">
                                        Your Email *
                                    </label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="your@email.com"
                                        className="w-full bg-sub-layer border border-grid-line p-2 text-sm font-mono text-white placeholder:text-foreground/40 focus:border-accent focus:outline-none"
                                        disabled={isPending || anonymousCount >= 3}
                                    />
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-mono text-foreground/60 mb-2 uppercase">
                                    Title
                                </label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Brief subject of your inquiry"
                                    className="w-full bg-sub-layer border border-grid-line p-2 text-sm font-mono text-white placeholder:text-foreground/40 focus:border-accent focus:outline-none"
                                    disabled={hasPending || isPending}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-mono text-foreground/60 mb-2 uppercase">
                                    Message
                                </label>
                                <textarea
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Describe your question or issue in detail..."
                                    className="w-full bg-sub-layer border border-grid-line p-2 text-sm font-mono text-white placeholder:text-foreground/40 resize-none focus:border-accent focus:outline-none"
                                    rows={6}
                                    disabled={hasPending || isPending}
                                />
                            </div>

                            {error && (
                                <div className="bg-red-500/10 border border-red-500/30 p-3 text-xs font-mono text-red-400">
                                    {error}
                                </div>
                            )}

                            <button
                                onClick={handleSubmit}
                                disabled={hasPending || isPending || !title.trim() || !message.trim()}
                                className="w-full bg-accent/20 border border-accent text-accent px-4 py-2 text-sm font-mono hover:bg-accent/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isPending ? 'SUBMITTING...' : 'SUBMIT INQUIRY'}
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {inquiries.length === 0 ? (
                                <div className="text-center text-foreground/40 text-xs font-mono mt-8">
                                    No inquiries yet
                                </div>
                            ) : (
                                inquiries.map(inquiry => (
                                    <div
                                        key={inquiry.id}
                                        className="border border-grid-line bg-sub-layer/30 overflow-hidden transition-all"
                                    >
                                        {/* Header - Clickable */}
                                        <div
                                            onClick={() => toggleInquiryDetail(inquiry.id)}
                                            className="p-3 cursor-pointer hover:bg-accent/5 transition-colors"
                                        >
                                            <div className="flex justify-between items-start mb-2">
                                                <h3 className="text-sm font-mono text-white flex items-center gap-2">
                                                    {inquiry.title}
                                                    <span className="text-foreground/40">
                                                        {selectedInquiry === inquiry.id ? '▼' : '▶'}
                                                    </span>
                                                </h3>
                                                <span className={`text-xs font-mono uppercase ${getStatusColor(inquiry.status)}`}>
                                                    {inquiry.status}
                                                </span>
                                            </div>
                                            {selectedInquiry !== inquiry.id && (
                                                <p className="text-xs text-foreground/60 font-mono line-clamp-1">
                                                    {inquiry.message}
                                                </p>
                                            )}
                                            <div className="text-xs text-foreground/40 font-mono mt-1">
                                                {new Date(inquiry.created_at).toLocaleString()}
                                            </div>
                                        </div>

                                        {/* Expanded Detail */}
                                        {selectedInquiry === inquiry.id && (
                                            <div className="p-3 pt-0 space-y-3 border-t border-grid-line/50">
                                                {/* Full Message */}
                                                <div>
                                                    <div className="text-xs text-accent font-mono mb-1">Your Message:</div>
                                                    <div className="text-xs text-foreground/80 font-mono whitespace-pre-wrap bg-background/50 p-2 border border-grid-line/30">
                                                        {inquiry.message}
                                                    </div>
                                                </div>

                                                {/* Admin Reply */}
                                                {inquiry.admin_reply ? (
                                                    <div>
                                                        <div className="text-xs text-green-400 font-mono mb-1 flex items-center gap-2">
                                                            <span>✓</span>
                                                            Admin Reply:
                                                        </div>
                                                        <div className="text-xs text-foreground/90 font-mono whitespace-pre-wrap bg-accent/10 p-2 border border-accent/30">
                                                            {inquiry.admin_reply}
                                                        </div>
                                                        {inquiry.replied_at && (
                                                            <div className="text-xs text-foreground/40 font-mono mt-1">
                                                                Replied at: {new Date(inquiry.replied_at).toLocaleString()}
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div className="text-xs text-yellow-400 font-mono italic">
                                                        ⏳ Waiting for admin response...
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>
            </div>
        </>
    )
}
