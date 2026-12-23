import { useRef } from "react"
import { ArrowDown, ArrowRight } from "lucide-react"
import { gsap, useGSAP } from "@/lib/gsap"
import Magnet from "@/components/Magnet"
import { ShimmerButton } from "@/components/ui/shimmer-button"
import { PORTFOLIO_PROFILE } from "@/data/portfolioData"

interface HeroSectionProps {
  entered?: boolean
}

export function HeroSection({ entered = true }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (!entered) {
          gsap.set(".hero-stagger", { y: 16, autoAlpha: 0 })
          return
        }

        gsap.fromTo(
          ".hero-stagger",
          { y: 16, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.72,
            stagger: 0.08,
            ease: "power2.out",
            clearProps: "transform,opacity,visibility",
          }
        )
      })
    },
    { scope: sectionRef, dependencies: [entered] }
  )

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative z-10 flex min-h-svh flex-col justify-center pt-28 pb-20 sm:pt-32 sm:pb-24"
      aria-label="Introduction"
    >
      <div className="hero-radial-scrim pointer-events-none absolute inset-0" />

      <div className="relative mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="hero-stagger text-4xl leading-[1.06] font-bold tracking-[-0.035em] text-[#F8F6F0] sm:text-6xl lg:text-[4.5rem]">
            <span className="block">{PORTFOLIO_PROFILE.heroLead}</span>
            <span className="font-serif-accent mt-1 block font-semibold text-[#D4AF37]">
              {PORTFOLIO_PROFILE.heroEmphasis}
            </span>
          </h1>

          <p className="hero-stagger mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#E6DCBD]/90 sm:text-lg">
            {PORTFOLIO_PROFILE.heroSubtitle}
          </p>

          <div className="hero-stagger mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <ShimmerButton
              type="button"
              onClick={() => scrollToSection("portrait")}
              background="rgba(20, 18, 12, 0.94)"
              shimmerColor="#D4AF37"
              className="whitespace-nowrap border-[#D4AF37]/40 px-5 py-3 text-xs font-semibold text-[#F8F6F0] transition-[border-color,box-shadow] duration-200 hover:border-[#D4AF37] hover:shadow-[0_12px_30px_rgba(212,175,55,0.24)] sm:px-7 sm:py-3.5 sm:text-sm"
            >
              <span className="flex items-center gap-2 whitespace-nowrap">
                <span>Learn about me</span>
                <ArrowRight className="size-4 text-[#D4AF37]" />
              </span>
            </ShimmerButton>

            <Magnet padding={56} magnetStrength={3.5}>
              <button
                type="button"
                onClick={() => scrollToSection("ai-office")}
                className="glass-obsidian cursor-pointer whitespace-nowrap rounded-full border border-[#D4C698]/22 px-5 py-3 text-xs font-medium text-[#D4C698] transition-[background-color,border-color,color] duration-200 hover:border-[#46B1B8]/70 hover:bg-[#1E1910]/90 hover:text-[#F8F6F0] sm:px-7 sm:py-3.5 sm:text-sm"
              >
                Explore AI Office
              </button>
            </Magnet>
          </div>
        </div>

        {/* Minimalist Scroll Cue */}
        <div className="hero-stagger mt-16 flex flex-col items-center gap-2 text-center sm:mt-20">
          <span className="font-code text-[11px] tracking-[0.2em] text-[#ADA488] uppercase">
            Scroll to explore
          </span>
          <ArrowDown className="size-4 animate-bounce text-[#D4AF37]/80 motion-reduce:animate-none" />
        </div>
      </div>
    </section>
  )
}
