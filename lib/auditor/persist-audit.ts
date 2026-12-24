import { auditLiveWebsite, type LiveAuditResult } from '@/lib/auditor/live-site-auditor'
import { generatePreviewSlug } from '@/lib/auditor/matrix-6x19'

function isUsableWebsite(raw?: string | null): boolean {
  const val = String(raw || '').trim()
  if (!val) return false
  const lower = val.toLowerCase()
  if (lower === 'none' || lower === 'n/a' || lower === 'no website' || lower === 'null') {
    return false
  }
  return val.includes('.')
}

export function buildForensicLeadNotes(
  lead: Record<string, any>,
  result: LiveAuditResult
): string {
  const existingMeta = (lead.scraped_metadata || {}) as Record<string, any>
  const location = existingMeta.location || existingMeta.country || 'UK'
  const lines = [
    `Location: ${location} | Grade: ${result.grade} | Verification: ${result.verificationStatus}`,
    `Verified Issue: ${result.observableProblem}`,
    `Commercial Cost: ${result.commercialCost}`,
    `Prototype Solution: ${result.prototypeSolution}`,
  ]
  if (result.discoveredUkMobile && result.discoveredUkMobile !== lead.phone) {
    lines.push(`Discovered UK Mobile: ${result.discoveredUkMobile}`)
  }
  if (result.evidence.misclassificationReason) {
    lines.push(`Auto-Hold Reason: ${result.evidence.misclassificationReason}`)
  }
  return lines.join('\n')
}

export async function runAndPersistLeadAudit(
  db: any,
  lead: Record<string, any>,
  overrideUrl?: string | null
): Promise<{
  result: LiveAuditResult
  updatedLead: Record<string, any>
}> {
  const targetUrl = String(overrideUrl || lead.website || '').trim()
  if (!isUsableWebsite(targetUrl)) {
    throw new Error('Valid website URL is required to run audit')
  }

  const existingMeta = (lead.scraped_metadata || {}) as Record<string, any>
  const result = await auditLiveWebsite(targetUrl, {
    businessName: lead.business_name || lead.name || null,
    contactName: lead.name || existingMeta.director_name || null,
    email: lead.email || existingMeta.email || null,
    phone: lead.phone || existingMeta.phone || null,
    niche: existingMeta.niche || lead.local_business_niche || null,
    businessType: existingMeta.business_type || lead.local_business_niche || existingMeta.trade || null,
    country: existingMeta.country || null,
    companySize: existingMeta.company_size || null,
    existingVerificationStatus: existingMeta.verification_status || null,
    existingVerificationNote: existingMeta.verification_note || null,
  })

  const previewSlug =
    lead.preview_slug ||
    generatePreviewSlug(lead.business_name || lead.name || 'wealth-firm', lead.id)

  const mergedMetadata = {
    ...existingMeta,
    grade: result.grade,
    verification_status: result.verificationStatus,
    verification_note: result.verificationNote,
    website_type: result.matrix6x19.websiteType,
    website_type_label: result.matrix6x19.websiteTypeLabel,
    primary_pain_point_id: result.matrix6x19.primaryPainPoint?.id ?? null,
    primary_pain_point_label: result.matrix6x19.primaryPainPoint?.name ?? null,
    pain_points_detected: result.matrix6x19.painPointsDetected,
    proof_page_url: result.matrix6x19.proofPageUrl,
    proof_evidence: result.matrix6x19.proofEvidence,
    preview_slug: previewSlug,
    observable_problem: result.observableProblem,
    friction_title: result.frictionTitle,
    commercial_cost: result.commercialCost,
    prototype_solution: result.prototypeSolution,
    micro_yes: 'Want me to send it? Yes or no is fine.',
    email_sequence: result.emailSequence,
    whatsapp_sequence: result.whatsappSequence,
    audit_evidence: result.evidence,
    audit_report: result.report,
    audited_at: result.report.auditedAt,
    auditor_version: 'v3-forensic-verified',
    discovered_uk_mobile: result.discoveredUkMobile || existingMeta.discovered_uk_mobile || null,
    discovered_whatsapp_url: result.discoveredWhatsAppUrl || existingMeta.discovered_whatsapp_url || null,
    auto_audit_error: null,
  }

  const updatePayload: Record<string, any> = {
    scraped_metadata: mergedMetadata,
    website: result.evidence.finalUrl || lead.website,
    website_type: result.matrix6x19.websiteType,
    primary_pain_point_id: result.matrix6x19.primaryPainPoint?.id ?? null,
    primary_pain_point_label: result.matrix6x19.primaryPainPoint?.name ?? null,
    pain_points_detected: result.matrix6x19.painPointsDetected,
    proof_page_url: result.matrix6x19.proofPageUrl,
    proof_evidence: result.matrix6x19.proofEvidence,
    preview_slug: previewSlug,
    notes: buildForensicLeadNotes(lead, result),
    updated_at: result.report.auditedAt,
  }

  if (!lead.email && result.extractedEmail) {
    updatePayload.email = result.extractedEmail
  }
  if (!lead.phone && result.discoveredUkMobile) {
    updatePayload.phone = result.discoveredUkMobile
  }
  if (!lead.whatsapp_direct_url && result.discoveredWhatsAppUrl) {
    updatePayload.whatsapp_direct_url = result.discoveredWhatsAppUrl
  }

  const { data: saved, error: updateErr } = await db
    .from('leads')
    .update(updatePayload)
    .eq('id', lead.id)
    .select('*')
    .single()

  if (updateErr) {
    throw new Error(updateErr.message)
  }

  return {
    result,
    updatedLead: saved,
  }
}

export async function autoAuditPendingNewLeads(
  db: any,
  maxPerTick = 2
): Promise<
  Array<{
    leadId: string
    businessName: string
    website: string
    grade: string
    verificationStatus: string
    observableProblem: string
    commercialCost: string
    discoveredUkMobile: string | null
    error?: string
  }>
> {
  const { data: candidates, error } = await db
    .from('leads')
    .select('*')
    .eq('is_archived', false)
    .eq('status', 'New')
    .order('created_at', { ascending: false })
    .limit(40)

  if (error || !candidates) {
    return []
  }

  const unaudited = candidates
    .filter((lead: Record<string, any>) => {
      const meta = (lead.scraped_metadata || {}) as Record<string, any>
      if (meta.audited_at) return false
      if (meta.auto_audit_error) return false
      if (meta.grade === 'Hold' || meta.verification_status === 'disqualified_misclassified') return false
      return isUsableWebsite(lead.website)
    })
    .slice(0, maxPerTick)

  const results: Array<{
    leadId: string
    businessName: string
    website: string
    grade: string
    verificationStatus: string
    observableProblem: string
    commercialCost: string
    discoveredUkMobile: string | null
    error?: string
  }> = []

  for (const lead of unaudited) {
    try {
      const { result } = await runAndPersistLeadAudit(db, lead)
      results.push({
        leadId: lead.id,
        businessName: lead.business_name || lead.name || lead.website,
        website: result.evidence.finalUrl || lead.website,
        grade: result.grade,
        verificationStatus: result.verificationStatus,
        observableProblem: result.observableProblem,
        commercialCost: result.commercialCost,
        discoveredUkMobile: result.discoveredUkMobile,
      })
    } catch (err: any) {
      const msg = err?.message || 'Auto-audit failed'
      const existingMeta = (lead.scraped_metadata || {}) as Record<string, any>
      await db
        .from('leads')
        .update({
          scraped_metadata: {
            ...existingMeta,
            auto_audit_error: msg,
            auto_audit_attempted_at: new Date().toISOString(),
          },
        })
        .eq('id', lead.id)
        .catch(() => {})

      results.push({
        leadId: lead.id,
        businessName: lead.business_name || lead.name || lead.website,
        website: lead.website,
        grade: 'Hold',
        verificationStatus: 'error',
        observableProblem: '',
        commercialCost: '',
        discoveredUkMobile: null,
        error: msg,
      })
    }
  }

  return results
}
