"use client"

import { useState, useEffect, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import {
  Plus,
  Edit2,
  Archive,
  ArchiveRestore,
  Star,
  Loader2,
  ImageIcon,
  ExternalLink,
  X,
  Save,
  CheckCircle2,
  Sparkles,
  Trash2,
  Monitor,
  Globe,
  AlertCircle,
} from "lucide-react"
import {
  CATEGORY_LABELS,
  DEFAULT_REAL_PORTFOLIO_PROJECTS,
  type EmbedMode,
  type PortfolioCategory,
  type PortfolioProject,
} from "@/lib/cms-defaults"

const EMPTY_FORM = {
  project_name: "",
  client_name: "",
  category: "software" as PortfolioCategory,
  badge_type: "LIVE BUILD",
  description: "",
  highlightsText: "",
  tagsText: "",
  metric: "",
  website_link: "",
  cover_image: "",
  mobile_image: "",
  embed_mode: "interactive_showcase" as EmbedMode,
  sort_order: 1,
  is_featured: true,
}

export default function AdminPortfolioPage() {
  const supabase = createClient()
  const [items, setItems] = useState<PortfolioProject[]>([])
  const [loading, setLoading] = useState(true)
  const [showArchived, setShowArchived] = useState(false)
  const [modal, setModal] = useState<"create" | "edit" | null>(null)
  const [editing, setEditing] = useState<PortfolioProject | null>(null)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [desktopFile, setDesktopFile] = useState<File | null>(null)
  const [mobileFile, setMobileFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [seeding, setSeeding] = useState(false)
  const [toast, setToast] = useState<{ msg: string; error?: boolean } | null>(null)

  const showToast = (msg: string, error = false) => {
    setToast({ msg, error })
    setTimeout(() => setToast(null), 3500)
  }

  const loadItems = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/portfolio?archived=${showArchived}`, {
        cache: "no-store",
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Failed to load portfolio")
      setItems(json.items || [])
    } catch (err: any) {
      showToast(err.message || "Failed to load portfolio", true)
    } finally {
      setLoading(false)
    }
  }, [showArchived])

  useEffect(() => {
    loadItems()
  }, [loadItems])

  const handleSeedRealBuilds = async (archiveLegacy = true) => {
    setSeeding(true)
    try {
      const res = await fetch("/api/admin/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seed_real_builds", archive_legacy: archiveLegacy }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Seed failed")
      showToast(
        `Synced 4 real builds (${json.created} created, ${json.updated} updated). Live site updated.`
      )
      await loadItems()
    } catch (err: any) {
      showToast(err.message || "Failed to sync real builds", true)
    } finally {
      setSeeding(false)
    }
  }

  const openCreate = () => {
    setEditing(null)
    setForm({ ...EMPTY_FORM, sort_order: items.length + 1 })
    setDesktopFile(null)
    setMobileFile(null)
    setModal("create")
  }

  const openEdit = (item: PortfolioProject) => {
    setEditing(item)
    setForm({
      project_name: item.project_name,
      client_name: item.client_name ?? "",
      category: item.category,
      badge_type: item.badge_type || "LIVE BUILD",
      description: item.description || "",
      highlightsText: (item.highlights || []).join("\n"),
      tagsText: (item.tags || []).join(", "),
      metric: item.metric || "",
      website_link: item.website_link || "",
      cover_image: item.cover_image || "",
      mobile_image: item.mobile_image || "",
      embed_mode: item.embed_mode || "interactive_showcase",
      sort_order: item.sort_order || 1,
      is_featured: item.is_featured,
    })
    setDesktopFile(null)
    setMobileFile(null)
    setModal("edit")
  }

  const uploadToPortfolioBucket = async (file: File, prefix: string): Promise<string | null> => {
    const path = `portfolio/${prefix}-${Date.now()}-${file.name.replace(/\s+/g, "-")}`
    const { error } = await supabase.storage.from("portfolio").upload(path, file, { upsert: true })
    if (error) {
      showToast(`Image upload warning: ${error.message}`, true)
      return null
    }
    const {
      data: { publicUrl },
    } = supabase.storage.from("portfolio").getPublicUrl(path)
    return publicUrl
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      let cover_image = form.cover_image.trim() || "/work/uk-accountancy-os-desktop.jpg"
      let mobile_image = form.mobile_image.trim() || cover_image

      if (desktopFile) {
        const uploaded = await uploadToPortfolioBucket(desktopFile, "desktop")
        if (uploaded) cover_image = uploaded
      }
      if (mobileFile) {
        const uploaded = await uploadToPortfolioBucket(mobileFile, "mobile")
        if (uploaded) mobile_image = uploaded
      }

      const payload = {
        id: editing?.id,
        project_name: form.project_name,
        client_name: form.client_name,
        category: form.category,
        category_label: CATEGORY_LABELS[form.category],
        badge_type: form.badge_type,
        description: form.description,
        highlights: form.highlightsText,
        tags: form.tagsText,
        metric: form.metric,
        website_link: form.website_link,
        cover_image,
        mobile_image,
        embed_mode: form.embed_mode,
        sort_order: Number(form.sort_order) || 1,
        is_featured: form.is_featured,
      }

      const res = await fetch("/api/admin/portfolio", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Save failed")

      setModal(null)
      showToast(editing ? "Project updated — live site refreshed." : "Project published — live site refreshed.")
      await loadItems()
    } catch (err: any) {
      showToast(err.message || "Failed to save project", true)
    } finally {
      setSaving(false)
    }
  }

  const toggleFlag = async (item: PortfolioProject, field: "is_featured" | "is_archived") => {
    const nextVal = !item[field]
    try {
      const res = await fetch("/api/admin/portfolio", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, partial: true, [field]: nextVal }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Update failed")
      showToast(
        field === "is_featured"
          ? nextVal
            ? "Featured on Homepage SEC 06."
            : "Removed from Homepage SEC 06."
          : nextVal
            ? "Project archived."
            : "Project restored."
      )
      await loadItems()
    } catch (err: any) {
      showToast(err.message || "Update failed", true)
    }
  }

  const handleDelete = async (item: PortfolioProject) => {
    if (!window.confirm(`Permanently delete "${item.project_name}"?`)) return
    try {
      const res = await fetch(`/api/admin/portfolio?id=${encodeURIComponent(item.id)}`, {
        method: "DELETE",
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Delete failed")
      if (editing?.id === item.id) setModal(null)
      showToast("Project deleted — live site refreshed.")
      await loadItems()
    } catch (err: any) {
      showToast(err.message || "Delete failed", true)
    }
  }

  return (
    <div className="space-y-6 sm:space-y-8 relative">
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl border text-sm font-medium shadow-xl flex items-center gap-2 ${
            toast.error
              ? "bg-red-950/90 border-red-500/40 text-red-200"
              : "bg-emerald-950/90 border-emerald-500/40 text-emerald-200"
          }`}
        >
          {toast.error ? <AlertCircle size={14} /> : <CheckCircle2 size={14} />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-bold tracking-[0.2em] text-gold/80 uppercase">
            <ImageIcon size={12} /> Live Showcase &amp; Modals CMS
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-foreground mt-1">
            Portfolio &amp; Live Builds
          </h1>
          <p className="text-sm text-muted-foreground">
            Controls your Homepage (SEC 06) 2×2 showcase, `/portfolio` cards, and interactive project modals in real time.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap self-end sm:self-center">
          <a
            href="/portfolio"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-white/10 bg-white/5 text-zinc-300 hover:text-white text-xs font-semibold transition-all"
          >
            <ExternalLink size={13} /> View Live Page
          </a>
          <button
            onClick={() => handleSeedRealBuilds(true)}
            disabled={seeding}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-gold/25 bg-gold/10 text-gold text-xs font-bold hover:bg-gold/15 transition-all cursor-pointer disabled:opacity-50"
          >
            {seeding ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
            Sync 4 Real Builds
          </button>
          <button
            onClick={() => setShowArchived((v) => !v)}
            className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              showArchived
                ? "bg-amber-500/15 border-amber-500/30 text-amber-400"
                : "bg-card border-gold/15 text-muted-foreground hover:text-foreground"
            }`}
          >
            <Archive size={13} /> {showArchived ? "Viewing Archived" : "Archived"}
          </button>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-gold to-gold-light text-background text-xs font-bold hover:shadow-[0_0_24px_rgba(212,175,55,0.4)] transition-all cursor-pointer"
          >
            <Plus size={14} /> Add Build
          </button>
        </div>
      </div>

      {/* Sync Info Banner */}
      <div className="p-4 rounded-xl bg-[#0B0B0D] border border-gold/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs text-zinc-300 leading-relaxed">
          <strong className="text-gold">Modal Smart Framing:</strong>{" "}
          Use <code className="text-white">Live Embedded Iframe</code> for builds that allow cross-origin framing (e.g. <strong>VEYRA 3D Jewellery</strong>), and{" "}
          <code className="text-white">Interactive Showcase</code> for builds with <code className="text-zinc-400">X-Frame-Options: DENY/SAMEORIGIN</code> (e.g. <strong>UK Accountancy OS, Niraj Jewellers, ChitramTV UK</strong>) so visitors never see a broken grey iframe.
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 gap-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-64 rounded-2xl bg-card/50 animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="glass rounded-2xl border border-gold/15 p-10 flex flex-col items-center justify-center text-center space-y-4">
          <ImageIcon size={42} className="text-gold/30" />
          <div className="space-y-1 max-w-lg">
            <p className="font-serif text-xl font-bold text-foreground">
              {showArchived ? "No Archived Projects" : "Seed Your 4 Real Mercian Wealth Builds"}
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {showArchived
                ? "Archived projects will appear here so you can restore or permanently delete them."
                : `The public site currently displays your 4 live builds (${DEFAULT_REAL_PORTFOLIO_PROJECTS.map((p) => p.project_name).join(", ")}). Click below to import them into Supabase for full admin editing.`}
            </p>
          </div>
          {!showArchived && (
            <button
              onClick={() => handleSeedRealBuilds(true)}
              disabled={seeding}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-gold to-gold-light text-background text-xs font-bold cursor-pointer"
            >
              {seeding ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              Import 4 Real Builds Into Database
            </button>
          )}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-5">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => openEdit(item)}
              className="glass rounded-2xl border border-gold/10 overflow-hidden group hover:border-gold/30 transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 bg-[#030206]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.cover_image}
                    alt={item.project_name}
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-black/80 text-white font-mono text-[10px] font-bold">
                        #{item.sort_order}
                      </span>
                      {item.is_featured && (
                        <span className="px-2 py-0.5 rounded bg-gold text-black text-[10px] font-bold flex items-center gap-1">
                          <Star size={9} className="fill-current" /> Homepage SEC 06
                        </span>
                      )}
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        item.embed_mode === "live_iframe"
                          ? "bg-emerald-500/90 text-black"
                          : "bg-zinc-900/90 text-gold border border-gold/30"
                      }`}
                    >
                      {item.embed_mode === "live_iframe" ? "Live Iframe" : "Showcase + Launch"}
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-foreground">{item.project_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.category_label} {item.metric ? `· ${item.metric}` : ""}
                      </p>
                    </div>
                    {item.website_link && (
                      <a
                        href={item.website_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-gold hover:bg-gold/10"
                        title="Open live website"
                      >
                        <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                  <p className="text-xs text-zinc-400 line-clamp-2">{item.description}</p>
                </div>
              </div>

              <div
                className="px-4 pb-4 pt-3 border-t border-white/5 flex items-center gap-2 flex-wrap"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => openEdit(item)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-gold/15 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <Edit2 size={11} /> Edit
                </button>
                <button
                  onClick={() => toggleFlag(item, "is_featured")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs cursor-pointer ${
                    item.is_featured
                      ? "bg-gold/10 border-gold/30 text-gold"
                      : "bg-white/5 border-gold/15 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Star size={11} className={item.is_featured ? "fill-gold" : ""} />
                  {item.is_featured ? "Featured" : "Feature"}
                </button>
                <button
                  onClick={() => toggleFlag(item, "is_archived")}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-gold/15 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {item.is_archived ? <ArchiveRestore size={11} /> : <Archive size={11} />}
                  {item.is_archived ? "Restore" : "Archive"}
                </button>
                <button
                  onClick={() => handleDelete(item)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400 hover:bg-red-500/20 cursor-pointer ml-auto"
                >
                  <Trash2 size={11} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl glass border border-gold/20 rounded-2xl shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gold/10 pb-3">
              <h2 className="font-serif text-lg font-bold text-foreground">
                {modal === "edit" ? `Edit: ${editing?.project_name}` : "Add Portfolio Build"}
              </h2>
              <button
                onClick={() => setModal(null)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Project Name *</label>
                  <input
                    required
                    value={form.project_name}
                    onChange={(e) => setForm((p) => ({ ...p, project_name: e.target.value }))}
                    placeholder="e.g. UK Accountancy OS"
                    className="w-full bg-[#141417] border border-white/10 focus:border-[#DAA640] rounded-xl px-3.5 py-2.5 text-sm text-foreground outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Sort Order</label>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={form.sort_order}
                    onChange={(e) => setForm((p) => ({ ...p, sort_order: Number(e.target.value) || 1 }))}
                    className="w-full bg-[#141417] border border-white/10 focus:border-[#DAA640] rounded-xl px-3.5 py-2.5 text-sm text-foreground outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value as PortfolioCategory }))}
                    className="w-full bg-[#141417] border border-white/10 focus:border-[#DAA640] rounded-xl px-3 py-2.5 text-sm text-foreground outline-none"
                  >
                    <option value="software">Custom Software</option>
                    <option value="commerce">3D &amp; E-Commerce</option>
                    <option value="storefront">Luxury Storefront</option>
                    <option value="streaming">Streaming &amp; Subscriptions</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Modal Embed Mode</label>
                  <select
                    value={form.embed_mode}
                    onChange={(e) => setForm((p) => ({ ...p, embed_mode: e.target.value as EmbedMode }))}
                    className="w-full bg-[#141417] border border-white/10 focus:border-[#DAA640] rounded-xl px-3 py-2.5 text-sm text-foreground outline-none"
                  >
                    <option value="interactive_showcase">Interactive Showcase + Live Link</option>
                    <option value="live_iframe">Live Embedded Iframe</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Badge Label</label>
                  <input
                    value={form.badge_type}
                    onChange={(e) => setForm((p) => ({ ...p, badge_type: e.target.value }))}
                    placeholder="LIVE CLIENT SITE"
                    className="w-full bg-[#141417] border border-white/10 focus:border-[#DAA640] rounded-xl px-3 py-2.5 text-sm text-foreground outline-none"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                    <Globe size={12} /> Live Website URL *
                  </label>
                  <input
                    required
                    value={form.website_link}
                    onChange={(e) => setForm((p) => ({ ...p, website_link: e.target.value }))}
                    placeholder="https://..."
                    className="w-full bg-[#141417] border border-white/10 focus:border-[#DAA640] rounded-xl px-3.5 py-2.5 text-sm text-foreground outline-none font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Scope / Metric Tag</label>
                  <input
                    value={form.metric}
                    onChange={(e) => setForm((p) => ({ ...p, metric: e.target.value }))}
                    placeholder="e.g. Scope 02 · Flagship Storefront"
                    className="w-full bg-[#141417] border border-white/10 focus:border-[#DAA640] rounded-xl px-3.5 py-2.5 text-sm text-foreground outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Project Summary *</label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  className="w-full bg-[#141417] border border-white/10 focus:border-[#DAA640] rounded-xl px-3.5 py-2.5 text-sm text-foreground outline-none resize-none"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    What Was Engineered (1 per line)
                  </label>
                  <textarea
                    rows={4}
                    value={form.highlightsText}
                    onChange={(e) => setForm((p) => ({ ...p, highlightsText: e.target.value }))}
                    placeholder={"Real-time 3D WebGL viewer\nInstant PBR metal switching"}
                    className="w-full bg-[#141417] border border-white/10 focus:border-[#DAA640] rounded-xl px-3.5 py-2.5 text-xs text-foreground outline-none resize-none"
                  />
                </div>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Tags (comma separated)
                    </label>
                    <input
                      value={form.tagsText}
                      onChange={(e) => setForm((p) => ({ ...p, tagsText: e.target.value }))}
                      placeholder="NEXT.JS, THREE.JS, STRIPE"
                      className="w-full bg-[#141417] border border-white/10 focus:border-[#DAA640] rounded-xl px-3.5 py-2.5 text-xs text-foreground outline-none font-mono"
                    />
                  </div>
                  <label className="flex items-center gap-2.5 p-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_featured}
                      onChange={(e) => setForm((p) => ({ ...p, is_featured: e.target.checked }))}
                      className="w-4 h-4 accent-[#DAA640]"
                    />
                    <span className="text-xs text-zinc-200">
                      Feature in Homepage SEC 06 (2×2 Grid)
                    </span>
                  </label>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-white/10">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                    <Monitor size={12} /> Desktop Cover Image URL or Upload
                  </label>
                  <input
                    value={form.cover_image}
                    onChange={(e) => setForm((p) => ({ ...p, cover_image: e.target.value }))}
                    placeholder="/work/uk-accountancy-os-desktop.jpg"
                    className="w-full bg-[#141417] border border-white/10 rounded-xl px-3 py-2 text-xs text-foreground outline-none font-mono"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setDesktopFile(e.target.files?.[0] ?? null)}
                    className="w-full text-xs text-muted-foreground file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-white/10 file:bg-white/5 file:text-xs file:text-foreground"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Mobile Preview Image URL or Upload
                  </label>
                  <input
                    value={form.mobile_image}
                    onChange={(e) => setForm((p) => ({ ...p, mobile_image: e.target.value }))}
                    placeholder="/work/uk-accountancy-os-mobile.jpg"
                    className="w-full bg-[#141417] border border-white/10 rounded-xl px-3 py-2 text-xs text-foreground outline-none font-mono"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setMobileFile(e.target.files?.[0] ?? null)}
                    className="w-full text-xs text-muted-foreground file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-white/10 file:bg-white/5 file:text-xs file:text-foreground"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/10">
                {editing ? (
                  <button
                    type="button"
                    onClick={() => handleDelete(editing)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 hover:bg-red-500/20 cursor-pointer"
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                ) : (
                  <div />
                )}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="px-4 py-2 rounded-xl border border-white/10 text-sm text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[#DAA640] text-black text-sm font-semibold disabled:opacity-60 hover:bg-[#DAA640]/90 cursor-pointer"
                  >
                    {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                    {editing ? "Save & Publish" : "Create & Publish"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
