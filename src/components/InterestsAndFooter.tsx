import { useEffect, useRef, useState } from "react"
import { motion } from "motion/react"
import {
  BookOpen,
  ChevronDown,
  Clapperboard,
  Code2,
  Disc3,
  ExternalLink,
  Mail,
  Phone,
  X,
} from "lucide-react"
import Magnet from "@/components/Magnet"
import { NumberedBookcase2D } from "@/components/NumberedBookcase2D"
import {
  BEYOND_CODE_SHELF,
  PORTFOLIO_PROFILE,
  type ShelfCategory,
  type ShelfItem,
} from "@/data/portfolioData"
import { cn } from "@/lib/utils"

const SHELF_COLUMNS: {
  key: ShelfCategory
  title: string
  icon: typeof BookOpen
  items: ShelfItem[]
}[] = [
  {
    key: "book",
    title: "Books",
    icon: BookOpen,
    items: BEYOND_CODE_SHELF.books,
  },
  {
    key: "movie",
    title: "Movies",
    icon: Clapperboard,
    items: BEYOND_CODE_SHELF.movies,
  },
  {
    key: "artist",
    title: "Artists",
    icon: Disc3,
    items: BEYOND_CODE_SHELF.artists,
  },
]

const CREATOR_LABEL: Record<ShelfCategory, string> = {
  book: "Author",
  movie: "Filmmaker",
  artist: "Artist",
}

const CATEGORY_ICON: Record<ShelfCategory, typeof BookOpen> = {
  book: BookOpen,
  movie: Clapperboard,
  artist: Disc3,
}

export function InterestsAndFooter() {
  const sectionRef = useRef<HTMLElement>(null)
  const sidebarRef = useRef<HTMLElement>(null)
  const [selectedItem, setSelectedItem] = useState<ShelfItem | null>(null)
  const [templateOpen, setTemplateOpen] = useState(false)

  const handleSelectItem = (item: ShelfItem) => {
    setSelectedItem((prev) => (prev?.id === item.id ? null : item))
  }

  useEffect(() => {
    if (!selectedItem || window.innerWidth >= 1024) return
    const t = window.setTimeout(() => {
      sidebarRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
    }, 100)
    return () => window.clearTimeout(t)
  }, [selectedItem])

  return (
    <>
      {/* 04 · Beyond Code — Personal Library Shelf & Quote Card */}
      <section
        id="interests"
        ref={sectionRef}
        className="relative z-10 py-24 sm:py-32"
        aria-label="Books, Movies and Music Artists Collection"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D4C698]/20 bg-[#14120C]/80 px-3.5 py-1 text-xs font-medium tracking-wider text-[#D4C698] uppercase">
                <span className="size-1.5 rounded-full bg-[#46B1B8]" />
                <span>04 · Beyond Code</span>
              </div>

              <h2 className="text-3xl font-bold tracking-[-0.03em] text-[#F8F6F0] sm:text-5xl">
                Stories, cinema &amp; sounds{" "}
                <span className="font-serif-accent font-semibold text-[#D4AF37]">
                  I keep coming back to.
                </span>
              </h2>
              <p className="text-sm leading-relaxed text-[#E6DCBD]/85 sm:text-base">
                Away from work, I spend my time reading nonfiction on people and
                decision-making, rewatching films about grit and character, and
                listening to artists with unmistakable voice. Tap any number to
                read a line that stayed with me.
              </p>
            </div>

            <span className="self-start rounded-full border border-[#D4C698]/18 bg-[#14120C]/75 px-3.5 py-1.5 font-code text-[11px] text-[#ADA488]">
              Pick a title →
            </span>
          </div>

          {/* Persistent Split: Shelf Left · Story & Quote Right */}
          <div className="grid items-start gap-6 lg:grid-cols-[400px_minmax(0,1fr)]">
            {/* Stationary Bookcase */}
            <div
              data-testid="stable-bookcases"
              className="glass-obsidian min-w-0 w-full rounded-3xl border border-[#D4C698]/20 p-3.5 sm:p-4"
            >
              <NumberedBookcase2D
                shelves={SHELF_COLUMNS}
                selectedId={selectedItem?.id ?? null}
                onSelectItem={handleSelectItem}
              />
            </div>

            {/* Large Revealing Card on the Right */}
            <aside
              ref={sidebarRef}
              aria-label="Selected shelf item details"
              className="glass-obsidian relative min-w-0 w-full overflow-hidden rounded-3xl border border-[#D4AF37]/35 p-5 shadow-[0_24px_70px_rgba(12,9,4,0.78)] sm:p-7 lg:sticky lg:top-24"
            >
              {selectedItem ? (
                <motion.div
                  key={selectedItem.id}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  {(() => {
                    const CategoryIcon = CATEGORY_ICON[selectedItem.category]
                    return (
                      <>
                        {/* Card Eyebrow Bar */}
                        <div className="mb-5 flex items-center justify-between gap-2 border-b border-[#D4C698]/14 pb-3">
                          <span className="inline-flex items-center gap-2 truncate font-code text-[11px] tracking-wider text-[#D4AF37] uppercase">
                            <CategoryIcon className="size-3.5 shrink-0 text-[#46B1B8]" />
                            <span>
                              {selectedItem.category} · NO.0
                              {selectedItem.slotNumber}
                            </span>
                          </span>

                          <button
                            type="button"
                            onClick={() => setSelectedItem(null)}
                            aria-label="Close shelf sidebar"
                            className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#D4C698]/25 text-[#ADA488] transition-colors hover:border-[#D4AF37] hover:text-[#F8F6F0]"
                          >
                            <X className="size-3.5" />
                          </button>
                        </div>

                        {/* Top Band: Full-Color Image (Left) + Title, Genre & Links (Next to Image) */}
                        <div className="grid items-start gap-6 sm:grid-cols-[225px_minmax(0,1fr)]">
                          {/* Image + Author / Filmmaker / Artist Directly Below It */}
                          <div className="min-w-0">
                            <div className="flex aspect-[4/4.4] max-h-[260px] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#0B0A07] p-2 ring-1 ring-[#D4C698]/20">
                              <img
                                src={selectedItem.imageUrl}
                                alt={selectedItem.title}
                                className="h-full w-full rounded-xl object-contain"
                              />
                            </div>

                            {/* Below Image: Author / Artist Name / Filmmaker */}
                            <div className="mt-3 border-t border-[#D4C698]/14 pt-2.5">
                              <span className="block font-code text-[10px] tracking-[0.2em] text-[#ADA488] uppercase">
                                {CREATOR_LABEL[selectedItem.category]}
                              </span>
                              <p className="mt-0.5 text-sm font-semibold text-[#F8F6F0]">
                                {selectedItem.category === "artist"
                                  ? `${selectedItem.title} · ${selectedItem.creator}`
                                  : selectedItem.creator}
                              </p>
                            </div>
                          </div>

                          {/* Next to Image: Title, Genre & Direct Links */}
                          <div className="min-w-0 flex flex-col justify-between space-y-5">
                            <div className="space-y-3">
                              <span className="inline-block rounded-full border border-[#46B1B8]/35 bg-[#46B1B8]/10 px-3 py-0.5 font-code text-[11px] text-[#46B1B8]">
                                {selectedItem.genre}
                              </span>

                              <h3 className="text-2xl leading-tight font-bold tracking-[-0.025em] text-[#F8F6F0] sm:text-3xl">
                                {selectedItem.title}
                              </h3>
                            </div>

                            <div className="space-y-2.5 border-t border-[#D4C698]/14 pt-4">
                              <span className="block font-code text-[10px] tracking-[0.2em] text-[#ADA488] uppercase">
                                Direct Links
                              </span>
                              <div className="flex flex-wrap gap-2.5">
                                {selectedItem.links.map((link) => (
                                  <a
                                    key={link.label}
                                    href={link.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={cn(
                                      "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 font-code text-xs font-semibold transition-[background-color,border-color,box-shadow] duration-200",
                                      link.variant === "secondary"
                                        ? "border border-[#D4C698]/30 bg-[#120F0A] text-[#F8F6F0] hover:border-[#46B1B8] hover:bg-[#192021]"
                                        : "bg-[#D4AF37] text-[#0B0A07] hover:bg-[#EED376] hover:shadow-[0_8px_22px_rgba(212,175,55,0.3)]"
                                    )}
                                  >
                                    <span>{link.label}</span>
                                    <ExternalLink className="size-3.5" />
                                  </a>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Bottom Quote Band: Hanging Quote Punctuation & Clean Vertical Left Edge */}
                        <div className="mt-6 border-t border-[#D4C698]/14 pt-5">
                          <blockquote className="hanging-quote border-l-2 border-[#D4AF37]/60 pl-5 font-serif-accent text-lg leading-relaxed italic text-[#E6DCBD] sm:text-xl">
                            &ldquo;{selectedItem.oneLiner}&rdquo;
                          </blockquote>
                        </div>
                      </>
                    )
                  })()}
                </motion.div>
              ) : (
                <div className="flex min-h-[395px] flex-col justify-between py-2">
                  <div>
                    <span className="font-code text-[11px] tracking-[0.2em] text-[#D4AF37] uppercase">
                      What Shapes My Taste
                    </span>
                    <h3 className="mt-2.5 text-2xl font-bold tracking-[-0.02em] text-[#F8F6F0] sm:text-3xl">
                      Pick anything on the{" "}
                      <span className="font-serif-accent text-[#D4AF37]">
                        shelf
                      </span>
                    </h3>
                    <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#E6DCBD]/80 sm:text-base">
                      I love practical nonfiction about mindset and empathy,
                      cinema driven by sharp dialogue, and music artists who
                      pour late-night focus into every track. Tap any volume on
                      the left to read an actual quote, movie dialogue, or
                      interview line I revisit.
                    </p>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#D4C698]/14 pt-5 sm:grid-cols-3">
                    {SHELF_COLUMNS.map((col) => {
                      const Icon = col.icon
                      return (
                        <button
                          key={col.key}
                          type="button"
                          onClick={() => setSelectedItem(col.items[0])}
                          className="flex cursor-pointer flex-col items-start gap-1.5 rounded-xl border border-[#D4C698]/16 bg-[#0B0A07]/60 p-3 text-left transition-colors hover:border-[#D4AF37]/50"
                        >
                          <Icon className="size-4 text-[#D4AF37]" />
                          <span className="font-code text-xs font-semibold text-[#F8F6F0]">
                            {col.title}
                          </span>
                          <span className="font-code text-[10px] font-medium whitespace-nowrap text-[#46B1B8]">
                            Open top pick →
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>

      {/* 05 · Minimalist Contact & Template Guide Footer */}
      <footer
        id="contact"
        className="relative z-10 border-t border-[#D4C698]/14 pt-20 pb-14"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-xl space-y-3">
              <p className="font-code text-xs tracking-wider text-[#D4AF37] uppercase">
                Let&apos;s build a virtual office
              </p>
              <h2 className="text-3xl font-bold tracking-[-0.03em] text-[#F8F6F0] sm:text-4xl">
                Exploring AI automation, CX optimization, or{" "}
                <span className="font-serif-accent text-[#D4AF37]">
                  product collaboration?
                </span>
              </h2>
            </div>

            {/* Theme-Matched Android/Apple Squircle App Icons (Zero Text / Zero Numbers) */}
            <div
              className="flex flex-wrap items-center gap-3.5"
              aria-label="Direct contact app links"
            >
              <Magnet padding={30} magnetStrength={3.5}>
                <a
                  href={`mailto:${PORTFOLIO_PROFILE.contact.email}`}
                  aria-label="Email"
                  title="Email"
                  className="inline-flex size-13 items-center justify-center rounded-[15px] border border-[#D4AF37]/65 bg-[#D4AF37] text-[#0B0A07] shadow-[0_12px_28px_rgba(212,175,55,0.34),inset_0_1px_0_rgba(248,246,240,0.45)] transition-[transform,background-color,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#EED376] hover:bg-[#EED376] hover:shadow-[0_14px_32px_rgba(212,175,55,0.48),inset_0_1px_0_rgba(248,246,240,0.58)]"
                >
                  <Mail className="size-6 stroke-[2]" />
                </a>
              </Magnet>

              <a
                href={PORTFOLIO_PROFILE.contact.phoneHref}
                aria-label="Phone"
                title="Phone"
                className="inline-flex size-13 items-center justify-center rounded-[15px] border border-[#D4C698]/28 bg-[#17130D] text-[#D4AF37] shadow-[0_10px_24px_rgba(12,9,4,0.58),inset_0_1px_0_rgba(248,246,240,0.08)] transition-[transform,background-color,border-color,color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#D4AF37] hover:bg-[#2A2212] hover:text-[#F8F6F0] hover:shadow-[0_12px_28px_rgba(212,175,55,0.34)]"
              >
                <Phone className="size-6 stroke-[1.9]" />
              </a>

              <a
                href={PORTFOLIO_PROFILE.contact.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                title="LinkedIn"
                className="inline-flex size-13 items-center justify-center rounded-[15px] border border-[#D4C698]/28 bg-[#17130D] text-[#D4AF37] shadow-[0_10px_24px_rgba(12,9,4,0.58),inset_0_1px_0_rgba(248,246,240,0.08)] transition-[transform,background-color,border-color,color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#D4AF37] hover:bg-[#2A2212] hover:text-[#F8F6F0] hover:shadow-[0_12px_28px_rgba(212,175,55,0.34)]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-6 fill-current"
                  aria-hidden="true"
                >
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>

              <a
                href={PORTFOLIO_PROFILE.contact.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                title="GitHub"
                className="inline-flex size-13 items-center justify-center rounded-[15px] border border-[#D4C698]/28 bg-[#17130D] text-[#D4AF37] shadow-[0_10px_24px_rgba(12,9,4,0.58),inset_0_1px_0_rgba(248,246,240,0.08)] transition-[transform,background-color,border-color,color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#D4AF37] hover:bg-[#2A2212] hover:text-[#F8F6F0] hover:shadow-[0_12px_28px_rgba(212,175,55,0.34)]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-6 fill-current"
                  aria-hidden="true"
                >
                  <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5c.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34c-.46-1.16-1.11-1.47-1.11-1.47c-.91-.62.07-.6.07-.6c1 .07 1.53 1.03 1.53 1.03c.87 1.52 2.34 1.07 2.91.83c.09-.65.35-1.09.63-1.34c-2.22-.25-4.55-1.11-4.55-4.92c0-1.11.38-2 1.03-2.71c-.1-.25-.45-1.29.1-2.64c0 0 .84-.27 2.75 1.02c.79-.22 1.65-.33 2.5-.33s1.71.11 2.5.33c1.91-1.29 2.75-1.02 2.75-1.02c.55 1.35.2 2.39.1 2.64c.65.71 1.03 1.6 1.03 2.71c0 3.82-2.34 4.66-4.57 4.91c.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
                </svg>
              </a>

              <a
                href={PORTFOLIO_PROFILE.contact.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                title="Instagram"
                className="inline-flex size-13 items-center justify-center rounded-[15px] border border-[#D4C698]/28 bg-[#17130D] text-[#D4AF37] shadow-[0_10px_24px_rgba(12,9,4,0.58),inset_0_1px_0_rgba(248,246,240,0.08)] transition-[transform,background-color,border-color,color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#46B1B8] hover:bg-[#192223] hover:text-[#F8F6F0] hover:shadow-[0_12px_28px_rgba(70,177,184,0.32)]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-6 fill-none stroke-current"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
                  <circle cx="12" cy="12" r="4.2" />
                  <circle
                    cx="17.5"
                    cy="6.5"
                    r="1"
                    className="fill-current stroke-none"
                  />
                </svg>
              </a>
            </div>
          </div>

          {/* Collapsible Template Guide */}
          <div className="mt-14 border-t border-[#D4C698]/12 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="font-code text-xs text-[#ADA488]">
                © 2026 {PORTFOLIO_PROFILE.name} · Autonomous AI Offices &amp;
                Human-Team Systems
              </p>

              <button
                type="button"
                onClick={() => setTemplateOpen((o) => !o)}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap font-code text-xs text-[#D4C698] transition-colors hover:text-[#D4AF37]"
              >
                <Code2 className="size-3.5" />
                <span>Use as Portfolio Template</span>
                <ChevronDown
                  className={cn(
                    "size-3.5 transition-transform",
                    templateOpen && "rotate-180"
                  )}
                />
              </button>
            </div>

            {templateOpen && (
              <div className="glass-obsidian mt-4 rounded-2xl border border-[#D4C698]/18 p-5 font-code text-xs leading-relaxed text-[#E6DCBD]/85">
                <p className="mb-2 text-[#D4AF37]">
                  Template Customization Map:
                </p>
                <ul className="space-y-1.5">
                  <li>
                    1. Replace bio, skills, bot roles, books, movies, and
                    artists in{" "}
                    <code className="[overflow-wrap:anywhere] text-[#46B1B8]">
                      src/data/portfolioData.ts
                    </code>
                    .
                  </li>
                  <li>
                    2. Swap{" "}
                    <code className="[overflow-wrap:anywhere] text-[#46B1B8]">
                      src/assets/vineel-portrait.jpg
                    </code>{" "}
                    to render any face automatically as 2D interactive dots.
                  </li>
                  <li>
                    3. Adjust Golden Ratio base tokens in{" "}
                    <code className="[overflow-wrap:anywhere] text-[#46B1B8]">
                      src/index.css
                    </code>{" "}
                    and Three.js accent colors in{" "}
                    <code className="[overflow-wrap:anywhere] text-[#46B1B8]">
                      src/components/three/SpatialEnvironment3D.tsx
                    </code>
                    .
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </footer>
    </>
  )
}
