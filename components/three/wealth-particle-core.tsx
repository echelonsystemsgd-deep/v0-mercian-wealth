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
  apertura: { pos: [0.0, 0.18, 8.6], look: [0.0, 0.05, 0.0], fov: 44 },
  glide:    { pos: [-0.30, 0.12, 8.0], look: [0.75, 0.04, 0.0], fov: 43 },
  riva:     { pos: [-0.22, 0.10, 7.8], look: [0.80, 0.02, 0.0], fov: 43 },
  valle:    { pos: [0.12, 0.34, 7.9], look: [0.75, 0.08, 0.0], fov: 44 },
  cielo:    { pos: [0.0, -0.45, 8.1], look: [0.72, 0.65, 0.0], fov: 46 },
  galleria: { pos: [0.0, 0.25, 8.8], look: [0.0, 0.04, 0.0], fov: 46 },
  alto:     { pos: [0.0, 2.55, 8.1], look: [0.15, -0.52, 0.0], fov: 45 },
  chiusura: { pos: [0.0, 0.18, 8.2], look: [0.0, 0.10, 0.0], fov: 44 },
}

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.min(Math.max((x - edge0) / (edge1 - edge0), 0), 1)
  return t * t * (3 - 2 * t)
}

// Cerbo-Grade Custom GLSL Shaders: Speed-Driven Heat Surge + White-Hot Core + Soft Luminous Halo
const PARTICLE_VERTEX_SHADER = `
  attribute vec3 aColor;
  attribute float aSpeed;
  attribute float aSizeRand;
  attribute float aBright;

  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uTime;
  uniform float uIsMirror;

  varying vec3 vColor;
  varying float vHeat;
  varying float vBright;

  void main() {
    vec3 pos = position;
    if (uIsMirror > 0.5) {
      float ripple = sin(uTime * 2.5 + pos.x * 4.2 + pos.z * 2.4) * 0.065;
      pos.x += ripple;
      pos.z += ripple * 0.5;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(-mvPosition.z, 0.5);

    // Exact Cerbo speed-to-heat curve: particles accelerated past 0.8 ramp white-hot & enlarge up to 1.7x
    float heat = smoothstep(0.75, 5.8, aSpeed);
    vHeat = heat;
    vColor = aColor;
    vBright = aBright;

    float sizeScale = (0.58 + aSizeRand * aSizeRand * 1.15) * (1.0 + heat * 0.72);
    gl_PointSize = clamp((uSize * sizeScale * uPixelRatio) / dist, 1.2, 46.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`

const PARTICLE_FRAGMENT_SHADER = `
  uniform vec3 uHot;
  uniform float uOpacity;
  uniform float uIntensity;

  varying vec3 vColor;
  varying float vHeat;
  varying float vBright;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float r2 = dot(uv, uv);
    if (r2 > 0.25) discard;

    // Crisp bright incandescent core + smooth atmospheric aura
    float core = exp(-r2 * 24.0);
    float halo = exp(-r2 * 7.5) * 0.55;
    float alpha = (core + halo) * uOpacity;

    // Exact Cerbo heat mix: blend 85% toward warm champagne white-hot uHot with +1.1 intensity boost
    vec3 col = mix(vColor, uHot, vHeat * 0.85);
    float boost = (0.48 + vBright * 0.82 + vHeat * 1.15) * uIntensity;

    gl_FragColor = vec4(col * boost, alpha);
  }
`

export function WealthParticleCore() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    // 1. Scene, Camera & Deep Obsidian Royal-Purple Atmospheric Fog
    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x05030a, 0.032)

    const isMobileInitial = window.innerWidth < 768
    const camera = new THREE.PerspectiveCamera(
      isMobileInitial ? 48 : 44,
      container.clientWidth / container.clientHeight,
      0.1,
      140
    )
    camera.position.set(0, isMobileInitial ? 0.65 : 0.18, isMobileInitial ? 11.4 : 8.6)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    })
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.85))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.25
    container.appendChild(renderer.domElement)

    // 2. Sculpture Particle Buffers + Per-Particle Spring-Velocity State
    const isMobile = window.innerWidth < 768
    const crestCount = isMobile ? Math.floor(CREST_PARTICLE_COUNT / 2) : CREST_PARTICLE_COUNT
    const ambientCount = isMobile ? 380 : 1050
    const totalCount = crestCount + ambientCount
    const crestStride = isMobile ? 2 : 1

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

    // Live GPGPU-equivalent spring simulation arrays
    const simPos = new Float32Array(totalCount * 3)
    const simVel = new Float32Array(totalCount * 3)
    const ambientBase = new Float32Array(ambientCount * 3)
    const colors = new Float32Array(totalCount * 3)
    const speeds = new Float32Array(totalCount)
    const sizeRand = new Float32Array(totalCount)
    const brightAttr = new Float32Array(totalCount)
    const springK = new Float32Array(crestCount)
    const springDamp = new Float32Array(crestCount)
    const randZ = new Float32Array(crestCount)

    // Gear rotation metadata
    const gearCenterA = { x: -0.55, y: 0.30 }
    const gearCenterB = { x: 0.65, y: -0.40 }
    const gearAngleA = new Float32Array(crestCount)
    const gearDistA = new Float32Array(crestCount)
    const gearIsB = new Uint8Array(crestCount)

    // Mercian Wealth Royal Purple & Champagne Gold Palette
    const colorChampagneLight = new THREE.Color(0xf7e7c0)
    const colorMetallicGold = new THREE.Color(0xd4af37)
    const colorSoftAmethyst = new THREE.Color(0xb794f6)
    const colorDeepPurple = new THREE.Color(0x6c459c)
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

      // Deterministic per-particle randomness & Cerbo underdamped spring constants (zeta = 0.75)
      const r0 = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1
      const r1 = ((Math.sin(i * 78.233) * 24634.6345) % 1 + 1) % 1
      const k = 6.5 + r0 * r0 * 15.5 // mix(6.5, 22.0, r^2)
      springK[i] = k
      springDamp[i] = 1.5 * Math.sqrt(k)
      sizeRand[i] = r0
      randZ[i] = r1
      brightAttr[i] = 0.45 + lum * 0.55

      // Intro gathering scatter starting state
      const scatterDist = 8.5 + r0 * 11.0
      const sAngle = r1 * Math.PI * 2
      simPos[i * 3] = x + Math.cos(sAngle) * scatterDist
      simPos[i * 3 + 1] = y + (r0 - 0.5) * 9.0
      simPos[i * 3 + 2] = z + Math.sin(sAngle) * scatterDist

      // Champagne gold luminance core with royal amethyst depth
      if (lum > 0.72) {
        tempColor.lerpColors(colorChampagneLight, colorMetallicGold, (1.0 - lum) / 0.28)
      } else if (lum > 0.42) {
        tempColor.lerpColors(colorMetallicGold, colorSoftAmethyst, (0.72 - lum) / 0.30)
      } else {
        tempColor.lerpColors(colorSoftAmethyst, colorDeepPurple, (0.42 - lum) / 0.42)
      }

      colors[i * 3] = tempColor.r
      colors[i * 3 + 1] = tempColor.g
      colors[i * 3 + 2] = tempColor.b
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
        if (sub < 3) {
          const dotX = -1.40 + sub * 0.15
          const theta = Math.random() * Math.PI * 2
          stageBrowser[i * 3] = dotX + Math.cos(theta) * 0.045
          stageBrowser[i * 3 + 1] = 0.96 + Math.sin(theta) * 0.045
        } else {
          const ut = (i % 150) / 150
          stageBrowser[i * 3] = -0.50 + ut * 1.0
          stageBrowser[i * 3 + 1] = 0.96 + (Math.random() - 0.5) * 0.035
        }
        stageBrowser[i * 3 + 2] = zRelief
      } else if (category < 8) {
        const lineIdx = i % 4
        const lineY = 0.45 - lineIdx * 0.32
        const lineW = lineIdx === 3 ? 0.72 : 1.15
        const lt = (i % 200) / 200
        stageBrowser[i * 3] = -1.35 + lt * lineW
        stageBrowser[i * 3 + 1] = lineY + (Math.random() - 0.5) * 0.02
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
          r = 0.95 + (tooth > 0 ? 0.20 : -0.04) + (Math.random() - 0.5) * 0.02
        } else if (sub === 2) {
          r = 0.30 + Math.random() * 0.04
        } else {
          const spokeAngle = ((i % 4) / 4) * Math.PI * 2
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
          r = 0.65 + (tooth > 0 ? 0.16 : -0.03) + (Math.random() - 0.5) * 0.02
        } else if (sub === 2) {
          r = 0.20 + Math.random() * 0.035
        } else {
          const spokeAngle = ((i % 4) / 4) * Math.PI * 2 + 0.39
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

    // 2.5 SHAPE 4: CONCENTRIC DOUBLE ORBITAL RING / PORTAL (Selected Work)
    for (let i = 0; i < crestCount; i++) {
      const u = ((i % 720) / 720) * Math.PI * 2 + (Math.random() - 0.5) * 0.015
      const v = Math.random() * Math.PI * 2
      if (i % 10 < 6) {
        const R = 1.82
        const r = 0.14 * (0.35 + Math.random() * 0.65)
        stageRing[i * 3] = (R + r * Math.cos(v)) * Math.cos(u)
        stageRing[i * 3 + 1] = (R + r * Math.cos(v)) * Math.sin(u) * 0.96
        stageRing[i * 3 + 2] = r * Math.sin(v)
      } else {
        const R = 1.26
        const r = 0.09 * (0.35 + Math.random() * 0.65)
        const lx = (R + r * Math.cos(v)) * Math.cos(u)
        const ly = (R + r * Math.cos(v)) * Math.sin(u)
        const lz = r * Math.sin(v)
        const tiltX = 0.45
        stageRing[i * 3] = lx
        stageRing[i * 3 + 1] = ly * Math.cos(tiltX) - lz * Math.sin(tiltX)
        stageRing[i * 3 + 2] = ly * Math.sin(tiltX) + lz * Math.cos(tiltX)
      }
    }

    // 2.6 SHAPE 5: 3D ARCHITECTURAL CHESS-GRID & ELEVATED MW MONOLITH (Method)
    for (let i = 0; i < crestCount; i++) {
      const cat = i % 10
      if (cat < 7) {
        const halfBoard = 2.2
        const lineIdx = i % 9
        const posAlong = ((i % 240) / 240) * (halfBoard * 2) - halfBoard
        const fixedCoord = (lineIdx / 8) * (halfBoard * 2) - halfBoard
        if (cat < 4) {
          stageGrid[i * 3] = posAlong
          stageGrid[i * 3 + 1] = -0.82 + (Math.random() - 0.5) * 0.018
          stageGrid[i * 3 + 2] = fixedCoord
        } else {
          stageGrid[i * 3] = fixedCoord
          stageGrid[i * 3 + 1] = -0.82 + (Math.random() - 0.5) * 0.018
          stageGrid[i * 3 + 2] = posAlong
        }
      } else {
        const srcIdx = i * crestStride * 4
        stageGrid[i * 3] = CREST_PARTICLES[srcIdx] * 0.46
        stageGrid[i * 3 + 1] = CREST_PARTICLES[srcIdx + 1] * 0.46 + 0.36
        stageGrid[i * 3 + 2] = CREST_PARTICLES[srcIdx + 2] * 0.46
      }
    }

    // 2.7 AMBIENT FLOATING AMETHYST & GOLD DUST MOTES
    for (let j = 0; j < ambientCount; j++) {
      const i = crestCount + j
      const theta = Math.random() * Math.PI * 2
      const radius = 2.6 + Math.random() * 6.0
      const x = Math.cos(theta) * radius + (Math.random() - 0.5) * 1.6
      const y = (Math.random() - 0.5) * 8.0
      const z = (Math.random() - 0.5) * 5.2

      ambientBase[j * 3] = x
      ambientBase[j * 3 + 1] = y
      ambientBase[j * 3 + 2] = z
      simPos[i * 3] = x
      simPos[i * 3 + 1] = y
      simPos[i * 3 + 2] = z
      sizeRand[i] = 0.25 + Math.random() * 0.55
      brightAttr[i] = 0.4 + Math.random() * 0.4

      if (j % 3 === 0) tempColor.copy(colorChampagneLight)
      else if (j % 3 === 1) tempColor.copy(colorSoftAmethyst)
      else tempColor.copy(colorMetallicGold)

      colors[i * 3] = tempColor.r
      colors[i * 3 + 1] = tempColor.g
      colors[i * 3 + 2] = tempColor.b
    }

    // 3. BufferGeometry & Custom Heat/Glow ShaderMaterials
    const geometry = new THREE.BufferGeometry()
    const posAttr = new THREE.BufferAttribute(simPos, 3)
    const speedAttr = new THREE.BufferAttribute(speeds, 1)
    geometry.setAttribute("position", posAttr)
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3))
    geometry.setAttribute("aSpeed", speedAttr)
    geometry.setAttribute("aSizeRand", new THREE.BufferAttribute(sizeRand, 1))
    geometry.setAttribute("aBright", new THREE.BufferAttribute(brightAttr, 1))

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.85)
    const hotColor = new THREE.Color(0xfff8eb)

    const material = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      uniforms: {
        uSize: { value: isMobile ? 20.0 : 28.0 },
        uPixelRatio: { value: pixelRatio },
        uTime: { value: 0 },
        uIsMirror: { value: 0 },
        uHot: { value: hotColor },
        uOpacity: { value: isMobile ? 0.72 : 0.96 },
        uIntensity: { value: 1.05 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    const sculptureGroup = new THREE.Group()
    sculptureGroup.position.set(0.0, isMobile ? 0.95 : 0.48, 0)
    const particleSystem = new THREE.Points(geometry, material)
    sculptureGroup.add(particleSystem)
    scene.add(sculptureGroup)

    // 4. Synchronized Obsidian Mirror Reflection (Shares live simPos & aSpeed heat!)
    const reflectionLevel = -1.72
    const mirrorMaterial = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      uniforms: {
        uSize: { value: isMobile ? 16.0 : 24.0 },
        uPixelRatio: { value: pixelRatio },
        uTime: { value: 0 },
        uIsMirror: { value: 1 },
        uHot: { value: hotColor },
        uOpacity: { value: isMobile ? 0.18 : 0.42 },
        uIntensity: { value: 0.92 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    const mirrorGroup = new THREE.Group()
    const mirrorSystem = new THREE.Points(geometry, mirrorMaterial)
    mirrorSystem.scale.y = -1
    mirrorGroup.add(mirrorSystem)
    mirrorGroup.position.set(0.0, reflectionLevel * 2 - sculptureGroup.position.y, 0)
    scene.add(mirrorGroup)

    // 5. DOM-Anchored Choreography Collector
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
          centerY: top + rect.height * 0.50,
        }
      })
    }

    measureSections()
    const remeasureTimeout = window.setTimeout(measureSections, 600)

    // 6. Exact Cerbo Pointer Raycaster + Velocity + 1.2s Active Window
    const ptr = {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      lastMovedSec: -10,
      hasMoved: false,
    }

    const raycaster = new THREE.Raycaster()
    const ndcVec = new THREE.Vector2()
    const zZeroPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
    const invMatrix = new THREE.Matrix4()
    const localHit = new THREE.Vector3(999, 999, 0)
    const prevLocalHit = new THREE.Vector3(999, 999, 0)
    const mouseVel = new THREE.Vector3()
    const rawVel = new THREE.Vector3()
    let mouseForce = 0

    const handlePointerMove = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect()
      ptr.targetX = ((clientX - rect.left) / rect.width) * 2 - 1
      ptr.targetY = -(((clientY - rect.top) / rect.height) * 2 - 1)
      ptr.lastMovedSec = performance.now() * 0.001
      ptr.hasMoved = true
    }

    const onMouseMove = (e: MouseEvent) => handlePointerMove(e.clientX, e.clientY)
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches && e.touches.length > 0) {
        handlePointerMove(e.touches[0].clientX, e.touches[0].clientY)
      }
    }

    window.addEventListener("mousemove", onMouseMove, { passive: true })
    window.addEventListener("touchmove", onTouchMove, { passive: true })
    window.addEventListener("touchstart", onTouchMove, { passive: true })

    // Smooth camera interpolation state
    const camBasePos = new THREE.Vector3(0, isMobileInitial ? 0.65 : 0.18, isMobileInitial ? 11.4 : 8.6)
    const camCurrentLook = new THREE.Vector3(0, isMobileInitial ? 0.65 : 0.05, 0)
    const camOffset = new THREE.Vector3()
    let camCurrentFov = isMobileInitial ? 48 : 44

    const getAnchorX = (pos: PosName, mobile: boolean) => {
      if (mobile) return 0.0
      if (pos === "right") return 1.95
      if (pos === "low") return 0.65
      // Hero, gallery, center all sit symmetrically centered!
      return 0.0
    }

    // 7. Frame Loop
    let animationFrameId = 0
    const clock = new THREE.Clock()
    let introFactor = 0.0

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate)

      const rawDt = clock.getDelta()
      const dt = Math.min(Math.max(rawDt, 0.004), 0.033)
      const time = clock.elapsedTime
      const nowSec = performance.now() * 0.001

      if (introFactor < 1.0) {
        introFactor = Math.min(introFactor + dt * 0.85, 1.0)
      }

      const isMobileScreen = window.innerWidth < 768
      const ptrSmooth = 1 - Math.exp(-dt * 7.5)
      ptr.x += (ptr.targetX - ptr.x) * ptrSmooth
      ptr.y += (ptr.targetY - ptr.y) * ptrSmooth

      // Active section pair from live DOM rects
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
        } else if (scrollMid >= sectionSpecs[sectionSpecs.length - 1].centerY) {
          specA = sectionSpecs[sectionSpecs.length - 1]
          specB = specA
        } else {
          for (let i = 0; i < sectionSpecs.length - 1; i++) {
            const a = sectionSpecs[i]
            const b = sectionSpecs[i + 1]
            if (scrollMid >= a.centerY && scrollMid <= b.centerY) {
              specA = a
              specB = b
              rawT = (scrollMid - a.centerY) / Math.max(b.centerY - a.centerY, 1)
              break
            }
          }
        }
      }

      const stageLerp = smoothstep(0.32, 0.78, rawT)
      const camLerp = smoothstep(0.10, 0.90, rawT)
      const targetBufA = stageBuffers[specA.stage]
      const targetBufB = stageBuffers[specB.stage]

      // 8 Cinematic Camera Presets + Exact Cerbo Camera Mouse Orbit & Subtle Breathing
      const camA = CAMERA_PRESETS[specA.cam]
      const camB = CAMERA_PRESETS[specB.cam]
      const camEase = 1 - Math.exp(-dt * 4.5)

      const desiredBaseX = isMobileScreen ? 0.0 : THREE.MathUtils.lerp(camA.pos[0], camB.pos[0], camLerp)
      const desiredBaseY = isMobileScreen
        ? 0.65 + (THREE.MathUtils.lerp(camA.pos[1], camB.pos[1], camLerp) - 0.18) * 0.3
        : THREE.MathUtils.lerp(camA.pos[1], camB.pos[1], camLerp)
      const desiredBaseZ = THREE.MathUtils.lerp(camA.pos[2], camB.pos[2], camLerp) + (isMobileScreen ? 2.8 : 0.0)

      camBasePos.x += (desiredBaseX - camBasePos.x) * camEase
      camBasePos.y += (desiredBaseY - camBasePos.y) * camEase
      camBasePos.z += (desiredBaseZ - camBasePos.z) * camEase

      const desiredLookX = isMobileScreen ? 0.0 : THREE.MathUtils.lerp(camA.look[0], camB.look[0], camLerp)
      const desiredLookY = isMobileScreen
        ? 0.65 + THREE.MathUtils.lerp(camA.look[1], camB.look[1], camLerp) * 0.22
        : THREE.MathUtils.lerp(camA.look[1], camB.look[1], camLerp)
      const desiredLookZ = THREE.MathUtils.lerp(camA.look[2], camB.look[2], camLerp)

      camCurrentLook.x += (desiredLookX - camCurrentLook.x) * camEase
      camCurrentLook.y += (desiredLookY - camCurrentLook.y) * camEase
      camCurrentLook.z += (desiredLookZ - camCurrentLook.z) * camEase

      const desiredFov = THREE.MathUtils.lerp(camA.fov, camB.fov, camLerp) + (isMobileScreen ? 4 : 0)
      if (Math.abs(desiredFov - camCurrentFov) > 0.02) {
        camCurrentFov += (desiredFov - camCurrentFov) * camEase
        camera.fov = camCurrentFov
        camera.updateProjectionMatrix()
      }

      // Cerbo exact camera orbit parallax: ptr.x * 0.5, ptr.y * 0.25 + gentle sinusoidal breathing
      const orbitScale = isMobileScreen ? 0.2 : 1.0
      camOffset.set(
        ptr.x * 0.5 * orbitScale + Math.sin(time * 0.21) * 0.12,
        ptr.y * 0.25 * orbitScale + Math.sin(time * 0.17 + 1.3) * 0.08,
        0
      )
      camera.position.copy(camBasePos).add(camOffset)
      camera.lookAt(camCurrentLook)
      camera.rotateZ(Math.sin(time * 0.13) * 0.006)
      camera.updateMatrixWorld()

      // Sculpture Group Position & Cerbo Mouse Tilt (±0.25 rad yaw, ∓0.08 rad pitch)
      const anchorX = THREE.MathUtils.lerp(
        getAnchorX(specA.pos, isMobileScreen),
        getAnchorX(specB.pos, isMobileScreen),
        stageLerp
      )
      const mobileElevation = isMobileScreen ? 0.95 : 0.48
      const ringActive = (specA.stage === "ring" && stageLerp < 0.65) || (specB.stage === "ring" && stageLerp > 0.35)
      const gridActive = (specA.stage === "grid" && stageLerp < 0.65) || (specB.stage === "grid" && stageLerp > 0.35)

      const rotEase = 1 - Math.exp(-dt * 3.0)
      sculptureGroup.position.x += (anchorX - sculptureGroup.position.x) * (1 - Math.exp(-dt * 4.2))
      sculptureGroup.position.y = mobileElevation + Math.sin(time * 0.72) * 0.055

      const targetRotY = (ringActive ? time * 0.16 : Math.sin(time * 0.30) * 0.04) + ptr.x * (isMobileScreen ? 0.10 : 0.25)
      const targetRotX = Math.sin(time * 0.22) * 0.03 - ptr.y * (isMobileScreen ? 0.04 : 0.08)
      sculptureGroup.rotation.y += (targetRotY - sculptureGroup.rotation.y) * rotEase
      sculptureGroup.rotation.x += (targetRotX - sculptureGroup.rotation.x) * rotEase
      sculptureGroup.updateMatrixWorld()

      // Exact Cerbo Ray-Plane Intersection in Sculpture Local Space + Pointer Velocity
      const isMouseActive = ptr.hasMoved && !isMobileScreen && nowSec - ptr.lastMovedSec < 1.2
      const forceRate = isMouseActive ? 6.0 : 2.0
      mouseForce += ((isMouseActive ? 1.0 : 0.0) - mouseForce) * (1 - Math.exp(-dt * forceRate))

      if (ptr.hasMoved && !isMobileScreen) {
        ndcVec.set(ptr.targetX, ptr.targetY)
        raycaster.setFromCamera(ndcVec, camera)
        invMatrix.copy(sculptureGroup.matrixWorld).invert()
        raycaster.ray.applyMatrix4(invMatrix)
        const hit = raycaster.ray.intersectPlane(zZeroPlane, localHit)
        if (hit) {
          if (prevLocalHit.x > 500) {
            prevLocalHit.copy(localHit)
          }
          rawVel.subVectors(localHit, prevLocalHit).divideScalar(Math.max(dt, 1 / 120))
          if (rawVel.length() > 8.0) rawVel.setLength(8.0)
          mouseVel.lerp(rawVel, 1 - Math.exp(-dt * 10.0))
          prevLocalHit.copy(localHit)
        }
      }

      // Per-Particle Underdamped Spring-Velocity Physics Integration
      const gearSpinA = time * 0.48
      const gearSpinB = -time * 0.72
      const mX = localHit.x
      const mY = localHit.y
      const mvX = mouseVel.x
      const mvY = mouseVel.y
      const introKScale = 0.32 + 0.68 * introFactor

      for (let i = 0; i < crestCount; i++) {
        const i3 = i * 3

        let ax = targetBufA[i3]
        let ay = targetBufA[i3 + 1]
        let az = targetBufA[i3 + 2]

        let bx = targetBufB[i3]
        let by = targetBufB[i3 + 1]
        let bz = targetBufB[i3 + 2]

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

        const px = simPos[i3]
        const py = simPos[i3 + 1]
        const pz = simPos[i3 + 2]

        let vx = simVel[i3]
        let vy = simVel[i3 + 1]
        let vz = simVel[i3 + 2]

        const k = springK[i] * introKScale
        const damp = springDamp[i]

        // Underdamped spring force toward target + delicate organic breathing curl
        let accX = (tx - px) * k - vx * damp + Math.sin(py * 1.4 + time * 0.7) * 0.22
        let accY = (ty - py) * k - vy * damp + Math.cos(px * 1.4 + time * 0.65) * 0.22
        let accZ = (tz - pz) * k - vz * damp

        // Exact Cerbo Gaussian Repulsion Cavity + Velocity Drag + Micro-Swirl
        if (mouseForce > 0.005 && introFactor > 0.75) {
          const dx = px - mX
          const dy = py - mY
          const dist2 = dx * dx + dy * dy
          if (dist2 < 5.5) {
            const fall = Math.exp(-dist2 / 0.72) * mouseForce
            const invDist = 1.0 / Math.max(Math.sqrt(dist2), 0.025)
            const swirlX = Math.sin(py * 2.1 + time * 2.4 + randZ[i] * 6.0) * 7.5
            const swirlY = Math.cos(px * 2.1 + time * 2.4 + randZ[i] * 6.0) * 7.5

            accX += (dx * invDist * 28.0 + mvX * 12.5 + swirlX) * fall
            accY += (dy * invDist * 28.0 + mvY * 12.5 + swirlY) * fall
            accZ += (randZ[i] - 0.5) * 26.0 * fall
          }
        }

        vx += accX * dt
        vy += accY * dt
        vz += accZ * dt

        simVel[i3] = vx
        simVel[i3 + 1] = vy
        simVel[i3 + 2] = vz

        simPos[i3] = px + vx * dt
        simPos[i3 + 1] = py + vy * dt
        simPos[i3 + 2] = pz + vz * dt

        speeds[i] = Math.sqrt(vx * vx + vy * vy + vz * vz)
      }

      // Ambient Dust Motes drift
      for (let j = 0; j < ambientCount; j++) {
        const i = crestCount + j
        const j3 = j * 3
        const i3 = i * 3
        simPos[i3] = ambientBase[j3] + Math.sin(time * 0.32 + j) * 0.14
        simPos[i3 + 1] = ambientBase[j3 + 1] + Math.cos(time * 0.28 + j) * 0.14
        simPos[i3 + 2] = ambientBase[j3 + 2]
        speeds[i] = 0
      }

      posAttr.needsUpdate = true
      speedAttr.needsUpdate = true

      // Update Shader Uniforms & Mobile Opacity Attenuation
      material.uniforms.uTime.value = time
      mirrorMaterial.uniforms.uTime.value = time

      const inCardSection = specA.stage === "ring" || specA.stage === "grid"
      if (isMobileScreen) {
        const targetOp = inCardSection ? 0.22 : 0.72
        const targetMirrorOp = inCardSection ? 0.05 : 0.16
        material.uniforms.uOpacity.value += (targetOp - material.uniforms.uOpacity.value) * 0.08
        mirrorMaterial.uniforms.uOpacity.value += (targetMirrorOp - mirrorMaterial.uniforms.uOpacity.value) * 0.08
      } else {
        material.uniforms.uOpacity.value = 0.96
        const baseMirrorOp = gridActive ? 0.22 : 0.42
        const footerFade = scrollRatio > 0.95 ? 1.0 - Math.min((scrollRatio - 0.95) / 0.05, 1.0) : 1.0
        mirrorMaterial.uniforms.uOpacity.value = baseMirrorOp * footerFade
      }

      // Synchronize Mirror Group (Exact live reflection of yaw, pitch & cavities!)
      mirrorGroup.position.x = sculptureGroup.position.x
      mirrorGroup.position.y = reflectionLevel * 2 - sculptureGroup.position.y
      mirrorGroup.rotation.y = sculptureGroup.rotation.y
      mirrorGroup.rotation.x = -sculptureGroup.rotation.x

      renderer.render(scene, camera)
    }

    animate()

    const handleResize = () => {
      if (!container) return
      const width = container.clientWidth
      const height = container.clientHeight
      const isMob = width < 768
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
      material.uniforms.uSize.value = isMob ? 20.0 : 28.0
      mirrorMaterial.uniforms.uSize.value = isMob ? 16.0 : 23.0
      measureSections()
    }

    window.addEventListener("resize", handleResize)

    return () => {
      window.clearTimeout(remeasureTimeout)
      window.removeEventListener("mousemove", onMouseMove)
      window.removeEventListener("touchmove", onTouchMove)
      window.removeEventListener("touchstart", onTouchMove)
      window.removeEventListener("resize", handleResize)
      cancelAnimationFrame(animationFrameId)
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
      geometry.dispose()
      material.dispose()
      mirrorMaterial.dispose()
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
        className="absolute inset-0 pointer-events-none bg-cover bg-center transition-opacity duration-1000 opacity-60"
        style={{
          backgroundImage: "url('/mercian-purple-atmosphere.webp')",
          backgroundPosition: "center 30%",
        }}
      />

      {/* Ambient Royal Purple & Champagne Radial Bloom Behind Sculpture */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 65% 55% at 54% 44%, rgba(124, 58, 237, 0.16) 0%, rgba(212, 175, 55, 0.06) 36%, transparent 70%)",
        }}
      />

      {/* Sleek Obsidian Mirror Horizon Floor (Pure Architectural Glass — Zero Fake Scenery) */}
      <div
        className="absolute inset-x-0 bottom-0 h-[28vh] pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(212, 175, 55, 0.06) 0%, rgba(10, 6, 20, 0.44) 14%, rgba(3, 2, 6, 0.82) 100%)",
        }}
      >
        <div className="w-full h-px bg-gradient-to-r from-transparent via-[#d4af37]/30 to-transparent" />
      </div>

      {/* Subtle Vignette Framing */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 92% 86% at 50% 48%, transparent 48%, rgba(3, 2, 6, 0.75) 100%)",
        }}
      />

      {/* Tactile Cinematic Film Grain */}
      <div className="absolute inset-0 pointer-events-none film-grain-overlay opacity-75" />
    </div>
  )
}
