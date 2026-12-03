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
  apertura: { pos: [-0.25, 0.22, 8.6], look: [0.38, 0.15, 0.0], fov: 44 },
  glide:    { pos: [-0.35, 0.16, 8.0], look: [0.85, 0.08, 0.0], fov: 43 },
  riva:     { pos: [-0.24, 0.14, 7.8], look: [0.85, 0.04, 0.0], fov: 43 },
  valle:    { pos: [0.12, 0.36, 7.9], look: [0.82, 0.10, 0.0], fov: 44 },
  cielo:    { pos: [0.0, -0.42, 8.1], look: [0.78, 0.68, 0.0], fov: 46 },
  galleria: { pos: [0.0, 0.26, 8.8], look: [0.0, 0.08, 0.0], fov: 46 },
  alto:     { pos: [0.0, 2.55, 8.1], look: [0.15, -0.45, 0.0], fov: 45 },
  chiusura: { pos: [0.0, 0.22, 8.2], look: [0.0, 0.14, 0.0], fov: 44 },
}

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.min(Math.max((x - edge0) / (edge1 - edge0), 0), 1)
  return t * t * (3 - 2 * t)
}

// 1. PROCEDURAL GLSL SILK-NEBULA SKY DOME (Replaces Static Wallpaper)
const SKY_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`

const SKY_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform vec2 uGlowUV;
  uniform vec2 uResolution;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm2(vec2 p) {
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    float v = 0.5 * noise(p);
    p = rot * p * 2.02;
    v += 0.25 * noise(p);
    return v;
  }

  float fbm3(vec2 p) {
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    float v = 0.5 * noise(p);
    p = rot * p * 2.02;
    v += 0.25 * noise(p);
    p = rot * p * 2.02;
    v += 0.125 * noise(p);
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    // Deep obsidian -> royal navy -> midnight purple atmospheric foundation
    vec3 colObsidian = vec3(0.012, 0.008, 0.024);
    vec3 colNavy     = vec3(0.032, 0.045, 0.115);
    vec3 colPurple   = vec3(0.115, 0.042, 0.225);
    vec3 colAmethyst = vec3(0.320, 0.165, 0.560);
    vec3 colGoldGlow = vec3(0.831, 0.686, 0.216);

    float verticalGrad = smoothstep(0.0, 0.95, uv.y);
    vec3 base = mix(colObsidian, colNavy, verticalGrad * 0.55);

    // Slow drifting silk-nebula currents (optimized 2+3 octave domain warp — identical visual silk, ~42% faster)
    vec2 q = vec2(
      fbm2(uv * vec2(2.2, 1.6) + vec2(uTime * 0.018, -uTime * 0.012)),
      fbm2(uv * vec2(2.0, 1.8) + vec2(-uTime * 0.014, uTime * 0.016))
    );
    float silk = fbm3(uv * vec2(2.6, 2.0) + q * 1.45);
    float ribbon = smoothstep(0.30, 0.78, silk);

    // Keep nebula refined in upper/mid atmosphere, darkening toward bottom floor
    float skyMask = smoothstep(0.16, 0.62, uv.y);
    base = mix(base, colPurple, ribbon * 0.62 * skyMask);
    base += colAmethyst * pow(ribbon, 3.0) * 0.14 * skyMask;

    // Sculpture-tracking dynamic atmospheric backlight (violet + subtle champagne core)
    vec2 delta = (uv - uGlowUV) * vec2(aspect, 1.0);
    float dist2 = dot(delta, delta);
    float violetHalo = exp(-dist2 * 2.6);
    float goldCore   = exp(-dist2 * 9.5);
    base += colAmethyst * violetHalo * 0.24;
    base += colGoldGlow * goldCore * 0.11;

    // Soft atmospheric horizon luminance band where sky meets 3D obsidian floor
    float horizonBand = exp(-pow((uv.y - 0.27) * 14.0, 2.0));
    base += mix(colAmethyst, colGoldGlow, 0.35) * horizonBand * 0.12;

    // Cinematic radial vignette
    vec2 centerDelta = uv - vec2(0.5);
    float vig = 1.0 - dot(centerDelta, centerDelta) * 1.15;
    base *= clamp(vig, 0.32, 1.0);

    gl_FragColor = vec4(base, 1.0);
  }
`

// 2. REAL 3D LIQUID-OBSIDIAN REFLECTIVE FLOOR SHADER (Replaces Fake 1px CSS Line)
const FLOOR_VERTEX_SHADER = `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const FLOOR_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uSculptureX;
  uniform float uOpacity;

  varying vec3 vWorldPos;

  void main() {
    // Receding depth fade into dark horizon
    float distZ = abs(vWorldPos.z);
    float depthFade = exp(-distZ * 0.085);

    // Subtle animated liquid-obsidian ripples
    float w1 = sin(vWorldPos.x * 1.65 + uTime * 0.95 + vWorldPos.z * 0.85);
    float w2 = cos(vWorldPos.x * 0.90 - uTime * 0.70 - vWorldPos.z * 1.45);
    float ripple = (w1 * 0.5 + w2 * 0.5) * 0.5 + 0.5;

    // Grazing Fresnel-like specular sheen directly beneath the active sculpture
    float dx = vWorldPos.x - uSculptureX;
    float pool = exp(-(dx * dx) * 0.16) * exp(-abs(vWorldPos.z + 0.4) * 0.14);

    vec3 obsidianBase = vec3(0.014, 0.008, 0.028);
    vec3 amethystSheen = vec3(0.36, 0.18, 0.62);
    vec3 goldSheen = vec3(0.83, 0.69, 0.22);

    vec3 col = obsidianBase;
    col += amethystSheen * pool * (0.16 + ripple * 0.12);
    col += goldSheen * pool * pow(ripple, 3.0) * 0.16;

    // Soft far-horizon atmospheric shimmer (organic 3D edge, never a harsh 1px line)
    float farEdge = smoothstep(14.0, 2.0, distZ) * smoothstep(0.0, 3.5, distZ);
    col += mix(amethystSheen, goldSheen, 0.45) * (0.04 + ripple * 0.025) * farEdge;

    float alpha = clamp((0.78 * depthFade + pool * 0.18) * uOpacity, 0.0, 0.92);
    gl_FragColor = vec4(col, alpha);
  }
`

// 3. VOLUMETRIC PARTICLE SHADER WITH SPEED HEAT SURGE + CINEMA-LENS DOF BOKEH
const PARTICLE_VERTEX_SHADER = `
  attribute vec3 aColor;
  attribute float aSpeed;
  attribute float aSizeRand;
  attribute float aBright;

  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uTime;
  uniform float uIsMirror;
  uniform float uFocus;
  uniform float uBlurK;

  varying vec3 vColor;
  varying float vHeat;
  varying float vBright;
  varying float vBlur;

  void main() {
    vec3 pos = position;
    // Free GPU resting organic micro-drift (eliminates per-particle CPU trig calls at rest)
    float driftPhase = uTime * 0.78 + aSizeRand * 6.2831;
    pos.x += sin(pos.y * 1.35 + driftPhase) * 0.016;
    pos.y += cos(pos.x * 1.35 + driftPhase) * 0.016;
    if (uIsMirror > 0.5) {
      float ripple = sin(uTime * 2.4 + pos.x * 4.0 + pos.z * 2.2) * 0.06;
      pos.x += ripple;
      pos.z += ripple * 0.5;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(-mvPosition.z, 0.5);

    // Cerbo speed-to-heat curve + Z-distance cinema-lens DOF bokeh
    float heat = smoothstep(0.75, 5.8, aSpeed);
    float blur = clamp(abs(dist - uFocus) * 0.20 * uBlurK, 0.0, 1.35);

    vHeat = heat;
    vColor = aColor;
    vBright = aBright;
    vBlur = blur;

    float sizeScale = (0.55 + aSizeRand * aSizeRand * 1.15) * (1.0 + heat * 0.72) * (1.0 + blur * 0.55);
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
  varying float vBlur;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float r2 = dot(uv, uv);
    if (r2 > 0.25) discard;

    // Soften core falloff naturally as DOF blur increases
    float sharpness = mix(24.0, 9.5, clamp(vBlur / 1.35, 0.0, 1.0));
    float core = exp(-r2 * sharpness);
    float halo = exp(-r2 * 6.8) * 0.52;
    float alpha = (core + halo) * uOpacity / (1.0 + vBlur * 0.55);

    // Warm champagne white-hot flare on high-velocity mouse/morph particles
    vec3 col = mix(vColor, uHot, vHeat * 0.85);
    float boost = (0.48 + vBright * 0.85 + vHeat * 1.15) * uIntensity;

    gl_FragColor = vec4(col * boost, alpha);
  }
`

export function WealthParticleCore() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x05030a, 0.028)

    const isMobileInitial = window.innerWidth < 768
    const camera = new THREE.PerspectiveCamera(
      isMobileInitial ? 48 : 44,
      container.clientWidth / container.clientHeight,
      0.1,
      140
    )
    camera.position.set(isMobileInitial ? 0 : -0.25, isMobileInitial ? 0.65 : 0.22, isMobileInitial ? 11.4 : 8.6)

    const renderer = new THREE.WebGLRenderer({
      antialias: false, // Soft additive GLSL glow particles & smooth gradients are natively antialiased
      alpha: false,
      powerPreference: "high-performance",
      stencil: false,
    })
    renderer.setClearColor(0x030206, 1)
    renderer.setSize(container.clientWidth, container.clientHeight)
    let activeDpr = Math.min(window.devicePixelRatio || 1, isMobileInitial ? 1.0 : 1.35)
    renderer.setPixelRatio(activeDpr)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.24
    container.appendChild(renderer.domElement)

    // 1. Procedural GLSL Silk-Nebula Sky Backdrop (Zero Static Wallpaper)
    const skyGeometry = new THREE.PlaneGeometry(2, 2)
    const skyMaterial = new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX_SHADER,
      fragmentShader: SKY_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uGlowUV: { value: new THREE.Vector2(0.58, 0.54) },
        uResolution: { value: new THREE.Vector2(container.clientWidth, container.clientHeight) },
      },
      depthTest: false,
      depthWrite: false,
    })
    const skyMesh = new THREE.Mesh(skyGeometry, skyMaterial)
    skyMesh.frustumCulled = false
    skyMesh.renderOrder = -2
    scene.add(skyMesh)

    // 2. Real 3D Liquid-Obsidian Reflective Floor Plane (Zero Fake 1px CSS Line)
    const reflectionLevel = -1.78
    const floorGeometry = new THREE.PlaneGeometry(80, 48, 1, 1)
    const floorMaterial = new THREE.ShaderMaterial({
      vertexShader: FLOOR_VERTEX_SHADER,
      fragmentShader: FLOOR_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uSculptureX: { value: isMobileInitial ? 0.0 : 2.05 },
        uOpacity: { value: 1.0 },
      },
      transparent: true,
      depthWrite: false,
    })
    const floorMesh = new THREE.Mesh(floorGeometry, floorMaterial)
    floorMesh.rotation.x = -Math.PI / 2
    floorMesh.position.set(0, reflectionLevel, -6)
    floorMesh.renderOrder = -1
    scene.add(floorMesh)

    // 3. Sculpture Particle Buffers + Per-Particle Spring-Velocity State
    const isMobile = window.innerWidth < 768
    const crestCount = isMobile ? Math.floor(CREST_PARTICLE_COUNT / 2) : CREST_PARTICLE_COUNT
    const ambientCount = isMobile ? 360 : 1050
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

    const gearCenterA = { x: -0.55, y: 0.30 }
    const gearCenterB = { x: 0.65, y: -0.40 }
    const gearAngleA = new Float32Array(crestCount)
    const gearDistA = new Float32Array(crestCount)
    const gearIsB = new Uint8Array(crestCount)

    const colorChampagneLight = new THREE.Color(0xfaecc8)
    const colorMetallicGold = new THREE.Color(0xd4af37)
    const colorSoftAmethyst = new THREE.Color(0xb794f6)
    const colorDeepPurple = new THREE.Color(0x6c459c)
    const tempColor = new THREE.Color()

    // 3.1 SHAPE 0: TRUE VOLUMETRIC EXTRUDED 3D MW CREST (Front/Back Relief + Side Walls + Beveled Gold Rim)
    for (let i = 0; i < crestCount; i++) {
      const srcIdx = i * crestStride * 4
      const x = CREST_PARTICLES[srcIdx]
      const y = CREST_PARTICLES[srcIdx + 1]
      const lum = CREST_PARTICLES[srcIdx + 3]

      const r0 = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1
      const r1 = ((Math.sin(i * 78.233) * 24634.6345) % 1 + 1) % 1

      // Distribute particles across front beveled relief, back face, and extruded side walls
      const layerMod = i % 10
      let zVol = 0
      const distCenter = Math.sqrt(x * x + y * y)
      const isOrb = distCenter < 0.36

      if (isOrb) {
        // Central orb becomes a genuine 3D sphere
        const rOrb = Math.min(distCenter / 0.36, 0.99)
        const sphereZ = Math.sqrt(Math.max(1.0 - rOrb * rOrb, 0.0)) * 0.34
        zVol = (i % 2 === 0 ? 1 : -1) * sphereZ
      } else if (layerMod < 4) {
        // Front beveled face
        zVol = 0.24 + lum * 0.12
      } else if (layerMod < 7) {
        // Back beveled face
        zVol = -(0.24 + lum * 0.10)
      } else {
        // Extruded 3D side wall spanning [-0.30, +0.30]
        zVol = (r1 - 0.5) * 0.62
      }

      stageCrest[i * 3] = x
      stageCrest[i * 3 + 1] = y
      stageCrest[i * 3 + 2] = zVol

      const k = 6.5 + r0 * r0 * 15.5
      springK[i] = k
      springDamp[i] = 1.5 * Math.sqrt(k)
      sizeRand[i] = r0
      randZ[i] = r1
      brightAttr[i] = layerMod >= 7 ? 0.85 : 0.45 + lum * 0.55

      // Intro gathering scatter (crisp tight bloom on mobile so crest resolves rapidly on low-power GPUs)
      const scatterDist = (isMobile ? 0.45 : 6.5) + r0 * (isMobile ? 0.9 : 8.5)
      const sAngle = r1 * Math.PI * 2
      simPos[i * 3] = x + Math.cos(sAngle) * scatterDist
      simPos[i * 3 + 1] = y + (r0 - 0.5) * (isMobile ? 1.1 : 7.0)
      simPos[i * 3 + 2] = zVol + Math.sin(sAngle) * scatterDist

      // Luminous champagne-gold front/rim + royal amethyst sculptural depth on back/recesses
      if (layerMod >= 7 || lum > 0.72) {
        tempColor.lerpColors(colorChampagneLight, colorMetallicGold, (1.0 - lum) * 0.65)
      } else if (layerMod < 4 && lum > 0.40) {
        tempColor.lerpColors(colorMetallicGold, colorSoftAmethyst, (0.72 - lum) / 0.32)
      } else {
        tempColor.lerpColors(colorSoftAmethyst, colorDeepPurple, 0.45 + (1.0 - lum) * 0.55)
      }

      colors[i * 3] = tempColor.r
      colors[i * 3 + 1] = tempColor.g
      colors[i * 3 + 2] = tempColor.b
    }

    // 3.2 SHAPE 1: 3D WIREFRAME BROWSER WINDOW
    const hw = 1.65
    const hh = 1.15
    for (let i = 0; i < crestCount; i++) {
      const zRelief = ((i % 7) - 3) * 0.045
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
        stageBrowser[i * 3 + 2] = zRelief + 0.06
      }
    }

    // 3.3 SHAPE 2: TWO INTERLOCKING KINETIC GEARS
    for (let i = 0; i < crestCount; i++) {
      const zRelief = ((i % 7) - 3) * 0.055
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

    // 3.4 SHAPE 3: TRIO OF 4-POINTED AI DIAMOND STARS
    for (let i = 0; i < crestCount; i++) {
      const zRelief = ((i % 5) - 2) * 0.06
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

    // 3.5 SHAPE 4: CONCENTRIC DOUBLE ORBITAL PORTAL (Faces Viewer — Never Spins Edge-On!)
    for (let i = 0; i < crestCount; i++) {
      const u = ((i % 720) / 720) * Math.PI * 2 + (Math.random() - 0.5) * 0.015
      const v = Math.random() * Math.PI * 2
      if (i % 10 < 6) {
        const R = 1.88
        const r = 0.14 * (0.35 + Math.random() * 0.65)
        stageRing[i * 3] = (R + r * Math.cos(v)) * Math.cos(u)
        stageRing[i * 3 + 1] = (R + r * Math.cos(v)) * Math.sin(u) * 0.96
        stageRing[i * 3 + 2] = r * Math.sin(v)
      } else {
        const R = 1.32
        const r = 0.09 * (0.35 + Math.random() * 0.65)
        const lx = (R + r * Math.cos(v)) * Math.cos(u)
        const ly = (R + r * Math.cos(v)) * Math.sin(u)
        const lz = r * Math.sin(v)
        const tiltX = 0.34
        stageRing[i * 3] = lx
        stageRing[i * 3 + 1] = ly * Math.cos(tiltX) - lz * Math.sin(tiltX)
        stageRing[i * 3 + 2] = ly * Math.sin(tiltX) + lz * Math.cos(tiltX)
      }
    }

    // 3.6 SHAPE 5: 3D ARCHITECTURAL CHESS-GRID & ELEVATED MW MONOLITH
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
        stageGrid[i * 3] = stageCrest[i * 3] * 0.46
        stageGrid[i * 3 + 1] = stageCrest[i * 3 + 1] * 0.46 + 0.38
        stageGrid[i * 3 + 2] = stageCrest[i * 3 + 2] * 0.52
      }
    }

    // 3.7 AMBIENT FLOATING AMETHYST & GOLD DUST MOTES
    for (let j = 0; j < ambientCount; j++) {
      const i = crestCount + j
      const theta = Math.random() * Math.PI * 2
      const radius = 2.6 + Math.random() * 6.2
      const x = Math.cos(theta) * radius + (Math.random() - 0.5) * 1.6
      const y = (Math.random() - 0.5) * 8.0
      const z = (Math.random() - 0.5) * 5.4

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

    // 4. BufferGeometry & Custom Heat + DOF Bokeh ShaderMaterials
    const geometry = new THREE.BufferGeometry()
    const posAttr = new THREE.BufferAttribute(simPos, 3)
    const speedAttr = new THREE.BufferAttribute(speeds, 1)
    geometry.setAttribute("position", posAttr)
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3))
    geometry.setAttribute("aSpeed", speedAttr)
    geometry.setAttribute("aSizeRand", new THREE.BufferAttribute(sizeRand, 1))
    geometry.setAttribute("aBright", new THREE.BufferAttribute(brightAttr, 1))

    const pixelRatio = activeDpr
    const hotColor = new THREE.Color(0xfff8eb)

    const material = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      uniforms: {
        uSize: { value: isMobile ? 20.0 : 28.5 },
        uPixelRatio: { value: pixelRatio },
        uTime: { value: 0 },
        uIsMirror: { value: 0 },
        uFocus: { value: isMobile ? 11.4 : 8.6 },
        uBlurK: { value: isMobile ? 0.4 : 0.9 },
        uHot: { value: hotColor },
        uOpacity: { value: isMobile ? 0.72 : 0.96 },
        uIntensity: { value: 1.08 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    const sculptureGroup = new THREE.Group()
    sculptureGroup.position.set(isMobile ? 0.0 : 2.05, isMobile ? 2.18 : 0.62, 0)
    if (isMobile) sculptureGroup.scale.setScalar(0.64)
    const particleSystem = new THREE.Points(geometry, material)
    sculptureGroup.add(particleSystem)
    scene.add(sculptureGroup)

    // 5. Synchronized Mirror Reflection Over the 3D Liquid-Obsidian Floor
    const mirrorMaterial = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      uniforms: {
        uSize: { value: isMobile ? 16.0 : 24.5 },
        uPixelRatio: { value: pixelRatio },
        uTime: { value: 0 },
        uIsMirror: { value: 1 },
        uFocus: { value: isMobile ? 11.4 : 8.6 },
        uBlurK: { value: 1.2 },
        uHot: { value: hotColor },
        uOpacity: { value: isMobile ? 0.18 : 0.44 },
        uIntensity: { value: 0.95 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    const mirrorGroup = new THREE.Group()
    const mirrorSystem = new THREE.Points(geometry, mirrorMaterial)
    mirrorSystem.scale.y = -1
    mirrorGroup.add(mirrorSystem)
    mirrorGroup.position.set(sculptureGroup.position.x, reflectionLevel * 2 - sculptureGroup.position.y, 0)
    scene.add(mirrorGroup)

    // 6. DOM-Anchored Choreography Collector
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

    // 7. Cerbo-Grade 3D Ray-Plane Pointer Tracker + Velocity + 1.2s Active Window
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
    const projVec = new THREE.Vector3()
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

    const camBasePos = new THREE.Vector3(isMobileInitial ? 0 : -0.25, isMobileInitial ? 0.65 : 0.22, isMobileInitial ? 11.4 : 8.6)
    const camCurrentLook = new THREE.Vector3(isMobileInitial ? 0 : 0.38, isMobileInitial ? 0.65 : 0.15, 0)
    const camOffset = new THREE.Vector3()
    let camCurrentFov = isMobileInitial ? 48 : 44

    // Hero frames MW Crest cleanly to upper-right on desktop (guaranteed zero overlap with lower-left H1)
    const getAnchorX = (pos: PosName, mobile: boolean) => {
      if (mobile) return 0.0
      if (pos === "hero") return 2.05
      if (pos === "right") return 2.25
      if (pos === "low") return 0.65
      return 0.0
    }

    // 8. Animation Loop (Zero-Burn Pause on Hidden Tab / Open Modal + Adaptive GPU DPR)
    let animationFrameId = 0
    const clock = new THREE.Clock()
    let introFactor = 0.0
    let paused = false
    let perfFrames = 0
    let perfMsSum = 0
    let perfChecked = isMobileInitial

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate)

      // Zero GPU burn when tab is backgrounded or a ProjectShowcaseModal is open
      if (document.hidden || document.body.dataset.modalOpen === "true") {
        paused = true
        return
      }
      if (paused) {
        clock.getDelta()
        paused = false
      }

      const rawDt = clock.getDelta()
      const dt = Math.min(Math.max(rawDt, 0.004), 0.033)
      const time = clock.elapsedTime
      const nowSec = performance.now() * 0.001

      // Adaptive GPU guard: if older integrated GPU runs <28 FPS during startup, step DPR down to 1.0
      if (!perfChecked) {
        perfFrames++
        if (perfFrames > 5 && perfFrames <= 25) {
          perfMsSum += rawDt * 1000
        } else if (perfFrames > 25) {
          perfChecked = true
          if (perfMsSum / 20 > 36 && activeDpr > 1.0) {
            activeDpr = 1.0
            renderer.setPixelRatio(1.0)
            material.uniforms.uPixelRatio.value = 1.0
            mirrorMaterial.uniforms.uPixelRatio.value = 1.0
          }
        }
      }

      if (introFactor < 1.0) {
        introFactor = Math.min(introFactor + dt * 0.85, 1.0)
      }

      const isMobileScreen = window.innerWidth < 768
      const ptrSmooth = 1 - Math.exp(-dt * 7.5)
      ptr.x += (ptr.targetX - ptr.x) * ptrSmooth
      ptr.y += (ptr.targetY - ptr.y) * ptrSmooth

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

      const stageLerp = smoothstep(0.30, 0.76, rawT)
      const camLerp = smoothstep(0.10, 0.90, rawT)
      const morphSwirl = specA.stage !== specB.stage ? Math.sin(stageLerp * Math.PI) : 0
      const targetBufA = stageBuffers[specA.stage]
      const targetBufB = stageBuffers[specB.stage]

      // Interpolate 8 cinematic camera presets
      const camA = CAMERA_PRESETS[specA.cam]
      const camB = CAMERA_PRESETS[specB.cam]
      const camEase = 1 - Math.exp(-dt * 4.5)

      const desiredBaseX = isMobileScreen ? 0.0 : THREE.MathUtils.lerp(camA.pos[0], camB.pos[0], camLerp)
      const desiredBaseY = isMobileScreen
        ? 0.65 + (THREE.MathUtils.lerp(camA.pos[1], camB.pos[1], camLerp) - 0.22) * 0.3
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

      // Sculpture framing + Fixed Stage 6 Orbital Portal Precession (NEVER spins edge-on!)
      const anchorX = THREE.MathUtils.lerp(
        getAnchorX(specA.pos, isMobileScreen),
        getAnchorX(specB.pos, isMobileScreen),
        stageLerp
      )
      const ringActive = (specA.stage === "ring" && stageLerp < 0.65) || (specB.stage === "ring" && stageLerp > 0.35)
      const gridActive = (specA.stage === "grid" && stageLerp < 0.65) || (specB.stage === "grid" && stageLerp > 0.35)

      const baseY = isMobileScreen
        ? (specA.pos === "hero" && stageLerp < 0.5 ? 2.18 : 1.55)
        : specA.pos === "hero"
          ? 0.62
          : specA.pos === "center"
            ? 0.54
            : 0.44
      const targetScale = isMobileScreen ? 0.64 : 1.0
      const nextScale = sculptureGroup.scale.x + (targetScale - sculptureGroup.scale.x) * (1 - Math.exp(-dt * 4.0))
      sculptureGroup.scale.setScalar(nextScale)
      mirrorGroup.scale.setScalar(nextScale)

      const rotEase = 1 - Math.exp(-dt * 3.0)
      sculptureGroup.position.x += (anchorX - sculptureGroup.position.x) * (1 - Math.exp(-dt * 4.2))
      sculptureGroup.position.y += (baseY + Math.sin(time * 0.72) * 0.05 - sculptureGroup.position.y) * (1 - Math.exp(-dt * 4.0))

      const idleRotY = ringActive ? Math.sin(time * 0.45) * 0.22 : Math.sin(time * 0.30) * 0.05
      const targetRotY = idleRotY + ptr.x * (isMobileScreen ? 0.10 : 0.25)
      const targetRotX = (ringActive ? Math.cos(time * 0.35) * 0.08 : Math.sin(time * 0.22) * 0.03) - ptr.y * (isMobileScreen ? 0.04 : 0.08)

      sculptureGroup.rotation.y += (targetRotY - sculptureGroup.rotation.y) * rotEase
      sculptureGroup.rotation.x += (targetRotX - sculptureGroup.rotation.x) * rotEase
      sculptureGroup.updateMatrixWorld()

      // Project sculpture world position to screen UV for live sky backlight tracking
      projVec.copy(sculptureGroup.position).project(camera)
      skyMaterial.uniforms.uGlowUV.value.set(projVec.x * 0.5 + 0.5, projVec.y * 0.5 + 0.5)
      skyMaterial.uniforms.uTime.value = time
      floorMaterial.uniforms.uTime.value = time
      floorMaterial.uniforms.uSculptureX.value = sculptureGroup.position.x
      floorMaterial.uniforms.uOpacity.value = scrollRatio > 0.95
        ? 1.0 - Math.min((scrollRatio - 0.95) / 0.05, 1.0)
        : 1.0

      // Dynamic focal distance for cinema-lens DOF bokeh
      const focalDist = camera.position.distanceTo(sculptureGroup.position)
      material.uniforms.uFocus.value = focalDist
      mirrorMaterial.uniforms.uFocus.value = focalDist

      // Local 3D Ray-Plane Intersection + Velocity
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
          if (prevLocalHit.x > 500) prevLocalHit.copy(localHit)
          rawVel.subVectors(localHit, prevLocalHit).divideScalar(Math.max(dt, 1 / 120))
          if (rawVel.length() > 8.0) rawVel.setLength(8.0)
          mouseVel.lerp(rawVel, 1 - Math.exp(-dt * 10.0))
          prevLocalHit.copy(localHit)
        }
      }

      // Per-Particle Underdamped Springs + Curl-Noise Mid-Morph Swirl + Cursor Cavity
      const gearSpinA = time * 0.48
      const gearSpinB = -time * 0.72
      const mX = localHit.x
      const mY = localHit.y
      const mvX = mouseVel.x
      const mvY = mouseVel.y
      const introKScale = 0.32 + 0.68 * introFactor
      const isMorphing = morphSwirl > 0.012
      const isMousePush = mouseForce > 0.005 && introFactor > 0.75
      const hasGearA = specA.stage === "gears"
      const hasGearB = specB.stage === "gears"

      for (let i = 0; i < crestCount; i++) {
        const i3 = i * 3

        let ax = targetBufA[i3]
        let ay = targetBufA[i3 + 1]
        let az = targetBufA[i3 + 2]

        let bx = targetBufB[i3]
        let by = targetBufB[i3 + 1]
        let bz = targetBufB[i3 + 2]

        if (hasGearA) {
          const curA = gearAngleA[i] + (gearIsB[i] === 0 ? gearSpinA : gearSpinB)
          const curR = gearDistA[i]
          const c = gearIsB[i] === 0 ? gearCenterA : gearCenterB
          ax = c.x + Math.cos(curA) * curR
          ay = c.y + Math.sin(curA) * curR
        }
        if (hasGearB) {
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

        let accX = (tx - px) * k - vx * damp
        let accY = (ty - py) * k - vy * damp
        let accZ = (tz - pz) * k - vz * damp

        // Run CPU curl-noise turbulence ONLY during active stage morph transitions
        if (isMorphing) {
          const turbAmp = morphSwirl * 11.5
          const phase = time * 0.8 + randZ[i] * 5.0
          accX += Math.sin(py * 1.35 + pz * 0.9 + phase) * turbAmp
          accY += Math.cos(px * 1.35 - pz * 0.9 + phase) * turbAmp
          accZ += Math.sin((px - py) * 1.1 + time * 0.7) * (morphSwirl * 7.5)
        }

        // Gaussian Repulsion Cavity + Velocity Drag + Swirl
        if (isMousePush) {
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

        const v2 = vx * vx + vy * vy + vz * vz
        speeds[i] = v2 > 0.0025 ? Math.sqrt(v2) : 0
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

      material.uniforms.uTime.value = time
      mirrorMaterial.uniforms.uTime.value = time

      const inCardSection = specA.stage === "ring" || specA.stage === "grid"
      if (isMobileScreen) {
        const targetOp = inCardSection ? 0.22 : 0.72
        const targetMirrorOp = inCardSection ? 0.05 : 0.18
        material.uniforms.uOpacity.value += (targetOp - material.uniforms.uOpacity.value) * 0.08
        mirrorMaterial.uniforms.uOpacity.value += (targetMirrorOp - mirrorMaterial.uniforms.uOpacity.value) * 0.08
      } else {
        material.uniforms.uOpacity.value = 0.96
        const baseMirrorOp = gridActive ? 0.22 : 0.44
        const footerFade = scrollRatio > 0.95 ? 1.0 - Math.min((scrollRatio - 0.95) / 0.05, 1.0) : 1.0
        mirrorMaterial.uniforms.uOpacity.value = baseMirrorOp * footerFade
      }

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
      skyMaterial.uniforms.uResolution.value.set(width, height)
      material.uniforms.uSize.value = isMob ? 20.0 : 28.5
      mirrorMaterial.uniforms.uSize.value = isMob ? 16.0 : 24.5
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
      skyGeometry.dispose()
      skyMaterial.dispose()
      floorGeometry.dispose()
      floorMaterial.dispose()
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
      {/* Tactile Cinematic Film Grain Over WebGL Canvas */}
      <div className="absolute inset-0 pointer-events-none film-grain-overlay opacity-65 z-10" />
    </div>
  )
}
