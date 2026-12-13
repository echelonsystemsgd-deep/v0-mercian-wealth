import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { isAuthorizedAdminEmail } from '@/lib/admin-auth'
import { getHistoricalLeadStatusBaseline } from '@/lib/historical-lead-metrics'
import { LeadsLedgerClient } from './leads-ledger-client'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function LeadsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login?redirect=/admin/leads')
  }

  const db = supabaseAdmin || supabase
  const { data: profile } = await db
    .from('profiles')
    .select('role, is_suspended')
    .eq('id', user.id)
    .maybeSingle()

  const isAdmin = profile?.role === 'admin' || isAuthorizedAdminEmail(user.email)
  if (!isAdmin || profile?.is_suspended) {
    redirect('/unauthorized')
  }

  // Hydrate active leads directly on the server (exact same DB path as /admin dashboard)
  const { data: initialLeads, error } = await db
    .from('leads')
    .select('*')
    .eq('is_archived', false)
    .neq('status', 'Spam')
    .order('created_at', { ascending: false })

  const activeLeads = (initialLeads as any[]) ?? []
  const historicalStatusCounts = await getHistoricalLeadStatusBaseline(
    db,
    activeLeads.map((l) => String(l.id))
  )

  return (
    <Suspense
      fallback={
        <div className="space-y-6 animate-pulse">
          <div className="h-10 w-64 rounded-lg bg-white/[0.06]" />
          <div className="h-24 rounded-2xl bg-[#0B0B0D] border border-white/10" />
          <div className="h-64 rounded-2xl bg-[#0B0B0D] border border-white/10" />
        </div>
      }
    >
      <LeadsLedgerClient
        initialLeads={activeLeads}
        initialError={error?.message ?? null}
        historicalStatusCounts={historicalStatusCounts}
      />
    </Suspense>
  )
}
