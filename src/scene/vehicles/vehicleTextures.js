import * as THREE from 'three'

function makeCanvasTexture(registry, width, height, drawFn, options = {}) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  drawFn(ctx, width, height)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = options.isData ? THREE.NoColorSpace : THREE.SRGBColorSpace
  texture.anisotropy = 4
  if (options.repeat) {
    texture.wrapS = THREE.RepeatWrapping
    texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(options.repeat[0], options.repeat[1])
  }
  texture.needsUpdate = true
  registry.push(texture)
  return texture
}

/**
 * Generates shared procedural textures for 3D motorcycle models (tires, leather seat,
 * carbon heatshield, headlights, taillights, gauge cluster, and placeholder plates).
 */
export function createVehicleTextures() {
  const registry = []

  const tireTreadMap = makeCanvasTexture(
    registry,
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#1b1e23'
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = '#0e1013'
      ctx.lineWidth = 6
      for (let y = -32; y < h + 32; y += 26) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w * 0.5, y + 18)
        ctx.lineTo(w, y)
        ctx.stroke()
      }
      // Center rib groove
      ctx.fillStyle = '#101216'
      ctx.fillRect(w * 0.48, 0, w * 0.04, h)
    },
    { repeat: [6, 1] },
  )

  const seatLeatherMap = makeCanvasTexture(
    registry,
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#24272d'
      ctx.fillRect(0, 0, w, h)
      for (let y = 0; y < h; y += 6) {
        for (let x = 0; x < w; x += 6) {
          const v = 30 + ((x * 13 + y * 29) % 14)
          ctx.fillStyle = `rgb(${v}, ${v + 2}, ${v + 5})`
          ctx.fillRect(x, y, 4, 4)
        }
      }
      // Subtle stitching lines along the seat edge
      ctx.strokeStyle = '#525864'
      ctx.lineWidth = 2
      ctx.setLineDash([6, 6])
      ctx.strokeRect(10, 10, w - 20, h - 20)
    },
    { repeat: [2, 2] },
  )

  const carbonMap = makeCanvasTexture(
    registry,
    128,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = '#1c2026'
      ctx.fillRect(0, 0, w, h)
      for (let y = 0; y < h; y += 8) {
        for (let x = 0; x < w; x += 8) {
          ctx.fillStyle = (x + y) % 16 === 0 ? '#2c323b' : '#16191e'
          ctx.fillRect(x, y, 6, 4)
        }
      }
    },
    { repeat: [3, 2] },
  )

  const headlightMap = makeCanvasTexture(registry, 256, 128, (ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.52)
    grad.addColorStop(0, '#ffffff')
    grad.addColorStop(0.55, '#e8f4ff')
    grad.addColorStop(1, '#9ab7d3')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)

    ctx.strokeStyle = 'rgba(255,255,255,0.55)'
    ctx.lineWidth = 3
    for (let x = 16; x < w; x += 24) {
      ctx.beginPath()
      ctx.moveTo(x, 8)
      ctx.lineTo(x, h - 8)
      ctx.stroke()
    }
  })

  const taillightMap = makeCanvasTexture(registry, 256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#991b1b'
    ctx.fillRect(0, 0, w, h)
    const grad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.5)
    grad.addColorStop(0, '#ff4d4d')
    grad.addColorStop(0.6, '#dc2626')
    grad.addColorStop(1, '#7f1d1d')
    ctx.fillStyle = grad
    ctx.fillRect(8, 8, w - 16, h - 16)

    ctx.strokeStyle = 'rgba(255,180,180,0.35)'
    ctx.lineWidth = 2
    for (let x = 16; x < w; x += 18) {
      ctx.beginPath()
      ctx.moveTo(x, 8)
      ctx.lineTo(x, h - 8)
      ctx.stroke()
    }
  })

  const speedoMap = makeCanvasTexture(registry, 256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#38bdf8'
    ctx.lineWidth = 4
    ctx.strokeRect(8, 8, w - 16, h - 16)
    ctx.fillStyle = '#38bdf8'
    ctx.font = 'bold 42px monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('00 km/h', w / 2, h / 2)
  })

  // Generic placeholder license plate texture (strictly visual mesh texture, no STNK system)
  const plateMap = makeCanvasTexture(registry, 256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#14171c'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#e5e7eb'
    ctx.lineWidth = 8
    ctx.strokeRect(8, 8, w - 16, h - 16)
    ctx.fillStyle = '#f8fafc'
    ctx.font = 'bold 42px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('B 3042 SIM', w / 2, h * 0.44)
    ctx.font = 'bold 22px sans-serif'
    ctx.fillStyle = '#cbd5e1'
    ctx.fillText('08 · 28', w / 2, h * 0.77)
  })

  return {
    tireTreadMap,
    seatLeatherMap,
    carbonMap,
    headlightMap,
    taillightMap,
    speedoMap,
    plateMap,
    dispose() {
      for (const tex of registry) {
        tex.dispose()
      }
    },
  }
}
