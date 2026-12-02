import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AdminSidebar } from '@/components/admin/sidebar'
import { createClient } from '@/lib/supabase/server'
import { NotificationCenter } from '@/components/admin/notification-center'
import { UserProfileDropdown } from '@/components/dashboard/user-profile-dropdown'
import { AdminCommandPalette } from '@/components/admin/command-palette'
import { InspectorProvider } from '@/hooks/use-inspector'
import { InspectorPanel } from '@/components/dashboard/inspector-panel'
import { InspectorToggle } from '@/components/dashboard/inspector-toggle'

export const metadata: Metadata = {
  title: 'Admin Dashboard',
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login?redirect=/admin')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, is_suspended, full_name')
    .eq('id', user.id)
    .maybeSingle()

  const emailLower = user.email?.toLowerCase() ?? ''
  const isAdminEmail =
    emailLower === 'deepgurtej28@gmail.com' ||
    emailLower === 'gslegacywealth@gmail.com' ||
    emailLower.endsWith('@mercianwealth.com')
  const isAdminRole = profile?.role === 'admin'

  if ((!isAdminRole && !isAdminEmail) || profile?.is_suspended) {
    redirect('/unauthorized')
  }

  const displayName = profile?.full_name || 'Director'

  return (
    <InspectorProvider>
      <div className="h-dvh bg-[#050505] text-foreground flex relative overflow-hidden">
        {/* Ambient background glow */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute top-0 left-64 w-[500px] h-[500px] rounded-full bg-[#DAA640]/5 blur-[160px]" />
          <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-[#DAA640]/4 blur-[120px]" />
        </div>

        {/* Zone 2: Navigation */}
        <AdminSidebar initialProfile={{ full_name: displayName, email: user.email || '' }} />

        {/* Zone 3 & 4 Container */}
        <div className="flex-1 flex flex-col min-w-0 relative z-10 h-dvh">
          {/* Top bar */}
          <header className="sticky top-0 z-30 h-14 border-b border-white/10 bg-[#0B0B0D]/90 backdrop-blur-md flex items-center px-4 sm:px-8 gap-4">
            <div className="w-10 lg:hidden shrink-0" />
            <AdminCommandPalette />
            <div className="flex-1" />
            <div className="flex items-center gap-4">
              <InspectorToggle />
              <div className="h-5 w-px bg-white/10" />
              <NotificationCenter />
              <div className="h-5 w-px bg-white/10" />
              <UserProfileDropdown
                fullName={displayName}
                email={user.email!}
                avatarLetter={(displayName ?? user.email ?? 'A')[0]}
                profileLink="/admin/settings"
              />
            </div>
          </header>

          {/* Main content + Inspector */}
          <div className="flex-1 flex overflow-hidden">
            <main className="flex-1 overflow-y-auto p-4 sm:p-8">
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

