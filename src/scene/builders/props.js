import * as THREE from 'three'

/**
 * Creates a traffic sign on a galvanized steel pole with a concrete footing.
 */
function createTrafficSign({ texture, shape = 'square', x, z, yBase = 0.22, rotationY = 0 }) {
  const signGroup = new THREE.Group()
  signGroup.position.set(x, yBase, z)
  signGroup.rotation.y = rotationY

  const poleMat = new THREE.MeshStandardMaterial({
    color: '#9aa3ad',
    roughness: 0.35,
    metalness: 0.72,
  })
  const baseMat = new THREE.MeshStandardMaterial({
    color: '#7a8086',
    roughness: 0.85,
  })

  const footing = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.14, 10), baseMat)
  footing.position.set(0, 0.07, 0)
  footing.receiveShadow = true
  signGroup.add(footing)

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 2.35, 10), poleMat)
  pole.position.set(0, 1.2, 0)
  pole.castShadow = true
  signGroup.add(pole)

  const plateBackMat = new THREE.MeshStandardMaterial({
    color: '#6b7280',
    roughness: 0.45,
    metalness: 0.6,
  })
  const faceMat = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.38,
    metalness: 0.1,
  })

  if (shape === 'circle') {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 18), plateBackMat)
    disc.rotation.x = Math.PI / 2
    disc.position.set(0, 2.25, 0)
    disc.castShadow = true
    signGroup.add(disc)

    const face = new THREE.Mesh(new THREE.CircleGeometry(0.4, 18), faceMat)
    face.position.set(0, 2.25, 0.025)
    signGroup.add(face)
  } else if (shape === 'octagon') {
    const oct = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.04, 8), plateBackMat)
    oct.rotation.x = Math.PI / 2
    oct.rotation.y = Math.PI / 8
    oct.position.set(0, 2.25, 0)
    oct.castShadow = true
    signGroup.add(oct)

    const face = new THREE.Mesh(new THREE.CircleGeometry(0.41, 8), faceMat)
    face.rotation.z = Math.PI / 8
    face.position.set(0, 2.25, 0.025)
    signGroup.add(face)
  } else {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.76, 0.04), plateBackMat)
    plate.position.set(0, 2.25, 0)
    if (shape === 'diamond') plate.rotation.z = Math.PI / 4
    plate.castShadow = true
    signGroup.add(plate)

    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72), faceMat)
    face.position.set(0, 2.25, 0.025)
    if (shape === 'diamond') face.rotation.z = Math.PI / 4
    signGroup.add(face)
  }

  return signGroup
}

/**
 * Creates a distance-based LOD streetlight (High near camera, Low simplified when far).
 */
function createStreetLightLOD(x, z, faceDirectionZ = 1, yBase = 0.22) {
  const lod = new THREE.LOD()
  lod.position.set(x, yBase, z)

  const poleMat = new THREE.MeshStandardMaterial({
    color: '#2c3746',
    roughness: 0.42,
    metalness: 0.68,
  })
  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#fff6d1',
    emissive: new THREE.Color('#ffd97d'),
    emissiveIntensity: 1.5,
    roughness: 0.2,
  })

  const high = new THREE.Group()
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.35, 10), poleMat)
  base.position.set(0, 0.175, 0)
  high.add(base)

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 5.2, 10), poleMat)
  pole.position.set(0, 2.75, 0)
  pole.castShadow = true
  high.add(pole)

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1.45), poleMat)
  arm.position.set(0, 5.3, faceDirectionZ * 0.68)
  high.add(arm)

  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.56), poleMat)
  hood.position.set(0, 5.26, faceDirectionZ * 1.32)
  high.add(hood)

  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.44), bulbMat)
  bulb.position.set(0, 5.2, faceDirectionZ * 1.32)
  high.add(bulb)
  lod.addLevel(high, 0)

  const low = new THREE.Group()
  const lowPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 5.2, 5), poleMat)
  lowPole.position.set(0, 2.6, 0)
  low.add(lowPole)

  const lowHead = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.8), bulbMat)
  lowHead.position.set(0, 5.25, faceDirectionZ * 0.6)
  low.add(lowHead)
  lod.addLevel(low, 20)

  return lod
}

/**
 * Creates a concrete sidewalk planter box with ornamental greenery.
 */
function createPlanterBox(x, z, yBase = 0.22) {
  const planter = new THREE.Group()
  planter.position.set(x, yBase, z)

  const box = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 0.42, 0.68),
    new THREE.MeshStandardMaterial({ color: '#9ca3af', roughness: 0.85 }),
  )
  box.position.set(0, 0.21, 0)
  box.receiveShadow = true
  planter.add(box)

  const soil = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 0.06, 0.54),
    new THREE.MeshStandardMaterial({ color: '#4a3525', roughness: 0.95 }),
  )
  soil.position.set(0, 0.4, 0)
  planter.add(soil)

  const leafMat1 = new THREE.MeshStandardMaterial({ color: '#3b7a38', roughness: 0.82 })
  const leafMat2 = new THREE.MeshStandardMaterial({ color: '#509446', roughness: 0.82 })

  for (const [bx, bz, r, mat] of [
    [-0.36, 0, 0.28, leafMat1],
    [0, 0.04, 0.32, leafMat2],
    [0.36, -0.02, 0.27, leafMat1],
  ]) {
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), mat)
    bush.position.set(bx, 0.56, bz)
    bush.scale.set(1.1, 0.85, 1.0)
    planter.add(bush)
  }

  return planter
}

/**
 * Builds all traffic signs, instanced road barriers, instanced cones, instanced bollards,
 * LOD streetlights, and checkpoint decorations aligned around bay (X = +0.5, Z = -2.0).
 */
export function buildCheckpointProps(textures, optimizer) {
  const group = new THREE.Group()
  group.name = 'CheckpointProps'

  // 1. Traffic Signs (angled cleanly so visible from incoming road & booth window)
  const signSpecs = [
    { texture: textures.signWarningMap, shape: 'diamond', x: -10.5, z: -4.45, rotationY: -0.7 },
    { texture: textures.signSpeedMap, shape: 'circle', x: -7.5, z: -4.45, rotationY: -0.65 },
    { texture: textures.signInfoMap, shape: 'square', x: -4.7, z: -4.45, rotationY: 2.65 },
    { texture: textures.signStopMap, shape: 'octagon', x: 5.7, z: -4.45, rotationY: -2.65 },
  ]
  for (const spec of signSpecs) {
    const sign = createTrafficSign(spec)
    group.add(sign)
    optimizer?.registerCullable(sign, { padding: 0.5 })
  }

  // 2. Instanced Road Barriers (flanking the yard & opposite sidewalk, keeping central view wide)
  const barrierCoords = [
    [-9.8, 0.22, -4.35],
    [-7.6, 0.22, -4.35],
    [7.4, 0.22, -4.35],
    [9.6, 0.22, -4.35],
    [-9.5, 0.22, 7.45],
    [-5.8, 0.22, 7.45],
    [6.8, 0.22, 7.45],
    [10.2, 0.22, 7.45],
  ]
  const barrierMat = new THREE.MeshStandardMaterial({
    map: textures.barrierStripeMap,
    roughness: 0.52,
    metalness: 0.08,
  })
  const barrierLowerInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.65, 0.36, 0.48),
    barrierMat,
    barrierCoords.length,
  )
  const barrierUpperInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.62, 0.42, 0.28),
    barrierMat,
    barrierCoords.length,
  )
  barrierLowerInst.castShadow = true
  barrierLowerInst.receiveShadow = true
  barrierUpperInst.castShadow = true
  barrierUpperInst.receiveShadow = true

  const dummy = new THREE.Object3D()
  barrierCoords.forEach(([x, y, z], i) => {
    dummy.position.set(x, y + 0.18, z)
    dummy.rotation.set(0, 0, 0)
    dummy.scale.set(1, 1, 1)
    dummy.updateMatrix()
    barrierLowerInst.setMatrixAt(i, dummy.matrix)

    dummy.position.set(x, y + 0.56, z)
    dummy.updateMatrix()
    barrierUpperInst.setMatrixAt(i, dummy.matrix)
  })
  barrierLowerInst.instanceMatrix.needsUpdate = true
  barrierUpperInst.instanceMatrix.needsUpdate = true
  group.add(barrierLowerInst, barrierUpperInst)
  optimizer?.registerInstancedMesh(barrierLowerInst, barrierCoords.length)
  optimizer?.registerInstancedMesh(barrierUpperInst, barrierCoords.length)

  // 3. Instanced Traffic Cones framing wide entry/exit gaps around bay (X = +0.5, Z = -2.0)
  const conePositions = [
    [-7.4, 0.03, -0.25],
    [-6.2, 0.03, -0.35],
    [-2.5, 0.03, -0.2],
    [3.8, 0.03, -0.2],
    [5.2, 0.03, -0.25],
    [9.8, 0.03, -0.25],
    [-4.6, 0.03, -3.55],
    [5.6, 0.03, -3.55],
  ]
  const coneBaseInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.42, 0.05, 0.42),
    new THREE.MeshStandardMaterial({ color: '#1e2228', roughness: 0.85 }),
    conePositions.length,
  )
  const coneBodyInst = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.16, 0.62, 12),
    new THREE.MeshStandardMaterial({ color: '#f95716', roughness: 0.48, metalness: 0.05 }),
    conePositions.length,
  )
  const coneBandInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.082, 0.112, 0.14, 12),
    new THREE.MeshStandardMaterial({
      color: '#f5f7fa',
      roughness: 0.3,
      emissive: new THREE.Color('#222222'),
    }),
    conePositions.length,
  )
  coneBodyInst.castShadow = true
  coneBaseInst.receiveShadow = true

  conePositions.forEach(([x, y, z], i) => {
    dummy.position.set(x, y + 0.025, z)
    dummy.rotation.set(0, 0, 0)
    dummy.updateMatrix()
    coneBaseInst.setMatrixAt(i, dummy.matrix)

    dummy.position.set(x, y + 0.35, z)
    dummy.updateMatrix()
    coneBodyInst.setMatrixAt(i, dummy.matrix)

    dummy.position.set(x, y + 0.36, z)
    dummy.updateMatrix()
    coneBandInst.setMatrixAt(i, dummy.matrix)
  })
  coneBaseInst.instanceMatrix.needsUpdate = true
  coneBodyInst.instanceMatrix.needsUpdate = true
  coneBandInst.instanceMatrix.needsUpdate = true
  group.add(coneBaseInst, coneBodyInst, coneBandInst)
  optimizer?.registerInstancedMesh(coneBaseInst, conePositions.length)
  optimizer?.registerInstancedMesh(coneBodyInst, conePositions.length)
  optimizer?.registerInstancedMesh(coneBandInst, conePositions.length)

  // 4. Boom Gate (Palang Pintu Pemeriksaan) at bay exit X = +5.2
  const boomGate = new THREE.Group()
  boomGate.position.set(5.2, 0.22, -4.4)

  const gateBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.96, 0.42),
    new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.42, metalness: 0.3 }),
  )
  gateBox.position.set(0, 0.48, 0)
  gateBox.castShadow = true
  gateBox.receiveShadow = true
  boomGate.add(gateBox)

  const gateCap = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.1, 0.46),
    new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.5 }),
  )
  gateCap.position.set(0, 0.98, 0)
  boomGate.add(gateCap)

  const boomPivot = new THREE.Group()
  boomPivot.position.set(0, 0.8, 0)
  boomPivot.rotation.x = -0.62

  const boomArm = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.1, 2.95),
    new THREE.MeshStandardMaterial({
      map: textures.barrierStripeMap,
      roughness: 0.45,
    }),
  )
  boomArm.position.set(0, 0, 1.45)
  boomArm.castShadow = true
  boomPivot.add(boomArm)
  boomGate.add(boomPivot)
  group.add(boomGate)
  optimizer?.registerCullable(boomGate, { padding: 0.5 })

  // 5. Instanced Safety Bollards protecting the booth corners
  const bollardCoords = [
    [-3.2, 0.22, -4.65],
    [3.15, 0.22, -4.65],
    [4.65, 0.22, -4.65],
  ]
  const bollardInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.82, 10),
    new THREE.MeshStandardMaterial({
      map: textures.hazardStripeMap,
      roughness: 0.45,
      metalness: 0.25,
    }),
    bollardCoords.length,
  )
  bollardInst.castShadow = true
  bollardCoords.forEach(([x, y, z], i) => {
    dummy.position.set(x, y + 0.41, z)
    dummy.rotation.set(0, 0, 0)
    dummy.updateMatrix()
    bollardInst.setMatrixAt(i, dummy.matrix)
  })
  bollardInst.instanceMatrix.needsUpdate = true
  group.add(bollardInst)
  optimizer?.registerInstancedMesh(bollardInst, bollardCoords.length)

  // 6. LOD Streetlights along both sides of the road
  const lightSpecs = [
    [-13.5, -9.8, 1],
    [-5.8, -9.8, 1],
    [6.8, -9.8, 1],
    [14.5, -9.8, 1],
    [-10.5, 9.6, -1],
    [10.5, 9.6, -1],
  ]
  for (const [lx, lz, dirZ] of lightSpecs) {
    const lightLod = createStreetLightLOD(lx, lz, dirZ, 0.22)
    group.add(lightLod)
    optimizer?.registerLOD(lightLod, { padding: 1.0 })
  }

  // 7. CCTV Camera Pole overlooking the motorcycle bay
  const cctvGroup = new THREE.Group()
  cctvGroup.position.set(5.9, 0.22, -7.85)
  const cctvPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.065, 3.6, 8),
    new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.4, metalness: 0.7 }),
  )
  cctvPole.position.set(0, 1.8, 0)
  cctvGroup.add(cctvPole)

  const camArm = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.06, 0.06),
    new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.4, metalness: 0.7 }),
  )
  camArm.position.set(-0.24, 3.45, 0.16)
  camArm.rotation.y = 0.65
  cctvGroup.add(camArm)

  const camBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.16, 0.36),
    new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.35 }),
  )
  camBody.position.set(-0.42, 3.38, 0.34)
  camBody.rotation.set(0.35, -0.75, 0)
  cctvGroup.add(camBody)
  group.add(cctvGroup)
  optimizer?.registerCullable(cctvGroup, { padding: 0.5 })

  // 8. Planter Boxes & Decorative Sidewalk Props
  for (const [px, pz] of [
    [-4.2, -6.5],
    [4.4, -6.5],
  ]) {
    const planter = createPlanterBox(px, pz, 0.22)
    group.add(planter)
    optimizer?.registerCullable(planter, { padding: 0.4 })
  }

  const utilityBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 1.35, 0.55),
    new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.6, metalness: 0.35 }),
  )
  utilityBox.position.set(-10.8, 0.895, -9.4)
  utilityBox.receiveShadow = true
  group.add(utilityBox)
  optimizer?.registerCullable(utilityBox, { padding: 0.4 })

  const trashBin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.2, 0.72, 10),
    new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.55 }),
  )
  trashBin.position.set(3.5, 0.58, -7.2)
  group.add(trashBin)
  optimizer?.registerCullable(trashBin, { padding: 0.3 })

  group.userData.boomPivot = boomPivot
  return group
}
