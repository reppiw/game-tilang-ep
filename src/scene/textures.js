import * as THREE from 'three'
function createCanvasTexture(registry, width, height, drawFn, options = {}) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  drawFn(ctx, width, height)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = options.isData ? THREE.NoColorSpace : THREE.SRGBColorSpace
  texture.anisotropy = options.anisotropy ?? 4

  if (options.repeat) {
    texture.wrapS = THREE.RepeatWrapping
    texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(options.repeat[0], options.repeat[1])
  } else {
    texture.wrapS = THREE.ClampToEdgeWrapping
    texture.wrapT = THREE.ClampToEdgeWrapping
  }

  texture.needsUpdate = true
  registry.push(texture)
  return texture
}
function seededRandom(seed) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

export function createEnvironmentTextures() {
  const registry = []

  const asphaltMap = createCanvasTexture(
    registry,
    512,
    512,
    (ctx, w, h) => {
      const rand = seededRandom(101)
      ctx.fillStyle = '#34383e'
      ctx.fillRect(0, 0, w, h)

      for (let i = 0; i < 16000; i += 1) {
        const x = rand() * w
        const y = rand() * h
        const v = Math.floor(42 + rand() * 32)
        ctx.fillStyle = `rgb(${v}, ${v + 2}, ${v + 5})`
        ctx.fillRect(x, y, rand() > 0.85 ? 2 : 1, rand() > 0.85 ? 2 : 1)
      }

      ctx.fillStyle = 'rgba(20, 22, 26, 0.12)'
      ctx.fillRect(0, 90, w, 55)
      ctx.fillRect(0, 355, w, 55)
    },
    { repeat: [12, 2] },
  )

  const asphaltBump = createCanvasTexture(
    registry,
    256,
    256,
    (ctx, w, h) => {
      const rand = seededRandom(202)
      ctx.fillStyle = '#808080'
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 7000; i += 1) {
        const v = Math.floor(85 + rand() * 90)
        ctx.fillStyle = `rgb(${v},${v},${v})`
        ctx.fillRect(rand() * w, rand() * h, 2, 2)
      }
    },
    { repeat: [12, 2], isData: true },
  )

  const sidewalkMap = createCanvasTexture(
    registry,
    512,
    512,
    (ctx, w, h) => {
      const rand = seededRandom(303)
      ctx.fillStyle = '#b9b5ab'
      ctx.fillRect(0, 0, w, h)

      const step = 64
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const shade = Math.floor(175 + rand() * 18)
          ctx.fillStyle = `rgb(${shade}, ${shade - 3}, ${shade - 8})`
          ctx.fillRect(x + 2, y + 2, step - 4, step - 4)
        }
      }

      for (let i = 0; i < 4000; i += 1) {
        const v = Math.floor(150 + rand() * 45)
        ctx.fillStyle = `rgba(${v},${v},${v},0.25)`
        ctx.fillRect(rand() * w, rand() * h, 2, 2)
      }
    },
    { repeat: [16, 4] },
  )

  const inspectionBayMap = createCanvasTexture(registry, 1024, 512, (ctx, w, h) => {
    const rand = seededRandom(404)
    ctx.fillStyle = '#5f666d'
    ctx.fillRect(0, 0, w, h)

    ctx.strokeStyle = 'rgba(42, 46, 52, 0.45)'
    ctx.lineWidth = 3
    for (let x = 0; x <= w; x += 128) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
    }
    for (let y = 0; y <= h; y += 128) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }

    for (let i = 0; i < 6500; i += 1) {
      const v = Math.floor(80 + rand() * 45)
      ctx.fillStyle = `rgba(${v}, ${v + 2}, ${v + 4}, 0.25)`
      ctx.fillRect(rand() * w, rand() * h, 2, 2)
    }
    ctx.strokeStyle = '#f2b705'
    ctx.lineWidth = 14
    ctx.strokeRect(18, 18, w - 36, h - 36)

    ctx.save()
    ctx.strokeStyle = '#f5f5f5'
    ctx.lineWidth = 6
    ctx.setLineDash([24, 16])
    ctx.strokeRect(170, 120, 680, 270)
    ctx.restore()

    ctx.fillStyle = '#f5f5f5'
    ctx.fillRect(830, 80, 22, h - 160)

    ctx.fillStyle = 'rgba(242, 183, 5, 0.9)'
    ctx.beginPath()
    ctx.moveTo(75, h / 2 - 42)
    ctx.lineTo(135, h / 2)
    ctx.lineTo(75, h / 2 + 42)
    ctx.lineTo(75, h / 2 + 18)
    ctx.lineTo(105, h / 2)
    ctx.lineTo(75, h / 2 - 18)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)'
    ctx.font = 'bold 42px "Cabin Sketch"'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('ZONA PERIKSA MOTOR', w / 2 - 10, 74)

    ctx.fillStyle = '#f2b705'
    ctx.font = 'bold 54px "Cabin Sketch"'
    ctx.fillText('BERHENTI DI SINI', w / 2 - 10, h / 2)

    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)'
    ctx.fillRect(280, h / 2 + 72, 440, 8)
    ctx.fillRect(280, h / 2 - 80, 440, 8)
  })

  const grassMap = createCanvasTexture(
    registry,
    512,
    512,
    (ctx, w, h) => {
      const rand = seededRandom(505)
      ctx.fillStyle = '#4e773e'
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 9000; i += 1) {
        const g = Math.floor(96 + rand() * 48)
        const r = Math.floor(62 + rand() * 30)
        const b = Math.floor(45 + rand() * 24)
        ctx.fillStyle = `rgb(${r},${g},${b})`
        ctx.fillRect(rand() * w, rand() * h, 3, 4)
      }
    },
    { repeat: [18, 14] },
  )

  const wallPlasterMap = createCanvasTexture(
    registry,
    256,
    256,
    (ctx, w, h) => {
      const rand = seededRandom(606)
      ctx.fillStyle = '#ece6d8'
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 3500; i += 1) {
        const v = Math.floor(220 + rand() * 26)
        ctx.fillStyle = `rgba(${v},${v - 4},${v - 10},0.35)`
        ctx.fillRect(rand() * w, rand() * h, 2, 2)
      }
    },
    { repeat: [2, 2] },
  )

  const brickMap = createCanvasTexture(
    registry,
    256,
    256,
    (ctx, w, h) => {
      const rand = seededRandom(707)
      ctx.fillStyle = '#9c9489'
      ctx.fillRect(0, 0, w, h)
      const rows = 8
      const cols = 4
      const bw = w / cols
      const bh = h / rows
      for (let r = 0; r < rows; r += 1) {
        const offset = r % 2 === 0 ? 0 : bw / 2
        for (let c = -1; c <= cols; c += 1) {
          const red = Math.floor(145 + rand() * 32)
          const green = Math.floor(78 + rand() * 20)
          const blue = Math.floor(62 + rand() * 18)
          ctx.fillStyle = `rgb(${red},${green},${blue})`
          ctx.fillRect(c * bw + offset + 2, r * bh + 2, bw - 4, bh - 4)
        }
      }
    },
    { repeat: [6, 2] },
  )

  const woodMap = createCanvasTexture(registry, 512, 256, (ctx, w, h) => {
    const rand = seededRandom(808)
    ctx.fillStyle = '#8b5a34'
    ctx.fillRect(0, 0, w, h)
    for (let y = 0; y < h; y += 3) {
      const delta = Math.floor((rand() - 0.5) * 26)
      ctx.fillStyle = `rgb(${139 + delta}, ${90 + Math.floor(delta * 0.7)}, ${52 + Math.floor(delta * 0.5)})`
      ctx.fillRect(0, y, w, 3)
    }
    ctx.fillStyle = 'rgba(48, 28, 12, 0.14)'
    for (let i = 0; i < 45; i += 1) {
      ctx.fillRect(rand() * w, rand() * h, 40 + rand() * 120, 1.5)
    }
  })

  const roofMap = createCanvasTexture(
    registry,
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#2d465e'
      ctx.fillRect(0, 0, w, h)
      for (let x = 0; x < w; x += 16) {
        ctx.fillStyle = 'rgba(255,255,255,0.12)'
        ctx.fillRect(x, 0, 5, h)
        ctx.fillStyle = 'rgba(0,0,0,0.22)'
        ctx.fillRect(x + 8, 0, 6, h)
      }
    },
    { repeat: [4, 2] },
  )

  const hazardStripeMap = createCanvasTexture(
    registry,
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#f2b705'
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#1f2328'
      for (let i = -h; i < w + h; i += 48) {
        ctx.beginPath()
        ctx.moveTo(i, 0)
        ctx.lineTo(i + 24, 0)
        ctx.lineTo(i + 24 - h, h)
        ctx.lineTo(i - h, h)
        ctx.closePath()
        ctx.fill()
      }
    },
    { repeat: [2, 1] },
  )

  const barrierStripeMap = createCanvasTexture(registry, 256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#f4f4f4'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#d32f2f'
    for (let x = 0; x < w; x += 64) {
      ctx.fillRect(x, 0, 32, h)
    }
  })

  const boothSignMap = createCanvasTexture(registry, 1024, 192, (ctx, w, h) => {
    ctx.fillStyle = '#18365c'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#f2b705'
    ctx.lineWidth = 10
    ctx.strokeRect(8, 8, w - 16, h - 16)

    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 64px "Cabin Sketch"'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('POS PEMERIKSAAN', w / 2, 78)

    ctx.fillStyle = '#f2b705'
    ctx.font = 'bold 30px "Cabin Sketch"'
    ctx.fillText('PENERTIBAN & KESELAMATAN BERKENDARA', w / 2, 138)
  })

  const canopySignMap = createCanvasTexture(registry, 1024, 160, (ctx, w, h) => {
    ctx.fillStyle = '#1f2a38'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#f2b705'
    ctx.fillRect(0, 0, w, 14)
    ctx.fillRect(0, h - 14, w, 14)

    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 56px "Cabin Sketch"'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('JALUR PEMERIKSAAN RODA DUA', w / 2, h / 2)
  })

  const monitorScreenMap = createCanvasTexture(registry, 640, 400, (ctx, w, h) => {
    ctx.fillStyle = '#111927'
    ctx.fillRect(0, 0, w, h)

    ctx.fillStyle = '#1b283b'
    ctx.fillRect(0, 0, w, 40)
    ctx.fillStyle = '#334155'
    ctx.fillRect(0, 40, w, 1)

    ctx.textBaseline = 'middle'
    ctx.textAlign = 'left'
    ctx.fillStyle = '#e2e8f0'
    ctx.font = 'bold 16px "Cabin Sketch"'
    ctx.fillText('SISTEM ADMINISTRASI POS PEMERIKSAAN', 18, 21)

    ctx.textAlign = 'right'
    ctx.fillStyle = '#94a3b8'
    ctx.font = 'bold 13px "Cabin Sketch"'
    ctx.fillText('POS-01  |  ', w - 74, 21)
    ctx.fillStyle = '#4ade80'
    ctx.fillText('AKTIF', w - 18, 21)

    const drawKvSection = (x, title, rows) => {
      ctx.textAlign = 'left'
      ctx.fillStyle = '#94a3b8'
      ctx.font = 'bold 13px "Cabin Sketch"'
      ctx.fillText(title, x, 66)
      ctx.fillStyle = '#2c3a4f'
      ctx.fillRect(x, 78, 272, 1)

      rows.forEach(([label, val, valColor], idx) => {
        const ry = 104 + idx * 28
        ctx.fillStyle = '#94a3b8'
        ctx.font = '14px "Cabin Sketch"'
        ctx.fillText(label, x, ry)
        ctx.fillStyle = valColor
        ctx.font = 'bold 14px "Cabin Sketch"'
        ctx.fillText(val, x + 132, ry)
      })
    }

    drawKvSection(22, 'PERANGKAT POS', [
      ['SISTEM POS  :', 'AKTIF', '#4ade80'],
      ['LAMPU BAY   :', 'ON', '#e2e8f0'],
      ['KAMERA POS  :', 'READY', '#e2e8f0'],
    ])

    ctx.fillStyle = '#253247'
    ctx.fillRect(319, 58, 1, 120)

    drawKvSection(342, 'AREA PEMERIKSAAN', [
      ['JALUR       :', 'TERBUKA', '#e2e8f0'],
      ['STATUS      :', 'SIAGA', '#eab308'],
      ['TANGGAL     :', '15-06-2026', '#cbd5e1'],
    ])

    const tblX = 22
    const tblY = 198
    const tblW = w - 44
    ctx.fillStyle = '#162032'
    ctx.fillRect(tblX, tblY, tblW, 152)
    ctx.strokeStyle = '#2c3a4f'
    ctx.lineWidth = 1
    ctx.strokeRect(tblX + 0.5, tblY + 0.5, tblW - 1, 151)

    ctx.fillStyle = '#1e2c42'
    ctx.fillRect(tblX + 1, tblY + 1, tblW - 2, 30)
    ctx.fillStyle = '#cbd5e1'
    ctx.font = 'bold 12px "Cabin Sketch"'
    ctx.textAlign = 'left'
    ctx.fillText('KODE', tblX + 14, tblY + 16)
    ctx.fillText('PROSEDUR PEMERIKSAAN', tblX + 74, tblY + 16)
    ctx.textAlign = 'right'
    ctx.fillText('STATUS', tblX + tblW - 16, tblY + 16)

    const steps = [
      ['01', 'VERIFIKASI DOKUMEN STNK', 'SIAP', '#4ade80'],
      ['02', 'PENCOCOKAN DATA & FISIK', 'SIAP', '#4ade80'],
      ['03', 'PENETAPAN TINDAKAN PETUGAS', 'MENUNGGU', '#eab308'],
    ]
    steps.forEach(([code, desc, status, statusColor], idx) => {
      const rowY = tblY + 32 + idx * 40
      if (idx % 2 === 1) {
        ctx.fillStyle = '#141d2d'
        ctx.fillRect(tblX + 1, rowY, tblW - 2, 40)
      }
      ctx.fillStyle = '#243145'
      ctx.fillRect(tblX + 1, rowY, tblW - 2, 1)

      const cy = rowY + 21
      ctx.textAlign = 'left'
      ctx.fillStyle = '#64748b'
      ctx.font = 'bold 13px "Cabin Sketch"'
      ctx.fillText(code, tblX + 14, cy)
      ctx.fillStyle = '#e2e8f0'
      ctx.font = '14px "Cabin Sketch"'
      ctx.fillText(desc, tblX + 74, cy)
      ctx.textAlign = 'right'
      ctx.fillStyle = statusColor
      ctx.font = 'bold 13px "Cabin Sketch"'
      ctx.fillText(status, tblX + tblW - 16, cy)
    })

    ctx.fillStyle = '#0d1420'
    ctx.fillRect(0, h - 28, w, 28)
    ctx.fillStyle = '#253247'
    ctx.fillRect(0, h - 28, w, 1)
    ctx.textAlign = 'left'
    ctx.fillStyle = '#64748b'
    ctx.font = '12px "Cabin Sketch"'
    ctx.fillText('TERMINAL ADMINISTRASI  |  INPUT STANDBY', 18, h - 14)
    ctx.textAlign = 'right'
    ctx.fillStyle = '#94a3b8'
    ctx.fillText('MODE: STANDBY', w - 18, h - 14)
  })

  const signWarningMap = createCanvasTexture(registry, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f5b800'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#1a1a1a'
    ctx.lineWidth = 14
    ctx.strokeRect(14, 14, w - 28, h - 28)

    ctx.save()
    ctx.translate(w / 2, h / 2)
    ctx.rotate(-Math.PI / 4)
    ctx.fillStyle = '#1a1a1a'
    ctx.font = 'bold 34px "Cabin Sketch"'
    ctx.textAlign = 'center'
    ctx.fillText('PERIKSA', 0, -14)
    ctx.font = 'bold 28px "Cabin Sketch"'
    ctx.fillText('PELAN', 0, 26)
    ctx.restore()
  })

  const signSpeedMap = createCanvasTexture(registry, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#d32f2f'
    ctx.lineWidth = 26
    ctx.beginPath()
    ctx.arc(w / 2, h / 2, 108, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#141414'
    ctx.font = 'bold 104px "Cabin Sketch"'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('20', w / 2, h / 2 + 4)
  })

  const signInfoMap = createCanvasTexture(registry, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1565c0'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 10
    ctx.strokeRect(12, 12, w - 24, h - 24)
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 40px "Cabin Sketch"'
    ctx.textAlign = 'center'
    ctx.fillText('POS', w / 2, 76)
    ctx.font = 'bold 34px "Cabin Sketch"'
    ctx.fillText('PERIKSA', w / 2, 126)
    ctx.fillText('MOTOR', w / 2, 174)
  })

  const signStopMap = createCanvasTexture(registry, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c62828'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 12
    ctx.strokeRect(14, 14, w - 28, h - 28)
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 68px "Cabin Sketch"'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('STOP', w / 2, h / 2)
  })

  const rukoSignMap = createCanvasTexture(registry, 512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#24523a'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#e5c158'
    ctx.lineWidth = 6
    ctx.strokeRect(8, 8, w - 16, h - 16)
    ctx.fillStyle = '#f8f5eb'
    ctx.font = 'bold 42px "Cabin Sketch"'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('TOKO MAJU JAYA', w / 2, h / 2)
  })

  const officeSignMap = createCanvasTexture(registry, 512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#334155'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#f8fafc'
    ctx.font = 'bold 36px "Cabin Sketch"'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('BALAI PELAYANAN', w / 2, h / 2)
  })

  return {
    asphaltMap,
    asphaltBump,
    sidewalkMap,
    inspectionBayMap,
    grassMap,
    wallPlasterMap,
    brickMap,
    woodMap,
    roofMap,
    hazardStripeMap,
    barrierStripeMap,
    boothSignMap,
    canopySignMap,
    monitorScreenMap,
    signWarningMap,
    signSpeedMap,
    signInfoMap,
    signStopMap,
    rukoSignMap,
    officeSignMap,
    dispose() {
      for (const tex of registry) {
        tex.dispose()
      }
    },
  }
}
