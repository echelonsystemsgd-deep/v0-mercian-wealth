import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { requireAdminSession } from "@/lib/admin-auth"
import {
  CATEGORY_LABELS,
  DEFAULT_REAL_PORTFOLIO_PROJECTS,
  mapDbRowToPortfolioProject,
  type EmbedMode,
  type PortfolioCategory,
} from "@/lib/cms"

function buildDbPayload(body: any) {
  const category: PortfolioCategory =
    body.category === "software" ||
    body.category === "commerce" ||
    body.category === "storefront" ||
    body.category === "streaming"
      ? body.category
      : "software"

  const embed_mode: EmbedMode =
    body.embed_mode === "live_iframe" ? "live_iframe" : "interactive_showcase"

  const slug =
    (body.slug || body.project_name || "project")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "project"

  const highlights: string[] = Array.isArray(body.highlights)
    ? body.highlights.map((h: any) => String(h).trim()).filter(Boolean)
    : typeof body.highlights === "string"
      ? body.highlights
          .split("\n")
          .map((h: string) => h.trim())
          .filter(Boolean)
      : []

  const tags: string[] = Array.isArray(body.tags)
    ? body.tags.map((t: any) => String(t).trim()).filter(Boolean)
    : typeof body.tags === "string"
      ? body.tags
          .split(",")
          .map((t: string) => t.trim())
          .filter(Boolean)
      : []

  const sortOrder = Number.isFinite(Number(body.sort_order)) ? Number(body.sort_order) : 1
  const mobileImage = String(body.mobile_image || "").trim()

  return {
    project_name: String(body.project_name || "").trim(),
    client_name: body.client_name ? String(body.client_name).trim() : null,
    description: body.description ? String(body.description).trim() : null,
    industry: String(body.category_label || CATEGORY_LABELS[category]).trim(),
    website_link: body.website_link ? String(body.website_link).trim() : null,
    live_demo_url: body.website_link ? String(body.website_link).trim() : null,
    cover_image: String(body.cover_image || "/work/uk-accountancy-os-desktop.jpg").trim(),
    gallery_images: mobileImage ? [mobileImage] : [],
    metric: body.metric ? String(body.metric).trim() : null,
    badge_type: String(body.badge_type || "LIVE BUILD").trim(),
    tech_stack: tags,
    gradient: embed_mode,
    case_study_metrics: JSON.stringify({
      version: 2,
      slug,
      category,
      embed_mode,
      sort_order: sortOrder,
      highlights,
    }),
    under_construction: !!body.under_construction,
    is_featured: body.is_featured !== undefined ? !!body.is_featured : true,
    is_archived: !!body.is_archived,
    updated_at: new Date().toISOString(),
  }
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminSession()
  if ("error" in auth) return auth.error

  const { searchParams } = new URL(req.url)
  const archived = searchParams.get("archived") === "true"

  try {
    const { data, error } = await auth.db
      .from("portfolio_items")
      .select("*")
      .eq("is_archived", archived)
      .order("created_at", { ascending: true })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const mapped = (data || [])
      .map((row: any, idx: number) => mapDbRowToPortfolioProject(row, idx))
      .sort((a, b) => a.sort_order - b.sort_order)

    return NextResponse.json({ items: mapped })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to load portfolio" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession()
  if ("error" in auth) return auth.error

  try {
    const body = await req.json()

    // Seed the 4 real Mercian Wealth builds cleanly (archiving legacy demo rows if requested)
    if (body?.action === "seed_real_builds") {
      if (body.archive_legacy) {
        await auth.db
          .from("portfolio_items")
          .update({ is_archived: true, is_featured: false })
          .not(
            "website_link",
            "in",
            `(${DEFAULT_REAL_PORTFOLIO_PROJECTS.map((p) => `"${p.website_link}"`).join(",")})`
          )
      }

      const { data: existing } = await auth.db.from("portfolio_items").select("id, website_link, project_name")
      const existingByLink = new Map<string, string>()
      for (const row of existing || []) {
        if (row.website_link) existingByLink.set(row.website_link.toLowerCase(), row.id)
      }

      let created = 0
      let updated = 0

      for (const proj of DEFAULT_REAL_PORTFOLIO_PROJECTS) {
        const payload = buildDbPayload(proj)
        const existingId = existingByLink.get(proj.website_link.toLowerCase())
        if (existingId) {
          const { error } = await auth.db
            .from("portfolio_items")
            .update({ ...payload, is_archived: false })
            .eq("id", existingId)
          if (error) throw error
          updated++
        } else {
          const { error } = await auth.db.from("portfolio_items").insert(payload)
          if (error) throw error
          created++
        }
      }

      revalidatePath("/")
      revalidatePath("/portfolio")
      return NextResponse.json({ seeded: true, created, updated })
    }

    if (!body?.project_name?.trim()) {
      return NextResponse.json({ error: "Project name is required" }, { status: 400 })
    }

    const payload = buildDbPayload(body)
    const { data, error } = await auth.db.from("portfolio_items").insert(payload).select("*").single()
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    revalidatePath("/")
    revalidatePath("/portfolio")
    return NextResponse.json({ item: mapDbRowToPortfolioProject(data) })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to save portfolio project" }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdminSession()
  if ("error" in auth) return auth.error

  try {
    const body = await req.json()
    const id = body?.id as string
    if (!id) {
      return NextResponse.json({ error: "Project id is required" }, { status: 400 })
    }

    // Fast partial toggle (featured / archived / embed_mode)
    if (body?.partial === true) {
      const patch: Record<string, any> = { updated_at: new Date().toISOString() }
      if (typeof body.is_featured === "boolean") patch.is_featured = body.is_featured
      if (typeof body.is_archived === "boolean") patch.is_archived = body.is_archived
      const { data, error } = await auth.db
        .from("portfolio_items")
        .update(patch)
        .eq("id", id)
        .select("*")
        .single()
      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
      revalidatePath("/")
      revalidatePath("/portfolio")
      return NextResponse.json({ item: mapDbRowToPortfolioProject(data) })
    }

    const payload = buildDbPayload(body)
    const { data, error } = await auth.db
      .from("portfolio_items")
      .update(payload)
      .eq("id", id)
      .select("*")
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    revalidatePath("/")
    revalidatePath("/portfolio")
    return NextResponse.json({ item: mapDbRowToPortfolioProject(data) })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to update project" }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminSession()
  if ("error" in auth) return auth.error

  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")
  if (!id) {
    return NextResponse.json({ error: "Project id is required" }, { status: 400 })
  }

  try {
    const { error } = await auth.db.from("portfolio_items").delete().eq("id", id)
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    revalidatePath("/")
    revalidatePath("/portfolio")
    return NextResponse.json({ deleted: true, id })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to delete project" }, { status: 500 })
  }
}
