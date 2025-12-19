import { createClient } from '@/lib/supabase/server'
import { isAdmin } from '@/lib/is-admin'
import SystemBarClient from './SystemBarClient'

export default async function SystemBar() {
    const supabase = await createClient()
    const { data: { session } } = await supabase.auth.getSession()
    const isAdminUser = await isAdmin()

    return <SystemBarClient session={session} isAdminUser={isAdminUser} />
}
