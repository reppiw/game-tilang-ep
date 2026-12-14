import * as THREE from 'three'
import { createMotorcycleModel, VEHICLE_CATEGORIES } from './createMotorcycleModel'
import { createRider } from './createRider'
import { pickStnkVariation, ownerDisplayName } from '../../game/stnkData'
import { applyMod, planShiftMods } from '../../game/modifications'

const WHEEL_RADIUS_BY_CATEGORY = {
  matic: 0.25,
  bebek: 0.3,
  sport: 0.31,
  naked: 0.305,
}

export const INSPECT_SIDES = [
  { id: 0, label: 'Samping Kiri & Depan', angle: 0.26 },
  { id: 1, label: 'Tampak Depan', angle: Math.PI / 2 },
  { id: 2, label: 'Samping Kanan (Knalpot)', angle: Math.PI - 0.18 },
  { id: 3, label: 'Tampak Belakang', angle: Math.PI * 1.5 },
]

const BAY_FLOOR_Y = 0.045
const BAY_STOP_POS = new THREE.Vector3(0.55, BAY_FLOOR_Y, -2.0)
const SPAWN_POS = new THREE.Vector3(-19.5, BAY_FLOOR_Y, 1.35)
const QUEUE_HEAD_X = -6.0
const QUEUE_LANE_Z = 1.3
// Where the rider stands after climbing off, facing the officer in the booth
const RIDER_STAND_POS = new THREE.Vector3(1.45, 0, -3.5)
const OFFICER_LOOK_AT = { x: 0, z: -7.25 }

function normalizeAngle(angle) {
  let a = angle
  while (a > Math.PI) a -= Math.PI * 2
  while (a < -Math.PI) a += Math.PI * 2
  return a
}

function lerpAngle(current, target, t) {
  const diff = normalizeAngle(target - current)
  return current + diff * t
}

function disposeSubtree(root, customPlateTexture = null) {
  root.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose()
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
      for (const m of mats) m.dispose()
    }
  })
  customPlateTexture?.dispose()
}

/**
 * Generates a per-vehicle license plate texture matching its assigned identity.
 */
function createVehiclePlateTexture(plateText) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#14171c'
  ctx.fillRect(0, 0, 256, 128)
  ctx.strokeStyle = '#e5e7eb'
  ctx.lineWidth = 8
  ctx.strokeRect(8, 8, 240, 112)
  ctx.fillStyle = '#f8fafc'
  ctx.font = 'bold 40px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(plateText, 128, 56)
  ctx.font = 'bold 22px sans-serif'
  ctx.fillStyle = '#cbd5e1'
  ctx.fillText('08 · 28', 128, 98)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

function applyPlateTextureToVehicle(parts, plateTexture) {
  for (const key of ['plate_front', 'plate_rear']) {
    const plateGroup = parts?.[key]
    if (!plateGroup) continue
    plateGroup.traverse((child) => {
      if (child.isMesh && child.material && child.material.map) {
        child.material.map = plateTexture
        child.material.needsUpdate = true
      }
    })
  }
}

/**
 * Manages vehicle spawning, arrival paths, queue waiting slots, bay stop state,
 * 4-side inspection rotation, and departure transitions.
 */
export class VehicleQueueManager {
  constructor(vehicleLayer, vehicleTextures, options = {}) {
    this.vehicleLayer = vehicleLayer
    this.vehicleTextures = vehicleTextures
    this.queueSpacing = options.queueSpacing ?? 3.2
    this.onStateChange = options.onStateChange ?? null
    this.onEvent = options.onEvent ?? null

    this.vehicles = []
    this.nextId = 1
    this.categoryCursor = 0
    this.categorySpawnCounts = {}
    this.shiftMods = {}
    this.lastEmitKey = ''
  }

  /**
   * Computes world position for a given queue index (0 = front of queue).
   */
  getQueueSlotPosition(slotIndex) {
    return new THREE.Vector3(
      QUEUE_HEAD_X - slotIndex * this.queueSpacing,
      BAY_FLOOR_Y,
      QUEUE_LANE_Z,
    )
  }

  /**
   * Builds smooth waypoints from a vehicle's current position into the inspection bay.
   */
  buildBayEntryWaypoints(fromPos) {
    const waypoints = []
    if (fromPos.z > 0.2) {
      waypoints.push(new THREE.Vector3(-4.9, BAY_FLOOR_Y, 0.7))
      waypoints.push(new THREE.Vector3(-4.1, BAY_FLOOR_Y, -1.85))
    }
    waypoints.push(new THREE.Vector3(-1.4, BAY_FLOOR_Y, -2.0))
    waypoints.push(BAY_STOP_POS.clone())
    return waypoints
  }

  /**
   * Builds smooth waypoints from the inspection bay out onto the exit lane.
   */
  buildExitWaypoints() {
    return [
      new THREE.Vector3(4.5, BAY_FLOOR_Y, -2.0),
      new THREE.Vector3(6.4, BAY_FLOOR_Y, -1.85),
      new THREE.Vector3(9.4, BAY_FLOOR_Y, 1.35),
      new THREE.Vector3(23.5, BAY_FLOOR_Y, 1.35),
    ]
  }

  /**
   * Spawns a new trial motorcycle at the arrival lane and assigns it to bay or queue.
   */
  enqueueVehicle(category = null, startXOffset = 0) {
    const catId = category ?? VEHICLE_CATEGORIES[this.categoryCursor % VEHICLE_CATEGORIES.length].id
    const spawnIndex = this.categoryCursor
    this.categoryCursor += 1

    const catIndex = this.categorySpawnCounts[catId] ?? 0
    this.categorySpawnCounts[catId] = catIndex + 1
    const stnk = applyMod(pickStnkVariation(catId, catIndex), this.shiftMods[spawnIndex])

    const model = createMotorcycleModel(catId, this.vehicleTextures)
    const customPlateTexture = createVehiclePlateTexture(stnk.plateOnVehicle)
    applyPlateTextureToVehicle(model.parts, customPlateTexture)

    const id = this.nextId
    this.nextId += 1

    const spawnPos = SPAWN_POS.clone()
    spawnPos.x -= startXOffset
    model.group.position.copy(spawnPos)
    model.group.rotation.y = 0
    this.vehicleLayer.add(model.group)

    const rider = createRider({ category: model.category, gender: stnk.gender, seedKey: `${stnk.id}-${id}` })
    this.vehicleLayer.add(rider.group)

    const vehicle = {
      id,
      category: model.category,
      label: model.label,
      stnk,
      plateOnVehicle: stnk.plateOnVehicle,
      customPlateTexture,
      model,
      rider,
      wheelRadius: WHEEL_RADIUS_BY_CATEGORY[model.category] ?? 0.28,
      status: 'approaching', // approaching | waiting | inspecting | completed
      phase: 'to_queue', // to_bay | to_queue | exiting
      queueSlot: -1,
      waypoints: [],
      speed: 3.4,
      maxSpeed: 4.8,
      targetYaw: 0,
      inspectSide: 0,
      pendingBayEntry: false,
    }

    this.vehicles.push(vehicle)
    this.assignTargetForNewVehicle(vehicle)
    this.emitState(true)
    return vehicle
  }

  assignTargetForNewVehicle(vehicle) {
    const bayBusy = this.vehicles.some(
      (v) =>
        v.id !== vehicle.id &&
        (v.status === 'inspecting' ||
          v.phase === 'to_bay' ||
          (v.status === 'completed' && v.model.group.position.x < 3.2)),
    )

    if (!bayBusy) {
      vehicle.status = 'approaching'
      vehicle.phase = 'to_bay'
      vehicle.queueSlot = -1
      vehicle.waypoints = this.buildBayEntryWaypoints(vehicle.model.group.position)
      this.onEvent?.({ type: 'approach', vehicleId: vehicle.id, cc: vehicle.stnk.engineCc })
    } else {
      const queuedCount = this.vehicles.filter(
        (v) => v.id !== vehicle.id && (v.status === 'waiting' || v.phase === 'to_queue'),
      ).length
      vehicle.status = 'approaching'
      vehicle.phase = 'to_queue'
      vehicle.queueSlot = queuedCount
      vehicle.waypoints = [this.getQueueSlotPosition(queuedCount)]
    }
  }

  /**
   * Populates the initial trial queue (4 vehicles across all 4 categories).
   */
  resetTrialQueue() {
    this.clearAll()
    this.categoryCursor = 0
    this.categorySpawnCounts = {}
    this.shiftMods = planShiftMods()
    this.enqueueVehicle('matic', -9.0) // First vehicle already partway down approach road
    this.enqueueVehicle('bebek', -3.5)
    this.enqueueVehicle('sport', 1.0)
    this.enqueueVehicle('naked', 5.5)
    this.emitState(true)
  }

  clearAll() {
    for (const v of this.vehicles) {
      this.vehicleLayer.remove(v.model.group)
      disposeSubtree(v.model.group, v.customPlateTexture)
      this.vehicleLayer.remove(v.rider.group)
      disposeSubtree(v.rider.group)
    }
    this.vehicles = []
    this.nextId = 1
  }

  /**
   * Adjusts queue spacing dynamically and updates waiting vehicle positions smoothly.
   */
  setQueueSpacing(spacing) {
    this.queueSpacing = THREE.MathUtils.clamp(spacing, 2.4, 4.6)
    this.repositionWaitingQueue()
    this.emitState(true)
  }

  repositionWaitingQueue() {
    const waitingList = this.vehicles.filter((v) => v.status === 'waiting' || v.phase === 'to_queue')
    waitingList.forEach((v, idx) => {
      v.queueSlot = idx
      const targetPos = this.getQueueSlotPosition(idx)
      if (v.model.group.position.distanceTo(targetPos) > 0.08) {
        v.status = 'approaching'
        v.phase = 'to_queue'
        v.waypoints = [targetPos]
      }
    })
  }

  /**
   * Returns the motorcycle currently stopped in the bay (inspecting), if any.
   */
  getInspectingVehicle() {
    return this.vehicles.find((v) => v.status === 'inspecting') ?? null
  }

  /**
   * Rotates the inspecting vehicle across the 4 inspection sides (-1 left, +1 right).
   */
  rotateInspectSide(delta) {
    const current = this.getInspectingVehicle()
    if (!current) return null
    const count = INSPECT_SIDES.length
    current.inspectSide = (current.inspectSide + delta + count) % count
    current.targetYaw = INSPECT_SIDES[current.inspectSide].angle
    this.emitState(true)
    return current.inspectSide
  }

  setInspectSide(sideIndex) {
    const current = this.getInspectingVehicle()
    if (!current) return
    current.inspectSide = ((sideIndex % INSPECT_SIDES.length) + INSPECT_SIDES.length) % INSPECT_SIDES.length
    current.targetYaw = INSPECT_SIDES[current.inspectSide].angle
    this.emitState(true)
  }

  /**
   * Marks the inspecting vehicle as completed so it leaves the bay, and triggers the next
   * waiting vehicle in the queue once the bay is clear.
   */
  completeCurrentAndCallNext() {
    const current = this.getInspectingVehicle()
    if (!current) return false

    // The rider climbs back on first; the motorcycle leaves once they are seated (see update()).
    current.status = 'completed'
    current.phase = 'remounting'
    current.waypoints = []
    current.speed = 0
    current.maxSpeed = 5.2
    current.rider.setSpeaking(false)
    current.rider.setDocumentAction('none')
    current.rider.startMount()

    this.tryDispatchNextWaiting()
    this.emitState(true)
    return true
  }

  tryDispatchNextWaiting() {
    const bayBusy = this.vehicles.some(
      (v) =>
        v.status === 'inspecting' ||
        v.phase === 'to_bay' ||
        (v.status === 'completed' && v.model.group.position.x < 3.0),
    )
    if (bayBusy) return

    const nextInQueue = this.vehicles.find((v) => v.status === 'waiting' || v.phase === 'to_queue')
    if (!nextInQueue) return

    nextInQueue.status = 'approaching'
    nextInQueue.phase = 'to_bay'
    nextInQueue.queueSlot = -1
    nextInQueue.waypoints = this.buildBayEntryWaypoints(nextInQueue.model.group.position)
    this.onEvent?.({ type: 'approach', vehicleId: nextInQueue.id, cc: nextInQueue.stnk.engineCc })
    this.repositionWaitingQueue()
    this.emitState(true)
  }

  /**
   * Returns true if an exiting completed vehicle is currently passing through the boom gate.
   */
  isExitGateOpenNeeded() {
    return this.vehicles.some(
      (v) => v.status === 'completed' && v.model.group.position.x > 1.2 && v.model.group.position.x < 7.2,
    )
  }

  /**
   * Advances all vehicles frame-by-frame (movement, turning, lean, wheel rotation, cleanup).
   */
  update(dt) {
    const clampedDt = Math.min(dt, 0.05)
    let stateDirty = false
    const toRemove = []

    for (const v of this.vehicles) {
      const group = v.model.group
      const parts = v.model.parts

      if (v.waypoints.length > 0) {
        // Calculate total remaining distance for smooth braking
        let remainingDist = group.position.distanceTo(v.waypoints[0])
        for (let i = 0; i < v.waypoints.length - 1; i += 1) {
          remainingDist += v.waypoints[i].distanceTo(v.waypoints[i + 1])
        }

        const isExiting = v.phase === 'exiting'
        const targetSpeed = isExiting
          ? v.maxSpeed
          : Math.min(v.maxSpeed, Math.max(0.55, remainingDist * 1.65))

        const accel = targetSpeed > v.speed ? 4.2 : 5.6
        v.speed += (targetSpeed - v.speed) * Math.min(1, accel * clampedDt)

        let moveBudget = v.speed * clampedDt
        let movedDist = 0

        while (moveBudget > 0 && v.waypoints.length > 0) {
          const wp = v.waypoints[0]
          const deltaVec = wp.clone().sub(group.position)
          const dist = deltaVec.length()

          if (dist <= 0.06) {
            group.position.copy(wp)
            v.waypoints.shift()
            continue
          }

          const step = Math.min(moveBudget, dist)
          const dir = deltaVec.divideScalar(dist)
          group.position.addScaledVector(dir, step)
          movedDist += step
          moveBudget -= step

          // Smooth heading toward movement vector + subtle turn lean
          const moveYaw = Math.atan2(-dir.z, dir.x)
          const yawDiff = normalizeAngle(moveYaw - group.rotation.y)
          group.rotation.y = lerpAngle(group.rotation.y, moveYaw, Math.min(1, 7.5 * clampedDt))
          const targetLean = THREE.MathUtils.clamp(-yawDiff * 0.25, -0.14, 0.14)
          group.rotation.x += (targetLean - group.rotation.x) * Math.min(1, 6 * clampedDt)

          if (dist - step <= 0.04) {
            group.position.copy(wp)
            v.waypoints.shift()
          }
        }

        // Spin both wheels proportionally to traveled distance
        if (movedDist > 0) {
          const spinAngle = movedDist / v.wheelRadius
          if (parts.front_wheel) parts.front_wheel.rotation.z -= spinAngle
          if (parts.rear_wheel) parts.rear_wheel.rotation.z -= spinAngle
        }

        // Handle arrival at destination
        if (v.waypoints.length === 0) {
          v.speed = 0
          if (v.phase === 'to_bay') {
            v.status = 'inspecting'
            v.inspectSide = 0
            v.targetYaw = INSPECT_SIDES[0].angle
            v.rider.startDismount(RIDER_STAND_POS, OFFICER_LOOK_AT)
            this.onEvent?.({ type: 'arrived', vehicleId: v.id, cc: v.stnk.engineCc })
            stateDirty = true
          } else if (v.phase === 'to_queue') {
            v.status = 'waiting'
            v.targetYaw = 0
            stateDirty = true
          } else if (v.phase === 'exiting') {
            toRemove.push(v)
            stateDirty = true
          }
        }
      } else {
        // Stationary pose: smoothly align to targetYaw (for 4-side inspection or queue alignment)
        group.rotation.y = lerpAngle(group.rotation.y, v.targetYaw, Math.min(1, 7.0 * clampedDt))
        group.rotation.x += (0 - group.rotation.x) * Math.min(1, 8.0 * clampedDt)
      }

      v.rider.update(clampedDt, group, (mode) => {
        if (mode === 'standing' && v.status === 'inspecting') {
          this.onEvent?.({ type: 'rider_standing', vehicleId: v.id, stnk: v.stnk, gender: v.stnk.gender })
        }
        stateDirty = true
      })

      // Rider seated again after an inspection: now the motorcycle may leave
      if (v.phase === 'remounting' && v.rider.isRiding()) {
        v.phase = 'exiting'
        v.waypoints = this.buildExitWaypoints()
        v.speed = 1.4
        this.onEvent?.({ type: 'departing', vehicleId: v.id, cc: v.stnk.engineCc })
        stateDirty = true
      }
    }

    if (toRemove.length > 0) {
      for (const rem of toRemove) {
        this.vehicleLayer.remove(rem.model.group)
        disposeSubtree(rem.model.group, rem.customPlateTexture)
        this.vehicleLayer.remove(rem.rider.group)
        disposeSubtree(rem.rider.group)
      }
      this.vehicles = this.vehicles.filter((v) => !toRemove.includes(v))
    }

    // Dispatch next waiting vehicle as soon as an exiting motorcycle clears the bay
    this.tryDispatchNextWaiting()

    if (stateDirty) {
      this.emitState(true)
    }
  }

  /** Rider talking state (mouth + hand gesture) for the vehicle being inspected. */
  setActiveRiderSpeaking(speaking) {
    this.getInspectingVehicle()?.rider.setSpeaking(speaking)
  }

  /** Rider document handoff animation pose ('none' | 'taking' | 'extending'). */
  setActiveRiderDocumentAction(action) {
    this.getInspectingVehicle()?.rider.setDocumentAction(action)
  }

  /** World position of active rider's right hand (used for 3D STNK attachment). */
  getActiveRiderRightHand(out) {
    const v = this.getInspectingVehicle()
    if (!v) return null
    return v.rider.getRightHandWorld(out)
  }

  /** World position above the active rider's head (for the speech bubble). */
  getActiveRiderHead(out) {
    const v = this.getInspectingVehicle()
    if (!v) return null
    return v.rider.getHeadWorld(out)
  }

  getSnapshot() {
    const active = this.getInspectingVehicle()
    return {
      queueSpacing: Number(this.queueSpacing.toFixed(1)),
      activeVehicle: active
        ? {
            id: active.id,
            category: active.category,
            label: active.label,
            plateOnVehicle: active.plateOnVehicle,
            stnk: active.stnk,
            status: active.status,
            inspectSide: active.inspectSide,
            inspectSideLabel: INSPECT_SIDES[active.inspectSide].label,
            riderMode: active.rider.mode,
            riderName: ownerDisplayName(active.stnk),
            riderGender: active.stnk.gender,
          }
        : null,
      vehicles: this.vehicles.map((v) => ({
        id: v.id,
        category: v.category,
        label: v.label,
        plateOnVehicle: v.plateOnVehicle,
        status: v.status,
      })),
    }
  }

  emitState(force = false) {
    if (!this.onStateChange) return
    const snapshot = this.getSnapshot()
    const key = JSON.stringify(snapshot)
    if (!force && key === this.lastEmitKey) return
    this.lastEmitKey = key
    this.onStateChange(snapshot)
  }
}
