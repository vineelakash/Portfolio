import { useRef, useState } from "react"
import { CheckCircle2, ChevronRight, Layers } from "lucide-react"
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap"
import { DotPattern } from "@/components/ui/dot-pattern"
import {
  CAPABILITY_PILLARS,
  PORTFOLIO_PROFILE,
} from "@/data/portfolioData"
import { cn } from "@/lib/utils"

const THESIS_WORDS: { text: string; accent?: boolean }[] = [
  { text: "“The" },
  { text: "future" },
  { text: "belongs" },
  { text: "to" },
  { text: "the" },
  { text: "competent.", accent: true },
  { text: "It" },
  { text: "belongs" },
  { text: "to" },
  { text: "those" },
  { text: "who" },
  { text: "are" },
  { text: "very,", accent: true },
  { text: "very", accent: true },
  { text: "good", accent: true },
  { text: "at" },
  { text: "what", accent: true },
  { text: "they", accent: true },
  { text: "do.”", accent: true },
]

export function CraftAndLeadershipSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const thesisRef = useRef<HTMLDivElement>(null)
  const pinnedDeckRef = useRef<HTMLDivElement>(null)
  const [activeCardIdx, setActiveCardIdx] = useState(0)
  const [mobileOpenIdx, setMobileOpenIdx] = useState(0)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      // 1. Word-by-word scroll thesis reveal (all motion-enabled viewports)
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".thesis-word",
          { opacity: 0.16, y: 10 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.07,
            ease: "none",
            scrollTrigger: {
              trigger: thesisRef.current,
              start: "top 82%",
              end: "bottom 46%",
              scrub: 0.45,
            },
          }
        )
      })

      // 2. Desktop Pinned Pure-2D Poker Deck Choreography
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>(".poker-card-item")
        const backs = gsap.utils.toArray<HTMLElement>(".poker-card-back")
        const faces = gsap.utils.toArray<HTMLElement>(".poker-card-face")
        const sides = gsap.utils.toArray<HTMLElement>(".poker-side-panel")

        // Stack all 4 cards face-down inside the 2D deck at bottom-left
        cards.forEach((card, i) => {
          gsap.set(card, {
            x: i * -5,
            y: i * 5,
            rotation: (i - 1.5) * 1.4,
            scale: 0.9,
            scaleX: 1,
            autoAlpha: 1,
            zIndex: 10 + (cards.length - i),
          })
          gsap.set(backs[i], { autoAlpha: 1 })
          gsap.set(faces[i], { autoAlpha: 0 })
          gsap.set(sides[i], { autoAlpha: 0, x: 26 })
        })

        const tl = gsap.timeline({
          scrollTrigger: {
            id: "poker-deck",
            trigger: pinnedDeckRef.current,
            pin: true,
            pinSpacing: true,
            start: "top 12%",
            end: "+=2600",
            scrub: 0.65,
            anticipatePin: 1,
            onUpdate: (self) => {
              const idx = Math.min(
                CAPABILITY_PILLARS.length - 1,
                Math.floor(self.progress * CAPABILITY_PILLARS.length)
              )
              setActiveCardIdx(idx)
            },
          },
        })

        CAPABILITY_PILLARS.forEach((_, i) => {
          const t = i * 1.0
          const card = cards[i]
          const back = backs[i]
          const face = faces[i]
          const side = sides[i]

          // Bring current card to top layer and pick it up from the 2D deck
          tl.set(card, { zIndex: 40 + i }, t)
            .to(
              card,
              {
                x: 112,
                y: -18,
                rotation: 0,
                scale: 1,
                duration: 0.16,
                ease: "power2.out",
              },
              t
            )
            // Pure 2D flat flip (scaleX 1 -> 0 -> 1) naming the skill & KPI
            .to(
              card,
              {
                scaleX: 0,
                duration: 0.11,
                ease: "power1.in",
              },
              t + 0.15
            )
            .set(back, { autoAlpha: 0 }, t + 0.26)
            .set(face, { autoAlpha: 1 }, t + 0.26)
            .to(
              card,
              {
                scaleX: 1,
                duration: 0.12,
                ease: "power1.out",
              },
              t + 0.26
            )
            // After naming the skill, open the side explanation panel
            .to(
              side,
              {
                autoAlpha: 1,
                x: 0,
                duration: 0.16,
                ease: "power2.out",
              },
              t + 0.36
            )
            // Hold briefly while user reads, then close the side panel & tuck card aside
            .to(
              side,
              {
                autoAlpha: 0,
                x: 22,
                duration: 0.16,
                ease: "power2.in",
              },
              t + 0.76
            )
            .to(
              card,
              {
                x: -14 + i * 10,
                y: -48 + i * 6,
                rotation: -5 + i * 2,
                scale: 0.64,
                autoAlpha: 0.28,
                zIndex: 5 + i,
                duration: 0.18,
                ease: "power2.inOut",
              },
              t + 0.78
            )
        })
      })

      // Reduced-motion desktop fallback: show active card face & explanation cleanly
      mm.add("(min-width: 768px) and (prefers-reduced-motion: reduce)", () => {
        const cards = gsap.utils.toArray<HTMLElement>(".poker-card-item")
        const backs = gsap.utils.toArray<HTMLElement>(".poker-card-back")
        const faces = gsap.utils.toArray<HTMLElement>(".poker-card-face")
        const sides = gsap.utils.toArray<HTMLElement>(".poker-side-panel")
        cards.forEach((c, i) => {
          gsap.set(c, { x: 112, y: -18, scale: 1, autoAlpha: i === 0 ? 1 : 0 })
          gsap.set(backs[i], { autoAlpha: 0 })
          gsap.set(faces[i], { autoAlpha: 1 })
          gsap.set(sides[i], { x: 0, autoAlpha: i === 0 ? 1 : 0 })
        })
      })

      // 3. Mobile 2D Card Draw + Flip on Enter (No Pinning on <768px)
      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".mobile-poker-card").forEach((el) => {
          gsap.fromTo(
            el,
            { x: -16, autoAlpha: 0.08, scaleX: 0.94 },
            {
              x: 0,
              autoAlpha: 1,
              scaleX: 1,
              duration: 0.45,
              ease: "power2.out",
              clearProps: "transform,opacity,visibility",
              scrollTrigger: {
                trigger: el,
                start: "top 99%",
                once: true,
              },
            }
          )
        })
      })
    },
    { scope: sectionRef }
  )

  const handleJumpToCard = (idx: number) => {
    const st = ScrollTrigger.getById("poker-deck")
    if (!st) return
    // Jump cleanly to the open-explanation plateau for Card idx
    const targetProgress = (idx + 0.54) / CAPABILITY_PILLARS.length
    const targetY = st.start + targetProgress * (st.end - st.start)
    window.scrollTo({ top: targetY, behavior: "smooth" })
  }

  return (
    <section
      id="craft"
      ref={sectionRef}
      className="relative z-10 py-24 sm:py-32"
      aria-label="Engineering, Product Management, Soft Skills and Company Building"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Scroll-Scrubbed Minimalist Thesis */}
        <div ref={thesisRef} className="mx-auto mb-16 max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#D4C698]/20 bg-[#14120C]/80 px-3.5 py-1 text-xs font-medium tracking-wider text-[#D4C698] uppercase">
            <span className="size-1.5 rounded-full bg-[#D4AF37]" />
            <span>03 · Crafts to Create</span>
          </div>

          <p className="text-3xl leading-[1.22] font-bold tracking-[-0.03em] sm:text-4xl lg:text-5xl">
            {THESIS_WORDS.map((word, idx) => (
              <span key={`${word.text}-${idx}`}>
                <span
                  className={`thesis-word inline-block ${
                    word.accent
                      ? "font-serif-accent font-semibold text-[#D4AF37]"
                      : "text-[#F8F6F0]"
                  }`}
                >
                  {word.text}
                </span>
                {idx < THESIS_WORDS.length - 1 ? " " : null}
              </span>
            ))}
          </p>
          <p className="thesis-word mt-4 font-serif-accent text-lg text-[#D4AF37]/90 italic sm:text-xl">
            — Brian Tracy
          </p>
        </div>

        {/* DESKTOP: Pure 2D Pinned Poker-Card Deck + Side Explanation Stage */}
        <div
          ref={pinnedDeckRef}
          className="hidden md:block"
        >
          <div className="glass-obsidian relative overflow-hidden rounded-3xl border border-[#D4C698]/20 p-7 lg:p-9">
            {/* Stage Top Header */}
            <div className="mb-7 flex items-center justify-between border-b border-[#D4C698]/14 pb-4">
              <div className="flex items-center gap-3">
                <Layers className="size-4 text-[#D4AF37]" />
                <span className="font-code text-xs tracking-wider text-[#D4C698] uppercase">
                  CORE STRENGTHS ·{" "}
                  {String(activeCardIdx + 1).padStart(2, "0")} /{" "}
                  {String(CAPABILITY_PILLARS.length).padStart(2, "0")}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {CAPABILITY_PILLARS.map((card, idx) => (
                  <button
                    key={card.index}
                    type="button"
                    onClick={() => handleJumpToCard(idx)}
                    className={cn(
                      "cursor-pointer whitespace-nowrap rounded-full border px-3.5 py-1 font-code text-xs font-semibold transition-colors",
                      activeCardIdx === idx
                        ? "border-[#D4AF37] bg-[#D4AF37] text-[#0B0A07] shadow-[0_0_16px_rgba(212,175,55,0.28)]"
                        : "border-[#D4C698]/20 text-[#ADA488] hover:border-[#D4AF37]/50 hover:text-[#F8F6F0]"
                    )}
                  >
                    {card.rank}
                    {card.suit}
                  </button>
                ))}
              </div>
            </div>

            {/* Pure 2D Two-Column Deal & Explain Stage */}
            <div className="grid min-h-[400px] items-center gap-8 lg:grid-cols-[0.95fr_1.15fr]">
              {/* Left — 2D Poker Deck + Drawn Card Slot */}
              <div className="relative flex h-[380px] items-center justify-start">
                {/* Base Deck Tray Outline aligned to header edge */}
                <div className="pointer-events-none absolute bottom-5 left-0 h-[290px] w-[225px] rounded-2xl border border-dashed border-[#D4C698]/20 bg-[#0B0A07]/60">
                  <span className="absolute bottom-3 left-4 font-code text-[10px] font-medium tracking-widest text-[#ADA488] uppercase">
                    Strength Deck
                  </span>
                </div>

                {/* 4 Pure 2D Poker Cards */}
                {CAPABILITY_PILLARS.map((card) => (
                  <div
                    key={card.index}
                    className="poker-card-item absolute bottom-7 left-2 h-[300px] w-[240px] select-none"
                  >
                    {/* Card Back (Visible while in deck) */}
                    <div className="poker-card-back absolute inset-0 overflow-hidden rounded-2xl border border-[#D4AF37]/45 bg-[#12100B] p-3 shadow-[0_18px_40px_rgba(12,9,4,0.7)]">
                      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl border border-[#D4AF37]/25 bg-[#0B0A07]">
                        <DotPattern
                          width={16}
                          height={16}
                          cr={1.1}
                          className="text-[#D4AF37]/30"
                        />
                        <div className="relative flex size-14 items-center justify-center rounded-full border border-[#D4AF37]/55 bg-[#14120C] font-code text-sm font-bold text-[#D4AF37]">
                          VC
                        </div>
                      </div>
                    </div>

                    {/* Card Face (Revealed after 2D flip — Names the Skill & KPI) */}
                    <div className="poker-card-face absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#D4AF37]/65 bg-[#14120C] p-5 shadow-[0_22px_50px_rgba(12,9,4,0.78)]">
                      {/* Top-Left Corner Pip */}
                      <div className="flex items-start justify-between">
                        <div className="leading-none">
                          <span className="block font-code text-lg font-bold text-[#D4AF37]">
                            {card.rank}
                          </span>
                          <span className="block text-sm text-[#D4AF37]">
                            {card.suit}
                          </span>
                        </div>
                        <span className="rounded-full border border-[#46B1B8]/40 bg-[#46B1B8]/10 px-2.5 py-0.5 font-code text-[10px] text-[#46B1B8]">
                          {card.kpi}
                        </span>
                      </div>

                      {/* Center Skill Name */}
                      <div className="my-auto space-y-2">
                        <span className="block font-code text-[10px] tracking-widest text-[#D4C698] uppercase">
                          {card.eyebrow}
                        </span>
                        <h3 className="text-xl leading-tight font-bold tracking-[-0.02em] text-[#F8F6F0]">
                          {card.title}
                        </h3>
                      </div>

                      {/* Bottom-Right Mirrored 2D Corner Pip */}
                      <div className="flex items-end justify-between border-t border-[#D4C698]/14 pt-2.5">
                        <span className="font-code text-[10px] text-[#ADA488]">
                          SKILL {card.index}
                        </span>
                        <div className="rotate-180 leading-none">
                          <span className="block font-code text-lg font-bold text-[#D4AF37]">
                            {card.rank}
                          </span>
                          <span className="block text-sm text-[#D4AF37]">
                            {card.suit}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Right — Side Explanation Panels (Open after naming skill, then close) */}
              <div className="relative flex min-h-[300px] items-center">
                {/* Quiet ambient backdrop guide */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-2xl border border-[#D4C698]/10 bg-[#0B0A07]/45">
                  <span className="font-code text-xs tracking-wider text-[#ADA488]/60 uppercase">
                    Scroll to draw &amp; explain next card
                  </span>
                </div>

                {CAPABILITY_PILLARS.map((card) => (
                  <div
                    key={card.index}
                    className="poker-side-panel absolute inset-0 flex flex-col justify-center rounded-2xl border border-[#D4C698]/22 bg-[#14120C] p-7 shadow-[0_18px_50px_rgba(12,9,4,0.68)]"
                  >
                    <div className="mb-4 flex items-center justify-between border-b border-[#D4C698]/12 pb-3">
                      <span className="font-code text-xs tracking-wider text-[#D4AF37] uppercase">
                        {card.rank}
                        {card.suit} · {card.eyebrow}
                      </span>
                      <span className="rounded-full border border-[#46B1B8]/35 bg-[#46B1B8]/10 px-3 py-0.5 font-code text-[11px] text-[#46B1B8]">
                        {card.kpi}
                      </span>
                    </div>

                    <h4 className="mb-3 text-2xl font-bold tracking-[-0.02em] text-[#F8F6F0]">
                      {card.title}
                    </h4>

                    <p className="mb-5 text-sm leading-relaxed text-[#E6DCBD]/90">
                      {card.summary}
                    </p>

                    <ul className="space-y-2 border-t border-[#D4C698]/14 pt-4">
                      {card.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-center gap-2.5 text-xs font-medium text-[#D4C698]"
                        >
                          <CheckCircle2 className="size-3.5 shrink-0 text-[#46B1B8]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* MOBILE (<768px): Pure 2D Dealt Cards + Expand/Close Explanation */}
        <div className="space-y-4 md:hidden">
          {CAPABILITY_PILLARS.map((card, idx) => {
            const isOpen = mobileOpenIdx === idx
            return (
              <div
                key={card.index}
                className="mobile-poker-card glass-obsidian overflow-hidden rounded-2xl border border-[#D4C698]/22 p-5"
              >
                <button
                  type="button"
                  onClick={() => setMobileOpenIdx(isOpen ? -1 : idx)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-11 shrink-0 flex-col items-center justify-center rounded-xl border border-[#D4AF37]/50 bg-[#0B0A07] font-code text-xs font-bold text-[#D4AF37]">
                      <span>{card.rank}</span>
                      <span>{card.suit}</span>
                    </div>
                    <div>
                      <span className="block font-code text-[10px] text-[#46B1B8] uppercase">
                        {card.kpi}
                      </span>
                      <h3 className="text-base font-bold text-[#F8F6F0]">
                        {card.title}
                      </h3>
                    </div>
                  </div>
                  <ChevronRight
                    className={cn(
                      "size-4 shrink-0 text-[#D4AF37] transition-transform",
                      isOpen && "rotate-90"
                    )}
                  />
                </button>

                {isOpen && (
                  <div className="mt-4 space-y-3 border-t border-[#D4C698]/14 pt-4">
                    <p className="text-xs leading-relaxed text-[#E6DCBD]/90">
                      {card.summary}
                    </p>
                    <ul className="space-y-1.5">
                      {card.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-center gap-2 text-xs text-[#D4C698]"
                        >
                          <CheckCircle2 className="size-3.5 shrink-0 text-[#46B1B8]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* VineelTech Implementation Scope Strip */}
        <div className="glass-obsidian mt-10 rounded-3xl border border-[#D4C698]/16 p-6 sm:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <span className="font-code text-xs tracking-wider text-[#D4C698] uppercase">
              How Agents Support Human Teams
            </span>
            <span className="font-code text-xs text-[#ADA488]">
              Shared Context · Reliable Output
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PORTFOLIO_PROFILE.teamCapabilities.map((item) => (
              <div
                key={item}
                className="rounded-xl border border-[#D4C698]/12 bg-[#0B0A07]/75 px-3.5 py-2.5 text-xs font-medium text-[#E6DCBD]"
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
