'use client'

import { useEffect, useState } from 'react'
import type { AIPrompt } from '@/lib/inquiry-actions'
import {
    getAllPrompts,
    createPrompt,
    updatePrompt,
    deletePrompt,
    setActivePrompt
} from '@/lib/inquiry-actions'

export default function AIPromptManager() {
    const [prompts, setPrompts] = useState<AIPrompt[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [editingPrompt, setEditingPrompt] = useState<AIPrompt | null>(null)
    const [isCreating, setIsCreating] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        display_name: '',
        system_prompt: ''
    })

    useEffect(() => {
        loadPrompts()
    }, [])

    const loadPrompts = async () => {
        setIsLoading(true)
        const result = await getAllPrompts()
        if (result.prompts) {
            setPrompts(result.prompts)
        }
        setIsLoading(false)
    }

    const handleCreate = async () => {
        if (!formData.name || !formData.display_name || !formData.system_prompt) {
            alert('All fields are required')
            return
        }

        const result = await createPrompt(formData)
        if (result.success) {
            await loadPrompts()
            setIsCreating(false)
            setFormData({ name: '', display_name: '', system_prompt: '' })
            alert('Prompt created successfully!')
        } else {
            alert(`Error: ${result.error}`)
        }
    }

    const handleUpdate = async () => {
        if (!editingPrompt) return

        const result = await updatePrompt(editingPrompt.id, formData)
        if (result.success) {
            await loadPrompts()
            setEditingPrompt(null)
            setFormData({ name: '', display_name: '', system_prompt: '' })
            alert('Prompt updated successfully!')
        } else {
            alert(`Error: ${result.error}`)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this prompt?')) return

        const result = await deletePrompt(id)
        if (result.success) {
            await loadPrompts()
            alert('Prompt deleted successfully!')
        } else {
            alert(`Error: ${result.error}`)
        }
    }

    const handleSetActive = async (id: string) => {
        const result = await setActivePrompt(id)
        if (result.success) {
            await loadPrompts()
            alert('Active prompt updated!')
        } else {
            alert(`Error: ${result.error}`)
        }
    }

    const startEdit = (prompt: AIPrompt) => {
        setEditingPrompt(prompt)
        setFormData({
            name: prompt.name,
            display_name: prompt.display_name,
            system_prompt: prompt.system_prompt
        })
        setIsCreating(false)
    }

    const cancelEdit = () => {
        setEditingPrompt(null)
        setIsCreating(false)
        setFormData({ name: '', display_name: '', system_prompt: '' })
    }

    const startCreate = () => {
        setIsCreating(true)
        setEditingPrompt(null)
        setFormData({ name: '', display_name: '', system_prompt: '' })
    }

    const presetPrompts = [
        {
            name: 'professional',
            display_name: '전문적인 답변',
            system_prompt: 'You are a professional customer support AI for a digital archive platform. Respond in Korean with a formal, respectful tone (합니다/습니다 style). Be precise, informative, and helpful. Keep responses concise but thorough.'
        },
        {
            name: 'friendly',
            display_name: '친절한 AI',
            system_prompt: 'You are a friendly and approachable customer support AI. Respond in Korean with a warm, conversational tone using 요 language style. Be empathetic and understanding. Simplify technical terms and use encouraging expressions.'
        },
        {
            name: 'concise',
            display_name: '간결한 답변',
            system_prompt: 'You are a concise customer support AI. Respond in Korean with very brief, direct answers. Get straight to the point. Maximum 2-3 sentences. No unnecessary pleasantries.'
        }
    ]

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-foreground/40 font-mono text-sm">Loading prompts...</div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-white font-mono">AI PROMPT MANAGER</h1>
                    <p className="text-sm text-foreground/60 font-mono mt-1">
                        Manage AI personas and system prompts
                    </p>
                </div>
                <button
                    onClick={startCreate}
                    className="bg-accent/20 border border-accent text-accent px-6 py-2 font-mono text-sm hover:bg-accent/30 transition-colors"
                >
                    + NEW PROMPT
                </button>
            </div>

            {/* Create/Edit Form */}
            {(isCreating || editingPrompt) && (
                <div className="border border-accent bg-accent/5 p-6 space-y-4">
                    <h3 className="text-lg font-mono text-accent">
                        {isCreating ? 'CREATE NEW PROMPT' : 'EDIT PROMPT'}
                    </h3>

                    {/* Preset Templates */}
                    {isCreating && (
                        <div>
                            <label className="text-xs font-mono text-foreground/60 block mb-2">
                                Or start with a preset:
                            </label>
                            <div className="grid grid-cols-3 gap-2">
                                {presetPrompts.map(preset => (
                                    <button
                                        key={preset.name}
                                        onClick={() => setFormData(preset)}
                                        className="bg-background border border-grid-line text-foreground/80 px-4 py-2 text-xs font-mono hover:border-accent transition-colors"
                                    >
                                        {preset.display_name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="text-xs font-mono text-foreground/60 block mb-1">
                            Name (Internal ID, lowercase, no spaces)
                        </label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                            placeholder="e.g., technical-support"
                            className="w-full bg-background border border-grid-line px-3 py-2 text-sm font-mono text-white placeholder:text-foreground/40"
                            disabled={!!editingPrompt}
                        />
                    </div>

                    <div>
                        <label className="text-xs font-mono text-foreground/60 block mb-1">
                            Display Name
                        </label>
                        <input
                            type="text"
                            value={formData.display_name}
                            onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                            placeholder="e.g., 기술지원 전문가"
                            className="w-full bg-background border border-grid-line px-3 py-2 text-sm font-mono text-white placeholder:text-foreground/40"
                        />
                    </div>

                    <div>
                        <label className="text-xs font-mono text-foreground/60 block mb-1">
                            System Prompt
                        </label>
                        <textarea
                            value={formData.system_prompt}
                            onChange={(e) => setFormData({ ...formData, system_prompt: e.target.value })}
                            placeholder="You are a helpful AI assistant..."
                            className="w-full bg-background border border-grid-line px-3 py-3 text-sm font-mono text-white placeholder:text-foreground/40 resize-none"
                            rows={8}
                        />
                        <div className="text-xs text-foreground/40 font-mono mt-1">
                            {formData.system_prompt.length} characters
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={isCreating ? handleCreate : handleUpdate}
                            className="flex-1 bg-accent/20 border border-accent text-accent px-4 py-2 text-sm font-mono hover:bg-accent/30 transition-colors"
                        >
                            {isCreating ? 'CREATE' : 'UPDATE'}
                        </button>
                        <button
                            onClick={cancelEdit}
                            className="flex-1 bg-background border border-grid-line text-foreground/80 px-4 py-2 text-sm font-mono hover:border-accent transition-colors"
                        >
                            CANCEL
                        </button>
                    </div>
                </div>
            )}

            {/* Prompts List */}
            <div className="space-y-3">
                {prompts.length === 0 ? (
                    <div className="text-center text-foreground/40 font-mono text-sm py-12 border border-dashed border-grid-line">
                        No prompts found. Create your first prompt to get started.
                    </div>
                ) : (
                    prompts.map(prompt => (
                        <div
                            key={prompt.id}
                            className={`border p-4 transition-colors ${prompt.is_active
                                ? 'border-accent bg-accent/10'
                                : 'border-grid-line bg-sub-layer/30 hover:border-accent/50'
                                }`}
                        >
                            <div className="flex justify-between items-start mb-3">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-1">
                                        <h3 className="text-lg font-mono text-white">{prompt.display_name}</h3>
                                        {prompt.is_active && (
                                            <span className="bg-accent/20 border border-accent text-accent px-2 py-0.5 text-xs font-mono rounded">
                                                ACTIVE
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-foreground/60 font-mono">
                                        ID: {prompt.name}
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    {!prompt.is_active && (
                                        <button
                                            onClick={() => handleSetActive(prompt.id)}
                                            className="bg-accent/20 border border-accent text-accent px-3 py-1 text-xs font-mono hover:bg-accent/30 transition-colors"
                                        >
                                            SET ACTIVE
                                        </button>
                                    )}
                                    <button
                                        onClick={() => startEdit(prompt)}
                                        className="bg-background border border-grid-line text-foreground/80 px-3 py-1 text-xs font-mono hover:border-accent transition-colors"
                                    >
                                        EDIT
                                    </button>
                                    <button
                                        onClick={() => handleDelete(prompt.id)}
                                        className="bg-red-500/20 border border-red-500 text-red-400 px-3 py-1 text-xs font-mono hover:bg-red-500/30 transition-colors"
                                    >
                                        DELETE
                                    </button>
                                </div>
                            </div>

                            <div className="bg-background/50 border border-grid-line p-3">
                                <p className="text-xs text-foreground/70 font-mono whitespace-pre-wrap">
                                    {prompt.system_prompt}
                                </p>
                            </div>

                            <div className="mt-2 flex justify-between text-xs text-foreground/40 font-mono">
                                <span>Created: {new Date(prompt.created_at).toLocaleString()}</span>
                                <span>Updated: {new Date(prompt.updated_at).toLocaleString()}</span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}
