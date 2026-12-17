import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { checkRateLimit } from '@/lib/rate-limit'
import { notifyTelegramInboundLead } from '@/lib/telegram'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  try {
    const forwardedFor = req.headers.get('x-forwarded-for')
    const realIp = req.headers.get('x-real-ip')
    const clientIp = forwardedFor ? forwardedFor.split(',')[0].trim() : realIp || '127.0.0.1'

    const rateLimit = checkRateLimit(clientIp, { limit: 10, windowMs: 2 * 60 * 1000 })
    if (!rateLimit.success) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a moment before trying again.' },
        { status: 429 }
      )
    }

    const body = await req.json()
    const { practice_name, website_url, phone, consent, _hp_company, hp_title, website_url_hp } = body

    if (_hp_company || hp_title || website_url_hp) {
      return NextResponse.json({ success: true, filtered: true })
    }

    if (!practice_name || !website_url || !phone) {
      return NextResponse.json(
        { error: 'Missing required fields: practice_name, website_url, phone' },
        { status: 400 }
      )
    }

    if (!consent) {
      return NextResponse.json(
        { error: 'Consent is required to receive the website review.' },
        { status: 400 }
      )
    }

    const cleanedPhone = String(phone).trim()
    const cleanedName = String(practice_name).trim()
    const cleanedWebsite = String(website_url).trim()

    if (supabaseAdmin) {
      // 1. Check suppression list
      const { data: suppressed } = await supabaseAdmin
        .from('suppressed_contacts')
        .select('id')
        .eq('phone', cleanedPhone)
        .maybeSingle()

      if (suppressed) {
        return NextResponse.json(
          { error: 'This contact number is currently opted out of communication.' },
          { status: 400 }
        )
      }

      // 2. Insert into website_review_requests
      const { error: reqError } = await supabaseAdmin
        .from('website_review_requests')
        .insert({
          name: cleanedName,
          url: cleanedWebsite,
          phone: cleanedPhone,
          consent: true,
          source: 'practices_page',
        })

      if (reqError) {
        console.warn('Could not insert website_review_requests:', reqError.message)
      }

      // 3. Simultaneously sync to leads table via service-role admin client
      const { error: leadError } = await supabaseAdmin
        .from('leads')
        .insert({
          name: cleanedName,
          business_name: cleanedName,
          website: cleanedWebsite,
          phone: cleanedPhone,
          status: 'Review requested',
          service_interested: 'Free 5-Minute Practice Website Review',
          source: 'website_review_form',
          notes:
            'Requested free 5-minute smartphone website review via /practices#website-review. Zero automated messages sent.',
        })

      if (leadError) {
        console.warn('Could not insert lead for website review:', leadError.message)
      }
    }

    await notifyTelegramInboundLead({
      source: 'website_review_form',
      name: cleanedName,
      businessName: cleanedName,
      phone: cleanedPhone,
      website: cleanedWebsite,
      service: 'Free 5-Minute Website Review',
    }).catch((err) => console.error('[WebsiteReview] Telegram alert failed:', err))

    return NextResponse.json(
      {
        success: true,
        message: 'Review request recorded successfully. Our team will inspect your site manually.',
      },
      { status: 201 }
    )
  } catch (err: any) {
    console.error('Website review request error:', err)
    return NextResponse.json(
      { error: err?.message || 'Failed to process review request.' },
      { status: 500 }
    )
  }
}
