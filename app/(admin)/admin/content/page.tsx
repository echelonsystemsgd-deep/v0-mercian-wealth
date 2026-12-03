"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Save,
  Loader2,
  RefreshCw,
  AlertTriangle,
  Layers,
  FileJson,
  Sparkles,
  CheckCircle2,
  ExternalLink,
  Plus,
  Trash2,
} from "lucide-react"
import {
  DEFAULT_FAQS_CONTENT,
  DEFAULT_HOMEPAGE_CONTENT,
  type FaqsContent,
  type HomepageContent,
} from "@/lib/cms-defaults"

type EditorTab = "hero" | "pillars" | "method" | "closing_footer" | "faqs"

const TABS: { key: EditorTab; label: string }[] = [
  { key: "hero", label: "01 · Hero" },
  { key: "pillars", label: "02 · Pillars (SEC 02–05)" },
  { key: "method", label: "03 · Method (SEC 07)" },
  { key: "closing_footer", label: "04 · Closing CTA & Footer" },
  { key: "faqs", label: "05 · Live FAQs" },
]

export default function AdminContentPage() {
  const [activeTab, setActiveTab] = useState<EditorTab>("hero")
  const [homepage, setHomepage] = useState<HomepageContent>(DEFAULT_HOMEPAGE_CONTENT)
  const [faqs, setFaqs] = useState<FaqsContent>(DEFAULT_FAQS_CONTENT)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editMode, setEditMode] = useState<"form" | "json">("form")
  const [rawJson, setRawJson] = useState("")
  const [jsonError, setJsonError] = useState<string | null>(null)
  const [toast, setToast] = useState<{ msg: string; error?: boolean } | null>(null)

  const showToast = (msg: string, error = false) => {
    setToast({ msg, error })
    setTimeout(() => setToast(null), 3500)
  }

  const syncJsonFromState = useCallback(
    (tab: EditorTab, hp: HomepageContent, fq: FaqsContent) => {
      setRawJson(JSON.stringify(tab === "faqs" ? fq : hp, null, 2))
      setJsonError(null)
    },
    []
  )

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const [hpRes, fqRes] = await Promise.all([
        fetch("/api/admin/cms?key=homepage_v2", { cache: "no-store" }),
        fetch("/api/admin/cms?key=faqs_v2", { cache: "no-store" }),
      ])
      const hpJson = await hpRes.json()
      const fqJson = await fqRes.json()

      const nextHp: HomepageContent = {
        ...DEFAULT_HOMEPAGE_CONTENT,
        ...(hpJson?.content || {}),
      }
      const nextFq: FaqsContent = {
        ...DEFAULT_FAQS_CONTENT,
        ...(fqJson?.content || {}),
      }
      setHomepage(nextHp)
      setFaqs(nextFq)
      syncJsonFromState(activeTab, nextHp, nextFq)
    } catch (err: any) {
      showToast(err.message || "Failed to load CMS content", true)
    } finally {
      setLoading(false)
    }
  }, [activeTab, syncJsonFromState])

  useEffect(() => {
    loadAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const switchTab = (tab: EditorTab) => {
    setActiveTab(tab)
    syncJsonFromState(tab, homepage, faqs)
  }

  const updateHomepage = (updater: (prev: HomepageContent) => HomepageContent) => {
    setHomepage((prev) => {
      const next = updater(prev)
      if (activeTab !== "faqs") {
        setRawJson(JSON.stringify(next, null, 2))
      }
      return next
    })
  }

  const updateFaqs = (updater: (prev: FaqsContent) => FaqsContent) => {
    setFaqs((prev) => {
      const next = updater(prev)
      if (activeTab === "faqs") {
        setRawJson(JSON.stringify(next, null, 2))
      }
      return next
    })
  }

  const handleJsonChange = (val: string) => {
    setRawJson(val)
    try {
      const parsed = JSON.parse(val)
      setJsonError(null)
      if (activeTab === "faqs") {
        setFaqs(parsed)
      } else {
        setHomepage(parsed)
      }
    } catch (e: any) {
      setJsonError(e.message || "Invalid JSON")
    }
  }

  const handleSave = async () => {
    if (jsonError) {
      showToast("Fix JSON syntax errors before saving.", true)
      return
    }
    setSaving(true)
    try {
      const key = activeTab === "faqs" ? "faqs_v2" : "homepage_v2"
      const content = activeTab === "faqs" ? faqs : homepage

      const res = await fetch("/api/admin/cms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section_key: key, content }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Save failed")
      showToast("Saved & live website updated immediately.")
    } catch (err: any) {
      showToast(err.message || "Save failed", true)
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    if (!window.confirm("Reset current content to v2.1 defaults? Click Save to publish.")) return
    if (activeTab === "faqs") {
      setFaqs(DEFAULT_FAQS_CONTENT)
      setRawJson(JSON.stringify(DEFAULT_FAQS_CONTENT, null, 2))
    } else {
      setHomepage(DEFAULT_HOMEPAGE_CONTENT)
      setRawJson(JSON.stringify(DEFAULT_HOMEPAGE_CONTENT, null, 2))
    }
    setJsonError(null)
    showToast("Reset to v2.1 defaults — click Save & Publish to apply live.")
  }

  const inputCls =
    "w-full bg-[#141417] border border-white/10 hover:border-white/20 focus:border-[#DAA640] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-all"

  return (
    <div className="space-y-6 pb-16 relative">
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl border text-sm font-medium shadow-xl flex items-center gap-2 ${
            toast.error
              ? "bg-red-950/90 border-red-500/40 text-red-200"
              : "bg-emerald-950/90 border-emerald-500/40 text-emerald-200"
          }`}
        >
          {toast.error ? <AlertTriangle size={14} /> : <CheckCircle2 size={14} />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-bold tracking-[0.2em] text-gold/80 uppercase">
            <Sparkles size={12} /> Live Landing Page &amp; Global Copy CMS
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-foreground mt-1">
            Website Content
          </h1>
          <p className="text-sm text-muted-foreground">
            Edit every section of your live v2.1 landing page, footer, contact details, and FAQs with instant publishing.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap self-end sm:self-center">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-zinc-300 hover:text-white"
          >
            <ExternalLink size={13} /> View Live Site
          </a>
          <div className="bg-card border border-gold/15 rounded-xl p-0.5 flex">
            <button
              onClick={() => setEditMode("form")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                editMode === "form" ? "bg-gold text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Layers size={13} /> Visual
            </button>
            <button
              onClick={() => {
                syncJsonFromState(activeTab, homepage, faqs)
                setEditMode("json")
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                editMode === "json" ? "bg-gold text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <FileJson size={13} /> JSON
            </button>
          </div>
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-gold/15 text-xs font-bold text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <RefreshCw size={13} /> Reset Defaults
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !!jsonError}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-gold to-gold-light text-background text-xs font-bold disabled:opacity-50 cursor-pointer"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            Save &amp; Publish
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gold/10 overflow-x-auto scrollbar-none gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => switchTab(tab.key)}
            className={`px-4 py-3 border-b-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === tab.key
                ? "border-gold text-gold bg-gold/5"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="glass rounded-2xl border border-gold/10 p-12 flex flex-col items-center justify-center space-y-3">
          <Loader2 size={32} className="text-gold animate-spin" />
          <p className="text-sm text-muted-foreground">Loading live CMS configuration...</p>
        </div>
      ) : editMode === "json" ? (
        <div className="space-y-3">
          {jsonError && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-xs text-red-400 rounded-xl flex items-center gap-2">
              <AlertTriangle size={14} />
              <span>{jsonError}</span>
            </div>
          )}
          <textarea
            value={rawJson}
            onChange={(e) => handleJsonChange(e.target.value)}
            rows={24}
            className="w-full font-mono text-xs bg-[#0B0B0D] border border-gold/15 rounded-2xl p-5 text-foreground outline-none"
          />
        </div>
      ) : (
        <div className="glass rounded-2xl border border-gold/10 p-6 space-y-6">
          {/* TAB 01: HERO */}
          {activeTab === "hero" && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Eyebrow Label
                </label>
                <input
                  value={homepage.hero.eyebrow}
                  onChange={(e) =>
                    updateHomepage((p) => ({ ...p, hero: { ...p.hero, eyebrow: e.target.value } }))
                  }
                  className={inputCls}
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-widest text-gold">
                    H1 Line 1 (Gold)
                  </label>
                  <input
                    value={homepage.hero.line1}
                    onChange={(e) =>
                      updateHomepage((p) => ({ ...p, hero: { ...p.hero, line1: e.target.value } }))
                    }
                    className={inputCls}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    H1 Line 2 (White)
                  </label>
                  <input
                    value={homepage.hero.line2}
                    onChange={(e) =>
                      updateHomepage((p) => ({ ...p, hero: { ...p.hero, line2: e.target.value } }))
                    }
                    className={inputCls}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    H1 Line 3 (Soft Ivory)
                  </label>
                  <input
                    value={homepage.hero.line3}
                    onChange={(e) =>
                      updateHomepage((p) => ({ ...p, hero: { ...p.hero, line3: e.target.value } }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Hero Supporting Paragraph
                </label>
                <textarea
                  rows={3}
                  value={homepage.hero.subtitle}
                  onChange={(e) =>
                    updateHomepage((p) => ({ ...p, hero: { ...p.hero, subtitle: e.target.value } }))
                  }
                  className={`${inputCls} resize-none`}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Primary CTA Label
                  </label>
                  <input
                    value={homepage.hero.primaryCtaText}
                    onChange={(e) =>
                      updateHomepage((p) => ({
                        ...p,
                        hero: { ...p.hero, primaryCtaText: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Secondary CTA Label
                  </label>
                  <input
                    value={homepage.hero.secondaryCtaText}
                    onChange={(e) =>
                      updateHomepage((p) => ({
                        ...p,
                        hero: { ...p.hero, secondaryCtaText: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 02: PILLARS (SEC 02–05 + WORK HEADER) */}
          {activeTab === "pillars" && (
            <div className="space-y-8">
              {/* SEC 02: Approach */}
              <div className="p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-4">
                <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-gold">
                  SEC 02 · Approach
                </h3>
                <div className="grid sm:grid-cols-3 gap-3">
                  <input
                    value={homepage.approach.eyebrow}
                    onChange={(e) =>
                      updateHomepage((p) => ({
                        ...p,
                        approach: { ...p.approach, eyebrow: e.target.value },
                      }))
                    }
                    placeholder="Eyebrow"
                    className={inputCls}
                  />
                  <input
                    value={homepage.approach.headlineStart}
                    onChange={(e) =>
                      updateHomepage((p) => ({
                        ...p,
                        approach: { ...p.approach, headlineStart: e.target.value },
                      }))
                    }
                    placeholder="Headline Start"
                    className={inputCls}
                  />
                  <input
                    value={homepage.approach.headlineAccent}
                    onChange={(e) =>
                      updateHomepage((p) => ({
                        ...p,
                        approach: { ...p.approach, headlineAccent: e.target.value },
                      }))
                    }
                    placeholder="Gold Accent"
                    className={inputCls}
                  />
                </div>
                <textarea
                  rows={2}
                  value={homepage.approach.paragraph1}
                  onChange={(e) =>
                    updateHomepage((p) => ({
                      ...p,
                      approach: { ...p.approach, paragraph1: e.target.value },
                    }))
                  }
                  className={`${inputCls} resize-none`}
                />
                <textarea
                  rows={2}
                  value={homepage.approach.paragraph2}
                  onChange={(e) =>
                    updateHomepage((p) => ({
                      ...p,
                      approach: { ...p.approach, paragraph2: e.target.value },
                    }))
                  }
                  className={`${inputCls} resize-none`}
                />
              </div>

              {(["websites", "automation", "intelligence"] as const).map((secKey, idx) => {
                const sec = homepage[secKey]
                return (
                  <div
                    key={secKey}
                    className="p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-4"
                  >
                    <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-gold">
                      SEC 0{idx + 3} · {secKey.toUpperCase()}
                    </h3>
                    <div className="grid sm:grid-cols-3 gap-3">
                      <input
                        value={sec.eyebrow}
                        onChange={(e) =>
                          updateHomepage((p) => ({
                            ...p,
                            [secKey]: { ...p[secKey], eyebrow: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                      <input
                        value={sec.headlineStart}
                        onChange={(e) =>
                          updateHomepage((p) => ({
                            ...p,
                            [secKey]: { ...p[secKey], headlineStart: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                      <input
                        value={sec.headlineAccent}
                        onChange={(e) =>
                          updateHomepage((p) => ({
                            ...p,
                            [secKey]: { ...p[secKey], headlineAccent: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={sec.body}
                      onChange={(e) =>
                        updateHomepage((p) => ({
                          ...p,
                          [secKey]: { ...p[secKey], body: e.target.value },
                        }))
                      }
                      className={`${inputCls} resize-none`}
                    />
                    <div className="space-y-1">
                      <label className="text-[11px] font-mono uppercase text-zinc-400">
                        4 Capability Pills (comma separated)
                      </label>
                      <input
                        value={sec.tags.join(", ")}
                        onChange={(e) =>
                          updateHomepage((p) => ({
                            ...p,
                            [secKey]: {
                              ...p[secKey],
                              tags: e.target.value
                                .split(",")
                                .map((t) => t.trim())
                                .filter(Boolean),
                            },
                          }))
                        }
                        className={`${inputCls} font-mono text-xs`}
                      />
                    </div>
                  </div>
                )
              })}

              {/* SEC 06 Work Teaser Header */}
              <div className="p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-4">
                <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-gold">
                  SEC 06 · Selected Work Heading (Cards managed in Portfolio tab)
                </h3>
                <div className="grid sm:grid-cols-3 gap-3">
                  <input
                    value={homepage.workTeaser.eyebrow}
                    onChange={(e) =>
                      updateHomepage((p) => ({
                        ...p,
                        workTeaser: { ...p.workTeaser, eyebrow: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                  <input
                    value={homepage.workTeaser.headlineStart}
                    onChange={(e) =>
                      updateHomepage((p) => ({
                        ...p,
                        workTeaser: { ...p.workTeaser, headlineStart: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                  <input
                    value={homepage.workTeaser.headlineAccent}
                    onChange={(e) =>
                      updateHomepage((p) => ({
                        ...p,
                        workTeaser: { ...p.workTeaser, headlineAccent: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <textarea
                  rows={2}
                  value={homepage.workTeaser.body}
                  onChange={(e) =>
                    updateHomepage((p) => ({
                      ...p,
                      workTeaser: { ...p.workTeaser, body: e.target.value },
                    }))
                  }
                  className={`${inputCls} resize-none`}
                />
              </div>
            </div>
          )}

          {/* TAB 03: METHOD (SEC 07) */}
          {activeTab === "method" && (
            <div className="space-y-6">
              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  value={homepage.method.eyebrow}
                  onChange={(e) =>
                    updateHomepage((p) => ({ ...p, method: { ...p.method, eyebrow: e.target.value } }))
                  }
                  className={inputCls}
                />
                <input
                  value={homepage.method.headlineStart}
                  onChange={(e) =>
                    updateHomepage((p) => ({
                      ...p,
                      method: { ...p.method, headlineStart: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
                <input
                  value={homepage.method.headlineAccent}
                  onChange={(e) =>
                    updateHomepage((p) => ({
                      ...p,
                      method: { ...p.method, headlineAccent: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {homepage.method.phases.map((phase, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-3"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        value={phase.phase}
                        onChange={(e) =>
                          updateHomepage((p) => {
                            const phases = [...p.method.phases]
                            phases[idx] = { ...phases[idx], phase: e.target.value }
                            return { ...p, method: { ...p.method, phases } }
                          })
                        }
                        className={`${inputCls} font-mono text-xs`}
                      />
                      <input
                        value={phase.title}
                        onChange={(e) =>
                          updateHomepage((p) => {
                            const phases = [...p.method.phases]
                            phases[idx] = { ...phases[idx], title: e.target.value }
                            return { ...p, method: { ...p.method, phases } }
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <textarea
                      rows={3}
                      value={phase.desc}
                      onChange={(e) =>
                        updateHomepage((p) => {
                          const phases = [...p.method.phases]
                          phases[idx] = { ...phases[idx], desc: e.target.value }
                          return { ...p, method: { ...p.method, phases } }
                        })
                      }
                      className={`${inputCls} text-xs resize-none`}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 04: CLOSING CTA & GLOBAL FOOTER */}
          {activeTab === "closing_footer" && (
            <div className="space-y-8">
              <div className="p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-4">
                <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-gold">
                  SEC 08 · Closing CTA
                </h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    value={homepage.closingCta.eyebrow}
                    onChange={(e) =>
                      updateHomepage((p) => ({
                        ...p,
                        closingCta: { ...p.closingCta, eyebrow: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                  <input
                    value={homepage.closingCta.headline}
                    onChange={(e) =>
                      updateHomepage((p) => ({
                        ...p,
                        closingCta: { ...p.closingCta, headline: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <textarea
                  rows={2}
                  value={homepage.closingCta.body}
                  onChange={(e) =>
                    updateHomepage((p) => ({
                      ...p,
                      closingCta: { ...p.closingCta, body: e.target.value },
                    }))
                  }
                  className={`${inputCls} resize-none`}
                />
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    value={homepage.closingCta.primaryCtaText}
                    onChange={(e) =>
                      updateHomepage((p) => ({
                        ...p,
                        closingCta: { ...p.closingCta, primaryCtaText: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                  <input
                    value={homepage.closingCta.secondaryCtaText}
                    onChange={(e) =>
                      updateHomepage((p) => ({
                        ...p,
                        closingCta: { ...p.closingCta, secondaryCtaText: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-4">
                <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-gold">
                  Global Footer &amp; Contact Information (Synced across Footer + /contact)
                </h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-muted-foreground">Email Address</label>
                    <input
                      value={homepage.footer.email}
                      onChange={(e) =>
                        updateHomepage((p) => ({ ...p, footer: { ...p.footer, email: e.target.value } }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-muted-foreground">Telephone</label>
                    <input
                      value={homepage.footer.phone}
                      onChange={(e) =>
                        updateHomepage((p) => ({ ...p, footer: { ...p.footer, phone: e.target.value } }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-muted-foreground">Region / Hub</label>
                    <input
                      value={homepage.footer.region}
                      onChange={(e) =>
                        updateHomepage((p) => ({ ...p, footer: { ...p.footer, region: e.target.value } }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-muted-foreground">Verified Google Business Profile URL</label>
                    <input
                      value={homepage.footer.googleProfileUrl}
                      onChange={(e) =>
                        updateHomepage((p) => ({
                          ...p,
                          footer: { ...p.footer, googleProfileUrl: e.target.value },
                        }))
                      }
                      className={`${inputCls} font-mono text-xs`}
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-xs text-muted-foreground">Copyright Notice (after © Year)</label>
                    <input
                      value={homepage.footer.copyright}
                      onChange={(e) =>
                        updateHomepage((p) => ({
                          ...p,
                          footer: { ...p.footer, copyright: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 05: LIVE FAQS */}
          {activeTab === "faqs" && (
            <div className="space-y-8">
              {(["services", "about"] as const).map((group) => (
                <div key={group} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-gold">
                      /{group} Page FAQs ({faqs[group].length})
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        updateFaqs((p) => ({
                          ...p,
                          [group]: [...p[group], { q: "New question", a: "" }],
                        }))
                      }
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 border border-gold/25 text-xs font-bold text-gold cursor-pointer"
                    >
                      <Plus size={12} /> Add Question
                    </button>
                  </div>
                  <div className="space-y-3">
                    {faqs[group].map((item, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2.5 relative"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            updateFaqs((p) => ({
                              ...p,
                              [group]: p[group].filter((_, i) => i !== idx),
                            }))
                          }
                          className="absolute top-3 right-3 text-red-400 hover:text-red-300 cursor-pointer"
                          title="Remove FAQ"
                        >
                          <Trash2 size={13} />
                        </button>
                        <input
                          value={item.q}
                          onChange={(e) =>
                            updateFaqs((p) => {
                              const next = [...p[group]]
                              next[idx] = { ...next[idx], q: e.target.value }
                              return { ...p, [group]: next }
                            })
                          }
                          placeholder="Question"
                          className={`${inputCls} pr-10`}
                        />
                        <textarea
                          rows={2}
                          value={item.a}
                          onChange={(e) =>
                            updateFaqs((p) => {
                              const next = [...p[group]]
                              next[idx] = { ...next[idx], a: e.target.value }
                              return { ...p, [group]: next }
                            })
                          }
                          placeholder="Answer"
                          className={`${inputCls} text-xs resize-none`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
