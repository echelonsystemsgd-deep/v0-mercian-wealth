import { NextRequest, NextResponse } from 'next/server'
import { requireAdminSession } from '@/lib/admin-auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { auditLiveWebsite } from '@/lib/auditor/live-site-auditor'
import { getLeadOutreachPack } from '@/lib/outreach-sequences'
import { notifyTelegramAuditComplete } from '@/lib/telegram'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

async function resolveAuthDb(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  const apiKeyHeader = req.headers.get('x-api-key')
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  const isServiceAuth = Boolean(
    serviceRoleKey &&
      ((authHeader && authHeader === `Bearer ${serviceRoleKey}`) ||
        (apiKeyHeader && apiKeyHeader === serviceRoleKey))
  )

  if (isServiceAuth && supabaseAdmin) {
    return { db: supabaseAdmin }
  }

  const auth = await requireAdminSession()
  if ('error' in auth) return { error: auth.error }
  return { db: auth.db }
}

function buildReportFromStoredLead(lead: Record<string, any>) {
  const meta = (lead.scraped_metadata || {}) as Record<string, any>
  if (meta.audit_report) {
    return meta.audit_report
  }
  if (!meta.audited_at && !meta.observable_problem) {
    return null
  }

  const pack = getLeadOutreachPack(lead)
  return {
    status: 'complete' as const,
    pagesCrawled: meta.audit_evidence?.pagesChecked || [pack.website || lead.website || 'homepage'],
    confidenceScore: 0.95,
    contactEmail: pack.email || null,
    frictions: [
      {
        id: 'verified-primary',
        classification: 'OBSERVED' as const,
        customerNextStep: 'Enquire or request consultation on mobile',
        lane: 'mobile_conversion',
        location: '/',
        pageUrl: pack.website || lead.website || '',
        observableProblem: pack.observableProblem,
        evidence: meta.verification_note || pack.observableProblem,
        recognizableReason: meta.friction_title || 'Verified mobile & intake friction',
        consequenceMechanics: pack.commercialCost,
        confidence: 0.95,
      },
    ],
    outreachAngles: {
      emailX: {
        subjectLine: pack.emailSequence.day1_subject,
        fullEmailText: `Subject: ${pack.emailSequence.day1_subject}\n\n${pack.emailSequence.day1_body}`,
      },
      coldCallOpener: pack.callScript.opener,
      whatsappOpener: pack.whatsappSequence.day1,
    },
    deterministicChecks: meta.audit_report?.deterministicChecks || {
      pagesChecked: meta.audit_evidence?.pagesChecked?.length || 1,
      hasWebsite: Boolean(pack.website),
      isResponsive: meta.audit_evidence?.hasViewportMeta ?? true,
      primaryCtaFound: meta.audit_evidence?.hasHeroCta ?? false,
      hasPhone: Boolean(pack.phone),
      hasWhatsApp: Boolean(lead.whatsapp_direct_url),
      hasEmail: Boolean(pack.email),
      foundEmails: pack.email ? [pack.email] : [],
      foundPhones: pack.phone ? [pack.phone] : [],
      hasExcessiveFormFields: (meta.audit_evidence?.homepageFormInputs || 0) >= 11,
      maxFormFieldsOnAnyPage: Math.max(
        meta.audit_evidence?.homepageFormInputs || 0,
        meta.audit_evidence?.contactFormInputs || 0
      ),
      isPasswordLocked: false,
      isSocialLinktreeOnly: false,
    },
    evidence: meta.audit_evidence || null,
    prototypeSolution: pack.prototypeSolution,
    grade: pack.grade,
    auditedAt: meta.audited_at || lead.updated_at || lead.created_at,
  }
}

export async function GET(req: NextRequest) {
  const auth = await resolveAuthDb(req)
  if ('error' in auth) return auth.error

  try {
    const leadId = req.nextUrl.searchParams.get('leadId')
    if (!leadId) {
      return NextResponse.json({ error: 'leadId query parameter is required' }, { status: 400 })
    }

    const { data: lead, error } = await auth.db
      .from('leads')
      .select('*')
      .eq('id', leadId)
      .maybeSingle()

    if (error) throw error
    if (!lead) {
      return NextResponse.json({ found: false, audit: null })
    }

    const report = buildReportFromStoredLead(lead)
    return NextResponse.json({
      found: Boolean(report),
      audit: report,
      lead,
    })
  } catch (err: any) {
    console.error('[GET /api/audit] error:', err)
    return NextResponse.json({ error: err?.message || 'Failed to load audit' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const auth = await resolveAuthDb(req)
  if ('error' in auth) return auth.error

  try {
    const body = await req.json()
    const { leadId, url: inputUrl, notifyTelegram = true } = body

    let targetUrl = inputUrl
    let leadData: Record<string, any> | null = null

    if (leadId) {
      const { data: lead, error: fetchErr } = await auth.db
        .from('leads')
        .select('*')
        .eq('id', leadId)
        .maybeSingle()

      if (fetchErr) throw fetchErr
      if (lead) {
        leadData = lead
        if (!targetUrl && lead.website) {
          targetUrl = lead.website
        }
      }
    }

    if (!targetUrl || String(targetUrl).trim() === '' || targetUrl === 'None' || targetUrl === 'NO WEBSITE') {
      return NextResponse.json({ error: 'Valid website URL is required to run audit' }, { status: 400 })
    }

    const existingMeta = (leadData?.scraped_metadata || {}) as Record<string, any>
    const result = await auditLiveWebsite(String(targetUrl), {
      businessName: leadData?.business_name || leadData?.name || null,
      contactName: leadData?.name || existingMeta.director_name || null,
      email: leadData?.email || existingMeta.email || null,
      phone: leadData?.phone || existingMeta.phone || null,
      niche: existingMeta.niche || leadData?.local_business_niche || null,
      businessType: existingMeta.business_type || leadData?.local_business_niche || existingMeta.trade || null,
      country: existingMeta.country || null,
      companySize: existingMeta.company_size || null,
      existingVerificationStatus: existingMeta.verification_status || null,
      existingVerificationNote: existingMeta.verification_note || null,
    })

    let updatedLead: Record<string, any> | null = leadData

    if (leadId && leadData) {
      const mergedMetadata = {
        ...existingMeta,
        grade: result.grade,
        verification_status: result.verificationStatus,
        verification_note: result.verificationNote,
        observable_problem: result.observableProblem,
        friction_title: result.frictionTitle,
        commercial_cost: result.commercialCost,
        prototype_solution: result.prototypeSolution,
        micro_yes: 'Want me to send the link over? Yes or no is totally fine.',
        email_sequence: result.emailSequence,
        whatsapp_sequence: result.whatsappSequence,
        audit_evidence: result.evidence,
        audit_report: result.report,
        audited_at: result.report.auditedAt,
      }

      const updatePayload: Record<string, any> = {
        scraped_metadata: mergedMetadata,
        website: result.evidence.finalUrl || leadData.website,
        updated_at: result.report.auditedAt,
      }

      if (!leadData.email && result.extractedEmail) {
        updatePayload.email = result.extractedEmail
      }

      const { data: saved, error: updateErr } = await auth.db
        .from('leads')
        .update(updatePayload)
        .eq('id', leadId)
        .select('*')
        .single()

      if (updateErr) {
        console.error('[POST /api/audit] Supabase update failed:', updateErr)
        throw new Error(updateErr.message)
      }
      updatedLead = saved
    }

    if (notifyTelegram !== false) {
      await notifyTelegramAuditComplete({
        id: leadId || null,
        businessName: leadData?.business_name || leadData?.name || String(targetUrl),
        website: result.evidence.finalUrl || String(targetUrl),
        grade: result.grade,
        observableProblem: result.observableProblem,
        commercialCost: result.commercialCost,
      }).catch(() => {})
    }

    return NextResponse.json({
      success: true,
      report: result.report,
      analysis: result.report,
      lead: updatedLead,
    })
  } catch (error: any) {
    console.error('[POST /api/audit] failed:', error)
    return NextResponse.json({ error: error?.message || 'Internal audit error' }, { status: 500 })
  }
}
