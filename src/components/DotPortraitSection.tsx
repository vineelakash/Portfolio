import { useEffect, useRef, useState } from "react"
import { RefreshCw, Sparkles } from "lucide-react"
import portraitSrc from "@/assets/vineel-portrait.jpg"
import { gsap, useGSAP } from "@/lib/gsap"
import { Dither } from "@/components/ui/dither"
import { BlurFade } from "@/components/ui/blur-fade"
import { BorderBeam } from "@/components/ui/border-beam"
import { PORTFOLIO_PROFILE } from "@/data/portfolioData"
import { cn } from "@/lib/utils"

interface DotNode {
  tx: number
  ty: number
  sx: number
  sy: number
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  tone: number // 0..1
  edgeBoost: number
  isAccentHint: boolean
}

type PortraitRenderMode = "dots" | "dither"

function DotPortraitCanvas({
  assemblyProgressRef,
  scatterNonce,
}: {
  assemblyProgressRef: React.MutableRefObject<number>
  scatterNonce: number
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  })
  const dotsRef = useRef<DotNode[]>([])
  const [loaded, setLoaded] = useState(false)

  // Burst scatter when user clicks Reassemble
  useEffect(() => {
    if (scatterNonce === 0) return
    dotsRef.current.forEach((d) => {
      const ang = Math.random() * Math.PI * 2
      const force = 6 + Math.random() * 14
      d.vx += Math.cos(ang) * force
      d.vy += Math.sin(ang) * force
    })
  }, [scatterNonce])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let disposed = false
    let rafId = 0

    const img = new Image()
    img.src = portraitSrc

    const buildDots = () => {
      const rect = canvas.getBoundingClientRect()
      const cssW = Math.max(280, Math.round(rect.width || 420))
      const cssH = Math.max(320, Math.round(rect.height || 480))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = cssW * dpr
      canvas.height = cssH * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // Sample crisp head-and-shoulders crop from original photo
      const sampleCols = cssW < 360 ? 74 : 88
      const sampleRows = sampleCols

      const offscreen = document.createElement("canvas")
      offscreen.width = sampleCols
      offscreen.height = sampleRows
      const octx = offscreen.getContext("2d", { willReadFrequently: true })
      if (!octx) return

      const srcX = img.naturalWidth * 0.16
      const srcY = img.naturalHeight * 0.21
      const srcSize = img.naturalWidth * 0.68

      octx.drawImage(
        img,
        srcX,
        srcY,
        srcSize,
        srcSize,
        0,
        0,
        sampleCols,
        sampleRows
      )
      const data = octx.getImageData(0, 0, sampleCols, sampleRows).data

      const lumaGrid = new Float32Array(sampleCols * sampleRows)

      for (let i = 0; i < sampleCols * sampleRows; i++) {
        const r = data[i * 4] / 255
        const g = data[i * 4 + 1] / 255
        const b = data[i * 4 + 2] / 255
        lumaGrid[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b
      }

      const nodes: DotNode[] = []
      const drawSize = Math.min(cssW * 0.94, cssH * 0.94)
      const offsetX = (cssW - drawSize) / 2
      const offsetY = (cssH - drawSize) / 2
      const cellSize = drawSize / sampleCols
      const goldenAngle = 2.399963229728653

      for (let row = 1; row < sampleRows - 1; row++) {
        for (let col = 1; col < sampleCols - 1; col++) {
          const idx = row * sampleCols + col
          const nx = col / (sampleCols - 1)
          const ny = row / (sampleRows - 1)

          // Smooth elliptical vignette framing head and shoulders
          const dx = (nx - 0.5) / 0.47
          const dy = (ny - 0.52) / 0.47
          const radialDist = Math.hypot(dx, dy)
          if (radialDist > 1.0) continue

          const luma = lumaGrid[idx]

          // Trim only bright outer canopy sky corners while keeping full face/hair
          if (ny < 0.34 && luma > 0.62 && Math.abs(nx - 0.5) > 0.2) continue

          // Subtle Sobel edge definition for sunglasses frame, nose, lips & collar
          const gx = lumaGrid[idx + 1] - lumaGrid[idx - 1]
          const gy = lumaGrid[idx + sampleCols] - lumaGrid[idx - sampleCols]
          const edge = Math.min(1, Math.hypot(gx, gy) * 1.75)

          const vignette = Math.max(0, 1 - Math.pow(radialDist, 3.0))
          const tonal = Math.pow(luma, 0.94) * 0.88 + edge * 0.2
          const combined = Math.min(1, tonal * (0.28 + 0.72 * vignette))
          if (combined < 0.08) continue

          const tx = offsetX + (col + 0.5) * cellSize
          const ty = offsetY + (row + 0.5) * cellSize

          const seedIdx = nodes.length
          const spiralR =
            Math.sqrt((seedIdx + 1) / (sampleCols * sampleRows)) * drawSize * 0.62
          const theta = seedIdx * goldenAngle
          const sx = cssW * 0.5 + Math.cos(theta) * spiralR
          const sy = cssH * 0.5 + Math.sin(theta) * spiralR

          const baseRadius = Math.max(
            0.7,
            Math.min(cellSize * 0.46, 0.65 + combined * cellSize * 0.4)
          )

          nodes.push({
            tx,
            ty,
            sx,
            sy,
            x: sx,
            y: sy,
            vx: 0,
            vy: 0,
            radius: baseRadius,
            tone: combined,
            edgeBoost: edge,
            isAccentHint: ny > 0.68 && luma < 0.36,
          })
        }
      }

      dotsRef.current = nodes
      setLoaded(true)
    }

    img.onload = () => {
      if (!disposed) buildDots()
    }

    const onResize = () => {
      if (img.complete && img.naturalWidth > 0) buildDots()
    }
    window.addEventListener("resize", onResize)

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    let prevFrameNow = performance.now()
    let t = 0
    const render = (now: number) => {
      const rawDt = now - prevFrameNow
      prevFrameNow = now
      const dtRatio = Math.min(2.2, Math.max(0.4, rawDt / 16.667))
      t += 0.025 * dtRatio
      const rect = canvas.getBoundingClientRect()
      const cssW = rect.width || 420
      const cssH = rect.height || 480

      ctx.clearRect(0, 0, cssW, cssH)

      const assemble = prefersReducedMotion ? 1 : assemblyProgressRef.current
      const ptr = pointerRef.current
      const nodes = dotsRef.current

      for (let i = 0; i < nodes.length; i++) {
        const d = nodes[i]
        const targetX = d.sx + (d.tx - d.sx) * assemble
        const targetY = d.sy + (d.ty - d.sy) * assemble

        if (prefersReducedMotion) {
          d.x = d.tx
          d.y = d.ty
        } else {
          // Subtle living breath + frame-rate normalized spring
          const wave = Math.sin(t + d.tx * 0.025 + d.ty * 0.02) * 0.65 * assemble
          d.vx += (targetX - d.x) * 0.14 * dtRatio
          d.vy += (targetY + wave - d.y) * 0.14 * dtRatio

          // Pointer magnetic repulsion ripple
          if (ptr.active) {
            const dx = d.x - ptr.x
            const dy = d.y - ptr.y
            const dist = Math.hypot(dx, dy)
            const influence = 76
            if (dist > 0.5 && dist < influence) {
              const force = ((influence - dist) / influence) * 2.4 * dtRatio
              d.vx += (dx / dist) * force
              d.vy += (dy / dist) * force
            }
          }

          const damp = Math.pow(0.8, dtRatio)
          d.vx *= damp
          d.vy *= damp
          d.x += d.vx * dtRatio
          d.y += d.vy * dtRatio
        }

        // Golden Ratio halftone coloring + pointer cyan-teal ripple
        let color = "#302B1A"
        if (d.tone > 0.72) color = "#F8F6F0"
        else if (d.tone > 0.5) color = "#D4C698"
        else if (d.tone > 0.28) color = "#D4AF37"
        else if (d.tone > 0.15) color = "#836C22"
        if (d.isAccentHint && d.edgeBoost > 0.22) color = "#46B1B8"

        let drawR = d.radius
        if (ptr.active) {
          const dist = Math.hypot(d.x - ptr.x, d.y - ptr.y)
          if (dist < 64) {
            color = "#46B1B8"
            drawR = d.radius * (1 + (1 - dist / 64) * 0.45)
          }
        }

        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(d.x, d.y, drawR, 0, Math.PI * 2)
        ctx.fill()
      }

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
  }, [assemblyProgressRef])

  return (
    <div className="relative h-full w-full">
      <canvas
        ref={canvasRef}
        aria-label="Interactive 2D dot-matrix portrait of Vineelakash Chichadi"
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
        className={cn(
          "h-full w-full cursor-crosshair transition-opacity duration-500",
          loaded ? "opacity-100" : "opacity-0"
        )}
      />
    </div>
  )
}

export function DotPortraitSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const assemblyProgressRef = useRef<number>(0)
  const [mode, setMode] = useState<PortraitRenderMode>("dots")
  const [scatterNonce, setScatterNonce] = useState(0)
  const [scrollPct, setScrollPct] = useState(0)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to(assemblyProgressRef, {
          current: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 88%",
            end: "top 34%",
            scrub: 0.55,
            onUpdate: (self) => {
              setScrollPct(Math.round(self.progress * 100))
            },
          },
        })
      })

      mm.add("(prefers-reduced-motion: reduce)", () => {
        assemblyProgressRef.current = 1
        setScrollPct(100)
      })
    },
    { scope: sectionRef }
  )

  return (
    <section
      id="portrait"
      ref={sectionRef}
      className="relative z-10 py-24 sm:py-32"
      aria-label="Architect Profile and 2D Dot Portrait"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Golden Ratio Asymmetric Split: 38.2% Identity / 61.8% 2D Dot Canvas */}
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.618fr] lg:gap-14">
          {/* Left 38.2% — Minimalist Bio & Soft-Skill Priorities */}
          <BlurFade inView inViewMargin="80px" delay={0.05} className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4C698]/20 bg-[#14120C]/80 px-3.5 py-1 text-xs font-medium tracking-wider text-[#D4C698] uppercase">
              <span className="size-1.5 rounded-full bg-[#D4AF37]" />
              <span>01 · About Me</span>
            </div>

            <div className="space-y-3">
              <h2 className="text-3xl font-bold tracking-[-0.03em] text-[#F8F6F0] sm:text-4xl">
                {PORTFOLIO_PROFILE.name}
              </h2>
              <p className="font-serif-accent text-xl text-[#D4AF37]">
                {PORTFOLIO_PROFILE.experience.role} ·{" "}
                {PORTFOLIO_PROFILE.experience.subtitle}
              </p>
              <p className="text-sm leading-relaxed text-[#E6DCBD]/90 sm:text-base">
                {PORTFOLIO_PROFILE.experience.bio}
              </p>
            </div>

            <div className="space-y-4 border-t border-[#D4C698]/15 pt-5 text-sm">
              <div className="flex items-start justify-between gap-4">
                <span className="font-code text-xs tracking-wider text-[#ADA488] uppercase">
                  {PORTFOLIO_PROFILE.priority.label}
                </span>
                <div className="text-right">
                  <p className="font-medium text-[#F8F6F0]">
                    {PORTFOLIO_PROFILE.priority.title}
                  </p>
                  <p className="text-xs text-[#ADA488]">
                    {PORTFOLIO_PROFILE.priority.detail}
                  </p>
                </div>
              </div>

              <div className="flex items-start justify-between gap-4">
                <span className="font-code text-xs tracking-wider text-[#ADA488] uppercase">
                  {PORTFOLIO_PROFILE.focus.label}
                </span>
                <div className="text-right">
                  <p className="font-medium text-[#F8F6F0]">
                    {PORTFOLIO_PROFILE.focus.title}
                  </p>
                  <p className="text-xs text-[#ADA488]">
                    {PORTFOLIO_PROFILE.focus.detail}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {PORTFOLIO_PROFILE.topSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-[#D4C698]/18 bg-[#14120C]/80 px-3 py-1 font-code text-xs text-[#D4C698]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </BlurFade>

          {/* Right 61.8% — 2D Animated Dot Portrait (Zero Raw <img>) */}
          <div className="glass-obsidian relative overflow-hidden rounded-3xl border border-[#D4C698]/18 p-4 sm:p-6">
            <BorderBeam
              size={140}
              duration={10}
              colorFrom="#D4AF37"
              colorTo="#46B1B8"
            />

            {/* Top telemetry bar */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-[#D4C698]/12 pb-3">
              <div className="flex items-center gap-2.5">
                <Sparkles className="size-3.5 text-[#D4AF37]" />
                <span className="font-code text-xs text-[#D4C698]">
                  INTERACTIVE PORTRAIT · {scrollPct}%
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setScatterNonce((n) => n + 1)}
                  disabled={mode !== "dots"}
                  tabIndex={mode === "dots" ? 0 : -1}
                  aria-hidden={mode !== "dots"}
                  title="Ripple dot particles"
                  className={cn(
                    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D4C698]/20 px-3 py-1 font-code text-xs font-medium text-[#D4C698] transition-[opacity,color,border-color] duration-200 hover:border-[#46B1B8] hover:text-[#46B1B8]",
                    mode === "dots"
                      ? "cursor-pointer opacity-100"
                      : "pointer-events-none opacity-0"
                  )}
                >
                  <RefreshCw className="size-3" />
                  <span className="hidden sm:inline">Pulse</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode("dots")}
                  className={cn(
                    "cursor-pointer whitespace-nowrap rounded-full border px-3.5 py-1 font-code text-xs font-medium transition-colors",
                    mode === "dots"
                      ? "border-[#D4AF37] bg-[#D4AF37] text-[#0B0A07] shadow-[0_0_16px_rgba(212,175,55,0.28)]"
                      : "border-[#D4C698]/20 text-[#ADA488] hover:text-[#F8F6F0]"
                  )}
                >
                  2D Dots
                </button>
                <button
                  type="button"
                  onClick={() => setMode("dither")}
                  className={cn(
                    "cursor-pointer whitespace-nowrap rounded-full border px-3.5 py-1 font-code text-xs font-medium transition-colors",
                    mode === "dither"
                      ? "border-[#D4AF37] bg-[#D4AF37] text-[#0B0A07] shadow-[0_0_16px_rgba(212,175,55,0.28)]"
                      : "border-[#D4C698]/20 text-[#ADA488] hover:text-[#F8F6F0]"
                  )}
                >
                  Bayer Dither
                </button>
              </div>
            </div>

            {/* Viewport — keep both 2D Dots & Bayer Dither mounted so toggle is instant */}
            <div className="relative mx-auto aspect-square max-h-[460px] w-full overflow-hidden rounded-2xl bg-[#0B0A07]/90">
              <div
                className={cn(
                  "absolute inset-0 transition-opacity duration-300",
                  mode === "dots"
                    ? "opacity-100"
                    : "pointer-events-none opacity-0"
                )}
              >
                <DotPortraitCanvas
                  assemblyProgressRef={assemblyProgressRef}
                  scatterNonce={scatterNonce}
                />
              </div>

              <div
                className={cn(
                  "absolute inset-0 transition-opacity duration-300 [mask-image:radial-gradient(ellipse_74%_80%_at_50%_54%,#000_58%,transparent_98%)]",
                  mode === "dither"
                    ? "opacity-100"
                    : "pointer-events-none opacity-0"
                )}
              >
                <Dither
                  src={portraitSrc}
                  dotSize={3}
                  matrix={8}
                  intensity={0.92}
                  interactive
                  colors={[
                    "#0B0A07",
                    "#302B1A",
                    "#836C22",
                    "#D4AF37",
                    "#F8F6F0",
                  ]}
                  className="h-full w-full"
                />
              </div>

              <div className="pointer-events-none absolute inset-x-4 bottom-3 flex flex-wrap items-center justify-between gap-2 font-code text-[11px] text-[#E6DCBD]">
                <span className="rounded-full border border-[#D4C698]/15 bg-[#0B0A07]/80 px-2.5 py-0.5 backdrop-blur-sm">
                  Move pointer to ripple dots
                </span>
                <span className="rounded-full border border-[#D4C698]/15 bg-[#0B0A07]/80 px-2.5 py-0.5 backdrop-blur-sm">
                  PARTICLE &amp; DITHER STUDY
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
