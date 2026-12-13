import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email) return false
  const normalized = email.toLowerCase()
  return (
    normalized === 'mercianwealthgs@gmail.com' ||
    normalized === 'deepgurtej28@gmail.com' ||
    normalized === 'gslegacywealth@gmail.com' ||
    normalized.endsWith('@mercianwealth.com')
  )
}

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || supabaseUrl === 'https://placeholder.supabase.co') {
    console.warn(
      'Warning: NEXT_PUBLIC_SUPABASE_URL is not set or is using the placeholder in middleware.'
    )
  }

  const supabase = createServerClient(
    supabaseUrl || 'https://placeholder.supabase.co',
    supabaseAnonKey || 'placeholder-anon-key',
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Refresh session tokens
  const { data: { user } } = await supabase.auth.getUser()
  const { pathname, search } = request.nextUrl
  const isAdminEmail = isAuthorizedAdminEmail(user?.email)

  // Helper to fetch user profile role
  const getUserProfile = async () => {
    if (!user) return null
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, is_suspended')
      .eq('id', user.id)
      .maybeSingle()
    return profile
  }

  // Protect all /admin/* routes
  if (pathname.startsWith('/admin')) {
    if (!user) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('redirect', `${pathname}${search}`)
      return NextResponse.redirect(loginUrl)
    }
    if (!isAdminEmail) {
      const profile = await getUserProfile()
      const isAdmin = profile?.role === 'admin'
      if (!isAdmin || profile?.is_suspended) {
        return NextResponse.redirect(new URL('/unauthorized', request.url))
      }
    }
  }

  // Protect all /client/* routes
  if (pathname.startsWith('/client')) {
    if (!user) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('redirect', `${pathname}${search}`)
      return NextResponse.redirect(loginUrl)
    }
    const profile = await getUserProfile()
    const isAllowed = profile?.role === 'client' || profile?.role === 'admin' || isAdminEmail
    if (!isAllowed || profile?.is_suspended) {
      return NextResponse.redirect(new URL('/unauthorized', request.url))
    }
  }

  // Protect all /dashboard/* routes
  if (pathname.startsWith('/dashboard')) {
    if (!user) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('redirect', `${pathname}${search}`)
      return NextResponse.redirect(loginUrl)
    }
    const profile = await getUserProfile()
    if (profile?.is_suspended) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  // Protect all /profile routes
  if (pathname.startsWith('/profile')) {
    if (!user) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('redirect', `${pathname}${search}`)
      return NextResponse.redirect(loginUrl)
    }
    const profile = await getUserProfile()
    if (profile?.is_suspended) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  // Redirect logged-in users away from login/auth pages (unless explicitly signing out)
  const isSignedOutRedirect = request.nextUrl.searchParams.get('signedOut') === '1'
  if ((pathname === '/login' || pathname === '/signup' || pathname === '/forgot-password') && user && !isSignedOutRedirect) {
    const profile = await getUserProfile()
    const isAdmin = profile?.role === 'admin' || isAdminEmail
    const redirectParam = request.nextUrl.searchParams.get('redirect')

    if (redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')) {
      if (!redirectParam.startsWith('/admin') || isAdmin) {
        return NextResponse.redirect(new URL(redirectParam, request.url))
      }
    }

    if (isAdmin) {
      return NextResponse.redirect(new URL('/admin', request.url))
    } else if (profile?.role === 'client') {
      return NextResponse.redirect(new URL('/client', request.url))
    } else {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  // For protected routes, set no-store to prevent back button BFcache recovery
  if (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/client') ||
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/profile')
  ) {
    supabaseResponse.headers.set('Cache-Control', 'no-store, max-age=0, must-revalidate')
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/client/:path*',
    '/dashboard/:path*',
    '/profile/:path*',
    '/login',
    '/signup',
    '/forgot-password',
    '/reset-password',
  ],
}
