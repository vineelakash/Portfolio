import * as THREE from "three"
import type { BotRoleId } from "@/data/portfolioData"

export type RobotPose = "typing" | "phone" | "walking" | "waving" | "talking"

export interface CuteRobotRig {
  role: BotRoleId
  root: THREE.Group
  bodyPivot: THREE.Group
  headPivot: THREE.Group
  leftArmPivot: THREE.Group
  rightArmPivot: THREE.Group
  leftFoot: THREE.Mesh
  rightFoot: THREE.Mesh
  leftEye: THREE.Mesh
  rightEye: THREE.Mesh
  headAnchor: THREE.Object3D
  disposables: { dispose: () => void }[]
}

interface RolePalette {
  shell: number
  trim: number
  glow: number
  scale: number
  hasHeadset?: boolean
  hasDualAntenna?: boolean
}

const ROLE_STYLES: Record<BotRoleId, RolePalette> = {
  receptionist: {
    shell: 0xf4efe3,
    trim: 0xd4af37,
    glow: 0xd4af37,
    scale: 0.96,
    hasHeadset: true,
  },
  manager: {
    shell: 0x221e15,
    trim: 0xd4af37,
    glow: 0x46b1b8,
    scale: 1.04,
  },
  developer: {
    shell: 0x1b1913,
    trim: 0xd4af37,
    glow: 0xd4af37,
    scale: 0.98,
  },
  designer: {
    shell: 0xf8f6f0,
    trim: 0x46b1b8,
    glow: 0x46b1b8,
    scale: 0.97,
  },
  intern: {
    shell: 0xd4c698,
    trim: 0x46b1b8,
    glow: 0xf8f6f0,
    scale: 0.87,
    hasDualAntenna: true,
  },
}

/**
 * Builds an adorable rounded 3D robot with dark glossy visor, blinking pill
 * eyes, ear-pods, antenna, torso badge, articulated arms/hands, and feet,
 * styled after rounded toy-3D assistant bots in the Golden Ratio palette.
 */
export function createCuteRobot(role: BotRoleId): CuteRobotRig {
  const style = ROLE_STYLES[role]
  const disposables: { dispose: () => void }[] = []
  const track = <T extends { dispose: () => void }>(obj: T): T => {
    disposables.push(obj)
    return obj
  }

  const root = new THREE.Group()
  root.scale.setScalar(style.scale)

  const bodyPivot = new THREE.Group()
  root.add(bodyPivot)

  const shellMat = track(
    new THREE.MeshStandardMaterial({
      color: style.shell,
      roughness: 0.28,
      metalness: 0.14,
    })
  )
  const trimMat = track(
    new THREE.MeshStandardMaterial({
      color: style.trim,
      roughness: 0.25,
      metalness: 0.55,
    })
  )
  const visorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0b0a07,
      roughness: 0.12,
      metalness: 0.35,
    })
  )
  const darkJointMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x2c271b,
      roughness: 0.45,
      metalness: 0.3,
    })
  )
  const glowMat = track(
    new THREE.MeshBasicMaterial({
      color: style.glow,
    })
  )

  // Cute rounded pill feet
  const footGeo = track(new THREE.SphereGeometry(0.068, 16, 12))
  const leftFoot = new THREE.Mesh(footGeo, trimMat)
  leftFoot.scale.set(0.95, 0.62, 1.35)
  leftFoot.position.set(-0.095, 0.045, 0.02)
  leftFoot.castShadow = true
  root.add(leftFoot)

  const rightFoot = new THREE.Mesh(footGeo, trimMat)
  rightFoot.scale.set(0.95, 0.62, 1.35)
  rightFoot.position.set(0.095, 0.045, 0.02)
  rightFoot.castShadow = true
  root.add(rightFoot)

  // Rounded capsule torso
  const torsoGeo = track(new THREE.CapsuleGeometry(0.175, 0.21, 10, 22))
  const torso = new THREE.Mesh(torsoGeo, shellMat)
  torso.position.y = 0.31
  torso.castShadow = true
  bodyPivot.add(torso)

  // Subtle metallic collar ring
  const collarGeo = track(new THREE.TorusGeometry(0.125, 0.018, 10, 28))
  const collar = new THREE.Mesh(collarGeo, trimMat)
  collar.rotation.x = Math.PI / 2
  collar.position.y = 0.49
  bodyPivot.add(collar)

  // Glowing chest emblem
  const badgeGeo = track(new THREE.CapsuleGeometry(0.028, 0.065, 6, 12))
  const badge = new THREE.Mesh(badgeGeo, glowMat)
  badge.rotation.z = Math.PI / 2
  badge.position.set(0, 0.34, 0.175)
  bodyPivot.add(badge)

  // Cute wide pill-shaped head
  const headPivot = new THREE.Group()
  headPivot.position.y = 0.69
  bodyPivot.add(headPivot)

  const headGeo = track(new THREE.SphereGeometry(0.245, 28, 22))
  const headMesh = new THREE.Mesh(headGeo, shellMat)
  headMesh.scale.set(1.08, 0.92, 0.96)
  headMesh.castShadow = true
  headPivot.add(headMesh)

  // Glossy dark face visor
  const visorGeo = track(new THREE.SphereGeometry(0.215, 24, 18))
  const visor = new THREE.Mesh(visorGeo, visorMat)
  visor.scale.set(0.92, 0.68, 0.48)
  visor.position.set(0, -0.008, 0.145)
  headPivot.add(visor)

  // Cute blinking glowing pill eyes
  const eyeGeo = track(new THREE.CapsuleGeometry(0.026, 0.036, 8, 12))
  const leftEye = new THREE.Mesh(eyeGeo, glowMat)
  leftEye.position.set(-0.072, 0.005, 0.242)
  headPivot.add(leftEye)

  const rightEye = new THREE.Mesh(eyeGeo, glowMat)
  rightEye.position.set(0.072, 0.005, 0.242)
  headPivot.add(rightEye)

  // Cute side ear pods
  const earGeo = track(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 16))
  const leftEar = new THREE.Mesh(earGeo, trimMat)
  leftEar.rotation.z = Math.PI / 2
  leftEar.position.set(-0.268, 0.0, 0)
  headPivot.add(leftEar)

  const rightEar = new THREE.Mesh(earGeo, trimMat)
  rightEar.rotation.z = Math.PI / 2
  rightEar.position.set(0.268, 0.0, 0)
  headPivot.add(rightEar)

  // Receptionist boom mic
  if (style.hasHeadset) {
    const micGeo = track(new THREE.CapsuleGeometry(0.01, 0.11, 4, 8))
    const mic = new THREE.Mesh(micGeo, darkJointMat)
    mic.rotation.z = Math.PI / 2.6
    mic.rotation.y = 0.45
    mic.position.set(0.19, -0.06, 0.18)
    headPivot.add(mic)
  }

  // Top cute antenna(s)
  const addAntenna = (xOffset: number, tiltZ: number) => {
    const stemGeo = track(new THREE.CylinderGeometry(0.012, 0.016, 0.11, 10))
    const stem = new THREE.Mesh(stemGeo, darkJointMat)
    stem.position.set(xOffset, 0.25, 0)
    stem.rotation.z = tiltZ
    headPivot.add(stem)

    const bulbGeo = track(new THREE.SphereGeometry(0.032, 12, 12))
    const bulb = new THREE.Mesh(bulbGeo, glowMat)
    bulb.position.set(xOffset - Math.sin(tiltZ) * 0.06, 0.315, 0)
    headPivot.add(bulb)
  }

  if (style.hasDualAntenna) {
    addAntenna(-0.08, 0.24)
    addAntenna(0.08, -0.24)
  } else {
    addAntenna(0, 0)
  }

  // Articulated cute arms (shoulder joint + rounded capsule arm + rounded mitten)
  const buildArm = (side: -1 | 1) => {
    const pivot = new THREE.Group()
    pivot.position.set(side * 0.225, 0.445, 0)

    const shoulderGeo = track(new THREE.SphereGeometry(0.048, 12, 12))
    const shoulder = new THREE.Mesh(shoulderGeo, darkJointMat)
    pivot.add(shoulder)

    const armGeo = track(new THREE.CapsuleGeometry(0.042, 0.13, 8, 12))
    const arm = new THREE.Mesh(armGeo, shellMat)
    arm.position.set(side * 0.015, -0.095, 0)
    arm.rotation.z = side * 0.12
    arm.castShadow = true
    pivot.add(arm)

    const handGeo = track(new THREE.SphereGeometry(0.05, 14, 12))
    const hand = new THREE.Mesh(handGeo, trimMat)
    hand.position.set(side * 0.03, -0.195, 0.015)
    pivot.add(hand)

    bodyPivot.add(pivot)
    return pivot
  }

  const leftArmPivot = buildArm(-1)
  const rightArmPivot = buildArm(1)

  // Overhead anchor for 3D-to-2D projected talking bubbles
  const headAnchor = new THREE.Object3D()
  headAnchor.position.set(0, 1.18, 0)
  root.add(headAnchor)

  return {
    role,
    root,
    bodyPivot,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    leftFoot,
    rightFoot,
    leftEye,
    rightEye,
    headAnchor,
    disposables,
  }
}

/**
 * Animates arms, feet, bobbing, head tilt, and eye blink for the given pose.
 */
export function animateCuteRobot(
  rig: CuteRobotRig,
  pose: RobotPose,
  elapsed: number,
  phaseOffset: number
) {
  const t = elapsed + phaseOffset

  // Natural blinking every ~3.4 seconds
  const blinkCycle = t % 3.4
  const eyeScaleY = blinkCycle > 3.25 ? 0.15 : 1
  rig.leftEye.scale.y = THREE.MathUtils.lerp(rig.leftEye.scale.y, eyeScaleY, 0.45)
  rig.rightEye.scale.y = THREE.MathUtils.lerp(rig.rightEye.scale.y, eyeScaleY, 0.45)

  if (pose === "walking") {
    const stride = Math.sin(t * 9.5)
    rig.bodyPivot.position.y = Math.abs(stride) * 0.035
    rig.headPivot.rotation.z = stride * 0.05
    rig.headPivot.rotation.x = 0.04
    rig.leftArmPivot.rotation.set(stride * 0.62, 0, -0.1)
    rig.rightArmPivot.rotation.set(-stride * 0.62, 0, 0.1)
    rig.leftFoot.position.z = 0.02 + stride * 0.075
    rig.rightFoot.position.z = 0.02 - stride * 0.075
    rig.leftFoot.position.y = 0.045 + Math.max(0, stride) * 0.03
    rig.rightFoot.position.y = 0.045 + Math.max(0, -stride) * 0.03
    return
  }

  // Seated / standing idle foot alignment
  rig.leftFoot.position.set(-0.095, 0.045, 0.02)
  rig.rightFoot.position.set(0.095, 0.045, 0.02)

  if (pose === "typing") {
    rig.bodyPivot.position.y = Math.sin(t * 2.4) * 0.012
    rig.headPivot.rotation.x = 0.12 + Math.sin(t * 2.0) * 0.04
    rig.headPivot.rotation.z = Math.sin(t * 1.4) * 0.04
    rig.leftArmPivot.rotation.set(-0.92 + Math.sin(t * 15) * 0.16, 0, -0.18)
    rig.rightArmPivot.rotation.set(-0.92 + Math.cos(t * 15) * 0.16, 0, 0.18)
    return
  }

  if (pose === "phone") {
    rig.bodyPivot.position.y = Math.sin(t * 2.2) * 0.012
    rig.headPivot.rotation.x = 0.04
    rig.headPivot.rotation.z = -0.08 + Math.sin(t * 3.1) * 0.05
    rig.leftArmPivot.rotation.set(-0.85 + Math.sin(t * 8) * 0.1, 0, -0.16)
    rig.rightArmPivot.rotation.set(-1.35 + Math.sin(t * 4) * 0.06, 0, -0.45)
    return
  }

  if (pose === "waving") {
    rig.bodyPivot.position.y = Math.abs(Math.sin(t * 5)) * 0.028
    rig.headPivot.rotation.x = -0.04
    rig.headPivot.rotation.z = 0.08
    rig.leftArmPivot.rotation.set(-0.18, 0, -0.12)
    rig.rightArmPivot.rotation.set(-2.45, 0, 0.35 + Math.sin(t * 13) * 0.32)
    return
  }

  // "talking" pose (animated hand gestures + playful head nods)
  rig.bodyPivot.position.y = Math.sin(t * 4.5) * 0.02
  rig.headPivot.rotation.x = Math.sin(t * 6.5) * 0.08
  rig.headPivot.rotation.z = Math.sin(t * 3.2) * 0.07
  rig.leftArmPivot.rotation.set(-0.68 + Math.sin(t * 8.5) * 0.32, 0, -0.22)
  rig.rightArmPivot.rotation.set(-0.68 + Math.cos(t * 8.5) * 0.32, 0, 0.22)
}
