/**
 * VehicleInspectionMode
 * Orbital camera controller untuk mode inspeksi 3D.
 * Kamera lerp dari posisi booth ke posisi orbital di luar pos,
 * lalu mengelilingi kendaraan via drag & zoom.
 * Saat exit, kamera lerp kembali ke snapshot posisi asli.
 */
import * as THREE from 'three'

// Kendaraan berhenti di BAY_STOP_POS (0.55, 0.045, -2.0)
// Target orbit sedikit di atas tengah kendaraan
const ORBIT_TARGET = new THREE.Vector3(0.55, 0.65, -2.0)

const INITIAL_RADIUS = 2.8
const MIN_RADIUS = 1.6
const MAX_RADIUS = 7.0

// Batas sudut polar vertikal
const MIN_PHI = 0.25   // ~14° dari atas
const MAX_PHI = 1.45   // ~83° dari atas

// theta=PI/2 → kamera di sisi kanan kendaraan (+X dari target)
// phi=1.3    → ~74° dari atas, hampir sejajar dengan kendaraan (eye-level)
const INITIAL_THETA = 1.2
const INITIAL_PHI   = 1.3

const DRAG_X = 0.013
const DRAG_Y = 0.009
const ZOOM_SPEED = 0.004
const LERP_SPEED = 7.5
const ARRIVE_EPS = 0.03

export class VehicleInspectionMode {
  constructor(camera) {
    this.camera = camera

    this._theta  = INITIAL_THETA
    this._phi    = INITIAL_PHI
    this._radius = INITIAL_RADIUS
    this._tTheta  = INITIAL_THETA
    this._tPhi    = INITIAL_PHI
    this._tRadius = INITIAL_RADIUS

    this._lerpPos  = new THREE.Vector3()
    this._lerpQuat = new THREE.Quaternion()

    this._snapPos  = new THREE.Vector3()
    this._snapQuat = new THREE.Quaternion()
    this._snapFov  = 47
    this._inspectionVehicleGroup = null
    this._vehicleBaseScale = new THREE.Vector3()
    this._vehicleFocusScale = new THREE.Vector3()

    // 'idle' | 'entering' | 'active' | 'exiting'
    this.phase = 'idle'

    this._onEnterDone = null
    this._onExitDone  = null
    this._tmp     = new THREE.Vector3()
    this._tmpQuat = new THREE.Quaternion()
  }

  _animateInspectionVehicle(dt) {
    if (!this._inspectionVehicleGroup) return
    const targetScale = this.phase === 'exiting' ? this._vehicleBaseScale : this._vehicleFocusScale
    this._inspectionVehicleGroup.scale.lerp(targetScale, Math.min(1, 7.5 * dt))
  }

  _restoreInspectionVehicleScale() {
    if (!this._inspectionVehicleGroup) return
    this._inspectionVehicleGroup.scale.copy(this._vehicleBaseScale)
    this._inspectionVehicleGroup = null
  }

  // Spherical → Cartesian, dioffset dari ORBIT_TARGET
  // theta=0   → +Z dari target (di belakang kendaraan, arah booth)
  // theta=PI/2 → +X dari target (kanan kendaraan)
  // theta=PI   → -Z dari target (depan kendaraan, jalan masuk)
  // theta=3PI/2 → -X dari target (kiri kendaraan)
  _orbitalPos(theta, phi, radius, out) {
    out.set(
      ORBIT_TARGET.x + radius * Math.sin(phi) * Math.sin(theta),
      ORBIT_TARGET.y + radius * Math.cos(phi),
      ORBIT_TARGET.z + radius * Math.sin(phi) * Math.cos(theta),
    )
    return out
  }

  _lookAtQuat(camPos, out) {
    // Gunakan camera.lookAt langsung (bukan Object3D dummy)
    // karena Camera di Three.js melihat ke -Z (berbeda dengan Object3D biasa)
    const saved = this.camera.position.clone()
    this.camera.position.copy(camPos)
    this.camera.lookAt(ORBIT_TARGET)
    out.copy(this.camera.quaternion)
    this.camera.position.copy(saved)
    return out
  }

  enter(snapFov, onDone, vehicleGroup = null) {
    if (this.phase === 'entering' || this.phase === 'active') return

    this._inspectionVehicleGroup = vehicleGroup
    if (vehicleGroup) {
      this._vehicleBaseScale.copy(vehicleGroup.scale)
      this._vehicleFocusScale.copy(vehicleGroup.scale).multiplyScalar(1.06)
    }

    this._snapPos.copy(this.camera.position)
    this._snapQuat.copy(this.camera.quaternion)
    this._snapFov = snapFov ?? 47

    this._theta  = INITIAL_THETA
    this._phi    = INITIAL_PHI
    this._radius = INITIAL_RADIUS
    this._tTheta  = INITIAL_THETA
    this._tPhi    = INITIAL_PHI
    this._tRadius = INITIAL_RADIUS

    this._lerpPos.copy(this.camera.position)
    this._lerpQuat.copy(this.camera.quaternion)

    this.phase = 'entering'
    this._onEnterDone = onDone ?? null
  }

  exit(onDone) {
    if (this.phase === 'idle' || this.phase === 'exiting') return

    this._orbitalPos(this._theta, this._phi, this._radius, this._lerpPos)
    this._lookAtQuat(this._lerpPos, this._lerpQuat)

    this.phase = 'exiting'
    this._onEnterDone = null
    this._onExitDone = onDone ?? null
  }

  update(dt) {
    if (this.phase === 'idle') return { active: false, fovTarget: null }

    const k = Math.min(1, LERP_SPEED * dt)

    if (this.phase === 'entering') {
      this._theta  += (this._tTheta  - this._theta)  * Math.min(1, 10 * dt)
      this._phi    += (this._tPhi    - this._phi)    * Math.min(1, 10 * dt)
      this._radius += (this._tRadius - this._radius) * Math.min(1, 10 * dt)

      const tPos  = this._orbitalPos(this._theta, this._phi, this._radius, this._tmp)
      const tQuat = this._lookAtQuat(tPos, this._tmpQuat)

      this._lerpPos.lerp(tPos, k)
      this._lerpQuat.slerp(tQuat, k)
      this.camera.position.copy(this._lerpPos)
      this.camera.quaternion.copy(this._lerpQuat)
      this.camera.updateProjectionMatrix()
      this._animateInspectionVehicle(dt)

      if (this._lerpPos.distanceTo(tPos) < ARRIVE_EPS) {
        this.phase = 'active'
        const cb = this._onEnterDone
        this._onEnterDone = null
        cb?.()
      }
      return { active: true, fovTarget: 44 }
    }

    if (this.phase === 'active') {
      this._theta  += (this._tTheta  - this._theta)  * Math.min(1, 10 * dt)
      this._phi    += (this._tPhi    - this._phi)    * Math.min(1, 10 * dt)
      this._radius += (this._tRadius - this._radius) * Math.min(1, 10 * dt)

      const pos  = this._orbitalPos(this._theta, this._phi, this._radius, this._tmp)
      const quat = this._lookAtQuat(pos, this._tmpQuat)
      this.camera.position.copy(pos)
      this.camera.quaternion.copy(quat)
      this.camera.updateProjectionMatrix()
      this._animateInspectionVehicle(dt)
      return { active: true, fovTarget: 44 }
    }

    if (this.phase === 'exiting') {
      this._lerpPos.lerp(this._snapPos, k)
      this._lerpQuat.slerp(this._snapQuat, k)
      this.camera.position.copy(this._lerpPos)
      this.camera.quaternion.copy(this._lerpQuat)
      this.camera.updateProjectionMatrix()
      this._animateInspectionVehicle(dt)

      if (this._lerpPos.distanceTo(this._snapPos) < ARRIVE_EPS) {
        this.camera.position.copy(this._snapPos)
        this.camera.quaternion.copy(this._snapQuat)
        this.camera.updateProjectionMatrix()
        this._restoreInspectionVehicleScale()
        this.phase = 'idle'
        const cb = this._onExitDone
        this._onExitDone = null
        cb?.()
        return { active: false, fovTarget: this._snapFov }
      }
      return { active: true, fovTarget: this._snapFov }
    }

    return { active: false, fovTarget: null }
  }

  applyDrag(dx, dy) {
    if (this.phase !== 'active') return
    this._tTheta -= dx * DRAG_X
    this._tPhi = THREE.MathUtils.clamp(this._tPhi + dy * DRAG_Y, MIN_PHI, MAX_PHI)
  }

  applyZoom(wheelDelta) {
    if (this.phase !== 'active') return
    this._tRadius = THREE.MathUtils.clamp(
      this._tRadius + wheelDelta * ZOOM_SPEED,
      MIN_RADIUS,
      MAX_RADIUS,
    )
  }

  projectToScreen(worldPos, w, h) {
    if (this.phase === 'idle') return null
    const v = worldPos.clone()
    v.project(this.camera)
    // Di belakang kamera
    if (v.z > 1) return null
    const sx = (v.x * 0.5 + 0.5) * w
    const sy = (-v.y * 0.5 + 0.5) * h
    // Di luar viewport (dengan sedikit toleransi agar label tidak terpotong di tepi)
    const margin = 60
    if (sx < -margin || sx > w + margin || sy < -margin || sy > h + margin) return null
    return { x: sx, y: sy }
  }

  get isActive() { return this.phase !== 'idle' }
  get isFullyActive() { return this.phase === 'active' }
}
