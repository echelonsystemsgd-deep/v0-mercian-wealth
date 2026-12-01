"use client"

import { useEffect, useRef } from "react"
import * as THREE from "three"
import { CREST_PARTICLE_COUNT, CREST_PARTICLES } from "@/lib/crest-particle-data"

type StageName = "crest" | "browser" | "gears" | "stars" | "ring" | "grid"
type PosName = "hero" | "right" | "center" | "gallery" | "low"
type CamName = "apertura" | "glide" | "riva" | "valle" | "cielo" | "galleria" | "alto" | "chiusura"

interface CameraPreset {
  pos: [number, number, number]
  look: [number, number, number]
  fov: number
}

const CAMERA_PRESETS: Record<CamName, CameraPreset> = {
  apertura: { pos: [0.0, 0.15, 8.2], look: [0.45, 0.05, 0.0], fov: 48 },
  glide:    { pos: [-0.35, 0.08, 7.85], look: [0.68, 0.02, 0.0], fov: 47 },
  riva:     { pos: [-0.20, 0.12, 7.65], look: [0.75, 0.0, 0.0], fov: 46 },
  valle:    { pos: [0.12, 0.32, 7.75], look: [0.72, 0.08, 0.0], fov: 47 },
  cielo:    { pos: [0.0, -0.42, 7.95], look: [0.68, 0.62, 0.0], fov: 49 },
  galleria: { pos: [0.0, 0.22, 8.65], look: [0.0, 0.02, 0.0], fov: 50 },
  alto:     { pos: [0.0, 2.25, 7.85], look: [0.0, -0.58, 0.0], fov: 49 },
  chiusura: { pos: [0.0, 0.15, 8.05], look: [0.0, 0.05, 0.0], fov: 48 },
}

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.min(Math.max((x - edge0) / (edge1 - edge0), 0), 1)
  return t * t * (3 - 2 * t)
}

export function WealthParticleCore() {
  const containerRef = useRef<HTMLDivElement>(null)
  const mouse = useRef({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    worldX: 0,
    worldY: 0,
    hasMoved: false,
  })

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    // 1. Scene, Camera & Deep Obsidian Royal-Purple Atmospheric Fog
    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x05030a, 0.036)

    const isMobileInitial = window.innerWidth < 768
    const camera = new THREE.PerspectiveCamera(
      isMobileInitial ? 52 : 48,
      container.clientWidth / container.clientHeight,
      0.1,
      120
    )
    camera.position.set(0, isMobileInitial ? 0.65 : 0.15, isMobileInitial ? 11.2 : 8.2)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    })
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.42
    container.appendChild(renderer.domElement)

    // 2. Geometry & Coordinate Buffers from Authentic New MW Logo
    const isMobile = window.innerWidth < 768
    const crestCount = isMobile ? Math.floor(CREST_PARTICLE_COUNT / 2) : CREST_PARTICLE_COUNT
    const ambientCount = isMobile ? 420 : 1150
    const totalCount = crestCount + ambientCount
    const crestStride = isMobile ? 2 : 1

    // 6 Iconic 3D Morph Target Shape Buffers
    const stageCrest = new Float32Array(crestCount * 3)
    const stageBrowser = new Float32Array(crestCount * 3)
    const stageGears = new Float32Array(crestCount * 3)
    const stageStars = new Float32Array(crestCount * 3)
    const stageRing = new Float32Array(crestCount * 3)
    const stageGrid = new Float32Array(crestCount * 3)

    const stageBuffers: Record<StageName, Float32Array> = {
      crest: stageCrest,
      browser: stageBrowser,
      gears: stageGears,
      stars: stageStars,
      ring: stageRing,
      grid: stageGrid,
    }

    const currentPositions = new Float32Array(totalCount * 3)
    const renderPositions = new Float32Array(totalCount * 3)
    const initialScatter = new Float32Array(totalCount * 3)
    const baseColors = new Float32Array(totalCount * 3)
    const renderColors = new Float32Array(totalCount * 3)

    // Gear metadata for dynamic tooth counter-rotation
    const gearCenterA = { x: -0.55, y: 0.30 }
    const gearCenterB = { x: 0.65, y: -0.40 }
    const gearAngleA = new Float32Array(crestCount)
    const gearDistA = new Float32Array(crestCount)
    const gearIsB = new Uint8Array(crestCount)

    // Mercian Wealth Royal Purple & Champagne Gold Luxury Palette (White-Hot Core + Gold Rim + Amethyst Falloff)
    const colorWhiteHot = new THREE.Color(0xfffdf5)
    const colorChampagneGold = new THREE.Color(0xfff1cc)
    const colorMetallicGold = new THREE.Color(0xd4af37)
    const colorSoftAmethyst = new THREE.Color(0xb794f6)
    const colorDeepViolet = new THREE.Color(0x5b21b6)
    const tempColor = new THREE.Color()

    // 2.1 SHAPE 0: AUTHENTIC MERCIAN WEALTH CREST
    for (let i = 0; i < crestCount; i++) {
      const srcIdx = i * crestStride * 4
      const x = CREST_PARTICLES[srcIdx]
      const y = CREST_PARTICLES[srcIdx + 1]
      const z = CREST_PARTICLES[srcIdx + 2]
      const lum = CREST_PARTICLES[srcIdx + 3]

      stageCrest[i * 3] = x
      stageCrest[i * 3 + 1] = y
      stageCrest[i * 3 + 2] = z

      // Intro gathering scatter
      const scatterDist = 11 + Math.random() * 15
      const sAngle = Math.random() * Math.PI * 2
      initialScatter[i * 3] = x + Math.cos(sAngle) * scatterDist
      initialScatter[i * 3 + 1] = y + (Math.random() - 0.5) * 12
      initialScatter[i * 3 + 2] = z + Math.sin(sAngle) * scatterDist

      currentPositions[i * 3] = initialScatter[i * 3]
      currentPositions[i * 3 + 1] = initialScatter[i * 3 + 1]
      currentPositions[i * 3 + 2] = initialScatter[i * 3 + 2]

      // White-hot champagne rim cores -> metallic gold -> selective amethyst depth
      if (lum > 0.82) {
        tempColor.lerpColors(colorWhiteHot, colorChampagneGold, (1.0 - lum) / 0.18)
      } else if (lum > 0.55) {
        tempColor.lerpColors(colorChampagneGold, colorMetallicGold, (0.82 - lum) / 0.27)
      } else if (lum > 0.30) {
        tempColor.lerpColors(colorMetallicGold, colorSoftAmethyst, (0.55 - lum) / 0.25)
      } else {
        tempColor.lerpColors(colorSoftAmethyst, colorDeepViolet, (0.30 - lum) / 0.30)
      }

      baseColors[i * 3] = tempColor.r
      baseColors[i * 3 + 1] = tempColor.g
      baseColors[i * 3 + 2] = tempColor.b
      renderColors[i * 3] = tempColor.r
      renderColors[i * 3 + 1] = tempColor.g
      renderColors[i * 3 + 2] = tempColor.b
    }

    // 2.2 SHAPE 1: 3D WIREFRAME BROWSER WINDOW (Websites & Experiences)
    const hw = 1.65
    const hh = 1.15
    for (let i = 0; i < crestCount; i++) {
      const zRelief = ((i % 7) - 3) * 0.03
      const category = i % 10

      if (category < 4) {
        const cycle = (i % 600) / 600
        const t = cycle * 4
        let bx = 0
        let by = 0
        if (t < 1) {
          bx = -hw + t * (hw * 2)
          by = hh
        } else if (t < 2) {
          bx = hw
          by = hh - (t - 1) * (hh * 2)
        } else if (t < 3) {
          bx = hw - (t - 2) * (hw * 2)
          by = -hh
        } else {
          bx = -hw
          by = -hh + (t - 3) * (hh * 2)
        }
        stageBrowser[i * 3] = bx
        stageBrowser[i * 3 + 1] = by
        stageBrowser[i * 3 + 2] = zRelief
      } else if (category === 4) {
        const barT = (i % 250) / 250
        stageBrowser[i * 3] = -hw + barT * (hw * 2)
        stageBrowser[i * 3 + 1] = 0.80
        stageBrowser[i * 3 + 2] = zRelief
      } else if (category === 5) {
        const sub = i % 4
        if (sub === 0) {
          const theta = Math.random() * Math.PI * 2
          stageBrowser[i * 3] = -1.40 + Math.cos(theta) * 0.05
          stageBrowser[i * 3 + 1] = 0.96 + Math.sin(theta) * 0.05
        } else if (sub === 1) {
          const theta = Math.random() * Math.PI * 2
          stageBrowser[i * 3] = -1.25 + Math.cos(theta) * 0.05
          stageBrowser[i * 3 + 1] = 0.96 + Math.sin(theta) * 0.05
        } else if (sub === 2) {
          const theta = Math.random() * Math.PI * 2
          stageBrowser[i * 3] = -1.10 + Math.cos(theta) * 0.05
          stageBrowser[i * 3 + 1] = 0.96 + Math.sin(theta) * 0.05
        } else {
          const ut = (i % 150) / 150
          stageBrowser[i * 3] = -0.50 + ut * 1.0
          stageBrowser[i * 3 + 1] = 0.96 + (Math.random() - 0.5) * 0.04
        }
        stageBrowser[i * 3 + 2] = zRelief
      } else if (category < 8) {
        const lineIdx = i % 4
        const lineY = 0.45 - lineIdx * 0.32
        const lineW = lineIdx === 3 ? 0.72 : 1.15
        const lt = (i % 200) / 200
        stageBrowser[i * 3] = -1.35 + lt * lineW
        stageBrowser[i * 3 + 1] = lineY + (Math.random() - 0.5) * 0.025
        stageBrowser[i * 3 + 2] = zRelief
      } else {
        const fw = 1.2
        const fh = 1.15
        const ft = (i % 400) / 400
        const edge = Math.floor(ft * 4)
        const edgeT = ft * 4 - edge
        let fx = 0.15
        let fy = -0.60
        if (edge === 0) {
          fx = 0.15 + edgeT * fw
          fy = 0.55
        } else if (edge === 1) {
          fx = 0.15 + fw
          fy = 0.55 - edgeT * fh
        } else if (edge === 2) {
          fx = 0.15 + fw - edgeT * fw
          fy = -0.60
        } else {
          fx = 0.15
          fy = -0.60 + edgeT * fh
        }
        stageBrowser[i * 3] = fx
        stageBrowser[i * 3 + 1] = fy
        stageBrowser[i * 3 + 2] = zRelief + 0.04
      }
    }

    // 2.3 SHAPE 2: TWO INTERLOCKING KINETIC GEARS (Automation)
    for (let i = 0; i < crestCount; i++) {
      const zRelief = ((i % 5) - 2) * 0.04
      if (i % 5 < 3) {
        const cx = gearCenterA.x
        const cy = gearCenterA.y
        const angle = ((i % 500) / 500) * Math.PI * 2
        const sub = i % 4
        let r = 0.95

        if (sub < 2) {
          const tooth = Math.cos(12 * angle)
          r = 0.95 + (tooth > 0 ? 0.20 : -0.04) + (Math.random() - 0.5) * 0.025
        } else if (sub === 2) {
          r = 0.30 + Math.random() * 0.045
        } else {
          const spokeIdx = i % 4
          const spokeAngle = (spokeIdx / 4) * Math.PI * 2
          const st = 0.30 + Math.random() * 0.65
          stageGears[i * 3] = cx + Math.cos(spokeAngle) * st
          stageGears[i * 3 + 1] = cy + Math.sin(spokeAngle) * st
          stageGears[i * 3 + 2] = zRelief
          gearAngleA[i] = spokeAngle
          gearDistA[i] = st
          gearIsB[i] = 0
          continue
        }

        stageGears[i * 3] = cx + Math.cos(angle) * r
        stageGears[i * 3 + 1] = cy + Math.sin(angle) * r
        stageGears[i * 3 + 2] = zRelief
        gearAngleA[i] = angle
        gearDistA[i] = r
        gearIsB[i] = 0
      } else {
        const cx = gearCenterB.x
        const cy = gearCenterB.y
        const angle = ((i % 350) / 350) * Math.PI * 2
        const sub = i % 4
        let r = 0.65

        if (sub < 2) {
          const tooth = Math.cos(8 * (angle + 0.39))
          r = 0.65 + (tooth > 0 ? 0.16 : -0.03) + (Math.random() - 0.5) * 0.025
        } else if (sub === 2) {
          r = 0.20 + Math.random() * 0.04
        } else {
          const spokeIdx = i % 4
          const spokeAngle = (spokeIdx / 4) * Math.PI * 2 + 0.39
          const st = 0.20 + Math.random() * 0.45
          stageGears[i * 3] = cx + Math.cos(spokeAngle) * st
          stageGears[i * 3 + 1] = cy + Math.sin(spokeAngle) * st
          stageGears[i * 3 + 2] = zRelief
          gearAngleA[i] = spokeAngle
          gearDistA[i] = st
          gearIsB[i] = 1
          continue
        }

        stageGears[i * 3] = cx + Math.cos(angle) * r
        stageGears[i * 3 + 1] = cy + Math.sin(angle) * r
        stageGears[i * 3 + 2] = zRelief
        gearAngleA[i] = angle
        gearDistA[i] = r
        gearIsB[i] = 1
      }
    }

    // 2.4 SHAPE 3: TRIO OF 4-POINTED AI DIAMOND STARS (Intelligence)
    for (let i = 0; i < crestCount; i++) {
      const zRelief = ((i % 5) - 2) * 0.05
      const starCategory = i % 10

      let cx = 0.0
      let cy = 0.18
      let scale = 1.48
      if (starCategory === 7 || starCategory === 8) {
        cx = 1.22
        cy = 0.96
        scale = 0.65
      } else if (starCategory === 9) {
        cx = -1.16
        cy = -0.60
        scale = 0.46
      }

      const sub = i % 3
      if (sub === 0) {
        const t = Math.random() * Math.PI * 2
        const cosT = Math.cos(t)
        const sinT = Math.sin(t)
        stageStars[i * 3] = cx + Math.sign(cosT) * Math.pow(Math.abs(cosT), 3.0) * scale
        stageStars[i * 3 + 1] = cy + Math.sign(sinT) * Math.pow(Math.abs(sinT), 3.0) * scale
        stageStars[i * 3 + 2] = zRelief
      } else if (sub === 1) {
        const rayAxis = i % 4
        const rayLen = Math.random() * (scale * 1.38)
        let rx = 0
        let ry = 0
        if (rayAxis === 0) rx = rayLen
        else if (rayAxis === 1) ry = rayLen
        else if (rayAxis === 2) rx = -rayLen
        else ry = -rayLen
        stageStars[i * 3] = cx + rx + (Math.random() - 0.5) * 0.02
        stageStars[i * 3 + 1] = cy + ry + (Math.random() - 0.5) * 0.02
        stageStars[i * 3 + 2] = zRelief
      } else {
        const r = Math.pow(Math.random(), 2.2) * (scale * 0.28)
        const theta = Math.random() * Math.PI * 2
        stageStars[i * 3] = cx + Math.cos(theta) * r
        stageStars[i * 3 + 1] = cy + Math.sin(theta) * r
        stageStars[i * 3 + 2] = zRelief * 1.5
      }
    }

    // 2.5 SHAPE 4: CONCENTRIC DOUBLE ORBITAL RING / PORTAL (Selected Work — Cerbo Ring Motif)
    for (let i = 0; i < crestCount; i++) {
      const u = ((i % 720) / 720) * Math.PI * 2 + (Math.random() - 0.5) * 0.02
      const v = Math.random() * Math.PI * 2
      if (i % 10 < 6) {
        // Outer luminous torus ring (R = 1.78, tube r = 0.16)
        const R = 1.78
        const r = 0.16 * (0.4 + Math.random() * 0.6)
        const x = (R + r * Math.cos(v)) * Math.cos(u)
        const y = (R + r * Math.cos(v)) * Math.sin(u)
        const z = r * Math.sin(v)
        stageRing[i * 3] = x
        stageRing[i * 3 + 1] = y * 0.96
        stageRing[i * 3 + 2] = z
      } else {
        // Inner counter-tilted concentric ring (R = 1.24, tube r = 0.10, pitched in Z)
        const R = 1.24
        const r = 0.10 * (0.35 + Math.random() * 0.65)
        const lx = (R + r * Math.cos(v)) * Math.cos(u)
        const ly = (R + r * Math.cos(v)) * Math.sin(u)
        const lz = r * Math.sin(v)
        // Tilt 26deg around X & 18deg around Y for 3D sculptural depth
        const tiltX = 0.45
        const ty = ly * Math.cos(tiltX) - lz * Math.sin(tiltX)
        const tz = ly * Math.sin(tiltX) + lz * Math.cos(tiltX)
        stageRing[i * 3] = lx
        stageRing[i * 3 + 1] = ty
        stageRing[i * 3 + 2] = tz
      }
    }

    // 2.6 SHAPE 5: 3D ARCHITECTURAL CHESS-GRID & ELEVATED MW MONOLITH (Method — Viewed from Alto Camera)
    for (let i = 0; i < crestCount; i++) {
      const cat = i % 10
      if (cat < 7) {
        // Crisp 8x8 architectural board lines on ground plane y = -0.82
        const halfBoard = 2.15
        const lineIdx = i % 9 // 9 lines for 8 cells
        const posAlong = ((i % 240) / 240) * (halfBoard * 2) - halfBoard
        const fixedCoord = (lineIdx / 8) * (halfBoard * 2) - halfBoard
        if (cat < 4) {
          // X-parallel grid lines
          stageGrid[i * 3] = posAlong
          stageGrid[i * 3 + 1] = -0.82 + (Math.random() - 0.5) * 0.02
          stageGrid[i * 3 + 2] = fixedCoord
        } else {
          // Z-parallel grid lines
          stageGrid[i * 3] = fixedCoord
          stageGrid[i * 3 + 1] = -0.82 + (Math.random() - 0.5) * 0.02
          stageGrid[i * 3 + 2] = posAlong
        }
      } else {
        // Elevated architectural MW monolith/piece rising cleanly from the center of the board
        const srcIdx = i * crestStride * 4
        const mx = CREST_PARTICLES[srcIdx] * 0.46
        const my = CREST_PARTICLES[srcIdx + 1] * 0.46 + 0.35
        const mz = CREST_PARTICLES[srcIdx + 2] * 0.46
        stageGrid[i * 3] = mx
        stageGrid[i * 3 + 1] = my
        stageGrid[i * 3 + 2] = mz
      }
    }

    // 2.7 AMBIENT FLOATING AMETHYST & GOLD DUST MOTES
    for (let i = crestCount; i < totalCount; i++) {
      const theta = Math.random() * Math.PI * 2
      const radius = 2.6 + Math.random() * 5.8
      const x = Math.cos(theta) * radius + (Math.random() - 0.5) * 1.6
      const y = (Math.random() - 0.5) * 7.8
      const z = (Math.random() - 0.5) * 5.2

      currentPositions[i * 3] = x
      currentPositions[i * 3 + 1] = y
      currentPositions[i * 3 + 2] = z
      renderPositions[i * 3] = x
      renderPositions[i * 3 + 1] = y
      renderPositions[i * 3 + 2] = z

      if (i % 3 === 0) tempColor.copy(colorChampagneGold)
      else if (i % 3 === 1) tempColor.copy(colorSoftAmethyst)
      else tempColor.copy(colorMetallicGold)

      baseColors[i * 3] = tempColor.r
      baseColors[i * 3 + 1] = tempColor.g
      baseColors[i * 3 + 2] = tempColor.b
      renderColors[i * 3] = tempColor.r
      renderColors[i * 3 + 1] = tempColor.g
      renderColors[i * 3 + 2] = tempColor.b
    }

    // 3. BufferGeometry & Crisp White-Hot Core Particle Sprite
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute("position", new THREE.BufferAttribute(renderPositions, 3))
    geometry.setAttribute("color", new THREE.BufferAttribute(renderColors, 3))

    const particleCanvas = document.createElement("canvas")
    particleCanvas.width = 64
    particleCanvas.height = 64
    const pctx = particleCanvas.getContext("2d")
    if (pctx) {
      const grad = pctx.createRadialGradient(32, 32, 0, 32, 32, 32)
      grad.addColorStop(0.0, "rgba(255, 255, 255, 1.0)")
      grad.addColorStop(0.22, "rgba(255, 248, 224, 0.96)")
      grad.addColorStop(0.50, "rgba(212, 175, 55, 0.62)")
      grad.addColorStop(0.80, "rgba(183, 148, 246, 0.16)")
      grad.addColorStop(1.0, "rgba(0, 0, 0, 0)")
      pctx.fillStyle = grad
      pctx.fillRect(0, 0, 64, 64)
    }
    const particleTexture = new THREE.CanvasTexture(particleCanvas)

    const material = new THREE.PointsMaterial({
      size: isMobile ? 0.052 : 0.064,
      vertexColors: true,
      map: particleTexture,
      transparent: true,
      opacity: isMobile ? 0.72 : 0.97,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    const particleSystem = new THREE.Points(geometry, material)
    const heroPosX = isMobile ? 0.0 : 1.75
    particleSystem.position.set(heroPosX, isMobile ? 0.95 : 0.15, 0)
    scene.add(particleSystem)

    // 4. Subtle Obsidian Mirror Floor Reflection (Placed cleanly below lowest crest tip)
    const reflectionLevel = -2.28
    const mirrorGeometry = geometry.clone()
    const mirrorMaterial = new THREE.PointsMaterial({
      size: isMobile ? 0.036 : 0.048,
      vertexColors: true,
      map: particleTexture,
      transparent: true,
      opacity: isMobile ? 0.16 : 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const mirrorSystem = new THREE.Points(mirrorGeometry, mirrorMaterial)
    mirrorSystem.position.set(particleSystem.position.x, reflectionLevel * 2 - particleSystem.position.y, 0)
    mirrorSystem.scale.y = -1
    scene.add(mirrorSystem)

    // 5. DOM-Anchored Choreography Collector (reads data-stage, data-pos, data-cam)
    interface SectionSpec {
      el: HTMLElement
      stage: StageName
      pos: PosName
      cam: CamName
      centerY: number
    }

    let sectionSpecs: SectionSpec[] = []

    const measureSections = () => {
      const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-stage]"))
      sectionSpecs = nodes.map((el) => {
        const rect = el.getBoundingClientRect()
        const top = rect.top + window.scrollY
        return {
          el,
          stage: (el.dataset.stage as StageName) || "crest",
          pos: (el.dataset.pos as PosName) || "right",
          cam: (el.dataset.cam as CamName) || "apertura",
          centerY: top + rect.height * 0.45,
        }
      })
    }

    measureSections()
    // Re-measure after fonts/images settle
    const remeasureTimeout = window.setTimeout(measureSections, 600)

    // 6. Interactive Pointer Tracking & Raycast World Mapping
    const updatePointer = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect()
      const normX = ((clientX - rect.left) / rect.width) * 2 - 1
      const normY = -(((clientY - rect.top) / rect.height) * 2 - 1)
      mouse.current.targetX = normX * 0.85
      mouse.current.targetY = normY * 0.55

      const aspect = container.clientWidth / container.clientHeight
      const halfHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z
      const halfWidth = halfHeight * aspect
      mouse.current.worldX = camera.position.x + normX * halfWidth
      mouse.current.worldY = camera.position.y + normY * halfHeight
      mouse.current.hasMoved = true
    }

    const handleMouseMove = (e: MouseEvent) => updatePointer(e.clientX, e.clientY)
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches && e.touches.length > 0) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY)
      }
    }

    window.addEventListener("mousemove", handleMouseMove, { passive: true })
    window.addEventListener("touchmove", handleTouchMove, { passive: true })
    window.addEventListener("touchstart", handleTouchMove, { passive: true })

    // Smooth camera interpolation state
    const camCurrentPos = new THREE.Vector3(
      0,
      isMobileInitial ? 0.65 : 0.15,
      isMobileInitial ? 11.2 : 8.2
    )
    const camCurrentLook = new THREE.Vector3(isMobileInitial ? 0 : 0.45, isMobileInitial ? 0.65 : 0.05, 0)
    let camCurrentFov = isMobileInitial ? 52 : 48

    const getAnchorX = (pos: PosName, mobile: boolean) => {
      if (mobile) return 0.0
      if (pos === "hero") return 1.55
      if (pos === "right") return 1.80
      return 0.0
    }

    // 7. Animation Loop
    let animationFrameId: number
    const clock = new THREE.Clock()
    let assembleProgress = 0.0

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate)

      const time = clock.getElapsedTime()
      if (assembleProgress < 1.0) {
        assembleProgress = Math.min(assembleProgress + 0.018, 1.0)
      }

      mouse.current.x += (mouse.current.targetX - mouse.current.x) * 0.055
      mouse.current.y += (mouse.current.targetY - mouse.current.y) * 0.055

      const isMobileScreen = window.innerWidth < 768
      const mouseParallaxX = mouse.current.x * (isMobileScreen ? 0.05 : 0.24)
      const mouseParallaxY = mouse.current.y * (isMobileScreen ? 0.04 : 0.16)

      // Determine active section pair directly from live DOM scroll position
      const scrollMid = window.scrollY + window.innerHeight * 0.48
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
      const scrollRatio = Math.min(Math.max(window.scrollY / maxScroll, 0), 1)

      let specA: SectionSpec = sectionSpecs[0] || {
        el: document.body,
        stage: "crest",
        pos: "hero",
        cam: "apertura",
        centerY: 0,
      }
      let specB: SectionSpec = specA
      let rawT = 0

      if (sectionSpecs.length > 1) {
        if (scrollMid <= sectionSpecs[0].centerY) {
          specA = sectionSpecs[0]
          specB = sectionSpecs[0]
          rawT = 0
        } else if (scrollMid >= sectionSpecs[sectionSpecs.length - 1].centerY) {
          specA = sectionSpecs[sectionSpecs.length - 1]
          specB = specA
          rawT = 0
        } else {
          for (let i = 0; i < sectionSpecs.length - 1; i++) {
            const a = sectionSpecs[i]
            const b = sectionSpecs[i + 1]
            if (scrollMid >= a.centerY && scrollMid <= b.centerY) {
              specA = a
              specB = b
              const span = Math.max(b.centerY - a.centerY, 1)
              rawT = (scrollMid - a.centerY) / span
              break
            }
          }
        }
      }

      // Hold-Then-Morph curve: stays 100% crisp while centered on a section, glides smoothly between sections
      const stageLerp = smoothstep(0.28, 0.72, rawT)
      const camLerp = smoothstep(0.12, 0.88, rawT)

      const targetBufA = stageBuffers[specA.stage]
      const targetBufB = stageBuffers[specB.stage]

      // Interpolate 8 cinematic camera presets
      const camA = CAMERA_PRESETS[specA.cam]
      const camB = CAMERA_PRESETS[specB.cam]

      const targetCamX = THREE.MathUtils.lerp(camA.pos[0], camB.pos[0], camLerp)
      const targetCamY = THREE.MathUtils.lerp(camA.pos[1], camB.pos[1], camLerp)
      const targetCamZ = THREE.MathUtils.lerp(camA.pos[2], camB.pos[2], camLerp)
      const targetLookX = THREE.MathUtils.lerp(camA.look[0], camB.look[0], camLerp)
      const targetLookY = THREE.MathUtils.lerp(camA.look[1], camB.look[1], camLerp)
      const targetLookZ = THREE.MathUtils.lerp(camA.look[2], camB.look[2], camLerp)
      const targetFov = THREE.MathUtils.lerp(camA.fov, camB.fov, camLerp)

      const desiredCamX = (isMobileScreen ? 0.0 : targetCamX) + mouseParallaxX * 0.45
      const desiredCamY = (isMobileScreen ? 0.65 + (targetCamY - 0.15) * 0.35 : targetCamY) + mouseParallaxY * 0.30
      const desiredCamZ = isMobileScreen ? targetCamZ + 3.0 : targetCamZ

      camCurrentPos.x += (desiredCamX - camCurrentPos.x) * 0.065
      camCurrentPos.y += (desiredCamY - camCurrentPos.y) * 0.065
      camCurrentPos.z += (desiredCamZ - camCurrentPos.z) * 0.065

      const desiredLookX = isMobileScreen ? 0.0 : targetLookX
      const desiredLookY = isMobileScreen ? 0.65 + targetLookY * 0.25 : targetLookY
      camCurrentLook.x += (desiredLookX - camCurrentLook.x) * 0.065
      camCurrentLook.y += (desiredLookY - camCurrentLook.y) * 0.065
      camCurrentLook.z += (targetLookZ - camCurrentLook.z) * 0.065

      const desiredFov = isMobileScreen ? targetFov + 4 : targetFov
      if (Math.abs(desiredFov - camCurrentFov) > 0.02) {
        camCurrentFov += (desiredFov - camCurrentFov) * 0.06
        camera.fov = camCurrentFov
        camera.updateProjectionMatrix()
      }

      camera.position.copy(camCurrentPos)
      camera.lookAt(camCurrentLook)

      // Horizontal target anchor
      const anchorA = getAnchorX(specA.pos, isMobileScreen)
      const anchorB = getAnchorX(specB.pos, isMobileScreen)
      const targetPosX = THREE.MathUtils.lerp(anchorA, anchorB, stageLerp) + mouseParallaxX
      particleSystem.position.x += (targetPosX - particleSystem.position.x) * 0.07
      mirrorSystem.position.x = particleSystem.position.x

      // Active shape flags & rotation choreography
      const gearsActive = (specA.stage === "gears" && stageLerp < 0.65) || (specB.stage === "gears" && stageLerp > 0.35)
      const ringActive = (specA.stage === "ring" && stageLerp < 0.65) || (specB.stage === "ring" && stageLerp > 0.35)
      const gridActive = (specA.stage === "grid" && stageLerp < 0.65) || (specB.stage === "grid" && stageLerp > 0.35)

      let baseRotY = 0.08 + Math.sin(time * 0.35) * 0.06
      if (gearsActive) baseRotY = 0.04 + Math.sin(time * 0.25) * 0.03
      else if (ringActive) baseRotY = time * 0.18
      else if (gridActive) baseRotY = Math.sin(time * 0.22) * 0.14

      const gearSpinA = time * 0.48
      const gearSpinB = -time * 0.72

      const mWorldX = mouse.current.worldX
      const mWorldY = mouse.current.worldY
      const hasMouseMoved = mouse.current.hasMoved && !isMobileScreen
      const sysPosX = particleSystem.position.x
      const sysPosY = particleSystem.position.y

      let colorsDirty = false

      for (let i = 0; i < crestCount; i++) {
        let ax = targetBufA[i * 3]
        let ay = targetBufA[i * 3 + 1]
        let az = targetBufA[i * 3 + 2]

        let bx = targetBufB[i * 3]
        let by = targetBufB[i * 3 + 1]
        let bz = targetBufB[i * 3 + 2]

        if (specA.stage === "gears") {
          const curA = gearAngleA[i] + (gearIsB[i] === 0 ? gearSpinA : gearSpinB)
          const curR = gearDistA[i]
          const c = gearIsB[i] === 0 ? gearCenterA : gearCenterB
          ax = c.x + Math.cos(curA) * curR
          ay = c.y + Math.sin(curA) * curR
        }
        if (specB.stage === "gears") {
          const curA = gearAngleA[i] + (gearIsB[i] === 0 ? gearSpinA : gearSpinB)
          const curR = gearDistA[i]
          const c = gearIsB[i] === 0 ? gearCenterA : gearCenterB
          bx = c.x + Math.cos(curA) * curR
          by = c.y + Math.sin(curA) * curR
        }

        const tx = ax + (bx - ax) * stageLerp
        const ty = ay + (by - ay) * stageLerp
        const tz = az + (bz - az) * stageLerp

        const ix = initialScatter[i * 3]
        const iy = initialScatter[i * 3 + 1]
        const iz = initialScatter[i * 3 + 2]

        const assembledX = ix + (tx - ix) * assembleProgress
        const assembledY = iy + (ty - iy) * assembleProgress
        const assembledZ = iz + (tz - iz) * assembleProgress

        let repX = 0
        let repY = 0
        let glowBoost = 0

        if (hasMouseMoved && assembleProgress >= 0.8) {
          const pWorldX = assembledX + sysPosX
          const pWorldY = assembledY + sysPosY
          const dx = pWorldX - mWorldX
          const dy = pWorldY - mWorldY
          const distSq = dx * dx + dy * dy

          if (distSq < 3.4) {
            const dist = Math.sqrt(distSq) + 0.001
            const normForce = Math.pow((1.85 - dist) / 1.85, 2)
            const force = normForce * 1.15
            repX = (dx / dist) * force
            repY = (dy / dist) * force
            glowBoost = Math.min(normForce * 1.35, 1.0)
          }
        }

        renderPositions[i * 3] = assembledX + repX
        renderPositions[i * 3 + 1] = assembledY + repY
        renderPositions[i * 3 + 2] = assembledZ

        // Localized white-hot cursor glow burst (Cerbo tactile hover feedback)
        if (glowBoost > 0.01) {
          renderColors[i * 3] = baseColors[i * 3] + (1.0 - baseColors[i * 3]) * glowBoost
          renderColors[i * 3 + 1] = baseColors[i * 3 + 1] + (0.98 - baseColors[i * 3 + 1]) * glowBoost
          renderColors[i * 3 + 2] = baseColors[i * 3 + 2] + (0.92 - baseColors[i * 3 + 2]) * glowBoost
          colorsDirty = true
        } else if (renderColors[i * 3] !== baseColors[i * 3]) {
          renderColors[i * 3] += (baseColors[i * 3] - renderColors[i * 3]) * 0.14
          renderColors[i * 3 + 1] += (baseColors[i * 3 + 1] - renderColors[i * 3 + 1]) * 0.14
          renderColors[i * 3 + 2] += (baseColors[i * 3 + 2] - renderColors[i * 3 + 2]) * 0.14
          colorsDirty = true
        }
      }

      // Ambient Dust Motes drift
      for (let i = crestCount; i < totalCount; i++) {
        renderPositions[i * 3] = currentPositions[i * 3] + Math.sin(time * 0.38 + i) * 0.08
        renderPositions[i * 3 + 1] = currentPositions[i * 3 + 1] + Math.cos(time * 0.34 + i) * 0.08
        renderPositions[i * 3 + 2] = currentPositions[i * 3 + 2]
      }

      geometry.attributes.position.needsUpdate = true
      if (colorsDirty) {
        geometry.attributes.color.needsUpdate = true
      }

      // Sculptural levitation & tilts
      const mobileElevation = isMobileScreen ? 0.95 : 0.0
      particleSystem.rotation.y = baseRotY + mouse.current.x * (isMobileScreen ? 0.14 : 0.28)
      particleSystem.rotation.x = Math.sin(time * 0.25) * 0.045 - mouse.current.y * (isMobileScreen ? 0.08 : 0.18)
      particleSystem.position.y = 0.15 + mobileElevation + Math.sin(time * 0.8) * 0.055 + mouseParallaxY * 0.32

      // Dynamic opacity attenuation on mobile during dense card sections (Work & Method)
      const inCardSection = specA.stage === "ring" || specA.stage === "grid"
      if (isMobileScreen) {
        const targetOp = inCardSection ? 0.22 : 0.72
        const targetMirrorOp = inCardSection ? 0.05 : 0.16
        material.opacity += (targetOp - material.opacity) * 0.08
        mirrorMaterial.opacity += (targetMirrorOp - mirrorMaterial.opacity) * 0.08
      } else {
        material.opacity = 0.97
        mirrorMaterial.opacity = gridActive ? 0.14 : 0.26
      }

      // Soften floor reflection near bottom footer seam
      if (scrollRatio > 0.95) {
        const fadeP = 1.0 - Math.min((scrollRatio - 0.95) / 0.05, 1.0)
        mirrorMaterial.opacity *= fadeP
      }

      // Mirror reflection synchronization
      mirrorSystem.rotation.y = particleSystem.rotation.y
      mirrorSystem.rotation.x = -particleSystem.rotation.x
      mirrorSystem.position.y = reflectionLevel * 2 - particleSystem.position.y

      const mirrorPos = mirrorGeometry.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < crestCount; i += 3) {
        const ox = renderPositions[i * 3]
        const oy = renderPositions[i * 3 + 1]
        const oz = renderPositions[i * 3 + 2]
        const ripple = Math.sin(time * 2.5 + ox * 4.0 + oz * 2.5) * 0.075
        mirrorPos.setXYZ(i, ox + ripple, oy, oz + ripple * 0.5)
      }
      mirrorPos.needsUpdate = true

      renderer.render(scene, camera)
    }

    animate()

    const handleResize = () => {
      if (!container) return
      const width = container.clientWidth
      const height = container.clientHeight
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
      measureSections()
    }

    window.addEventListener("resize", handleResize)

    return () => {
      window.clearTimeout(remeasureTimeout)
      window.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("touchmove", handleTouchMove)
      window.removeEventListener("touchstart", handleTouchMove)
      window.removeEventListener("resize", handleResize)
      cancelAnimationFrame(animationFrameId)
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
      geometry.dispose()
      mirrorGeometry.dispose()
      material.dispose()
      mirrorMaterial.dispose()
      particleTexture.dispose()
      renderer.dispose()
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden bg-[#030206]"
      aria-hidden="true"
    >
      {/* Textured Ethereal Royal Purple Velvet Atmosphere */}
      <div
        className="absolute inset-0 pointer-events-none bg-cover bg-center transition-opacity duration-1000 opacity-65"
        style={{
          backgroundImage: "url('/mercian-purple-atmosphere.webp')",
          backgroundPosition: "center 30%",
        }}
      />

      {/* Ambient Royal Purple & Champagne Radial Depth Behind Sculpture */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 62% 46%, rgba(124, 58, 237, 0.16) 0%, rgba(212, 175, 55, 0.05) 38%, transparent 72%)",
        }}
      />

      {/* Sleek Obsidian Mirror Horizon Floor (No Fake Grass/Mountains — Pure Luxury Architectural Glass) */}
      <div
        className="absolute inset-x-0 bottom-0 h-[30vh] pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(212, 175, 55, 0.05) 0%, rgba(10, 6, 20, 0.42) 12%, rgba(3, 2, 6, 0.78) 100%)",
        }}
      >
        <div className="w-full h-px bg-gradient-to-r from-transparent via-[#d4af37]/25 to-transparent" />
      </div>

      {/* Subtle Vignette Framing */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 90% 85% at 50% 48%, transparent 48%, rgba(3, 2, 6, 0.72) 100%)",
        }}
      />

      {/* Tactile Cinematic Film Grain */}
      <div className="absolute inset-0 pointer-events-none film-grain-overlay opacity-80" />
    </div>
  )
}
