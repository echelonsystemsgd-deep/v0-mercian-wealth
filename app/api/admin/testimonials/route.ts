import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { requireAdminSession } from "@/lib/admin-auth"
import { DEFAULT_TESTIMONIALS_META, type TestimonialsMeta } from "@/lib/cms-defaults"

async function getMeta(db: any): Promise<TestimonialsMeta> {
  const { data } = await db
    .from("website_content")
    .select("content")
    .eq("section_key", "testimonials_meta_v2")
    .maybeSingle()

  if (!data?.content) return { ...DEFAULT_TESTIMONIALS_META }
  return {
    ...DEFAULT_TESTIMONIALS_META,
    ...data.content,
    sources: data.content.sources || {},
    ratings: data.content.ratings || {},
    review_urls: data.content.review_urls || {},
  }
}

async function saveMeta(db: any, userId: string, meta: TestimonialsMeta) {
  await db.from("website_content").upsert(
    {
      section_key: "testimonials_meta_v2",
      content: meta,
      updated_at: new Date().toISOString(),
      updated_by: userId,
    },
    { onConflict: "section_key" }
  )
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminSession()
  if ("error" in auth) return auth.error

  const { searchParams } = new URL(req.url)
  const archived = searchParams.get("archived") === "true"

  try {
    const [meta, listRes] = await Promise.all([
      getMeta(auth.db),
      auth.db
        .from("testimonials")
        .select("*")
        .eq("is_archived", archived)
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false }),
    ])

    if (listRes.error) {
      return NextResponse.json({ error: listRes.error.message }, { status: 500 })
    }

    const items = (listRes.data || []).map((row: any) => ({
      ...row,
      source: meta.sources[row.id] || "Direct Client",
      rating: meta.ratings[row.id] || 5,
      review_url: meta.review_urls[row.id] || "",
    }))

    return NextResponse.json({ meta, items })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to load testimonials" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession()
  if ("error" in auth) return auth.error

  try {
    const body = await req.json()

    // Update global reviews visibility / header metadata
    if (body?.action === "update_meta") {
      const meta = await getMeta(auth.db)
      const nextMeta: TestimonialsMeta = {
        ...meta,
        show_on_homepage:
          typeof body.show_on_homepage === "boolean" ? body.show_on_homepage : meta.show_on_homepage,
        section_eyebrow:
          typeof body.section_eyebrow === "string" ? body.section_eyebrow : meta.section_eyebrow,
        section_headline:
          typeof body.section_headline === "string" ? body.section_headline : meta.section_headline,
      }
      await saveMeta(auth.db, auth.user.id, nextMeta)
      revalidatePath("/")
      return NextResponse.json({ meta: nextMeta })
    }

    if (!body?.client_name?.trim() || !body?.testimonial?.trim()) {
      return NextResponse.json({ error: "Client name and review text are required" }, { status: 400 })
    }

    const { data, error } = await auth.db
      .from("testimonials")
      .insert({
        client_name: String(body.client_name).trim(),
        company: body.company ? String(body.company).trim() : null,
        testimonial: String(body.testimonial).trim(),
        badge: body.badge ? String(body.badge).trim() : null,
        profile_image: body.profile_image || null,
        is_featured: body.is_featured !== undefined ? !!body.is_featured : true,
        is_archived: false,
      })
      .select("*")
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const meta = await getMeta(auth.db)
    meta.sources[data.id] = body.source === "Google Review" ? "Google Review" : "Direct Client"
    meta.ratings[data.id] = Math.min(5, Math.max(1, Number(body.rating) || 5))
    if (body.review_url) meta.review_urls[data.id] = String(body.review_url).trim()
    await saveMeta(auth.db, auth.user.id, meta)

    revalidatePath("/")
    return NextResponse.json({
      item: {
        ...data,
        source: meta.sources[data.id],
        rating: meta.ratings[data.id],
        review_url: meta.review_urls[data.id] || "",
      },
    })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to create review" }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdminSession()
  if ("error" in auth) return auth.error

  try {
    const body = await req.json()
    const id = body?.id as string
    if (!id) {
      return NextResponse.json({ error: "Review id is required" }, { status: 400 })
    }

    const patch: Record<string, any> = { updated_at: new Date().toISOString() }
    if (typeof body.client_name === "string") patch.client_name = body.client_name.trim()
    if (body.company !== undefined) patch.company = body.company ? String(body.company).trim() : null
    if (typeof body.testimonial === "string") patch.testimonial = body.testimonial.trim()
    if (body.badge !== undefined) patch.badge = body.badge ? String(body.badge).trim() : null
    if (body.profile_image !== undefined) patch.profile_image = body.profile_image
    if (typeof body.is_featured === "boolean") patch.is_featured = body.is_featured
    if (typeof body.is_archived === "boolean") patch.is_archived = body.is_archived

    const { data, error } = await auth.db
      .from("testimonials")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (body.source !== undefined || body.rating !== undefined || body.review_url !== undefined) {
      const meta = await getMeta(auth.db)
      if (body.source !== undefined) {
        meta.sources[id] = body.source === "Google Review" ? "Google Review" : "Direct Client"
      }
      if (body.rating !== undefined) {
        meta.ratings[id] = Math.min(5, Math.max(1, Number(body.rating) || 5))
      }
      if (body.review_url !== undefined) {
        meta.review_urls[id] = String(body.review_url || "").trim()
      }
      await saveMeta(auth.db, auth.user.id, meta)
    }

    revalidatePath("/")
    return NextResponse.json({ item: data })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to update review" }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminSession()
  if ("error" in auth) return auth.error

  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")
  if (!id) {
    return NextResponse.json({ error: "Review id is required" }, { status: 400 })
  }

  try {
    const { error } = await auth.db.from("testimonials").delete().eq("id", id)
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const meta = await getMeta(auth.db)
    delete meta.sources[id]
    delete meta.ratings[id]
    delete meta.review_urls[id]
    await saveMeta(auth.db, auth.user.id, meta)

    revalidatePath("/")
    return NextResponse.json({ deleted: true, id })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to delete review" }, { status: 500 })
  }
}
