import * as THREE from 'three'

/**
 * Low-poly rider (pengendara) with simple two-bone IK for arms and legs.
 * Coordinates are rider-local: +x forward, +y up, z lateral, origin on the ground.
 * While riding, the rider's root follows the motorcycle's transform exactly, so the riding
 * pose is authored in motorcycle-local coordinates.
 */

const DOWN = new THREE.Vector3(0, -1, 0)

const THIGH = 0.43
const SHIN = 0.43
const UPPER_ARM = 0.32
const FOREARM = 0.3
const TORSO_H = 0.5
const SHOULDER_Z = 0.19
const HIP_Z = 0.09

const SKIN = ['#f1c9a0', '#d9a273', '#b9794d', '#8c5a3a']
const JACKET = ['#c0392b', '#2c6e49', '#1f4e79', '#e0a100', '#3d3d3d', '#6b3fa0', '#0f8b8d']
const HELMET = ['#f2f2f2', '#1d1d1d', '#d62828', '#2a6f97', '#f4a300', '#4f772d']
const PANTS = ['#2b3a55', '#1e1e1e', '#4b4b3c', '#35495e']

// Riding pose per motorcycle category (motorcycle-local coordinates)
const RIDE = {
  matic: { hip: [-0.28, 0.9], lean: 0.3, hand: [0.36, 0.97, 0.24], foot: [0.16, 0.31, 0.15] },
  bebek: { hip: [-0.3, 0.9], lean: 0.3, hand: [0.34, 0.99, 0.28], foot: [0.1, 0.33, 0.2] },
  sport: { hip: [-0.2, 0.89], lean: 0.8, hand: [0.42, 0.89, 0.25], foot: [-0.1, 0.4, 0.2] },
  naked: { hip: [-0.28, 0.9], lean: 0.32, hand: [0.4, 0.99, 0.3], foot: [-0.02, 0.34, 0.2] },
}

const STAND = { hip: [0, 0.87], lean: 0.04, hand: [0.1, 0.78, 0.23], foot: [0, 0.08, 0.1] }

const TRANSITION_SECONDS = 1.1

const hash = (str) => {
  let h = 2166136261
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
const pick = (arr, seed, salt) => arr[(seed >>> salt) % arr.length]
const ease = (t) => t * t * (3 - 2 * t)

function normalizeAngle(a) {
  let x = a
  while (x > Math.PI) x -= Math.PI * 2
  while (x < -Math.PI) x += Math.PI * 2
  return x
}

/** Two-bone IK. Returns { joint, end } (end may fall short when the target is out of reach). */
function solveTwoBone(root, target, lenA, lenB, hint) {
  const toTarget = target.clone().sub(root)
  const dist = toTarget.length()
  const dir = toTarget.clone().normalize()
  const maxD = (lenA + lenB) * 0.995
  const minD = Math.abs(lenA - lenB) + 0.02
  const d = Math.min(Math.max(dist, minD), maxD)
  const a = (lenA * lenA - lenB * lenB + d * d) / (2 * d)
  const h = Math.sqrt(Math.max(lenA * lenA - a * a, 0))
  const perp = hint.clone().sub(dir.clone().multiplyScalar(hint.dot(dir)))
  if (perp.lengthSq() < 1e-6) perp.set(0, 1, 0)
  perp.normalize()
  const joint = root.clone().addScaledVector(dir, a).addScaledVector(perp, h)
  const end = root.clone().addScaledVector(dir, d)
  return { joint, end }
}

function orient(group, from, to) {
  group.position.copy(from)
  const dir = to.clone().sub(from)
  if (dir.lengthSq() < 1e-8) return
  group.quaternion.setFromUnitVectors(DOWN, dir.normalize())
}

function makeLimb(length, radius, mat) {
  const g = new THREE.Group()
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.85, length, 8), mat)
  m.position.y = -length / 2
  m.castShadow = true
  g.add(m)
  return g
}

export function createRider({ category = 'matic', gender = 'L', seedKey = 'rider' } = {}) {
  const seed = hash(seedKey)
  const female = gender === 'P'
  const skinMat = new THREE.MeshStandardMaterial({ color: pick(SKIN, seed, 3), roughness: 0.8 })
  const jacketMat = new THREE.MeshStandardMaterial({ color: pick(JACKET, seed, 6), roughness: 0.75 })
  const pantsMat = new THREE.MeshStandardMaterial({ color: pick(PANTS, seed, 9), roughness: 0.85 })
  const helmetMat = new THREE.MeshStandardMaterial({ color: pick(HELMET, seed, 12), roughness: 0.35, metalness: 0.2 })
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#1b1b1b', roughness: 0.9 })
  const darkMat = new THREE.MeshStandardMaterial({ color: '#111111', roughness: 0.6 })
  const hairMat = new THREE.MeshStandardMaterial({ color: '#171212', roughness: 0.9 })

  const group = new THREE.Group()
  group.name = 'Rider'
  const body = new THREE.Group() // scaled as a whole
  body.scale.setScalar(female ? 0.95 : 1)
  group.add(body)

  const shadowed = (mesh) => {
    mesh.castShadow = true
    return mesh
  }

  // Pelvis
  const pelvis = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.32), pantsMat))
  body.add(pelvis)

  // Torso (rotates about hip for forward lean)
  const torso = new THREE.Group()
  body.add(torso)
  const chest = shadowed(
    new THREE.Mesh(new THREE.BoxGeometry(0.22, TORSO_H, female ? 0.31 : 0.36), jacketMat),
  )
  chest.position.y = TORSO_H / 2
  torso.add(chest)
  const shoulders = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.09, 0.42), jacketMat))
  shoulders.position.y = TORSO_H - 0.04
  torso.add(shoulders)

  // Head
  const head = new THREE.Group()
  head.position.y = TORSO_H + 0.04
  torso.add(head)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.08, 8), skinMat)
  neck.position.y = 0.02
  head.add(neck)
  const skull = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), skinMat))
  skull.position.y = 0.13
  head.add(skull)
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), darkMat)
    eye.position.set(0.088, 0.145, side * 0.035)
    head.add(eye)
  }
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.014, 0.05), darkMat)
  mouth.position.set(0.096, 0.095, 0)
  head.add(mouth)
  // Half-face helmet (dome) + strap
  const helmet = shadowed(
    new THREE.Mesh(new THREE.SphereGeometry(0.118, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), helmetMat),
  )
  helmet.position.set(-0.01, 0.14, 0)
  head.add(helmet)
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.012, 0.15), helmetMat)
  visor.position.set(0.1, 0.205, 0)
  visor.rotation.z = -0.15
  head.add(visor)
  if (female) {
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), hairMat)
    tail.position.set(-0.13, 0.09, 0)
    head.add(tail)
  }

  // Limbs
  const arms = [-1, 1].map((side) => ({
    side,
    upper: makeLimb(UPPER_ARM, 0.04, jacketMat),
    lower: makeLimb(FOREARM, 0.034, jacketMat),
    hand: new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), skinMat),
  }))
  const legs = [-1, 1].map((side) => ({
    side,
    upper: makeLimb(THIGH, 0.065, pantsMat),
    lower: makeLimb(SHIN, 0.05, pantsMat),
    foot: shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.07, 0.09), shoeMat)),
  }))
  for (const a of arms) body.add(a.upper, a.lower, a.hand)
  for (const l of legs) body.add(l.upper, l.lower, l.foot)

  const ridePose = (() => {
    const r = RIDE[category] ?? RIDE.matic
    return { hipX: r.hip[0], hipY: r.hip[1], lean: r.lean, hand: new THREE.Vector3(...r.hand), foot: new THREE.Vector3(...r.foot) }
  })()
  const standPose = {
    hipX: STAND.hip[0], hipY: STAND.hip[1], lean: STAND.lean,
    hand: new THREE.Vector3(...STAND.hand), foot: new THREE.Vector3(...STAND.foot),
  }

  const state = {
    mode: 'riding', // riding | dismounting | standing | mounting
    progress: 0, // 0 = riding, 1 = standing
    standPos: new THREE.Vector3(),
    standYaw: 0,
    speaking: false,
    gesture: 0,
    docAction: 'none', // none | taking | extending
    takeWeight: 0,
    extendWeight: 0,
    clock: 0,
  }

  const hipLocal = new THREE.Vector3()
  const tmpHead = new THREE.Vector3()

  function applyPose(e, time) {
    const hipX = THREE.MathUtils.lerp(ridePose.hipX, standPose.hipX, e)
    const hipY = THREE.MathUtils.lerp(ridePose.hipY, standPose.hipY, e) + Math.sin(time * 1.6) * 0.004 * e
    let lean = THREE.MathUtils.lerp(ridePose.lean, standPose.lean, e) + state.extendWeight * 0.08 * e
    const handBase = new THREE.Vector3().lerpVectors(ridePose.hand, standPose.hand, e)
    const footBase = new THREE.Vector3().lerpVectors(ridePose.foot, standPose.foot, e)

    // Arm gesture while talking (right arm raised and moving)
    const g = state.gesture * e
    const gestureHand = new THREE.Vector3(0.3 + Math.sin(time * 5) * 0.03, 1.02 + Math.sin(time * 7) * 0.04, 0.2)
    const takeHand = new THREE.Vector3(0.16, 1.02, 0.2)
    const extendHand = new THREE.Vector3(0.56, 1.18, 0.1)

    // Make sure the arms can reach the grips: lean further forward when needed
    const reach = (UPPER_ARM + FOREARM) * 0.93
    const farthest = () => {
      const sx = hipX + TORSO_H * 0.92 * Math.sin(lean)
      const sy = hipY + TORSO_H * 0.92 * Math.cos(lean)
      const dx = handBase.x - sx
      const dy = handBase.y - sy
      const dz = Math.abs(handBase.z) - SHOULDER_Z
      return Math.sqrt(dx * dx + dy * dy + dz * dz)
    }
    if (e < 0.5) {
      while (farthest() > reach && lean < 1.25) lean += 0.03
    }

    hipLocal.set(hipX, hipY, 0)
    pelvis.position.copy(hipLocal)
    torso.position.copy(hipLocal)
    torso.rotation.z = -lean
    head.rotation.z = lean * 0.85

    // Walking: lift feet during transitions
    const walking = e > 0.02 && e < 0.98 ? Math.sin(state.progress * Math.PI * 5) : 0

    const sh = (side) =>
      new THREE.Vector3(
        hipX + TORSO_H * 0.92 * Math.sin(lean),
        hipY + TORSO_H * 0.92 * Math.cos(lean),
        side * SHOULDER_Z,
      )
    const hp = (side) => new THREE.Vector3(hipX, hipY - 0.02, side * HIP_Z)

    for (const arm of arms) {
      const shoulder = sh(arm.side)
      const target = handBase.clone()
      target.z = arm.side * Math.abs(handBase.z)
      if (arm.side > 0) {
        if (g > 0.01) target.lerp(gestureHand, g)
        if (state.takeWeight > 0.01) target.lerp(takeHand, state.takeWeight * e)
        if (state.extendWeight > 0.01) target.lerp(extendHand, state.extendWeight * e)
      }
      const { joint, end } = solveTwoBone(shoulder, target, UPPER_ARM, FOREARM, new THREE.Vector3(-0.3, -1, arm.side * 0.5))
      orient(arm.upper, shoulder, joint)
      orient(arm.lower, joint, end)
      arm.hand.position.copy(end)
    }
    for (const leg of legs) {
      const hip = hp(leg.side)
      const target = footBase.clone()
      target.z = leg.side * Math.abs(footBase.z)
      const stepSign = leg.side > 0 ? 1 : -1
      target.y += Math.max(0, walking * stepSign) * 0.12
      target.x += walking * stepSign * 0.08
      const { joint, end } = solveTwoBone(hip, target, THIGH, SHIN, new THREE.Vector3(1, 0.1, leg.side * 0.25))
      orient(leg.upper, hip, joint)
      orient(leg.lower, joint, end)
      leg.foot.position.set(end.x + 0.05, end.y - 0.03, end.z)
    }

    // Mouth flap
    mouth.scale.y = state.speaking ? 0.6 + Math.abs(Math.sin(time * 13)) * 2.2 : 0.6
  }

  applyPose(0, 0)

  return {
    group,
    get mode() {
      return state.mode
    },
    get speaking() {
      return state.speaking
    },
    setSpeaking(v) {
      state.speaking = Boolean(v)
    },
    setDocumentAction(action) {
      state.docAction = action || 'none'
    },
    /** Rider climbs off and walks to `standPos`, turning to face `lookAt` (x, z). */
    startDismount(standPos, lookAt) {
      if (state.mode !== 'riding') return
      state.standPos.copy(standPos)
      state.standYaw = Math.atan2(-(lookAt.z - standPos.z), lookAt.x - standPos.x)
      state.mode = 'dismounting'
    },
    startMount() {
      if (state.mode === 'standing' || state.mode === 'dismounting') state.mode = 'mounting'
    },
    isRiding() {
      return state.mode === 'riding'
    },
    isStanding() {
      return state.mode === 'standing'
    },
    /**
     * Advance animation. `motor` is the motorcycle group; `onMode(mode)` is called when the
     * rider finishes a transition ('standing' or 'riding').
     */
    update(dt, motor, onMode) {
      state.clock += dt
      const prevMode = state.mode
      if (state.mode === 'dismounting') {
        state.progress = Math.min(1, state.progress + dt / TRANSITION_SECONDS)
        if (state.progress >= 1) state.mode = 'standing'
      } else if (state.mode === 'mounting') {
        state.progress = Math.max(0, state.progress - dt / TRANSITION_SECONDS)
        if (state.progress <= 0) state.mode = 'riding'
      }
      const e = ease(state.progress)

      const targetGesture = state.speaking && state.mode === 'standing' ? 1 : 0
      state.gesture += (targetGesture - state.gesture) * Math.min(1, 6 * dt)

      const takeTarget = state.docAction === 'taking' && state.mode === 'standing' ? 1 : 0
      const extendTarget = state.docAction === 'extending' && state.mode === 'standing' ? 1 : 0
      state.takeWeight += (takeTarget - state.takeWeight) * Math.min(1, 8 * dt)
      state.extendWeight += (extendTarget - state.extendWeight) * Math.min(1, 7 * dt)

      if (state.mode === 'riding') {
        group.position.copy(motor.position)
        group.rotation.copy(motor.rotation)
      } else {
        group.position.lerpVectors(motor.position, state.standPos, e)
        group.position.y += Math.sin(Math.PI * e) * 0.05
        const yaw = motor.rotation.y + normalizeAngle(state.standYaw - motor.rotation.y) * e
        group.rotation.set(motor.rotation.x * (1 - e), yaw, 0)
      }
      applyPose(e, state.clock)

      if (state.mode !== prevMode && (state.mode === 'standing' || state.mode === 'riding')) {
        onMode?.(state.mode)
      }
    },
    getHeadWorld(out = new THREE.Vector3()) {
      group.updateWorldMatrix(true, false)
      tmpHead.set(0, 0.3, 0)
      head.localToWorld(out.copy(tmpHead))
      return out
    },
    getRightHandWorld(out = new THREE.Vector3()) {
      group.updateWorldMatrix(true, true)
      return arms[1].hand.getWorldPosition(out)
    },
  }
}
