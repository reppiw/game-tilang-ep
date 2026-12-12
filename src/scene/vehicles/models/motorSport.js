import * as THREE from 'three'
import {
  createLicensePlate,
  createMirrorAssembly,
  createSharedVehicleMaterials,
  createWheelAssembly,
  tagSelectablePart,
} from '../vehicleParts'

/**
 * Builds a 3D Motor Sport (Full-Fairing Supersport) placeholder model with selectable component groups.
 * Facing +X, ground plane at Y = 0.
 */
export function createMotorSport(textures, options = {}) {
  const root = new THREE.Group()
  root.name = 'vehicle_sport'

  const shared = createSharedVehicleMaterials(textures)
  const paintMat = new THREE.MeshStandardMaterial({
    color: options.color ?? '#168a44',
    roughness: 0.28,
    metalness: 0.38,
  })
  const trimMat = new THREE.MeshStandardMaterial({
    color: '#171a20',
    roughness: 0.6,
    metalness: 0.15,
  })
  const goldForkMat = new THREE.MeshStandardMaterial({
    color: '#d49a1a',
    roughness: 0.28,
    metalness: 0.78,
  })
  const visorMat = new THREE.MeshStandardMaterial({
    color: '#111827',
    roughness: 0.1,
    metalness: 0.3,
    transparent: true,
    opacity: 0.65,
  })

  const parts = {}

  // 1. Wide 17" Sport Y-Spoke Wheels
  const wheelR = 0.31
  const frontWheel = createWheelAssembly({
    outerRadius: wheelR,
    tireTube: 0.055,
    spokeCount: 6,
    spokeStyle: 'y-spoke',
    hasDisc: true,
    discRadius: 0.165,
    tireMat: shared.tireMat,
    rimMat: shared.darkMetalMat,
    metalMat: shared.darkMetalMat,
    caliperColor: '#d49a1a',
  })
  frontWheel.position.set(0.72, wheelR, 0)
  tagSelectablePart(frontWheel, 'front_wheel', 'Roda Depan')
  root.add(frontWheel)
  parts.front_wheel = frontWheel

  const rearWheel = createWheelAssembly({
    outerRadius: wheelR,
    tireTube: 0.068,
    spokeCount: 6,
    spokeStyle: 'y-spoke',
    hasDisc: true,
    discRadius: 0.135,
    tireMat: shared.tireMat,
    rimMat: shared.darkMetalMat,
    metalMat: shared.darkMetalMat,
    caliperColor: '#d49a1a',
  })
  rearWheel.position.set(-0.68, wheelR, 0)
  tagSelectablePart(rearWheel, 'rear_wheel', 'Roda Belakang')
  root.add(rearWheel)
  parts.rear_wheel = rearWheel

  // 2. Full Aerodynamic Fairing, Fuel Tank, Gold USD Forks, Swingarm & Sharp Tail Cowl
  const body = new THREE.Group()

  // Sculpted tall fuel tank
  const fuelTank = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.34), paintMat)
  fuelTank.position.set(0.14, 0.84, 0)
  fuelTank.rotation.z = -0.14
  body.add(fuelTank)

  const tankCap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 12), shared.chromeMat)
  tankCap.position.set(0.16, 0.96, 0)
  body.add(tankCap)

  // Aggressive aerodynamic front nose fairing
  const frontNose = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.32, 0.38), paintMat)
  frontNose.position.set(0.56, 0.84, 0)
  frontNose.rotation.z = -0.34
  body.add(frontNose)

  // Tinted sport windscreen (visor)
  const windscreen = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.28), visorMat)
  windscreen.position.set(0.52, 1.04, 0)
  windscreen.rotation.z = -0.58
  body.add(windscreen)

  // Side fairing panels wrapping mid-body + dark lower belly pan
  for (const sz of [-0.17, 0.17]) {
    const sideFairing = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.44, 0.06), paintMat)
    sideFairing.position.set(0.32, 0.62, sz)
    sideFairing.rotation.z = -0.15
    body.add(sideFairing)

    // Side air vent accent
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.09, 0.07), trimMat)
    vent.position.set(0.34, 0.66, sz)
    vent.rotation.z = -0.25
    body.add(vent)
  }

  const bellyPan = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.15, 0.3), trimMat)
  bellyPan.position.set(0.12, 0.29, 0)
  body.add(bellyPan)

  // Gold Upside-Down (USD) front forks + sport fender
  for (const fz of [-0.095, 0.095]) {
    const upperFork = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.026, 0.36, 12), goldForkMat)
    upperFork.position.set(0.55, 0.67, fz)
    upperFork.rotation.z = 0.36
    body.add(upperFork)

    const lowerFork = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.34, 12), shared.chromeMat)
    lowerFork.position.set(0.67, 0.43, fz)
    lowerFork.rotation.z = 0.36
    body.add(lowerFork)
  }

  const frontFender = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.16), shared.carbonMat)
  frontFender.position.set(0.72, 0.61, 0)
  frontFender.rotation.z = -0.14
  body.add(frontFender)

  // Aluminum swingarm & sharp upswept tail cowl
  for (const sz of [-0.11, 0.11]) {
    const swingarm = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.04), shared.alloyMat)
    swingarm.position.set(-0.42, 0.33, sz)
    swingarm.rotation.z = -0.06
    body.add(swingarm)
  }

  const tailCowl = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.18, 0.28), paintMat)
  tailCowl.position.set(-0.58, 0.88, 0)
  tailCowl.rotation.z = -0.28
  body.add(tailCowl)

  // Slim fender eliminator tail bracket
  const tailTidy = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.1), trimMat)
  tailTidy.position.set(-0.88, 0.72, 0)
  tailTidy.rotation.z = -0.45
  body.add(tailTidy)

  tagSelectablePart(body, 'body', 'Fairing, Tangki & Rangka Sport')
  root.add(body)
  parts.body = body

  // 3. Split Two-Level Racing Seat (Jok Sport Bertingkat)
  const seat = new THREE.Group()
  const riderSeat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.28), shared.seatMat)
  riderSeat.position.set(-0.22, 0.78, 0)
  riderSeat.rotation.z = 0.06
  seat.add(riderSeat)

  const pillionSeat = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.22), shared.seatMat)
  pillionSeat.position.set(-0.56, 0.93, 0)
  pillionSeat.rotation.z = -0.22
  seat.add(pillionSeat)

  tagSelectablePart(seat, 'seat', 'Jok Racing Bertingkat')
  root.add(seat)
  parts.seat = seat

  // 4. Low Clip-On Handlebars & Digital Dash
  const handlebar = new THREE.Group()
  const tripleClamp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.22), shared.alloyMat)
  tripleClamp.position.set(0.45, 0.92, 0)
  handlebar.add(tripleClamp)

  const speedo = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.07), shared.speedoMat)
  speedo.rotation.x = -Math.PI / 3
  speedo.rotation.y = Math.PI / 2
  speedo.rotation.order = 'YXZ'
  speedo.position.set(0.48, 0.96, 0)
  handlebar.add(speedo)

  for (const side of [-1, 1]) {
    const clipOn = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.22, 10), trimMat)
    clipOn.rotation.x = Math.PI / 2
    clipOn.rotation.z = -0.18
    clipOn.position.set(0.42, 0.89, side * 0.2)
    handlebar.add(clipOn)
  }

  tagSelectablePart(handlebar, 'handlebar', 'Stang Jepit & Panel')
  root.add(handlebar)
  parts.handlebar = handlebar

  // 5. Fairing-Mounted Sport Mirrors
  const mirrors = new THREE.Group()
  for (const side of [-1, 1]) {
    const m = createMirrorAssembly({
      side,
      stemHeight: 0.14,
      spreadZ: 0.12,
      headShape: 'angular',
      metalMat: trimMat,
      housingMat: trimMat,
    })
    m.position.set(0.56, 0.96, side * 0.17)
    mirrors.add(m)
  }
  tagSelectablePart(mirrors, 'mirrors', 'Spion Fairing')
  root.add(mirrors)
  parts.mirrors = mirrors

  // 6. Sharp Twin-Eye Sport Headlights
  const headlight = new THREE.Group()
  for (const hz of [-0.095, 0.095]) {
    const eye = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.075), shared.headlightMat)
    eye.rotation.y = Math.PI / 2
    eye.rotation.z = -0.25
    eye.position.set(0.75, 0.78, hz)
    headlight.add(eye)
  }
  for (const bz of [-0.21, 0.21]) {
    const blinker = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.04), shared.blinkerMat)
    blinker.position.set(0.52, 0.76, bz)
    headlight.add(blinker)
  }
  tagSelectablePart(headlight, 'headlight', 'Lampu Depan Twin LED')
  root.add(headlight)
  parts.headlight = headlight

  // 7. Sharp Tail LED Taillight
  const taillight = new THREE.Group()
  const tlLens = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.17), shared.taillightMat)
  tlLens.position.set(-0.88, 0.92, 0)
  tlLens.rotation.z = -0.25
  taillight.add(tlLens)

  for (const bz of [-0.1, 0.1]) {
    const blinker = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 0.05), shared.blinkerMat)
    blinker.position.set(-0.89, 0.76, bz)
    taillight.add(blinker)
  }
  tagSelectablePart(taillight, 'taillight', 'Lampu Belakang')
  root.add(taillight)
  parts.taillight = taillight

  // 8. Lower Engine Block, Radiator & Rear Monoshock
  const engine = new THREE.Group()
  const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.28), shared.alloyMat)
  engineBlock.position.set(0.08, 0.43, 0)
  engine.add(engineBlock)

  const radiator = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.28), trimMat)
  radiator.position.set(0.42, 0.52, 0)
  radiator.rotation.z = 0.25
  engine.add(radiator)

  const monoShock = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 10), goldForkMat)
  monoShock.position.set(-0.28, 0.48, 0)
  monoShock.rotation.z = -0.55
  engine.add(monoShock)

  tagSelectablePart(engine, 'engine', 'Mesin & Radiator')
  root.add(engine)
  parts.engine = engine

  // 9. Angled Upswept Carbon Sport Exhaust Canister
  const exhaust = new THREE.Group()
  const midPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.45, 10), shared.chromeMat)
  midPipe.rotation.z = Math.PI / 2 - 0.22
  midPipe.position.set(-0.18, 0.28, 0.18)
  exhaust.add(midPipe)

  const canister = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.048, 0.42, 14), shared.carbonMat)
  canister.rotation.z = Math.PI / 2 - 0.36
  canister.position.set(-0.56, 0.42, 0.21)
  exhaust.add(canister)

  const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.038, 0.07, 14), shared.chromeMat)
  endCap.rotation.z = Math.PI / 2 - 0.36
  endCap.position.set(-0.77, 0.5, 0.21)
  exhaust.add(endCap)

  tagSelectablePart(exhaust, 'exhaust', 'Knalpot Racing')
  root.add(exhaust)
  parts.exhaust = exhaust

  // 10. Front & Rear License Plates
  const plateFront = createLicensePlate(textures.plateMap, 0.21, 0.095)
  plateFront.position.set(0.66, 0.94, 0)
  plateFront.rotation.z = -0.45
  tagSelectablePart(plateFront, 'plate_front', 'Pelat Nomor Depan')
  root.add(plateFront)
  parts.plate_front = plateFront

  const plateRear = createLicensePlate(textures.plateMap, 0.21, 0.095)
  plateRear.position.set(-0.94, 0.63, 0)
  plateRear.rotation.z = -0.42
  tagSelectablePart(plateRear, 'plate_rear', 'Pelat Nomor Belakang')
  root.add(plateRear)
  parts.plate_rear = plateRear

  return {
    group: root,
    category: 'sport',
    label: 'Motor Sport',
    parts,
  }
}
