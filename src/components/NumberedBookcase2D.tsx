import type { ShelfCategory, ShelfItem } from "@/data/portfolioData"

export interface ShelfRowSpec {
  key: ShelfCategory
  title: string
  items: ShelfItem[]
}

interface BookVolumePalette {
  coverFill: string
  spineFill: string
  trimStroke: string
  numberColor: string
  topOffset: number
}

// Five upright 2D book tones & staggered organic heights per horizontal shelf row
const VOLUME_PALETTES: Record<1 | 2 | 3 | 4 | 5, BookVolumePalette> = {
  1: {
    coverFill: "#6B5B35",
    spineFill: "#4A3E22",
    trimStroke: "#D4AF37",
    numberColor: "#F8F6F0",
    topOffset: 4,
  },
  2: {
    coverFill: "#8D6E3F",
    spineFill: "#5C4525",
    trimStroke: "#E8CB6B",
    numberColor: "#FFFDF6",
    topOffset: 0,
  },
  3: {
    coverFill: "#7B3F2E",
    spineFill: "#52281C",
    trimStroke: "#D4AF37",
    numberColor: "#F8F6F0",
    topOffset: 7,
  },
  4: {
    coverFill: "#2C5B5F",
    spineFill: "#1C3D40",
    trimStroke: "#46B1B8",
    numberColor: "#F8F6F0",
    topOffset: 2,
  },
  5: {
    coverFill: "#5B4A38",
    spineFill: "#3B2F22",
    trimStroke: "#D4AF37",
    numberColor: "#F8F6F0",
    topOffset: 5,
  },
}

interface NumberedBookcase2DProps {
  shelves: ShelfRowSpec[]
  selectedId: string | null
  onSelectItem: (item: ShelfItem) => void
}

/**
 * Compact 3 × 5 architectural 2D wooden & gold bookcase:
 * - 3 horizontal shelves stacked vertically (Books, Movies, Artists)
 * - 5 upright numbered 2D books (1..5) resting flush on each shelf plank
 * - Zero cover images and zero floating animation on the shelf
 */
export function NumberedBookcase2D({
  shelves,
  selectedId,
  onSelectItem,
}: NumberedBookcase2DProps) {
  return (
    <div className="min-w-0 flex flex-col">
      {/* Overhead personal library header */}
      <div className="mb-2.5 flex items-center justify-between px-1">
        <span className="font-code text-[11px] font-bold tracking-[0.22em] text-[#D4AF37] uppercase">
          My Collection
        </span>
        <span className="font-code text-[10px] tracking-widest text-[#ADA488]">
          Books · Films · Music
        </span>
      </div>

      {/* Stationary 2D Walnut & Brass Cabinet */}
      <div className="relative overflow-hidden rounded-xl border border-[#8A5D38]/75 bg-gradient-to-b from-[#17110A] via-[#120D08] to-[#0E0A06] shadow-[0_22px_50px_rgba(28,16,7,0.68)] ring-1 ring-[#D4AF37]/20">
        {/* Top Wood Cornice Beam */}
        <div
          aria-hidden="true"
          className="h-3.5 border-b border-[#D4AF37]/30 bg-gradient-to-b from-[#8A5D38] via-[#664124] to-[#4A2E18]"
        />

        <div className="flex">
          {/* Left Vertical Wood Stile */}
          <div
            aria-hidden="true"
            className="w-2.5 shrink-0 border-r border-[#D4AF37]/20 bg-gradient-to-r from-[#4C2F19] via-[#754B2B] to-[#56351C]"
          />

          {/* Three Horizontal Shelf Tiers (Books, Movies, Artists) */}
          <div className="min-w-0 flex-1">
            {shelves.map((shelf, rowIdx) => (
              <div
                key={shelf.key}
                data-shelf-row={shelf.key}
                className="relative"
              >
                {/* Row Bay: 5 Numbered Upright Books Resting Flush on Shelf Plank */}
                <div className="relative grid h-[98px] grid-cols-5 items-end gap-1.5 px-2.5 pt-3 pb-0 sm:gap-2 sm:px-3">
                  {/* Subtle top recess shadow under plank above */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-black/45"
                  />

                  {shelf.items.map((item) => {
                    const isSelected = selectedId === item.id
                    const palette = VOLUME_PALETTES[item.slotNumber]
                    const yStart = palette.topOffset
                    const height = 82 - yStart

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectItem(item)}
                        aria-pressed={isSelected}
                        aria-label={`${shelf.title} book ${item.slotNumber}: ${item.title}`}
                        className="group relative flex h-full w-full cursor-pointer items-end justify-center pb-0 focus-visible:outline-2 focus-visible:outline-[#D4AF37] focus-visible:-outline-offset-2"
                      >
                        <div className="pointer-events-none flex w-full items-end justify-center">
                          <svg
                            viewBox="0 0 48 82"
                            preserveAspectRatio="xMidYMax meet"
                            className="block h-[76px] w-full max-w-[54px] sm:h-[82px]"
                            aria-hidden="true"
                          >
                            {/* Subtle ambient highlight when selected */}
                            {isSelected && (
                              <rect
                                x="2"
                                y={Math.max(0, yStart - 2)}
                                width="44"
                                height={height + 3}
                                rx="4"
                                fill="#D4AF37"
                                fillOpacity="0.16"
                              />
                            )}

                            {/* Upright 2D Book Cover Block */}
                            <rect
                              x="5"
                              y={yStart}
                              width="38"
                              height={height}
                              rx="2.5"
                              fill={palette.coverFill}
                              stroke={
                                isSelected ? "#F8F6F0" : palette.trimStroke
                              }
                              strokeWidth={isSelected ? "1.9" : "1.1"}
                            />

                            {/* Spine Edge Shading */}
                            <rect
                              x="5"
                              y={yStart}
                              width="6.5"
                              height={height}
                              rx="1.5"
                              fill={palette.spineFill}
                            />

                            {/* Top & Bottom Gold Spine Rules */}
                            <line
                              x1="14"
                              y1={yStart + 7}
                              x2="39"
                              y2={yStart + 7}
                              stroke={palette.trimStroke}
                              strokeWidth="1"
                              strokeOpacity="0.7"
                            />
                            <line
                              x1="14"
                              y1={yStart + height - 7}
                              x2="39"
                              y2={yStart + height - 7}
                              stroke={palette.trimStroke}
                              strokeWidth="1"
                              strokeOpacity="0.7"
                            />

                            {/* Planted Slot Numeral (1 - 5) with slashed-zero monospace feature */}
                            <text
                              x="26.5"
                              y={yStart + height * 0.57}
                              textAnchor="middle"
                              fill={
                                isSelected ? "#FFFDF6" : palette.numberColor
                              }
                              fontSize="19"
                              fontWeight="700"
                              fontFamily="'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
                              style={{
                                fontVariantNumeric: "slashed-zero tabular-nums",
                                fontFeatureSettings: '"zero" 1, "tnum" 1',
                              }}
                            >
                              {item.slotNumber}
                            </text>
                          </svg>
                        </div>
                      </button>
                    )
                  })}
                </div>

                {/* Horizontal Wooden Shelf Plank Labeling the Row (BOOKS / MOVIES / ARTISTS) */}
                <div
                  aria-hidden="true"
                  className="relative flex h-5 items-center justify-between border-y border-[#D4AF37]/25 bg-gradient-to-b from-[#8D5F3A] via-[#664124] to-[#432915] px-3 shadow-[0_4px_10px_rgba(28,16,7,0.7)]"
                >
                  <span className="font-code text-[10px] leading-none font-bold tracking-[0.16em] text-[#F8F6F0]/90 uppercase">
                    0{rowIdx + 1} · {shelf.title}
                  </span>
                  <span className="mx-2 h-px flex-1 bg-[#D4AF37]/25" />
                  <span className="font-code text-[10px] leading-none font-medium tracking-widest text-[#D4AF37]/90">
                    1–5
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Right Vertical Wood Stile */}
          <div
            aria-hidden="true"
            className="w-2.5 shrink-0 border-l border-[#D4AF37]/20 bg-gradient-to-l from-[#4C2F19] via-[#754B2B] to-[#56351C]"
          />
        </div>

        {/* Bottom Wood Plinth Base (Eased 3-stop gradient) */}
        <div
          aria-hidden="true"
          className="h-4 border-t border-[#D4AF37]/25 bg-gradient-to-b from-[#6A4324] via-[#4D3019] to-[#2F1C0C]"
        />
      </div>
    </div>
  )
}
