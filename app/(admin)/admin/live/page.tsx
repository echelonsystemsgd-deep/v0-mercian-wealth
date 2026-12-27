import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { isAuthorizedAdminEmail } from '@/lib/admin-auth'
import { getLiveViewSnapshot } from '@/lib/live-view-data'
import { LiveViewClient } from '@/components/admin/live-view/live-view-client'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function AdminLiveViewPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login?redirect=/admin/live')

  const db = supabaseAdmin || supabase
  const { data: profile } = await db
    .from('profiles')
    .select('role, is_suspended')
    .eq('id', user.id)
    .maybeSingle()

  const isAdmin = profile?.role === 'admin' || isAuthorizedAdminEmail(user.email)
  if (!isAdmin || profile?.is_suspended) redirect('/unauthorized')

  const initial = await getLiveViewSnapshot(db)
  return <LiveViewClient initial={initial} />
}
