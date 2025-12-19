
'use server'

import { createAdminClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createLog(formData: FormData) {
    const supabase = await createAdminClient()

    const title = formData.get('title') as string
    const slug = formData.get('slug') as string

    if (!title || !slug) return { error: 'Title and Slug are required' }

    // Parse tags if present
    const tagsString = formData.get('tags') as string
    const tags = tagsString ? tagsString.split(',').map(t => t.trim()).filter(Boolean) : []

    // Parse TOC (could be string or JSON)
    const tocValue = formData.get('toc') as string
    let toc = null
    if (tocValue) {
        try {
            toc = JSON.parse(tocValue)
        } catch {
            // If JSON parse fails, treat as array of strings
            toc = tocValue.split('\n').map(t => t.trim()).filter(Boolean)
        }
    }

    // Parse fragments if present
    const fragmentsValue = formData.get('fragments') as string
    let fragments = {}
    if (fragmentsValue) {
        try {
            fragments = JSON.parse(fragmentsValue)
        } catch {
            console.error('Failed to parse fragments JSON')
        }
    }

    const { data, error } = await supabase
        .from('logs')
        .insert([{
            title,
            subtitle: formData.get('subtitle') as string || null,
            slug,
            status: 'draft',
            excerpt: formData.get('excerpt') as string || null,
            toc,
            body_md: formData.get('body_md') as string || null,
            fragments,
            tags,
            price_krw: parseInt(formData.get('price_krw') as string) || 9900,
            access_url: formData.get('access_url') as string || null,
            cover_image_url: formData.get('cover_image_url') as string || null,
        }])
        .select()
        .single()

    if (error) {
        console.error('Supabase insert error:', error)
        return { error: error.message }
    }

    console.log('✅ Log created successfully:', data.id)
    revalidatePath('/admin/logs')

    // Return the created log data instead of redirect
    // Client will handle navigation
    return { success: true, log: data }
}

export async function updateLog(id: string, prevState: any, formData: FormData) {
    const supabase = await createAdminClient()

    // Parse tags if present
    const tagsString = formData.get('tags') as string
    const tags = tagsString ? tagsString.split(',').map(t => t.trim()).filter(Boolean) : []

    // Parse TOC (could be string or JSON)
    const tocValue = formData.get('toc') as string
    let toc = null
    if (tocValue) {
        try {
            toc = JSON.parse(tocValue)
        } catch {
            // If JSON parse fails, treat as array of strings
            toc = tocValue.split('\n').map(t => t.trim()).filter(Boolean)
        }
    }

    // Parse fragments if present
    const fragmentsValue = formData.get('fragments') as string
    let fragments = {}
    if (fragmentsValue) {
        try {
            fragments = JSON.parse(fragmentsValue)
        } catch {
            console.error('Failed to parse fragments JSON')
        }
    }

    const updates = {
        title: formData.get('title') as string,
        subtitle: formData.get('subtitle') as string || null,
        slug: formData.get('slug') as string,
        excerpt: formData.get('excerpt') as string || null,
        price_krw: parseInt(formData.get('price_krw') as string) ?? 9900,
        status: formData.get('status') as string,
        access_url: formData.get('access_url') as string || null,
        cover_image_url: formData.get('cover_image_url') as string || null,
        toc,
        body_md: formData.get('body_md') as string || null,
        fragments,
        tags,
        updated_at: new Date().toISOString(),
        published_at: formData.get('status') === 'published' ? new Date().toISOString() : null
    }

    console.log('💾 Server Action - updateLog - updates object:', {
        id,
        price_krw: updates.price_krw,
        title: updates.title,
        slug: updates.slug
    })

    const { error } = await supabase
        .from('logs')
        .update(updates)
        .eq('id', id)

    if (error) {
        console.error('Supabase update error:', error)
        return { error: error.message }
    }

    console.log('✅ Log updated successfully:', id)
    revalidatePath('/admin/logs')
    revalidatePath('/logs')
    revalidatePath(`/logs/${updates.slug}`)

    return { success: true }
}

export async function deleteLog(id: string) {
    const supabase = await createAdminClient()

    const { error } = await supabase
        .from('logs')
        .delete()
        .eq('id', id)

    if (error) return { error: error.message }

    revalidatePath('/admin/logs')
    return { success: true }
}
