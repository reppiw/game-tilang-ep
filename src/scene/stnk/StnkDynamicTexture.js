import * as THREE from 'three'

const CANVAS_W = 1412
const CANVAS_H = 461

function fitText(ctx, text, maxWidth, fontSize = 18, weight = 'bold') {
  let size = fontSize
  while (size > 10) {
    ctx.font = `${weight} ${size}px "Cabin Sketch"`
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

function extractTaxDueDate(statusPajak, fallbackDate) {
  const match = String(statusPajak ?? '').match(/\d{2}-\d{2}-\d{4}/)
  return match ? match[0] : (fallbackDate ?? '-')
}

function fmtRupiah(num) {
  return num.toLocaleString('id-ID')
}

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
    this.backBaseImage = null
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

  setBackBaseImage(image) {
    this.backBaseImage = image ?? null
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
    if (this.renderedKey === key && this.baseImage && this.backBaseImage) return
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

    drawField(ctx, d.masaBerlaku, 574, 199, 190, 19, '#0f172a')

    const isExpired = /MATI|TERLAMBAT/i.test(d.statusPajak)
    ctx.save()
    ctx.textAlign = 'center'
    ctx.font = 'bold 13px "Cabin Sketch"'
    ctx.fillStyle = isExpired ? '#b91c1c' : '#047857'
    ctx.fillText(isExpired ? 'PAJAK MATI' : 'DISAHKAN', 1066, 278)
    ctx.font = 'bold 11px "Cabin Sketch"'
    ctx.fillStyle = '#1e293b'
    ctx.fillText(stnk.samsatOffice.replace(/^SAMSAT\s+/i, ''), 1066, 297)
    ctx.font = '11px "Cabin Sketch"'
    ctx.fillText(`REG ${stnk.regDateLabel}`, 1066, 314)
    ctx.restore()
  }

  renderBack(stnk) {
    const ctx = this.backCtx
    const d = stnk.data
    const isTaxExpired = /MATI|TERLAMBAT/i.test(d.statusPajak)

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H)
    if (this.backBaseImage) {
      ctx.drawImage(this.backBaseImage, 0, 0, CANVAS_W, CANVAS_H)
    } else {
      ctx.fillStyle = '#f8f1dc'
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)
    }
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'left'

    drawField(ctx, d.nomorRegistrasi, 264, 86, 440, 21, '#0f172a')
    drawField(ctx, d.namaPemilik, 264, 121, 440, 18, '#111827')
    drawField(ctx, deriveAddress(stnk), 264, 155, 440, 15, '#1f2937')

    const specX = 258
    const specW = 186
    drawField(ctx, `${d.merek} ${d.tipe}`, specX, 191, specW, 14)
    drawField(ctx, d.jenis, specX, 222, specW, 13)
    drawField(ctx, d.tahunPembuatan, specX, 253, specW, 15)
    drawField(ctx, d.kapasitasMesin, specX, 284, specW, 15)
    drawField(ctx, deriveColor(stnk), specX, 315, specW, 14)
    drawField(ctx, d.nomorRangka, specX, 346, 198, 12)
    drawField(ctx, d.nomorMesin, specX, 377, 198, 13)

    drawField(ctx, d.masaBerlaku, 264, 418, 145, 18, '#0f172a')
    drawField(
      ctx,
      isTaxExpired ? 'PKB MATI' : 'PKB AKTIF',
      415,
      418,
      105,
      14,
      isTaxExpired ? '#b91c1c' : '#047857',
    )

    const midX = 616
    const midW = 114
    const taxDueDate = extractTaxDueDate(d.statusPajak, stnk.regDateLabel)
    drawField(ctx, taxDueDate, midX, 212, midW, 14, isTaxExpired ? '#b91c1c' : '#111827')
    drawField(ctx, isTaxExpired ? 'TERTUNGGAK' : 'RP 0', midX, 251, midW, 13, isTaxExpired ? '#b91c1c' : '#111827')
    drawField(ctx, isTaxExpired ? 'RP 32.000' : 'RP 0', midX, 289, midW, 13, isTaxExpired ? '#b91c1c' : '#111827')
    drawField(ctx, '0812-XXXX-XXXX', midX, 327, midW, 12, '#334155')
    drawField(ctx, '3275-XXXX-0001', midX, 365, midW, 12, '#334155')

    const cc = Number.parseInt(d.kapasitasMesin, 10) || stnk.engineCc || 125
    const pkbPokok = cc >= 150 ? 285000 : 195000
    const swdklljPokok = 35000
    const pkbDenda = isTaxExpired ? 71250 : 0
    const swdklljDenda = isTaxExpired ? 32000 : 0
    const totalPokok = pkbPokok + swdklljPokok
    const totalDenda = pkbDenda + swdklljDenda
    const grandTotal = totalPokok + totalDenda

    const feeRows = [
      ['0', '0', '0', 167],
      [fmtRupiah(pkbPokok), fmtRupiah(pkbDenda), fmtRupiah(pkbPokok + pkbDenda), 193],
      [fmtRupiah(swdklljPokok), fmtRupiah(swdklljDenda), fmtRupiah(swdklljPokok + swdklljDenda), 219],
      ['0', '0', '0', 245],
      ['0', '0', '0', 271],
      [fmtRupiah(totalPokok), fmtRupiah(totalDenda), fmtRupiah(grandTotal), 297],
    ]

    ctx.textAlign = 'right'
    feeRows.forEach(([pokok, sanksi, jumlah, ry], idx) => {
      const isTotal = idx === feeRows.length - 1
      ctx.font = `${isTotal ? 'bold ' : ''}13px "Cabin Sketch"`
      ctx.fillStyle = '#0f172a'
      ctx.fillText(pokok, 902, ry)
      ctx.fillStyle = sanksi !== '0' ? '#b91c1c' : '#0f172a'
      ctx.fillText(sanksi, 1072, ry)
      ctx.fillStyle = isTotal && isTaxExpired ? '#b91c1c' : '#0f172a'
      ctx.fillText(jumlah, 1246, ry)
    })
  }

  dispose() {
    this.frontTexture.dispose()
    this.backTexture.dispose()
  }
}
