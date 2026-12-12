import * as THREE from 'three'
import {
  createLicensePlate,
  createMirrorAssembly,
  createSharedVehicleMaterials,
  createWheelAssembly,
  tagSelectablePart,
} from '../vehicleParts'

/**
 * Builds a 3D Motor Bebek (Underbone / Cub) placeholder model with selectable component groups.
 * Facing +X, ground plane at Y = 0.
 */
export function createMotorBebek(textures, options = {}) {
  const root = new THREE.Group()
  root.name = 'vehicle_bebek'

  const shared = createSharedVehicleMaterials(textures)
  const paintMat = new THREE.MeshStandardMaterial({
    color: options.color ?? '#be2222',
    roughness: 0.3,
    metalness: 0.32,
  })
  const wingMat = new THREE.MeshStandardMaterial({
    color: '#eef2f6',
    roughness: 0.38,
    metalness: 0.1,
  })
  const trimMat = new THREE.MeshStandardMaterial({
    color: '#1f242b',
    roughness: 0.72,
  })

  const parts = {}

  // 1. Slim 17"-style spoked wheels
  const wheelR = 0.3
  const frontWheel = createWheelAssembly({
    outerRadius: wheelR,
    tireTube: 0.042,
    spokeCount: 12,
    spokeStyle: 'wire',
    hasDisc: true,
    discRadius: 0.12,
    tireMat: shared.tireMat,
    rimMat: shared.chromeMat,
    metalMat: shared.chromeMat,
  })
  frontWheel.position.set(0.66, wheelR, 0)
  tagSelectablePart(frontWheel, 'front_wheel', 'Roda Depan')
  root.add(frontWheel)
  parts.front_wheel = frontWheel

  const rearWheel = createWheelAssembly({
    outerRadius: wheelR,
    tireTube: 0.045,
    spokeCount: 12,
    spokeStyle: 'wire',
    hasDisc: false,
    tireMat: shared.tireMat,
    rimMat: shared.chromeMat,
    metalMat: shared.chromeMat,
  })
  rearWheel.position.set(-0.64, wheelR, 0)
  tagSelectablePart(rearWheel, 'rear_wheel', 'Roda Belakang')
  root.add(rearWheel)
  parts.rear_wheel = rearWheel

  // 2. Underbone Body, Curved Backbone, White Leg-Guard Wings, Swingarm & Mudguards
  const body = new THREE.Group()

  // Steering neck & curved step-through backbone
  const neckTube = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.54, 0.16), paintMat)
  neckTube.position.set(0.42, 0.72, 0)
  neckTube.rotation.z = 0.28
  body.add(neckTube)

  const lowBackbone = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.15), paintMat)
  lowBackbone.position.set(0.16, 0.48, 0)
  lowBackbone.rotation.z = -0.18
  body.add(lowBackbone)

  const rearFrame = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.24, 0.28), paintMat)
  rearFrame.position.set(-0.44, 0.64, 0)
  rearFrame.rotation.z = -0.06
  body.add(rearFrame)

  // Signature white underbone leg-guard wings (sayap bebek)
  for (const wz of [-0.17, 0.17]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.46, 0.05), wingMat)
    wing.position.set(0.4, 0.62, wz)
    wing.rotation.z = 0.26
    wing.rotation.y = wz > 0 ? -0.22 : 0.22
    body.add(wing)
  }

  // Front forks & high front fender
  for (const fz of [-0.085, 0.085]) {
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 10), shared.chromeMat)
    fork.position.set(0.56, 0.52, fz)
    fork.rotation.z = 0.28
    body.add(fork)
  }

  const frontFender = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.14), paintMat)
  frontFender.position.set(0.64, 0.61, 0)
  frontFender.rotation.z = -0.1
  body.add(frontFender)

  // Swingarm & enclosed chain guard on left side
  const swingarmR = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.06, 0.04), shared.darkMetalMat)
  swingarmR.position.set(-0.4, 0.31, 0.1)
  body.add(swingarmR)

  const chainGuard = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.11, 0.055), trimMat)
  chainGuard.position.set(-0.41, 0.31, -0.1)
  body.add(chainGuard)

  // Rider footpeg bar
  const footpegBar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.48, 8), shared.darkMetalMat)
  footpegBar.rotation.x = Math.PI / 2
  footpegBar.position.set(0.06, 0.25, 0)
  body.add(footpegBar)

  // Chrome rear grab bar & rear fender
  const grabBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.24), shared.chromeMat)
  grabBar.position.set(-0.88, 0.78, 0)
  body.add(grabBar)

  const rearFender = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.15), trimMat)
  rearFender.position.set(-0.88, 0.48, 0)
  rearFender.rotation.z = -0.4
  body.add(rearFender)

  tagSelectablePart(body, 'body', 'Rangka & Sayap Motor Bebek')
  root.add(body)
  parts.body = body

  // 3. Slim flat long seat (Jok Motor Bebek)
  const seat = new THREE.Group()
  const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.1, 0.26), shared.seatMat)
  seatBase.position.set(-0.36, 0.78, 0)
  seatBase.rotation.z = -0.02
  seat.add(seatBase)

  tagSelectablePart(seat, 'seat', 'Jok Motor')
  root.add(seat)
  parts.seat = seat

  // 4. Handlebar with Integrated Headlight Cowl (Batok Lampu Atas)
  const handlebar = new THREE.Group()
  const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.17, 0.3), paintMat)
  cowl.position.set(0.36, 0.99, 0)
  handlebar.add(cowl)

  const speedo = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.065), shared.speedoMat)
  speedo.rotation.x = -Math.PI / 3
  speedo.rotation.y = Math.PI / 2
  speedo.rotation.order = 'YXZ'
  speedo.position.set(0.31, 1.075, 0)
  handlebar.add(speedo)

  const barTube = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.66, 10), shared.darkMetalMat)
  barTube.rotation.x = Math.PI / 2
  barTube.position.set(0.34, 0.99, 0)
  handlebar.add(barTube)

  for (const gz of [-0.28, 0.28]) {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.13, 10), trimMat)
    grip.rotation.x = Math.PI / 2
    grip.position.set(0.34, 0.99, gz)
    handlebar.add(grip)
  }

  tagSelectablePart(handlebar, 'handlebar', 'Stang & Batok')
  root.add(handlebar)
  parts.handlebar = handlebar

  // 5. Round Chrome/Black Mirrors
  const mirrors = new THREE.Group()
  for (const side of [-1, 1]) {
    const m = createMirrorAssembly({
      side,
      stemHeight: 0.18,
      spreadZ: 0.07,
      headShape: 'round',
      metalMat: shared.chromeMat,
      housingMat: trimMat,
    })
    m.position.set(0.35, 1.02, side * 0.22)
    mirrors.add(m)
  }
  tagSelectablePart(mirrors, 'mirrors', 'Spion Kiri & Kanan')
  root.add(mirrors)
  parts.mirrors = mirrors

  // 6. Headlight mounted on Handlebar Cowl + Side Blinkers
  const headlight = new THREE.Group()
  const hlLens = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.11), shared.headlightMat)
  hlLens.rotation.y = Math.PI / 2
  hlLens.position.set(0.475, 0.99, 0)
  headlight.add(hlLens)

  for (const bz of [-0.13, 0.13]) {
    const blinker = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.07, 0.05), shared.blinkerMat)
    blinker.position.set(0.46, 0.99, bz)
    headlight.add(blinker)
  }

  tagSelectablePart(headlight, 'headlight', 'Lampu Depan')
  root.add(headlight)
  parts.headlight = headlight

  // 7. Classic Rear Taillight & Blinkers
  const taillight = new THREE.Group()
  const tlLens = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 0.18), shared.taillightMat)
  tlLens.position.set(-0.87, 0.67, 0)
  taillight.add(tlLens)

  for (const bz of [-0.12, 0.12]) {
    const blinker = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.05), shared.blinkerMat)
    blinker.position.set(-0.86, 0.67, bz)
    taillight.add(blinker)
  }

  tagSelectablePart(taillight, 'taillight', 'Lampu Belakang')
  root.add(taillight)
  parts.taillight = taillight

  // 8. Exposed Horizontal Cylinder Engine + Dual Rear Shocks
  const engine = new THREE.Group()
  const crankcase = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.22), shared.alloyMat)
  crankcase.position.set(-0.02, 0.3, 0)
  engine.add(crankcase)

  // Horizontal cylinder block sticking forward
  const cylinder = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.15, 0.16), shared.chromeMat)
  cylinder.position.set(0.2, 0.32, 0)
  cylinder.rotation.z = 0.15
  engine.add(cylinder)

  // Dual rear shock absorbers (left & right)
  for (const sz of [-0.13, 0.13]) {
    const shock = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.34, 10), shared.chromeMat)
    shock.position.set(-0.56, 0.48, sz)
    shock.rotation.z = -0.28
    engine.add(shock)
  }

  tagSelectablePart(engine, 'engine', 'Mesin Horizontal & Suspensi')
  root.add(engine)
  parts.engine = engine

  // 9. Long Straight Chrome Exhaust Pipe (Knalpot Bebek)
  const exhaust = new THREE.Group()
  const downPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 8), shared.chromeMat)
  downPipe.position.set(0.18, 0.22, 0.13)
  downPipe.rotation.z = 0.6
  exhaust.add(downPipe)

  const longPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.036, 0.88, 12), shared.chromeMat)
  longPipe.rotation.z = Math.PI / 2
  longPipe.position.set(-0.34, 0.2, 0.14)
  exhaust.add(longPipe)

  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.028, 0.12, 12), shared.darkMetalMat)
  tip.rotation.z = Math.PI / 2
  tip.position.set(-0.82, 0.2, 0.14)
  exhaust.add(tip)

  tagSelectablePart(exhaust, 'exhaust', 'Knalpot')
  root.add(exhaust)
  parts.exhaust = exhaust

  // 10. Front & Rear License Plates
  const plateFront = createLicensePlate(textures.plateMap, 0.21, 0.095)
  plateFront.position.set(0.55, 0.72, 0)
  plateFront.rotation.z = 0.25
  tagSelectablePart(plateFront, 'plate_front', 'Pelat Nomor Depan')
  root.add(plateFront)
  parts.plate_front = plateFront

  const plateRear = createLicensePlate(textures.plateMap, 0.21, 0.095)
  plateRear.position.set(-0.94, 0.48, 0)
  plateRear.rotation.z = -0.35
  tagSelectablePart(plateRear, 'plate_rear', 'Pelat Nomor Belakang')
  root.add(plateRear)
  parts.plate_rear = plateRear

  return {
    group: root,
    category: 'bebek',
    label: 'Motor Bebek',
    parts,
  }
}
