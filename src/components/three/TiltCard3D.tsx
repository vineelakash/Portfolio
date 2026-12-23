import React, { useRef, useState } from "react"
import { cn } from "@/lib/utils"

interface TiltCard3DProps {
  children: React.ReactNode
  className?: string
  maxTilt?: number
}

/**
 * Subtle pointer-reactive 3D perspective wrapper that respects reduced-motion
 * preferences and keeps UI surfaces anchored in the 3D spatial aesthetic.
 */
export function TiltCard3D({
  children,
  className,
  maxTilt = 4,
}: TiltCard3DProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [transform, setTransform] = useState(
    "perspective(1200px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)"
  )

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    const rotateX = (-y * maxTilt * 2).toFixed(2)
    const rotateY = (x * maxTilt * 2).toFixed(2)
    setTransform(
      `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`
    )
  }

  const handleLeave = () => {
    setTransform(
      "perspective(1200px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)"
    )
  }

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ transform, transformStyle: "preserve-3d" }}
      className={cn(
        "transition-transform duration-200 ease-out will-change-transform motion-reduce:transform-none!",
        className
      )}
    >
      {children}
    </div>
  )
}
