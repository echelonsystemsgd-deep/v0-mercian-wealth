"use client"

export type PreviewVariant = "accountancy" | "jewellery3d" | "streaming" | "atelier"

interface WorkPreviewFrameProps {
  variant: PreviewVariant
}

export function WorkPreviewFrame({ variant }: WorkPreviewFrameProps) {
  return (
    <div className="relative aspect-[16/10] w-full bg-[#05030b] overflow-hidden border-b border-white/[0.08] select-none">
      {/* Subtle Architectural Grid Backdrop */}
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(212,175,55,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(212,175,55,0.12) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 65% at 75% 25%, rgba(124,58,237,0.22) 0%, rgba(212,175,55,0.06) 45%, transparent 80%)",
        }}
      />

      {/* Minimal Top Browser Chrome */}
      <div className="relative z-10 flex items-center justify-between px-3.5 py-2 border-b border-white/[0.07] bg-[#080512]/80">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 bg-[#d4af37]/80" />
          <span className="w-1.5 h-1.5 bg-white/25" />
          <span className="w-1.5 h-1.5 bg-white/15" />
        </div>
        <span className="font-mono text-[8px] tracking-[0.18em] text-zinc-400 uppercase">
          {variant === "accountancy" && "PRACTICE OS · LEDGER & TAX ENGINE"}
          {variant === "jewellery3d" && "3D ATELIER · REAL-TIME PBR STUDIO"}
          {variant === "streaming" && "SUBSCRIPTION ENGINE · MULTI-DEVICE"}
          {variant === "atelier" && "CONCIERGE STOREFRONT · BOOKING FLOW"}
        </span>
        <span className="font-mono text-[8px] text-[#d4af37]">LIVE</span>
      </div>

      {/* Bespoke Interface Canvas */}
      <div className="relative z-10 p-4 h-[calc(100%-29px)] flex flex-col justify-between">
        {variant === "accountancy" && (
          <>
            <div className="grid grid-cols-3 gap-2">
              <div className="p-2.5 bg-[#0a0614]/90 border border-white/10">
                <span className="font-mono text-[7px] text-zinc-500 uppercase block">LEDGER STATUS</span>
                <span className="font-mono text-xs font-bold text-[#d4af37]">DR = CR</span>
              </div>
              <div className="p-2.5 bg-[#0a0614]/90 border border-white/10">
                <span className="font-mono text-[7px] text-zinc-500 uppercase block">FILING GATE</span>
                <span className="font-mono text-xs font-bold text-white">MTD READY</span>
              </div>
              <div className="p-2.5 bg-[#0a0614]/90 border border-[#b794f6]/30">
                <span className="font-mono text-[7px] text-zinc-500 uppercase block">CLIENT PORTAL</span>
                <span className="font-mono text-xs font-bold text-[#b794f6]">ACTIVE</span>
              </div>
            </div>
            <div className="space-y-1.5 bg-[#0a0614]/85 border border-white/10 p-3">
              <div className="flex justify-between font-mono text-[8px] text-zinc-400">
                <span>CORPORATE TAX SIMULATOR</span>
                <span className="text-[#d4af37]">REAL-TIME MODEL</span>
              </div>
              <div className="w-full h-1.5 bg-white/10 overflow-hidden">
                <div className="w-[74%] h-full bg-gradient-to-r from-[#7c3aed] to-[#d4af37]" />
              </div>
              <div className="w-full h-1.5 bg-white/10 overflow-hidden">
                <div className="w-[48%] h-full bg-[#b794f6]/75" />
              </div>
            </div>
          </>
        )}

        {variant === "jewellery3d" && (
          <>
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 border border-[#d4af37]/40 bg-[#0a0614]/90 font-mono text-[8px] text-[#d4af37]">
                [ FRAME 40 / 72 ]
              </span>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 border border-[#d4af37] bg-[#d4af37]/80" title="22ct Gold" />
                <span className="w-3 h-3 border border-white/30 bg-zinc-300/80" title="925 Silver" />
                <span className="w-3 h-3 border border-white/20 bg-zinc-700" title="Blackened" />
              </div>
            </div>
            {/* Architectural 3D Viewport Reticle */}
            <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-[#d4af37]/45" />
              <div className="absolute inset-3 rounded-full border border-[#b794f6]/40 rotate-45" />
              <div className="w-8 h-8 border border-[#d4af37] rotate-45 bg-[#d4af37]/10" />
            </div>
            <div className="flex items-center justify-between border-t border-white/10 pt-2 font-mono text-[8px] text-zinc-400">
              <span>360° PBR MATERIAL INSPECTOR</span>
              <span className="text-white">PRIVATE VIEWING →</span>
            </div>
          </>
        )}

        {variant === "streaming" && (
          <>
            <div className="grid grid-cols-2 gap-2">
              {["LIVING ROOM", "BEDROOM", "KITCHEN", "MOBILE"].map((room, idx) => (
                <div
                  key={room}
                  className={`p-2 bg-[#0a0614]/90 border flex items-center justify-between ${
                    idx < 3 ? "border-[#d4af37]/35" : "border-white/10"
                  }`}
                >
                  <span className="font-mono text-[8px] text-zinc-200">{room}</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      idx < 3 ? "bg-[#d4af37]" : "bg-zinc-600"
                    }`}
                  />
                </div>
              ))}
            </div>
            <div className="p-2.5 bg-[#0a0614]/90 border border-white/10 flex items-center justify-between font-mono text-[8px]">
              <span className="text-zinc-400">14-DAY AUTOMATIC CATCH-UP</span>
              <span className="text-[#b794f6] font-bold">3 OF 4 ACTIVE</span>
            </div>
          </>
        )}

        {variant === "atelier" && (
          <>
            <div className="space-y-1.5">
              <span className="font-mono text-[8px] text-[#d4af37] tracking-[0.2em] uppercase block">
                BESPOKE CONSULTATION ENGINE
              </span>
              <div className="h-3 w-3/4 bg-white/15" />
              <div className="h-2 w-1/2 bg-white/10" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {["10:30", "14:00", "16:15"].map((slot, i) => (
                <div
                  key={slot}
                  className={`py-2 text-center font-mono text-[9px] border ${
                    i === 1
                      ? "bg-[#d4af37] text-black border-[#d4af37] font-bold"
                      : "bg-[#0a0614] text-zinc-300 border-white/10"
                  }`}
                >
                  {slot}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
