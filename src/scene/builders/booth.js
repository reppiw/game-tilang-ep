import * as THREE from 'three'

/**
 * Builds the inspection canopy (over the bay at X = +0.5, Z = -2.0), the officer guard booth
 * (Pos Petugas at X = 0.0, Z = -7.1) with a wide 3-panel aluminum sliding glass window,
 * the foreground inspection desk, and the officer computer positioned on the bottom-left.
 */
export function buildCheckpointBooth(textures) {
  const group = new THREE.Group()
  group.name = 'CheckpointBoothAndCanopy'

  const navySteelMat = new THREE.MeshStandardMaterial({
    color: '#1b3554',
    roughness: 0.45,
    metalness: 0.55,
  })
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: '#262b33',
    roughness: 0.42,
    metalness: 0.65,
  })
  const aluminumMat = new THREE.MeshStandardMaterial({
    color: '#b8c0c8',
    roughness: 0.34,
    metalness: 0.72,
  })
  const plasterMat = new THREE.MeshStandardMaterial({
    map: textures.wallPlasterMap,
    roughness: 0.85,
    metalness: 0.02,
  })
  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.woodMap,
    roughness: 0.62,
    metalness: 0.06,
  })
  const roofMat = new THREE.MeshStandardMaterial({
    map: textures.roofMap,
    roughness: 0.52,
    metalness: 0.35,
  })
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#d4eefc',
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0.08,
    depthWrite: false,
  })
  const skylightMat = new THREE.MeshStandardMaterial({
    color: '#b8dcf0',
    roughness: 0.2,
    metalness: 0.1,
    transparent: true,
    opacity: 0.38,
  })

  // =========================================================================
  // 1. OVERHEAD INSPECTION CANOPY (X = +0.5, Z = -2.0, high & wide so view stays clear)
  // =========================================================================
  const canopy = new THREE.Group()
  canopy.position.set(0.5, 0, -2.0)

  const hazardMat = new THREE.MeshStandardMaterial({
    map: textures.hazardStripeMap,
    roughness: 0.6,
  })

  for (const [px, pz] of [
    [-4.6, -1.95],
    [4.6, -1.95],
    [-4.6, 1.85],
    [4.6, 1.85],
  ]) {
    const baseSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.62, 12), hazardMat)
    baseSleeve.position.set(px, 0.32, pz)
    baseSleeve.castShadow = true
    baseSleeve.receiveShadow = true
    canopy.add(baseSleeve)

    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 3.75, 12), navySteelMat)
    pillar.position.set(px, 1.92, pz)
    pillar.castShadow = true
    pillar.receiveShadow = true
    canopy.add(pillar)
  }

  const frontBeam = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.22, 0.22), navySteelMat)
  frontBeam.position.set(0, 3.85, 1.9)
  frontBeam.castShadow = true
  canopy.add(frontBeam)

  const backBeam = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.22, 0.22), navySteelMat)
  backBeam.position.set(0, 3.85, -2.0)
  backBeam.castShadow = true
  canopy.add(backBeam)

  for (const rx of [-4.6, -2.3, 0, 2.3, 4.6]) {
    const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 4.05), navySteelMat)
    rafter.position.set(rx, 3.87, -0.05)
    rafter.castShadow = true
    canopy.add(rafter)
  }

  const skylightRoof = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.05, 3.98), skylightMat)
  skylightRoof.position.set(0, 3.96, -0.05)
  canopy.add(skylightRoof)

  const canopySign = new THREE.Mesh(
    new THREE.PlaneGeometry(8.2, 0.52),
    new THREE.MeshStandardMaterial({
      map: textures.canopySignMap,
      roughness: 0.45,
      emissive: new THREE.Color('#203040'),
      emissiveIntensity: 0.25,
    }),
  )
  canopySign.position.set(0, 3.86, 2.02)
  canopy.add(canopySign)

  const ledMat = new THREE.MeshStandardMaterial({
    color: '#fff6d6',
    emissive: new THREE.Color('#ffe8a3'),
    emissiveIntensity: 1.5,
    roughness: 0.2,
  })
  for (const lx of [-2.1, 2.1]) {
    const housing = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.4), darkMetalMat)
    housing.position.set(lx, 3.74, 0)
    canopy.add(housing)

    const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 0.3), ledMat)
    panel.rotation.x = Math.PI / 2
    panel.position.set(lx, 3.695, 0)
    canopy.add(panel)
  }

  const bayLight = new THREE.PointLight('#fff1c7', 4.6, 12, 1.5)
  bayLight.position.set(0, 3.5, 0)
  canopy.add(bayLight)

  group.add(canopy)

  // =========================================================================
  // 2. POS PETUGAS (Centered at X = 0.0, Z = -7.1, facing +Z inspection bay)
  // =========================================================================
  const booth = new THREE.Group()
  booth.position.set(0, 0.22, -7.1)

  const bw = 5.8
  const bd = 3.6

  // Raised floor plinth
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(bw + 0.3, 0.16, bd + 0.3),
    new THREE.MeshStandardMaterial({ color: '#7a8086', roughness: 0.85 }),
  )
  plinth.position.set(0, 0.08, 0)
  plinth.castShadow = true
  plinth.receiveShadow = true
  booth.add(plinth)

  // Interior tiled floor
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(bw - 0.18, 0.04, bd - 0.18),
    new THREE.MeshStandardMaterial({ color: '#d8d2c5', roughness: 0.68 }),
  )
  floor.position.set(0, 0.17, 0)
  floor.receiveShadow = true
  booth.add(floor)

  // Back wall (-Z, behind officer)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(bw, 2.55, 0.18), plasterMat)
  backWall.position.set(0, 1.44, -bd / 2 + 0.09)
  backWall.castShadow = true
  backWall.receiveShadow = true
  booth.add(backWall)

  // Left interior wall (-X, corrugated / paneled look matching reference left wall!)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, bd), plasterMat)
  leftWall.position.set(-bw / 2 + 0.09, 1.44, 0)
  leftWall.castShadow = true
  leftWall.receiveShadow = true
  booth.add(leftWall)

  const leftCorrugatedPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 2.35, bd - 0.3),
    new THREE.MeshStandardMaterial({ map: textures.roofMap, color: '#9aa4ae', roughness: 0.6 }),
  )
  leftCorrugatedPanel.position.set(-bw / 2 + 0.2, 1.38, 0)
  booth.add(leftCorrugatedPanel)

  // Right wall (+X): entrance door + side glass
  const rightBackPillar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 0.28), plasterMat)
  rightBackPillar.position.set(bw / 2 - 0.09, 1.44, -bd / 2 + 0.14)
  rightBackPillar.castShadow = true
  booth.add(rightBackPillar)

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 2.08, 0.96),
    new THREE.MeshStandardMaterial({ color: '#2b4764', roughness: 0.5, metalness: 0.25 }),
  )
  door.position.set(bw / 2 - 0.09, 1.2, -0.82)
  door.castShadow = true
  booth.add(door)

  const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.05), aluminumMat)
  doorHandle.position.set(bw / 2 - 0.02, 1.12, -0.46)
  booth.add(doorHandle)

  const rightHeader = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.45, bd), plasterMat)
  rightHeader.position.set(bw / 2 - 0.09, 2.5, 0)
  booth.add(rightHeader)

  const rightFrontLower = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.82, 2.0), navySteelMat)
  rightFrontLower.position.set(bw / 2 - 0.09, 0.57, 0.78)
  booth.add(rightFrontLower)

  const rightFrontGlass = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.45, 1.85), glassMat)
  rightFrontGlass.position.set(bw / 2 - 0.09, 1.56, 0.82)
  booth.add(rightFrontGlass)

  // Front wall (+Z, Z_local = +1.70 -> world Z = -5.40): Large 3-panel aluminum window!
  const frontLowerWall = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.82, 0.2), navySteelMat)
  frontLowerWall.position.set(0, 0.57, bd / 2 - 0.1)
  frontLowerWall.castShadow = true
  frontLowerWall.receiveShadow = true
  booth.add(frontLowerWall)

  // Clean aluminum bottom & top window tracks
  const windowBottomTrack = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.36, 0.055, 0.14), aluminumMat)
  windowBottomTrack.position.set(0, 0.84, bd / 2 - 0.1)
  booth.add(windowBottomTrack)

  const windowTopTrack = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.36, 0.06, 0.14), aluminumMat)
  windowTopTrack.position.set(0, 2.08, bd / 2 - 0.1)
  booth.add(windowTopTrack)

  // Front header above window
  const frontHeader = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.58, 0.22), plasterMat)
  frontHeader.position.set(0, 2.4, bd / 2 - 0.1)
  frontHeader.castShadow = true
  booth.add(frontHeader)

  // Slim aluminum vertical mullions framing 3 large window panes (center wide open for bike!)
  for (const mx of [-bw / 2 + 0.14, -0.45, 1.18, bw / 2 - 0.14]) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.24, 0.08), aluminumMat)
    mullion.position.set(mx, 1.46, bd / 2 - 0.1)
    mullion.castShadow = true
    booth.add(mullion)
  }

  // Sliding window handle latch on right-center mullion
  const windowLatch = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.06), darkMetalMat)
  windowLatch.position.set(1.14, 1.44, bd / 2 - 0.15)
  booth.add(windowLatch)

  // Panoramic window glass sheet across the 3 panels
  const frontWindowGlass = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.4, 1.2, 0.02), glassMat)
  frontWindowGlass.position.set(0, 1.46, bd / 2 - 0.1)
  booth.add(frontWindowGlass)

  // Exterior service counter ledge outside the window
  const serviceLedge = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.4, 0.06, 0.34), woodMat)
  serviceLedge.position.set(0, 0.82, bd / 2 + 0.08)
  serviceLedge.castShadow = true
  serviceLedge.receiveShadow = true
  booth.add(serviceLedge)

  // Roof structure with overhanging awning eave framing top edge of view
  const roofFascia = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.9, 0.28, bd + 1.15), navySteelMat)
  roofFascia.position.set(0, 2.86, 0.2)
  roofFascia.castShadow = true
  roofFascia.receiveShadow = true
  booth.add(roofFascia)

  const roofSlope = new THREE.Mesh(new THREE.BoxGeometry(bw + 1.1, 0.2, bd + 1.35), roofMat)
  roofSlope.position.set(0, 3.08, 0.2)
  roofSlope.rotation.x = 0.05
  roofSlope.castShadow = true
  roofSlope.receiveShadow = true
  booth.add(roofSlope)

  // Front booth awning skirt (subtle overhanging shade visible near top-left edge)
  const frontAwning = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.08, 0.95),
    new THREE.MeshStandardMaterial({ color: '#d6c59f', roughness: 0.78 }),
  )
  frontAwning.position.set(-1.1, 2.28, bd / 2 + 0.38)
  frontAwning.rotation.x = 0.16
  frontAwning.castShadow = true
  booth.add(frontAwning)

  // "POS PEMERIKSAAN" signboard mounted on exterior roof fascia
  const boothSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.5, 0.72),
    new THREE.MeshStandardMaterial({
      map: textures.boothSignMap,
      roughness: 0.4,
      emissive: new THREE.Color('#192c42'),
      emissiveIntensity: 0.35,
    }),
  )
  boothSign.position.set(0, 3.04, bd / 2 + 0.88)
  booth.add(boothSign)

  // Warning strobe beacon on right roof corner
  const beaconBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.12, 12), darkMetalMat)
  beaconBase.position.set(bw / 2 - 0.15, 3.22, bd / 2 + 0.2)
  booth.add(beaconBase)

  const beaconDomeMat = new THREE.MeshStandardMaterial({
    color: '#ff9800',
    emissive: new THREE.Color('#ff7b00'),
    emissiveIntensity: 1.4,
    roughness: 0.2,
  })
  const beaconDome = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.18, 12), beaconDomeMat)
  beaconDome.position.set(bw / 2 - 0.15, 3.36, bd / 2 + 0.2)
  booth.add(beaconDome)

  // =========================================================================
  // 3. MEJA PEMERIKSAAN & KOMPUTER PETUGAS (Foreground bottom edge of Officer POV)
  // =========================================================================
  const desk = new THREE.Group()
  // Desk sits flush under front windowsill (world Z = -5.92, deskTop world Y = 1.03)
  desk.position.set(0, 0.19, 1.18)

  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.06, 0.96), woodMat)
  deskTop.position.set(0, 0.61, 0)
  deskTop.castShadow = true
  deskTop.receiveShadow = true
  desk.add(deskTop)

  const drawerUnit = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.58, 0.84),
    new THREE.MeshStandardMaterial({ color: '#39414a', roughness: 0.6, metalness: 0.3 }),
  )
  drawerUnit.position.set(1.9, 0.29, 0)
  desk.add(drawerUnit)

  for (const [lx, lz] of [
    [-2.4, 0.42],
    [-2.4, -0.42],
    [2.4, 0.42],
    [2.4, -0.42],
  ]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.06), darkMetalMat)
    leg.position.set(lx, 0.3, lz)
    desk.add(leg)
  }

  // Officer Computer on the LEFT side of the desk (matches reference photo bottom-left!)
  const computer = new THREE.Group()
  computer.position.set(-0.58, 0.64, 0.05)
  computer.rotation.y = Math.PI - 0.26 // Screen faces seated officer inside booth!

  const monBase = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.2), darkMetalMat)
  monBase.position.set(0, 0.012, 0)
  computer.add(monBase)

  const monNeck = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.15, 0.05), darkMetalMat)
  monNeck.position.set(0, 0.09, -0.04)
  computer.add(monNeck)

  const monHousing = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.05), darkMetalMat)
  monHousing.position.set(0, 0.29, 0)
  monHousing.castShadow = true
  computer.add(monHousing)

  const monScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.36),
    new THREE.MeshStandardMaterial({
      map: textures.monitorScreenMap,
      emissiveMap: textures.monitorScreenMap,
      emissive: new THREE.Color('#7cd2ff'),
      emissiveIntensity: 0.9,
      roughness: 0.18,
    }),
  )
  monScreen.position.set(0, 0.29, 0.028)
  computer.add(monScreen)

  // Keyboard & Mouse in front of monitor (on officer side)
  const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.15), darkMetalMat)
  keyboard.position.set(0.05, 0.01, 0.22)
  computer.add(keyboard)

  const mousePad = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.008, 0.2),
    new THREE.MeshStandardMaterial({ color: '#1b4965', roughness: 0.85 }),
  )
  mousePad.position.set(-0.28, 0.004, 0.22)
  computer.add(mousePad)

  const mouse = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.022, 0.11), aluminumMat)
  mouse.position.set(-0.28, 0.016, 0.22)
  computer.add(mouse)

  // PC Tower tucked on far-left edge of desk
  const pcTower = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.44, 0.44), darkMetalMat)
  pcTower.position.set(0.55, 0.22, -0.02)
  pcTower.castShadow = true
  computer.add(pcTower)

  desk.add(computer)

  // Low foreground inspection props on bottom-center & bottom-right of desk (never blocking bike!)
  // Decorative paper sheets & clipboard
  const sheet1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.012, 0.36),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.85 }),
  )
  sheet1.position.set(0.32, 0.646, -0.1)
  sheet1.rotation.y = 0.18
  desk.add(sheet1)

  const sheet2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.015, 0.34),
    new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.85 }),
  )
  sheet2.position.set(0.68, 0.648, -0.14)
  sheet2.rotation.y = -0.12
  desk.add(sheet2)

  const folder = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.025, 0.38),
    new THREE.MeshStandardMaterial({ color: '#2b6cb0', roughness: 0.7 }),
  )
  folder.position.set(1.06, 0.652, -0.08)
  folder.rotation.y = 0.08
  desk.add(folder)

  // Handheld radio / mic & pen lying flat on desk edge
  const radioBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.024, 0.19, 10),
    new THREE.MeshStandardMaterial({ color: '#ea580c', roughness: 0.45 }),
  )
  radioBody.rotation.x = Math.PI / 2
  radioBody.rotation.z = -0.22
  radioBody.position.set(-0.08, 0.665, -0.08)
  desk.add(radioBody)

  const pen = new THREE.Mesh(
    new THREE.CylinderGeometry(0.007, 0.007, 0.14, 8),
    darkMetalMat,
  )
  pen.rotation.x = Math.PI / 2
  pen.rotation.z = 0.35
  pen.position.set(-0.2, 0.647, -0.06)
  desk.add(pen)

  booth.add(desk)

  // Officer chair inside booth (behind officer POV)
  const chair = new THREE.Group()
  chair.position.set(-0.15, 0.19, -0.75)

  const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 5), darkMetalMat)
  chairBase.position.set(0, 0.05, 0)
  chair.add(chairBase)

  const chairPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.36, 10), aluminumMat)
  chairPole.position.set(0, 0.23, 0)
  chair.add(chairPole)

  const chairSeatMat = new THREE.MeshStandardMaterial({ color: '#3b2418', roughness: 0.65 })
  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.48), chairSeatMat)
  chairSeat.position.set(0, 0.42, 0)
  chair.add(chairSeat)

  booth.add(chair)

  // Warm interior ceiling light inside booth
  const boothLight = new THREE.PointLight('#fff0c9', 5.5, 9.0, 1.5)
  boothLight.position.set(0, 2.38, 0.15)
  booth.add(boothLight)

  // Outdoor inspection podium to the right of the booth
  const outdoorDesk = new THREE.Group()
  outdoorDesk.position.set(3.85, 0.22, -4.65)

  const podFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.92, 0.66), navySteelMat)
  podFrame.position.set(0, 0.46, 0)
  podFrame.castShadow = true
  podFrame.receiveShadow = true
  outdoorDesk.add(podFrame)

  const podTop = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.07, 0.78), woodMat)
  podTop.position.set(0, 0.95, 0)
  podTop.castShadow = true
  podTop.receiveShadow = true
  outdoorDesk.add(podTop)

  group.add(outdoorDesk)
  group.add(booth)

  return { group, beaconDomeMat }
}
