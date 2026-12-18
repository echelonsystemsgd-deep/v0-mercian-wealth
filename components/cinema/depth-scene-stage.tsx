"use client"

import { useRef, type ReactNode } from "react"
import { motion, useScroll, useTransform, useSpring } from "framer-motion"

interface DepthSceneStageProps {
  children: ReactNode
  mode?: "hero" | "scene" | "finale"
  className?: string
}

/**
 * GPU-composited 3D Z-Depth Cinema Wrapper synced with <WealthParticleCore />.
 * Uses only transform (scale, y, rotateX) and opacity so WebGL stays locked at 60fps.
 */
export function DepthSceneStage({
  children,
  mode = "scene",
  className = "",
}: DepthSceneStageProps) {
  const ref = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: ref,
    offset:
      mode === "hero"
        ? ["start start", "end start"]
        : mode === "finale"
          ? ["start end", "center center"]
          : ["start end", "end start"],
  })

  // Weighted cinema spring damper so 3D depth glides like silk without snapping
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 72,
    damping: 24,
    mass: 0.95,
  })

  // Hero: starts crisp at 0, then flies past the lens as you scroll into Scene 2
  const heroScale = useTransform(smoothProgress, [0, 0.88], [1, 1.09])
  const heroY = useTransform(smoothProgress, [0, 0.88], [0, -44])
  const heroOpacity = useTransform(smoothProgress, [0, 0.74, 1], [1, 0.38, 0.08])

  // Scene: emerges from Z-depth, locks sharp in the middle band, then pushes through the lens
  const sceneScale = useTransform(smoothProgress, [0, 0.26, 0.74, 1], [0.9, 1, 1, 1.08])
  const sceneRotateX = useTransform(smoothProgress, [0, 0.26, 0.74, 1], [7, 0, 0, -5])
  const sceneY = useTransform(smoothProgress, [0, 0.26, 0.74, 1], [44, 0, 0, -40])
  const sceneOpacity = useTransform(smoothProgress, [0, 0.2, 0.8, 1], [0.12, 1, 1, 0.12])

  // Finale: rises out of depth with gold shutter hairlines and holds crisp at rest
  const finaleScale = useTransform(smoothProgress, [0, 1], [0.91, 1])
  const finaleY = useTransform(smoothProgress, [0, 1], [36, 0])
  const finaleOpacity = useTransform(smoothProgress, [0, 0.75, 1], [0.15, 0.95, 1])
  const shutterScaleX = useTransform(smoothProgress, [0.15, 0.92], [0, 1])

  if (mode === "hero") {
    return (
      <div ref={ref} className={className} style={{ perspective: "1400px" }}>
        <motion.div
          style={{ scale: heroScale, y: heroY, opacity: heroOpacity }}
          className="will-change-transform"
        >
          {children}
        </motion.div>
      </div>
    )
  }

  if (mode === "finale") {
    return (
      <div ref={ref} className={`relative ${className}`} style={{ perspective: "1400px" }}>
        {/* Gold-edged obsidian shutter hairlines parting cleanly on arrival */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: shutterScaleX }}
          className="mx-auto mb-10 h-[1px] w-full max-w-xl origin-center bg-gradient-to-r from-transparent via-[#d4af37]/75 to-transparent"
        />
        <motion.div
          style={{ scale: finaleScale, y: finaleY, opacity: finaleOpacity }}
          className="will-change-transform"
        >
          {children}
        </motion.div>
        <motion.div
          aria-hidden="true"
          style={{ scaleX: shutterScaleX }}
          className="mx-auto mt-10 h-[1px] w-full max-w-xl origin-center bg-gradient-to-r from-transparent via-[#d4af37]/75 to-transparent"
        />
      </div>
    )
  }

  return (
    <div ref={ref} className={className} style={{ perspective: "1400px" }}>
      <motion.div
        style={{
          scale: sceneScale,
          rotateX: sceneRotateX,
          y: sceneY,
          opacity: sceneOpacity,
          transformStyle: "preserve-3d",
        }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  )
}
