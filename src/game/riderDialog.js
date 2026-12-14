/**
 * Rider (pengendara) dialog. Every line has a stable `id`.
 * Lines are shown as typewriter text with a dialogue blip (see audioManager.speak).
 */

const GENERIC = {
  loloskan: [
    { id: 'reaksi-loloskan-1', text: 'Terima kasih, Pak. Hati-hati bertugas ya.' },
    { id: 'reaksi-loloskan-2', text: 'Siap, Pak. Saya jalan dulu ya. Terima kasih!' },
  ],
  tilang: [
    { id: 'reaksi-tilang-1', text: 'Waduh... iya, Pak, saya terima. Nanti saya urus.' },
    { id: 'reaksi-tilang-2', text: 'Yah, Pak... baik deh. Lain kali saya tertib.' },
  ],
  amankan: [
    { id: 'reaksi-amankan-1', text: 'Lho, Pak?! Itu beneran punya saya, Pak!' },
    { id: 'reaksi-amankan-2', text: 'Ampun, Pak, jangan diamankan, Pak... saya bisa jelaskan!' },
  ],
}

let reactionCursor = 0

import { ownerDisplayName } from './stnkData.js'

/** Lines tied to one vehicle: salam (greeting), stnk (handing over), alasan (when asked). */
export function getRiderLines(stnk) {
  const l = stnk.lines
  return {
    salam: { id: `${stnk.id}_salam`, text: l.salam },
    stnk: { id: `${stnk.id}_stnk`, text: l.stnk },
    alasan: { id: `${stnk.id}_alasan`, text: l.alasan },
  }
}

/**
 * Dialog pembuka bercabang berbasis data kasus aktif.
 * Tahap 1: sapaan pembuka + 3 pilihan respons petugas dan balasan spesifik kasus.
 */
export function buildOpeningDialogue(stnk) {
  const lines = getRiderLines(stnk)
  const owner = ownerDisplayName(stnk)
  const action = stnk.verdict?.action ?? 'loloskan'

  const ownerReplyText =
    action === 'amankan'
      ? `Atas nama ${owner}, Pak. ${stnk.lines.alasan}`
      : action === 'tilang'
        ? `Motor ini atas nama ${owner}, Pak. ${stnk.lines.alasan}`
        : `Kendaraan ini atas nama ${owner}, milik saya sendiri, Pak. ${stnk.lines.alasan}`

  const waitReplyText =
    action === 'amankan'
      ? 'I-iya, Pak, silakan diperiksa... surat-suratnya ada semua kok, Pak.'
      : action === 'tilang'
        ? 'Baik, Pak... mohon jangan terlalu lama ya, saya ada keperluan.'
        : 'Baik, Pak. Silakan diperiksa dengan teliti, saya tunggu di sini.'

  return {
    opening: {
      id: 'opening',
      npcLine: lines.salam,
      choices: [
        {
          id: 'ask_stnk',
          label: 'Tolong tunjukkan STNK kendaraan Anda.',
          nextNode: 'stnk_response',
        },
        {
          id: 'ask_owner',
          label: 'Boleh saya tahu kendaraan ini milik siapa?',
          nextNode: 'owner_response',
        },
        {
          id: 'wait_check',
          label: 'Mohon tunggu sebentar, saya akan memeriksa kendaraan Anda.',
          nextNode: 'wait_response',
        },
      ],
    },
    stnk_response: {
      id: 'stnk_response',
      npcLine: lines.stnk,
      canOpenStnk: true,
      choices: [],
    },
    owner_response: {
      id: 'owner_response',
      npcLine: { id: `${stnk.id}_owner`, text: ownerReplyText },
      canOpenStnk: false,
      choices: [],
    },
    wait_response: {
      id: 'wait_response',
      npcLine: { id: `${stnk.id}_wait`, text: waitReplyText },
      canOpenStnk: false,
      choices: [],
    },
  }
}

/** Reaction after the officer's decision. */
export function getReactionLine(action) {
  const pool = GENERIC[action] ?? GENERIC.loloskan
  const line = pool[reactionCursor % pool.length]
  reactionCursor += 1
  return line
}

/** Every line in the game (used by the sound guide and the audio preloader). */
export function listAllLineIds(stnkList) {
  const ids = []
  for (const stnk of stnkList) {
    const lines = getRiderLines(stnk)
    ids.push(lines.salam, lines.stnk, lines.alasan)
  }
  for (const pool of Object.values(GENERIC)) ids.push(...pool)
  return ids
}
