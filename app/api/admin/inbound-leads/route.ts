import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { isAuthorizedAdminEmail } from '@/lib/admin-auth'

export const dynamic = 'force-dynamic'

async function requireAdmin() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 }) }

  const db = supabaseAdmin || supabase
  const { data: profile } = await db
    .from('profiles')
    .select('role, is_suspended')
    .eq('id', user.id)
    .maybeSingle()

  const isAdmin = profile?.role === 'admin' || isAuthorizedAdminEmail(user.email)
  if (!isAdmin || profile?.is_suspended) {
    return { error: NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 }) }
  }

  return { db }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin()
  if ('error' in auth) return auth.error

  const body = await req.json().catch(() => ({}))
  const id = String(body?.id || '').trim()
  if (!id) {
    return NextResponse.json({ ok: false, error: 'Missing lead id' }, { status: 400 })
  }

  const patch: Record<string, any> = { updated_at: new Date().toISOString() }
  if (typeof body.status === 'string' && body.status.trim()) {
    patch.status = body.status.trim()
  }
  if (typeof body.notes === 'string') {
    patch.notes = body.notes
  }
  if (typeof body.is_archived === 'boolean') {
    patch.is_archived = body.is_archived
  }

  const { error } = await auth.db.from('leads').update(patch).eq('id', id)
  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdmin()
  if ('error' in auth) return auth.error

  const { searchParams } = new URL(req.url)
  const id = String(searchParams.get('id') || '').trim()
  if (!id) {
    return NextResponse.json({ ok: false, error: 'Missing lead id' }, { status: 400 })
  }

  const { error } = await auth.db.from('leads').delete().eq('id', id)
  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
