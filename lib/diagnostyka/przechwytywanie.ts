/**
 * Catching real errors (docs/standards/21-diagnostyka-awarii.md, 21.1): an uncaught exception, a rejected promise and an
 * explicit `zglosBlad` call from the code of an action. A report is made ONLY here, on a real error — closing the
 * tab, going to the background or killing the process by the system never makes one (21.1), so there is no listener on
 * `pagehide`, `visibilitychange` or `beforeunload`.
 *
 * Diagnostics never harm the app: nothing here throws, the failure of the diagnostics itself is only counted and is
 * never reported by the same diagnostics (21.2 pkt 7, 21.6 pkt 9).
 */
import { KODY_BLEDOW, ekranZeSciezki, type KodBledu } from "./katalog"
import { dodajOczekujacy, wczytajUstawienia, przytnijPrzeterminowane } from "./magazyn"
import { zbudujRaport } from "./raport"
import { liczniki, terazMs, uruchomRejestrator, zdarzenie } from "./rejestrator"
import type { KategoriaBledu } from "./typy"

/** Distinct new reports per page load; further repeats only raise `occurrences` or are counted (a flood of errors must not flood the device). */
const MAKS_NOWYCH_RAPORTOW_NA_SESJE = 10
let utworzone = 0
let zainstalowane = false
/** Reports are made one after another, so two errors at once never race on the queue in the database. */
let lancuch: Promise<void> = Promise.resolve()

/** Noise that is not an error of this app: extensions, cross-origin scripts, a benign browser notification. */
function halas(zdarzenie: ErrorEvent): boolean {
  if (/^ResizeObserver loop/.test(zdarzenie.message)) return true
  if (!zdarzenie.filename) return zdarzenie.message === "Script error."
  try {
    return new URL(zdarzenie.filename, location.href).origin !== location.origin
  } catch {
    return true
  }
}

export function zglosBlad(kod: KodBledu, blad: unknown, kategoria: KategoriaBledu = "action-error"): Promise<void> {
  // A loop cannot form: nothing below throws or calls back into the page's error handlers, and the per-session cap
  // (`MAKS_NOWYCH_RAPORTOW_NA_SESJE`) bounds even a stream of errors raised by other code.
  lancuch = lancuch.then(() => zapiszRaport(kod, blad, kategoria))
  return lancuch
}

async function zapiszRaport(kod: KodBledu, blad: unknown, kategoria: KategoriaBledu): Promise<void> {
  try {
    const ustawienia = await wczytajUstawienia()
    const zbudowany = zbudujRaport({ kategoria, kod, blad, zgodaAutomatyczna: ustawienia.zgoda })
    if (!zbudowany) return
    if (utworzone >= MAKS_NOWYCH_RAPORTOW_NA_SESJE) {
      liczniki.odrzucone++
      return
    }
    utworzone++
    await dodajOczekujacy({ raport: zbudowany.raport, odcisk: zbudowany.odcisk, utworzono: terazMs(), proby: 0, stan: "oczekuje" }, terazMs())
  } catch {
    liczniki.bledyDiagnostyki++
  }
}

/** Starts the recorder and listens for real errors. Idempotent; the page keeps working whatever happens here. */
export async function uruchomDiagnostyke(): Promise<void> {
  if (zainstalowane || typeof window === "undefined") return
  zainstalowane = true
  window.addEventListener("error", (e) => {
    if (halas(e)) return
    void zglosBlad(KODY_BLEDOW.niezlapanyWyjatek, e.error, "uncaught-exception")
  })
  window.addEventListener("unhandledrejection", (e) => {
    void zglosBlad(KODY_BLEDOW.odrzuconaObietnica, e.reason, "unhandled-rejection")
  })
  window.addEventListener("online", () => zdarzenie({ type: "network.change", online: true }))
  window.addEventListener("offline", () => zdarzenie({ type: "network.change", online: false }))
  await uruchomRejestrator()
  zdarzenie({ type: "app.versions", appVersion: process.env.NEXT_PUBLIC_APP_VERSION ?? "", swVersion: "unknown" })
  void przytnijPrzeterminowane(terazMs())
}

/** A screen was opened (called on every change of the path). */
export function ekranOtwarty(sciezka: string): void {
  zdarzenie({ type: "screen.open", screenId: ekranZeSciezki(sciezka) })
}

/** Test-only. */
export function _zresetujPrzechwytywanie(): void {
  utworzone = 0
  zainstalowane = false
  lancuch = Promise.resolve()
}
