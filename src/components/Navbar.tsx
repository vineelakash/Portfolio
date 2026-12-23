import { ArrowUpRight, Volume2, VolumeX } from "lucide-react"
import { ScrollProgress } from "@/components/ui/scroll-progress"
import { PORTFOLIO_PROFILE } from "@/data/portfolioData"
import { cn } from "@/lib/utils"

const NAV_LINKS = [
  { href: "#portrait", label: "About" },
  { href: "#ai-office", label: "AI Office" },
  { href: "#craft", label: "Crafts to Create" },
  { href: "#interests", label: "Library" },
]

interface NavbarProps {
  visible?: boolean
  soundEnabled?: boolean
  onToggleSound?: () => void
}

export function Navbar({
  visible = true,
  soundEnabled = false,
  onToggleSound,
}: NavbarProps) {
  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-500",
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none -translate-y-4 opacity-0"
      )}
    >
      <ScrollProgress className="h-[2px] bg-linear-to-r from-[#D4AF37] via-[#D4C698] to-[#46B1B8]" />

      <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Primary navigation"
          className="glass-obsidian flex items-center justify-between rounded-full border border-[#D4C698]/16 px-4 py-2.5 sm:px-6"
        >
          <a
            href="#top"
            className="flex items-center gap-2.5 text-sm font-bold tracking-[-0.02em] text-[#F8F6F0]"
          >
            <span className="flex size-6 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 font-code text-[11px] font-semibold text-[#D4AF37]">
              {PORTFOLIO_PROFILE.monogram}
            </span>
            <span>{PORTFOLIO_PROFILE.shortName}</span>
            <span className="hidden font-code text-[11px] font-normal text-[#ADA488] sm:inline">
              / {PORTFOLIO_PROFILE.navSubtitle}
            </span>
          </a>

          <div className="hidden items-center gap-6 md:flex">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-xs font-medium tracking-wide text-[#ADA488] transition-colors hover:text-[#D4AF37]"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {onToggleSound && (
              <button
                type="button"
                onClick={onToggleSound}
                aria-label={
                  soundEnabled
                    ? "Mute background sound"
                    : "Play background sound"
                }
                aria-pressed={soundEnabled}
                className={cn(
                  "inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1.5 font-code text-xs transition-colors sm:px-3 md:min-w-[88px]",
                  soundEnabled
                    ? "border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#D4AF37] shadow-[0_0_14px_rgba(212,175,55,0.22)]"
                    : "border-[#D4C698]/22 text-[#ADA488] hover:border-[#D4AF37]/50 hover:text-[#F8F6F0]"
                )}
              >
                {soundEnabled ? (
                  <Volume2 className="size-3.5" />
                ) : (
                  <VolumeX className="size-3.5" />
                )}
                <span className="hidden md:inline">
                  {soundEnabled ? "Sound" : "Muted"}
                </span>
              </button>
            )}

            <a
              href="#contact"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D4AF37]/45 bg-[#1B160C] px-3.5 py-1.5 font-code text-xs font-medium text-[#D4AF37] transition-[background-color,border-color,color,box-shadow] duration-200 hover:border-[#D4AF37] hover:bg-[#2B2212] hover:text-[#F8F6F0] hover:shadow-[0_0_18px_rgba(212,175,55,0.28)]"
            >
              <span>Connect</span>
              <ArrowUpRight className="size-3.5" />
            </a>
          </div>
        </nav>
      </div>
    </header>
  )
}
