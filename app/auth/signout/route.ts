import { createClient } from '@/lib/supabase/server'
import { NextResponse, type NextRequest } from 'next/server'

function clearSupabaseCookies(request: NextRequest, response: NextResponse) {
  request.cookies.getAll().forEach(({ name }) => {
    if (name.startsWith('sb-') || name.includes('supabase')) {
      response.cookies.set({
        name,
        value: '',
        maxAge: 0,
        expires: new Date(0),
        path: '/',
      })
    }
  })
  response.headers.set('Cache-Control', 'no-store, max-age=0, must-revalidate')
  return response
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    await supabase.auth.signOut()
  } catch (err) {
    console.error('Sign out error:', err)
  }

  const accept = request.headers.get('accept') || ''
  if (accept.includes('application/json')) {
    return clearSupabaseCookies(request, NextResponse.json({ ok: true }))
  }

  return clearSupabaseCookies(
    request,
    NextResponse.redirect(new URL('/login?signedOut=1', request.url), { status: 302 })
  )
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    await supabase.auth.signOut()
  } catch (err) {
    console.error('Sign out error:', err)
  }

  return clearSupabaseCookies(
    request,
    NextResponse.redirect(new URL('/login?signedOut=1', request.url), { status: 302 })
  )
}
