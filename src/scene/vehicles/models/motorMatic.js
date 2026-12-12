import * as THREE from 'three'
import {
  createLicensePlate,
  createMirrorAssembly,
  createSharedVehicleMaterials,
  createWheelAssembly,
  tagSelectablePart,
} from '../vehicleParts'

/**
 * Builds a 3D Motor Matic (Scooter) placeholder model with selectable component groups.
 * Facing +X, ground plane at Y = 0.
 */
export function createMotorMatic(textures, options = {}) {
  const root = new THREE.Group()
  root.name = 'vehicle_matic'

  const shared = createSharedVehicleMaterials(textures)
  const paintMat = new THREE.MeshStandardMaterial({
    color: options.color ?? '#1d5e99',
    roughness: 0.34,
    metalness: 0.35,
  })
  const trimMat = new THREE.MeshStandardMaterial({
    color: '#1b1f25',
    roughness: 0.72,
    metalness: 0.1,
  })

  const parts = {}

  // 1. Wheels (small 12"-style thick scooter tires)
  const wheelR = 0.25
  const frontWheel = createWheelAssembly({
    outerRadius: wheelR,
    tireTube: 0.056,
    spokeCount: 5,
    spokeStyle: 'alloy',
    hasDisc: true,
    discRadius: 0.125,
    tireMat: shared.tireMat,
    rimMat: shared.alloyMat,
    metalMat: shared.darkMetalMat,
  })
  frontWheel.position.set(0.65, wheelR, 0)
  tagSelectablePart(frontWheel, 'front_wheel', 'Roda Depan')
  root.add(frontWheel)
  parts.front_wheel = frontWheel

  const rearWheel = createWheelAssembly({
    outerRadius: wheelR,
    tireTube: 0.06,
    spokeCount: 5,
    spokeStyle: 'alloy',
    hasDisc: false,
    tireMat: shared.tireMat,
    rimMat: shared.alloyMat,
    metalMat: shared.darkMetalMat,
  })
  rearWheel.position.set(-0.62, wheelR, 0)
  tagSelectablePart(rearWheel, 'rear_wheel', 'Roda Belakang')
  root.add(rearWheel)
  parts.rear_wheel = rearWheel

  // 2. Body, Step-through Floorboard, Front Leg-Shield & Rear Fairing
  const body = new THREE.Group()

  // Step-through flat floorboard
  const floorboard = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.44), trimMat)
  floorboard.position.set(0.02, 0.24, 0)
  body.add(floorboard)

  const floorSideTrim = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.07, 0.48), paintMat)
  floorSideTrim.position.set(0.02, 0.21, 0)
  body.add(floorSideTrim)

  // Front leg-shield & sloped apron
  const frontApron = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.64, 0.4), paintMat)
  frontApron.position.set(0.52, 0.62, 0)
  frontApron.rotation.z = 0.28
  body.add(frontApron)

  const innerShield = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.36), trimMat)
  innerShield.position.set(0.41, 0.58, 0)
  innerShield.rotation.z = 0.28
  body.add(innerShield)

  // Front forks & front fender
  for (const fz of [-0.095, 0.095]) {
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.022, 0.42, 10), shared.chromeMat)
    fork.position.set(0.6, 0.42, fz)
    fork.rotation.z = 0.28
    body.add(fork)
  }

  const frontFender = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.16), paintMat)
  frontFender.position.set(0.66, 0.5, 0)
  frontFender.rotation.z = -0.18
  body.add(frontFender)

  // Bulbous rear scooter body panels
  const rearLowerBody = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.32, 0.46), paintMat)
  rearLowerBody.position.set(-0.46, 0.56, 0)
  rearLowerBody.rotation.z = -0.12
  body.add(rearLowerBody)

  const rearUnderTray = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.34), trimMat)
  rearUnderTray.position.set(-0.45, 0.42, 0)
  body.add(rearUnderTray)

  // Rear grab rail (behel)
  const grabRail = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 8, 16, Math.PI), shared.chromeMat)
  grabRail.rotation.x = Math.PI / 2
  grabRail.rotation.z = Math.PI / 2
  grabRail.position.set(-0.84, 0.78, 0)
  body.add(grabRail)

  // Rear mudguard & side kickstand
  const rearFender = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.32, 0.18), trimMat)
  rearFender.position.set(-0.86, 0.44, 0)
  rearFender.rotation.z = -0.45
  body.add(rearFender)

  const kickstand = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 8), shared.darkMetalMat)
  kickstand.position.set(-0.14, 0.12, -0.22)
  kickstand.rotation.x = 0.25
  kickstand.rotation.z = 0.25
  body.add(kickstand)

  tagSelectablePart(body, 'body', 'Bodi & Dek Motor Matic')
  root.add(body)
  parts.body = body

  // 3. Seat (Wide stepped scooter seat)
  const seat = new THREE.Group()
  const seatMain = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.34), shared.seatMat)
  seatMain.position.set(-0.38, 0.77, 0)
  seatMain.rotation.z = -0.06
  seat.add(seatMain)

  const seatStep = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.33), shared.seatMat)
  seatStep.position.set(-0.56, 0.83, 0)
  seat.add(seatStep)

  tagSelectablePart(seat, 'seat', 'Jok Motor')
  root.add(seat)
  parts.seat = seat

  // 4. Handlebar & Scooter Cowl
  const handlebar = new THREE.Group()
  const stemCowl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.28), paintMat)
  stemCowl.position.set(0.36, 0.96, 0)
  handlebar.add(stemCowl)

  const speedo = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.07), shared.speedoMat)
  speedo.rotation.x = -Math.PI / 3
  speedo.rotation.y = Math.PI / 2
  speedo.rotation.order = 'YXZ'
  speedo.position.set(0.31, 1.045, 0)
  handlebar.add(speedo)

  const barTube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.68, 10), shared.darkMetalMat)
  barTube.rotation.x = Math.PI / 2
  barTube.position.set(0.36, 0.97, 0)
  handlebar.add(barTube)

  for (const gz of [-0.29, 0.29]) {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.13, 10), trimMat)
    grip.rotation.x = Math.PI / 2
    grip.position.set(0.36, 0.97, gz)
    handlebar.add(grip)
  }

  tagSelectablePart(handlebar, 'handlebar', 'Stang & Panel')
  root.add(handlebar)
  parts.handlebar = handlebar

  // 5. Mirrors (Spion)
  const mirrors = new THREE.Group()
  for (const side of [-1, 1]) {
    const m = createMirrorAssembly({
      side,
      stemHeight: 0.18,
      spreadZ: 0.08,
      headShape: 'angular',
      metalMat: shared.darkMetalMat,
      housingMat: trimMat,
    })
    m.position.set(0.36, 1.0, side * 0.22)
    mirrors.add(m)
  }
  tagSelectablePart(mirrors, 'mirrors', 'Spion Kiri & Kanan')
  root.add(mirrors)
  parts.mirrors = mirrors

  // 6. Headlight & Front Blinkers (integrated in front apron)
  const headlight = new THREE.Group()
  const hlBezel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.26), trimMat)
  hlBezel.position.set(0.61, 0.67, 0)
  hlBezel.rotation.z = 0.28
  headlight.add(hlBezel)

  const hlLens = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.14), shared.headlightMat)
  hlLens.rotation.y = Math.PI / 2
  hlLens.rotation.z = 0.28
  hlLens.position.set(0.645, 0.67, 0)
  headlight.add(hlLens)

  for (const bz of [-0.15, 0.15]) {
    const blinker = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.07, 0.06), shared.blinkerMat)
    blinker.position.set(0.61, 0.72, bz)
    headlight.add(blinker)
  }

  tagSelectablePart(headlight, 'headlight', 'Lampu Depan')
  root.add(headlight)
  parts.headlight = headlight

  // 7. Taillight & Rear Blinkers
  const taillight = new THREE.Group()
  const tlLens = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.11, 0.22), shared.taillightMat)
  tlLens.position.set(-0.88, 0.64, 0)
  taillight.add(tlLens)

  for (const bz of [-0.14, 0.14]) {
    const blinker = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.05), shared.blinkerMat)
    blinker.position.set(-0.87, 0.63, bz)
    taillight.add(blinker)
  }

  tagSelectablePart(taillight, 'taillight', 'Lampu Belakang')
  root.add(taillight)
  parts.taillight = taillight

  // 8. Engine & CVT Crankcase (Left side CVT box + airbox + rear shock)
  const engine = new THREE.Group()
  const cvtCase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.18, 0.14), shared.alloyMat)
  cvtCase.position.set(-0.4, 0.28, -0.14)
  engine.add(cvtCase)

  const airFilter = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.1), trimMat)
  airFilter.position.set(-0.46, 0.42, -0.16)
  engine.add(airFilter)

  const rearShock = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.28, 10), shared.chromeMat)
  rearShock.position.set(-0.56, 0.42, -0.15)
  rearShock.rotation.z = -0.3
  engine.add(rearShock)

  tagSelectablePart(engine, 'engine', 'Mesin & CVT')
  root.add(engine)
  parts.engine = engine

  // 9. Exhaust / Muffler (Right side bulky scooter muffler + heat shield)
  const exhaust = new THREE.Group()
  const headerPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 10), shared.darkMetalMat)
  headerPipe.rotation.z = Math.PI / 2
  headerPipe.position.set(-0.26, 0.22, 0.16)
  exhaust.add(headerPipe)

  const mufflerBody = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.062, 0.48, 14), trimMat)
  mufflerBody.rotation.z = Math.PI / 2 - 0.14
  mufflerBody.position.set(-0.62, 0.28, 0.19)
  exhaust.add(mufflerBody)

  const heatShield = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.04), shared.chromeMat)
  heatShield.rotation.z = -0.14
  heatShield.position.set(-0.62, 0.28, 0.255)
  exhaust.add(heatShield)

  tagSelectablePart(exhaust, 'exhaust', 'Knalpot')
  root.add(exhaust)
  parts.exhaust = exhaust

  // 10. Front & Rear License Plates
  const plateFront = createLicensePlate(textures.plateMap, 0.22, 0.1)
  plateFront.position.set(0.67, 0.56, 0)
  plateFront.rotation.z = 0.22
  tagSelectablePart(plateFront, 'plate_front', 'Pelat Nomor Depan')
  root.add(plateFront)
  parts.plate_front = plateFront

  const plateRear = createLicensePlate(textures.plateMap, 0.22, 0.1)
  plateRear.position.set(-0.92, 0.46, 0)
  plateRear.rotation.z = -0.35
  tagSelectablePart(plateRear, 'plate_rear', 'Pelat Nomor Belakang')
  root.add(plateRear)
  parts.plate_rear = plateRear

  return {
    group: root,
    category: 'matic',
    label: 'Motor Matic',
    parts,
  }
}
