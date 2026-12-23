import { useEffect, useRef } from "react"
import * as THREE from "three"
import { gsap, useGSAP } from "@/lib/gsap"
import type { OfficeActorId } from "@/data/portfolioData"

interface SpatialEnvironment3DProps {
  activeActor: OfficeActorId
  loadingBoost?: boolean
  className?: string
}

const PHI = 1.61803398875

/**
 * Full-viewport minimalist 3D WebGL architectural environment driven by GSAP
 * ScrollTrigger. As the user scrolls, the camera dollies through concentric
 * Golden Ratio wireframe chambers above an architectural obsidian grid while
 * four orbital satellites reflect the live AI Office state.
 */
export function SpatialEnvironment3D({
  activeActor,
  loadingBoost = false,
  className = "",
}: SpatialEnvironment3DProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const actorRef = useRef<OfficeActorId>(activeActor)
  const boostRef = useRef<boolean>(loadingBoost)

  // Shared mutable state driven by GSAP ScrollTrigger without React re-renders
  const camStateRef = useRef({
    camX: 0,
    camY: 0.35,
    camZ: 9.2,
    lookX: 0,
    lookY: 0.1,
    lookZ: -3.0,
    rigRotY: 0,
    rigRotX: 0,
    gridDrift: 0,
  })

  useEffect(() => {
    actorRef.current = activeActor
  }, [activeActor])

  useEffect(() => {
    boostRef.current = loadingBoost
  }, [loadingBoost])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.9,
            refreshPriority: -1,
          },
        })

        // Phase 1 -> 2: Hero into 2D Dot Portrait (dolly in & frame left bio)
        tl.to(camStateRef.current, {
          camX: -1.25,
          camY: 0.25,
          camZ: 5.8,
          lookX: -0.35,
          lookY: 0.05,
          lookZ: -4.0,
          rigRotY: Math.PI * 0.42,
          rigRotX: 0.12,
          gridDrift: 2.2,
          ease: "none",
          duration: 0.28,
        })
          // Phase 2 -> 3: Rise into architectural atrium above 3D Isometric AI Office
          .to(camStateRef.current, {
            camX: 0.35,
            camY: 1.55,
            camZ: 3.3,
            lookX: 0.1,
            lookY: -0.45,
            lookZ: -5.5,
            rigRotY: Math.PI * 0.95,
            rigRotX: 0.28,
            gridDrift: 4.8,
            ease: "none",
            duration: 0.36,
          })
          // Phase 3 -> 4: Glide cleanly through inner Golden Ratio portals for Craft & Journal
          .to(camStateRef.current, {
            camX: 0.75,
            camY: 0.32,
            camZ: 0.75,
            lookX: 0.0,
            lookY: 0.05,
            lookZ: -8.5,
            rigRotY: Math.PI * 1.45,
            rigRotX: 0.06,
            gridDrift: 7.4,
            ease: "none",
            duration: 0.36,
          })
      })
    },
    { dependencies: [] }
  )

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    let renderer: THREE.WebGLRenderer | null = null
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      })
    } catch {
      return
    }

    const width = container.clientWidth || window.innerWidth
    const height = container.clientHeight || window.innerHeight

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height)
    renderer.setClearColor(0x0b0a07, 0)
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x0b0a07, 0.068)

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 80)
    camera.position.set(0, 0.35, 9.2)

    const disposables: { dispose: () => void }[] = []
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item)
      return item
    }

    // Golden Ratio color palette constants
    const cMain = new THREE.Color("#D4AF37")
    const cMainDeep = new THREE.Color("#836C22")
    const cAccent = new THREE.Color("#46B1B8")
    const cLight = new THREE.Color("#D4C698")
    const cDarkGrid = new THREE.Color("#302B1A")

    // 1. Minimalist architectural floor & overhead canopy grids
    const buildGrid = (
      size: number,
      divisions: number,
      color: THREE.Color,
      opacity: number
    ) => {
      const half = size / 2
      const step = size / divisions
      const verts: number[] = []

      for (let i = 0; i <= divisions; i++) {
        const p = -half + i * step
        verts.push(-half, 0, p, half, 0, p)
        verts.push(p, 0, -half, p, 0, half)
      }

      const geo = track(new THREE.BufferGeometry())
      geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3))
      const mat = track(
        new THREE.LineBasicMaterial({
          color,
          transparent: true,
          opacity,
        })
      )
      return new THREE.LineSegments(geo, mat)
    }

    const floorGrid = buildGrid(44, 28, cDarkGrid, 0.55)
    floorGrid.position.set(0, -2.5, -6)
    scene.add(floorGrid)

    const canopyGrid = buildGrid(40, 16, cMainDeep, 0.18)
    canopyGrid.position.set(0, 3.3, -6)
    scene.add(canopyGrid)

    // 2. Concentric Golden Ratio (1.618 : 1) wireframe spatial chambers along Z
    const portalZ = [2.6, -1.8, -6.2, -10.6]
    const portalMeshes: THREE.LineSegments[] = []

    portalZ.forEach((zPos, idx) => {
      const h = 3.2 + idx * 0.45
      const w = h * PHI
      const hw = w / 2
      const hh = h / 2

      const pts = [
        -hw, -hh, 0, hw, -hh, 0,
        hw, -hh, 0, hw, hh, 0,
        hw, hh, 0, -hw, hh, 0,
        -hw, hh, 0, -hw, -hh, 0,
        // Golden section inner vertical divider at x = -hw + w / PHI
        -hw + w / PHI, -hh, 0, -hw + w / PHI, hh, 0,
      ]

      const geo = track(new THREE.BufferGeometry())
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3))
      const mat = track(
        new THREE.LineBasicMaterial({
          color: idx % 2 === 0 ? cMain : cLight,
          transparent: true,
          opacity: idx === 0 ? 0.16 : 0.12,
        })
      )
      const frame = new THREE.LineSegments(geo, mat)
      frame.position.set(0, 0.15, zPos)
      scene.add(frame)
      portalMeshes.push(frame)
    })

    // 3. Central architectural wireframe rig + 4 AI bot orbital satellites
    const rig = new THREE.Group()
    rig.position.set(0, 0.1, -2.0)
    scene.add(rig)

    const coreGeo = track(new THREE.OctahedronGeometry(1.45, 0))
    const coreEdges = track(new THREE.EdgesGeometry(coreGeo))
    const coreMat = track(
      new THREE.LineBasicMaterial({
        color: cMain,
        transparent: true,
        opacity: 0.28,
      })
    )
    const coreWire = new THREE.LineSegments(coreEdges, coreMat)
    rig.add(coreWire)

    const ring1Geo = track(new THREE.TorusGeometry(2.35, 0.008, 12, 120))
    const ring1Mat = track(
      new THREE.MeshBasicMaterial({
        color: cLight,
        transparent: true,
        opacity: 0.18,
      })
    )
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat)
    ring1.rotation.x = Math.PI * 0.38
    ring1.rotation.y = Math.PI * 0.14
    rig.add(ring1)

    const ring2Geo = track(new THREE.TorusGeometry(2.35 * PHI * 0.85, 0.007, 12, 120))
    const ring2Mat = track(
      new THREE.MeshBasicMaterial({
        color: cAccent,
        transparent: true,
        opacity: 0.2,
      })
    )
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat)
    ring2.rotation.x = -Math.PI * 0.26
    ring2.rotation.z = Math.PI * 0.2
    rig.add(ring2)

    const satRoles: OfficeActorId[] = [
      "receptionist",
      "manager",
      "developer",
      "designer",
    ]
    const satGeo = track(new THREE.SphereGeometry(0.06, 16, 16))
    const satellites = satRoles.map((role, idx) => {
      const isAccent = role === "manager" || role === "designer"
      const mat = track(
        new THREE.MeshBasicMaterial({
          color: isAccent ? cAccent.clone() : cMain.clone(),
          transparent: true,
          opacity: 0.85,
        })
      )
      const mesh = new THREE.Mesh(satGeo, mat)
      rig.add(mesh)
      return {
        role,
        mesh,
        mat,
        baseColor: isAccent ? cAccent : cMain,
        radius: idx % 2 === 0 ? 2.35 : 3.24,
        speed: 0.26 + idx * 0.06,
        offset: (Math.PI * 2 * idx) / 4,
        tilt: idx % 2 === 0 ? 0.56 : -0.44,
      }
    })

    // 4. Minimalist ambient golden dust particles
    const particleCount = window.innerWidth < 768 ? 65 : 135
    const positions = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 3)

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9
      positions[i * 3 + 2] = 4 - Math.random() * 20

      const pick = Math.random()
      const c = pick > 0.84 ? cAccent : pick > 0.42 ? cMain : cLight
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    }

    const particleGeo = track(new THREE.BufferGeometry())
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3))
    particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3))

    const particleMat = track(
      new THREE.PointsMaterial({
        size: 0.04,
        vertexColors: true,
        transparent: true,
        opacity: 0.5,
      })
    )
    const particles = new THREE.Points(particleGeo, particleMat)
    scene.add(particles)

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }
    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2
      pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener("pointermove", onPointerMove, { passive: true })

    const onResize = () => {
      if (!container || !renderer) return
      const w = container.clientWidth || window.innerWidth
      const h = container.clientHeight || window.innerHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener("resize", onResize)

    let rafId = 0
    const clock = new THREE.Clock()

    const renderFrame = () => {
      const elapsed = clock.getElapsedTime()
      const s = camStateRef.current

      pointer.x += (pointer.targetX - pointer.x) * 0.05
      pointer.y += (pointer.targetY - pointer.y) * 0.05

      camera.position.set(
        s.camX + pointer.x * 0.28,
        s.camY - pointer.y * 0.18,
        s.camZ
      )
      camera.lookAt(s.lookX, s.lookY, s.lookZ)

      // Subtle architectural grid travel synced with scroll
      floorGrid.position.z = -6 + (s.gridDrift % 1.57)
      canopyGrid.position.z = -6 + (s.gridDrift % 2.5)

      const boost = boostRef.current
      rig.rotation.y =
        elapsed * (boost ? 0.34 : 0.08) + s.rigRotY + pointer.x * 0.16
      rig.rotation.x =
        Math.sin(elapsed * 0.2) * 0.05 + s.rigRotX + pointer.y * 0.1

      ring1.rotation.z = elapsed * (boost ? 0.24 : 0.11) + s.rigRotY * 0.5
      ring2.rotation.y = -elapsed * (boost ? 0.22 : 0.09) - s.rigRotY * 0.35

      coreMat.opacity += ((boost ? 0.62 : 0.28) - coreMat.opacity) * 0.08
      ring1Mat.opacity += ((boost ? 0.34 : 0.18) - ring1Mat.opacity) * 0.08
      ring2Mat.opacity += ((boost ? 0 : 0.2) - ring2Mat.opacity) * 0.08

      const targetCoreColor =
        actorRef.current === "manager" || actorRef.current === "designer"
          ? cAccent
          : cMain
      coreMat.color.lerp(boost ? cMain : targetCoreColor, 0.06)

      portalMeshes.forEach((portal, idx) => {
        portal.rotation.z = Math.sin(elapsed * 0.15 + idx * 0.8) * 0.015
      })

      satellites.forEach((sat) => {
        const isFocused = actorRef.current === sat.role
        const angle = elapsed * sat.speed + sat.offset + s.rigRotY * 0.65
        sat.mesh.position.set(
          Math.cos(angle) * sat.radius,
          Math.sin(angle) * Math.sin(sat.tilt) * sat.radius,
          Math.sin(angle) * Math.cos(sat.tilt) * sat.radius
        )
        const targetScale = isFocused ? 1.85 : 1.0
        sat.mesh.scale.lerp(
          new THREE.Vector3(targetScale, targetScale, targetScale),
          0.1
        )
        sat.mat.opacity = isFocused ? 1.0 : 0.55
      })

      particles.rotation.y = elapsed * 0.015 + pointer.x * 0.04
      renderer?.render(scene, camera)
    }

    const animate = () => {
      if (!document.hidden) {
        renderFrame()
      }
      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(animate)
      }
    }

    animate()

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("resize", onResize)

      disposables.forEach((d) => d.dispose())
      renderer?.dispose()
      if (renderer?.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 select-none ${className}`}
    />
  )
}
