import * as THREE from 'three'

/**
 * Manages camera frustum culling, distance-based LOD updates, and rendering
 * telemetry without ever removing off-screen assets from the scene graph.
 */
export class SceneOptimizer {
  constructor() {
    this.frustum = new THREE.Frustum()
    this.projScreenMatrix = new THREE.Matrix4()
    this.cullables = []
    this.lods = []
    this.instancedCounts = { meshes: 0, instances: 0 }
    this.lastStats = {
      totalGroups: 0,
      visibleGroups: 0,
      culledGroups: 0,
      lodHigh: 0,
      lodMedium: 0,
      lodLow: 0,
      instancedMeshes: 0,
      totalInstances: 0,
    }
  }

  /**
   * Registers a group or mesh for explicit camera frustum visibility culling.
   * Objects outside the frustum get visible=false (never deleted).
   */
  registerCullable(object, { padding = 0.6, alwaysVisible = false } = {}) {
    object.updateWorldMatrix(true, true)
    const box = new THREE.Box3().setFromObject(object)
    const sphere = new THREE.Sphere()
    box.getBoundingSphere(sphere)
    sphere.radius += padding

    this.cullables.push({
      object,
      sphere,
      alwaysVisible,
    })
  }

  /**
   * Registers a THREE.LOD node (also automatically registered for frustum culling).
   */
  registerLOD(lod, options = {}) {
    lod.autoUpdate = false
    this.lods.push(lod)
    this.registerCullable(lod, options)
  }

  /**
   * Records an InstancedMesh for telemetry tracking and enables per-mesh frustum culling.
   */
  registerInstancedMesh(instancedMesh, count) {
    instancedMesh.frustumCulled = true
    instancedMesh.computeBoundingSphere()
    this.instancedCounts.meshes += 1
    this.instancedCounts.instances += count
  }

  /**
   * Updates frustum culling and distance-based LOD selection for the current camera.
   */
  update(camera) {
    camera.updateMatrixWorld()
    this.projScreenMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    this.frustum.setFromProjectionMatrix(this.projScreenMatrix)

    let visibleGroups = 0
    let culledGroups = 0

    for (const entry of this.cullables) {
      if (entry.alwaysVisible) {
        entry.object.visible = true
        visibleGroups += 1
        continue
      }
      const isVisible = this.frustum.intersectsSphere(entry.sphere)
      entry.object.visible = isVisible
      if (isVisible) visibleGroups += 1
      else culledGroups += 1
    }

    let lodHigh = 0
    let lodMedium = 0
    let lodLow = 0

    for (const lod of this.lods) {
      if (!lod.visible) continue
      lod.update(camera)
      const level = lod.getCurrentLevel()
      if (level === 0) lodHigh += 1
      else if (level === 1) lodMedium += 1
      else lodLow += 1
    }

    this.lastStats = {
      totalGroups: this.cullables.length,
      visibleGroups,
      culledGroups,
      lodHigh,
      lodMedium,
      lodLow,
      instancedMeshes: this.instancedCounts.meshes,
      totalInstances: this.instancedCounts.instances,
    }

    return this.lastStats
  }
}
