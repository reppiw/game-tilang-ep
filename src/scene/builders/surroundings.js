import * as THREE from 'three'

/**
 * Creates a distance-based LOD 3D tree (3 detail levels: High < 18m, Med < 32m, Low >= 32m).
 */
function createTreeLOD(x, z, scale = 1, variant = 0) {
  const lod = new THREE.LOD()
  lod.position.set(x, 0, z)
  lod.scale.setScalar(scale)

  const trunkMat = new THREE.MeshStandardMaterial({
    color: '#6b472b',
    roughness: 0.92,
  })
  const greens = ['#2f6f35', '#3c843d', '#4b9647', '#357740']
  const mainLeafMat = new THREE.MeshStandardMaterial({
    color: greens[variant % greens.length],
    roughness: 0.85,
  })
  const highlightLeafMat = new THREE.MeshStandardMaterial({
    color: greens[(variant + 1) % greens.length],
    roughness: 0.82,
  })

  // Level 0: High detail (nearby)
  const high = new THREE.Group()
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.2, 8), trunkMat)
  trunk.position.set(0, 1.1, 0)
  trunk.castShadow = true
  trunk.receiveShadow = true
  high.add(trunk)

  const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 1.1, 6), trunkMat)
  branch.position.set(0.32, 1.95, 0.1)
  branch.rotation.z = -0.65
  branch.castShadow = true
  high.add(branch)

  for (const [cx, cy, cz, radius, mat] of [
    [0, 3.05, 0, 1.25, mainLeafMat],
    [-0.75, 2.55, 0.35, 0.92, highlightLeafMat],
    [0.82, 2.65, -0.25, 0.95, mainLeafMat],
    [0.15, 2.7, 0.72, 0.88, highlightLeafMat],
    [-0.2, 3.65, -0.2, 0.86, highlightLeafMat],
  ]) {
    const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(radius, 1), mat)
    foliage.position.set(cx, cy, cz)
    foliage.scale.set(1.08, 0.92, 1.05)
    foliage.castShadow = true
    foliage.receiveShadow = true
    high.add(foliage)
  }
  lod.addLevel(high, 0)

  // Level 1: Medium detail (mid-distance, reduced faces, no shadows)
  const med = new THREE.Group()
  const medTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 2.2, 6), trunkMat)
  medTrunk.position.set(0, 1.1, 0)
  med.add(medTrunk)

  const medCrown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35, 0), mainLeafMat)
  medCrown1.position.set(0, 3.0, 0)
  medCrown1.scale.set(1.1, 0.95, 1.05)
  med.add(medCrown1)

  const medCrown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), highlightLeafMat)
  medCrown2.position.set(0.4, 2.65, 0.35)
  med.add(medCrown2)
  lod.addLevel(med, 18)

  // Level 2: Low detail (far background)
  const low = new THREE.Group()
  const lowTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 2.2, 5), trunkMat)
  lowTrunk.position.set(0, 1.1, 0)
  low.add(lowTrunk)

  const lowCrown = new THREE.Mesh(new THREE.IcosahedronGeometry(1.45, 0), mainLeafMat)
  lowCrown.position.set(0, 3.05, 0)
  low.add(lowCrown)
  lod.addLevel(low, 30)

  return lod
}

/**
 * Creates a distance-based LOD Ruko building for the surrounding neighborhood.
 */
function createRukoBuildingLOD(textures, x, z, rotationY = 0) {
  const lod = new THREE.LOD()
  lod.position.set(x, 0, z)
  lod.rotation.y = rotationY

  const creamWallMat = new THREE.MeshStandardMaterial({
    map: textures.wallPlasterMap,
    color: '#efe3c8',
    roughness: 0.86,
  })
  const trimMat = new THREE.MeshStandardMaterial({
    color: '#2e5942',
    roughness: 0.65,
  })
  const windowMat = new THREE.MeshStandardMaterial({
    color: '#5b8299',
    roughness: 0.2,
    metalness: 0.4,
  })
  const roofMat = new THREE.MeshStandardMaterial({
    map: textures.roofMap,
    color: '#8f4738',
    roughness: 0.6,
  })

  const high = new THREE.Group()
  const body = new THREE.Mesh(new THREE.BoxGeometry(7.2, 6.2, 5.2), creamWallMat)
  body.position.set(0, 3.1, 0)
  body.castShadow = true
  body.receiveShadow = true
  high.add(body)

  const fascia = new THREE.Mesh(new THREE.BoxGeometry(7.35, 0.45, 5.35), trimMat)
  fascia.position.set(0, 2.85, 0)
  high.add(fascia)

  const awning = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.14, 1.35), trimMat)
  awning.position.set(0, 2.6, 3.15)
  awning.rotation.x = 0.18
  high.add(awning)

  const shopGlass = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.0, 0.1), windowMat)
  shopGlass.position.set(-0.7, 1.15, 2.61)
  high.add(shopGlass)

  const shopDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 2.15, 0.12),
    new THREE.MeshStandardMaterial({ color: '#374151', roughness: 0.5 }),
  )
  shopDoor.position.set(2.3, 1.12, 2.62)
  high.add(shopDoor)

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 0.95),
    new THREE.MeshStandardMaterial({ map: textures.rukoSignMap, roughness: 0.45 }),
  )
  sign.position.set(0, 3.45, 2.64)
  high.add(sign)

  for (const wx of [-2.1, 0, 2.1]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.35, 0.1), windowMat)
    win.position.set(wx, 4.75, 2.61)
    high.add(win)

    const sill = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.12, 0.22),
      new THREE.MeshStandardMaterial({ color: '#d6d3cd', roughness: 0.8 }),
    )
    sill.position.set(wx, 4.03, 2.66)
    high.add(sill)
  }

  const roof = new THREE.Mesh(new THREE.BoxGeometry(7.7, 0.45, 5.7), roofMat)
  roof.position.set(0, 6.4, 0)
  high.add(roof)

  const tank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 1.2, 10),
    new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.45 }),
  )
  tank.position.set(-2.3, 7.2, -1.2)
  high.add(tank)
  lod.addLevel(high, 0)

  const low = new THREE.Group()
  const lowBody = new THREE.Mesh(new THREE.BoxGeometry(7.2, 6.2, 5.2), creamWallMat)
  lowBody.position.set(0, 3.1, 0)
  low.add(lowBody)
  const lowRoof = new THREE.Mesh(new THREE.BoxGeometry(7.7, 0.45, 5.7), roofMat)
  lowRoof.position.set(0, 6.4, 0)
  low.add(lowRoof)
  lod.addLevel(low, 24)

  return lod
}

/**
 * Creates a distance-based LOD office building for the surrounding neighborhood.
 */
function createOfficeBuildingLOD(textures, x, z, rotationY = 0) {
  const lod = new THREE.LOD()
  lod.position.set(x, 0, z)
  lod.rotation.y = rotationY

  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.brickMap,
    roughness: 0.85,
  })
  const concreteMat = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    roughness: 0.78,
  })
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#4e7994',
    roughness: 0.18,
    metalness: 0.45,
  })

  const high = new THREE.Group()
  const base = new THREE.Mesh(new THREE.BoxGeometry(8.2, 5.4, 5.4), concreteMat)
  base.position.set(0, 2.7, 0)
  base.castShadow = true
  base.receiveShadow = true
  high.add(base)

  const wing = new THREE.Mesh(new THREE.BoxGeometry(3.0, 5.8, 5.65), brickMat)
  wing.position.set(-2.6, 2.9, 0)
  high.add(wing)

  const porch = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.2, 1.4),
    new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.5 }),
  )
  porch.position.set(1.4, 2.55, 3.3)
  high.add(porch)

  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 0.1), glassMat)
  doorGlass.position.set(1.4, 1.15, 2.72)
  high.add(doorGlass)

  for (const wx of [0.2, 2.5]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.35, 0.1), glassMat)
    win.position.set(wx, 4.1, 2.72)
    high.add(win)
  }

  const wingWin1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.35, 0.1), glassMat)
  wingWin1.position.set(-2.6, 1.65, 2.84)
  high.add(wingWin1)

  const wingWin2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.35, 0.1), glassMat)
  wingWin2.position.set(-2.6, 4.1, 2.84)
  high.add(wingWin2)

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 0.82),
    new THREE.MeshStandardMaterial({ map: textures.officeSignMap, roughness: 0.45 }),
  )
  sign.position.set(1.3, 3.05, 2.75)
  high.add(sign)

  const parapet = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 0.35, 5.7),
    new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.7 }),
  )
  parapet.position.set(0, 5.55, 0)
  high.add(parapet)
  lod.addLevel(high, 0)

  const low = new THREE.Group()
  const lowBase = new THREE.Mesh(new THREE.BoxGeometry(8.2, 5.5, 5.5), concreteMat)
  lowBase.position.set(0, 2.75, 0)
  low.add(lowBase)
  lod.addLevel(low, 24)

  return lod
}

/**
 * Creates a small open-sided shelter / kiosk next to the checkpoint plaza.
 */
function createSideKiosk(textures, x, z) {
  const kiosk = new THREE.Group()
  kiosk.position.set(x, 0.22, z)

  const wallMat = new THREE.MeshStandardMaterial({
    map: textures.wallPlasterMap,
    color: '#e5dfd3',
    roughness: 0.85,
  })
  const roofMat = new THREE.MeshStandardMaterial({
    map: textures.roofMap,
    color: '#3a5f78',
    roughness: 0.55,
  })

  const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.4, 2.4), wallMat)
  body.position.set(0, 1.2, 0)
  body.receiveShadow = true
  kiosk.add(body)

  const shutter = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 1.1, 0.1),
    new THREE.MeshStandardMaterial({ color: '#4b5563', roughness: 0.5, metalness: 0.4 }),
  )
  shutter.position.set(0, 1.45, 1.22)
  kiosk.add(shutter)

  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.1, 0.45),
    new THREE.MeshStandardMaterial({ map: textures.woodMap, roughness: 0.65 }),
  )
  counter.position.set(0, 0.92, 1.38)
  kiosk.add(counter)

  const roof = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.22, 2.95), roofMat)
  roof.position.set(0, 2.52, 0.1)
  roof.rotation.x = 0.08
  kiosk.add(roof)

  return kiosk
}

/**
 * Builds supporting environment on both sides of the road with LOD, instancing,
 * and frustum culling so off-screen areas behind the booth stay culled cleanly.
 */
export function buildSurroundings(textures, optimizer) {
  const group = new THREE.Group()
  group.name = 'Surroundings'

  // 1. Perimeter brick-and-concrete wall behind the north checkpoint plaza
  const fenceGroup = new THREE.Group()
  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.brickMap,
    roughness: 0.88,
  })
  const capMat = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    roughness: 0.8,
  })

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(58, 1.55, 0.32), brickMat)
  backWall.position.set(0, 0.775, -10.8)
  backWall.receiveShadow = true
  fenceGroup.add(backWall)

  const backWallCap = new THREE.Mesh(new THREE.BoxGeometry(58.2, 0.12, 0.42), capMat)
  backWallCap.position.set(0, 1.6, -10.8)
  fenceGroup.add(backWallCap)

  const pillarPositions = []
  for (let px = -24; px <= 24; px += 6) {
    pillarPositions.push(px)
  }
  const pillarInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.5, 1.85, 0.5),
    capMat,
    pillarPositions.length,
  )
  const dummy = new THREE.Object3D()
  pillarPositions.forEach((px, i) => {
    dummy.position.set(px, 0.925, -10.8)
    dummy.rotation.set(0, 0, 0)
    dummy.scale.set(1, 1, 1)
    dummy.updateMatrix()
    pillarInst.setMatrixAt(i, dummy.matrix)
  })
  pillarInst.instanceMatrix.needsUpdate = true
  fenceGroup.add(pillarInst)
  optimizer?.registerInstancedMesh(pillarInst, pillarPositions.length)
  group.add(fenceGroup)
  optimizer?.registerCullable(fenceGroup, { padding: 1.0 })

  // 2. Surrounding Buildings (both -Z side and +Z side across the street!)
  const rukoBack = createRukoBuildingLOD(textures, -14.2, -14.8, 0)
  group.add(rukoBack)
  optimizer?.registerLOD(rukoBack, { padding: 2.0 })

  const officeBack = createOfficeBuildingLOD(textures, 14.5, -15.0, 0)
  group.add(officeBack)
  optimizer?.registerLOD(officeBack, { padding: 2.0 })

  const kiosk = createSideKiosk(textures, 11.2, -8.4)
  group.add(kiosk)
  optimizer?.registerCullable(kiosk, { padding: 1.0 })

  // Buildings across the road (+Z > 14, clearly seen beyond trees from inside booth)
  const rukoFront = createRukoBuildingLOD(textures, -11.5, 18.2, Math.PI)
  group.add(rukoFront)
  optimizer?.registerLOD(rukoFront, { padding: 2.0 })

  const officeFront = createOfficeBuildingLOD(textures, 9.8, 18.5, Math.PI)
  group.add(officeFront)
  optimizer?.registerLOD(officeFront, { padding: 2.0 })

  // Distant low-detail skyline buildings
  const skylineSpecs = [
    [-4.5, 2.1, -21.5, 8.5, 4.2, 4.5, '#c4ccd4'],
    [4.8, 2.4, -22.0, 8.0, 4.8, 4.5, '#d4cbbd'],
    [-23.0, 2.2, -15.2, 7.0, 4.4, 5.2, '#c8bfb0'],
    [23.5, 2.4, -15.2, 7.0, 4.8, 5.2, '#b4bcc4'],
    [-1.2, 2.3, 21.5, 7.8, 4.5, 4.5, '#d8e3ec'],
    [19.5, 2.2, 18.0, 6.8, 4.2, 4.8, '#cfd6dc'],
  ]
  for (const [bx, by, bz, w, h, d, color] of skylineSpecs) {
    const bldg = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color, roughness: 0.9 }),
    )
    bldg.position.set(bx, by, bz)
    group.add(bldg)
    optimizer?.registerCullable(bldg, { padding: 1.5 })
  }

  // 3. Distance-based LOD Trees (north belt + lush south parkline seen through booth window)
  const treeSpecs = [
    [-19.5, -12.6, 1.15, 0],
    [-9.0, -12.8, 1.2, 1],
    [-4.2, -13.2, 1.3, 2],
    [5.8, -13.0, 1.18, 0],
    [19.8, -12.6, 1.15, 2],
    [-16.2, -8.8, 0.95, 1],
    [14.8, -8.8, 0.98, 2],
    // Trees visible outside the booth window beyond the road (+Z)
    [-14.5, 12.6, 1.15, 1],
    [-9.4, 12.2, 1.28, 0],
    [-4.8, 12.5, 1.12, 2],
    [1.6, 13.4, 1.05, 3],
    [6.4, 12.2, 1.22, 1],
    [12.2, 12.4, 1.18, 0],
    [17.2, 12.6, 1.1, 2],
  ]

  for (const [tx, tz, sc, variant] of treeSpecs) {
    const treeLod = createTreeLOD(tx, tz, sc, variant)
    group.add(treeLod)
    optimizer?.registerLOD(treeLod, { padding: 1.2 })
  }

  // 4. Instanced Low Ornamental Shrubs & Green Hedge along the far sidewalk (Z = +10.8)
  const shrubSpecs = [
    [-12.5, -10.2, 0.9],
    [-6.2, -10.2, 0.85],
    [3.8, -10.2, 0.85],
    [6.8, -10.2, 0.9],
    // Neat sunlit green hedge visible beyond the road from inside booth
    [-12.0, 10.7, 1.05],
    [-9.6, 10.7, 1.05],
    [-7.2, 10.7, 1.05],
    [-4.8, 10.7, 1.05],
    [-2.4, 10.7, 1.05],
    [0.0, 10.7, 1.05],
    [2.4, 10.7, 1.05],
    [4.8, 10.7, 1.05],
    [7.2, 10.7, 1.05],
    [9.6, 10.7, 1.05],
    [12.0, 10.7, 1.05],
  ]
  const shrubInst = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(0.55, 0),
    new THREE.MeshStandardMaterial({ color: '#45893e', roughness: 0.86 }),
    shrubSpecs.length,
  )
  shrubSpecs.forEach(([sx, sz, sc], i) => {
    dummy.position.set(sx, 0.42 * sc, sz)
    dummy.rotation.set(0, i * 0.4, 0)
    dummy.scale.set(2.1 * sc, 0.95 * sc, 1.15 * sc)
    dummy.updateMatrix()
    shrubInst.setMatrixAt(i, dummy.matrix)
  })
  shrubInst.instanceMatrix.needsUpdate = true
  group.add(shrubInst)
  optimizer?.registerInstancedMesh(shrubInst, shrubSpecs.length)

  return group
}
