import * as THREE from 'three'

/**
 * Recursively tags a component group and all child meshes with selectable metadata
 * so future inspection stages can raycast and highlight individual motorcycle parts.
 */
export function tagSelectablePart(partGroup, partId, partLabel) {
  partGroup.name = partId
  partGroup.userData = {
    ...partGroup.userData,
    partId,
    partLabel,
    selectable: true,
  }
  partGroup.traverse((child) => {
    child.userData = {
      ...child.userData,
      partId,
      partLabel,
      selectable: true,
    }
    if (child.isMesh) {
      child.castShadow = true
      child.receiveShadow = true
    }
  })
  return partGroup
}

/**
 * Creates a reusable 3D motorcycle wheel assembly (tire, rim, spokes, hub, disc brake, caliper).
 * Wheel axle is aligned along the Z axis so the bike faces +X.
 */
export function createWheelAssembly({
  outerRadius = 0.29,
  tireTube = 0.055,
  spokeCount = 5,
  spokeStyle = 'alloy', // 'alloy' | 'wire' | 'y-spoke'
  hasDisc = true,
  discRadius = 0.14,
  tireMat,
  rimMat,
  metalMat,
  caliperColor = '#dc2626',
}) {
  const wheel = new THREE.Group()
  const rimRadius = outerRadius - tireTube * 1.55

  // Tire torus (in XY plane, axle along Z)
  const tire = new THREE.Mesh(new THREE.TorusGeometry(outerRadius - tireTube, tireTube, 14, 28), tireMat)
  wheel.add(tire)

  // Rim outer barrel
  const rimBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(rimRadius, rimRadius, tireTube * 1.3, 24, 1, true),
    rimMat,
  )
  rimBarrel.rotation.x = Math.PI / 2
  wheel.add(rimBarrel)

  // Inner rim band
  const rimInner = new THREE.Mesh(
    new THREE.TorusGeometry(rimRadius - 0.012, 0.014, 8, 24),
    rimMat,
  )
  wheel.add(rimInner)

  // Center hub
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, tireTube * 1.75, 16), metalMat)
  hub.rotation.x = Math.PI / 2
  wheel.add(hub)

  // Spokes
  const spokeLen = Math.max(rimRadius - 0.045, 0.06)
  for (let i = 0; i < spokeCount; i += 1) {
    const angle = (i / spokeCount) * Math.PI * 2
    if (spokeStyle === 'y-spoke') {
      for (const offset of [-0.14, 0.14]) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.016, spokeLen, 0.024), rimMat)
        spoke.position.set(
          Math.cos(angle + offset) * (spokeLen * 0.52),
          Math.sin(angle + offset) * (spokeLen * 0.52),
          0,
        )
        spoke.rotation.z = angle + offset - Math.PI / 2
        wheel.add(spoke)
      }
    } else if (spokeStyle === 'wire') {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, spokeLen, 6), metalMat)
      spoke.position.set(Math.cos(angle) * (spokeLen * 0.52), Math.sin(angle) * (spokeLen * 0.52), 0)
      spoke.rotation.z = angle - Math.PI / 2
      wheel.add(spoke)
    } else {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.028, spokeLen, 0.032), rimMat)
      spoke.position.set(Math.cos(angle) * (spokeLen * 0.52), Math.sin(angle) * (spokeLen * 0.52), 0)
      spoke.rotation.z = angle - Math.PI / 2
      wheel.add(spoke)
    }
  }

  // Brake disc & caliper on right (+Z) side
  if (hasDisc) {
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(discRadius, discRadius, 0.01, 20),
      new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.3, metalness: 0.85 }),
    )
    disc.rotation.x = Math.PI / 2
    disc.position.set(0, 0, tireTube * 0.95)
    wheel.add(disc)

    const caliper = new THREE.Mesh(
      new THREE.BoxGeometry(0.065, 0.08, 0.036),
      new THREE.MeshStandardMaterial({ color: caliperColor, roughness: 0.4, metalness: 0.45 }),
    )
    caliper.position.set(-discRadius * 0.72, discRadius * 0.35, tireTube * 0.96)
    wheel.add(caliper)
  }

  return wheel
}

/**
 * Creates a rearview mirror assembly (stalk + housing + reflective glass face).
 */
export function createMirrorAssembly({
  side = 1, // -1 left, +1 right
  stemHeight = 0.16,
  spreadZ = 0.08,
  headShape = 'angular', // 'angular' | 'round'
  metalMat,
  housingMat,
}) {
  const mirror = new THREE.Group()

  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, stemHeight, 8), metalMat)
  stalk.position.set(0, stemHeight * 0.48, side * spreadZ * 0.45)
  stalk.rotation.x = side * 0.35
  mirror.add(stalk)

  const head = new THREE.Group()
  head.position.set(-0.01, stemHeight * 0.95, side * spreadZ)
  head.rotation.y = side * -0.25

  const glassMat = new THREE.MeshStandardMaterial({
    color: '#d8f0ff',
    roughness: 0.08,
    metalness: 0.92,
  })

  if (headShape === 'round') {
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.022, 16), housingMat)
    shell.rotation.z = Math.PI / 2
    head.add(shell)

    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.048, 16), glassMat)
    glass.rotation.y = -Math.PI / 2
    glass.position.set(-0.013, 0, 0)
    head.add(glass)
  } else {
    const shell = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.068, 0.115), housingMat)
    head.add(shell)

    const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.102, 0.056), glassMat)
    glass.rotation.y = -Math.PI / 2
    glass.position.set(-0.015, 0, 0)
    head.add(glass)
  }

  mirror.add(head)
  return mirror
}

/**
 * Creates a 3D license plate on a dark metal mounting bracket.
 */
export function createLicensePlate(plateMap, width = 0.24, height = 0.12) {
  const plateGroup = new THREE.Group()
  const bracket = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, height + 0.014, width + 0.014),
    new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.6, metalness: 0.4 }),
  )
  plateGroup.add(bracket)

  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ map: plateMap, roughness: 0.4, metalness: 0.1 }),
  )
  face.rotation.y = Math.PI / 2
  face.position.set(0.009, 0, 0)
  plateGroup.add(face)

  const backFace = face.clone()
  backFace.rotation.y = -Math.PI / 2
  backFace.position.set(-0.009, 0, 0)
  plateGroup.add(backFace)

  return plateGroup
}

/**
 * Creates shared motorcycle materials using the procedural vehicle textures.
 */
export function createSharedVehicleMaterials(textures) {
  return {
    tireMat: new THREE.MeshStandardMaterial({
      map: textures.tireTreadMap,
      roughness: 0.88,
      metalness: 0.04,
    }),
    seatMat: new THREE.MeshStandardMaterial({
      map: textures.seatLeatherMap,
      roughness: 0.82,
      metalness: 0.04,
    }),
    carbonMat: new THREE.MeshStandardMaterial({
      map: textures.carbonMap,
      roughness: 0.45,
      metalness: 0.25,
    }),
    darkMetalMat: new THREE.MeshStandardMaterial({
      color: '#252a32',
      roughness: 0.42,
      metalness: 0.68,
    }),
    chromeMat: new THREE.MeshStandardMaterial({
      color: '#d4dce6',
      roughness: 0.22,
      metalness: 0.88,
    }),
    alloyMat: new THREE.MeshStandardMaterial({
      color: '#374151',
      roughness: 0.35,
      metalness: 0.65,
    }),
    headlightMat: new THREE.MeshStandardMaterial({
      map: textures.headlightMap,
      emissive: new THREE.Color('#fff7d6'),
      emissiveIntensity: 0.85,
      roughness: 0.15,
    }),
    taillightMat: new THREE.MeshStandardMaterial({
      map: textures.taillightMap,
      emissive: new THREE.Color('#ef4444'),
      emissiveIntensity: 0.8,
      roughness: 0.2,
    }),
    blinkerMat: new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      emissive: new THREE.Color('#d97706'),
      emissiveIntensity: 0.35,
      roughness: 0.25,
    }),
    speedoMat: new THREE.MeshStandardMaterial({
      map: textures.speedoMap,
      emissiveMap: textures.speedoMap,
      emissive: new THREE.Color('#38bdf8'),
      emissiveIntensity: 0.5,
      roughness: 0.2,
    }),
  }
}
