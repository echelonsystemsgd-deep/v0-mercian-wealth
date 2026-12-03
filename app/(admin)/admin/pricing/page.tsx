"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Save,
  Loader2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Plus,
  X,
  ExternalLink,
  Sliders,
  Layers,
  Eye,
  EyeOff,
} from "lucide-react"
import {
  DEFAULT_SCOPES_AND_ESTIMATOR,
  type ScopeBand,
  type ScopesAndEstimatorConfig,
} from "@/lib/cms-defaults"

export default function AdminPricingScopesPage() {
  const [config, setConfig] = useState<ScopesAndEstimatorConfig>(DEFAULT_SCOPES_AND_ESTIMATOR)
  const [activeTab, setActiveTab] = useState<"scopes" | "estimator">("scopes")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ msg: string; error?: boolean } | null>(null)

  const showToast = (msg: string, error = false) => {
    setToast({ msg, error })
    setTimeout(() => setToast(null), 3500)
  }

  const loadConfig = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/cms?key=scopes_v2", { cache: "no-store" })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Failed to load scopes")
      setConfig({
        ...DEFAULT_SCOPES_AND_ESTIMATOR,
        ...(json?.content || {}),
      })
    } catch (err: any) {
      showToast(err.message || "Failed to load scope configuration", true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadConfig()
  }, [loadConfig])

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch("/api/admin/cms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section_key: "scopes_v2", content: config }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Save failed")
      showToast("Scopes & Estimator saved — /services#scopes updated live.")
    } catch (err: any) {
      showToast(err.message || "Save failed", true)
    } finally {
      setSaving(false)
    }
  }

  const updateBand = (idx: number, patch: Partial<ScopeBand>) => {
    setConfig((prev) => {
      const bands = [...prev.bands]
      bands[idx] = { ...bands[idx], ...patch }
      return { ...prev, bands }
    })
  }

  const inputCls =
    "w-full bg-[#141417] border border-white/10 focus:border-[#DAA640] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none transition-colors"

  return (
    <div className="space-y-6 pb-20 relative">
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
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[10px] sm:text-xs font-bold tracking-[0.2em] text-[#DAA640] uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-[#DAA640]" />
            <span>Commercial Scope &amp; Estimator CMS</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
            Scopes &amp; Pricing Bands
          </h1>
          <p className="text-sm text-zinc-400">
            Controls the live Engagement Scope Bands (`£500–£1,500`, `£1,500–£5,000`, `£5,000+`) and interactive estimator on `/services#scopes`.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <a
            href="/services#scopes"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#141417] border border-white/10 text-xs font-semibold text-zinc-300 hover:text-white"
          >
            <ExternalLink size={13} /> View Live Scopes
          </a>
          <button
            onClick={() => {
              if (window.confirm("Reset scopes and estimator presets to v2.1 defaults?")) {
                setConfig(DEFAULT_SCOPES_AND_ESTIMATOR)
                showToast("Reset to defaults — click Save & Publish to apply.")
              }
            }}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#141417] border border-white/10 text-xs font-semibold text-zinc-300 hover:text-white cursor-pointer"
          >
            <RefreshCw size={13} /> Reset Defaults
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#DAA640] text-black text-xs font-bold hover:bg-[#c49535] cursor-pointer disabled:opacity-50"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            Save &amp; Publish
          </button>
        </div>
      </div>

      {/* Mode Switch Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#0B0B0D] border border-gold/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-white">
            Public Display Mode: {config.showIndicativeRanges ? "Indicative £ Scope Bands Visible" : "Cerbo-Style Custom Phased Quote Labels Only"}
          </p>
          <p className="text-xs text-zinc-400">
            `/pricing` redirects cleanly to `/services#scopes`. Private client quotes and invoicing remain strictly inside Quotes &amp; Invoices.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setConfig((prev) => ({
              ...prev,
              showIndicativeRanges: !prev.showIndicativeRanges,
            }))
          }
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold shrink-0 cursor-pointer transition-all ${
            config.showIndicativeRanges
              ? "bg-[#DAA640]/15 border-[#DAA640]/45 text-[#DAA640]"
              : "bg-white/5 border-white/15 text-zinc-300"
          }`}
        >
          {config.showIndicativeRanges ? <Eye size={14} /> : <EyeOff size={14} />}
          {config.showIndicativeRanges ? "Showing £500–£1.5k / £1.5k–£5k / £5k+" : "Showing Custom Quote Labels Only"}
        </button>
      </div>

      {/* Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10">
        <button
          onClick={() => setActiveTab("scopes")}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 text-xs sm:text-sm font-semibold cursor-pointer ${
            activeTab === "scopes"
              ? "border-[#DAA640] text-[#DAA640]"
              : "border-transparent text-zinc-400 hover:text-white"
          }`}
        >
          <Layers size={14} /> Engagement Scope Bands ({config.bands.length})
        </button>
        <button
          onClick={() => setActiveTab("estimator")}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 text-xs sm:text-sm font-semibold cursor-pointer ${
            activeTab === "estimator"
              ? "border-[#DAA640] text-[#DAA640]"
              : "border-transparent text-zinc-400 hover:text-white"
          }`}
        >
          <Sliders size={14} /> /services Cost &amp; Time Estimator
        </button>
      </div>

      {loading ? (
        <div className="p-12 flex items-center justify-center">
          <Loader2 size={28} className="text-[#DAA640] animate-spin" />
        </div>
      ) : activeTab === "scopes" ? (
        <div className="space-y-6">
          {/* Section Header Fields */}
          <div className="p-5 rounded-2xl bg-[#0B0B0D] border border-white/10 space-y-4">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-[#DAA640]">
              Section Heading &amp; Phased-Quoting Statement
            </h2>
            <div className="grid sm:grid-cols-3 gap-3">
              <input
                value={config.sectionEyebrow}
                onChange={(e) => setConfig((p) => ({ ...p, sectionEyebrow: e.target.value }))}
                className={`${inputCls} font-mono text-xs`}
              />
              <input
                value={config.sectionHeadlineStart}
                onChange={(e) => setConfig((p) => ({ ...p, sectionHeadlineStart: e.target.value }))}
                className={inputCls}
              />
              <input
                value={config.sectionHeadlineAccent}
                onChange={(e) => setConfig((p) => ({ ...p, sectionHeadlineAccent: e.target.value }))}
                className={inputCls}
              />
            </div>
            <textarea
              rows={2}
              value={config.sectionIntro}
              onChange={(e) => setConfig((p) => ({ ...p, sectionIntro: e.target.value }))}
              className={`${inputCls} resize-none`}
            />
            <input
              value={config.phasedQuoteNote}
              onChange={(e) => setConfig((p) => ({ ...p, phasedQuoteNote: e.target.value }))}
              placeholder="Bottom ownership & milestone billing note"
              className={inputCls}
            />
          </div>

          {/* 3 Scope Band Cards */}
          <div className="space-y-5">
            {config.bands.map((band, idx) => (
              <div
                key={band.id}
                className={`p-5 sm:p-6 rounded-2xl bg-[#0B0B0D] border space-y-4 ${
                  band.featured ? "border-[#DAA640]/50" : "border-white/10"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-[#DAA640]">{band.index}</span>
                    <span className="font-serif text-lg font-bold text-white">{band.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateBand(idx, { featured: !band.featured })}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                      band.featured
                        ? "bg-[#DAA640]/15 border-[#DAA640]/45 text-[#DAA640]"
                        : "bg-white/5 border-white/10 text-zinc-400"
                    }`}
                  >
                    {band.featured ? "★ Most Common Highlight" : "Standard Card"}
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-zinc-400 uppercase">Scope Title</label>
                    <input
                      value={band.name}
                      onChange={(e) => updateBand(idx, { name: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-zinc-400 uppercase">Indicative £ Range</label>
                    <input
                      value={band.priceRange}
                      onChange={(e) => updateBand(idx, { priceRange: e.target.value })}
                      placeholder="£500 – £1,500"
                      className={`${inputCls} font-mono`}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-zinc-400 uppercase">Custom Mode Label</label>
                    <input
                      value={band.customLabel}
                      onChange={(e) => updateBand(idx, { customLabel: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-zinc-400 uppercase">Delivery Timeline</label>
                    <input
                      value={band.timeline}
                      onChange={(e) => updateBand(idx, { timeline: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-zinc-400 uppercase">Summary</label>
                    <textarea
                      rows={2}
                      value={band.summary}
                      onChange={(e) => updateBand(idx, { summary: e.target.value })}
                      className={`${inputCls} resize-none`}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-zinc-400 uppercase">Ideal For</label>
                    <textarea
                      rows={2}
                      value={band.idealFor}
                      onChange={(e) => updateBand(idx, { idealFor: e.target.value })}
                      className={`${inputCls} resize-none`}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-mono text-zinc-400 uppercase">
                    Capabilities Included ({band.capabilities.length})
                  </label>
                  <div className="space-y-2">
                    {band.capabilities.map((cap, ci) => (
                      <div key={ci} className="flex items-center gap-2">
                        <input
                          value={cap}
                          onChange={(e) => {
                            const caps = [...band.capabilities]
                            caps[ci] = e.target.value
                            updateBand(idx, { capabilities: caps })
                          }}
                          className={`${inputCls} text-xs`}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateBand(idx, {
                              capabilities: band.capabilities.filter((_, i) => i !== ci),
                            })
                          }
                          className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => updateBand(idx, { capabilities: [...band.capabilities, ""] })}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#DAA640] cursor-pointer"
                  >
                    <Plus size={13} /> Add Capability Line
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-zinc-400 uppercase">
                      Linked Example Tags (comma separated)
                    </label>
                    <input
                      value={band.exampleProjects.join(", ")}
                      onChange={(e) =>
                        updateBand(idx, {
                          exampleProjects: e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className={`${inputCls} font-mono text-xs`}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-zinc-400 uppercase">CTA Button Text</label>
                    <input
                      value={band.ctaText}
                      onChange={(e) => updateBand(idx, { ctaText: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-[#0B0B0D] border border-white/10 space-y-4">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-[#DAA640]">
              Default Slider Starting Values on /services
            </h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-zinc-400">Monthly Enquiries</label>
                <input
                  type="number"
                  min={10}
                  max={250}
                  value={config.estimatorDefaults.monthlyLeads}
                  onChange={(e) =>
                    setConfig((p) => ({
                      ...p,
                      estimatorDefaults: {
                        ...p.estimatorDefaults,
                        monthlyLeads: Number(e.target.value) || 45,
                      },
                    }))
                  }
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-zinc-400">Average Client Value (£)</label>
                <input
                  type="number"
                  min={500}
                  max={15000}
                  value={config.estimatorDefaults.avgClientValue}
                  onChange={(e) =>
                    setConfig((p) => ({
                      ...p,
                      estimatorDefaults: {
                        ...p.estimatorDefaults,
                        avgClientValue: Number(e.target.value) || 2500,
                      },
                    }))
                  }
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-zinc-400">First-Reply Delay (hrs)</label>
                <input
                  type="number"
                  min={1}
                  max={72}
                  value={config.estimatorDefaults.replyHours}
                  onChange={(e) =>
                    setConfig((p) => ({
                      ...p,
                      estimatorDefaults: {
                        ...p.estimatorDefaults,
                        replyHours: Number(e.target.value) || 18,
                      },
                    }))
                  }
                  className={`${inputCls} font-mono`}
                />
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {config.estimatorPresets.map((preset, idx) => (
              <div
                key={preset.key}
                className="p-5 rounded-2xl bg-[#0B0B0D] border border-white/10 space-y-3"
              >
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#DAA640]">
                  PRESET · {preset.key}
                </span>
                <div className="space-y-1">
                  <label className="text-xs text-zinc-400">Display Label</label>
                  <input
                    value={preset.label}
                    onChange={(e) =>
                      setConfig((p) => {
                        const list = [...p.estimatorPresets]
                        list[idx] = { ...list[idx], label: e.target.value }
                        return { ...p, estimatorPresets: list }
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Leakage Factor (0.1–0.8)</label>
                    <input
                      type="number"
                      step={0.02}
                      min={0.1}
                      max={0.8}
                      value={preset.leakageFactor}
                      onChange={(e) =>
                        setConfig((p) => {
                          const list = [...p.estimatorPresets]
                          list[idx] = { ...list[idx], leakageFactor: Number(e.target.value) || 0.35 }
                          return { ...p, estimatorPresets: list }
                        })
                      }
                      className={`${inputCls} font-mono`}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Monthly Tool Waste (£)</label>
                    <input
                      type="number"
                      min={0}
                      max={5000}
                      value={preset.monthlyToolWaste}
                      onChange={(e) =>
                        setConfig((p) => {
                          const list = [...p.estimatorPresets]
                          list[idx] = { ...list[idx], monthlyToolWaste: Number(e.target.value) || 300 }
                          return { ...p, estimatorPresets: list }
                        })
                      }
                      className={`${inputCls} font-mono`}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
