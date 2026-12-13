/**
 * Rider (pengendara) dialog. Every line has a stable `id`, which is also the file name
 * you can drop into public/audio/suara/<id>.mp3 to give that line a real voice.
 * If no file exists, the browser's text-to-speech reads the text instead.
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

/** Lines tied to one vehicle: salam (greeting), stnk (handing over), alasan (when asked). */
export function getRiderLines(stnk) {
  const l = stnk.lines
  return {
    salam: { id: `${stnk.id}_salam`, text: l.salam },
    stnk: { id: `${stnk.id}_stnk`, text: l.stnk },
    alasan: { id: `${stnk.id}_alasan`, text: l.alasan },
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
