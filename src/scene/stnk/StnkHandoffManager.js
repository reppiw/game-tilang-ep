import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { StnkDynamicTextureSet } from './StnkDynamicTexture'
import stnkBackUrl from '../../assets/stnk-back.jpg'

const BASE = import.meta.env.BASE_URL ?? '/'
const STNK_MODEL_URL = `${BASE}models/STNK.glb`

const TAKING_DURATION = 0.55
const EXTENDING_DURATION = 0.65
const TRANSFERRING_DURATION = 0.78

const WINDOW_ARC_CONTROL = new THREE.Vector3(0.32, 1.5, -5.35)

const easeInOut = (t) => t * t * (3 - 2 * t)

function buildOfficerLeftHand() {
  const handGroup = new THREE.Group()
  handGroup.name = 'OfficerLeftHand'

  const sleeveMat = new THREE.MeshStandardMaterial({ color: '#1b3554', roughness: 0.7 })
  const cuffMat = new THREE.MeshStandardMaterial({ color: '#27496d', roughness: 0.65 })
  const skinMat = new THREE.MeshStandardMaterial({ color: '#d9a273', roughness: 0.78 })

  const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.26, 10), sleeveMat)
  forearm.rotation.x = Math.PI * 0.44
  forearm.rotation.z = -0.18
  forearm.position.set(-0.04, -0.08, 0.14)
  handGroup.add(forearm)

  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.035, 10), cuffMat)
  cuff.rotation.x = Math.PI * 0.44
  cuff.rotation.z = -0.18
  cuff.position.set(-0.015, -0.02, 0.045)
  handGroup.add(cuff)

  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.024, 0.086), skinMat)
  palm.position.set(0.005, 0.005, -0.025)
  palm.rotation.x = -0.18
  palm.rotation.z = -0.12
  handGroup.add(palm)
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.032, 4, 6), skinMat)
  thumb.position.set(0.042, 0.022, -0.025)
  thumb.rotation.z = 0.55
  thumb.rotation.x = -0.2
  handGroup.add(thumb)

  const fingers = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.018, 0.042), skinMat)
  fingers.position.set(0.002, 0.002, -0.078)
  fingers.rotation.x = 0.12
  handGroup.add(fingers)

  const gripAnchor = new THREE.Group()
  gripAnchor.name = 'OfficerLeftHandGripAnchor'
  gripAnchor.position.set(0.02, 0.075, -0.045)
  gripAnchor.rotation.set(Math.PI * 0.44, 0.16, -0.06)
  handGroup.add(gripAnchor)

  return { handGroup, gripAnchor }
}
export class StnkHandoffManager {
  constructor(scene, camera, queueManager, onEvent = null) {
    this.scene = scene
    this.camera = camera
    this.queueManager = queueManager
    this.onEvent = onEvent

    this.state = 'idle'
    this.timer = 0
    this.clock = 0
    this.activeVehicleId = null
    this.disposed = false
    this.flipped = false
    this.flipProgress = 0
    this.zoomLevel = 0
    this.zoomProgress = 0
    this.halfW = 0.115
    this.halfH = 0.038

    this.stnkRoot = new THREE.Group()
    this.stnkRoot.name = 'Stnk3DDocument'
    this.stnkRoot.visible = false
    this.scene.add(this.stnkRoot)

    this.modelHolder = new THREE.Group()
    this.stnkRoot.add(this.modelHolder)
    this.dynamicTextures = new StnkDynamicTextureSet()

    const { handGroup, gripAnchor } = buildOfficerLeftHand()
    this.leftHandGroup = handGroup
    this.gripAnchor = gripAnchor
    this.handRaise = 0
    this.leftHandGroup.position.set(-0.28, -0.62, -0.45)
    this.camera.add(this.leftHandGroup)

    this.inspectAnchor = new THREE.Group()
    this.inspectAnchor.name = 'StnkInspectCenterAnchor'
    this.inspectAnchor.position.set(0, 0.015, -0.46)
    this.inspectAnchor.rotation.set(Math.PI * 0.5, 0, 0)
    this.camera.add(this.inspectAnchor)

    this.transferStartPos = new THREE.Vector3()
    this.transferStartQuat = new THREE.Quaternion()
    this.tmpVecA = new THREE.Vector3()
    this.tmpVecB = new THREE.Vector3()
    this.tmpQuatA = new THREE.Quaternion()
    this.tmpQuatB = new THREE.Quaternion()
    this.tmpEuler = new THREE.Euler()

    this.loadStnkAsset()
    this.loadBackDesignImage()
  }

  loadBackDesignImage() {
    if (typeof Image === 'undefined') return
    const img = new Image()
    img.onload = () => {
      if (this.disposed) return
      this.dynamicTextures.setBackBaseImage(img)
      this.onEvent?.({ type: 'stnk_textures_ready' })
    }
    img.src = stnkBackUrl
  }

  loadStnkAsset() {
    const loader = new GLTFLoader()
    loader.load(
      STNK_MODEL_URL,
      (gltf) => {
        if (this.disposed) return
        const root = gltf.scene
        let frontMesh = null
        root.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = true
            obj.receiveShadow = true
            if (!frontMesh) frontMesh = obj
          }
        })
        if (frontMesh?.material) {
          const mat = Array.isArray(frontMesh.material) ? frontMesh.material[0] : frontMesh.material
          const baseImage = mat.map?.image ?? null
          if (baseImage) {
            this.dynamicTextures.setBaseImage(baseImage)
            this.onEvent?.({ type: 'stnk_textures_ready' })
          }
          mat.side = THREE.FrontSide
          mat.map = this.dynamicTextures.frontTexture
          mat.needsUpdate = true

         
          const backMat = new THREE.MeshStandardMaterial({
            map: this.dynamicTextures.backTexture,
            roughness: mat.roughness ?? 0.5,
            metalness: mat.metalness ?? 0,
            side: THREE.FrontSide,
          })
          const backMesh = new THREE.Mesh(frontMesh.geometry, backMat)
          backMesh.name = 'StnkBackFace'
          backMesh.rotation.z = Math.PI
          backMesh.position.y = -0.002
          backMesh.castShadow = true
          backMesh.receiveShadow = true
          frontMesh.add(backMesh)
        }
        root.updateMatrixWorld(true)
        const box = new THREE.Box3().setFromObject(root)
        const size = new THREE.Vector3()
        const center = new THREE.Vector3()
        box.getSize(size)
        box.getCenter(center)

        const maxHoriz = Math.max(size.x, size.z, 0.001)
        const targetWidth = 0.23
        const normScale = targetWidth / maxHoriz
        this.halfW = (size.x * normScale) / 2
        this.halfH = (size.z * normScale) / 2

        root.scale.multiplyScalar(normScale)
        root.position.set(-center.x * normScale, -center.y * normScale, -center.z * normScale)

        this.modelHolder.rotation.y = Math.PI
        this.modelHolder.add(root)
      },
      undefined,
      () => {
      },
    )
  }

  startHandoff(vehicleId, stnk = null) {
    if (!vehicleId) return
    if (stnk) this.dynamicTextures.updateForStnk(stnk)
    if (this.activeVehicleId === vehicleId && this.state !== 'idle') return

    this.activeVehicleId = vehicleId
    this.state = 'taking'
    this.timer = 0
    this.stnkRoot.visible = false
    this.queueManager.setActiveRiderDocumentAction('taking')
  }

  reset() {
    this.state = 'idle'
    this.timer = 0
    this.activeVehicleId = null
    this.flipped = false
    this.flipProgress = 0
    this.zoomLevel = 0
    this.zoomProgress = 0
    this.modelHolder.rotation.z = 0
    this.stnkRoot.scale.setScalar(1)
    this.stnkRoot.visible = false
    this.queueManager.setActiveRiderDocumentAction('none')
  }

  setFlipped(flipped) {
    this.flipped = Boolean(flipped)
  }

  setZoomLevel(level) {
    this.zoomLevel = THREE.MathUtils.clamp(Number(level) || 0, 0, 2)
  }

  getCanvasesForStnk(stnk = null) {
    if (stnk) this.dynamicTextures.updateForStnk(stnk)
    return {
      frontCanvas: this.dynamicTextures.frontCanvas,
      backCanvas: this.dynamicTextures.backCanvas,
      ready: Boolean(this.dynamicTextures.baseImage && this.dynamicTextures.backBaseImage),
    }
  }

  isHitByRaycaster(raycaster) {
    if (this.state !== 'held' || !this.stnkRoot.visible) return false
    return raycaster.intersectObject(this.stnkRoot, true).length > 0
  }

  getTopRightScreen(w, h) {
    if (this.state !== 'held' || !this.stnkRoot.visible || this.zoomProgress < 0.05) return null
    this.stnkRoot.updateMatrixWorld(true)
    const corners = [
      [-this.halfW, -this.halfH],
      [-this.halfW, this.halfH],
      [this.halfW, -this.halfH],
      [this.halfW, this.halfH],
    ]
    let topRight = null
    let topRightScore = -Infinity

    for (const [x, z] of corners) {
      const projected = this.tmpVecA
        .set(x, 0, z)
        .applyMatrix4(this.modelHolder.matrixWorld)
        .project(this.camera)
      if (projected.z < -1 || projected.z > 1) continue

      const screenX = (projected.x * 0.5 + 0.5) * w
      const screenY = (-projected.y * 0.5 + 0.5) * h
      const score = screenX / w - screenY / h
      if (score > topRightScore) {
        topRight = { x: screenX, y: screenY }
        topRightScore = score
      }
    }

    return topRight
  }

  update(dt) {
    const clampedDt = Math.min(dt, 0.05)
    this.clock += clampedDt

    const targetHandRaise = this.state === 'transferring' || (this.state === 'held' && this.zoomLevel === 0) ? 1 : 0
    this.handRaise += (targetHandRaise - this.handRaise) * Math.min(1, 8.5 * clampedDt)

    const targetZoom = this.state === 'held' ? this.zoomLevel : 0
    this.zoomProgress += (targetZoom - this.zoomProgress) * Math.min(1, 9.0 * clampedDt)

    const targetFlip = this.state === 'held' && this.flipped ? 1 : 0
    this.flipProgress += (targetFlip - this.flipProgress) * Math.min(1, 9.0 * clampedDt)
    this.modelHolder.rotation.z = easeInOut(THREE.MathUtils.clamp(this.flipProgress, 0, 1)) * Math.PI

    const z1 = Math.min(this.zoomProgress, 1)
    const z2 = Math.max(this.zoomProgress - 1, 0)

    const breathY = Math.sin(this.clock * 1.8) * 0.004 * this.handRaise
    const breathX = Math.cos(this.clock * 1.1) * 0.003 * this.handRaise

    this.leftHandGroup.position.set(
      THREE.MathUtils.lerp(-0.3, -0.25, this.handRaise) + breathX,
      THREE.MathUtils.lerp(-0.62, -0.19, this.handRaise) + breathY,
      THREE.MathUtils.lerp(-0.44, -0.49, this.handRaise),
    )
    this.leftHandGroup.visible = this.handRaise > 0.02

    const docScale = 1 + z1 * 0.95 + z2 * 0.6
    this.stnkRoot.scale.setScalar(this.state === 'held' ? docScale : 1)

    if (this.state === 'idle') return

    this.timer += clampedDt

    if (this.state === 'taking') {
      const p = Math.min(1, this.timer / TAKING_DURATION)
      if (p >= 0.45) {
        const handPos = this.queueManager.getActiveRiderRightHand(this.tmpVecA)
        if (handPos) {
          this.stnkRoot.visible = true
          this.stnkRoot.position.copy(handPos)
          this.stnkRoot.position.y += 0.02
          this.tmpEuler.set(Math.PI * 0.36, 0.35, 0)
          this.stnkRoot.quaternion.setFromEuler(this.tmpEuler)
        }
      }
      if (p >= 1) {
        this.state = 'extending'
        this.timer = 0
        this.queueManager.setActiveRiderDocumentAction('extending')
      }
      return
    }

    if (this.state === 'extending') {
      const p = Math.min(1, this.timer / EXTENDING_DURATION)
      const handPos = this.queueManager.getActiveRiderRightHand(this.tmpVecA)
      if (handPos) {
        this.stnkRoot.visible = true
        this.stnkRoot.position.copy(handPos)
        this.stnkRoot.position.y += 0.025
        this.tmpEuler.set(Math.PI * 0.42, 0.18, 0)
        this.stnkRoot.quaternion.setFromEuler(this.tmpEuler)
      }
      if (p >= 1) {
        this.transferStartPos.copy(this.stnkRoot.position)
        this.transferStartQuat.copy(this.stnkRoot.quaternion)
        this.state = 'transferring'
        this.timer = 0
        this.queueManager.setActiveRiderDocumentAction('none')
      }
      return
    }

    if (this.state === 'transferring') {
      const rawP = Math.min(1, this.timer / TRANSFERRING_DURATION)
      const t = easeInOut(rawP)

      this.camera.updateMatrixWorld(true)
      this.gripAnchor.getWorldPosition(this.tmpVecB)
      this.gripAnchor.getWorldQuaternion(this.tmpQuatB)

      const inv = 1 - t
      this.stnkRoot.position
        .set(0, 0, 0)
        .addScaledVector(this.transferStartPos, inv * inv)
        .addScaledVector(WINDOW_ARC_CONTROL, 2 * inv * t)
        .addScaledVector(this.tmpVecB, t * t)

      this.tmpQuatA.copy(this.transferStartQuat).slerp(this.tmpQuatB, t)
      this.stnkRoot.quaternion.copy(this.tmpQuatA)

      if (rawP >= 1) {
        this.state = 'held'
        this.timer = 0
        this.onEvent?.({ type: 'stnk_held', vehicleId: this.activeVehicleId })
      }
      return
    }

    if (this.state === 'held') {
      this.camera.updateMatrixWorld(true)
      this.gripAnchor.getWorldPosition(this.tmpVecA)
      this.gripAnchor.getWorldQuaternion(this.tmpQuatA)
      this.inspectAnchor.getWorldPosition(this.tmpVecB)
      this.inspectAnchor.getWorldQuaternion(this.tmpQuatB)

      this.stnkRoot.position.lerpVectors(this.tmpVecA, this.tmpVecB, z1)
      this.stnkRoot.quaternion.copy(this.tmpQuatA).slerp(this.tmpQuatB, z1)
    }
  }

  dispose() {
    this.disposed = true
    this.scene.remove(this.stnkRoot)
    this.camera.remove(this.leftHandGroup)
    this.camera.remove(this.inspectAnchor)

    const disposeObj = (root) => {
      root.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose()
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
          for (const m of mats) {
            m.map?.dispose()
            m.dispose()
          }
        }
      })
    }
    disposeObj(this.stnkRoot)
    disposeObj(this.leftHandGroup)
    this.dynamicTextures.dispose()
  }
}
