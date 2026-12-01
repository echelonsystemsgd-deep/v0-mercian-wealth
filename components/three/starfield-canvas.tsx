"use client"

import { useEffect, useRef } from "react"
import * as THREE from "three"

export function StarfieldCanvas() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      55,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    )
    camera.position.z = 8

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    })
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    container.appendChild(renderer.domElement)

    const isMobile = window.innerWidth < 768
    const count = isMobile ? 220 : 520
    const positions = new Float32Array(count * 3)
    const basePositions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)

    const cGold = new THREE.Color(0xd4af37)
    const cChampagne = new THREE.Color(0xfff1cc)
    const cAmethyst = new THREE.Color(0xb794f6)
    const cViolet = new THREE.Color(0x7c3aed)
    const tmp = new THREE.Color()

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 20
      const y = (Math.random() - 0.5) * 14
      const z = (Math.random() - 0.5) * 10
      positions[i * 3] = x
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = z
      basePositions[i * 3] = x
      basePositions[i * 3 + 1] = y
      basePositions[i * 3 + 2] = z

      const pick = i % 4
      if (pick === 0) tmp.copy(cChampagne)
      else if (pick === 1) tmp.copy(cGold)
      else if (pick === 2) tmp.copy(cAmethyst)
      else tmp.copy(cViolet)

      colors[i * 3] = tmp.r
      colors[i * 3 + 1] = tmp.g
      colors[i * 3 + 2] = tmp.b
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3))

    const material = new THREE.PointsMaterial({
      size: isMobile ? 0.045 : 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    const points = new THREE.Points(geometry, material)
    scene.add(points)

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
    const onMove = (e: MouseEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1
      pointer.ty = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener("mousemove", onMove, { passive: true })

    let rafId = 0
    const clock = new THREE.Clock()

    const animate = () => {
      rafId = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()

      pointer.x += (pointer.tx - pointer.x) * 0.04
      pointer.y += (pointer.ty - pointer.y) * 0.04

      const posAttr = geometry.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < count; i++) {
        posAttr.setXYZ(
          i,
          basePositions[i * 3] + Math.sin(t * 0.25 + i) * 0.14,
          basePositions[i * 3 + 1] + Math.cos(t * 0.22 + i * 0.7) * 0.14,
          basePositions[i * 3 + 2]
        )
      }
      posAttr.needsUpdate = true

      camera.position.x = pointer.x * 0.45
      camera.position.y = pointer.y * 0.3
      camera.lookAt(0, 0, 0)

      renderer.render(scene, camera)
    }
    animate()

    const onResize = () => {
      if (!container) return
      camera.aspect = container.clientWidth / container.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(container.clientWidth, container.clientHeight)
    }
    window.addEventListener("resize", onResize)

    return () => {
      window.removeEventListener("mousemove", onMove)
      window.removeEventListener("resize", onResize)
      cancelAnimationFrame(rafId)
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-[#030206]"
      aria-hidden="true"
    />
  )
}
