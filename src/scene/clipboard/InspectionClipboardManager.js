import * as THREE from 'three'
import { STNK_FIELDS } from '../../game/stnkData'

const CANVAS_WIDTH = 800
const CANVAS_HEIGHT = 1100
const ROW_TOP = 190
const ROW_HEIGHT = 73
const CHECKBOX_LEFT = 658
const FLAGBOX_LEFT = 716
const BOX_SIZE = 42
const ANIMATION_DURATION = 0.55
const FIELD_QUESTIONS = {
  nomorRegistrasi: 'Apakah nomor registrasi sama dengan pelat di motor?',
  namaPemilik: 'Apakah nama pemilik cocok dengan keterangan pengendara?',
  merek: 'Apakah merek sesuai dengan motor yang diperiksa?',
  tipe: 'Apakah tipe sesuai dengan motor dan Buku Pabrik?',
  jenis: 'Apakah jenis kendaraan sesuai dengan bentuk motor?',
  tahunPembuatan: 'Apakah tahun pembuatan wajar untuk tipe ini?',
  nomorRangka: 'Apakah nomor rangka wajar dan tidak janggal?',
  nomorMesin: 'Apakah nomor mesin wajar dan tidak janggal?',
  kapasitasMesin: 'Apakah kapasitas mesin sama dengan hasil ukur dan Buku Pabrik?',
  masaBerlaku: 'Apakah masa berlaku STNK belum lewat?',
  statusPajak: 'Apakah pajak kendaraan masih aktif?',
}

const MARK_OPTIONS = [
  { type: 'checked', x: CHECKBOX_LEFT, color: '#278047', glyph: '✓' },
  { type: 'flagged', x: FLAGBOX_LEFT, color: '#b33c32', glyph: '×' },
]

function easeInOut(value) {
  return value * value * (3 - 2 * value)
}

export class InspectionClipboardManager {
  constructor(scene, camera) {
    this.scene = scene
    this.camera = camera
    this.mode = 'desk'
    this.elapsed = 0
    this.marks = {}

    this.canvas = document.createElement('canvas')
    this.canvas.width = CANVAS_WIDTH
    this.canvas.height = CANVAS_HEIGHT
    this.ctx = this.canvas.getContext('2d')
    if (!this.ctx) throw new Error('Gagal membuat tekstur papan pemeriksaan.')

    this.texture = new THREE.CanvasTexture(this.canvas)
    this.texture.colorSpace = THREE.SRGBColorSpace
    this.texture.anisotropy = 4

    this.root = new THREE.Group()
    this.root.name = 'InspectionClipboard'

    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.74, 0.96, 0.05),
      new THREE.MeshStandardMaterial({ color: '#795b3b', roughness: 0.82 }),
    )
    board.castShadow = true
    board.receiveShadow = true
    this.root.add(board)

    this.paperMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.66, 0.88),
      new THREE.MeshBasicMaterial({
        map: this.texture,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
    )
    this.paperMesh.position.z = 0.027
    this.paperMesh.name = 'InspectionClipboardPaper'
    this.root.add(this.paperMesh)

    const clip = new THREE.Mesh(
      new THREE.BoxGeometry(0.23, 0.08, 0.025),
      new THREE.MeshStandardMaterial({ color: '#aeb7bd', roughness: 0.38, metalness: 0.72 }),
    )
    clip.position.set(0, 0.43, 0.045)
    clip.castShadow = true
    this.root.add(clip)
    this.overlayMeshes = [board, this.paperMesh, clip]

    this.deskPosition = new THREE.Vector3(0.95, 1.08, -5.92)
    this.deskQuaternion = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0.035))
    this.deskScale = new THREE.Vector3(0.55, 0.55, 0.55)
    this.root.position.copy(this.deskPosition)
    this.root.quaternion.copy(this.deskQuaternion)
    this.root.scale.copy(this.deskScale)
    this.scene.add(this.root)

    this.startPosition = new THREE.Vector3()
    this.startQuaternion = new THREE.Quaternion()
    this.startScale = new THREE.Vector3()
    this.inspectionScale = new THREE.Vector3(0.74, 0.74, 0.74)
    this.screenPosition = new THREE.Vector3()
    this.draw()
  }

  setContent(marks = {}) {
    this.marks = marks
    this.draw()
  }

  draw() {
    const { ctx } = this
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
    ctx.fillStyle = '#f3e9cf'
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
    ctx.strokeStyle = '#b8a77f'
    ctx.lineWidth = 4
    ctx.strokeRect(12, 12, CANVAS_WIDTH - 24, CANVAS_HEIGHT - 24)

    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#17324a'
    ctx.font = 'bold 42px "Cabin Sketch"'
    ctx.fillText('CATATAN PEMERIKSAAN', CANVAS_WIDTH / 2, 77)
    ctx.fillStyle = '#30485f'
    ctx.font = '28px "Cabin Sketch"'
    ctx.fillText('Bandingkan STNK dan motor, lalu jawab tiap pertanyaan', CANVAS_WIDTH / 2, 128)

    STNK_FIELDS.forEach((field, index) => {
      const top = ROW_TOP + index * ROW_HEIGHT
      const centerY = top + ROW_HEIGHT / 2
      ctx.setLineDash([8, 7])
      ctx.strokeStyle = '#c9b991'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(28, top + ROW_HEIGHT)
      ctx.lineTo(CANVAS_WIDTH - 28, top + ROW_HEIGHT)
      ctx.stroke()
      ctx.setLineDash([])

      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#17324a'
      ctx.font = 'bold 30px "Cabin Sketch"'
      ctx.fillText(field.label, 34, centerY - 12, CHECKBOX_LEFT - 58)
      ctx.fillStyle = '#30485f'
      ctx.font = '22px "Cabin Sketch"'
      ctx.fillText(FIELD_QUESTIONS[field.key] ?? `Apakah ${field.label} sesuai?`, 34, centerY + 18, CHECKBOX_LEFT - 58)

      const mark = this.marks[field.key]
      MARK_OPTIONS.forEach(({ type, x, color, glyph }) => {
        ctx.fillStyle = '#fffdf5'
        ctx.fillRect(x, centerY - BOX_SIZE / 2, BOX_SIZE, BOX_SIZE)
        ctx.lineWidth = 4
        ctx.strokeStyle = mark === type ? color : '#95866b'
        ctx.strokeRect(x, centerY - BOX_SIZE / 2, BOX_SIZE, BOX_SIZE)
        if (mark === type) {
          ctx.textAlign = 'center'
          ctx.fillStyle = color
          ctx.font = 'bold 36px "Cabin Sketch"'
          ctx.fillText(glyph, x + BOX_SIZE / 2, centerY + 1)
        }
      })
    })

    ctx.textAlign = 'center'
    ctx.fillStyle = '#278047'
    ctx.font = 'bold 28px "Cabin Sketch"'
    ctx.fillText('✓ SESUAI', 300, 1030)
    ctx.fillStyle = '#b33c32'
    ctx.fillText('× JANGGAL', 520, 1030)
    this.texture.needsUpdate = true
  }

  get isOpen() {
    return this.mode === 'opening' || this.mode === 'open'
  }

  isHit(raycaster) {
    if (this.mode !== 'desk') return false
    return raycaster.intersectObject(this.root, true).length > 0
  }

  getFieldAt(raycaster) {
    if (!this.isOpen) return null
    const hit = raycaster.intersectObject(this.paperMesh, false)[0]
    if (!hit?.uv) return null
    const canvasX = hit.uv.x * CANVAS_WIDTH
    const markType =
      canvasX >= CHECKBOX_LEFT && canvasX < CHECKBOX_LEFT + BOX_SIZE
        ? 'checked'
        : canvasX >= FLAGBOX_LEFT && canvasX < FLAGBOX_LEFT + BOX_SIZE
          ? 'flagged'
          : null
    if (!markType) return null
    const canvasY = (1 - hit.uv.y) * CANVAS_HEIGHT
    const rowIndex = Math.floor((canvasY - ROW_TOP) / ROW_HEIGHT)
    const fieldKey = STNK_FIELDS[rowIndex]?.key
    return fieldKey ? { fieldKey, markType } : null
  }

  getTopRightScreen(width, height) {
    if (!this.isOpen) return null
    this.root.updateMatrixWorld(true)
    this.screenPosition
      .set(0.38, 0.48, 0.06)
      .applyMatrix4(this.root.matrixWorld)
      .project(this.camera)
    if (this.screenPosition.z < -1 || this.screenPosition.z > 1) return null
    return {
      x: (this.screenPosition.x * 0.5 + 0.5) * width,
      y: (-this.screenPosition.y * 0.5 + 0.5) * height,
    }
  }

  open() {
    if (this.mode !== 'desk') return
    this.startTransition('opening')
  }

  close() {
    if (this.mode === 'desk' || this.mode === 'closing') return
    this.startTransition('closing')
  }

  setOverlay(enabled) {
    this.overlayMeshes.forEach((mesh, index) => {
      mesh.renderOrder = enabled ? 1000 + index : 0
      mesh.material.depthTest = !enabled
      mesh.material.depthWrite = !enabled
    })
  }

  startTransition(mode) {
    if (mode === 'opening') this.setOverlay(true)
    this.startPosition.copy(this.root.position)
    this.startQuaternion.copy(this.root.quaternion)
    this.startScale.copy(this.root.scale)
    this.elapsed = 0
    this.mode = mode
  }

  update(dt) {
    if (this.mode === 'desk') return
    if (this.mode === 'open') {
      this.setInspectionPose()
      return
    }

    this.elapsed += Math.min(dt, 0.05)
    const progress = Math.min(this.elapsed / ANIMATION_DURATION, 1)
    const eased = easeInOut(progress)

    if (this.mode === 'opening') {
      const targetPosition = this.getInspectionPosition()
      const targetQuaternion = this.camera.getWorldQuaternion(new THREE.Quaternion())
      this.root.position.lerpVectors(this.startPosition, targetPosition, eased)
      this.root.quaternion.copy(this.startQuaternion).slerp(targetQuaternion, eased)
      this.root.scale.lerpVectors(this.startScale, this.inspectionScale, eased)
      if (progress === 1) this.mode = 'open'
      return
    }

    this.root.position.lerpVectors(this.startPosition, this.deskPosition, eased)
    this.root.quaternion.copy(this.startQuaternion).slerp(this.deskQuaternion, eased)
    this.root.scale.lerpVectors(this.startScale, this.deskScale, eased)
    if (progress === 1) {
      this.mode = 'desk'
      this.setOverlay(false)
    }
  }

  getInspectionPosition() {
    return this.camera.localToWorld(new THREE.Vector3(0, -0.025, -0.92))
  }

  setInspectionPose() {
    this.root.position.copy(this.getInspectionPosition())
    this.root.quaternion.copy(this.camera.getWorldQuaternion(new THREE.Quaternion()))
    this.root.scale.copy(this.inspectionScale)
  }

  dispose() {
    this.texture.dispose()
  }
}
