import * as THREE from 'three'

/**
 * Helper to create a flat road marking mesh with shadow receiving enabled.
 */
function createMarking(width, depth, color, x, z, y = 0.024, rotationY = 0) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.78,
    metalness: 0.02,
  })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), mat)
  mesh.rotation.x = -Math.PI / 2
  mesh.rotation.z = rotationY
  mesh.position.set(x, y, z)
  mesh.receiveShadow = true
  return mesh
}

/**
 * Creates a single InstancedMesh for repeated rectangular road markings.
 */
function createInstancedMarkings(transforms, color, optimizer) {
  const geom = new THREE.PlaneGeometry(1, 1)
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.78,
    metalness: 0.02,
  })
  const inst = new THREE.InstancedMesh(geom, mat, transforms.length)
  inst.receiveShadow = true
  inst.castShadow = false

  const dummy = new THREE.Object3D()
  transforms.forEach(({ x, y = 0.032, z, w, d, rotZ = 0 }, idx) => {
    dummy.position.set(x, y, z)
    dummy.rotation.set(-Math.PI / 2, 0, rotZ)
    dummy.scale.set(w, d, 1)
    dummy.updateMatrix()
    inst.setMatrixAt(idx, dummy.matrix)
  })
  inst.instanceMatrix.needsUpdate = true
  optimizer?.registerInstancedMesh(inst, transforms.length)
  return inst
}

/**
 * Helper to create an asphalt directional arrow pointing toward +X.
 */
function createDirectionalArrow(x, z, color = '#f4f4f0') {
  const shape = new THREE.Shape()
  shape.moveTo(-0.9, -0.14)
  shape.lineTo(0.25, -0.14)
  shape.lineTo(0.25, -0.36)
  shape.lineTo(0.95, 0)
  shape.lineTo(0.25, 0.36)
  shape.lineTo(0.25, 0.14)
  shape.lineTo(-0.9, 0.14)
  shape.closePath()

  const geom = new THREE.ShapeGeometry(shape)
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.75,
    metalness: 0.02,
  })
  const mesh = new THREE.Mesh(geom, mat)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(x, 0.026, z)
  mesh.receiveShadow = true
  return mesh
}

/**
 * Builds the ground, road, sidewalks, road markings, and open motorcycle inspection bay
 * centered at X = +0.5, Z = -2.0 directly outside the Pos Petugas front window.
 */
export function buildRoadAndInspectionArea(textures, optimizer) {
  const group = new THREE.Group()
  group.name = 'RoadAndInspectionArea'

  // 1. Grass / ground plane
  const grassMat = new THREE.MeshStandardMaterial({
    map: textures.grassMap,
    roughness: 0.94,
    metalness: 0,
  })
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(96, 84), grassMat)
  ground.rotation.x = -Math.PI / 2
  ground.position.set(0, 0, 2)
  ground.receiveShadow = true
  group.add(ground)

  // 2. Main asphalt road running along X in front of the inspection bay (Z: -0.2 to +7.0)
  const asphaltMat = new THREE.MeshStandardMaterial({
    map: textures.asphaltMap,
    bumpMap: textures.asphaltBump,
    bumpScale: 0.035,
    roughness: 0.86,
    metalness: 0.04,
  })
  const road = new THREE.Mesh(new THREE.BoxGeometry(74, 0.04, 7.2), asphaltMat)
  road.position.set(0, 0.01, 3.4)
  road.receiveShadow = true
  group.add(road)

  // 3. Spacious paved inspection yard & bay directly outside booth front window (X = +0.5, Z = -2.0)
  const bayCenterX = 0.5
  const bayCenterZ = -2.0

  const apronMat = new THREE.MeshStandardMaterial({
    map: textures.sidewalkMap,
    roughness: 0.84,
    metalness: 0.03,
  })
  const apron = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.04, 4.4), apronMat)
  apron.position.set(bayCenterX, 0.012, bayCenterZ)
  apron.receiveShadow = true
  group.add(apron)

  const bayMat = new THREE.MeshStandardMaterial({
    map: textures.inspectionBayMap,
    roughness: 0.72,
    metalness: 0.06,
  })
  const inspectionBay = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.045, 3.4), bayMat)
  inspectionBay.position.set(bayCenterX, 0.022, bayCenterZ)
  inspectionBay.receiveShadow = true
  group.add(inspectionBay)

  // Drainage grate & speed bumps flanking the bay
  const grateMat = new THREE.MeshStandardMaterial({
    color: '#2c3137',
    roughness: 0.45,
    metalness: 0.75,
  })
  const grate = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.03, 0.35), grateMat)
  grate.position.set(bayCenterX - 5.2, 0.026, -3.7)
  grate.receiveShadow = true
  group.add(grate)

  const bumpMat = new THREE.MeshStandardMaterial({
    map: textures.hazardStripeMap,
    roughness: 0.65,
    metalness: 0.08,
  })
  const entryBump = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 2.8), bumpMat)
  entryBump.position.set(bayCenterX - 4.85, 0.05, bayCenterZ)
  entryBump.castShadow = true
  entryBump.receiveShadow = true
  group.add(entryBump)

  const exitBump = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 2.8), bumpMat)
  exitBump.position.set(bayCenterX + 4.85, 0.08, bayCenterZ)
  exitBump.position.y = 0.05
  exitBump.castShadow = true
  exitBump.receiveShadow = true
  group.add(exitBump)

  // Subtle wheel stop bar near exit side of bay
  const wheelStopMat = new THREE.MeshStandardMaterial({
    color: '#e5a910',
    roughness: 0.55,
    metalness: 0.15,
  })
  const wheelStop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.075, 1.35), wheelStopMat)
  wheelStop.position.set(bayCenterX + 2.4, 0.052, bayCenterZ)
  wheelStop.castShadow = true
  wheelStop.receiveShadow = true
  group.add(wheelStop)

  // 4. Sidewalks (north booth plaza & south far sidewalk across the road)
  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: textures.sidewalkMap,
    roughness: 0.85,
    metalness: 0.02,
  })
  const curbMat = new THREE.MeshStandardMaterial({
    color: '#cfcac0',
    roughness: 0.8,
    metalness: 0.04,
  })

  // North plaza under Pos Petugas (Z: -10.8 to -4.35)
  const northPlaza = new THREE.Mesh(new THREE.BoxGeometry(74, 0.22, 6.45), sidewalkMat)
  northPlaza.position.set(0, 0.11, -7.58)
  northPlaza.receiveShadow = true
  group.add(northPlaza)

  // North road curb pieces flanking the 14.5m bay cutout (X: [-6.75, +7.75])
  const northCurbLeft = new THREE.Mesh(new THREE.BoxGeometry(30.25, 0.24, 0.26), curbMat)
  northCurbLeft.position.set(-21.88, 0.12, -0.35)
  northCurbLeft.receiveShadow = true
  group.add(northCurbLeft)

  const northCurbRight = new THREE.Mesh(new THREE.BoxGeometry(29.25, 0.24, 0.26), curbMat)
  northCurbRight.position.set(22.38, 0.12, -0.35)
  northCurbRight.receiveShadow = true
  group.add(northCurbRight)

  const northApronSideLeft = new THREE.Mesh(new THREE.BoxGeometry(30.25, 0.22, 3.85), sidewalkMat)
  northApronSideLeft.position.set(-21.88, 0.11, -2.4)
  northApronSideLeft.receiveShadow = true
  group.add(northApronSideLeft)

  const northApronSideRight = new THREE.Mesh(new THREE.BoxGeometry(29.25, 0.22, 3.85), sidewalkMat)
  northApronSideRight.position.set(22.38, 0.11, -2.4)
  northApronSideRight.receiveShadow = true
  group.add(northApronSideRight)

  // Curb & hazard edge behind inspection bay
  const bayBackCurb = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.24, 0.26), curbMat)
  bayBackCurb.position.set(bayCenterX, 0.12, -4.3)
  bayBackCurb.receiveShadow = true
  group.add(bayBackCurb)

  const hazardCurb = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 0.245, 0.28),
    new THREE.MeshStandardMaterial({
      map: textures.hazardStripeMap,
      roughness: 0.7,
    }),
  )
  hazardCurb.position.set(bayCenterX, 0.124, -4.3)
  hazardCurb.receiveShadow = true
  group.add(hazardCurb)

  // South sidewalk across the road (clearly visible in distance through booth window)
  const southSidewalk = new THREE.Mesh(new THREE.BoxGeometry(74, 0.22, 3.4), sidewalkMat)
  southSidewalk.position.set(0, 0.11, 8.7)
  southSidewalk.receiveShadow = true
  group.add(southSidewalk)

  const southCurb = new THREE.Mesh(new THREE.BoxGeometry(74, 0.24, 0.26), curbMat)
  southCurb.position.set(0, 0.12, 7.05)
  southCurb.receiveShadow = true
  group.add(southCurb)

  // 5. Road Markings (Marka Jalan) — instanced for repeated stripes
  group.add(createMarking(74, 0.14, '#eef1f4', 0, 6.75, 0.032))
  group.add(createMarking(30.0, 0.14, '#eef1f4', -22.0, -0.05, 0.032))
  group.add(createMarking(29.0, 0.14, '#eef1f4', 22.5, -0.05, 0.032))

  // Yellow instanced markings (centerline dashes + bay edge chevrons + entry stop line)
  const yellowStripes = []
  for (let x = -34; x <= 34; x += 3.2) {
    yellowStripes.push({ x, z: 3.4, w: 1.75, d: 0.15, y: 0.032 })
  }
  for (let x = bayCenterX - 4.0; x <= bayCenterX + 4.0; x += 0.85) {
    yellowStripes.push({ x, z: -0.15, w: 0.22, d: 0.82, y: 0.035, rotZ: Math.PI / 5 })
  }
  yellowStripes.push({ x: bayCenterX - 5.9, z: bayCenterZ, w: 0.28, d: 3.0, y: 0.035 })
  group.add(createInstancedMarkings(yellowStripes, '#f2b705', optimizer))

  // White instanced markings (zebra crossings + approach stop line)
  const whiteStripes = []
  for (const zx of [-12.0, 12.5]) {
    for (let z = 0.4; z <= 6.2; z += 0.75) {
      whiteStripes.push({ x: zx, z, w: 2.1, d: 0.36, y: 0.033 })
    }
  }
  whiteStripes.push({ x: -14.0, z: 1.65, w: 0.28, d: 3.1, y: 0.033 })
  group.add(createInstancedMarkings(whiteStripes, '#f4f4f0', optimizer))

  // Directional arrows
  group.add(createDirectionalArrow(-17.0, 1.65))
  group.add(createDirectionalArrow(-9.0, 1.65))
  group.add(createDirectionalArrow(bayCenterX - 7.5, -0.35, '#f2b705'))
  group.add(createDirectionalArrow(bayCenterX + 7.5, -0.35, '#f2b705'))
  group.add(createDirectionalArrow(16.0, 1.65))

  for (const ax of [16.5, 0, -16.5]) {
    const oppArrow = createDirectionalArrow(ax, 5.1)
    oppArrow.rotation.z = Math.PI
    group.add(oppArrow)
  }

  return group
}
