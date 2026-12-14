import { FACTORY_BOOK } from './factoryBook'

/**
 * Simulasi hasil pencarian database Samsat & spesifikasi pabrik berdasarkan data STNK.
 */
export function lookupVehicleDatabase(stnk) {
  if (!stnk?.data) return null
  const { data } = stnk
  const factory = FACTORY_BOOK.find((entry) => entry.tipe === data.tipe) ?? null

  if (!factory) {
    return {
      plateQueried: data.nomorRegistrasi,
      samsatOffice: stnk.samsatOffice,
      registeredOwner: data.namaPemilik,
      factoryRecord: null,
      checks: [
        {
          label: 'Tipe Kendaraan',
          stnkValue: `${data.merek} ${data.tipe}`,
          dbValue: 'Tidak ditemukan di katalog pabrik',
          match: false,
        },
      ],
      hasMismatch: true,
    }
  }

  const stnkCc = Number.parseInt(data.kapasitasMesin, 10)
  const stnkYear = Number.parseInt(data.tahunPembuatan, 10)
  const [minYear, maxYear] = factory.tahun.split('–').map((s) => Number.parseInt(s.trim(), 10))
  const yearMatch = !Number.isNaN(stnkYear) && stnkYear >= minYear && stnkYear <= maxYear
  const jenisMatch = data.jenis.toUpperCase().includes(factory.jenis.toUpperCase())
  const rangkaMatch = data.nomorRangka.startsWith(factory.rangka) && !data.nomorRangka.includes('TIDAK LENGKAP')
  const mesinMatch = data.nomorMesin.startsWith(factory.mesin)
  const ccMatch = stnkCc === factory.cc

  const checks = [
    {
      label: 'Merek & Tipe',
      stnkValue: `${data.merek} ${data.tipe}`,
      dbValue: `${factory.merek} ${factory.tipe}`,
      match: data.merek === factory.merek && data.tipe === factory.tipe,
    },
    {
      label: 'Jenis Kendaraan',
      stnkValue: data.jenis,
      dbValue: `Sepeda Motor ${factory.jenis}`,
      match: jenisMatch,
    },
    {
      label: 'Kapasitas Mesin',
      stnkValue: data.kapasitasMesin,
      dbValue: `${factory.cc} CC`,
      match: ccMatch,
    },
    {
      label: 'Awalan No. Rangka',
      stnkValue: data.nomorRangka,
      dbValue: `${factory.rangka}...`,
      match: rangkaMatch,
    },
    {
      label: 'Awalan No. Mesin',
      stnkValue: data.nomorMesin,
      dbValue: `${factory.mesin}-...`,
      match: mesinMatch,
    },
    {
      label: 'Tahun Pembuatan',
      stnkValue: data.tahunPembuatan,
      dbValue: factory.tahun,
      match: yearMatch,
    },
  ]

  return {
    plateQueried: data.nomorRegistrasi,
    samsatOffice: stnk.samsatOffice,
    registeredOwner: data.namaPemilik,
    factoryRecord: factory,
    checks,
    hasMismatch: checks.some((c) => !c.match),
  }
}
