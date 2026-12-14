export type HistoricalStatusBaseline = Record<string, number>

/**
 * Computes the cumulative historical status counts from public.activity_logs
 * for leads that were cleared/archived in past batches (excluding activeLeadIds
 * so currently active leads are never double-counted).
 */
export async function getHistoricalLeadStatusBaseline(
  db: any,
  activeLeadIds: Iterable<string>
): Promise<HistoricalStatusBaseline> {
  // Only cumulative lifetime counters (Contacted / Won / Lost) carry historical deleted totals.
  // Call Booked & Proposal Sent stay strictly live against active pipeline & strategy_sessions.
  const baseline: HistoricalStatusBaseline = {
    Contacted: 0,
    Won: 0,
    Lost: 0,
  }

  try {
    const activeSet = new Set(activeLeadIds)
    const { data, error } = await db
      .from('activity_logs')
      .select('target_id, details, created_at')
      .eq('target_table', 'leads')
      .eq('action_type', 'lead_status_changed')
      .order('created_at', { ascending: false })
      .limit(2000)

    if (error || !Array.isArray(data)) return baseline

    const seenTargets = new Set<string>()
    for (const row of data) {
      const targetId = row?.target_id ? String(row.target_id) : ''
      if (!targetId || activeSet.has(targetId) || seenTargets.has(targetId)) {
        continue
      }
      seenTargets.add(targetId)
      const details = (row.details || {}) as Record<string, any>
      const finalStatus = String(
        details.new_status || details.status || details.to || ''
      ).trim()
      if (finalStatus && finalStatus in baseline) {
        baseline[finalStatus] = (baseline[finalStatus] || 0) + 1
      }
    }
  } catch {
    // non-blocking fallback to 0 baseline
  }

  return baseline
}
