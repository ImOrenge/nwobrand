'use client'

import { createLog, updateLog, deleteLog } from '@/lib/actions'
import { useRouter } from 'next/navigation'
import { useState, useMemo, useTransition } from 'react'
import { normalizeToc, parseBodyMdToFragments, compileBodyMd } from '@/lib/admin/log-utils'
import type { TocItem, FragmentMap } from '@/lib/admin/log-types'
import { LogFragmentsEditor } from './LogFragmentsEditor'

export default function LogEditor({ log }: { log?: any }) {
    const router = useRouter()
    const [isPending, startTransition] = useTransition()
    const isNew = !log

    // Form field states (controlled components)
    const [title, setTitle] = useState(log?.title || '')
    const [subtitle, setSubtitle] = useState(log?.subtitle || '')
    const [slug, setSlug] = useState(log?.slug || '')
    const [excerpt, setExcerpt] = useState(log?.excerpt || '')
    const [priceKrw, setPriceKrw] = useState(log?.price_krw || 9900)
    const [accessUrl, setAccessUrl] = useState(log?.access_url || '')
    const [coverImageUrl, setCoverImageUrl] = useState(log?.cover_image_url || '')
    const [tags, setTags] = useState(Array.isArray(log?.tags) ? log.tags.join(', ') : '')
    const [status, setStatus] = useState(log?.status || 'draft')

    // Fragment-based editing state
    const normalizedToc = useMemo(() => normalizeToc(log?.toc ?? []), [log?.toc])
    const initialFragments = useMemo(
        () => log?.body_md ? parseBodyMdToFragments(normalizedToc, log.body_md) : {},
        [normalizedToc, log?.body_md]
    )
    const [tocItems, setTocItems] = useState<TocItem[]>(normalizedToc)
    const [fragments, setFragments] = useState<FragmentMap>(initialFragments)

    function handleFragmentsChange(newToc: TocItem[], newFragments: FragmentMap) {
        setTocItems(newToc)
        setFragments(newFragments)
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        console.log('🟢 handleSubmit called')

        // Create FormData from form fields
        const formData = new FormData()
        formData.set('title', title)
        formData.set('subtitle', subtitle)
        formData.set('slug', slug)
        formData.set('excerpt', excerpt)
        formData.set('tags', tags)
        formData.set('price_krw', String(priceKrw))
        formData.set('access_url', accessUrl)
        formData.set('cover_image_url', coverImageUrl)
        formData.set('status', status)

        // Add compiled body_md and toc
        const bodyMd = compileBodyMd(tocItems, fragments)
        formData.set('body_md', bodyMd)
        formData.set('toc', JSON.stringify(tocItems))

        console.log('📦 FormData prepared:', {
            title,
            slug,
            tocItemsCount: tocItems.length,
            bodyMdLength: bodyMd.length,
        })

        startTransition(async () => {
            try {
                console.log('🚀 Calling Server Action...')
                let result
                if (isNew) {
                    result = await createLog(formData)
                } else {
                    result = await updateLog(log.id, null, formData)
                }
                console.log('✅ Server Action completed', result)

                // Handle navigation based on result
                if (result && 'log' in result && result.log) {
                    console.log('🔄 Navigating to logs list')
                    router.push('/admin/logs')
                } else if (result && 'error' in result) {
                    console.error('Server returned error:', result.error)
                    alert(`Error: ${result.error}`)
                } else if (result && 'success' in result) {
                    console.log('Update successful')
                    router.refresh()
                }
            } catch (error) {
                console.error('❌ Form submission error:', error)
                alert(`Error: ${error}`)
            }
        })
    }

    const handleDelete = async () => {
        console.log('🗑️ handleDelete called')
        const confirmed = window.confirm('Delete this log permanently?')
        console.log('🤔 Confirm result:', confirmed, typeof confirmed)
        if (confirmed) {
            console.log('✅ User confirmed delete')
            startTransition(async () => {
                console.log('🔄 Starting delete transition...')
                try {
                    const result = await deleteLog(log.id)
                    console.log('📥 Delete result:', result)
                    if (result && 'success' in result) {
                        console.log('✅ Delete successful, redirecting to logs list')
                        window.location.href = '/admin/logs'
                    } else if (result && 'error' in result) {
                        console.error('Delete error:', result.error)
                        alert(`Failed to delete: ${result.error}`)
                    } else {
                        console.error('Unexpected result:', result)
                    }
                } catch (error) {
                    console.error('❌ Delete exception:', error)
                    alert(`Delete failed: ${error}`)
                }
            })
        } else {
            console.log('❌ User cancelled delete')
        }
    }

    return (
        <div className="max-w-6xl mx-auto bg-white border border-gray-200 rounded-lg shadow-sm">
            <form onSubmit={handleSubmit}>
                <div className="p-6 space-y-6">

                    {/* Header */}
                    <div className="flex justify-between items-start border-b border-gray-100 pb-6">
                        <div>
                            <h2 className="text-xl font-bold">{isNew ? 'New Log' : 'Edit Log'}</h2>
                            <p className="text-sm text-gray-500 mt-1">UUID: {log?.id || 'New'}</p>
                        </div>
                        {/* Status & Actions */}
                        {!isNew && (
                            <div className="flex gap-2">
                                <select
                                    name="status"
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    className="border border-gray-300 rounded px-3 py-1 text-sm bg-gray-50 uppercase font-bold"
                                >
                                    <option value="draft">Draft</option>
                                    <option value="published">Published</option>
                                    <option value="archived">Archived</option>
                                </select>

                                <button type="submit" disabled={isPending} className="bg-blue-600 text-white px-4 py-2 rounded font-bold hover:bg-blue-700 disabled:opacity-50">
                                    {isPending ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Main Fields */}
                    <div className="grid grid-cols-2 gap-6">
                        <div className="col-span-2 md:col-span-1 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Title</label>
                                <input
                                    name="title"
                                    type="text"
                                    required
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-900"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Subtitle</label>
                                <input
                                    name="subtitle"
                                    type="text"
                                    value={subtitle}
                                    onChange={(e) => setSubtitle(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-900"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Slug (URL)</label>
                                <input
                                    name="slug"
                                    type="text"
                                    required
                                    value={slug}
                                    onChange={(e) => setSlug(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm font-mono bg-gray-50"
                                />
                            </div>
                        </div>
                        <div className="col-span-2 md:col-span-1 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Price (KRW)</label>
                                <input
                                    name="price_krw"
                                    type="number"
                                    value={priceKrw}
                                    onChange={(e) => setPriceKrw(parseInt(e.target.value) || 0)}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-900"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Access URL</label>
                                <input
                                    name="access_url"
                                    type="text"
                                    value={accessUrl}
                                    onChange={(e) => setAccessUrl(e.target.value)}
                                    placeholder="https://..."
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm font-mono text-blue-600"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Cover Image URL</label>
                                <input
                                    name="cover_image_url"
                                    type="text"
                                    value={coverImageUrl}
                                    onChange={(e) => setCoverImageUrl(e.target.value)}
                                    placeholder="https://..."
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm font-mono text-blue-600"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Content Fields */}
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Excerpt (Preview)</label>
                            <textarea
                                name="excerpt"
                                rows={2}
                                value={excerpt}
                                onChange={(e) => setExcerpt(e.target.value)}
                                className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-900"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Tags (comma-separated)</label>
                            <input
                                name="tags"
                                type="text"
                                value={tags}
                                onChange={(e) => setTags(e.target.value)}
                                placeholder="tag1, tag2, tag3"
                                className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-900"
                            />
                        </div>

                        {/* Fragment-based editor */}
                        <div className="pt-4">
                            <div className="flex justify-between items-center mb-3">
                                <label className="block text-sm font-bold text-gray-700">Fragments</label>
                                <p className="text-xs text-gray-500">TOC와 본문을 Fragment 단위로 관리 — body_md는 자동 생성됨</p>
                            </div>
                            <LogFragmentsEditor
                                initialToc={tocItems}
                                initialFragments={fragments}
                                onChange={(newToc, newFragments) => handleFragmentsChange(newToc, newFragments)}
                            />
                        </div>
                    </div>

                    {/* Creation Actions */}
                    {isNew && (
                        <div className="pt-6 border-t border-gray-100">
                            <button type="submit" disabled={isPending} className="w-full bg-blue-600 text-white py-3 rounded font-bold hover:bg-blue-700 disabled:opacity-50">
                                {isPending ? 'Creating...' : 'Create Draft'}
                            </button>
                        </div>
                    )}
                </div>
            </form>

            {/* Delete Zone */}
            {!isNew && (
                <div className="bg-red-50 p-6 border-t border-red-100 rounded-b-lg">
                    <div className="flex justify-between items-center">
                        <div>
                            <h4 className="text-red-800 font-bold text-sm">Danger Zone</h4>
                            <p className="text-red-600 text-xs">This action cannot be undone.</p>
                        </div>
                        <button
                            onClick={handleDelete}
                            className="px-4 py-2 border border-red-200 bg-white text-red-600 text-sm font-bold rounded hover:bg-red-50"
                        >
                            Delete Log
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
