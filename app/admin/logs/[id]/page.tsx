
import { createAdminClient } from "@/lib/supabase/server";
import LogEditor from "@/components/admin/LogEditor";
import { notFound } from "next/navigation";

interface EditLogProps {
    params: Promise<{ id: string }>;
}

export default async function EditLogPage({ params }: EditLogProps) {
    const { id } = await params;
    const supabase = await createAdminClient();
    const { data: log, error } = await supabase.from('logs').select('*').eq('id', id).single();

    if (error || !log) {
        notFound();
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4 text-sm text-gray-500">
                <a href="/admin/logs" className="hover:underline">← Back to Logs</a>
            </div>
            <LogEditor log={log} />
        </div>
    )
}
