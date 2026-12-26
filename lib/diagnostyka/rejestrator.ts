/**
 * Event recorder (docs/standards/21-diagnostyka-awarii.md, 21.2, 21.3): the one public way to put an event into the
 * diagnostic history. Accepts only event types of the closed registry (`rejestr-zdarzen.v1.json`) with values from the
 * catalogue (`katalog.ts`); anything else is dropped and counted, never stored "to be cleaned later".
 *
 * Never throws and never reports about itself (21.2 pkt 7). The buffer is saved to the diagnostic database in the
 * background with a short debounce — never in `unload`/`pagehide` (21.2 pkt 4): the last write may be lost on a sudden close.
 */
import { BuforHistorii, type DistributiveOmit } from "./bufor"
import { CZYNNOSCI, ENDPOINTY, EKRANY, KODY_BLEDOW, WYDRUKI, EKRAN_NIEZNANY, type EkranId } from "./katalog"
import { wczytajHistorie, zapiszHistorie } from "./magazyn"
import type { ZdarzenieHistorii, ZdarzenieWBuforze } from "./typy"

export type ZdarzenieWejsciowe = DistributiveOmit<ZdarzenieHistorii, "seq" | "tMs">

export const liczniki = { odrzucone: 0, bledyDiagnostyki: 0 }

const ZAPIS_PO_MS = 500
const bufor = new BuforHistorii()
let biezacyEkran: EkranId = EKRAN_NIEZNANY
let gotowe = false
let oczekujace: ZdarzenieWejsciowe[] = []
let zegarZapisu: ReturnType<typeof setTimeout> | null = null

/** Epoch milliseconds with sub-millisecond monotonic growth within a page load. */
export const terazMs = () => (typeof performance !== "undefined" ? performance.timeOrigin + performance.now() : Date.now())

const CALKOWITA = (v: unknown, min: number, max: number) => typeof v === "number" && Number.isInteger(v) && v >= min && v <= max
const NALEZY = (lista: readonly string[], v: unknown) => typeof v === "string" && lista.includes(v)
const KODY = Object.values(KODY_BLEDOW) as readonly string[]
const SEMVER = /^(0|[1-9][0-9]{0,3})\.(0|[1-9][0-9]{0,3})\.(0|[1-9][0-9]{0,3})(?:-(?:alpha|beta|rc)\.(0|[1-9][0-9]{0,3}))?$/
const SW = /^(?:[a-z0-9][a-z0-9.-]{0,39}|none|unknown)$/

/** Run-time check (TypeScript guarantees nothing at run time): type from the registry, values from the catalogue. */
export function zgodneZRejestrem(z: ZdarzenieWejsciowe): boolean {
  switch (z.type) {
    case "screen.open": return NALEZY(EKRANY, z.screenId)
    case "action.start": return NALEZY(CZYNNOSCI, z.actionId)
    case "action.end": return NALEZY(CZYNNOSCI, z.actionId) && (z.outcome === "success" || z.outcome === "cancelled")
    case "action.error": return NALEZY(CZYNNOSCI, z.actionId) && NALEZY(KODY, z.errorCode)
    case "network.change": return typeof z.online === "boolean"
    case "request.result": return NALEZY(ENDPOINTY, z.endpointId) && CALKOWITA(z.httpStatus, 0, 599) && CALKOWITA(z.durationMs, 0, 600_000)
    case "print.start": return NALEZY(WYDRUKI, z.printId)
    case "print.error": return NALEZY(WYDRUKI, z.printId) && NALEZY(KODY, z.errorCode)
    case "app.versions": return typeof z.appVersion === "string" && SEMVER.test(z.appVersion) && typeof z.swVersion === "string" && SW.test(z.swVersion)
    default: return false
  }
}

function dodajDoBufora(z: ZdarzenieWejsciowe): void {
  bufor.dodaj(z as DistributiveOmit<ZdarzenieWBuforze, "seq" | "t">, terazMs())
  if (z.type === "screen.open") biezacyEkran = z.screenId as EkranId
  zaplanujZapis()
}

function zaplanujZapis(): void {
  if (zegarZapisu || typeof setTimeout === "undefined") return
  zegarZapisu = setTimeout(() => {
    zegarZapisu = null
    void zapiszHistorie({ zdarzenia: bufor.kopia(), kolejnyNumer: bufor.nastepnyNumer })
  }, ZAPIS_PO_MS)
}

export function zdarzenie(z: ZdarzenieWejsciowe): void {
  try {
    if (!zgodneZRejestrem(z)) {
      liczniki.odrzucone++
      return
    }
    if (!gotowe) {
      // until the saved history is restored the events wait in memory, so `seq` stays strictly increasing
      oczekujace.push(z)
      return
    }
    dodajDoBufora(z)
  } catch {
    liczniki.bledyDiagnostyki++
  }
}

/** Restores the history saved by an earlier page load, then lets the waiting events in. Safe to call once per page. */
export async function uruchomRejestrator(): Promise<void> {
  if (gotowe) return
  try {
    const zapisana = await wczytajHistorie()
    if (zapisana && Array.isArray(zapisana.zdarzenia)) bufor.przywroc(zapisana.zdarzenia, Math.max(0, Number(zapisana.kolejnyNumer) || 0), terazMs())
  } catch {
    liczniki.bledyDiagnostyki++
  }
  gotowe = true
  const czekajace = oczekujace
  oczekujace = []
  for (const z of czekajace) zdarzenie(z)
}

export function biezacyEkranId(): EkranId {
  return biezacyEkran
}

/** Copy of the history for a report built at `chwilaBledu` (see `BuforHistorii.migawka`). */
export function migawkaHistorii(chwilaBledu: number) {
  return bufor.migawka(chwilaBledu)
}

/** Test-only. */
export function _zresetujRejestrator(): void {
  if (zegarZapisu) clearTimeout(zegarZapisu)
  zegarZapisu = null
  bufor.przywroc([], 0, terazMs())
  biezacyEkran = EKRAN_NIEZNANY
  gotowe = false
  oczekujace = []
  liczniki.odrzucone = 0
  liczniki.bledyDiagnostyki = 0
}
