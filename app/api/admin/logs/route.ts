import { createAdminClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
    const supabase = await createAdminClient();
    const { data, error } = await supabase
        .from("logs")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
}

export async function POST(request: Request) {
    const supabase = await createAdminClient();
    const json = await request.json();

    // MVP Validation
    if (!json.title || !json.slug) {
        return NextResponse.json({ error: "Title and slug are required" }, { status: 400 });
    }

    const finalStatus = json.status || 'draft';
    const { data, error } = await supabase
        .from("logs")
        .insert([{
            title: json.title,
            slug: json.slug,
            subtitle: json.subtitle,
            status: finalStatus,
            excerpt: json.excerpt,
            toc: json.toc,
            body_md: json.body_md,
            tags: json.tags,
            price_krw: json.price_krw || 9900,
            access_url: json.access_url,
            cover_image_url: json.cover_image_url,
            published_at: finalStatus === 'published'
                ? (json.published_at || new Date().toISOString())
                : null
        }])
        .select()
        .single();

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ log: data });
}

export async function PATCH(request: Request) {
    const supabase = await createAdminClient();
    const json = await request.json();

    if (!json.id) {
        return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    // Fetch current log to check existing published_at
    const { data: currentLog } = await supabase
        .from("logs")
        .select("published_at")
        .eq("id", json.id)
        .single();

    // Determine published_at value based on status transition
    let publishedAt = currentLog?.published_at || null;

    if (json.status === 'published') {
        // If transitioning to published and no published_at exists, set it now
        if (!publishedAt && !json.published_at) {
            publishedAt = new Date().toISOString();
        } else if (json.published_at) {
            // Use explicitly provided published_at
            publishedAt = json.published_at;
        }
        // Otherwise keep existing publishedAt
    }
    // For draft/archived status, preserve existing published_at (historical record)

    const { data, error } = await supabase
        .from("logs")
        .update({
            ...json,
            updated_at: new Date().toISOString(),
            published_at: publishedAt
        })
        .eq("id", json.id)
        .select()
        .single();

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ log: data });
}

/**
 * DELETE endpoint - Soft delete a log
 * Sets deleted_at timestamp instead of actually deleting the record
 * This preserves purchased user access while hiding the log from public view
 */
export async function DELETE(request: Request) {
    const supabase = await createAdminClient();

    // Get ID from query params
    const url = new URL(request.url);
    const id = url.searchParams.get("id");

    if (!id) {
        return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    // Soft delete: Set deleted_at instead of actually deleting
    const { data, error } = await supabase
        .from("logs")
        .update({
            deleted_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        })
        .eq("id", id)
        .select()
        .single();

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
        message: "Log soft-deleted successfully",
        log: data
    });
}
