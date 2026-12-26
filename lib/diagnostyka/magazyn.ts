/**
 * Separate IndexedDB for diagnostics (docs/standards/21-diagnostyka-awarii.md, 21.2): never `offgrid-storage`,
 * so a failure here can never touch the user's data. Four stores: `ustawienia` (consent), `historia` (the event
 * buffer, one record), `oczekujace` (reports waiting to be sent), `potwierdzenia` (receipts without content, used by the sending).
 *
 * The diagnostics never hurt the app (21.2 pkt 7): every failure is swallowed deliberately and only counted; on
 * a lack of space the diagnostic buffer is cleared and the diagnostics pause until the next start. A schema-version
 * clash between tabs (5.11) closes the connection and reopens it on the next write.
 */
import { dodajDoKolejki, usunPrzeterminowane, type OczekujacyRaport } from "./kolejka"
import type { ZdarzenieWBuforze } from "./typy"

const NAZWA_BAZY = "app-diagnostics-v1"
const WERSJA_BAZY = 1
const S_USTAWIENIA = "ustawienia"
const S_HISTORIA = "historia"
const S_OCZEKUJACE = "oczekujace"
const S_POTWIERDZENIA = "potwierdzenia"

export type Ustawienia = {
  /** Automatic sending — off by default (opt-in, 21.5). */
  zgoda: boolean
  /** Version of the notice the consent was given for; a wider scope needs a new confirmation. */
  wersjaKomunikatu: number
  /** ISO UTC, when the consent was given. */
  udzielono: string | null
}

export const USTAWIENIA_DOMYSLNE: Ustawienia = { zgoda: false, wersjaKomunikatu: 1, udzielono: null }

export type ZapisanaHistoria = { zdarzenia: ZdarzenieWBuforze[]; kolejnyNumer: number }

export const stanMagazynu = { bledy: 0, wstrzymany: false }

let polaczenie: Promise<IDBDatabase> | null = null

function otworz(): Promise<IDBDatabase> {
  if (polaczenie) return polaczenie
  polaczenie = new Promise<IDBDatabase>((resolve, reject) => {
    const zadanie = indexedDB.open(NAZWA_BAZY, WERSJA_BAZY)
    zadanie.onupgradeneeded = () => {
      const db = zadanie.result
      if (!db.objectStoreNames.contains(S_USTAWIENIA)) db.createObjectStore(S_USTAWIENIA)
      if (!db.objectStoreNames.contains(S_HISTORIA)) db.createObjectStore(S_HISTORIA)
      if (!db.objectStoreNames.contains(S_OCZEKUJACE)) db.createObjectStore(S_OCZEKUJACE, { keyPath: "raport.reportId" })
      if (!db.objectStoreNames.contains(S_POTWIERDZENIA)) db.createObjectStore(S_POTWIERDZENIA, { keyPath: "reportId" })
    }
    zadanie.onsuccess = () => {
      const db = zadanie.result
      // 5.11: another tab upgrades the schema — close at once so it is not blocked; the next call reopens.
      db.onversionchange = () => {
        db.close()
        polaczenie = null
      }
      resolve(db)
    }
    zadanie.onerror = () => reject(zadanie.error)
    zadanie.onblocked = () => reject(new Error("blocked"))
  })
  polaczenie.catch(() => {
    polaczenie = null
  })
  return polaczenie
}

/** Runs one short transaction. Errors never propagate: `undefined` means "failed" (counted, and a full quota pauses diagnostics). */
async function transakcja<T>(sklepy: string[], tryb: IDBTransactionMode, praca: (tx: IDBTransaction) => Promise<T> | T): Promise<T | undefined> {
  if (stanMagazynu.wstrzymany) return undefined
  try {
    const db = await otworz()
    const tx = db.transaction(sklepy, tryb)
    const zakonczona = new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
      tx.onabort = () => reject(tx.error)
    })
    const wynik = await praca(tx)
    await zakonczona
    return wynik
  } catch (blad) {
    stanMagazynu.bledy++
    if (blad instanceof DOMException && blad.name === "QuotaExceededError") {
      stanMagazynu.wstrzymany = true
      void wyczyscBuforAwaryjnie()
    }
    return undefined
  }
}

const zadanie = <T,>(req: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })

async function wyczyscBuforAwaryjnie(): Promise<void> {
  try {
    const db = await otworz()
    const tx = db.transaction([S_HISTORIA, S_OCZEKUJACE], "readwrite")
    tx.objectStore(S_HISTORIA).clear()
    tx.objectStore(S_OCZEKUJACE).clear()
  } catch {
    stanMagazynu.bledy++
  }
}

export async function wczytajUstawienia(): Promise<Ustawienia> {
  const zapisane = await transakcja([S_USTAWIENIA], "readonly", (tx) => zadanie(tx.objectStore(S_USTAWIENIA).get("ustawienia")))
  return { ...USTAWIENIA_DOMYSLNE, ...((zapisane as Partial<Ustawienia> | undefined) ?? {}) }
}

export async function zapiszUstawienia(ustawienia: Ustawienia): Promise<boolean> {
  const wynik = await transakcja([S_USTAWIENIA], "readwrite", (tx) => {
    tx.objectStore(S_USTAWIENIA).put(ustawienia, "ustawienia")
    return true
  })
  return wynik === true
}

export async function wczytajHistorie(): Promise<ZapisanaHistoria | undefined> {
  const zapisana = await transakcja([S_HISTORIA], "readonly", (tx) => zadanie(tx.objectStore(S_HISTORIA).get("bufor")))
  return (zapisana as ZapisanaHistoria | undefined) ?? undefined
}

export async function zapiszHistorie(historia: ZapisanaHistoria): Promise<void> {
  await transakcja([S_HISTORIA], "readwrite", (tx) => {
    tx.objectStore(S_HISTORIA).put(historia, "bufor")
  })
}

export async function wczytajOczekujace(): Promise<OczekujacyRaport[]> {
  const lista = await transakcja([S_OCZEKUJACE], "readonly", (tx) => zadanie(tx.objectStore(S_OCZEKUJACE).getAll()))
  return (lista as OczekujacyRaport[] | undefined) ?? []
}

/** Saves a report in the same transaction as the queue tidying (21.2 pkt 5), so a crash can never leave a half-tidied queue. */
export async function dodajOczekujacy(nowy: OczekujacyRaport, teraz: number): Promise<boolean> {
  const wynik = await transakcja([S_OCZEKUJACE], "readwrite", async (tx) => {
    const sklep = tx.objectStore(S_OCZEKUJACE)
    const obecne = (await zadanie(sklep.getAll())) as OczekujacyRaport[]
    const nowa = dodajDoKolejki(obecne, nowy, teraz)
    const zostaja = new Set(nowa.map((r) => r.raport.reportId))
    for (const r of obecne) if (!zostaja.has(r.raport.reportId)) sklep.delete(r.raport.reportId)
    for (const r of nowa) sklep.put(r)
    return true
  })
  return wynik === true
}

export async function usunOczekujacy(reportId: string): Promise<void> {
  await transakcja([S_OCZEKUJACE], "readwrite", (tx) => {
    tx.objectStore(S_OCZEKUJACE).delete(reportId)
  })
}

/** Removes everything waiting (switching the consent off, 21.5 pkt 5) and the saved event history. */
export async function usunWszystkieOczekujace(): Promise<void> {
  await transakcja([S_OCZEKUJACE], "readwrite", (tx) => {
    tx.objectStore(S_OCZEKUJACE).clear()
  })
}

export async function przytnijPrzeterminowane(teraz: number): Promise<void> {
  await transakcja([S_OCZEKUJACE], "readwrite", async (tx) => {
    const sklep = tx.objectStore(S_OCZEKUJACE)
    const obecne = (await zadanie(sklep.getAll())) as OczekujacyRaport[]
    const zostaja = new Set(usunPrzeterminowane(obecne, teraz).map((r) => r.raport.reportId))
    for (const r of obecne) if (!zostaja.has(r.raport.reportId)) sklep.delete(r.raport.reportId)
  })
}

/** Test-only: forget the open connection and the paused state. */
export function _zresetujMagazyn(): void {
  polaczenie = null
  stanMagazynu.bledy = 0
  stanMagazynu.wstrzymany = false
}
