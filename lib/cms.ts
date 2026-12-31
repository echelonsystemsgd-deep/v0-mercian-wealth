import { supabaseAdmin } from "@/lib/supabase/admin"
import {
  CATEGORY_LABELS,
  DEFAULT_FAQS_CONTENT,
  DEFAULT_HOMEPAGE_CONTENT,
  DEFAULT_REAL_PORTFOLIO_PROJECTS,
  DEFAULT_SCOPES_AND_ESTIMATOR,
  DEFAULT_TESTIMONIALS_META,
  type EmbedMode,
  type FaqsContent,
  type HomepageContent,
  type PortfolioCategory,
  type PortfolioProject,
  type ScopesAndEstimatorConfig,
  type TestimonialItem,
  type TestimonialsMeta,
} from "@/lib/cms-defaults"

export * from "@/lib/cms-defaults"

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function mapDbRowToPortfolioProject(row: any, idx = 0): PortfolioProject {
  const meta = safeParseJson<{
    slug?: string
    category?: PortfolioCategory
    embed_mode?: EmbedMode
    sort_order?: number
    highlights?: string[]
  }>(row.case_study_metrics, {})

  const rawCategory = meta.category
  const category: PortfolioCategory =
    rawCategory === "software" ||
    rawCategory === "commerce" ||
    rawCategory === "storefront" ||
    rawCategory === "streaming"
      ? rawCategory
      : row.industry?.toLowerCase().includes("3d")
        ? "commerce"
        : row.industry?.toLowerCase().includes("stream")
          ? "streaming"
          : row.industry?.toLowerCase().includes("storefront") || row.industry?.toLowerCase().includes("jewel")
            ? "storefront"
            : "software"

  const embed_mode: EmbedMode =
    meta.embed_mode === "live_iframe" || meta.embed_mode === "interactive_showcase"
      ? meta.embed_mode
      : row.gradient === "live_iframe"
        ? "live_iframe"
        : "interactive_showcase"

  const slug =
    meta.slug ||
    String(row.project_name || `project-${idx}`)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")

  const mobileFromGallery =
    Array.isArray(row.gallery_images) && row.gallery_images.length > 0
      ? row.gallery_images[0]
      : ""

  return {
    id: String(row.id),
    slug,
    project_name: row.project_name || "Untitled Build",
    client_name: row.client_name ?? null,
    category,
    category_label: row.industry || CATEGORY_LABELS[category],
    badge_type: row.badge_type || "LIVE BUILD",
    description: row.description || "",
    highlights: Array.isArray(meta.highlights) ? meta.highlights.filter(Boolean) : [],
    tags: Array.isArray(row.tech_stack) ? row.tech_stack.filter(Boolean) : [],
    metric: row.metric || "",
    website_link: row.website_link || row.live_demo_url || "",
    cover_image: row.cover_image || "/work/uk-accountancy-os-desktop.jpg",
    mobile_image: mobileFromGallery || row.cover_image || "/work/uk-accountancy-os-mobile.jpg",
    embed_mode,
    sort_order: typeof meta.sort_order === "number" ? meta.sort_order : idx + 1,
    is_featured: !!row.is_featured,
    is_archived: !!row.is_archived,
    under_construction: !!row.under_construction,
    created_at: row.created_at,
  }
}

async function withTimeout<T>(promise: PromiseLike<T>, ms = 3500): Promise<T | null> {
  return Promise.race([
    Promise.resolve(promise),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), ms)),
  ])
}

async function readWebsiteContentKey<T>(sectionKey: string): Promise<T | null> {
  if (!supabaseAdmin) return null
  try {
    const res = await withTimeout(
      supabaseAdmin
        .from("website_content")
        .select("content")
        .eq("section_key", sectionKey)
        .maybeSingle(),
      3500
    )

    if (!res || res.error || !res.data?.content) return null
    return res.data.content as T
  } catch {
    return null
  }
}

function deepMergeHomepage(saved: Partial<HomepageContent> | null): HomepageContent {
  if (!saved) return DEFAULT_HOMEPAGE_CONTENT
  return {
    hero: { ...DEFAULT_HOMEPAGE_CONTENT.hero, ...(saved.hero || {}) },
    approach: { ...DEFAULT_HOMEPAGE_CONTENT.approach, ...(saved.approach || {}) },
    websites: {
      ...DEFAULT_HOMEPAGE_CONTENT.websites,
      ...(saved.websites || {}),
      tags:
        Array.isArray(saved.websites?.tags) && saved.websites.tags.length > 0
          ? saved.websites.tags
          : DEFAULT_HOMEPAGE_CONTENT.websites.tags,
    },
    automation: {
      ...DEFAULT_HOMEPAGE_CONTENT.automation,
      ...(saved.automation || {}),
      tags:
        Array.isArray(saved.automation?.tags) && saved.automation.tags.length > 0
          ? saved.automation.tags
          : DEFAULT_HOMEPAGE_CONTENT.automation.tags,
    },
    intelligence: {
      ...DEFAULT_HOMEPAGE_CONTENT.intelligence,
      ...(saved.intelligence || {}),
      tags:
        Array.isArray(saved.intelligence?.tags) && saved.intelligence.tags.length > 0
          ? saved.intelligence.tags
          : DEFAULT_HOMEPAGE_CONTENT.intelligence.tags,
    },
    workTeaser: { ...DEFAULT_HOMEPAGE_CONTENT.workTeaser, ...(saved.workTeaser || {}) },
    method: {
      ...DEFAULT_HOMEPAGE_CONTENT.method,
      ...(saved.method || {}),
      phases:
        Array.isArray(saved.method?.phases) && saved.method.phases.length > 0
          ? saved.method.phases
          : DEFAULT_HOMEPAGE_CONTENT.method.phases,
    },
    closingCta: { ...DEFAULT_HOMEPAGE_CONTENT.closingCta, ...(saved.closingCta || {}) },
    footer: { ...DEFAULT_HOMEPAGE_CONTENT.footer, ...(saved.footer || {}) },
  }
}

export async function getHomepageContent(): Promise<HomepageContent> {
  const saved = await readWebsiteContentKey<Partial<HomepageContent>>("homepage_v2")
  return deepMergeHomepage(saved)
}

export async function getScopesAndEstimator(): Promise<ScopesAndEstimatorConfig> {
  const saved = await readWebsiteContentKey<Partial<ScopesAndEstimatorConfig>>("scopes_v2")
  if (!saved) return DEFAULT_SCOPES_AND_ESTIMATOR
  return {
    ...DEFAULT_SCOPES_AND_ESTIMATOR,
    ...saved,
    bands:
      Array.isArray(saved.bands) && saved.bands.length > 0
        ? saved.bands
        : DEFAULT_SCOPES_AND_ESTIMATOR.bands,
    estimatorDefaults: {
      ...DEFAULT_SCOPES_AND_ESTIMATOR.estimatorDefaults,
      ...(saved.estimatorDefaults || {}),
    },
    estimatorPresets:
      Array.isArray(saved.estimatorPresets) && saved.estimatorPresets.length > 0
        ? saved.estimatorPresets
        : DEFAULT_SCOPES_AND_ESTIMATOR.estimatorPresets,
  }
}

export async function getFaqsContent(): Promise<FaqsContent> {
  const saved = await readWebsiteContentKey<Partial<FaqsContent>>("faqs_v2")
  if (!saved) return DEFAULT_FAQS_CONTENT
  return {
    services:
      Array.isArray(saved.services) && saved.services.length > 0
        ? saved.services
        : DEFAULT_FAQS_CONTENT.services,
    about:
      Array.isArray(saved.about) && saved.about.length > 0
        ? saved.about
        : DEFAULT_FAQS_CONTENT.about,
  }
}

const REAL_DOMAINS = [
  "uk-accountancy-os-prototype.vercel.app",
  "veyra-premium-3-d-jewellery-e-comme.vercel.app",
  "niraj-jewellers.co.uk",
  "chitramtvstreaming.co.uk",
]

export async function getPortfolioProjects(options?: {
  featuredOnly?: boolean
  includeArchived?: boolean
}): Promise<PortfolioProject[]> {
  const featuredOnly = options?.featuredOnly ?? false
  const includeArchived = options?.includeArchived ?? false

  if (!supabaseAdmin) {
    return featuredOnly
      ? DEFAULT_REAL_PORTFOLIO_PROJECTS.filter((p) => p.is_featured)
      : DEFAULT_REAL_PORTFOLIO_PROJECTS
  }

  try {
    let query = supabaseAdmin.from("portfolio_items").select("*")
    if (!includeArchived) {
      query = query.eq("is_archived", false)
    }

    const res = await withTimeout(query.order("created_at", { ascending: true }), 3500)
    const data = res?.data
    const error = res?.error
    if (!res || error || !data || data.length === 0) {
      return featuredOnly
        ? DEFAULT_REAL_PORTFOLIO_PROJECTS.filter((p) => p.is_featured)
        : DEFAULT_REAL_PORTFOLIO_PROJECTS
    }

    // Only treat portfolio_items as migrated to v2.1 once rows carry structured version: 2 metadata
    // (created automatically when seeding or saving via /admin/portfolio).
    const hasV2Structured = data.some((row: any) => {
      const parsed = safeParseJson<{ version?: number }>(row.case_study_metrics, {})
      return parsed.version === 2
    })

    if (!hasV2Structured && !includeArchived) {
      return featuredOnly
        ? DEFAULT_REAL_PORTFOLIO_PROJECTS.filter((p) => p.is_featured)
        : DEFAULT_REAL_PORTFOLIO_PROJECTS
    }

    const mapped = data
      .map((row: any, idx: number) => mapDbRowToPortfolioProject(row, idx))
      .sort((a, b) => a.sort_order - b.sort_order)

    if (featuredOnly) {
      const featured = mapped.filter((p) => p.is_featured)
      return featured.length > 0 ? featured : mapped.slice(0, 4)
    }

    return mapped
  } catch {
    return featuredOnly
      ? DEFAULT_REAL_PORTFOLIO_PROJECTS.filter((p) => p.is_featured)
      : DEFAULT_REAL_PORTFOLIO_PROJECTS
  }
}

export async function getTestimonialsMeta(): Promise<TestimonialsMeta> {
  const saved = await readWebsiteContentKey<Partial<TestimonialsMeta>>("testimonials_meta_v2")
  if (!saved) return DEFAULT_TESTIMONIALS_META
  return {
    ...DEFAULT_TESTIMONIALS_META,
    ...saved,
    sources: saved.sources || {},
    ratings: saved.ratings || {},
    review_urls: saved.review_urls || {},
  }
}

export async function getPublishedTestimonials(): Promise<{
  meta: TestimonialsMeta
  items: TestimonialItem[]
}> {
  const meta = await getTestimonialsMeta()
  if (!supabaseAdmin) {
    return { meta, items: [] }
  }

  try {
    const res = await withTimeout(
      supabaseAdmin
        .from("testimonials")
        .select("*")
        .eq("is_archived", false)
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false }),
      3500
    )
    const data = res?.data
    const error = res?.error

    if (!res || error || !data) {
      return { meta, items: [] }
    }

    const items: TestimonialItem[] = data.map((row: any) => ({
      id: String(row.id),
      client_name: row.client_name,
      company: row.company ?? null,
      testimonial: row.testimonial,
      badge: row.badge ?? null,
      profile_image: row.profile_image ?? null,
      is_featured: !!row.is_featured,
      is_archived: !!row.is_archived,
      source: meta.sources[row.id] || "Direct Client",
      rating: meta.ratings[row.id] || 5,
      review_url: meta.review_urls[row.id] || "",
      created_at: row.created_at,
    }))

    return { meta, items }
  } catch {
    return { meta, items: [] }
  }
}
