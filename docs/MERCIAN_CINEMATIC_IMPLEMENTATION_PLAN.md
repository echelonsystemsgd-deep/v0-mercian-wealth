# MERCIAN WEALTH — CINEMATIC WEBGL & 3D WORLD IMPLEMENTATION PLAN (v2.1)

**Document Version:** 2.1.0 (Master Source of Truth — 3D Stage Shipped in `1910869`)  
**Target Domain:** `mercianwealth.com`  
**Official Brand Mark:** `public/NewLogo.png` (Official MW Crest — zero legacy logos)  
**Strict Brand Palette:** Obsidian Black (`#030206`), Midnight Purple (`#0a0614`), Royal Navy (`#0a1020`), Rich Violet (`#7c3aed`), Soft Amethyst (`#b794f6`), Champagne Gold (`#d4af37`), Warm Ivory Flash (`#fff8eb`).  
**Hard Constraints:** Zero Cerbo terracotta/orange, zero Accountancy OS emerald green, zero fake grass/mountains, zero static `.webp` sky wallpaper, zero cheap 1px CSS horizon lines, zero rigid SaaS price cards (discovery-led phased scope bands on `/services#scopes` only).

---

## 1. Honest Audit of Prior Attempt (Why v1 Looked "Vibecoded")

1. **Flat Wallpaper + 1px CSS Horizon Line:** Placing particles over a static `.webp` image and a 1px CSS `<div>` line looked synthetic compared to a real 3D WebGL environment.
2. **Paper-Thin 2D MW Crest:** Sampling only a flat 2D PNG with tiny `±0.03` Z-jitter made the emblem look like a speckled sticker whenever the mouse orbited.
3. **Hero Text Colliding With the Sculpture:** Long display lines cut across the left wing of the MW Crest at `1440×900`.
4. **Stage 6 Ring Spinning Edge-On:** Unconstrained `rotation.y = time * 0.16` turned the Double Orbital Ring sideways into a blurry vertical column behind the Work cards.
5. **Linear Morphing Without Turbulence:** Straight-line `A → B` interpolation felt mechanical instead of fluid and organic.
6. **Global Legacy Widget Clutter (`app/layout.tsx`):** Floating `StickyCTAButton`, `ScrollToTop`, `Watermark`, `TabRetention`, and green `WhatsAppButton` clashed directly with the HUD and dark luxury aesthetic.

---

## 2. The Approved v2.0 3D World Architecture (`components/three/wealth-particle-core.tsx`)

Instead of copying Cerbo's outdoor grass/mountains, Mercian Wealth inhabits its own original **Midnight Obsidian & Royal Amethyst Architectural World** rendered 100% inside Three.js:

### 2.1 Procedural GLSL Silk-Nebula Atmospheric Dome
- Replaces the static `/mercian-purple-atmosphere.webp` wallpaper.
- Fullscreen procedural fBm silk-wave shader drifting gently across **Obsidian Black (`#030206`)**, **Royal Navy (`#0a1020`)**, and **Midnight Purple (`#140b24`)**.
- Dynamic radial glow uniform (`uGlowPos`) tracks the active 3D sculpture's screen-space coordinates as it moves from center to right, casting soft royal-violet and champagne atmospheric light behind every stage.

### 2.2 Real 3D Liquid-Obsidian Reflective Floor
- Replaces the cheap 1px CSS line.
- Dedicated 3D Three.js shader floor plane receding into exponential depth fog (`FogExp2`), with soft Fresnel sheen, subtle specular horizon radiance, and gentle sinusoidal liquid ripples.
- Synchronized inverted particle reflection (`mirrorGroup`) sharing the live `position` and `aSpeed` GPU attributes so **every yaw rotation, morph swirl, and mouse-parted cavity mirrors cleanly and crisply in the liquid-obsidian floor**.

### 2.3 True Volumetric Extruded 3D MW Crest
- Upgrade `CREST_PARTICLES` into a genuine **volumetric 3D sculpture**:
  - **Front & Back Relief Faces:** Extruded along `Z ∈ [-0.32, +0.32]` with subtle bevel falloff.
  - **Extruded Side Walls & Chamfered Rim Edges:** Concentrated champagne-gold rim particles along the perimeter edges and waist notches so orbiting the mouse (`±15°`) reveals unmistakable 3D sculptural thickness and metallic rim light.
  - **Central Core Orb:** True 3D spherical particle cluster at `(0, 0, 0)`.

### 2.4 Exact Cerbo-Grade Mouse Physics & Cinema-Lens Particle Shader
- **True 3D Ray-Plane Intersection:** `THREE.Raycaster` transformed into sculpture local space (`invMatrix`) intersecting the `Z=0` plane to obtain exact `localHit` and smoothed pointer velocity (`mouseVel`, clamped to `8`, active window `1.2s`).
- **Underdamped Per-Particle Springs (`zeta = 0.75`):** Stiffness `k ∈ [6.5, 22.0]`, damping `1.5 * sqrt(k)` for silky elastic snap-back without stiffness or snapping.
- **Gaussian Repulsion Cavity + Velocity Drag + Micro-Swirl:** `fall = exp(-dist2 / 0.72) * mouseForce`, creating a tactile glowing cavity that follows pointer momentum and recovers cleanly within ~900ms.
- **Curl-Noise Mid-Morph Swirl:** Between stages, apply smooth swirl turbulence proportional to `sin(stageLerp * PI)` so particles dissolve organically and lock crisply into the next target shape.
- **Custom GLSL Heat + Depth-of-Field Bokeh Shader:**
  - `heat = smoothstep(0.75, 5.8, aSpeed)` → displaced particles enlarge up to `1.72×` and flare `85%` toward warm ivory-champagne (`#fff8eb`) with `+1.15` luminance boost.
  - **Depth-of-Field (`uFocus`, `uBlurK`):** Foreground/in-focus edges remain razor-sharp while deeper Z particles soften naturally like a cinema lens.
- **Camera & Sculpture Orbit Parallax:** Weighted pointer camera offset (`±0.5` X, `±0.25` Y + slow breathing sine), sculpture tilt (`±0.25 rad` yaw, `∓0.08 rad` pitch), and 8 smooth DOM-anchored camera presets (`apertura` → `glide` → `riva` → `valle` → `cielo` → `galleria` → `alto` → `chiusura`).

---

## 3. Eight-Stage DOM-Anchored Choreography Matrix

| Sec | Stage (`data-stage`) | Position (`data-pos`) | Camera (`data-cam`) | 3D Sculpture & Framing Rule |
|---|---|---|---|---|
| **01** | `crest` | `hero` | `apertura` | Volumetric **MW Crest** anchored at `x = 2.05, y = 0.62` desktop (`x = 0, y = 2.18, scale = 0.64` mobile) — **guaranteed zero collision** with lower-left 3-line Hero display H1. |
| **02** | `crest` | `right` | `glide` | Volumetric **MW Crest** glides cleanly to the right third (`x = 2.25`) while copy sits mid-left (`50%` open right canvas). |
| **03** | `browser` | `right` | `riva` | Crisp angled **3D Wireframe Browser** with toolbar dots, headline lines, and media frame on right. |
| **04** | `gears` | `right` | `valle` | **Two Interlocking Counter-Rotating Gears** (`1.5×` gear ratio) meshing live on right. |
| **05** | `stars` | `right` | `cielo` | **Trio of Razor-Sharp 4-Pointed AI Diamond Stars** with camera pitching upward into the nebula sky. |
| **06** | `ring` | `gallery` | `galleria` | **Concentric Double Orbital Portal** centered behind the `2×2` real 4-build showcase cards, **facing the viewer** with gentle `±12°` precession (never spinning edge-on). Lenis pauses cleanly while `ProjectShowcaseModal` is open. |
| **07** | `grid` | `low` | `alto` | **3D Architectural Grid + Elevated MW Monolith** viewed from steep downward `alto` camera above the 4 frosted Method cards. |
| **08** | `crest` | `center` | `chiusura` | Volumetric **MW Crest** returns symmetrically dead-center behind the monumental closing CTA above the obsidian mirror floor. |

---

## 4. Mobile (`< 768px`, 390×844) Performance & Ergonomics Lock
- Half crest particle stride (`50%` count), tight mobile intro bloom scatter (`0.45–1.35` units) so the volumetric MW Crest forms crisply within ~1s even on lower-end GPUs, and reduced ambient motes.
- Elevated portrait framing (`y = 2.18` on Hero, `scale = 0.64`, `z + 2.8`), `min-h-[100svh]` lower-half Hero text anchoring so SEC 02 never peeks into the Hero viewport, and automatic opacity attenuation during dense card sections.
- Lenis smooth scrolling disabled on coarse touch pointers and `prefers-reduced-motion: reduce` so native mobile scroll inertia remains untouched.
- Required Lenis CSS rules (`html.lenis`, `html.lenis-smooth`, `html.lenis-stopped`) live in `app/globals.css`.
