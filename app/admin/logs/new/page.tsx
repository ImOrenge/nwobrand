
import LogEditor from "@/components/admin/LogEditor";

export default function NewLogPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4 text-sm text-gray-500">
                <a href="/admin/logs" className="hover:underline">← Back to Logs</a>
            </div>
            <LogEditor />
        </div>
    )
}
