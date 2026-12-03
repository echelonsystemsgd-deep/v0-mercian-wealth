"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Plus,
  Edit2,
  Archive,
  ArchiveRestore,
  Star,
  Loader2,
  MessageSquareQuote,
  X,
  Save,
  CheckCircle2,
  ExternalLink,
  Trash2,
  Eye,
  EyeOff,
  AlertCircle,
} from "lucide-react"
import {
  DEFAULT_TESTIMONIALS_META,
  type TestimonialItem,
  type TestimonialsMeta,
} from "@/lib/cms-defaults"

const EMPTY_FORM = {
  client_name: "",
  company: "",
  testimonial: "",
  badge: "",
  source: "Google Review" as "Google Review" | "Direct Client",
  rating: 5,
  review_url: "",
}

export default function AdminTestimonialsPage() {
  const [items, setItems] = useState<TestimonialItem[]>([])
  const [meta, setMeta] = useState<TestimonialsMeta>(DEFAULT_TESTIMONIALS_META)
  const [loading, setLoading] = useState(true)
  const [showArchived, setShowArchived] = useState(false)
  const [modal, setModal] = useState<"create" | "edit" | null>(null)
  const [editing, setEditing] = useState<TestimonialItem | null>(null)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [saving, setSaving] = useState(false)
  const [togglingVisibility, setTogglingVisibility] = useState(false)
  const [toast, setToast] = useState<{ msg: string; error?: boolean } | null>(null)

  const showToast = (msg: string, error = false) => {
    setToast({ msg, error })
    setTimeout(() => setToast(null), 3500)
  }

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/testimonials?archived=${showArchived}`, {
        cache: "no-store",
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Failed to load reviews")
      setItems(json.items || [])
      if (json.meta) setMeta(json.meta)
    } catch (err: any) {
      showToast(err.message || "Failed to load reviews", true)
    } finally {
      setLoading(false)
    }
  }, [showArchived])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleToggleHomepageVisibility = async () => {
    setTogglingVisibility(true)
    try {
      const nextShow = !meta.show_on_homepage
      const res = await fetch("/api/admin/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_meta", show_on_homepage: nextShow }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Failed to update visibility")
      setMeta(json.meta)
      showToast(
        nextShow
          ? "Homepage Reviews Band enabled (appears when at least 1 active review exists)."
          : "Homepage Reviews Band hidden."
      )
    } catch (err: any) {
      showToast(err.message || "Update failed", true)
    } finally {
      setTogglingVisibility(false)
    }
  }

  const openCreate = () => {
    setEditing(null)
    setForm({ ...EMPTY_FORM })
    setModal("create")
  }

  const openEdit = (item: TestimonialItem) => {
    setEditing(item)
    setForm({
      client_name: item.client_name,
      company: item.company ?? "",
      testimonial: item.testimonial,
      badge: item.badge ?? "",
      source: item.source || "Direct Client",
      rating: item.rating || 5,
      review_url: item.review_url || "",
    })
    setModal("edit")
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch("/api/admin/testimonials", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing?.id,
          ...form,
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Save failed")
      setModal(null)
      showToast(editing ? "Review updated." : "Verified review published.")
      await loadData()
    } catch (err: any) {
      showToast(err.message || "Save failed", true)
    } finally {
      setSaving(false)
    }
  }

  const toggleFlag = async (item: TestimonialItem, field: "is_featured" | "is_archived") => {
    try {
      const res = await fetch("/api/admin/testimonials", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, [field]: !item[field] }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Update failed")
      await loadData()
    } catch (err: any) {
      showToast(err.message || "Update failed", true)
    }
  }

  const handleDelete = async (item: TestimonialItem) => {
    if (!window.confirm(`Permanently delete review from "${item.client_name}"?`)) return
    try {
      const res = await fetch(`/api/admin/testimonials?id=${encodeURIComponent(item.id)}`, {
        method: "DELETE",
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Delete failed")
      if (editing?.id === item.id) setModal(null)
      showToast("Review deleted.")
      await loadData()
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
            <MessageSquareQuote size={12} /> Verified Client &amp; Google Reviews
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-foreground mt-1">
            Testimonials &amp; Reviews
          </h1>
          <p className="text-sm text-muted-foreground">
            Publish verified Google Business Profile and direct client reviews. Zero placeholder reviews ever appear publicly.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap self-end sm:self-center">
          <a
            href="https://share.google/nrwvFRnDwIeWKR5mi"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-gold/25 bg-gold/5 text-gold text-xs font-bold hover:bg-gold/10"
          >
            <ExternalLink size={13} /> Google Profile
          </a>
          <button
            onClick={() => setShowArchived((v) => !v)}
            className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
              showArchived
                ? "bg-amber-500/15 border-amber-500/30 text-amber-400"
                : "bg-card border-gold/15 text-muted-foreground hover:text-foreground"
            }`}
          >
            <Archive size={13} /> {showArchived ? "Viewing Archived" : "Archived"}
          </button>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-gold to-gold-light text-background text-xs font-bold cursor-pointer"
          >
            <Plus size={14} /> Add Verified Review
          </button>
        </div>
      </div>

      {/* Homepage Visibility Control Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#0B0B0D] border border-gold/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-white">
            Homepage Reviews Section:{" "}
            <span className={meta.show_on_homepage ? "text-emerald-400" : "text-zinc-400"}>
              {meta.show_on_homepage ? "ENABLED" : "HIDDEN (Zero-Fabrication Default)"}
            </span>
          </p>
          <p className="text-xs text-zinc-400">
            Keep hidden until you have verified real client or Google reviews ready below. Remove any legacy demo rows before enabling.
          </p>
        </div>
        <button
          type="button"
          disabled={togglingVisibility}
          onClick={handleToggleHomepageVisibility}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold shrink-0 cursor-pointer transition-all ${
            meta.show_on_homepage
              ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
              : "bg-white/5 border-white/15 text-zinc-300 hover:border-gold/40"
          }`}
        >
          {togglingVisibility ? (
            <Loader2 size={14} className="animate-spin" />
          ) : meta.show_on_homepage ? (
            <Eye size={14} />
          ) : (
            <EyeOff size={14} />
          )}
          {meta.show_on_homepage ? "Visible on Homepage" : "Hidden on Homepage"}
        </button>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-44 rounded-2xl bg-card/50 animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="glass rounded-2xl border border-gold/10 p-10 text-center space-y-3">
          <MessageSquareQuote size={40} className="text-gold/30 mx-auto" />
          <p className="font-serif text-xl font-bold text-foreground">
            {showArchived ? "No Archived Reviews" : "No Published Reviews Yet"}
          </p>
          <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
            Your Google Business Profile link stays active in the Footer and `/contact`. Whenever a real client leaves a Google or direct review, add it here and enable the homepage band.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => openEdit(item)}
              className="glass rounded-2xl border border-gold/10 hover:border-gold/30 p-5 space-y-4 cursor-pointer flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-gold">
                    {Array.from({ length: item.rating || 5 }).map((_, i) => (
                      <Star key={i} size={12} className="fill-gold" />
                    ))}
                  </div>
                  <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 font-mono text-[10px] text-zinc-300">
                    {item.source || "Direct Client"}
                  </span>
                </div>

                <div>
                  <p className="text-sm font-semibold text-foreground">{item.client_name}</p>
                  <p className="text-xs text-muted-foreground">{item.company || "Verified Client"}</p>
                </div>

                <p className="text-xs text-zinc-300 leading-relaxed italic line-clamp-4">
                  &ldquo;{item.testimonial}&rdquo;
                </p>
              </div>

              <div
                className="flex items-center gap-1.5 pt-3 border-t border-white/10"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => openEdit(item)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 border border-gold/15 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <Edit2 size={11} /> Edit
                </button>
                <button
                  onClick={() => toggleFlag(item, "is_featured")}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer ${
                    item.is_featured
                      ? "bg-gold/10 border-gold/30 text-gold"
                      : "bg-white/5 border-gold/15 text-muted-foreground"
                  }`}
                >
                  <Star size={11} className={item.is_featured ? "fill-gold" : ""} />
                </button>
                <button
                  onClick={() => toggleFlag(item, "is_archived")}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 border border-gold/15 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                  title={item.is_archived ? "Restore" : "Archive"}
                >
                  {item.is_archived ? <ArchiveRestore size={11} /> : <Archive size={11} />}
                </button>
                <button
                  onClick={() => handleDelete(item)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400 hover:bg-red-500/20 cursor-pointer ml-auto"
                  title="Delete review"
                >
                  <Trash2 size={11} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg glass border border-gold/20 rounded-2xl shadow-2xl p-6 space-y-5 max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gold/10 pb-3">
              <h2 className="font-serif text-lg font-bold text-foreground">
                {modal === "edit" ? "Edit Verified Review" : "Add Verified Review"}
              </h2>
              <button
                onClick={() => setModal(null)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Source</label>
                  <select
                    value={form.source}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        source: e.target.value as "Google Review" | "Direct Client",
                      }))
                    }
                    className="w-full bg-[#141417] border border-white/10 rounded-xl px-3 py-2.5 text-sm text-foreground outline-none"
                  >
                    <option value="Google Review">Google Review</option>
                    <option value="Direct Client">Direct Client</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Star Rating</label>
                  <select
                    value={form.rating}
                    onChange={(e) => setForm((p) => ({ ...p, rating: Number(e.target.value) || 5 }))}
                    className="w-full bg-[#141417] border border-white/10 rounded-xl px-3 py-2.5 text-sm text-foreground outline-none"
                  >
                    <option value={5}>5 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={3}>3 Stars</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Reviewer Name / Role *</label>
                <input
                  required
                  value={form.client_name}
                  onChange={(e) => setForm((p) => ({ ...p, client_name: e.target.value }))}
                  placeholder="e.g. Verified Google Reviewer"
                  className="w-full bg-[#141417] border border-white/10 focus:border-[#DAA640] rounded-xl px-4 py-2.5 text-sm text-foreground outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Business / Sector</label>
                  <input
                    value={form.company}
                    onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
                    placeholder="e.g. Fine Jewellery · London"
                    className="w-full bg-[#141417] border border-white/10 focus:border-[#DAA640] rounded-xl px-3.5 py-2.5 text-sm text-foreground outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Review Link (Optional)</label>
                  <input
                    value={form.review_url}
                    onChange={(e) => setForm((p) => ({ ...p, review_url: e.target.value }))}
                    placeholder="https://share.google/..."
                    className="w-full bg-[#141417] border border-white/10 focus:border-[#DAA640] rounded-xl px-3.5 py-2.5 text-xs text-foreground outline-none font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Review Quote *</label>
                <textarea
                  required
                  rows={4}
                  value={form.testimonial}
                  onChange={(e) => setForm((p) => ({ ...p, testimonial: e.target.value }))}
                  placeholder="Exact verified client review..."
                  className="w-full bg-[#141417] border border-white/10 focus:border-[#DAA640] rounded-xl px-4 py-2.5 text-sm text-foreground outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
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
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[#DAA640] text-black text-sm font-semibold disabled:opacity-60 cursor-pointer"
                >
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                  {editing ? "Update Review" : "Save Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
