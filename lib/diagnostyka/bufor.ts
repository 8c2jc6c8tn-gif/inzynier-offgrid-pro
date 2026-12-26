/**
 * Live history buffer of diagnostic events (docs/standards/21-diagnostyka-awarii.md, 21.2):
 * at most 100 events, only the last 15 minutes, at most 64 KiB — all limits at once. Pure and synchronous: no
 * storage, no clock of its own (the caller passes `teraz`), so every limit can be tested without waiting.
 */
import { rozmiarBajty, LIMIT_HISTORII_BAJTY } from "./sprawdz"
import type { ZdarzenieHistorii, ZdarzenieWBuforze } from "./typy"

export const MAKS_ZDARZEN = 100
export const OKNO_MS = 15 * 60 * 1000

/** The event as it will look in a report, with the worst-case relative time, so the size check never under-counts. */
function postacRaportu(z: ZdarzenieWBuforze, tMs: number): ZdarzenieHistorii {
  const { t: _t, ...reszta } = z
  void _t
  return { ...reszta, tMs } as ZdarzenieHistorii
}

export class BuforHistorii {
  private zdarzenia: ZdarzenieWBuforze[] = []
  private kolejnyNumer = 0

  /** Restores a buffer saved earlier (`seq` keeps counting upwards, so numbers stay unique across page loads). */
  przywroc(zdarzenia: ZdarzenieWBuforze[], kolejnyNumer: number, teraz: number): void {
    this.zdarzenia = zdarzenia.slice()
    this.kolejnyNumer = kolejnyNumer
    this.przytnij(teraz)
  }

  /** Adds an event (the caller has already checked it against the registry and catalogue). */
  dodaj(zdarzenie: DistributiveOmit<ZdarzenieWBuforze, "seq" | "t">, teraz: number): void {
    this.zdarzenia.push({ ...zdarzenie, seq: this.kolejnyNumer++, t: teraz } as ZdarzenieWBuforze)
    this.przytnij(teraz)
  }

  /** Trim order of 21.2: events older than 15 min, then down to 100, then the oldest until the size fits. */
  przytnij(teraz: number): void {
    this.zdarzenia = this.zdarzenia.filter((z) => z.t >= teraz - OKNO_MS)
    if (this.zdarzenia.length > MAKS_ZDARZEN) this.zdarzenia = this.zdarzenia.slice(-MAKS_ZDARZEN)
    while (this.zdarzenia.length > 0 && this.rozmiar() > LIMIT_HISTORII_BAJTY) this.zdarzenia.shift()
  }

  private rozmiar(): number {
    return rozmiarBajty(this.zdarzenia.map((z) => postacRaportu(z, -OKNO_MS)))
  }

  get liczba(): number {
    return this.zdarzenia.length
  }

  get nastepnyNumer(): number {
    return this.kolejnyNumer
  }

  /** Independent copy for saving (the live buffer keeps working on its own). */
  kopia(): ZdarzenieWBuforze[] {
    return this.zdarzenia.map((z) => ({ ...z }))
  }

  /**
   * Copy of the history for a report: relative time to the moment of the error (0 = error, negative = earlier),
   * only the 15-minute window. `skrocono` is true when the copy had to drop something to fit the limits.
   */
  migawka(chwilaBledu: number): { zdarzenia: ZdarzenieHistorii[]; skrocono: boolean } {
    let wynik = this.zdarzenia
      .filter((z) => z.t <= chwilaBledu && z.t >= chwilaBledu - OKNO_MS)
      .map((z) => postacRaportu(z, Math.min(0, Math.max(-OKNO_MS, Math.round(z.t - chwilaBledu)))))
    let skrocono = wynik.length < this.zdarzenia.length
    while (wynik.length > 0 && rozmiarBajty(wynik) > LIMIT_HISTORII_BAJTY) {
      wynik = wynik.slice(1)
      skrocono = true
    }
    return { zdarzenia: wynik, skrocono }
  }
}

export type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never
