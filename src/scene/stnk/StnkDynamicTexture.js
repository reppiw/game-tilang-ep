import * as THREE from 'three'

const CANVAS_W = 1412
const CANVAS_H = 461

function fitText(ctx, text, maxWidth, fontSize = 18, weight = 'bold') {
  let size = fontSize
  while (size > 11) {
    ctx.font = `${weight} ${size}px monospace`
    if (ctx.measureText(text).width <= maxWidth) break
    size -= 1
  }
  return size
}

function drawField(ctx, text, x, y, maxWidth, fontSize = 17, color = '#111827') {
  const value = String(text ?? '-')
  fitText(ctx, value, maxWidth, fontSize)
  ctx.fillStyle = color
  ctx.fillText(value, x, y)
}

function deriveAddress(stnk) {
  const office = stnk?.samsatOffice ?? 'SAMSAT PUSAT'
  const area = office.replace(/^SAMSAT\s+/i, '').trim()
  return `JL. MERDEKA NO. 14, ${area}`
}

function deriveColor(stnk) {
  const raw = stnk?.physical?.warna ?? 'HITAM'
  return raw.split('(')[0].split('+')[0].trim().toUpperCase()
}

/**
 * Mengelola satu pasang CanvasTexture dinamis (depan + belakang) untuk satu objek STNK 3D,
 * melapiskan data kasus aktif di atas desain dasar aset Blender tanpa mengubah aset asli.
 */
export class StnkDynamicTextureSet {
  constructor() {
    this.frontCanvas = document.createElement('canvas')
    this.frontCanvas.width = CANVAS_W
    this.frontCanvas.height = CANVAS_H
    this.frontCtx = this.frontCanvas.getContext('2d')

    this.backCanvas = document.createElement('canvas')
    this.backCanvas.width = CANVAS_W
    this.backCanvas.height = CANVAS_H
    this.backCtx = this.backCanvas.getContext('2d')

    this.frontTexture = new THREE.CanvasTexture(this.frontCanvas)
    this.frontTexture.colorSpace = THREE.SRGBColorSpace
    this.frontTexture.flipY = false
    this.frontTexture.anisotropy = 4

    this.backTexture = new THREE.CanvasTexture(this.backCanvas)
    this.backTexture.colorSpace = THREE.SRGBColorSpace
    this.backTexture.flipY = false
    this.backTexture.anisotropy = 4

    this.baseImage = null
    this.renderedKey = null
    this.lastStnk = null
  }

  setBaseImage(image) {
    this.baseImage = image ?? null
    if (this.lastStnk) {
      this.renderedKey = null
      this.updateForStnk(this.lastStnk)
    }
  }

  updateForStnk(stnk) {
    if (!stnk?.data) return
    this.lastStnk = stnk
    const d = stnk.data
    const key = `${stnk.id}|${d.nomorRegistrasi}|${d.kapasitasMesin}|${d.tahunPembuatan}|${d.statusPajak}|${d.masaBerlaku}`
    if (this.renderedKey === key && this.baseImage) return
    this.renderedKey = key

    this.renderFront(stnk)
    this.renderBack(stnk)
    this.frontTexture.needsUpdate = true
    this.backTexture.needsUpdate = true
  }

  renderFront(stnk) {
    const ctx = this.frontCtx
    const d = stnk.data

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H)
    if (this.baseImage) {
      ctx.drawImage(this.baseImage, 0, 0, CANVAS_W, CANVAS_H)
    } else {
      ctx.fillStyle = '#e7f4ed'
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)
    }

    ctx.textBaseline = 'middle'
    ctx.textAlign = 'left'

    // Kolom data utama di sebelah kanan titik dua ':' pada desain STNK Blender
    const valueX = 304
    const maxW = 250
    drawField(ctx, d.nomorRegistrasi, valueX, 123, maxW, 19, '#0f172a')
    drawField(ctx, d.namaPemilik, valueX, 155, maxW, 17)
    drawField(ctx, deriveAddress(stnk), valueX, 187, maxW, 14)

    drawField(ctx, d.merek, valueX, 229, maxW, 16)
    drawField(ctx, d.tipe, valueX, 257, maxW, 15)
    drawField(ctx, d.jenis, valueX, 284, maxW, 14)
    drawField(ctx, `SPD MOTOR ${(stnk.vehicleCategory ?? 'MOTOR').toUpperCase()}`, valueX, 312, maxW, 14)
    drawField(ctx, d.tahunPembuatan, valueX, 339, maxW, 16)
    drawField(ctx, d.kapasitasMesin, valueX, 367, maxW, 16)
    drawField(ctx, deriveColor(stnk), valueX, 394, maxW, 15)
    drawField(ctx, d.nomorRangka, valueX, 422, 265, 13)
    drawField(ctx, d.nomorMesin, valueX, 448, 265, 14)

    // Berlaku Sampai / Expiry Date di kolom tengah
    drawField(ctx, d.masaBerlaku, 574, 199, 190, 19, '#0f172a')

    // Kotak Pengesahan 1 (status pajak & tanggal daftar)
    const isExpired = /MATI|TERLAMBAT/i.test(d.statusPajak)
    ctx.save()
    ctx.textAlign = 'center'
    ctx.font = 'bold 13px monospace'
    ctx.fillStyle = isExpired ? '#b91c1c' : '#047857'
    ctx.fillText(isExpired ? 'PAJAK MATI' : 'DISAHKAN', 1066, 278)
    ctx.font = 'bold 11px monospace'
    ctx.fillStyle = '#1e293b'
    ctx.fillText(stnk.samsatOffice.replace(/^SAMSAT\s+/i, ''), 1066, 297)
    ctx.font = '11px monospace'
    ctx.fillText(`REG ${stnk.regDateLabel}`, 1066, 314)
    ctx.restore()
  }

  renderBack(stnk) {
    const ctx = this.backCtx
    const d = stnk.data
    const isTaxExpired = /MATI|TERLAMBAT/i.test(d.statusPajak)

    // Latar belakang sisi belakang bernuansa keamanan dokumen STNK
    const grad = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H)
    grad.addColorStop(0, '#dff1eb')
    grad.addColorStop(0.5, '#eff7ee')
    grad.addColorStop(1, '#d7ecf4')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)

    // Garis pola pengaman halus
    ctx.strokeStyle = 'rgba(15, 118, 110, 0.08)'
    ctx.lineWidth = 2
    for (let x = -CANVAS_H; x < CANVAS_W + CANVAS_H; x += 28) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x + CANVAS_H, CANVAS_H)
      ctx.stroke()
    }

    // Bingkai luar dokumen
    ctx.strokeStyle = '#0f766e'
    ctx.lineWidth = 5
    ctx.strokeRect(18, 18, CANVAS_W - 36, CANVAS_H - 36)

    // Header sisi belakang
    ctx.fillStyle = '#134e4a'
    ctx.fillRect(36, 34, CANVAS_W - 72, 48)
    ctx.fillStyle = '#f8fafc'
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'left'
    ctx.font = 'bold 22px sans-serif'
    ctx.fillText('SURAT TANDA NOMOR KENDARAAN BERMOTOR — HALAMAN BELAKANG', 54, 58)
    ctx.textAlign = 'right'
    ctx.font = 'bold 16px monospace'
    ctx.fillText(stnk.samsatOffice, CANVAS_W - 54, 58)

    // Kolom kiri: Identitas & Pengesahan Pajak PKB
    ctx.textAlign = 'left'
    const rows = [
      ['NOMOR REGISTRASI', d.nomorRegistrasi, '#0f172a'],
      ['NAMA PEMILIK', d.namaPemilik, '#0f172a'],
      ['MEREK / TIPE', `${d.merek} ${d.tipe}`, '#0f172a'],
      ['TANGGAL PENDAFTARAN', stnk.regDateLabel, '#0f172a'],
      ['MASA BERLAKU STNK', d.masaBerlaku, '#0f172a'],
      ['STATUS PAJAK (PKB)', d.statusPajak, isTaxExpired ? '#b91c1c' : '#047857'],
    ]

    let y = 122
    for (const [label, val, color] of rows) {
      ctx.fillStyle = '#475569'
      ctx.font = 'bold 14px sans-serif'
      ctx.fillText(label, 54, y)
      ctx.fillStyle = '#64748b'
      ctx.fillText(':', 288, y)
      fitText(ctx, val, 530, 19)
      ctx.fillStyle = color
      ctx.fillText(val, 306, y)
      y += 46
    }

    // Kotak kanan: Stempel SAMSAT & Catatan Kewajiban
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)'
    ctx.fillRect(880, 108, 466, 298)
    ctx.strokeStyle = '#64748b'
    ctx.lineWidth = 2
    ctx.strokeRect(880, 108, 466, 298)

    ctx.fillStyle = '#0f172a'
    ctx.font = 'bold 17px sans-serif'
    ctx.fillText('CATATAN PENGESAHAN & KEWAJIBAN', 902, 138)

    ctx.fillStyle = '#334155'
    ctx.font = '15px sans-serif'
    const notes = [
      '1. STNK wajib dibawa saat mengoperasikan kendaraan.',
      '2. Pengesahan pajak kendaraan dilakukan setiap 1 tahun.',
      '3. Perpanjangan STNK dan TNKB wajib tiap 5 tahun.',
      '4. Perubahan warna, mesin, atau identitas wajib lapor.',
    ]
    notes.forEach((line, idx) => {
      ctx.fillText(line, 902, 176 + idx * 30)
    })

    // Stempel tinta SAMSAT
    ctx.save()
    ctx.translate(1255, 336)
    ctx.rotate(-0.18)
    ctx.strokeStyle = isTaxExpired ? 'rgba(185, 28, 28, 0.78)' : 'rgba(3, 105, 161, 0.78)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(0, 0, 48, 0, Math.PI * 2)
    ctx.stroke()
    ctx.textAlign = 'center'
    ctx.fillStyle = isTaxExpired ? '#b91c1c' : '#0369a1'
    ctx.font = 'bold 13px monospace'
    ctx.fillText(isTaxExpired ? 'TUNGGAK' : 'SAH', 0, -14)
    ctx.fillText('SAMSAT', 0, 4)
    ctx.fillText('SIMULASI', 0, 22)
    ctx.restore()

    // Barcode visual di bagian bawah kotak kanan
    ctx.fillStyle = '#1e293b'
    const bars = [4, 2, 3, 5, 2, 3, 4, 2, 2, 4, 3, 2, 5, 3, 2, 3, 4, 2, 3, 2, 4, 3, 2]
    let bx = 902
    for (let i = 0; i < bars.length; i += 1) {
      const w = bars[i] * 2
      if (i % 2 === 0) ctx.fillRect(bx, 326, w, 46)
      bx += w + 4
    }
    ctx.font = 'bold 12px monospace'
    ctx.fillText(d.nomorRangka, 902, 386)
  }

  dispose() {
    this.frontTexture.dispose()
    this.backTexture.dispose()
  }
}
