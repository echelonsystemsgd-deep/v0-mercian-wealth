import { createBrowserClient } from '@supabase/ssr'

let browserClient: ReturnType<typeof createBrowserClient> | null = null

export function createClient() {
  if (typeof window !== 'undefined' && browserClient) {
    return browserClient
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || supabaseUrl === 'https://placeholder.supabase.co') {
    console.warn(
      'Warning: NEXT_PUBLIC_SUPABASE_URL is not set or is using the placeholder. ' +
      'Please ensure NEXT_PUBLIC_SUPABASE_URL is configured in your Vercel Project Settings (Production environment) ' +
      'and that you trigger a redeploy (ideally with clean build cache).'
    )
  }

  const client = createBrowserClient(
    supabaseUrl || 'https://placeholder.supabase.co',
    supabaseAnonKey || 'placeholder-anon-key'
  )

  if (typeof window !== 'undefined') {
    browserClient = client
  }

  return client
}
