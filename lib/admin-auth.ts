import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { supabaseAdmin } from "@/lib/supabase/admin"

export function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email) return false
  const normalized = email.toLowerCase()
  return (
    normalized === "mercianwealthgs@gmail.com" ||
    normalized === "deepgurtej28@gmail.com" ||
    normalized === "gslegacywealth@gmail.com" ||
    normalized.endsWith("@mercianwealth.com")
  )
}

export async function requireAdminSession() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) }
  }

  const db = supabaseAdmin || supabase
  const { data: profile } = await db
    .from("profiles")
    .select("role, is_suspended")
    .eq("id", user.id)
    .maybeSingle()

  const isAdmin = profile?.role === "admin" || isAuthorizedAdminEmail(user.email)
  if (!isAdmin || profile?.is_suspended) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) }
  }

  return {
    user,
    db,
  }
}
