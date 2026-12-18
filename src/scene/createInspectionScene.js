import * as THREE from 'three'
import { createEnvironmentTextures } from './textures'
import { buildRoadAndInspectionArea } from './builders/environment'
import { buildCheckpointBooth } from './builders/booth'
import { buildCheckpointProps } from './builders/props'
import { buildSurroundings } from './builders/surroundings'
import { createVehicleTextures } from './vehicles/vehicleTextures'
import { VehicleQueueManager } from './vehicles/VehicleQueueManager'
import { SceneOptimizer } from './optimization/SceneOptimizer'
import { StnkHandoffManager } from './stnk/StnkHandoffManager'
import { InspectionClipboardManager } from './clipboard/InspectionClipboardManager'
import { VehicleInspectionMode } from './vehicles/VehicleInspectionMode'


const BOOTH_CAMERA_POS = new THREE.Vector3(0.0, 1.88, -7.25)
const BASE_LOOK_TARGET = new THREE.Vector3(0.35, 0.9, -2.0)

const DEFAULT_FOV = 47
const FOCUS_FOV = 33
const MIN_FOV = 24
const MAX_FOV = 56
const MAX_YAW_OFFSET = 0.34
const MAX_PITCH_OFFSET = 0.16

function disposeObjectSubtree(root) {
  root.traverse((obj) => {
    if (obj.geometry) {
      obj.geometry.dispose()
    }
    if (obj.material) {
      const materials = Array.isArray(obj.material) ? obj.material : [obj.material]
      for (const mat of materials) {
        mat.dispose()
      }
    }
  })
}

export function createInspectionScene(container, callbacks = {}) {
  const { onStatsUpdate = null, onQueueUpdate = null, onEvent = null } = callbacks
  const envTextures = createEnvironmentTextures()
  const vehicleTextures = createVehicleTextures()
  const optimizer = new SceneOptimizer()

  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#9ecae8')
  scene.fog = new THREE.Fog('#b5d7ee', 34, 76)

  const initialWidth = container.clientWidth || window.innerWidth
  const initialHeight = container.clientHeight || window.innerHeight
  const camera = new THREE.PerspectiveCamera(DEFAULT_FOV, initialWidth / Math.max(initialHeight, 1), 0.15, 120)
  camera.position.copy(BOOTH_CAMERA_POS)
  scene.add(camera)

  const baseDir = BASE_LOOK_TARGET.clone().sub(BOOTH_CAMERA_POS).normalize()
  const baseYaw = Math.atan2(-baseDir.x, -baseDir.z)
  const basePitch = Math.asin(baseDir.y)

  let yawOffset = 0
  let pitchOffset = 0
  let targetFov = DEFAULT_FOV
  let currentFov = DEFAULT_FOV

  const applyCameraOrientation = () => {
    const aspect = (container.clientWidth || window.innerWidth) / Math.max(container.clientHeight || window.innerHeight, 1)
    camera.aspect = aspect
    const aspectBoost = aspect < 1.4 ? (1.4 - aspect) * 12 : 0
    camera.fov = THREE.MathUtils.clamp(currentFov + aspectBoost, MIN_FOV, 62)

    const euler = new THREE.Euler(
      basePitch + pitchOffset,
      baseYaw + yawOffset,
      0,
      'YXZ',
    )
    camera.quaternion.setFromEuler(euler)
    camera.updateProjectionMatrix()
  }
  applyCameraOrientation()

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(initialWidth, initialHeight)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.06
  renderer.domElement.style.display = 'block'
  renderer.domElement.style.width = '100%'
  renderer.domElement.style.height = '100%'

  container.appendChild(renderer.domElement)

  const hemiLight = new THREE.HemisphereLight('#dff0ff', '#6c6558', 0.94)
  hemiLight.position.set(0, 24, 0)
  scene.add(hemiLight)

  const ambientLight = new THREE.AmbientLight('#ffffff', 0.26)
  scene.add(ambientLight)

  const sunLight = new THREE.DirectionalLight('#fff4de', 2.35)
  sunLight.position.set(14, 22, -10)
  sunLight.target.position.set(0, 0, 0)
  sunLight.castShadow = true
  sunLight.shadow.mapSize.width = 1536
  sunLight.shadow.mapSize.height = 1536
  sunLight.shadow.camera.near = 4
  sunLight.shadow.camera.far = 54
  sunLight.shadow.camera.left = -14
  sunLight.shadow.camera.right = 14
  sunLight.shadow.camera.top = 13
  sunLight.shadow.camera.bottom = -13
  sunLight.shadow.bias = -0.0005
  scene.add(sunLight)
  scene.add(sunLight.target)

  const fillLight = new THREE.DirectionalLight('#b4d4ff', 0.5)
  fillLight.position.set(-14, 10, 14)
  scene.add(fillLight)

  scene.add(buildRoadAndInspectionArea(envTextures, optimizer))
  const { group: boothGroup, beaconDomeMat } = buildCheckpointBooth(envTextures)
  scene.add(boothGroup)
  optimizer.registerCullable(boothGroup, { alwaysVisible: true })

  const propsGroup = buildCheckpointProps(envTextures, optimizer)
  scene.add(propsGroup)
  const boomPivot = propsGroup.userData.boomPivot

  scene.add(buildSurroundings(envTextures, optimizer))

  const vehicleLayer = new THREE.Group()
  vehicleLayer.name = 'InspectionVehicleLayer'
  scene.add(vehicleLayer)

  const queueManager = new VehicleQueueManager(vehicleLayer, vehicleTextures, {
    queueSpacing: 3.2,
    onStateChange: onQueueUpdate,
    onEvent,
  })
  const stnkHandoff = new StnkHandoffManager(scene, camera, queueManager, onEvent)
  const clipboard = new InspectionClipboardManager(scene, camera)
  const orbitalInspect = new VehicleInspectionMode(camera)
  queueManager.resetTrialQueue()

  const STNK_ROTATE_SPEED = 0.012
  const VEHICLE_ROTATE_SPEED = 0.01
  let vehicleInspect = false
  let isDragging = false
  let downX = 0
  let downY = 0
  let lastPointerX = 0
  let lastPointerY = 0
  const raycaster = new THREE.Raycaster()
  const ndcPointer = new THREE.Vector2()

  const handlePointerDown = (e) => {
    isDragging = true
    downX = e.clientX
    downY = e.clientY
    lastPointerX = e.clientX
    lastPointerY = e.clientY
  }

  const handlePointerMove = (e) => {
    if (!isDragging) return
    const dx = e.clientX - lastPointerX
    const dy = e.clientY - lastPointerY
    lastPointerX = e.clientX
    lastPointerY = e.clientY

    if (stnkHandoff.isInspecting()) {
      stnkHandoff.rotateBy(dx * STNK_ROTATE_SPEED, dy * STNK_ROTATE_SPEED)
      return
    }
    // Orbital camera saat mode inspeksi aktif
    if (orbitalInspect.isActive) {
      orbitalInspect.applyDrag(dx, dy)
      return
    }
    if (vehicleInspect) {
      queueManager.rotateInspectBy(dx * VEHICLE_ROTATE_SPEED)
      return
    }

    yawOffset = THREE.MathUtils.clamp(yawOffset + dx * 0.0022, -MAX_YAW_OFFSET, MAX_YAW_OFFSET)
    pitchOffset = THREE.MathUtils.clamp(pitchOffset + dy * 0.0018, -MAX_PITCH_OFFSET, MAX_PITCH_OFFSET)
  }

  const handlePointerUp = (e) => {
    if (!isDragging) return
    isDragging = false
    // Jangan proses klik scene saat mode inspeksi orbital aktif
    if (orbitalInspect.isActive) return
    const moved = Math.hypot(e.clientX - downX, e.clientY - downY)
    if (moved < 6 && e.target === renderer.domElement) {
      const rect = renderer.domElement.getBoundingClientRect()
      ndcPointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      ndcPointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(ndcPointer, camera)
      if (clipboard.mode !== 'desk') {
        if (clipboard.isOpen) {
          const mark = clipboard.getFieldAt(raycaster)
          if (mark) {
            onEvent?.({
              type: 'clipboard_field_clicked',
              fieldKey: mark.fieldKey,
              markType: mark.markType,
              vehicleId: queueManager.getInspectingVehicle()?.id,
            })
          }
        }
        return
      }
      const inspectingVehicleId = queueManager.getInspectingVehicle()?.id
      if (stnkHandoff.isHitByRaycaster(raycaster)) {
        onEvent?.({ type: 'stnk_clicked', vehicleId: inspectingVehicleId })
        return
      }
      if (clipboard.isHit(raycaster)) {
        if (inspectingVehicleId) onEvent?.({ type: 'clipboard_pickup', vehicleId: inspectingVehicleId })
        return
      }
      if (inspectingVehicleId && queueManager.isActiveVehicleHit(raycaster)) {
        onEvent?.({ type: 'vehicle_clicked', vehicleId: inspectingVehicleId })
      }
    }
  }

  const handleWheel = (e) => {
    e.preventDefault()
    if (stnkHandoff.isInspecting()) {
      stnkHandoff.zoomBy(-e.deltaY * 0.0015)
      return
    }
    // Zoom orbital saat mode inspeksi aktif
    if (orbitalInspect.isActive) {
      orbitalInspect.applyZoom(e.deltaY)
      return
    }
    targetFov = THREE.MathUtils.clamp(targetFov + e.deltaY * 0.015, MIN_FOV, MAX_FOV)
  }

  const dom = renderer.domElement
  dom.addEventListener('pointerdown', handlePointerDown)
  window.addEventListener('pointermove', handlePointerMove)
  window.addEventListener('pointerup', handlePointerUp)
  dom.addEventListener('wheel', handleWheel, { passive: false })

  const handleResize = () => {
    const width = container.clientWidth || window.innerWidth
    const height = container.clientHeight || window.innerHeight
    if (orbitalInspect.isActive) {
      camera.aspect = width / Math.max(height, 1)
      camera.updateProjectionMatrix()
    } else {
      applyCameraOrientation()
    }
    renderer.setSize(width, height)
  }
  window.addEventListener('resize', handleResize)

  const resetCamera = () => {
    yawOffset = 0
    pitchOffset = 0
    targetFov = DEFAULT_FOV
  }

  const zoomBy = (delta) => {
    targetFov = THREE.MathUtils.clamp(targetFov + delta, MIN_FOV, MAX_FOV)
  }

  const setFocusVehicle = (focused) => {
    if (focused) {
      yawOffset = 0
      pitchOffset = 0
      targetFov = FOCUS_FOV
    } else {
      targetFov = DEFAULT_FOV
    }
  }

  let frameId = 0
  const clock = new THREE.Clock()
  let lastTelemetryAt = -1

  const buildRenderStats = () => ({
    ...optimizer.lastStats,
    drawCalls: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
    fov: Math.round(camera.fov),
    yawDeg: Math.round((yawOffset * 180) / Math.PI),
  })

  const animate = () => {
    const dt = clock.getDelta()
    const elapsed = clock.elapsedTime

    queueManager.update(dt)

    if (boomPivot) {
      const targetGateRot = queueManager.isExitGateOpenNeeded() ? -1.15 : -0.62
      boomPivot.rotation.x += (targetGateRot - boomPivot.rotation.x) * Math.min(1, 5.0 * dt)
    }

    beaconDomeMat.emissiveIntensity = 0.8 + Math.sin(elapsed * 4.2) * 0.6

    // Update orbital inspection camera — override kamera utama saat aktif
    const orbResult = orbitalInspect.update(dt)
    if (!orbResult.active) {
      currentFov += (targetFov - currentFov) * 0.14
      applyCameraOrientation()
    } else if (orbResult.fovTarget !== null) {
      currentFov += (orbResult.fovTarget - currentFov) * 0.1
      const aspect = (container.clientWidth || window.innerWidth) / Math.max(container.clientHeight || window.innerHeight, 1)
      camera.aspect = aspect
      camera.fov = THREE.MathUtils.clamp(currentFov, MIN_FOV, 62)
      camera.updateProjectionMatrix()
    }

    stnkHandoff.update(dt)
    clipboard.update(dt)

    optimizer.update(camera)
    renderer.render(scene, camera)

    if (onStatsUpdate && elapsed - lastTelemetryAt >= 0.25) {
      lastTelemetryAt = elapsed
      onStatsUpdate(buildRenderStats())
    }

    frameId = window.requestAnimationFrame(animate)
  }
  animate()

  const projectWorldPoint = (world) => {
    const width = container.clientWidth || window.innerWidth
    const height = container.clientHeight || window.innerHeight
    if (orbitalInspect.isActive) {
      return orbitalInspect.projectToScreen(world, width, height)
    }

    const ndc = world.clone()
    ndc.project(camera)
    if (ndc.z > 1) return null
    const x = (ndc.x * 0.5 + 0.5) * width
    const y = (-ndc.y * 0.5 + 0.5) * height
    const margin = 60
    if (x < -margin || x > width + margin || y < -margin || y > height + margin) return null
    return { x, y }
  }

  return {
    resetCamera,
    zoomBy,
    setFocusVehicle,
    // ── Orbital inspection camera API ────────────────────────────────────────
    enterOrbitalInspect(onDone) {
      const vehicle = queueManager.getInspectingVehicle()
      orbitalInspect.enter(currentFov, onDone, vehicle?.model.group)
    },
    exitOrbitalInspect(onDone) {
      orbitalInspect.exit(() => {
        // Restore ke booth POV
        yawOffset = 0
        pitchOffset = 0
        targetFov = DEFAULT_FOV
        currentFov = DEFAULT_FOV
        applyCameraOrientation()
        onDone?.()
      })
    },
    isOrbitalInspectActive() {
      return orbitalInspect.isActive
    },
    /**
     * Proyeksikan titik 3D (anchor relatif ke vehicle group) ke koordinat screen.
     * Bekerja di semua mode kamera (booth maupun orbital).
     * @param {{ x, y, z }} anchor - posisi LOCAL di vehicle group
     * @returns {{ x, y } | null}
     */
    projectVehicleAnchor(anchor) {
      const v = queueManager.getInspectingVehicle()
      if (!v || !anchor) return null
      const world = new THREE.Vector3(anchor.x, anchor.y, anchor.z)
      v.model.group.localToWorld(world)
      return projectWorldPoint(world)
    },
    projectClipboardCenter() {
      const world = clipboard.root.getWorldPosition(new THREE.Vector3())
      return projectWorldPoint(world)
    },
    projectStnkCenter() {
      if (!stnkHandoff.stnkRoot.visible) return null
      const world = stnkHandoff.stnkRoot.getWorldPosition(new THREE.Vector3())
      return projectWorldPoint(world)
    },
    // ─────────────────────────────────────────────────────────────────────────
    completeAndCallNext: () => {
      stnkHandoff.reset()
      return queueManager.completeCurrentAndCallNext()
    },
    enqueueVehicle: (category = null) => queueManager.enqueueVehicle(category),
    resetQueue: () => {
      stnkHandoff.reset()
      return queueManager.resetTrialQueue()
    },
    startStnkHandoff: () => {
      const current = queueManager.getInspectingVehicle()
      return stnkHandoff.startHandoff(current?.id, current?.stnk)
    },
    resetStnkHandoff: () => stnkHandoff.reset(),
    getStnkHandoffState: () => stnkHandoff.state,
    getStnkCanvases: (stnk) => stnkHandoff.getCanvasesForStnk(stnk),
    setStnkFlipped: (flipped) => stnkHandoff.setFlipped(flipped),
    setStnkZoom: (level) => stnkHandoff.setZoomLevel(level),
    openClipboard: () => clipboard.open(),
    closeClipboard: () => clipboard.close(),
    setClipboardContent: (marks) => clipboard.setContent(marks),
    projectClipboardTopRight: () => clipboard.getTopRightScreen(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight,
    ),
    setVehicleInspect: (enabled) => {
      vehicleInspect = Boolean(enabled)
      setFocusVehicle(vehicleInspect)
    },
    setQueueSpacing: (spacing) => queueManager.setQueueSpacing(spacing),
    rotateInspectSide: (delta) => queueManager.rotateInspectSide(delta),
    setInspectSide: (idx) => queueManager.setInspectSide(idx),
    setRiderSpeaking: (speaking) => queueManager.setActiveRiderSpeaking(speaking),
    projectRiderHead: () => {
      const head = queueManager.getActiveRiderHead(new THREE.Vector3())
      if (!head) return null
      head.project(camera)
      if (head.z > 1) return null
      const w = container.clientWidth || window.innerWidth
      const h = container.clientHeight || window.innerHeight
      return { x: (head.x * 0.5 + 0.5) * w, y: (-head.y * 0.5 + 0.5) * h }
    },
    getQueueSnapshot: () => queueManager.getSnapshot(),
    dispose() {
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('resize', handleResize)
      dom.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      dom.removeEventListener('wheel', handleWheel)

      queueManager.clearAll()
      stnkHandoff.dispose()
      clipboard.dispose()
      disposeObjectSubtree(scene)
      envTextures.dispose()
      vehicleTextures.dispose()
      renderer.dispose()

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    },
  }
}
