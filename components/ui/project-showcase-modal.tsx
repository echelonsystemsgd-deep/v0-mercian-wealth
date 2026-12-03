"use client"

import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import Link from "next/link"
import {
  X,
  ExternalLink,
  Monitor,
  Smartphone,
  ArrowRight,
  Check,
  Loader2,
  Sparkles,
  Globe,
} from "lucide-react"
import type { PortfolioProject } from "@/lib/cms-defaults"

interface ProjectShowcaseModalProps {
  project: PortfolioProject | null
  onClose: () => void
}

export function ProjectShowcaseModal({ project, onClose }: ProjectShowcaseModalProps) {
  const [mounted, setMounted] = useState(false)
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop")
  const [iframeLoaded, setIframeLoaded] = useState(false)
  const [liveIframeActive, setLiveIframeActive] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!project) return
    setViewport("desktop")
    setIframeLoaded(false)
    setLiveIframeActive(project.embed_mode === "live_iframe")

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    document.body.dataset.modalOpen = "true"

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      delete document.body.dataset.modalOpen
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [project, onClose])

  if (!project || !mounted) return null

  const canLiveEmbed = project.embed_mode === "live_iframe" && !!project.website_link
  const activeImage =
    viewport === "mobile" && project.mobile_image ? project.mobile_image : project.cover_image

  return createPortal(
    <div
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label={`${project.project_name} showcase`}
      className="fixed inset-0 z-[150] flex items-end sm:items-center justify-center bg-black/88 backdrop-blur-md p-0 sm:p-5 lg:p-8 animate-in fade-in duration-200 overflow-x-hidden"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-full sm:max-w-6xl max-h-[94dvh] sm:max-h-[90dvh] bg-[#05030b] border border-[#d4af37]/35 shadow-[0_32px_100px_rgba(0,0,0,0.92)] flex flex-col overflow-hidden"
      >
        {/* Top Architectural Chrome */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-[#0a0614] border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#d4af37] uppercase shrink-0">
              [ {String(project.sort_order).padStart(2, "0")} ]
            </span>
            <h3 className="font-serif text-base sm:text-xl font-bold uppercase text-white truncate">
              {project.project_name}
            </h3>
            <span className="hidden md:inline-flex px-2 py-0.5 bg-[#030206] border border-[#d4af37]/35 font-mono text-[9px] text-[#d4af37] uppercase tracking-wider shrink-0">
              {project.badge_type}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Desktop / Mobile Preview Toggle */}
            <div className="hidden sm:flex items-center bg-[#030206] border border-white/10 p-0.5">
              <button
                type="button"
                onClick={() => setViewport("desktop")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                  viewport === "desktop"
                    ? "bg-[#d4af37] text-black font-bold"
                    : "text-zinc-400 hover:text-white"
                }`}
                aria-label="Desktop preview"
              >
                <Monitor size={12} />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setViewport("mobile")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                  viewport === "mobile"
                    ? "bg-[#d4af37] text-black font-bold"
                    : "text-zinc-400 hover:text-white"
                }`}
                aria-label="Mobile preview"
              >
                <Smartphone size={12} />
                <span>Mobile</span>
              </button>
            </div>

            {project.website_link && (
              <a
                href={project.website_link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#d4af37] hover:bg-[#e5c158] text-black font-mono font-bold text-[10px] uppercase tracking-wider transition-colors"
              >
                <span className="hidden sm:inline">Open Live Site</span>
                <span className="sm:hidden">Live</span>
                <ExternalLink size={12} />
              </a>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close project modal"
              className="w-8 h-8 flex items-center justify-center border border-white/15 bg-[#030206] text-zinc-400 hover:text-white hover:border-[#d4af37]/50 transition-colors cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden grid grid-cols-1 lg:grid-cols-12 min-h-0 min-w-0 w-full">
          {/* Left / Main Viewport Stage */}
          <div className="lg:col-span-8 min-w-0 w-full bg-[#030206] border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col">
            {/* Browser URL Bar */}
            <div className="flex items-center justify-between gap-3 px-4 py-2 bg-[#080512] border-b border-white/[0.07]">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="w-1.5 h-1.5 bg-[#d4af37]/80" />
                <span className="w-1.5 h-1.5 bg-white/25" />
                <span className="w-1.5 h-1.5 bg-white/15" />
              </div>
              <div className="flex items-center gap-1.5 min-w-0 font-mono text-[10px] text-zinc-400 truncate">
                <Globe size={11} className="text-[#d4af37] shrink-0" />
                <span className="truncate">{project.website_link || "mercianwealth.com"}</span>
              </div>
              {canLiveEmbed ? (
                <button
                  type="button"
                  onClick={() => {
                    setLiveIframeActive((v) => !v)
                    setIframeLoaded(false)
                  }}
                  className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 border border-[#d4af37]/40 text-[#d4af37] hover:bg-[#d4af37]/10 shrink-0 cursor-pointer"
                >
                  {liveIframeActive ? "Switch to Snapshot" : "Interactive Live View"}
                </button>
              ) : (
                <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-500 shrink-0">
                  VERIFIED CAPTURE
                </span>
              )}
            </div>

            {/* Viewport Container */}
            <div className="relative flex-1 min-h-[300px] sm:min-h-[440px] lg:min-h-[520px] flex items-center justify-center p-3 sm:p-5 bg-[radial-gradient(ellipse_at_top,rgba(124,58,237,0.12),transparent_65%)]">
              {canLiveEmbed && liveIframeActive ? (
                <div
                  className={`relative bg-[#0a0614] border border-white/15 overflow-hidden shadow-2xl transition-all duration-300 ${
                    viewport === "mobile"
                      ? "w-[360px] max-w-full h-[520px]"
                      : "w-full h-[380px] sm:h-[480px] lg:h-[520px]"
                  }`}
                >
                  {!iframeLoaded && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[#05030b] z-10">
                      <Loader2 size={22} className="text-[#d4af37] animate-spin" />
                      <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                        Loading Live Interactive App...
                      </span>
                    </div>
                  )}
                  <iframe
                    src={project.website_link}
                    title={`${project.project_name} live interactive preview`}
                    className="w-full h-full border-0 bg-white"
                    onLoad={() => setIframeLoaded(true)}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                  />
                </div>
              ) : (
                <div
                  className={`relative group overflow-hidden border border-white/15 bg-[#0a0614] shadow-2xl transition-all duration-300 ${
                    viewport === "mobile"
                      ? "w-[260px] sm:w-[290px] aspect-[390/844] max-h-[500px]"
                      : "w-full aspect-[16/10]"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeImage}
                    alt={`${project.project_name} ${viewport} preview`}
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-85 group-hover:opacity-95 transition-opacity flex flex-col items-center justify-end p-5 text-center">
                    {project.website_link && (
                      <a
                        href={project.website_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-3 bg-[#d4af37] hover:bg-[#e5c158] text-black font-mono font-bold text-[11px] uppercase tracking-wider chamfered shadow-xl transition-all"
                      >
                        <Sparkles size={13} />
                        <span>Launch Live Site</span>
                        <ExternalLink size={12} />
                      </a>
                    )}
                    <p className="mt-2 font-mono text-[9px] uppercase tracking-widest text-zinc-300">
                      Opens live production build in a full browser tab
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Viewport Switcher (for small screens) */}
            <div className="flex sm:hidden items-center justify-center gap-2 px-4 py-2.5 border-t border-white/[0.07] bg-[#080512]">
              <button
                type="button"
                onClick={() => setViewport("desktop")}
                className={`flex-1 py-1.5 font-mono text-[10px] uppercase tracking-wider border ${
                  viewport === "desktop"
                    ? "bg-[#d4af37] text-black border-[#d4af37] font-bold"
                    : "text-zinc-400 border-white/10"
                }`}
              >
                Desktop View
              </button>
              <button
                type="button"
                onClick={() => setViewport("mobile")}
                className={`flex-1 py-1.5 font-mono text-[10px] uppercase tracking-wider border ${
                  viewport === "mobile"
                    ? "bg-[#d4af37] text-black border-[#d4af37] font-bold"
                    : "text-zinc-400 border-white/10"
                }`}
              >
                Mobile View
              </button>
            </div>
          </div>

          {/* Right Brief & Action Column */}
          <div className="lg:col-span-4 min-w-0 w-full p-5 sm:p-6 pb-8 sm:pb-6 bg-[#0a0614] flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div>
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#d4af37] uppercase block mb-1.5">
                  {project.category_label}
                </span>
                <h4 className="font-serif text-xl sm:text-2xl font-bold uppercase text-white leading-tight">
                  {project.project_name}
                </h4>
                {project.metric && (
                  <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-[#b794f6]">
                    {project.metric}
                  </p>
                )}
              </div>

              <p className="font-sans text-xs sm:text-sm text-zinc-300 leading-relaxed">
                {project.description}
              </p>

              {project.highlights.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-white/[0.08]">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400 block">
                    What Was Engineered
                  </span>
                  <ul className="space-y-2">
                    {project.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs text-zinc-200 leading-relaxed">
                        <Check size={13} className="text-[#d4af37] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/[0.08]">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-1 bg-[#030206] border border-white/10 font-mono text-[9px] text-zinc-300 uppercase"
                    >
                      [ {tag} ]
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2.5 pt-4 border-t border-white/10">
              {project.website_link && (
                <a
                  href={project.website_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#d4af37] hover:bg-[#e5c158] text-black font-mono font-bold text-[11px] uppercase tracking-wider chamfered transition-colors"
                >
                  <span>Visit Live Website</span>
                  <ExternalLink size={13} />
                </a>
              )}
              <Link
                href={`/book?project=${encodeURIComponent(project.slug)}`}
                onClick={onClose}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#030206] hover:bg-[#130a24] text-white border border-[#d4af37]/40 font-mono text-[11px] uppercase tracking-wider transition-colors"
              >
                <span>Build Something Like This</span>
                <ArrowRight size={13} className="text-[#d4af37]" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}
