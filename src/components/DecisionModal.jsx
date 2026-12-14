import { useState } from 'react'
import { ACTIONS, ACTION_ORDER, GAME_TODAY, INSPECTION_FINDINGS, STNK_FIELDS } from '../game/stnkData'
import { lookupVehicleDatabase } from '../game/databaseLookup'

const TABS = [
  { id: 'stnk', label: 'Dokumen STNK' },
  { id: 'database', label: 'Hasil Database' },
  { id: 'fisik', label: 'Inspeksi Fisik' },
  { id: 'temuan', label: 'Catatan Temuan' },
]

const CHOICE_STYLE = {
  loloskan: {
    selected: 'border-emerald-400 bg-emerald-500/15 ring-2 ring-emerald-400/50',
    badge: 'bg-emerald-500/20 text-emerald-300',
  },
  tilang: {
    selected: 'border-amber-400 bg-amber-500/15 ring-2 ring-amber-400/50',
    badge: 'bg-amber-500/20 text-amber-300',
  },
  amankan: {
    selected: 'border-rose-400 bg-rose-500/15 ring-2 ring-rose-400/50',
    badge: 'bg-rose-500/20 text-rose-300',
  },
}

/**
 * Panel Keputusan Petugas (Tahap 9):
 * Menampilkan kembali STNK, hasil pencarian database, hasil inspeksi fisik,
 * dan catatan temuan sebelum petugas menetapkan satu dari tiga keputusan.
 */
export default function DecisionModal({
  vehicle,
  initialAction = null,
  initialTab = 'temuan',
  fieldMarks = {},
  findings = [],
  note = '',
  engineChecked = false,
  dbChecked = false,
  sidesVisitedCount = 1,
  onToggleFinding,
  onNoteChange,
  onOpenStnk,
  onClose,
  onConfirm,
}) {
  const [activeTab, setActiveTab] = useState(initialTab)
  const [selectedAction, setSelectedAction] = useState(initialAction)

  if (!vehicle?.stnk) return null

  const { stnk } = vehicle
  const dbResult = lookupVehicleDatabase(stnk)
  const flaggedFields = STNK_FIELDS.filter((f) => fieldMarks[f.key] === 'flagged')
  const checkedFieldsCount = Object.keys(fieldMarks).length
  const physical = stnk.physical ?? {}

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm"
      role="dialog"
      aria-label="Panel Keputusan Petugas"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/80 bg-slate-950/60 px-5 py-3">
          <div>
            <p className="text-[10px] font-bold tracking-[0.2em] text-amber-400 uppercase">
              Pengambilan Keputusan Petugas
            </p>
            <h2 className="text-base font-extrabold text-white">
              #{vehicle.id} · {vehicle.label} · <span className="font-mono text-sky-300">{vehicle.plateOnVehicle}</span>
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="rounded bg-slate-800 px-2 py-1 text-slate-300">
              Hari ini: <b className="font-mono text-white">{GAME_TODAY}</b>
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-slate-800 px-3 py-1.5 font-semibold text-slate-200 transition hover:bg-slate-700"
            >
              Kembali Periksa
            </button>
          </div>
        </div>

        {/* Review Tabs */}
        <div className="flex flex-wrap gap-1 border-b border-slate-800 bg-slate-900/90 px-5 pt-2.5">
          {TABS.map((tab) => {
            const active = activeTab === tab.id
            let badgeText = null
            if (tab.id === 'stnk') badgeText = `${checkedFieldsCount}/${STNK_FIELDS.length}`
            if (tab.id === 'database') badgeText = dbChecked ? 'Dicek' : 'Siap'
            if (tab.id === 'fisik') badgeText = `${sidesVisitedCount}/4 sisi`
            if (tab.id === 'temuan') badgeText = `${flaggedFields.length + findings.length} temuan`

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 rounded-t-lg border-b-2 px-3 py-2 text-xs font-bold transition ${
                  active
                    ? 'border-amber-400 bg-slate-800/90 text-amber-300'
                    : 'border-transparent text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                }`}
              >
                <span>{tab.label}</span>
                {badgeText && (
                  <span className="rounded bg-slate-950/70 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                    {badgeText}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === 'stnk' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-300">
                  Ringkasan data pada dokumen STNK yang diperiksa ({stnk.samsatOffice}):
                </p>
                <button
                  type="button"
                  onClick={onOpenStnk}
                  className="rounded-lg bg-amber-400 px-3 py-1 text-xs font-bold text-slate-950 hover:bg-amber-300"
                >
                  Buka STNK Visual
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {STNK_FIELDS.map((field) => {
                  const mark = fieldMarks[field.key]
                  return (
                    <div
                      key={field.key}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                        mark === 'flagged'
                          ? 'border-rose-500/60 bg-rose-500/10'
                          : mark === 'checked'
                            ? 'border-emerald-500/40 bg-emerald-500/10'
                            : 'border-slate-700/70 bg-slate-800/50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-[10px] font-semibold text-slate-400 uppercase">{field.label}</div>
                        <div className="truncate font-mono text-sm font-bold text-white">{stnk.data[field.key]}</div>
                      </div>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                          mark === 'flagged'
                            ? 'bg-rose-500/30 text-rose-200'
                            : mark === 'checked'
                              ? 'bg-emerald-500/30 text-emerald-200'
                              : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {mark === 'flagged' ? 'Janggal' : mark === 'checked' ? 'Dicek' : 'Belum'}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {activeTab === 'database' && dbResult && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-950/60 px-3.5 py-2.5 text-xs">
                <div>
                  <span className="text-slate-400">Kueri Nomor Polisi: </span>
                  <span className="font-mono font-bold text-white">{dbResult.plateQueried}</span>
                  <span className="mx-2 text-slate-600">|</span>
                  <span className="text-slate-400">Kantor: </span>
                  <span className="font-semibold text-slate-200">{dbResult.samsatOffice}</span>
                </div>
                <span
                  className={`rounded px-2 py-0.5 font-bold uppercase ${
                    dbResult.hasMismatch ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
                  }`}
                >
                  {dbResult.hasMismatch ? 'Ada Ketidaksesuaian' : 'Cocok dengan Pabrik'}
                </span>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-700/80">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-800/80 text-[10px] text-slate-400 uppercase">
                    <tr>
                      <th className="px-3 py-2">Parameter</th>
                      <th className="px-3 py-2">Tertulis di STNK</th>
                      <th className="px-3 py-2">Data Pabrik / Sistem</th>
                      <th className="px-3 py-2 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {dbResult.checks.map((row) => (
                      <tr key={row.label} className={row.match ? 'bg-slate-900/40' : 'bg-rose-500/10'}>
                        <td className="px-3 py-2 font-semibold text-slate-200">{row.label}</td>
                        <td className="px-3 py-2 font-mono text-slate-100">{row.stnkValue}</td>
                        <td className="px-3 py-2 font-mono text-slate-300">{row.dbValue}</td>
                        <td className="px-3 py-2 text-right">
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                              row.match ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/25 text-rose-300'
                            }`}
                          >
                            {row.match ? 'COCOK' : 'BEDA'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'fisik' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-700/70 bg-slate-800/50 p-3 text-xs">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase">Pelat Nomor Terpasang</div>
                  <div className="mt-0.5 font-mono text-sm font-bold text-white">{vehicle.plateOnVehicle}</div>
                </div>
                <div className="rounded-lg border border-slate-700/70 bg-slate-800/50 p-3 text-xs">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase">Hasil Ukur Kapasitas Mesin</div>
                  <div className="mt-0.5 font-mono text-sm font-bold text-white">
                    {engineChecked ? `${stnk.engineCc} CC` : 'Belum diukur (klik Cek Mesin di toolbar)'}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-700/70 bg-slate-800/50 p-3 text-xs">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase">Kategori &amp; Warna Bodi</div>
                  <div className="mt-0.5 font-medium text-slate-100">
                    {vehicle.category?.toUpperCase()} · {physical.warna ?? 'Sesuai standar'}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-700/70 bg-slate-800/50 p-3 text-xs">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase">Knalpot</div>
                  <div className="mt-0.5 font-medium text-slate-100">{physical.knalpot ?? 'Standar pabrik'}</div>
                </div>
                <div className="rounded-lg border border-slate-700/70 bg-slate-800/50 p-3 text-xs">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase">Lampu &amp; Spion</div>
                  <div className="mt-0.5 font-medium text-slate-100">
                    {physical.lampu ?? 'Standar'} · {physical.spion ?? 'Lengkap'}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-700/70 bg-slate-800/50 p-3 text-xs">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase">Nomor Rangka / Mesin Fisik</div>
                  <div className="mt-0.5 font-medium text-slate-100">{physical.rangkaMesin ?? 'Terbaca jelas'}</div>
                </div>
              </div>
              <p className="text-[11px] text-slate-400">
                Catatan: Tidak semua modifikasi merupakan pelanggaran. Pastikan membedakan aksesori legal (spion custom standar, stiker dekoratif, LED ber-SNI) dengan modifikasi yang melanggar aturan (knalpot bising, bore up, strobo).
              </p>
            </div>
          )}

          {activeTab === 'temuan' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-bold tracking-wider text-amber-300 uppercase">
                  Baris STNK Ditandai Janggal ({flaggedFields.length})
                </h3>
                {flaggedFields.length === 0 ? (
                  <p className="mt-1 text-xs text-slate-400">Belum ada baris STNK yang ditandai janggal.</p>
                ) : (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {flaggedFields.map((f) => (
                      <span
                        key={f.key}
                        className="rounded-md border border-rose-500/50 bg-rose-500/15 px-2 py-1 text-xs font-semibold text-rose-200"
                      >
                        ! {f.label}: <span className="font-mono">{stnk.data[f.key]}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-xs font-bold tracking-wider text-sky-300 uppercase">
                  Catat Temuan Pencocokan Fisik &amp; Database
                </h3>
                <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {INSPECTION_FINDINGS.map((item) => {
                    const checked = findings.includes(item.key)
                    return (
                      <label
                        key={item.key}
                        className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-xs transition ${
                          checked
                            ? 'border-amber-400 bg-amber-500/15 text-amber-100'
                            : 'border-slate-700/70 bg-slate-800/50 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleFinding(item.key)}
                          className="h-4 w-4 accent-amber-400"
                        />
                        <span>{item.label}</span>
                      </label>
                    )
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="officer-note" className="block text-xs font-bold tracking-wider text-slate-300 uppercase">
                  Catatan Tambahan Petugas (Opsional)
                </label>
                <textarea
                  id="officer-note"
                  rows={2}
                  value={note}
                  onChange={(e) => onNoteChange(e.target.value)}
                  placeholder="Tuliskan ringkasan alasan atau catatan pemeriksaan..."
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Decision Selection & Confirm */}
        <div className="border-t border-slate-700/80 bg-slate-950/80 px-5 py-4">
          <p className="mb-2 text-[11px] font-bold tracking-wider text-slate-300 uppercase">
            Pilih Keputusan Akhir Pemeriksaan:
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {ACTION_ORDER.map((key, idx) => {
              const info = ACTIONS[key]
              const isSelected = selectedAction === key
              const style = CHOICE_STYLE[key]
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedAction(key)}
                  className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                    isSelected
                      ? style.selected
                      : 'border-slate-700 bg-slate-900/80 hover:border-slate-500 hover:bg-slate-800/70'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${style.badge}`}>
                      Opsi {idx + 1}
                    </span>
                    <span className="text-sm">{info.icon}</span>
                  </div>
                  <span className="mt-1.5 text-xs leading-snug font-bold text-white">{info.fullLabel}</span>
                  <span className="mt-1 text-[10px] leading-tight text-slate-400">{info.hint}</span>
                </button>
              )
            })}
          </div>

          <div className="mt-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={!selectedAction}
              onClick={() => selectedAction && onConfirm(selectedAction)}
              className="rounded-xl bg-amber-400 px-5 py-2 text-xs font-extrabold tracking-wider text-slate-950 uppercase transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
            >
              Tetapkan Keputusan
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
