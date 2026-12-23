import { VirtualOffice3D } from "@/components/three/VirtualOffice3D"

export function AiOfficeSection() {
  return (
    <section
      id="ai-office"
      className="relative z-10 py-24 sm:py-32"
      aria-label="3D Virtual AI Office"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4C698]/20 bg-[#14120C]/80 px-3.5 py-1 text-xs font-medium tracking-wider text-[#D4C698] uppercase">
            <span className="size-1.5 rounded-full bg-[#46B1B8]" />
            <span>02 · Virtual AI Office</span>
          </div>

          <h2 className="text-3xl font-bold tracking-[-0.03em] text-[#F8F6F0] sm:text-5xl">
            Where AI agents talk, solve, and{" "}
            <span className="font-serif-accent font-semibold text-[#D4AF37]">
              work alongside humans.
            </span>
          </h2>

          <p className="text-sm leading-relaxed text-[#E6DCBD]/85 sm:text-base">
            Inside this virtual office, autonomous agents collaborate like a
            real team — sharing context, checking blockers together in the
            center, coordinating with the manager cabin, and handing reliable
            output back to people.
          </p>
        </div>

        {/* Full-width 3D Virtual Office — Zero Side Console */}
        <VirtualOffice3D />
      </div>
    </section>
  )
}
