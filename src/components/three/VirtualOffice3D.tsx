import { useEffect, useRef } from "react"
import * as THREE from "three"
import { gsap, useGSAP } from "@/lib/gsap"
import {
  BOT_BLAH_PHRASES,
  MANAGER_HUDDLE_PROMPT,
  MANAGER_RECEPTION_BRIEF,
  MANAGER_REPORT_REPLY,
  RECEPTION_CALL_NOTES,
  RECEPTION_MANAGER_REPLY,
  type BotRoleId,
} from "@/data/portfolioData"
import {
  animateCuteRobot,
  createCuteRobot,
  type CuteRobotRig,
  type RobotPose,
} from "@/components/three/CuteRobot3D"

interface BotRuntime {
  role: BotRoleId
  rig: CuteRobotRig
  deskPos: THREE.Vector3
  deskFaceAngle: number
  waypoints: THREE.Vector3[]
  pose: RobotPose
  speed: number
  bubbleText: string
  bubbleVisible: boolean
}

type DirectorPhase =
  | { kind: "idle"; until: number }
  | {
      kind: "teamMeeting"
      stage:
        | "gather"
        | "hi"
        | "managerLead"
        | "employeesChatter"
        | "walkToReception"
        | "receptionHi"
        | "talkReceptionist"
        | "receptionistReply"
        | "managerReturn"
      stageEnd: number
    }
  | {
      kind: "crossing"
      pair: [BotRoleId, BotRoleId]
      stage: "toCenter" | "hi" | "blah1" | "blah2" | "returning"
      stageEnd: number
      p1: string
      p2: string
    }
  | {
      kind: "report"
      visitor: BotRoleId
      stage:
        | "toDoor"
        | "toCabin"
        | "hi"
        | "reporting"
        | "managerReply"
        | "exitDoor"
        | "returning"
      stageEnd: number
      reportPhrase: string
    }

const CROSS_PAIRS: [BotRoleId, BotRoleId][] = [
  ["developer", "designer"],
  ["designer", "intern"],
  ["developer", "intern"],
]

const REPORT_ROTATION: BotRoleId[] = ["developer", "designer", "intern"]

function createScreenTexture(
  bgHex: string,
  accentHex: string,
  kind: "code" | "design" | "laptop" | "crm" | "exec"
) {
  const canvas = document.createElement("canvas")
  canvas.width = 256
  canvas.height = 144
  const ctx = canvas.getContext("2d")
  if (ctx) {
    ctx.fillStyle = bgHex
    ctx.fillRect(0, 0, 256, 144)

    ctx.fillStyle = accentHex
    if (kind === "code") {
      for (let i = 0; i < 6; i++) {
        ctx.globalAlpha = i % 2 === 0 ? 0.85 : 0.45
        ctx.fillRect(22 + (i % 3) * 14, 22 + i * 18, 90 + (i % 2) * 55, 8)
      }
    } else if (kind === "design") {
      ctx.globalAlpha = 0.8
      ctx.strokeStyle = accentHex
      ctx.lineWidth = 4
      ctx.strokeRect(24, 22, 92, 96)
      ctx.beginPath()
      ctx.arc(178, 70, 34, 0, Math.PI * 2)
      ctx.stroke()
    } else if (kind === "laptop") {
      ctx.globalAlpha = 0.75
      ctx.fillRect(28, 28, 200, 12)
      ctx.globalAlpha = 0.4
      ctx.fillRect(28, 52, 130, 62)
      ctx.fillRect(170, 52, 58, 62)
    } else if (kind === "crm") {
      ctx.globalAlpha = 0.85
      ctx.fillRect(24, 24, 72, 22)
      ctx.globalAlpha = 0.45
      ctx.fillRect(24, 60, 204, 14)
      ctx.fillRect(24, 86, 172, 14)
    } else {
      ctx.globalAlpha = 0.75
      ctx.fillRect(24, 26, 208, 8)
      ctx.fillRect(24, 52, 85, 64)
      ctx.fillRect(126, 52, 106, 64)
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function createSignTexture(
  label: string,
  widthPx = 512,
  heightPx = 128,
  fontSize = 54,
  textColor = "#F8F6F0"
) {
  const canvas = document.createElement("canvas")
  canvas.width = widthPx
  canvas.height = heightPx
  const ctx = canvas.getContext("2d")
  if (ctx) {
    ctx.fillStyle = "#0E0C08"
    ctx.fillRect(0, 0, widthPx, heightPx)

    ctx.strokeStyle = "#D4AF37"
    ctx.lineWidth = 8
    ctx.strokeRect(8, 8, widthPx - 16, heightPx - 16)

    ctx.fillStyle = textColor
    ctx.font = `700 ${fontSize}px ui-sans-serif, system-ui, -apple-system, sans-serif`
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(label, widthPx / 2, heightPx / 2 + 2)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

/**
 * Real 3D game-style Virtual Office built in Three.js with architectural walls,
 * glass-walled Manager Cabin ("Manager" wall sign), visible desk name boards,
 * tables, Big PCs (Developer & Designer), Laptop (Intern at front-left),
 * bigger Reception table + phone (front-right), and 5 autonomous cute 3D
 * robots with articulated arms and overhead talking bubbles.
 */
export function VirtualOffice3D() {
  const sectionContainerRef = useRef<HTMLDivElement>(null)
  const canvasHostRef = useRef<HTMLDivElement>(null)
  const bubbleRefs = useRef<Record<BotRoleId, HTMLDivElement | null>>({
    receptionist: null,
    manager: null,
    developer: null,
    designer: null,
    intern: null,
  })

  const scrollCamRef = useRef({
    camX: 0.35,
    camY: 7.4,
    camZ: 10.6,
    lookY: 0.2,
  })

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          scrollCamRef.current,
          { camX: -0.9, camY: 8.6, camZ: 11.4, lookY: 0.6 },
          {
            camX: 0.35,
            camY: 6.1,
            camZ: 8.9,
            lookY: 0.15,
            ease: "power2.out",
            scrollTrigger: {
              trigger: sectionContainerRef.current,
              start: "top 86%",
              end: "center 48%",
              scrub: 0.75,
            },
          }
        )
      })
    },
    { scope: sectionContainerRef }
  )

  useEffect(() => {
    const host = canvasHostRef.current
    if (!host) return

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    let renderer: THREE.WebGLRenderer | null = null
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      })
    } catch {
      return
    }

    const width = host.clientWidth || 1040
    const height = host.clientHeight || 580

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.setClearColor(0x0b0a07, 0)
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const initAspect = width / height
    const initFov = initAspect < 1.0 ? 56 : initAspect < 1.35 ? 48 : 40
    const camera = new THREE.PerspectiveCamera(initFov, initAspect, 0.1, 60)
    camera.position.set(0.35, 6.1, 8.9)

    const disposables: { dispose: () => void }[] = []
    const track = <T extends { dispose: () => void }>(d: T): T => {
      disposables.push(d)
      return d
    }

    // Lighting
    const hemiLight = new THREE.HemisphereLight(0xf8f6f0, 0x1c1810, 0.88)
    scene.add(hemiLight)

    const keyLight = new THREE.DirectionalLight(0xfff4d6, 1.35)
    keyLight.position.set(5.5, 9.5, 6.5)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(1024, 1024)
    keyLight.shadow.camera.near = 2
    keyLight.shadow.camera.far = 24
    keyLight.shadow.camera.left = -7
    keyLight.shadow.camera.right = 7
    keyLight.shadow.camera.top = 7
    keyLight.shadow.camera.bottom = -7
    scene.add(keyLight)

    const cyanFill = new THREE.PointLight(0x46b1b8, 1.8, 14)
    cyanFill.position.set(-4.2, 2.8, 2.2)
    scene.add(cyanFill)

    const cabinLight = new THREE.PointLight(0xd4af37, 2.2, 10)
    cabinLight.position.set(3.6, 2.4, -2.2)
    scene.add(cabinLight)

    // Materials
    const floorMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x12100b,
        roughness: 0.65,
        metalness: 0.15,
      })
    )
    const wallMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x191610,
        roughness: 0.85,
        metalness: 0.08,
      })
    )
    const goldMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        roughness: 0.3,
        metalness: 0.65,
      })
    )
    const woodDeskMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x2a2318,
        roughness: 0.55,
        metalness: 0.1,
      })
    )
    const darkMetalMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x1c1a16,
        roughness: 0.4,
        metalness: 0.55,
      })
    )
    const cyanGlowMat = track(new THREE.MeshBasicMaterial({ color: 0x46b1b8 }))
    const goldGlowMat = track(new THREE.MeshBasicMaterial({ color: 0xd4af37 }))
    const glassMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x9fd8dc,
        transparent: true,
        opacity: 0.16,
        roughness: 0.12,
        metalness: 0.08,
      })
    )

    // 1. Floor & Architectural Grid
    const floor = new THREE.Mesh(
      track(new THREE.BoxGeometry(11.4, 0.16, 8.4)),
      floorMat
    )
    floor.position.set(0, -0.08, 0)
    floor.receiveShadow = true
    scene.add(floor)

    const gridHelper = new THREE.GridHelper(11.2, 16, 0x302b1a, 0x221e13)
    gridHelper.position.y = 0.005
    scene.add(gridHelper)

    // Central meeting rug where employees & manager huddle
    const rug = new THREE.Mesh(
      track(new THREE.BoxGeometry(3.2, 0.02, 2.6)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0x1d1911,
          roughness: 0.9,
        })
      )
    )
    rug.position.set(-0.2, 0.01, 0.65)
    rug.receiveShadow = true
    scene.add(rug)

    // 2. Architectural Room Walls
    const backWall = new THREE.Mesh(
      track(new THREE.BoxGeometry(11.56, 2.5, 0.16)),
      wallMat
    )
    backWall.position.set(0, 1.25, -4.2)
    backWall.receiveShadow = true
    scene.add(backWall)

    const backTrim = new THREE.Mesh(
      track(new THREE.BoxGeometry(11.56, 0.06, 0.18)),
      goldMat
    )
    backTrim.position.set(0, 2.52, -4.2)
    scene.add(backTrim)

    const leftWall = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.16, 2.5, 8.4)),
      wallMat
    )
    leftWall.position.set(-5.7, 1.25, 0)
    leftWall.receiveShadow = true
    scene.add(leftWall)

    const rightWall = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.16, 2.5, 8.4)),
      wallMat
    )
    rightWall.position.set(5.7, 1.25, 0)
    rightWall.receiveShadow = true
    scene.add(rightWall)

    // Center wall board
    const wallPlaqueTex = track(
      createSignTexture("AI OFFICE", 512, 144, 48, "#D4C698")
    )
    const wallPlaque = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.05, 0.62, 0.04)),
      track(new THREE.MeshBasicMaterial({ map: wallPlaqueTex }))
    )
    wallPlaque.position.set(-0.6, 1.68, -4.09)
    scene.add(wallPlaque)

    // 3. Manager Glass Cabin (Back-Right) + Prominent "Manager" Wall Sign
    const cabinFloor = new THREE.Mesh(
      track(new THREE.BoxGeometry(4.15, 0.025, 3.55)),
      track(new THREE.MeshStandardMaterial({ color: 0x1a160e, roughness: 0.7 }))
    )
    cabinFloor.position.set(3.55, 0.012, -2.35)
    cabinFloor.receiveShadow = true
    scene.add(cabinFloor)

    const cabinSideGlass = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.06, 2.15, 3.55)),
      glassMat
    )
    cabinSideGlass.position.set(1.48, 1.08, -2.32)
    scene.add(cabinSideGlass)

    const cabinFrontGlass = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.9, 2.15, 0.06)),
      glassMat
    )
    cabinFrontGlass.position.set(4.2, 1.08, -0.55)
    scene.add(cabinFrontGlass)

    const buildMullion = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number
    ) => {
      const m = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), goldMat)
      m.position.set(x, y, z)
      scene.add(m)
    }
    buildMullion(4.22, 0.06, 0.08, 3.56, 2.18, -0.55)
    buildMullion(0.07, 2.2, 0.09, 2.75, 1.1, -0.55)
    buildMullion(0.07, 2.2, 0.09, 1.48, 1.1, -0.55)
    buildMullion(0.08, 0.06, 3.6, 1.48, 2.18, -2.35)

    // Visible "Manager" Sign on the Wall of Manager Cabin
    const managerWallTex = track(
      createSignTexture("Manager", 512, 144, 68, "#D4AF37")
    )
    const managerWallSign = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.75, 0.48, 0.04)),
      track(new THREE.MeshBasicMaterial({ map: managerWallTex }))
    )
    managerWallSign.position.set(3.65, 1.98, -4.08)
    scene.add(managerWallSign)

    // Helpers for Chairs, Tables, Computers & Desk Name Boards
    const addChair = (x: number, z: number, rotY = 0) => {
      const chair = new THREE.Group()
      chair.position.set(x, 0, z)
      chair.rotation.y = rotY

      const base = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 16)),
        darkMetalMat
      )
      base.position.y = 0.04
      chair.add(base)

      const stem = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.04, 0.04, 0.34, 10)),
        darkMetalMat
      )
      stem.position.y = 0.21
      chair.add(stem)

      const seat = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.46, 0.07, 0.44)),
        darkMetalMat
      )
      seat.position.y = 0.39
      seat.castShadow = true
      chair.add(seat)

      const back = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.42, 0.24, 0.06)),
        darkMetalMat
      )
      back.position.set(0, 0.51, -0.19)
      back.castShadow = true
      chair.add(back)

      scene.add(chair)
    }

    const addDesk = (
      x: number,
      z: number,
      w: number,
      d: number,
      rotY = 0,
      accentTrim = false
    ) => {
      const desk = new THREE.Group()
      desk.position.set(x, 0, z)
      desk.rotation.y = rotY

      const top = new THREE.Mesh(
        track(new THREE.BoxGeometry(w, 0.07, d)),
        woodDeskMat
      )
      top.position.y = 0.74
      top.castShadow = true
      top.receiveShadow = true
      desk.add(top)

      if (accentTrim) {
        const strip = new THREE.Mesh(
          track(new THREE.BoxGeometry(w * 0.92, 0.025, 0.025)),
          goldMat
        )
        strip.position.set(0, 0.71, d / 2 + 0.005)
        desk.add(strip)
      }

      const legGeo = track(new THREE.BoxGeometry(0.07, 0.72, 0.07))
      const lx = w / 2 - 0.1
      const lz = d / 2 - 0.1
      ;[
        [-lx, -lz],
        [lx, -lz],
        [-lx, lz],
        [lx, lz],
      ].forEach(([px, pz]) => {
        const leg = new THREE.Mesh(legGeo, darkMetalMat)
        leg.position.set(px, 0.36, pz)
        leg.castShadow = true
        desk.add(leg)
      })

      scene.add(desk)
      return desk
    }

    const addTableNameBoard = (
      label: string,
      x: number,
      z: number,
      rotY = 0
    ) => {
      const holder = new THREE.Group()
      holder.position.set(x, 0.78, z)
      holder.rotation.y = rotY

      const stand = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.72, 0.03, 0.14)),
        goldMat
      )
      stand.position.y = 0.015
      holder.add(stand)

      const tex = track(createSignTexture(label, 512, 128, 56, "#F8F6F0"))
      const board = new THREE.Mesh(
        track(new THREE.BoxGeometry(1.06, 0.27, 0.035)),
        track(new THREE.MeshBasicMaterial({ map: tex }))
      )
      board.position.set(0, 0.15, 0.01)
      board.rotation.x = -0.38
      holder.add(board)

      scene.add(holder)
    }

    const addBigPC = (
      x: number,
      z: number,
      rotY: number,
      screenKind: "code" | "design" | "crm" | "exec",
      glowMaterial: THREE.Material
    ) => {
      const pc = new THREE.Group()
      pc.position.set(x, 0.78, z)
      pc.rotation.y = rotY

      const monFrame = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.92, 0.5, 0.05)),
        darkMetalMat
      )
      monFrame.position.set(-0.12, 0.34, -0.14)
      monFrame.castShadow = true
      pc.add(monFrame)

      const tex = track(
        createScreenTexture(
          "#0B0A07",
          screenKind === "design" ? "#46B1B8" : "#D4AF37",
          screenKind
        )
      )
      const screen = new THREE.Mesh(
        track(new THREE.PlaneGeometry(0.84, 0.43)),
        track(new THREE.MeshBasicMaterial({ map: tex }))
      )
      screen.position.set(-0.12, 0.34, -0.112)
      pc.add(screen)

      const stand = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.1, 0.14, 0.08)),
        darkMetalMat
      )
      stand.position.set(-0.12, 0.07, -0.16)
      pc.add(stand)

      const tower = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.24, 0.52, 0.46)),
        darkMetalMat
      )
      tower.position.set(0.56, 0.26, -0.05)
      tower.castShadow = true
      pc.add(tower)

      const towerLed = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.03, 0.38, 0.02)),
        glowMaterial
      )
      towerLed.position.set(0.56, 0.28, 0.185)
      pc.add(towerLed)

      const kb = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.46, 0.022, 0.16)),
        darkMetalMat
      )
      kb.position.set(-0.12, 0.012, 0.14)
      pc.add(kb)

      scene.add(pc)
    }

    const addLaptop = (x: number, z: number, rotY: number) => {
      const laptop = new THREE.Group()
      laptop.position.set(x, 0.78, z)
      laptop.rotation.y = rotY

      const base = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.46, 0.025, 0.32)),
        darkMetalMat
      )
      base.position.set(0, 0.015, 0.04)
      laptop.add(base)

      const lidPivot = new THREE.Group()
      lidPivot.position.set(0, 0.025, -0.11)
      lidPivot.rotation.x = -0.32

      const lid = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.46, 0.31, 0.022)),
        darkMetalMat
      )
      lid.position.set(0, 0.155, 0)
      lid.castShadow = true
      lidPivot.add(lid)

      const tex = track(createScreenTexture("#0B0A07", "#D4C698", "laptop"))
      const screen = new THREE.Mesh(
        track(new THREE.PlaneGeometry(0.41, 0.26)),
        track(new THREE.MeshBasicMaterial({ map: tex }))
      )
      screen.position.set(0, 0.155, 0.013)
      lidPivot.add(screen)

      laptop.add(lidPivot)
      scene.add(laptop)
    }

    const addDeskPhone = (x: number, z: number, rotY: number) => {
      const phone = new THREE.Group()
      phone.position.set(x, 0.78, z)
      phone.rotation.y = rotY

      const body = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.26, 0.055, 0.22)),
        darkMetalMat
      )
      body.position.y = 0.027
      phone.add(body)

      const handset = new THREE.Mesh(
        track(new THREE.CapsuleGeometry(0.026, 0.17, 4, 8)),
        goldMat
      )
      handset.rotation.z = Math.PI / 2
      handset.position.set(0, 0.072, -0.02)
      phone.add(handset)

      scene.add(phone)
    }

    // 4. Populate Swapped Desks, Computers & Visible Name Boards
    // Back-Left: Developer (Big PC)
    addDesk(-3.6, -2.55, 1.95, 0.92, 0, true)
    addBigPC(-3.6, -2.6, 0, "code", goldGlowMat)
    addChair(-3.6, -1.85, Math.PI)
    addTableNameBoard("DEVELOPER", -2.9, -2.18, 0.1)

    // Mid-Left: Designer (Big PC)
    addDesk(-3.85, -0.15, 1.95, 0.92, 0.15, true)
    addBigPC(-3.85, -0.2, 0.15, "design", cyanGlowMat)
    addChair(-3.98, 0.56, Math.PI + 0.15)
    addTableNameBoard("DESIGNER", -3.12, 0.22, 0.15)

    // Front-Left (Swapped): Intern (Laptop)
    addDesk(-3.8, 2.25, 1.65, 0.85, 0.16, true)
    addLaptop(-3.88, 2.24, 0.16)
    addChair(-3.92, 2.9, Math.PI + 0.16)
    addTableNameBoard("INTERN", -3.22, 2.55, 0.16)

    // Front-Right (Swapped + Bigger Table): Receptionist (PC + Phone)
    addDesk(3.65, 2.15, 2.55, 1.05, -0.16, true)
    addBigPC(3.85, 2.1, -0.16, "crm", goldGlowMat)
    addDeskPhone(3.05, 2.25, -0.16)
    addChair(3.75, 2.96, Math.PI - 0.16)
    addTableNameBoard("RECEPTIONIST", 2.75, 2.52, -0.16)

    // Glass Cabin (Back-Right): Manager Executive Desk + Name Board
    addDesk(3.65, -2.75, 2.15, 0.98, 0, true)
    addBigPC(3.65, -2.8, Math.PI, "exec", cyanGlowMat)
    addChair(3.65, -3.45, 0)
    addTableNameBoard("MANAGER", 4.22, -2.36, 0)

    // Minimalist potted plant accent
    const pot = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.2, 0.15, 0.34, 12)),
      goldMat
    )
    pot.position.set(-5.1, 0.17, -3.65)
    scene.add(pot)

    const plant = new THREE.Mesh(
      track(new THREE.DodecahedronGeometry(0.26, 0)),
      track(new THREE.MeshStandardMaterial({ color: 0x2d696d, roughness: 0.7 }))
    )
    plant.position.set(-5.1, 0.48, -3.65)
    scene.add(plant)

    // 5. Create All 5 Cute 3D Robots
    const buildRuntime = (
      role: BotRoleId,
      deskPos: THREE.Vector3,
      deskFaceAngle: number,
      speed = 1.9
    ): BotRuntime => {
      const rig = createCuteRobot(role)
      rig.root.position.copy(deskPos)
      rig.root.rotation.y = deskFaceAngle
      if (role === "manager") {
        rig.headAnchor.position.y = 1.42
      }
      scene.add(rig.root)
      return {
        role,
        rig,
        deskPos,
        deskFaceAngle,
        waypoints: [],
        pose: role === "receptionist" ? "phone" : "typing",
        speed,
        bubbleText: "",
        bubbleVisible: false,
      }
    }

    const bots: Record<BotRoleId, BotRuntime> = {
      intern: buildRuntime(
        "intern",
        new THREE.Vector3(-3.92, 0, 2.82),
        Math.PI + 0.16,
        2.0
      ),
      manager: buildRuntime(
        "manager",
        new THREE.Vector3(3.65, 0, -3.35),
        0,
        1.85
      ),
      developer: buildRuntime(
        "developer",
        new THREE.Vector3(-3.6, 0, -1.78),
        Math.PI,
        1.9
      ),
      designer: buildRuntime(
        "designer",
        new THREE.Vector3(-3.98, 0, 0.56),
        Math.PI + 0.15,
        1.85
      ),
      receptionist: buildRuntime(
        "receptionist",
        new THREE.Vector3(3.75, 0, 2.88),
        Math.PI - 0.16
      ),
    }

    // Autonomous Director: start right away with Manager Group Huddle -> Receptionist -> Return!
    let cycleCursor = 0
    let crossIdx = 0
    let reportIdx = 0

    const startTeamMeeting = (): DirectorPhase => {
      bots.manager.waypoints = [
        new THREE.Vector3(2.35, 0, -1.55),
        new THREE.Vector3(2.1, 0, -0.15),
        new THREE.Vector3(0.55, 0, 0.18),
      ]
      bots.developer.waypoints = [
        new THREE.Vector3(-1.6, 0, -1.1),
        new THREE.Vector3(-0.92, 0, 0.22),
      ]
      bots.designer.waypoints = [
        new THREE.Vector3(-1.6, 0, 0.72),
        new THREE.Vector3(-0.85, 0, 1.08),
      ]
      bots.intern.waypoints = [
        new THREE.Vector3(-2.1, 0, 2.45),
        new THREE.Vector3(0.32, 0, 1.18),
      ]
      return {
        kind: "teamMeeting",
        stage: "gather",
        stageEnd: 0,
      }
    }

    let phase: DirectorPhase = startTeamMeeting()

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }
    const onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      pointer.targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2
      pointer.targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2
    }
    host.addEventListener("pointermove", onPointerMove, { passive: true })

    const onResize = () => {
      if (!host || !renderer) return
      const w = host.clientWidth || 1040
      const h = host.clientHeight || 580
      const aspect = w / h
      camera.fov = aspect < 1.0 ? 56 : aspect < 1.35 ? 48 : 40
      camera.aspect = aspect
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener("resize", onResize)

    const moveAlongWaypoints = (bot: BotRuntime, dt: number): boolean => {
      if (bot.waypoints.length === 0) return true
      const target = bot.waypoints[0]
      const dx = target.x - bot.rig.root.position.x
      const dz = target.z - bot.rig.root.position.z
      const dist = Math.hypot(dx, dz)

      if (dist < 0.08) {
        bot.waypoints.shift()
        return bot.waypoints.length === 0
      }

      bot.pose = "walking"
      const step = Math.min(dist, bot.speed * dt)
      bot.rig.root.position.x += (dx / dist) * step
      bot.rig.root.position.z += (dz / dist) * step

      const targetYaw = Math.atan2(dx, dz)
      let diff = targetYaw - bot.rig.root.rotation.y
      while (diff > Math.PI) diff -= Math.PI * 2
      while (diff < -Math.PI) diff += Math.PI * 2
      bot.rig.root.rotation.y += diff * Math.min(1, dt * 10)
      return false
    }

    const faceTarget = (
      bot: BotRuntime,
      targetPos: THREE.Vector3,
      dt: number
    ) => {
      const dx = targetPos.x - bot.rig.root.position.x
      const dz = targetPos.z - bot.rig.root.position.z
      const yaw = Math.atan2(dx, dz)
      let diff = yaw - bot.rig.root.rotation.y
      while (diff > Math.PI) diff -= Math.PI * 2
      while (diff < -Math.PI) diff += Math.PI * 2
      bot.rig.root.rotation.y += diff * Math.min(1, dt * 10)
    }

    const resetBubbles = () => {
      ;(["manager", "developer", "designer", "intern"] as BotRoleId[]).forEach(
        (id) => {
          bots[id].bubbleVisible = false
        }
      )
    }

    const sendBotHome = (bot: BotRuntime) => {
      if (bot.role === "intern") {
        bot.waypoints = [
          new THREE.Vector3(-2.1, 0, 2.45),
          bot.deskPos.clone(),
        ]
      } else {
        bot.waypoints = [bot.deskPos.clone()]
      }
    }

    const projVec = new THREE.Vector3()
    const huddleCenter = new THREE.Vector3(-0.2, 0, 0.65)
    const roleOffsets: Record<BotRoleId, number> = {
      receptionist: 0.4,
      manager: 1.1,
      developer: 2.3,
      designer: 3.7,
      intern: 4.9,
    }

    let rafId = 0
    const clock = new THREE.Clock()

    const tick = () => {
      const dt = Math.min(clock.getDelta(), 0.05)
      const elapsed = clock.getElapsedTime()

      if (!document.hidden) {
        // 1. Receptionist independent loop unless currently briefed by Manager
        const managerTalkingToRec =
          phase.kind === "teamMeeting" &&
          (phase.stage === "receptionHi" ||
            phase.stage === "talkReceptionist" ||
            phase.stage === "receptionistReply")

        if (!managerTalkingToRec) {
          const rec = bots.receptionist
          const recSlice = elapsed % 11
          if (recSlice < 4.8) {
            rec.pose = "phone"
            rec.bubbleText = RECEPTION_CALL_NOTES[0]
            rec.bubbleVisible = true
          } else if (recSlice < 9.2) {
            rec.pose = "typing"
            rec.bubbleText = RECEPTION_CALL_NOTES[1]
            rec.bubbleVisible = true
          } else {
            rec.pose = "typing"
            rec.bubbleVisible = false
          }
          rec.rig.root.rotation.y = THREE.MathUtils.lerp(
            rec.rig.root.rotation.y,
            rec.deskFaceAngle,
            0.12
          )
        }

        // 2. Director State Machine
        if (phase.kind === "idle") {
          if (elapsed >= phase.until) {
            cycleCursor++
            const mod = cycleCursor % 3
            if (mod === 0) {
              phase = startTeamMeeting()
            } else if (mod === 1) {
              const pair = CROSS_PAIRS[crossIdx % CROSS_PAIRS.length]
              crossIdx++
              const [a, b] = pair
              bots[a].waypoints = [
                ...(a === "intern" ? [new THREE.Vector3(-2.1, 0, 2.45)] : []),
                new THREE.Vector3(-0.75, 0, 0.45),
              ]
              bots[b].waypoints = [
                ...(b === "intern" ? [new THREE.Vector3(-2.1, 0, 2.45)] : []),
                new THREE.Vector3(0.45, 0, 0.65),
              ]
              phase = {
                kind: "crossing",
                pair,
                stage: "toCenter",
                stageEnd: 0,
                p1: BOT_BLAH_PHRASES[(crossIdx * 2) % BOT_BLAH_PHRASES.length],
                p2: BOT_BLAH_PHRASES[
                  (crossIdx * 2 + 1) % BOT_BLAH_PHRASES.length
                ],
              }
            } else {
              const visitor =
                REPORT_ROTATION[reportIdx % REPORT_ROTATION.length]
              reportIdx++
              bots[visitor].waypoints = [
                ...(visitor === "intern"
                  ? [new THREE.Vector3(-2.1, 0, 2.45)]
                  : []),
                new THREE.Vector3(0.6, 0, 0.6),
                new THREE.Vector3(2.1, 0, -0.15),
              ]
              phase = {
                kind: "report",
                visitor,
                stage: "toDoor",
                stageEnd: 0,
                reportPhrase:
                  BOT_BLAH_PHRASES[(reportIdx + 2) % BOT_BLAH_PHRASES.length],
              }
            }
          }
        } else if (phase.kind === "teamMeeting") {
          const mgr = bots.manager
          const dev = bots.developer
          const des = bots.designer
          const intern = bots.intern
          const rec = bots.receptionist

          if (phase.stage === "gather") {
            const d1 = moveAlongWaypoints(mgr, dt)
            const d2 = moveAlongWaypoints(dev, dt)
            const d3 = moveAlongWaypoints(des, dt)
            const d4 = moveAlongWaypoints(intern, dt)
            if (d1 && d2 && d3 && d4) {
              phase.stage = "hi"
              phase.stageEnd = elapsed + 1.35
            }
          } else if (phase.stage === "hi") {
            ;[mgr, dev, des, intern].forEach((b) => {
              faceTarget(b, huddleCenter, dt)
              b.pose = "waving"
              b.bubbleText = "Hi!"
              b.bubbleVisible = true
            })
            if (elapsed >= phase.stageEnd) {
              phase.stage = "managerLead"
              phase.stageEnd = elapsed + 2.2
            }
          } else if (phase.stage === "managerLead") {
            ;[dev, des, intern].forEach((b) => {
              faceTarget(b, mgr.rig.root.position, dt)
              b.pose = "talking"
              b.bubbleVisible = false
            })
            mgr.pose = "talking"
            mgr.bubbleText = MANAGER_HUDDLE_PROMPT
            mgr.bubbleVisible = true
            if (elapsed >= phase.stageEnd) {
              phase.stage = "employeesChatter"
              phase.stageEnd = elapsed + 2.3
            }
          } else if (phase.stage === "employeesChatter") {
            mgr.bubbleVisible = false
            mgr.pose = "talking"
            dev.pose = "talking"
            des.pose = "talking"
            intern.pose = "talking"
            dev.bubbleText = BOT_BLAH_PHRASES[0]
            dev.bubbleVisible = true
            intern.bubbleText = BOT_BLAH_PHRASES[2]
            intern.bubbleVisible = true
            if (elapsed >= phase.stageEnd) {
              resetBubbles()
              sendBotHome(dev)
              sendBotHome(des)
              sendBotHome(intern)
              // Manager leaves meeting and walks directly to Receptionist's front-right table
              mgr.waypoints = [new THREE.Vector3(2.05, 0, 1.75)]
              phase.stage = "walkToReception"
            }
          } else if (phase.stage === "walkToReception") {
            if (moveAlongWaypoints(dev, dt)) {
              dev.pose = "typing"
              dev.rig.root.rotation.y = dev.deskFaceAngle
            }
            if (moveAlongWaypoints(des, dt)) {
              des.pose = "typing"
              des.rig.root.rotation.y = des.deskFaceAngle
            }
            if (moveAlongWaypoints(intern, dt)) {
              intern.pose = "typing"
              intern.rig.root.rotation.y = intern.deskFaceAngle
            }
            if (moveAlongWaypoints(mgr, dt)) {
              phase.stage = "receptionHi"
              phase.stageEnd = elapsed + 1.2
            }
          } else if (phase.stage === "receptionHi") {
            // Keep any straggling employee walking smoothly to desk
            if (moveAlongWaypoints(dev, dt)) {
              dev.pose = "typing"
              dev.rig.root.rotation.y = dev.deskFaceAngle
            }
            if (moveAlongWaypoints(des, dt)) {
              des.pose = "typing"
              des.rig.root.rotation.y = des.deskFaceAngle
            }
            if (moveAlongWaypoints(intern, dt)) {
              intern.pose = "typing"
              intern.rig.root.rotation.y = intern.deskFaceAngle
            }
            faceTarget(mgr, rec.rig.root.position, dt)
            faceTarget(rec, mgr.rig.root.position, dt)
            mgr.pose = "waving"
            rec.pose = "waving"
            mgr.bubbleText = "Hi!"
            rec.bubbleText = "Hi!"
            mgr.bubbleVisible = true
            rec.bubbleVisible = true
            if (elapsed >= phase.stageEnd) {
              phase.stage = "talkReceptionist"
              phase.stageEnd = elapsed + 2.3
            }
          } else if (phase.stage === "talkReceptionist") {
            mgr.pose = "talking"
            rec.pose = "talking"
            mgr.bubbleText = MANAGER_RECEPTION_BRIEF
            mgr.bubbleVisible = true
            rec.bubbleVisible = false
            if (elapsed >= phase.stageEnd) {
              phase.stage = "receptionistReply"
              phase.stageEnd = elapsed + 2.0
            }
          } else if (phase.stage === "receptionistReply") {
            mgr.pose = "talking"
            rec.pose = "talking"
            mgr.bubbleVisible = false
            rec.bubbleText = RECEPTION_MANAGER_REPLY
            rec.bubbleVisible = true
            if (elapsed >= phase.stageEnd) {
              resetBubbles()
              rec.bubbleVisible = false
              mgr.waypoints = [
                new THREE.Vector3(2.1, 0, -0.15),
                new THREE.Vector3(2.35, 0, -1.55),
                mgr.deskPos.clone(),
              ]
              phase.stage = "managerReturn"
            }
          } else if (phase.stage === "managerReturn") {
            if (moveAlongWaypoints(mgr, dt)) {
              mgr.pose = "typing"
              mgr.rig.root.rotation.y = mgr.deskFaceAngle
              phase = { kind: "idle", until: elapsed + 1.1 }
            }
          }
        } else if (phase.kind === "crossing") {
          const [a, b] = phase.pair
          const botA = bots[a]
          const botB = bots[b]

          if (phase.stage === "toCenter") {
            const doneA = moveAlongWaypoints(botA, dt)
            const doneB = moveAlongWaypoints(botB, dt)
            if (doneA && doneB) {
              phase.stage = "hi"
              phase.stageEnd = elapsed + 1.35
            }
          } else if (phase.stage === "hi") {
            faceTarget(botA, botB.rig.root.position, dt)
            faceTarget(botB, botA.rig.root.position, dt)
            botA.pose = "waving"
            botB.pose = "waving"
            botA.bubbleText = "Hi!"
            botB.bubbleText = "Hi!"
            botA.bubbleVisible = true
            botB.bubbleVisible = true
            if (elapsed >= phase.stageEnd) {
              phase.stage = "blah1"
              phase.stageEnd = elapsed + 2.2
            }
          } else if (phase.stage === "blah1") {
            botA.pose = "talking"
            botB.pose = "talking"
            botA.bubbleText = phase.p1
            botA.bubbleVisible = true
            botB.bubbleVisible = false
            if (elapsed >= phase.stageEnd) {
              phase.stage = "blah2"
              phase.stageEnd = elapsed + 2.2
            }
          } else if (phase.stage === "blah2") {
            botA.pose = "talking"
            botB.pose = "talking"
            botA.bubbleVisible = false
            botB.bubbleText = phase.p2
            botB.bubbleVisible = true
            if (elapsed >= phase.stageEnd) {
              resetBubbles()
              sendBotHome(botA)
              sendBotHome(botB)
              phase.stage = "returning"
            }
          } else if (phase.stage === "returning") {
            const doneA = moveAlongWaypoints(botA, dt)
            const doneB = moveAlongWaypoints(botB, dt)
            if (doneA) {
              botA.pose = "typing"
              botA.rig.root.rotation.y = botA.deskFaceAngle
            }
            if (doneB) {
              botB.pose = "typing"
              botB.rig.root.rotation.y = botB.deskFaceAngle
            }
            if (doneA && doneB) {
              phase = { kind: "idle", until: elapsed + 1.0 }
            }
          }
        } else if (phase.kind === "report") {
          const visitor = bots[phase.visitor]
          const mgr = bots.manager

          if (phase.stage === "toDoor") {
            if (moveAlongWaypoints(visitor, dt)) {
              visitor.waypoints = [new THREE.Vector3(3.15, 0, -1.75)]
              phase.stage = "toCabin"
            }
          } else if (phase.stage === "toCabin") {
            if (moveAlongWaypoints(visitor, dt)) {
              phase.stage = "hi"
              phase.stageEnd = elapsed + 1.25
            }
          } else if (phase.stage === "hi") {
            faceTarget(visitor, mgr.rig.root.position, dt)
            faceTarget(mgr, visitor.rig.root.position, dt)
            visitor.pose = "waving"
            mgr.pose = "waving"
            visitor.bubbleText = "Hi!"
            mgr.bubbleText = "Hi!"
            visitor.bubbleVisible = true
            mgr.bubbleVisible = true
            if (elapsed >= phase.stageEnd) {
              phase.stage = "reporting"
              phase.stageEnd = elapsed + 2.1
            }
          } else if (phase.stage === "reporting") {
            visitor.pose = "talking"
            mgr.pose = "typing"
            visitor.bubbleText = phase.reportPhrase
            visitor.bubbleVisible = true
            mgr.bubbleVisible = false
            if (elapsed >= phase.stageEnd) {
              phase.stage = "managerReply"
              phase.stageEnd = elapsed + 2.6
            }
          } else if (phase.stage === "managerReply") {
            visitor.pose = "talking"
            mgr.pose = "talking"
            visitor.bubbleVisible = false
            mgr.bubbleText = MANAGER_REPORT_REPLY
            mgr.bubbleVisible = true
            if (elapsed >= phase.stageEnd) {
              resetBubbles()
              visitor.waypoints = [new THREE.Vector3(2.1, 0, -0.15)]
              phase.stage = "exitDoor"
            }
          } else if (phase.stage === "exitDoor") {
            faceTarget(mgr, new THREE.Vector3(3.65, 0, -2.5), dt)
            mgr.pose = "typing"
            if (moveAlongWaypoints(visitor, dt)) {
              sendBotHome(visitor)
              phase.stage = "returning"
            }
          } else if (phase.stage === "returning") {
            if (moveAlongWaypoints(visitor, dt)) {
              visitor.pose = "typing"
              visitor.rig.root.rotation.y = visitor.deskFaceAngle
              phase = { kind: "idle", until: elapsed + 1.0 }
            }
          }
        }

        // 3. Animate all 5 cute robot skeletons
        ;(Object.keys(bots) as BotRoleId[]).forEach((id) => {
          animateCuteRobot(bots[id].rig, bots[id].pose, elapsed, roleOffsets[id])
        })

        // 4. Scroll-driven 3D camera + damped pointer parallax + responsive mobile zoom
        pointer.x += (pointer.targetX - pointer.x) * 0.05
        pointer.y += (pointer.targetY - pointer.y) * 0.05
        const sc = scrollCamRef.current
        const hostW = host.clientWidth || 1040
        const hostH = host.clientHeight || 580
        const aspect = hostW / hostH
        const zoomBack = aspect < 1.0 ? 1.48 : aspect < 1.3 ? 1.18 : 1.0

        camera.position.set(
          (sc.camX + pointer.x * 0.45) * zoomBack,
          sc.camY * zoomBack - pointer.y * 0.25,
          sc.camZ * zoomBack
        )
        camera.lookAt(0, sc.lookY, -0.35)
        scene.updateMatrixWorld()

        renderer?.render(scene, camera)

        // 5. Project overhead talking bubbles cleanly above each robot's headAnchor
        ;(Object.keys(bots) as BotRoleId[]).forEach((id) => {
          const el = bubbleRefs.current[id]
          if (!el) return
          const bot = bots[id]

          if (!bot.bubbleVisible) {
            el.style.opacity = "0"
            el.style.transform = "translate3d(-9999px, -9999px, 0)"
            return
          }

          bot.rig.headAnchor.getWorldPosition(projVec)
          projVec.project(camera)

          const rawX = (projVec.x * 0.5 + 0.5) * hostW
          const rawY = (-projVec.y * 0.5 + 0.5) * hostH

          const clampedX = Math.max(84, Math.min(hostW - 84, rawX))
          const clampedY = Math.max(40, Math.min(hostH - 28, rawY))

          const labelEl = el.querySelector("[data-bubble-text]")
          if (labelEl && labelEl.textContent !== bot.bubbleText) {
            labelEl.textContent = bot.bubbleText
          }

          el.style.opacity = "1"
          el.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -100%)`
        })
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(tick)
      }
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      host.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("resize", onResize)
      ;(Object.keys(bots) as BotRoleId[]).forEach((id) => {
        bots[id].rig.disposables.forEach((d) => d.dispose())
      })
      disposables.forEach((d) => d.dispose())
      renderer?.dispose()
      if (renderer?.domElement && host.contains(renderer.domElement)) {
        host.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      ref={sectionContainerRef}
      className="relative h-[430px] w-full overflow-hidden rounded-3xl border border-[#D4C698]/20 bg-[#0B0A07]/90 shadow-[0_30px_90px_rgba(12,9,4,0.72)] sm:h-[560px] lg:h-[620px]"
    >
      <div
        ref={canvasHostRef}
        aria-label="Interactive 3D Virtual Office with 5 autonomous cute AI robots"
        className="h-full w-full"
      />

      {/* Overhead 3D-Projected Talking Bubbles */}
      {(
        [
          {
            id: "intern",
            role: "Intern",
            border: "border-[#D4C698]/50",
            tag: "text-[#D4C698]",
          },
          {
            id: "manager",
            role: "Manager",
            border: "border-[#46B1B8]/60",
            tag: "text-[#46B1B8]",
          },
          {
            id: "developer",
            role: "Developer",
            border: "border-[#D4AF37]/50",
            tag: "text-[#D4AF37]",
          },
          {
            id: "designer",
            role: "Designer",
            border: "border-[#46B1B8]/60",
            tag: "text-[#46B1B8]",
          },
          {
            id: "receptionist",
            role: "Receptionist",
            border: "border-[#D4AF37]/50",
            tag: "text-[#D4AF37]",
          },
        ] as const
      ).map((item) => (
        <div
          key={item.id}
          ref={(el) => {
            bubbleRefs.current[item.id] = el
          }}
          style={{
            opacity: 0,
            transform: "translate3d(-9999px, -9999px, 0)",
          }}
          className={`pointer-events-none absolute top-0 left-0 z-20 max-w-[178px] rounded-2xl border ${item.border} bg-[#14120C]/95 px-3 py-1.5 shadow-[0_10px_28px_rgba(12,9,4,0.78)] backdrop-blur-md transition-opacity duration-150`}
        >
          <span
            className={`block font-code text-[10px] font-medium tracking-wider uppercase ${item.tag}`}
          >
            {item.role}
          </span>
          <span
            data-bubble-text
            className="block text-xs leading-snug font-medium text-[#F8F6F0]"
          />
        </div>
      ))}
    </div>
  )
}
