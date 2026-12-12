import * as THREE from 'three'
import {
  createLicensePlate,
  createMirrorAssembly,
  createSharedVehicleMaterials,
  createWheelAssembly,
  tagSelectablePart,
} from '../vehicleParts'

/**
 * Builds a 3D Motor Naked (Streetfighter / Exposed Frame) placeholder model
 * with selectable component groups. Facing +X, ground plane at Y = 0.
 */
export function createMotorNaked(textures, options = {}) {
  const root = new THREE.Group()
  root.name = 'vehicle_naked'

  const shared = createSharedVehicleMaterials(textures)
  const tankMat = new THREE.MeshStandardMaterial({
    color: options.color ?? '#d97706',
    roughness: 0.34,
    metalness: 0.36,
  })
  const frameMat = new THREE.MeshStandardMaterial({
    color: '#c81e1e',
    roughness: 0.38,
    metalness: 0.45,
  })
  const trimMat = new THREE.MeshStandardMaterial({
    color: '#1e242c',
    roughness: 0.65,
    metalness: 0.2,
  })
  const bronzeEngineMat = new THREE.MeshStandardMaterial({
    color: '#7c654c',
    roughness: 0.45,
    metalness: 0.55,
  })

  const parts = {}

  // 1. Chunky 17" Naked Alloy Wheels
  const wheelR = 0.305
  const frontWheel = createWheelAssembly({
    outerRadius: wheelR,
    tireTube: 0.052,
    spokeCount: 5,
    spokeStyle: 'alloy',
    hasDisc: true,
    discRadius: 0.155,
    tireMat: shared.tireMat,
    rimMat: shared.alloyMat,
    metalMat: shared.darkMetalMat,
    caliperColor: '#c81e1e',
  })
  frontWheel.position.set(0.69, wheelR, 0)
  tagSelectablePart(frontWheel, 'front_wheel', 'Roda Depan')
  root.add(frontWheel)
  parts.front_wheel = frontWheel

  const rearWheel = createWheelAssembly({
    outerRadius: wheelR,
    tireTube: 0.065,
    spokeCount: 5,
    spokeStyle: 'alloy',
    hasDisc: true,
    discRadius: 0.13,
    tireMat: shared.tireMat,
    rimMat: shared.alloyMat,
    metalMat: shared.darkMetalMat,
    caliperColor: '#c81e1e',
  })
  rearWheel.position.set(-0.67, wheelR, 0)
  tagSelectablePart(rearWheel, 'rear_wheel', 'Roda Belakang')
  root.add(rearWheel)
  parts.rear_wheel = rearWheel

  // 2. Exposed Trellis Frame, Muscular Fuel Tank + Shrouds, Fork & Tail Subframe
  const body = new THREE.Group()

  // Muscular tank + side radiator shrouds (NO full lower fairing)
  const fuelTank = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.26, 0.38), tankMat)
  fuelTank.position.set(0.14, 0.85, 0)
  fuelTank.rotation.z = -0.1
  body.add(fuelTank)

  const tankKneePad = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.4), trimMat)
  tankKneePad.position.set(0.08, 0.78, 0)
  body.add(tankKneePad)

  for (const sz of [-0.19, 0.19]) {
    const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.05), tankMat)
    shroud.position.set(0.32, 0.75, sz)
    shroud.rotation.z = -0.25
    body.add(shroud)
  }

  // Exposed steel tubular trellis frame bars on both sides
  for (const tz of [-0.14, 0.14]) {
    const topTube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.56, 8), frameMat)
    topTube.rotation.z = Math.PI / 2 - 0.18
    topTube.position.set(0.12, 0.7, tz)
    body.add(topTube)

    const diagTube = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.44, 8), frameMat)
    diagTube.rotation.z = -0.68
    diagTube.position.set(0.15, 0.56, tz)
    body.add(diagTube)

    const subFrame = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.56, 8), frameMat)
    subFrame.rotation.z = Math.PI / 2 - 0.22
    subFrame.position.set(-0.42, 0.74, tz)
    body.add(subFrame)
  }

  // Exposed front forks + compact front fender
  for (const fz of [-0.095, 0.095]) {
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.022, 0.66, 12), shared.chromeMat)
    fork.position.set(0.57, 0.59, fz)
    fork.rotation.z = 0.34
    body.add(fork)
  }

  const frontFender = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.15), trimMat)
  frontFender.position.set(0.68, 0.6, 0)
  frontFender.rotation.z = -0.14
  body.add(frontFender)

  // Swingarm & compact rear tail bracket
  for (const sz of [-0.11, 0.11]) {
    const swingarm = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.075, 0.045), shared.alloyMat)
    swingarm.position.set(-0.4, 0.32, sz)
    body.add(swingarm)
  }

  const tailTrim = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.24), tankMat)
  tailTrim.position.set(-0.56, 0.84, 0)
  tailTrim.rotation.z = -0.22
  body.add(tailTrim)

  const rearBracket = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.09), trimMat)
  rearBracket.position.set(-0.82, 0.7, 0)
  rearBracket.rotation.z = -0.45
  body.add(rearBracket)

  tagSelectablePart(body, 'body', 'Tangki, Shroud & Rangka Teralis')
  root.add(body)
  parts.body = body

  // 3. Sculpted Naked Seat
  const seat = new THREE.Group()
  const mainSeat = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.28), shared.seatMat)
  mainSeat.position.set(-0.32, 0.78, 0)
  mainSeat.rotation.z = -0.1
  seat.add(mainSeat)

  tagSelectablePart(seat, 'seat', 'Jok Motor Naked')
  root.add(seat)
  parts.seat = seat

  // 4. Wide Upright Tubular Handlebar (Stang Lebar)
  const handlebar = new THREE.Group()
  const riser = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.14), shared.alloyMat)
  riser.position.set(0.41, 0.94, 0)
  handlebar.add(riser)

  const speedo = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.07), shared.speedoMat)
  speedo.rotation.x = -Math.PI / 3
  speedo.rotation.y = Math.PI / 2
  speedo.rotation.order = 'YXZ'
  speedo.position.set(0.45, 0.99, 0)
  handlebar.add(speedo)

  const wideBar = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.76, 10), shared.darkMetalMat)
  wideBar.rotation.x = Math.PI / 2
  wideBar.position.set(0.4, 0.99, 0)
  handlebar.add(wideBar)

  for (const gz of [-0.33, 0.33]) {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.023, 0.14, 10), trimMat)
    grip.rotation.x = Math.PI / 2
    grip.position.set(0.4, 0.99, gz)
    handlebar.add(grip)
  }

  tagSelectablePart(handlebar, 'handlebar', 'Stang Lebar & Panel')
  root.add(handlebar)
  parts.handlebar = handlebar

  // 5. Round Naked Mirrors
  const mirrors = new THREE.Group()
  for (const side of [-1, 1]) {
    const m = createMirrorAssembly({
      side,
      stemHeight: 0.17,
      spreadZ: 0.08,
      headShape: 'round',
      metalMat: shared.darkMetalMat,
      housingMat: trimMat,
    })
    m.position.set(0.4, 1.01, side * 0.25)
    mirrors.add(m)
  }
  tagSelectablePart(mirrors, 'mirrors', 'Spion Kiri & Kanan')
  root.add(mirrors)
  parts.mirrors = mirrors

  // 6. Signature Exposed Round/Compact Naked Headlight Unit
  const headlight = new THREE.Group()
  const hlBucket = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.085, 0.14, 18), trimMat)
  hlBucket.rotation.z = Math.PI / 2
  hlBucket.position.set(0.57, 0.83, 0)
  headlight.add(hlBucket)

  const hlBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 18), shared.chromeMat)
  hlBezel.rotation.z = Math.PI / 2
  hlBezel.position.set(0.635, 0.83, 0)
  headlight.add(hlBezel)

  const hlLens = new THREE.Mesh(new THREE.CircleGeometry(0.095, 18), shared.headlightMat)
  hlLens.rotation.y = Math.PI / 2
  hlLens.position.set(0.652, 0.83, 0)
  headlight.add(hlLens)

  for (const bz of [-0.16, 0.16]) {
    const blinker = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.06), shared.blinkerMat)
    blinker.position.set(0.57, 0.85, bz)
    headlight.add(blinker)
  }

  tagSelectablePart(headlight, 'headlight', 'Lampu Depan Bulat')
  root.add(headlight)
  parts.headlight = headlight

  // 7. Compact Rear Taillight
  const taillight = new THREE.Group()
  const tlLens = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.075, 0.16), shared.taillightMat)
  tlLens.position.set(-0.76, 0.86, 0)
  taillight.add(tlLens)

  for (const bz of [-0.11, 0.11]) {
    const blinker = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.05), shared.blinkerMat)
    blinker.position.set(-0.82, 0.74, bz)
    taillight.add(blinker)
  }

  tagSelectablePart(taillight, 'taillight', 'Lampu Belakang')
  root.add(taillight)
  parts.taillight = taillight

  // 8. Prominent Exposed Upright Engine Block + Finned Cylinder + Radiator
  const engine = new THREE.Group()
  const crankcase = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.28), bronzeEngineMat)
  crankcase.position.set(0.04, 0.35, 0)
  engine.add(crankcase)

  const cylinderBlock = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.22), shared.alloyMat)
  cylinderBlock.position.set(0.12, 0.56, 0)
  cylinderBlock.rotation.z = -0.22
  engine.add(cylinderBlock)

  // Cooling fin ridges
  for (let fy = 0.48; fy <= 0.62; fy += 0.045) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.012, 0.24), shared.chromeMat)
    fin.position.set(0.12, fy, 0)
    fin.rotation.z = -0.22
    engine.add(fin)
  }

  const radiator = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.28), trimMat)
  radiator.position.set(0.36, 0.54, 0)
  radiator.rotation.z = 0.2
  engine.add(radiator)

  tagSelectablePart(engine, 'engine', 'Mesin Terbuka & Radiator')
  root.add(engine)
  parts.engine = engine

  // 9. Exposed Curved Header Pipes + Shorty Stubby Under-Slung Exhaust
  const exhaust = new THREE.Group()
  const headerDown = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 10), shared.chromeMat)
  headerDown.position.set(0.27, 0.36, 0.11)
  headerDown.rotation.z = 0.42
  exhaust.add(headerDown)

  const midCollect = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.14), trimMat)
  midCollect.position.set(-0.02, 0.21, 0.12)
  exhaust.add(midCollect)

  const shortyCan = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.045, 0.3, 14), shared.carbonMat)
  shortyCan.rotation.z = Math.PI / 2 - 0.2
  shortyCan.position.set(-0.28, 0.24, 0.19)
  exhaust.add(shortyCan)

  tagSelectablePart(exhaust, 'exhaust', 'Knalpot Shorty')
  root.add(exhaust)
  parts.exhaust = exhaust

  // 10. Front & Rear License Plates
  const plateFront = createLicensePlate(textures.plateMap, 0.21, 0.095)
  plateFront.position.set(0.64, 0.69, 0)
  plateFront.rotation.z = 0.25
  tagSelectablePart(plateFront, 'plate_front', 'Pelat Nomor Depan')
  root.add(plateFront)
  parts.plate_front = plateFront

  const plateRear = createLicensePlate(textures.plateMap, 0.21, 0.095)
  plateRear.position.set(-0.88, 0.62, 0)
  plateRear.rotation.z = -0.4
  tagSelectablePart(plateRear, 'plate_rear', 'Pelat Nomor Belakang')
  root.add(plateRear)
  parts.plate_rear = plateRear

  return {
    group: root,
    category: 'naked',
    label: 'Motor Naked',
    parts,
  }
}
