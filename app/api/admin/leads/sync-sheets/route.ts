import { NextResponse } from 'next/server'
import { requireAdminSession } from '@/lib/admin-auth'
import {
  isTelegramConfigured,
  notifyTelegramCsvImport,
  notifyTelegramQualifiedProspect,
  notifyTelegramSystemEvent,
} from '@/lib/telegram'
import {
  cleanBusinessNicheLabel,
  cleanCsvPhone,
  cleanWebsiteUrl,
  isUkMobilePhone,
} from '@/lib/outreach-sequences'

export const dynamic = 'force-dynamic'

function formatStandardPhone(rawPhone: string, country?: string): string | null {
  const cleaned = cleanCsvPhone(rawPhone)
  const digits = cleaned.replace(/[^0-9]/g, '')
  if (digits.length < 7) return null

  const countryLower = (country || '').toLowerCase()
  if (countryLower.includes('usa') || countryLower.includes('us')) {
    return digits.startsWith('1') ? `+${digits}` : `+1${digits}`
  }
  if (cleaned.startsWith('+')) {
    return `+${digits}`
  }
  if (digits.startsWith('00')) {
    return `+${digits.slice(2)}`
  }
  if (cleaned.startsWith('(01)') || digits.startsWith('353')) {
    return digits.startsWith('353') ? `+${digits}` : `+353${digits.slice(1)}`
  }
  if (digits.startsWith('0')) {
    return `+44${digits.slice(1)}`
  }
  if (digits.startsWith('44')) {
    return `+${digits}`
  }
  return `+${digits}`
}

async function clearAllLeadsSafely(db: any) {
  // Detach any dependent strategy_sessions cleanly so FK constraints never block reset
  try {
    await db.from('strategy_sessions').update({ lead_id: null }).not('lead_id', 'is', null)
  } catch {
    // ignore if column nullable or table empty
  }
  const { error } = await db
    .from('leads')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000')
  if (error) throw error
}

export async function GET() {
  const auth = await requireAdminSession()
  if ('error' in auth) return auth.error

  try {
    const { data: allLeads, error } = await auth.db
      .from('leads')
      .select('id, business_name, email, phone, status, source')

    if (error) throw error

    const existingPhones = (allLeads || [])
      .map((l: any) => (l.phone ? l.phone.replace(/[^0-9]/g, '') : null))
      .filter(Boolean)

    const existingNames = (allLeads || [])
      .map((l: any) => (l.business_name ? l.business_name.trim().toLowerCase() : null))
      .filter(Boolean)

    const contactedOrLostPhones = (allLeads || [])
      .filter((l: any) => l.status === 'Contacted' || l.status === 'Lost' || l.status === 'Archive')
      .map((l: any) => (l.phone ? l.phone.replace(/[^0-9]/g, '') : null))
      .filter(Boolean)

    return NextResponse.json({
      success: true,
      total_leads: allLeads?.length || 0,
      total_outreach_leads: allLeads?.length || 0,
      existing_phones: existingPhones,
      existing_names: existingNames,
      contacted_or_lost_phones: contactedOrLostPhones,
      timestamp: new Date().toISOString(),
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const auth = await requireAdminSession()
  if ('error' in auth) return auth.error
  const db = auth.db

  try {
    const body = await req.json()

    // Mode 0: Full Clean Reset (resets CRM to 0)
    if (body.action === 'clear_all_leads') {
      await clearAllLeadsSafely(db)
      const tgReset = await notifyTelegramSystemEvent({
        title: 'CRM RESET TO 0',
        details: [`Triggered by: ${auth.user.email || 'Admin'}`, 'All leads cleared cleanly for a fresh prospect drop.'],
        linkPath: '/admin/leads',
        linkLabel: 'Open Lead Outreach Ledger',
      }).catch((err) => ({ ok: false, error: err?.message }))
      return NextResponse.json({
        success: true,
        total_leads: 0,
        telegram: { ok: Boolean(tgReset?.ok), error: tgReset?.error || null },
        message: 'All leads cleared cleanly. Dashboard reset to 0.',
      })
    }

    // Mode 1: CSV / Sheet Import (supports replaceAll + full Wealth CSV columns + email/WhatsApp sequences)
    if (body.action === 'import_csv' || body.action === 'import_leads' || body.action === 'batch_sync') {
      const rawLeads: any[] = Array.isArray(body.leads) ? body.leads : []
      if (rawLeads.length === 0) {
        return NextResponse.json({ error: 'No leads provided in "leads" array' }, { status: 400 })
      }

      if (body.replaceAll === true) {
        await clearAllLeadsSafely(db)
      }

      const { data: existingLeads } = await db
        .from('leads')
        .select('id, phone, email, business_name')

      const existingEmailMap = new Map<string, string>()
      const existingNameMap = new Map<string, string>()
      const seenEmailsInBatch = new Set<string>()
      const seenNamesInBatch = new Set<string>()

      ;(existingLeads || []).forEach((lead: any) => {
        if (lead.email) existingEmailMap.set(lead.email.trim().toLowerCase(), lead.id)
        if (lead.business_name) existingNameMap.set(lead.business_name.trim().toLowerCase(), lead.id)
      })

      const leadsToInsert: any[] = []
      let updatedCount = 0

      for (const lead of rawLeads) {
        const businessName = (lead.company || lead.business_name || lead.name || '').trim()
        const contactName = (lead.contact || lead.director_name || lead.contact_name || lead.name || businessName || 'Director').trim()
        const email = (lead.email || '').trim().toLowerCase()
        const rawPhone = cleanCsvPhone(lead.phone || '')
        const country = (lead.country || 'UK/Ireland').trim()
        const standardizedPhone = formatStandardPhone(rawPhone, country)
        const website = cleanWebsiteUrl(lead.website)

        if (!businessName && !email && !standardizedPhone) continue
        if (businessName.toLowerCase() === 'business name' || businessName.toLowerCase() === 'company') continue

        const isMobile = isUkMobilePhone(rawPhone)
        const rawDigits = rawPhone.replace(/[^0-9]/g, '')
        const waDigits = rawDigits.startsWith('07') ? `44${rawDigits.slice(1)}` : rawDigits
        const waUrl = isMobile
          ? `https://wa.me/${waDigits}`
          : lead.whatsapp_link && String(lead.whatsapp_link).startsWith('http')
          ? String(lead.whatsapp_link)
          : null

        const rawBusinessType = (lead.business_type || lead.trade || lead.category || lead.niche || 'Wealth & Finance').trim()
        const cleanTrade = cleanBusinessNicheLabel(rawBusinessType)
        const niche = (lead.niche || lead.market || 'Wealth').trim()
        const companySize = (lead.size || lead.company_size || 'Small').trim()

        const existingMeta = (lead.scraped_metadata || {}) as Record<string, any>
        const warnings: string[] = Array.isArray(lead.warnings) ? lead.warnings : []
        const verificationStatus =
          existingMeta.verification_status ||
          (warnings.some((w) => w.includes('Non-Wealth') || w.includes('Outside UK') || w.includes('charity'))
            ? 'disqualified_misclassified'
            : companySize.toLowerCase() === 'large'
            ? 'enterprise'
            : 'verified')

        const leadPayload = {
          name: contactName,
          business_name: businessName || contactName,
          email: email || null,
          phone: standardizedPhone || rawPhone || null,
          website,
          service_interested:
            lead.service_interested ||
            (cleanTrade.includes('Accountancy')
              ? 'UK Accountancy OS & Automated Client Intake'
              : 'Tailored Prototype & Speed-to-Lead Conversion System'),
          notes:
            lead.notes ||
            [
              `${niche} · ${rawBusinessType} · ${companySize} (${country})`,
              warnings.length > 0 ? `CSV Check: ${warnings.join(' | ')}` : null,
            ]
              .filter(Boolean)
              .join('\n'),
          status: lead.status || 'New',
          source: lead.source || (body.action === 'import_csv' ? 'csv_prospect_drop' : 'google_maps_outreach'),
          lead_type: lead.lead_type || 'outbound_csv',
          local_business_niche: cleanTrade,
          outreach_category: !website ? 'no_website' : 'has_website',
          outreach_stage: lead.status === 'Contacted' ? 'contacted' : 'uncontacted',
          whatsapp_direct_url: waUrl,
          is_archived: false,
          scraped_metadata: {
            ...existingMeta,
            niche,
            country,
            company_size: companySize,
            business_type: rawBusinessType,
            trade: cleanTrade,
            director_name: contactName,
            email: email || null,
            phone: standardizedPhone || rawPhone || null,
            address: existingMeta.location || existingMeta.address || country,
            location: existingMeta.location || existingMeta.address || country,
            rating: parseFloat(lead.rating) || existingMeta.rating || 5.0,
            reviews_count: parseInt(lead.reviews_count, 10) || existingMeta.reviews_count || 0,
            verification_status: verificationStatus,
            verification_note:
              existingMeta.verification_note ||
              (warnings.length > 0 ? warnings.join(' · ') : `${rawBusinessType} (${country})`),
            grade: existingMeta.grade || (verificationStatus === 'disqualified_misclassified' ? 'Hold' : 'B'),
          },
        }

        const existingId =
          (email && existingEmailMap.get(email)) ||
          (businessName && existingNameMap.get(businessName.toLowerCase()))

        if (existingId && body.replaceAll !== true) {
          await db
            .from('leads')
            .update({
              name: leadPayload.name,
              email: leadPayload.email,
              phone: leadPayload.phone,
              website: leadPayload.website,
              notes: leadPayload.notes,
              local_business_niche: leadPayload.local_business_niche,
              outreach_category: leadPayload.outreach_category,
              whatsapp_direct_url: leadPayload.whatsapp_direct_url,
              scraped_metadata: leadPayload.scraped_metadata,
            })
            .eq('id', existingId)
          updatedCount++
        } else {
          if (email && seenEmailsInBatch.has(email)) continue
          if (businessName && seenNamesInBatch.has(businessName.toLowerCase())) continue
          if (email) seenEmailsInBatch.add(email)
          if (businessName) seenNamesInBatch.add(businessName.toLowerCase())
          leadsToInsert.push(leadPayload)
        }
      }

      let insertedCount = 0
      const insertedRecords: any[] = []
      const CHUNK_SIZE = 50
      for (let i = 0; i < leadsToInsert.length; i += CHUNK_SIZE) {
        const chunk = leadsToInsert.slice(i, i + CHUNK_SIZE)
        const { data: chunkData, error: insertErr } = await db
          .from('leads')
          .insert(chunk)
          .select('id, name, business_name, email, phone, website, local_business_niche, whatsapp_direct_url, scraped_metadata')
        if (insertErr) {
          for (const item of chunk) {
            const { data: singleData, error: singleErr } = await db
              .from('leads')
              .insert(item)
              .select('id, name, business_name, email, phone, website, local_business_niche, whatsapp_direct_url, scraped_metadata')
              .single()
            if (!singleErr && singleData) {
              insertedCount++
              insertedRecords.push(singleData)
            }
          }
        } else {
          const rows = chunkData || []
          insertedCount += rows.length || chunk.length
          insertedRecords.push(...rows)
        }
      }

      const verifiedBatch = leadsToInsert.filter(
        (l) => l.scraped_metadata?.verification_status === 'verified'
      ).length
      const flaggedBatch = leadsToInsert.filter(
        (l) => l.scraped_metadata?.verification_status === 'disqualified_misclassified'
      ).length
      const mobileBatch = leadsToInsert.filter((l) => Boolean(l.whatsapp_direct_url)).length

      const { count: totalActiveCount } = await db
        .from('leads')
        .select('id', { count: 'exact', head: true })
        .eq('is_archived', false)

      // Ping Telegram for each newly added qualified prospect (skip misclassified/junk rows, cap at 30 per batch)
      const tgConfig = isTelegramConfigured()
      let tgSentCount = 0
      let tgLastError: string | null = tgConfig.configured
        ? null
        : 'Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID in Vercel Environment Variables'

      if (tgConfig.configured) {
        const qualifiedInserted = insertedRecords
          .filter((r) => r?.scraped_metadata?.verification_status !== 'disqualified_misclassified')
          .slice(0, 30)

        for (const rec of qualifiedInserted) {
          const m = rec.scraped_metadata || {}
          const r = await notifyTelegramQualifiedProspect({
            id: rec.id,
            businessName: rec.business_name || rec.name,
            contactName: rec.name,
            email: rec.email,
            phone: rec.phone,
            website: rec.website,
            niche: rec.local_business_niche || m.trade,
            grade: m.grade || 'B',
            isMobile: Boolean(rec.whatsapp_direct_url),
            observableProblem: m.observable_problem || null,
            commercialCost: m.commercial_cost || null,
          }).catch((err) => ({ ok: false, error: err?.message || 'Send failed' }))
          if (r.ok) {
            tgSentCount++
          } else if (r.error) {
            tgLastError = r.error
          }
          await new Promise((resolve) => setTimeout(resolve, 120))
        }

        const summaryRes = await notifyTelegramCsvImport({
          inserted: insertedCount,
          updated: updatedCount,
          total: totalActiveCount ?? insertedCount + updatedCount,
          verified: verifiedBatch,
          flagged: flaggedBatch,
          mobiles: mobileBatch,
          replacedAll: body.replaceAll === true,
        }).catch((err) => ({ ok: false, error: err?.message || 'Summary send failed' }))

        if (summaryRes.ok) {
          tgSentCount++
        } else if (summaryRes.error) {
          tgLastError = summaryRes.error
        }
      }

      return NextResponse.json({
        success: true,
        message: `Import complete: ${insertedCount} new leads added${updatedCount > 0 ? `, ${updatedCount} updated` : ''}.`,
        inserted_count: insertedCount,
        updated_count: updatedCount,
        total_processed: rawLeads.length,
        telegram: {
          ok: tgConfig.configured && tgSentCount > 0,
          configured: tgConfig.configured,
          sent: tgSentCount,
          error: tgLastError,
        },
        inserted_leads: insertedRecords.map((r) => ({
          id: r.id,
          business_name: r.business_name || r.name,
          website: r.website || null,
        })),
      })
    }

    // Mode 2: Delete a specific lead by phone or business name
    if (body.action === 'delete_lead' || body.action === 'delete') {
      const { phone, business_name } = body
      let query = db.from('leads').delete()
      if (phone) {
        query = query.eq('phone', phone)
      } else if (business_name) {
        query = query.eq('business_name', business_name)
      } else {
        return NextResponse.json({ error: 'phone or business_name required' }, { status: 400 })
      }

      const { data, error } = await query.select()
      if (error) throw error
      return NextResponse.json({
        success: true,
        deleted: data?.length || 0,
        message: `Deleted ${data?.length || 0} matching lead(s).`,
      })
    }

    // Mode 3: Clear outreach leads (or all leads if requested)
    if (body.action === 'clear_outreach' || body.action === 'clear_all') {
      await clearAllLeadsSafely(db)
      return NextResponse.json({
        success: true,
        message: 'All leads cleared cleanly. Dashboard reset to 0.',
      })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (err: any) {
    console.error('Error syncing/importing leads:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
