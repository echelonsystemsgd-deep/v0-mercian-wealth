import { NextResponse } from 'next/server'
import { requireAdminSession } from '@/lib/admin-auth'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const auth = await requireAdminSession()
  if ('error' in auth) return auth.error

  const { searchParams } = new URL(request.url)
  const tab = searchParams.get('tab') || 'active'
  const service = searchParams.get('service') || 'All'
  const source = searchParams.get('source') || 'All'
  const search = (searchParams.get('search') || '').trim()

  try {
    let query = auth.db
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false })

    if (tab === 'active') {
      query = query.eq('is_archived', false).neq('status', 'Spam')
    } else if (tab === 'archived') {
      query = query.eq('is_archived', true).neq('status', 'Spam')
    } else if (tab === 'spam') {
      query = query.eq('status', 'Spam')
    }

    if (service && service !== 'All') {
      query = query.eq('service_interested', service)
    }

    if (source && source !== 'All') {
      query = query.eq('source', source)
    }

    if (search) {
      const escaped = search.replace(/[%_]/g, '')
      if (escaped) {
        query = query.or(
          `name.ilike.%${escaped}%,business_name.ilike.%${escaped}%,email.ilike.%${escaped}%,phone.ilike.%${escaped}%`
        )
      }
    }

    const { data, error } = await query
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ leads: data || [] })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to load leads' }, { status: 500 })
  }
}
