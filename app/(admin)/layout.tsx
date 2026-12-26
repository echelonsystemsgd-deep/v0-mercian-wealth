import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AdminSidebar } from '@/components/admin/sidebar'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { NotificationCenter } from '@/components/admin/notification-center'
import { UserProfileDropdown } from '@/components/dashboard/user-profile-dropdown'
import { AdminCommandPalette } from '@/components/admin/command-palette'
import { InspectorProvider } from '@/hooks/use-inspector'
import { InspectorPanel } from '@/components/dashboard/inspector-panel'
import { InspectorToggle } from '@/components/dashboard/inspector-toggle'
import { AutopilotStatusPill } from '@/components/admin/autopilot-status-pill'
import { AdminLiveNotifier } from '@/components/admin/admin-live-notifier'
import { PushSubscribeButton } from '@/components/admin/push-subscribe-button'

export const metadata: Metadata = {
  title: 'Admin Dashboard',
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login?redirect=/admin')

  const db = supabaseAdmin || supabase
  const { data: profile } = await db
    .from('profiles')
    .select('role, is_suspended, full_name, avatar_url')
    .eq('id', user.id)
    .maybeSingle()

  const emailLower = user.email?.toLowerCase() ?? ''
  const isAdminEmail =
    emailLower === 'mercianwealthgs@gmail.com' ||
    emailLower === 'deepgurtej28@gmail.com' ||
    emailLower === 'gslegacywealth@gmail.com' ||
    emailLower.endsWith('@mercianwealth.com')
  const isAdminRole = profile?.role === 'admin'

  if ((!isAdminRole && !isAdminEmail) || profile?.is_suspended) {
    redirect('/unauthorized')
  }

  let resolvedAvatar: string | null = null
  if (profile?.avatar_url) {
    if (profile.avatar_url.startsWith('http') || profile.avatar_url.startsWith('data:')) {
      resolvedAvatar = profile.avatar_url
    } else {
      const { data: signedData } = await db.storage.from('avatars').createSignedUrl(profile.avatar_url, 3600)
      resolvedAvatar = signedData?.signedUrl ?? null
    }
  }

  const displayName = profile?.full_name || 'Director'

  return (
    <InspectorProvider>
      <div className="h-dvh w-full max-w-[100vw] bg-[#050505] text-foreground flex relative overflow-hidden">
        {/* Ambient background glow */}
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute top-0 left-64 w-[500px] h-[500px] rounded-full bg-[#DAA640]/5 blur-[160px]" />
          <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-[#DAA640]/4 blur-[120px]" />
        </div>

        {/* Zone 2: Navigation */}
        <AdminLiveNotifier userId={user.id} />
        <AdminSidebar
          initialProfile={{
            full_name: displayName,
            email: user.email || '',
            avatar_url: resolvedAvatar,
          }}
        />

        {/* Zone 3 & 4 Container — no z-index here so fixed z-50 modals rise cleanly above the sidebar */}
        <div className="flex-1 flex flex-col min-w-0 w-full relative h-dvh overflow-hidden">
          {/* Top bar (iOS PWA safe-area aware — fits cleanly within 320px+ mobile screens with zero overflow) */}
          <header className="shrink-0 z-20 w-full border-b border-white/10 bg-[#0B0B0D]/95 backdrop-blur-md pt-[env(safe-area-inset-top)]">
            <div className="h-14 w-full flex items-center px-3 sm:px-8 gap-1.5 sm:gap-4 min-w-0">
              <div className="w-10 lg:hidden shrink-0" />
              <AdminCommandPalette />
              <div className="flex-1 min-w-0" />
              <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
                <AutopilotStatusPill />
                <div className="h-5 w-px bg-white/10 hidden sm:block" />
                <PushSubscribeButton />
                <div className="h-5 w-px bg-white/10 hidden lg:block" />
                <div className="hidden lg:block">
                  <InspectorToggle />
                </div>
                <div className="h-5 w-px bg-white/10 hidden sm:block" />
                <NotificationCenter />
                <div className="h-5 w-px bg-white/10 hidden sm:block" />
                <UserProfileDropdown
                  fullName={displayName}
                  email={user.email!}
                  avatarLetter={(displayName ?? user.email ?? 'A')[0]}
                  profileLink="/admin/settings"
                />
              </div>
            </div>
          </header>

          {/* Main content + Inspector */}
          <div className="flex-1 flex min-h-0 min-w-0 overflow-hidden">
            <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden overscroll-y-contain p-3.5 sm:p-8 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
              {children}
            </main>
            {/* Zone 4: Inspector Panel */}
            <InspectorPanel />
          </div>
        </div>
      </div>
    </InspectorProvider>
  )
}

