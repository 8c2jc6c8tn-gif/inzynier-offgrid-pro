/**
 * Queue of pending reports (docs/standards/21-diagnostyka-awarii.md, 21.2 pkt 5): at most 3 reports, each up to
 * 7 days. A full queue is tidied in a fixed order: (a) drop expired, (b) merge repeats of the same error from the
 * same session (the `occurrences` counter grows), (c) only then drop the oldest. Pure: the caller passes the clock.
 */
import type { RaportBledu } from "./typy"

export const MAKS_OCZEKUJACYCH = 3
export const WIEK_MAKS_MS = 7 * 24 * 60 * 60 * 1000
const MAKS_WYSTAPIEN = 10_000

export type OczekujacyRaport = {
  raport: RaportBledu
  /** Fingerprint of code + normalised frames (`odciskStosu`); with `sessionId` it identifies "the same error". */
  odcisk: string
  /** When the report was saved on the device (epoch ms) — the clock of the 7 days, not `occurredAt`. */
  utworzono: number
  proby: number
  /** `blad-trwaly`: the server rejected it for good (400/413/422); it is not retried and only waits to expire (21.6 pkt 5). */
  stan: "oczekuje" | "blad-trwaly"
}

export function dodajDoKolejki(kolejka: OczekujacyRaport[], nowy: OczekujacyRaport, teraz: number): OczekujacyRaport[] {
  // (a) expired
  let lista = kolejka.filter((r) => teraz - r.utworzono <= WIEK_MAKS_MS)
  // (b) a repeat of an error already in the queue from this session raises the counter instead of taking a slot
  const powtorka = lista.findIndex((r) => r.raport.sessionId === nowy.raport.sessionId && r.odcisk === nowy.odcisk && r.stan === "oczekuje")
  if (powtorka >= 0) {
    const stary = lista[powtorka]
    const wystapienia = Math.min(MAKS_WYSTAPIEN, stary.raport.occurrences + nowy.raport.occurrences)
    lista = lista.map((r, i) => (i === powtorka ? { ...stary, raport: { ...stary.raport, occurrences: wystapienia } } : r))
    return lista
  }
  lista = [...lista, nowy]
  // (c) the oldest go last
  while (lista.length > MAKS_OCZEKUJACYCH) {
    let najstarszy = 0
    lista.forEach((r, i) => {
      if (r.utworzono < lista[najstarszy].utworzono) najstarszy = i
    })
    lista = lista.filter((_, i) => i !== najstarszy)
  }
  return lista
}

/** Drops expired reports (also used on its own, e.g. at start). */
export function usunPrzeterminowane(kolejka: OczekujacyRaport[], teraz: number): OczekujacyRaport[] {
  return kolejka.filter((r) => teraz - r.utworzono <= WIEK_MAKS_MS)
}
