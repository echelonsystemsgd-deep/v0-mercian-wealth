import { createClient } from '@/lib/supabase/client'

export async function performClientSignOut(redirectPath = '/login?signedOut=1') {
  try {
    const supabase = createClient()
    await supabase.auth.signOut({ scope: 'local' })
  } catch {
    // proceed with server cookie wipe even if client call fails
  }

  try {
    await fetch('/auth/signout', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
    })
  } catch {
    // ignore network race and still clear browser state
  }

  try {
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith('sb-')) {
        localStorage.removeItem(key)
      }
    })
  } catch {
    // ignore storage restriction
  }

  try {
    document.cookie.split(';').forEach((cookie) => {
      const name = cookie.split('=')[0]?.trim()
      if (name && name.startsWith('sb-')) {
        document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`
      }
    })
  } catch {
    // ignore cookie error
  }

  window.location.replace(redirectPath)
}
