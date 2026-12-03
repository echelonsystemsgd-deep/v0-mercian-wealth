import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { requireAdminSession } from "@/lib/admin-auth"
import {
  DEFAULT_FAQS_CONTENT,
  DEFAULT_HOMEPAGE_CONTENT,
  DEFAULT_SCOPES_AND_ESTIMATOR,
  DEFAULT_TESTIMONIALS_META,
} from "@/lib/cms-defaults"

const ALLOWED_KEYS = new Set([
  "homepage_v2",
  "scopes_v2",
  "faqs_v2",
  "testimonials_meta_v2",
])

const DEFAULTS_MAP: Record<string, any> = {
  homepage_v2: DEFAULT_HOMEPAGE_CONTENT,
  scopes_v2: DEFAULT_SCOPES_AND_ESTIMATOR,
  faqs_v2: DEFAULT_FAQS_CONTENT,
  testimonials_meta_v2: DEFAULT_TESTIMONIALS_META,
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminSession()
  if ("error" in auth) return auth.error

  const { searchParams } = new URL(req.url)
  const key = searchParams.get("key")

  if (!key || !ALLOWED_KEYS.has(key)) {
    return NextResponse.json({ error: "Invalid CMS section key" }, { status: 400 })
  }

  try {
    const { data, error } = await auth.db
      .from("website_content")
      .select("section_key, content, updated_at")
      .eq("section_key", key)
      .maybeSingle()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      section_key: key,
      content: data?.content ?? DEFAULTS_MAP[key],
      is_default: !data?.content,
      updated_at: data?.updated_at ?? null,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to load CMS content" }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdminSession()
  if ("error" in auth) return auth.error

  try {
    const body = await req.json()
    const key = body?.section_key as string
    const content = body?.content

    if (!key || !ALLOWED_KEYS.has(key) || !content || typeof content !== "object") {
      return NextResponse.json({ error: "Invalid section_key or content payload" }, { status: 400 })
    }

    const { error } = await auth.db.from("website_content").upsert(
      {
        section_key: key,
        content,
        updated_at: new Date().toISOString(),
        updated_by: auth.user.id,
      },
      { onConflict: "section_key" }
    )

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Revalidate all public marketing pages immediately
    revalidatePath("/")
    revalidatePath("/services")
    revalidatePath("/portfolio")
    revalidatePath("/about")
    revalidatePath("/contact")
    revalidatePath("/pricing")

    return NextResponse.json({
      saved: true,
      section_key: key,
      updated_at: new Date().toISOString(),
    })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to save CMS content" }, { status: 500 })
  }
}
