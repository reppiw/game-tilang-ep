import { createMotorBebek } from './models/motorBebek'
import { createMotorMatic } from './models/motorMatic'
import { createMotorNaked } from './models/motorNaked'
import { createMotorSport } from './models/motorSport'

export const VEHICLE_CATEGORIES = [
  { id: 'matic', label: 'Motor Matic', description: 'Skutik dek rata, roda 12", bodi lebar & CVT' },
  { id: 'bebek', label: 'Motor Bebek', description: 'Underbone rangka melengkung, sayap & roda jari-jari 17"' },
  { id: 'sport', label: 'Motor Sport', description: 'Full fairing aerodinamis, visor, stang jepit & USD fork' },
  { id: 'naked', label: 'Motor Naked', description: 'Rangka teralis terbuka, mesin telanjang & lampu bulat' },
]

const BUILDERS = {
  matic: createMotorMatic,
  bebek: createMotorBebek,
  sport: createMotorSport,
  naked: createMotorNaked,
}

/**
 * Factory that creates a distinct 3D motorcycle model for the requested category.
 * Returns { group, category, label, parts, getSelectableParts() } where every
 * inspectable sub-assembly is tagged with userData.partId, partLabel, and selectable=true.
 */
export function createMotorcycleModel(category, textures, options = {}) {
  const builder = BUILDERS[category]
  if (!builder) {
    throw new Error(`Kategori kendaraan tidak dikenal: "${category}"`)
  }

  const model = builder(textures, options)
  model.group.userData = {
    ...model.group.userData,
    vehicleCategory: model.category,
    vehicleLabel: model.label,
    isPlaceholderModel: true,
  }

  return {
    ...model,
    getSelectableParts() {
      return Object.entries(model.parts).map(([partId, partGroup]) => ({
        partId,
        partLabel: partGroup.userData?.partLabel ?? partId,
        object: partGroup,
      }))
    },
  }
}
