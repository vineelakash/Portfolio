import { useEffect, useRef, useState } from "react"
import { motion } from "motion/react"
import { Volume2, VolumeX } from "lucide-react"

interface MorphParticle {
  // Initial rhombus burst source -> Stage A ("I'M VINEEL")
  sx: number
  sy: number
  ax: number
  ay: number
  // Stage B ("I design autonomous AI offices")
  bx: number
  by: number
  // Live physics state
  x: number
  y: number
  vx: number
  vy: number
  // Micro-grain visual traits
  radius: number
  tone: number
  edgeBoost: number
  twinklePhase: number
  isSpark: boolean
  // 3D diagonal cosmic nebula coordinates matching screen recording wave
  nebulaU: number
  nebulaAngle: number
  nebulaSpreadScale: number
}

type GateStage = "forming" | "ready" | "morphing"

interface PreloaderGateProps {
  onAudioChoice: (withSound: boolean) => void
  onComplete: () => void
}

const INTRO_FORMATION_MS = 2000
const MORPH_TOTAL_MS = 3000

interface SampledPoint {
  x: number
  y: number
  tone: number
  edgeBoost: number
}

function samplePhrasePoints(
  lines: string[],
  cssW: number,
  cssH: number,
  centerYRatio: number,
  maxWidthRatio: number,
  maxWidthPx: number,
  maxFontPx: number,
  minFontPx: number,
  step: number
): SampledPoint[] {
  const off = document.createElement("canvas")
  off.width = cssW
  off.height = cssH
  const octx = off.getContext("2d", { willReadFrequently: true })
  if (!octx) return []

  const maxLineW = Math.min(cssW * maxWidthRatio, maxWidthPx)
  let fontSize = maxFontPx

  const setFont = (size: number) => {
    octx.font = `900 ${size}px "Satoshi", ui-sans-serif, system-ui, -apple-system, sans-serif`
  }

  setFont(fontSize)
  const widestLine = lines.reduce(
    (max, line) => Math.max(max, octx.measureText(line).width),
    0
  )
  if (widestLine > maxLineW && widestLine > 0) {
    fontSize = Math.max(minFontPx, Math.floor(fontSize * (maxLineW / widestLine)))
  }

  setFont(fontSize)
  octx.textAlign = "center"
  octx.textBaseline = "middle"
  octx.fillStyle = "#F8F6F0"

  const lineHeight = fontSize * 1.12
  const startY =
    cssH * centerYRatio - ((lines.length - 1) * lineHeight) / 2

  lines.forEach((line, idx) => {
    octx.fillText(line, cssW * 0.5, startY + idx * lineHeight)
  })

  const data = octx.getImageData(0, 0, cssW, cssH).data
  const points: SampledPoint[] = []

  for (let y = step; y < cssH - step; y += step) {
    for (let x = step; x < cssW - step; x += step) {
      const idx = (y * cssW + x) * 4
      const alpha = data[idx + 3] / 255
      if (alpha < 0.24) continue

      const gx =
        data[(y * cssW + Math.min(cssW - 1, x + step)) * 4 + 3] -
        data[(y * cssW + Math.max(0, x - step)) * 4 + 3]
      const gy =
        data[(Math.min(cssH - 1, y + step) * cssW + x) * 4 + 3] -
        data[(Math.max(0, y - step) * cssW + x) * 4 + 3]
      const edgeBoost = Math.min(1, Math.hypot(gx, gy) / 255)

      points.push({
        x: x + (Math.random() - 0.5) * (step * 0.2),
        y: y + (Math.random() - 0.5) * (step * 0.2),
        tone: Math.min(1, alpha * 0.8 + edgeBoost * 0.25),
        edgeBoost,
      })
    }
  }

  return points
}

/**
 * Dual-stage micro-particle canvas gate:
 * 1. < 2s preload: tiny golden particles erupt from the 3D rhombus/orbits into "I'M VINEEL".
 * 2. Audio entry click triggers the looping soundtrack + cosmic diagonal nebula ribbon morph
 *    ("I'M VINEEL" -> swirling 3D dust ribbon -> horizontal condense -> "I design autonomous AI offices")
 *    followed by a smooth opacity crossfade directly into the Hero section.
 */
export function PreloaderGate({ onAudioChoice, onComplete }: PreloaderGateProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  })
  const particlesRef = useRef<MorphParticle[]>([])
  const progressBarRef = useRef<HTMLDivElement>(null)
  const progressTextRef = useRef<HTMLSpanElement>(null)
  const stageRef = useRef<GateStage>("forming")
  const morphStartRef = useRef<number>(0)
  const heroCompletedRef = useRef<boolean>(false)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  const [stage, setStage] = useState<GateStage>(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "ready"
      : "forming"
  )

  useEffect(() => {
    stageRef.current = stage
  }, [stage])

  // Sub-2s GPU transform progress bar update & button activation (zero per-frame React re-renders)
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    if (prefersReducedMotion) {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = "scaleX(1)"
      }
      if (progressTextRef.current) {
        progressTextRef.current.textContent = "100% · Choose Audio"
      }
      return
    }

    const start = performance.now()
    let rafId = 0

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / INTRO_FORMATION_MS)
      const pct = Math.min(100, Math.round(ratio * 100))
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio})`
      }
      if (progressTextRef.current) {
        progressTextRef.current.textContent =
          pct >= 100 ? "100% · Choose Audio" : `Loading · ${pct}%`
      }

      if (now - start >= 1820) {
        setStage((prev) => (prev === "forming" ? "ready" : prev))
      }

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [])

  // Micro-particle simulation engine
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let rafId = 0
    let disposed = false
    const startMs = performance.now()
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    const buildParticles = () => {
      const rect = canvas.getBoundingClientRect()
      const cssW = Math.max(320, Math.round(rect.width || window.innerWidth))
      const cssH = Math.max(360, Math.round(rect.height || window.innerHeight))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = cssW * dpr
      canvas.height = cssH * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // Fine 2px pixel sampling across both phrases (zero circling halo dots)
      const stepA = 2
      const stepB = 2

      const pointsA = samplePhrasePoints(
        ["I'M VINEEL"],
        cssW,
        cssH,
        0.43,
        0.84,
        880,
        cssW < 520 ? 54 : cssW < 960 ? 92 : 122,
        34,
        stepA
      )

      const pointsB = samplePhrasePoints(
        ["I design autonomous AI", "offices"],
        cssW,
        cssH,
        0.41,
        0.92,
        1040,
        cssW < 520 ? 30 : cssW < 960 ? 56 : 72,
        20,
        stepB
      )

      const maxNeeded = Math.max(pointsA.length, pointsB.length, 1)
      const rhombusCenterX = cssW * 0.5
      const rhombusCenterY = cssH * 0.48
      const diamondRadius = Math.min(cssW, cssH) * 0.16

      const pool: MorphParticle[] = []

      for (let i = 0; i < maxNeeded; i++) {
        const ptA = pointsA[i % Math.max(1, pointsA.length)]
        const ptB = pointsB[i % Math.max(1, pointsB.length)]

        // Seed particle from the 3D rhombus center / facets
        const uDia = (Math.random() - 0.5) * 2
        const vDia = (Math.random() - 0.5) * 2
        const rx = (uDia - vDia) * 0.5 * diamondRadius
        const ry = (uDia + vDia) * 0.5 * diamondRadius
        const sx = rhombusCenterX + rx
        const sy = rhombusCenterY + ry

        const ax = ptA?.x ?? rhombusCenterX
        const ay = ptA?.y ?? cssH * 0.43

        const burstAngle = Math.atan2(ry, rx) + (Math.random() - 0.5) * 0.75
        const burstSpeed = 4.0 + Math.random() * 9.5

        // Smaller crisp micro-grain particles (0.5px - 1.1px) matching video reference
        const microRadius =
          cssW < 520
            ? 0.48 + Math.random() * 0.42
            : 0.55 + Math.random() * 0.55

        pool.push({
          sx,
          sy,
          ax,
          ay,
          bx: ptB?.x ?? cssW * 0.5,
          by: ptB?.y ?? cssH * 0.41,
          x: sx,
          y: sy,
          vx: Math.cos(burstAngle) * burstSpeed,
          vy: Math.sin(burstAngle) * burstSpeed,
          radius: microRadius,
          tone: ptB?.tone ?? ptA?.tone ?? 0.75,
          edgeBoost: ptB?.edgeBoost ?? ptA?.edgeBoost ?? 0.2,
          twinklePhase: Math.random() * Math.PI * 2,
          isSpark: Math.random() > 0.93,
          nebulaU: Math.random() * 2 - 1,
          nebulaAngle: Math.random() * Math.PI * 2,
          nebulaSpreadScale: 0.4 + Math.random() * 0.9,
        })
      }

      particlesRef.current = pool
    }

    buildParticles()
    document.fonts?.ready
      .then(() => {
        if (!disposed && performance.now() - startMs < 420 && stageRef.current === "forming") {
          buildParticles()
        }
      })
      .catch(() => {})

    const onResize = () => {
      if (stageRef.current !== "morphing") {
        buildParticles()
      }
    }
    window.addEventListener("resize", onResize)

    let prevFrameNow = performance.now()
    const render = (now: number) => {
      const rawDt = now - prevFrameNow
      prevFrameNow = now
      const dtRatio = Math.min(2.2, Math.max(0.4, rawDt / 16.667))

      const rect = canvas.getBoundingClientRect()
      const cssW = rect.width || window.innerWidth
      const cssH = rect.height || window.innerHeight
      const elapsedMs = now - startMs
      const t = elapsedMs * 0.0028

      ctx.clearRect(0, 0, cssW, cssH)

      const nodes = particlesRef.current
      const ptr = pointerRef.current
      const curStage = stageRef.current

      let morphElapsed = 0
      if (curStage === "morphing") {
        morphElapsed = now - morphStartRef.current
        if (morphElapsed >= MORPH_TOTAL_MS && !heroCompletedRef.current) {
          heroCompletedRef.current = true
          onCompleteRef.current()
        }
      }

      // Compute normalized sub-stage curves during Stage 2 morph
      const morphP = Math.min(1, morphElapsed / MORPH_TOTAL_MS)
      // Flash peak around morphElapsed = 90..220ms
      const flashAlpha =
        curStage === "morphing" && morphElapsed < 280
          ? Math.sin((morphElapsed / 280) * Math.PI)
          : 0

      // 0.00..0.38 -> sweeping 3D diagonal cosmic nebula cloud (matching recording swirl)
      // 0.34..0.48 -> compressing into luminous horizontal dust band
      // 0.48..1.00 -> locking crisply onto Target B ("I design autonomous AI / offices") by 2.25s, holding crisp until 3.0s
      const inNebulaPhase = curStage === "morphing" && morphP < 0.48
      const inBandCondense = curStage === "morphing" && morphP >= 0.34 && morphP < 0.48
      const settleBPhase = curStage === "morphing" && morphP >= 0.48

      const rawGatherA = Math.max(
        0,
        Math.min(1, (elapsedMs - 240) / (INTRO_FORMATION_MS - 340))
      )
      const gatherA =
        rawGatherA < 0.5
          ? 2 * rawGatherA * rawGatherA
          : 1 - Math.pow(-2 * rawGatherA + 2, 2) / 2

      const nebulaTime = morphElapsed * 0.0022
      const minDim = Math.min(cssW, cssH)

      for (let i = 0; i < nodes.length; i++) {
        const d = nodes[i]

        if (prefersReducedMotion) {
          d.x = curStage === "morphing" ? d.bx : d.ax
          d.y = curStage === "morphing" ? d.by : d.ay
          ctx.fillStyle = d.tone > 0.7 ? "#F8F6F0" : "#D4AF37"
          ctx.beginPath()
          ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2)
          ctx.fill()
          continue
        }

        let targetX = d.ax
        let targetY = d.ay
        let spring = 0.22
        let damping = 0.76
        let depthBoost = 1.0
        let alphaMult = 1.0

        if (curStage === "forming" || curStage === "ready") {
          const jitterX = Math.sin(t * 1.4 + d.twinklePhase) * 0.25 * gatherA
          const jitterY = Math.cos(t * 1.7 + d.twinklePhase) * 0.25 * gatherA
          targetX = d.ax + jitterX
          targetY = d.ay + jitterY
          spring = 0.04 + gatherA * 0.22
          damping = gatherA > 0.8 ? 0.74 : 0.87

          if (gatherA <= 0.01) {
            const dxC = d.x - cssW * 0.5
            const dyC = d.y - cssH * 0.48
            d.vx += -dyC * 0.005
            d.vy += dxC * 0.005
          }
        } else if (inNebulaPhase) {
          // Stage 2b: Swirling 3D diagonal cosmic wave matching reference video
          const swirlTheta = d.nebulaAngle + nebulaTime * 1.35 + d.nebulaU * 2.4
          const ribbonSpread =
            (0.08 + Math.sin(d.nebulaU * Math.PI + nebulaTime) * 0.06) *
            minDim *
            d.nebulaSpreadScale
          const nebulaX =
            cssW * 0.5 +
            d.nebulaU * cssW * 0.44 +
            Math.cos(swirlTheta) * ribbonSpread
          const nebulaY =
            cssH * 0.46 -
            d.nebulaU * cssH * 0.22 +
            Math.sin(d.nebulaU * 3.2 + nebulaTime * 1.4) * cssH * 0.09 +
            Math.sin(swirlTheta) * ribbonSpread * 0.85

          if (inBandCondense) {
            // Sweep smoothly into luminous horizontal stardust strip across hero height
            const bandBlend = (morphP - 0.34) / 0.14
            const bandX = d.bx + Math.sin(d.twinklePhase + morphElapsed * 0.01) * 14
            const bandY = cssH * 0.41 + Math.cos(swirlTheta) * 10 * (1 - bandBlend * 0.7)
            targetX = nebulaX + (bandX - nebulaX) * bandBlend
            targetY = nebulaY + (bandY - nebulaY) * bandBlend
            spring = 0.2
            damping = 0.76
          } else {
            targetX = nebulaX
            targetY = nebulaY
            spring = 0.085
            damping = 0.87
          }

          const depthZ = Math.cos(swirlTheta) * 0.5 + 0.5
          depthBoost = 0.68 + depthZ * 0.9
          alphaMult = 0.38 + depthZ * 0.62
        } else if (settleBPhase) {
          // Stage 2d: Rapid crisp crystallization onto "I design autonomous AI / offices"
          const lockT = Math.min(1, (morphP - 0.48) / 0.24)
          const wobble = lockT < 0.9 ? (1 - lockT) * 2.5 : 0
          targetX = d.bx + Math.sin(t + d.twinklePhase) * (0.14 + wobble)
          targetY = d.by + Math.cos(t * 1.2 + d.twinklePhase) * (0.14 + wobble)
          spring = 0.28 + lockT * 0.16
          damping = 0.66
          alphaMult = 0.94 + 0.06 * Math.sin(t * 2 + d.twinklePhase)
        }

        if (gatherA > 0.01 || curStage === "morphing") {
          d.vx += (targetX - d.x) * spring * dtRatio
          d.vy += (targetY - d.y) * spring * dtRatio
        }

        if (ptr.active && curStage !== "morphing" && gatherA > 0.65) {
          const dx = d.x - ptr.x
          const dy = d.y - ptr.y
          const dist = Math.hypot(dx, dy)
          const radius = 72
          if (dist > 0.5 && dist < radius) {
            const push = ((radius - dist) / radius) * 2.2 * dtRatio
            d.vx += (dx / dist) * push
            d.vy += (dy / dist) * push
          }
        }

        const damp = Math.pow(damping, dtRatio)
        d.vx *= damp
        d.vy *= damp
        d.x += d.vx * dtRatio
        d.y += d.vy * dtRatio

        // Golden Ratio micro-particle colors + subtle cyan-teal prism sparks
        let color = "#D4AF37"
        if (d.tone > 0.88 || d.edgeBoost > 0.52) color = "#F8F6F0"
        else if (d.tone > 0.68) color = "#E8CB6B"
        else if (d.tone > 0.44) color = "#D4AF37"
        else color = "#836C22"

        if (d.isSpark && (inNebulaPhase || gatherA < 0.85)) {
          color = "#46B1B8"
        }

        let drawR = d.radius * depthBoost * (1 + flashAlpha * 0.45)
        if (ptr.active && curStage !== "morphing") {
          const dist = Math.hypot(d.x - ptr.x, d.y - ptr.y)
          if (dist < 62) {
            color = "#46B1B8"
            drawR *= 1 + (1 - dist / 62) * 0.45
          }
        }

        ctx.globalAlpha = Math.min(1, alphaMult * (0.85 + 0.15 * Math.sin(t * 2 + d.twinklePhase)))
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(d.x, d.y, drawR, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.globalAlpha = 1

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(render)
      }
    }

    rafId = requestAnimationFrame(render)

    return () => {
      disposed = true
      cancelAnimationFrame(rafId)
      window.removeEventListener("resize", onResize)
    }
  }, [])

  const handleChooseAudio = (withSound: boolean) => {
    if (stageRef.current === "morphing") return

    onAudioChoice(withSound)

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    if (prefersReducedMotion) {
      if (!heroCompletedRef.current) {
        heroCompletedRef.current = true
        onCompleteRef.current()
      }
      return
    }

    morphStartRef.current = performance.now()
    stageRef.current = "morphing"
    setStage("morphing")
  }

  return (
    <motion.div
      data-testid="preloader-gate"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, pointerEvents: "none" }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-50 flex h-svh min-h-svh flex-col items-center justify-end overflow-hidden pb-12 select-none sm:pb-16"
      style={{
        background:
          "radial-gradient(circle at 50% 46%, rgba(11,10,7,0.12) 0%, rgba(11,10,7,0.38) 34%, rgba(11,10,7,0.68) 68%, rgba(11,10,7,0.92) 100%)",
      }}
      aria-modal="true"
      role="dialog"
      aria-label="Portfolio Introduction Gate"
    >
      {/* Interactive Micro-Particle Text & Cosmic Nebula Canvas */}
      <canvas
        ref={canvasRef}
        aria-label="Golden micro-particles morphing I'M VINEEL into Hero text"
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          pointerRef.current = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            active: true,
          }
        }}
        onPointerLeave={() => {
          pointerRef.current.active = false
        }}
        className="absolute inset-0 h-full w-full cursor-crosshair"
      />

      <h1 className="sr-only">I&apos;M VINEEL — I design autonomous AI offices</h1>

      {/* Entry Buttons (hidden gracefully once cosmic morph starts) */}
      {stage !== "morphing" ? (
        <div className="relative z-10 mx-auto flex w-full max-w-lg flex-col items-center px-6 text-center">
          <div className="mb-5 flex flex-col items-center gap-2">
            <div className="h-[2px] w-44 overflow-hidden rounded-full bg-[#D4C698]/18">
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left rounded-full bg-[#D4AF37] will-change-transform"
                style={{ transform: "scaleX(0)" }}
              />
            </div>
            <span
              ref={progressTextRef}
              className="font-code text-[10px] font-medium tracking-[0.24em] text-[#D4C698]/85 tabular-nums uppercase"
            >
              {stage === "ready" ? "100% · Choose Audio" : "Loading · 0%"}
            </span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{
              opacity: stage === "ready" ? 1 : 0.72,
              y: stage === "ready" ? 0 : 6,
            }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center justify-center gap-3.5"
          >
            {/* Highlighted Golden Ratio Sound Entry CTA */}
            <button
              type="button"
              onClick={() => handleChooseAudio(true)}
              className="group relative inline-flex cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-full bg-[#D4AF37] px-5 py-3 font-code text-xs font-bold tracking-wider text-[#0B0A07] uppercase shadow-[0_0_32px_rgba(212,175,55,0.52)] ring-2 ring-[#F8F6F0]/40 transition-all hover:scale-[1.03] hover:bg-[#E8CB6B] sm:px-6 sm:py-3.5"
            >
              <Volume2 className="size-4 shrink-0" />
              <span>Enter with Sound</span>
              <span
                className="ml-0.5 flex items-end gap-[2px]"
                aria-hidden="true"
              >
                <span className="h-2.5 w-[2px] rounded-full bg-[#0B0A07]/85 animate-pulse" />
                <span className="h-3.5 w-[2px] rounded-full bg-[#0B0A07] animate-pulse [animation-delay:120ms]" />
                <span className="h-2 w-[2px] rounded-full bg-[#0B0A07]/85 animate-pulse [animation-delay:240ms]" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleChooseAudio(false)}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-[#D4C698]/28 bg-[#14120C]/80 px-5 py-3 font-code text-xs font-medium tracking-wider text-[#ADA488] uppercase backdrop-blur-md transition-colors hover:border-[#D4C698]/60 hover:text-[#F8F6F0] sm:py-3.5"
            >
              <VolumeX className="size-3.5 shrink-0" />
              <span>Enter in Silence</span>
            </button>
          </motion.div>
        </div>
      ) : (
        <div className="relative z-10 flex items-center justify-center">
          <button
            type="button"
            onClick={() => {
              if (!heroCompletedRef.current) {
                heroCompletedRef.current = true
                onCompleteRef.current()
              }
            }}
            className="cursor-pointer whitespace-nowrap rounded-full border border-[#D4C698]/20 bg-[#14120C]/65 px-4 py-1.5 font-code text-[10px] font-medium tracking-[0.2em] text-[#ADA488] uppercase transition-colors hover:border-[#D4AF37]/55 hover:text-[#F8F6F0]"
          >
            Skip →
          </button>
        </div>
      )}
    </motion.div>
  )
}
