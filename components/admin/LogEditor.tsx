'use client'

import { createLog, updateLog, deleteLog } from '@/lib/actions'
import { useRouter } from 'next/navigation'
import { useState, useMemo, useTransition } from 'react'
import { normalizeToc, parseBodyMdToFragments, exportLogToJson, importLogFromJson, validateLogJson, tagsToString, parseTags } from '@/lib/admin/log-utils'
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
    const [priceKrw, setPriceKrw] = useState(log?.price_krw ?? 9900)
    const [isFree, setIsFree] = useState((log?.price_krw ?? 9900) === 0)
    const [accessUrl, setAccessUrl] = useState(log?.access_url || '')
    const [coverImageUrl, setCoverImageUrl] = useState(log?.cover_image_url || '')
    const [tags, setTags] = useState(Array.isArray(log?.tags) ? log.tags.join(', ') : '')
    const [status, setStatus] = useState(log?.status || 'draft')
    const [bodyMd, setBodyMd] = useState(log?.body_md || '')
    const [sendSignal, setSendSignal] = useState(false)
    const [signalMessage, setSignalMessage] = useState('')

    // Fragment-based editing state (for TOC)
    const normalizedToc = useMemo(() => normalizeToc(log?.toc ?? []), [log?.toc])
    const [tocItems, setTocItems] = useState<TocItem[]>(normalizedToc)

    // Load fragments directly from DB
    const initialFragments = useMemo(() => {
        return log?.fragments || {};
    }, [log?.fragments]);

    const [fragments, setFragments] = useState<FragmentMap>(initialFragments)

    function handleFragmentsChange(newToc: TocItem[], newFragments: FragmentMap) {
        console.log('🔄 handleFragmentsChange called');
        console.log('  newToc:', newToc);
        console.log('  newFragments:', newFragments);

        setTocItems(newToc)
        setFragments(newFragments)
        // NOTE: Do NOT update bodyMd here - bodyMd is for preview content only
        // Fragments are saved separately to DB.fragments field

        console.log('  ✅ States updated');
    }

    function handleExportJson() {
        if (typeof window === 'undefined') return

        try {
            const formData = {
                title,
                subtitle: subtitle || '',
                slug,
                status,
                excerpt: excerpt || '',
                tags: parseTags(tags),
                tocItems,
                fragments,
                bodyMd,
                priceKrw,
                accessUrl: accessUrl || '',
                coverImageUrl: coverImageUrl || '',
            }

            const jsonString = exportLogToJson(formData)
            const blob = new Blob([jsonString], { type: 'application/json' })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.download = `log-${slug || 'untitled'}-${Date.now()}.json`
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            URL.revokeObjectURL(url)

            alert('JSON 파일이 다운로드되었습니다.')
        } catch (e: any) {
            alert(`Export 실패: ${e?.message || 'Unknown error'}`)
        }
    }

    function handleImportJson(event: React.ChangeEvent<HTMLInputElement>) {
        if (typeof window === 'undefined') return

        const file = event.target.files?.[0]
        if (!file) return

        const reader = new FileReader()
        reader.onload = (e) => {
            try {
                const jsonString = e.target?.result as string
                const parsed = JSON.parse(jsonString)

                // Validate JSON structure
                const validation = validateLogJson(parsed)
                if (!validation.valid) {
                    alert(`유효하지 않은 JSON: ${validation.error}`)
                    return
                }

                // Import data
                const imported = importLogFromJson(jsonString)

                // Make slug unique by appending timestamp to avoid duplicate constraint errors
                const uniqueSlug = `${imported.slug}-${Date.now()}`

                // Update all form states
                setTitle(imported.title);
                setSubtitle(imported.subtitle);
                setSlug(uniqueSlug); // Use unique slug
                setStatus(imported.status);
                setExcerpt(imported.excerpt);
                setTags(tagsToString(imported.tags));
                setTocItems(imported.tocItems);
                setFragments(imported.fragments);

                // Import bodyMd directly - it's user-written preview content, not auto-generated
                setBodyMd(imported.bodyMd);
                console.log('📝 Imported bodyMd:', imported.bodyMd.substring(0, 200));

                setPriceKrw(imported.priceKrw);
                setAccessUrl(imported.accessUrl);
                setCoverImageUrl(imported.coverImageUrl);

                alert('JSON 데이터를 성공적으로 불러왔습니다.');
            } catch (e: any) {
                alert(`Import 실패: ${e?.message || 'Invalid JSON file'}`)
            }
        }
        reader.readAsText(file)

        // Reset file input
        event.target.value = ''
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

        // Add body_md (preview) and toc
        formData.set('body_md', bodyMd)
        formData.set('toc', JSON.stringify(tocItems))
        formData.set('fragments', JSON.stringify(fragments))

        console.log('📦 FormData prepared:', {
            title,
            slug,
            price_krw: priceKrw,
            isFree,
            tocItemsCount: tocItems.length,
            bodyMdLength: bodyMd.length,
            bodyMdPreview: bodyMd.substring(0, 300),
            fragmentsCount: Object.keys(fragments).length,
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
                    // Send SIGNAL email if checkbox is checked and status is published
                    if (sendSignal && status === 'published') {
                        try {
                            setSignalMessage('Sending SIGNAL emails...')
                            const signalRes = await fetch('/api/mail/signal', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                    slug,
                                    title,
                                    logId: (result as any).log.id
                                })
                            })
                            const signalData = await signalRes.json()
                            if (signalRes.ok) {
                                setSignalMessage(`✅ SIGNAL sent to ${signalData.sent} subscribers`)
                            } else {
                                setSignalMessage(`⚠️ Email send failed: ${signalData.error}`)
                            }
                            // Show message for 2 seconds before redirect
                            await new Promise(resolve => setTimeout(resolve, 2000))
                        } catch (err) {
                            console.error('Failed to send SIGNAL:', err)
                            setSignalMessage('⚠️ Email send failed')
                            await new Promise(resolve => setTimeout(resolve, 2000))
                        }
                    }
                    console.log('🔄 Navigating to logs list')
                    router.push('/admin/logs')
                } else if (result && 'error' in result) {
                    console.error('Server returned error:', result.error)
                    alert(`Error: ${result.error}`)
                } else if (result && 'success' in result) {
                    // Send SIGNAL email if checkbox is checked and status is published
                    if (sendSignal && status === 'published' && log?.id) {
                        try {
                            setSignalMessage('Sending SIGNAL emails...')
                            const signalRes = await fetch('/api/mail/signal', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                    slug,
                                    title,
                                    logId: log.id
                                })
                            })
                            const signalData = await signalRes.json()
                            if (signalRes.ok) {
                                setSignalMessage(`✅ SIGNAL sent to ${signalData.sent} subscribers`)
                            } else {
                                setSignalMessage(`⚠️ Email send failed: ${signalData.error}`)
                            }
                            await new Promise(resolve => setTimeout(resolve, 2000))
                        } catch (err) {
                            console.error('Failed to send SIGNAL:', err)
                            setSignalMessage('⚠️ Email send failed')
                            await new Promise(resolve => setTimeout(resolve, 2000))
                        }
                    }
                    console.log('Update successful - redirecting to logs list')
                    router.push('/admin/logs')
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
                            {signalMessage && (
                                <p className="text-xs text-blue-600 mt-2 font-mono">
                                    {signalMessage}
                                </p>
                            )}
                        </div>
                        {/* Status & Actions */}
                        {!isNew && (
                            <div className="flex gap-2">
                                <select
                                    name="status"
                                    value={status}
                                    onChange={(e) => {
                                        const newStatus = e.target.value
                                        setStatus(newStatus)
                                        // Auto-check sendSignal when changing to published
                                        if (newStatus === 'published' && log?.status !== 'published') {
                                            setSendSignal(true)
                                        }
                                    }}
                                    className="border border-gray-300 rounded px-3 py-1 text-sm bg-gray-50 uppercase font-bold"
                                >
                                    <option value="draft">Draft</option>
                                    <option value="published">Published</option>
                                    <option value="archived">Archived</option>
                                </select>

                                {status === 'published' && (
                                    <label className="flex items-center gap-2 ml-4">
                                        <input
                                            type="checkbox"
                                            checked={sendSignal}
                                            onChange={(e) => setSendSignal(e.target.checked)}
                                            className="w-4 h-4 text-blue-600 border-gray-300 rounded"
                                        />
                                        <span className="text-xs text-gray-600">
                                            Send SIGNAL to subscribers
                                        </span>
                                    </label>
                                )}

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
                                <div className="flex items-center gap-3 mb-2">
                                    <input
                                        type="checkbox"
                                        id="is-free"
                                        checked={isFree}
                                        onChange={(e) => {
                                            const checked = e.target.checked;
                                            console.log('🔵 FREE checkbox changed:', { checked, currentPriceKrw: priceKrw });
                                            setIsFree(checked);
                                            if (checked) {
                                                console.log('✅ Setting price to 0');
                                                setPriceKrw(0);
                                            } else {
                                                console.log('💰 Setting price to 9900');
                                                setPriceKrw(9900);
                                            }
                                            console.log('📝 After update - isFree:', checked, 'priceKrw will be:', checked ? 0 : 9900);
                                        }}
                                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                    />
                                    <label htmlFor="is-free" className="text-sm font-bold text-gray-700 cursor-pointer">
                                        FREE (무료)
                                    </label>
                                </div>

                                <label className="block text-sm font-bold text-gray-700 mb-1">Price (KRW)</label>
                                <input
                                    name="price_krw"
                                    type="number"
                                    value={priceKrw}
                                    onChange={(e) => setPriceKrw(parseInt(e.target.value) || 0)}
                                    disabled={isFree}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-900 disabled:bg-gray-100 disabled:text-gray-500"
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

                        {/* Body Markdown (Preview Content) */}
                        <div>
                            <div className="flex justify-between items-center mb-1">
                                <label className="block text-sm font-bold text-gray-700">Body (Markdown Preview)</label>
                                <span className="text-xs text-gray-500">공개 페이지 CONTENT_PREVIEW 섹션에 표시됨</span>
                            </div>
                            <textarea
                                name="body_md"
                                rows={16}
                                value={bodyMd}
                                onChange={(e) => setBodyMd(e.target.value)}
                                placeholder="# Opening Record&#10;&#10;이 글은 설명을 위해 쓰이지 않았다.&#10;정반합을 이해시키기 위한 기록도 아니다.&#10;다만 반복되는 패턴이 관측되었다.&#10;&#10;## Fragmented Context&#10;&#10;정치에서 대립은 자주 등장한다..."
                                className="w-full border border-gray-300 rounded px-3 py-2 text-sm font-mono text-gray-900 leading-relaxed"
                            />
                        </div>

                        {/* JSON Import/Export Section */}
                        <div className="mt-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
                            <div className="mb-3 flex items-center justify-between">
                                <div className="text-sm font-bold text-gray-700">JSON Import/Export</div>
                                <div className="text-xs text-gray-500">폼 데이터 백업 및 불러오기</div>
                            </div>
                            <div className="flex flex-wrap gap-3 mb-3">
                                <button
                                    type="button"
                                    onClick={handleExportJson}
                                    className="border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 rounded hover:bg-gray-50"
                                >
                                    📥 Export JSON
                                </button>
                                <button
                                    type="button"
                                    onClick={() => document.getElementById('json-file-input')?.click()}
                                    className="border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 rounded hover:bg-gray-50"
                                >
                                    📤 Import from File
                                </button>
                                <input
                                    id="json-file-input"
                                    type="file"
                                    accept=".json,application/json"
                                    onChange={handleImportJson}
                                    className="hidden"
                                />
                            </div>

                            {/* Paste JSON Section */}
                            <div className="mt-4 pt-4 border-t border-gray-300">
                                <label className="block text-xs font-bold text-gray-600 mb-2">
                                    또는 JSON 코드를 직접 붙여넣기:
                                </label>
                                <textarea
                                    id="json-paste-area"
                                    placeholder='{"title": "...", "tocItems": [...], ...}'
                                    className="w-full h-32 px-3 py-2 border border-gray-300 rounded bg-white text-sm font-mono text-gray-900 resize-y focus:outline-none focus:border-blue-500"
                                />
                                <button
                                    type="button"
                                    onClick={() => {
                                        const textarea = document.getElementById('json-paste-area') as HTMLTextAreaElement;
                                        const jsonString = textarea?.value?.trim();
                                        if (!jsonString) {
                                            alert('JSON 코드를 입력해주세요.');
                                            return;
                                        }

                                        try {
                                            const parsed = JSON.parse(jsonString);

                                            // Validate JSON structure
                                            const validation = validateLogJson(parsed);
                                            if (!validation.valid) {
                                                alert(`유효하지 않은 JSON: ${validation.error}`);
                                                return;
                                            }

                                            // Import data
                                            const imported = importLogFromJson(jsonString);

                                            // Make slug unique by appending timestamp
                                            const uniqueSlug = `${imported.slug}-${Date.now()}`;

                                            // Update all form states
                                            setTitle(imported.title);
                                            setSubtitle(imported.subtitle);
                                            setSlug(uniqueSlug);
                                            setStatus(imported.status);
                                            setExcerpt(imported.excerpt);
                                            setTags(tagsToString(imported.tags));
                                            setTocItems(imported.tocItems);
                                            setFragments(imported.fragments);

                                            // Import bodyMd directly - it's user-written preview content, not auto-generated
                                            setBodyMd(imported.bodyMd);
                                            console.log('📝 Imported bodyMd:', imported.bodyMd.substring(0, 200));

                                            setPriceKrw(imported.priceKrw);
                                            setAccessUrl(imported.accessUrl);
                                            setCoverImageUrl(imported.coverImageUrl);

                                            // Clear textarea
                                            textarea.value = '';

                                            alert('JSON 데이터를 성공적으로 불러왔습니다.');
                                        } catch (e: any) {
                                            alert(`Import 실패: ${e?.message || 'Invalid JSON format'}`);
                                        }
                                    }}
                                    className="mt-2 border border-blue-500 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 rounded hover:bg-blue-100"
                                >
                                    📋 Paste & Import
                                </button>
                            </div>
                        </div>

                        {/* Fragment-based editor */}
                        <div className="pt-4">
                            <div className="flex justify-between items-center mb-3">
                                <label className="block text-sm font-bold text-gray-700">Fragments (TOC)</label>
                                <p className="text-xs text-gray-500">공개 페이지 FRAGMENT_LIST 어코디언에 표시됨</p>
                            </div>
                            <LogFragmentsEditor
                                key={JSON.stringify({ toc: tocItems, frags: fragments })}
                                initialToc={tocItems}
                                initialFragments={fragments}
                                onChange={handleFragmentsChange}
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
