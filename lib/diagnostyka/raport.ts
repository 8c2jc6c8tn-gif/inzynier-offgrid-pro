/**
 * Building a report after a real error (docs/standards/21-diagnostyka-awarii.md, 21.4, 21.1).
 * Never the raw `error.message`: only a code from the catalogue, the error category and sanitised stack frames.
 * A report that does not pass the checks is NOT saved (the failure is only counted). Nothing here creates a report
 * on closing the tab, going to the background or at the next start — only the caller on a real error does (21.1).
 */
import { APP_ID, KATALOG, type KodBledu } from "./katalog"
import { biezacyEkranId, liczniki, migawkaHistorii, terazMs } from "./rejestrator"
import { LIMIT_RAPORTU_BAJTY, rozmiarBajty, sprawdzRaport } from "./sprawdz"
import { odciskStosu, oczyscStos } from "./stos"
import type { KategoriaBledu, RaportBledu } from "./typy"
import { opisBiezacegoUrzadzenia } from "./urzadzenie"

/** Version of the consent notice (21.5). A wider scope of sending raises it and needs a new confirmation. */
export const WERSJA_KOMUNIKATU_ZGODY = 1

/** One random value per page load: not an account, installation or device identifier (21.4). */
export const sessionId = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : ""

export type OpisBledu = {
  kategoria: KategoriaBledu
  kod: KodBledu
  /** The error object (only its `stack` is read, sanitised; its message is never used). */
  blad?: unknown
  /** Whether the user has switched on automatic sending (otherwise `one-time`, a manual send after a preview). */
  zgodaAutomatyczna?: boolean
}

function idBuildu(): string {
  const z = process.env.NEXT_PUBLIC_BUILD_ID ?? ""
  // the build id is empty when neither the host nor git gave one; "unknown" is a plain, valid marker, not a guess
  return /^[a-z0-9]{7,40}$/.test(z) ? z : "unknown"
}

function stosZBledu(blad: unknown): string | undefined {
  return blad instanceof Error && typeof blad.stack === "string" ? blad.stack : undefined
}

export function zbudujRaport(opis: OpisBledu): { raport: RaportBledu; odcisk: string } | null {
  try {
    const chwila = terazMs()
    const { ramki, przyciety } = oczyscStos(stosZBledu(opis.blad), typeof location !== "undefined" ? location.origin : "")
    const historia = migawkaHistorii(chwila)
    const skrocone: Array<"history" | "stack" | "report"> = []
    if (historia.skrocono) skrocone.push("history")
    if (przyciety) skrocone.push("stack")

    const raport: RaportBledu = {
      schemaVersion: 1,
      reportId: crypto.randomUUID(),
      synthetic: false,
      app: {
        id: APP_ID,
        version: process.env.NEXT_PUBLIC_APP_VERSION ?? "",
        buildId: idBuildu(),
        environment: process.env.NODE_ENV === "production" ? "production" : "development",
      },
      occurredAt: new Date(chwila).toISOString(),
      sessionId,
      consent: { mode: opis.zgodaAutomatyczna ? "automatic" : "one-time", noticeVersion: WERSJA_KOMUNIKATU_ZGODY },
      device: opisBiezacegoUrzadzenia(),
      context: { screenId: biezacyEkranId(), online: typeof navigator === "undefined" ? "unknown" : navigator.onLine },
      error: { category: opis.kategoria, code: opis.kod, stack: ramki },
      history: { events: historia.zdarzenia },
      occurrences: 1,
      truncated: skrocone.length > 0,
      ...(skrocone.length > 0 ? { truncatedParts: skrocone } : {}),
    }

    // a report over the size limit loses the oldest events first (21.2 pkt 6: explicitly marked as truncated)
    while (rozmiarBajty(raport) > LIMIT_RAPORTU_BAJTY && raport.history.events.length > 0) {
      raport.history.events = raport.history.events.slice(1)
      if (!raport.truncatedParts?.includes("history")) raport.truncatedParts = [...(raport.truncatedParts ?? []), "history"]
      raport.truncated = true
    }

    if (!sprawdzRaport(raport, { katalog: KATALOG }).przyjety) {
      liczniki.odrzucone++
      return null
    }
    return { raport, odcisk: odciskStosu(opis.kod, ramki) }
  } catch {
    liczniki.bledyDiagnostyki++
    return null
  }
}
