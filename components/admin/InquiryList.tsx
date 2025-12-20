'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Inquiry, InquiryStatus, AIPrompt } from '@/lib/inquiry-actions'
import {
    acceptInquiry,
    rejectInquiry,
    replyToInquiry,
    closeInquiry,
    generateAIReplyForInquiry,
    approveAIReply,
    getAllPrompts
} from '@/lib/inquiry-actions'

export default function InquiryList({ initialInquiries }: { initialInquiries: Inquiry[] }) {
    const [inquiries, setInquiries] = useState<Inquiry[]>(initialInquiries)
    const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null)
    const [filter, setFilter] = useState<InquiryStatus | 'all'>('all')
    const [reply, setReply] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    // AI state
    const [aiPrompts, setAiPrompts] = useState<AIPrompt[]>([])
    const [selectedPromptId, setSelectedPromptId] = useState<string>('')
    const [isGeneratingAI, setIsGeneratingAI] = useState(false)

    // Load AI prompts
    useEffect(() => {
        const loadPrompts = async () => {
            const result = await getAllPrompts()
            if (result.prompts) {
                setAiPrompts(result.prompts)
                // Set default to active prompt
                const activePrompt = result.prompts.find(p => p.is_active)
                if (activePrompt) {
                    setSelectedPromptId(activePrompt.id)
                }
            }
        }
        loadPrompts()
    }, [])

    // Real-time subscription
    useEffect(() => {
        const supabase = createClient()

        const channel = supabase
            .channel('inquiries-changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'inquiries'
                },
                (payload) => {
                    console.log('Inquiry change:', payload)

                    if (payload.eventType === 'INSERT') {
                        setInquiries(prev => [payload.new as Inquiry, ...prev])
                    } else if (payload.eventType === 'UPDATE') {
                        setInquiries(prev =>
                            prev.map(inq => inq.id === payload.new.id ? payload.new as Inquiry : inq)
                        )
                        // Update selected inquiry if it's the one being updated
                        if (selectedInquiry?.id === payload.new.id) {
                            setSelectedInquiry(payload.new as Inquiry)
                        }
                    } else if (payload.eventType === 'DELETE') {
                        setInquiries(prev => prev.filter(inq => inq.id !== payload.old.id))
                        if (selectedInquiry?.id === payload.old.id) {
                            setSelectedInquiry(null)
                        }
                    }
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [selectedInquiry])

    const filteredInquiries = filter === 'all'
        ? inquiries
        : inquiries.filter(inq => inq.status === filter)

    const handleAccept = async (id: string) => {
        const result = await acceptInquiry(id)
        if (!result.success) {
            alert(`Error: ${result.error}`)
        }
    }

    const handleReject = async (id: string) => {
        if (!confirm('Are you sure you want to reject this inquiry?')) return
        const result = await rejectInquiry(id)
        if (!result.success) {
            alert(`Error: ${result.error}`)
        }
    }

    const handleReply = async () => {
        if (!selectedInquiry || !reply.trim()) return

        setIsSubmitting(true)
        const result = await replyToInquiry(selectedInquiry.id, reply)
        setIsSubmitting(false)

        if (result.success) {
            setReply('')
            alert('Reply sent successfully!')
        } else {
            alert(`Error: ${result.error}`)
        }
    }

    const handleGenerateAI = async () => {
        if (!selectedInquiry) return

        setIsGeneratingAI(true)
        const result = await generateAIReplyForInquiry(
            selectedInquiry.id,
            selectedPromptId || undefined
        )
        setIsGeneratingAI(false)

        if (result.success) {
            alert(`AI reply generated! Confidence: ${((result.confidence || 0) * 100).toFixed(0)}%`)
        } else {
            alert(`Error: ${result.error}`)
        }
    }

    const handleApproveAI = async () => {
        if (!selectedInquiry?.ai_reply) return

        if (!confirm('Approve this AI reply and send to user?')) return

        setIsSubmitting(true)
        const result = await approveAIReply(selectedInquiry.id)
        setIsSubmitting(false)

        if (result.success) {
            alert('AI reply approved and sent!')
        } else {
            alert(`Error: ${result.error}`)
        }
    }

    const handleClose = async (id: string) => {
        if (!confirm('Mark this inquiry as closed?')) return
        const result = await closeInquiry(id)
        if (!result.success) {
            alert(`Error: ${result.error}`)
        }
    }

    const getStatusColor = (status: InquiryStatus) => {
        switch (status) {
            case 'pending': return 'text-yellow-400'
            case 'accepted': return 'text-blue-400'
            case 'answered': return 'text-green-400'
            case 'rejected': return 'text-red-400'
            case 'closed': return 'text-gray-400'
        }
    }

    const getConfidenceColor = (confidence: number) => {
        if (confidence >= 0.8) return 'text-green-400'
        if (confidence >= 0.6) return 'text-yellow-400'
        return 'text-red-400'
    }

    return (
        <div className="flex gap-6 h-full">
            {/* Left: Inquiry List */}
            <div className="w-1/2 flex flex-col">
                {/* Filter Tabs */}
                <div className="flex gap-2 mb-4 border-b border-grid-line pb-2">
                    {(['all', 'pending', 'accepted', 'answered', 'closed'] as const).map(status => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`px-3 py-1 text-xs font-mono uppercase transition-colors ${filter === status
                                ? 'text-accent border-b-2 border-accent'
                                : 'text-foreground/60 hover:text-foreground'
                                }`}
                        >
                            {status} ({status === 'all' ? inquiries.length : inquiries.filter(i => i.status === status).length})
                        </button>
                    ))}
                </div>

                {/* Inquiry List */}
                <div className="flex-1 overflow-y-auto space-y-2">
                    {filteredInquiries.length === 0 ? (
                        <div className="text-center text-foreground/40 text-sm font-mono mt-8">
                            No inquiries found
                        </div>
                    ) : (
                        filteredInquiries.map(inquiry => (
                            <div
                                key={inquiry.id}
                                onClick={() => setSelectedInquiry(inquiry)}
                                className={`p-4 border cursor-pointer transition-colors relative ${selectedInquiry?.id === inquiry.id
                                    ? 'border-accent bg-accent/10'
                                    : 'border-grid-line bg-sub-layer/30 hover:border-accent/50'
                                    }`}
                            >
                                {/* AI Badge */}
                                {inquiry.ai_reply && (
                                    <div className="absolute top-2 right-2">
                                        <span className="text-xs font-mono bg-purple-500/20 border border-purple-500/30 text-purple-400 px-2 py-0.5 rounded">
                                            AI
                                        </span>
                                    </div>
                                )}

                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="text-sm font-mono text-white pr-12">{inquiry.title}</h3>
                                    <span className={`text-xs font-mono uppercase ${getStatusColor(inquiry.status)}`}>
                                        {inquiry.status}
                                    </span>
                                </div>
                                <p className="text-xs text-foreground/60 font-mono mb-2 truncate">
                                    {inquiry.message}
                                </p>
                                <div className="flex justify-between text-xs text-foreground/40 font-mono">
                                    <span>{inquiry.user_email}</span>
                                    <span>{new Date(inquiry.created_at).toLocaleDateString()}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Right: Inquiry Detail */}
            <div className="w-1/2 border border-grid-line bg-sub-layer/30 flex flex-col max-h-[calc(100vh-12rem)]">
                {selectedInquiry ? (
                    <div className="flex flex-col h-full overflow-y-auto p-6">
                        {/* Header */}
                        <div className="mb-6">
                            <div className="flex justify-between items-start mb-2">
                                <h2 className="text-lg font-mono text-white">{selectedInquiry.title}</h2>
                                <span className={`text-xs font-mono uppercase ${getStatusColor(selectedInquiry.status)}`}>
                                    {selectedInquiry.status}
                                </span>
                            </div>
                            <div className="text-xs text-foreground/60 font-mono space-y-1">
                                <p>From: {selectedInquiry.user_email}</p>
                                <p>Created: {new Date(selectedInquiry.created_at).toLocaleString()}</p>
                                {selectedInquiry.replied_at && (
                                    <p>Replied: {new Date(selectedInquiry.replied_at).toLocaleString()}</p>
                                )}
                            </div>
                        </div>

                        {/* Message */}
                        <div className="mb-6">
                            <h3 className="text-xs font-mono text-accent uppercase mb-2">User Message</h3>
                            <div className="bg-background/50 border border-grid-line p-4 text-sm text-foreground/80 font-mono whitespace-pre-wrap">
                                {selectedInquiry.message}
                            </div>
                        </div>

                        {/* AI Reply Section */}
                        {selectedInquiry.ai_reply && (
                            <div className="mb-6">
                                <div className="flex justify-between items-center mb-2">
                                    <h3 className="text-xs font-mono text-purple-400 uppercase">AI Generated Reply</h3>
                                    {selectedInquiry.ai_confidence !== null && (
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-mono text-foreground/40">Confidence:</span>
                                            <span className={`text-xs font-mono font-bold ${getConfidenceColor(selectedInquiry.ai_confidence)}`}>
                                                {(selectedInquiry.ai_confidence * 100).toFixed(0)}%
                                            </span>
                                        </div>
                                    )}
                                </div>
                                <div className="bg-purple-500/10 border border-purple-500/30 p-4 text-sm text-foreground/80 font-mono whitespace-pre-wrap">
                                    {selectedInquiry.ai_reply}
                                </div>
                                {selectedInquiry.requires_human_review && (
                                    <div className="mt-2 text-xs font-mono text-yellow-400 flex items-center gap-2">
                                        <span>⚠</span>
                                        <span>Requires human review before sending</span>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Admin Reply */}
                        {selectedInquiry.admin_reply && (
                            <div className="mb-6">
                                <h3 className="text-xs font-mono text-accent uppercase mb-2">Admin Reply</h3>
                                <div className="bg-accent/10 border border-accent/30 p-4 text-sm text-foreground/80 font-mono whitespace-pre-wrap">
                                    {selectedInquiry.admin_reply}
                                </div>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="mt-auto space-y-3">
                            {selectedInquiry.status === 'pending' && (
                                <>
                                    {/* AI Generation Section */}
                                    <div className="border border-purple-500/30 bg-purple-500/5 p-3 space-y-2">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="text-xs font-mono text-purple-400 uppercase">AI Assistant</span>
                                        </div>
                                        <select
                                            value={selectedPromptId}
                                            onChange={(e) => setSelectedPromptId(e.target.value)}
                                            className="w-full bg-background border border-grid-line px-3 py-2 text-xs font-mono text-white"
                                        >
                                            <option value="">Default Prompt</option>
                                            {aiPrompts.map(prompt => (
                                                <option key={prompt.id} value={prompt.id}>
                                                    {prompt.display_name} {prompt.is_active ? '(Active)' : ''}
                                                </option>
                                            ))}
                                        </select>
                                        <button
                                            onClick={handleGenerateAI}
                                            disabled={isGeneratingAI}
                                            className="w-full bg-purple-500/20 border border-purple-500 text-purple-400 px-4 py-2 text-sm font-mono hover:bg-purple-500/30 transition-colors disabled:opacity-50"
                                        >
                                            {isGeneratingAI ? '⏳ GENERATING...' : '✨ GENERATE AI REPLY'}
                                        </button>
                                    </div>

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleAccept(selectedInquiry.id)}
                                            className="flex-1 bg-accent/20 border border-accent text-accent px-4 py-2 text-sm font-mono hover:bg-accent/30 transition-colors"
                                        >
                                            ACCEPT
                                        </button>
                                        <button
                                            onClick={() => handleReject(selectedInquiry.id)}
                                            className="flex-1 bg-red-500/20 border border-red-500 text-red-400 px-4 py-2 text-sm font-mono hover:bg-red-500/30 transition-colors"
                                        >
                                            REJECT
                                        </button>
                                    </div>
                                </>
                            )}

                            {selectedInquiry.status === 'accepted' && (
                                <div>
                                    {/* Show AI reply if available */}
                                    {selectedInquiry.ai_reply && (
                                        <div className="mb-3">
                                            <button
                                                onClick={handleApproveAI}
                                                disabled={isSubmitting}
                                                className="w-full bg-purple-500/20 border border-purple-500 text-purple-400 px-4 py-2 text-sm font-mono hover:bg-purple-500/30 transition-colors disabled:opacity-50 mb-2"
                                            >
                                                {isSubmitting ? 'APPROVING...' : '✓ APPROVE AI REPLY'}
                                            </button>
                                            <div className="text-center text-xs text-foreground/40 font-mono">or write custom reply below</div>
                                        </div>
                                    )}

                                    <textarea
                                        value={reply}
                                        onChange={(e) => setReply(e.target.value)}
                                        placeholder="Type your reply..."
                                        className="w-full bg-background border border-grid-line p-3 text-sm font-mono text-white placeholder:text-foreground/40 resize-none mb-2"
                                        rows={4}
                                    />
                                    <button
                                        onClick={handleReply}
                                        disabled={isSubmitting || !reply.trim()}
                                        className="w-full bg-accent/20 border border-accent text-accent px-4 py-2 text-sm font-mono hover:bg-accent/30 transition-colors disabled:opacity-50"
                                    >
                                        {isSubmitting ? 'SENDING...' : 'SEND CUSTOM REPLY'}
                                    </button>
                                </div>
                            )}

                            {selectedInquiry.status === 'answered' && (
                                <button
                                    onClick={() => handleClose(selectedInquiry.id)}
                                    className="w-full bg-background border border-grid-line text-foreground/80 px-4 py-2 text-sm font-mono hover:border-accent transition-colors"
                                >
                                    MARK AS CLOSED
                                </button>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full text-foreground/40 text-sm font-mono">
                        Select an inquiry to view details
                    </div>
                )}
            </div>
        </div>
    )
}
