import { useEffect, useRef, useState } from "react"
import { AnimatePresence } from "motion/react"
import { ScrollTrigger } from "@/lib/gsap"
import timelessLoopUrl from "@/assets/audio/timeless-loop.mp3"
import { PreloaderGate } from "@/components/PreloaderGate"
import { SpatialEnvironment3D } from "@/components/three/SpatialEnvironment3D"
import { Navbar } from "@/components/Navbar"
import { HeroSection } from "@/components/HeroSection"
import { DotPortraitSection } from "@/components/DotPortraitSection"
import { AiOfficeSection } from "@/components/AiOfficeSection"
import { CraftAndLeadershipSection } from "@/components/CraftAndLeadershipSection"
import { InterestsAndFooter } from "@/components/InterestsAndFooter"

const TARGET_VOLUME = 0.55

export function App() {
  const [entered, setEntered] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)
  const volumeRafRef = useRef<number>(0)

  const rampVolume = (target: number, pauseOnZero = false) => {
    const audio = audioRef.current
    if (!audio) return
    cancelAnimationFrame(volumeRafRef.current)

    const startVol = audio.volume
    const startMs = performance.now()
    const durationMs = 340

    const step = (now: number) => {
      const p = Math.min(1, (now - startMs) / durationMs)
      audio.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * p))
      if (p < 1) {
        volumeRafRef.current = requestAnimationFrame(step)
      } else if (pauseOnZero && target === 0) {
        audio.pause()
      }
    }

    volumeRafRef.current = requestAnimationFrame(step)
  }

  useEffect(() => {
    document.documentElement.style.overflow = entered ? "" : "hidden"
    return () => {
      document.documentElement.style.overflow = ""
    }
  }, [entered])

  useEffect(() => {
    let active = true
    const refresh = () => {
      if (active) ScrollTrigger.refresh()
    }

    const timer = window.setTimeout(refresh, 160)
    document.fonts?.ready.then(refresh).catch(() => {})

    return () => {
      active = false
      window.clearTimeout(timer)
      cancelAnimationFrame(volumeRafRef.current)
    }
  }, [entered])

  const handleAudioChoice = (withSound: boolean) => {
    const audio = audioRef.current
    if (withSound && audio) {
      audio.currentTime = 0
      audio.volume = 0.02
      void audio
        .play()
        .then(() => {
          rampVolume(TARGET_VOLUME)
        })
        .catch(() => {})
      setSoundEnabled(true)
    } else {
      setSoundEnabled(false)
    }
  }

  const handleCompleteIntro = () => {
    setEntered(true)
  }

  const handleToggleSound = () => {
    const audio = audioRef.current
    if (!audio) return

    if (soundEnabled) {
      setSoundEnabled(false)
      rampVolume(0, true)
    } else {
      audio.volume = 0.02
      void audio
        .play()
        .then(() => {
          rampVolume(TARGET_VOLUME)
        })
        .catch(() => {})
      setSoundEnabled(true)
    }
  }

  return (
    <div className="relative min-h-svh bg-[#0B0A07] text-[#F8F6F0]">
      <audio ref={audioRef} src={timelessLoopUrl} loop preload="auto" />

      <SpatialEnvironment3D activeActor="manager" loadingBoost={!entered} />

      <AnimatePresence>
        {!entered && (
          <PreloaderGate
            key="preloader-gate"
            onAudioChoice={handleAudioChoice}
            onComplete={handleCompleteIntro}
          />
        )}
      </AnimatePresence>

      <Navbar
        visible={entered}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
      />

      <main
        className={`relative z-10 transition-opacity duration-500 ease-out ${
          entered ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <HeroSection entered={entered} />
        <DotPortraitSection />
        <AiOfficeSection />
        <CraftAndLeadershipSection />
        <InterestsAndFooter />
      </main>
    </div>
  )
}

export default App
