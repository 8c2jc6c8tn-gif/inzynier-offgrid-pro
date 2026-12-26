import "fake-indexeddb/auto"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { _zresetujMagazyn, stanMagazynu, wczytajHistorie, wczytajOczekujace, wczytajUstawienia, zapiszUstawienia } from "../magazyn"
import { _zresetujPrzechwytywanie, ekranOtwarty, uruchomDiagnostyke, zglosBlad } from "../przechwytywanie"
import { _zresetujRejestrator, liczniki, uruchomRejestrator, zdarzenie } from "../rejestrator"
import { KATALOG, KODY_BLEDOW } from "../katalog"
import { sprawdzRaport } from "../sprawdz"

const czekaj = (ms = 30) => new Promise((r) => setTimeout(r, ms))
const usunBaze = () =>
  new Promise<void>((resolve) => {
    const z = indexedDB.deleteDatabase("app-diagnostics-v1")
    z.onsuccess = z.onerror = z.onblocked = () => resolve()
  })

// jsdom's window is shared by the whole file, so the listeners installed once stay; each test works on a clean database.
beforeEach(async () => {
  vi.stubEnv("NEXT_PUBLIC_APP_VERSION", "4.0.1")
  vi.stubEnv("NEXT_PUBLIC_BUILD_ID", "abc1234")
  _zresetujMagazyn()
  _zresetujRejestrator()
  _zresetujPrzechwytywanie()
  await usunBaze()
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.useRealTimers()
})

function wyjatek(tekst: string): Error {
  const e = new Error(tekst)
  e.stack = `Error: ${tekst}\n    at obliczStrop (${location.origin}/_next/static/chunks/app-3f2a9c.js:1:48213)`
  return e
}

describe("przechwytywanie błędów (21.1)", () => {
  it("zamknięcie karty, przejście do tła i ukrycie strony nie tworzą raportu", async () => {
    await uruchomDiagnostyke()
    window.dispatchEvent(new Event("pagehide"))
    window.dispatchEvent(new Event("beforeunload"))
    document.dispatchEvent(new Event("visibilitychange"))
    await czekaj()
    expect(await wczytajOczekujace()).toEqual([])
  })

  it("błąd zgłoszony przez kod zapisuje raport zgodny z kontraktem, bez treści błędu", async () => {
    await uruchomRejestrator()
    ekranOtwarty("/kalkulatory/cold-c-rate")
    await zglosBlad(KODY_BLEDOW.niezlapanyWyjatek, wyjatek("Nie udało się dla jan@firma.pl pod https://x.pl/a?token=abc123"), "uncaught-exception")
    const [zapisany] = await wczytajOczekujace()
    expect(zapisany.stan).toBe("oczekuje")
    const r = zapisany.raport
    expect(sprawdzRaport(r, { katalog: KATALOG }).przyjety).toBe(true)
    expect(r.consent).toEqual({ mode: "one-time", noticeVersion: 1 })
    expect(r.error).toMatchObject({ category: "uncaught-exception", code: "app.niezlapany-wyjatek" })
    expect(r.error.stack[0]).toMatchObject({ fn: "obliczStrop", file: "_next/static/chunks/app-3f2a9c.js" })
    expect(r.context.screenId).toBe("kalkulatory.cold-c-rate")
    expect(r.history.events.map((z) => z.type)).toContain("screen.open")
    expect(JSON.stringify(zapisany)).not.toMatch(/jan@firma|token=|https:\/\/x\.pl|Nie udało/)
  })

  it("po włączeniu zgody raport niesie tryb `automatic`", async () => {
    await zapiszUstawienia({ zgoda: true, wersjaKomunikatu: 1, udzielono: "2026-12-26T12:00:00.000Z" })
    await zglosBlad(KODY_BLEDOW.niezlapanyWyjatek, wyjatek("x"))
    expect((await wczytajOczekujace())[0].raport.consent.mode).toBe("automatic")
  })

  it("niewyłapany wyjątek i odrzucona obietnica trafiają do raportów, szum z innych źródeł nie", async () => {
    await uruchomDiagnostyke()
    window.dispatchEvent(new ErrorEvent("error", { message: "Boom", error: wyjatek("Boom"), filename: `${location.origin}/_next/static/chunks/app.js` }))
    window.dispatchEvent(new ErrorEvent("error", { message: "Z rozszerzenia", error: new Error("ext"), filename: "chrome-extension://abc/c.js" }))
    window.dispatchEvent(new ErrorEvent("error", { message: "ResizeObserver loop completed with undelivered notifications.", filename: `${location.origin}/a.js` }))
    window.dispatchEvent(new ErrorEvent("error", { message: "Script error." }))
    const obietnica = new Event("unhandledrejection") as Event & { reason: unknown }
    obietnica.reason = wyjatek("odrzucone")
    window.dispatchEvent(obietnica)
    await czekaj(80)
    const kategorie = (await wczytajOczekujace()).map((o) => o.raport.error.category).sort()
    expect(kategorie).toEqual(["uncaught-exception", "unhandled-rejection"])
  })

  it("ten sam błąd w tej samej sesji nie mnoży raportów, tylko podnosi licznik", async () => {
    for (let i = 0; i < 4; i++) await zglosBlad(KODY_BLEDOW.niezlapanyWyjatek, wyjatek("x"), "uncaught-exception")
    const lista = await wczytajOczekujace()
    expect(lista).toHaveLength(1)
    expect(lista[0].raport.occurrences).toBe(4)
  })

  it("powódź różnych błędów zajmuje najwyżej 3 miejsca w kolejce i najwyżej 10 raportów na sesję", async () => {
    for (let i = 0; i < 15; i++) {
      const e = new Error("x")
      e.stack = `Error\n    at f${i} (${location.origin}/a.js:${i}:1)`
      await zglosBlad(KODY_BLEDOW.niezlapanyWyjatek, e, "uncaught-exception")
    }
    expect(await wczytajOczekujace()).toHaveLength(3)
    expect(liczniki.odrzucone).toBeGreaterThanOrEqual(5)
  })
})

describe("historia i odporność diagnostyki (21.2, 21.10 pkt 2, 9)", () => {
  it("historia zapisuje się w tle i wraca po ponownym uruchomieniu, z rosnącym numerem", async () => {
    await uruchomRejestrator()
    zdarzenie({ type: "screen.open", screenId: "strona-glowna" })
    await czekaj(700)
    const zapis = await wczytajHistorie()
    expect(zapis?.zdarzenia.map((z) => z.type)).toEqual(["screen.open"])
    _zresetujRejestrator()
    await uruchomRejestrator()
    zdarzenie({ type: "screen.open", screenId: "projekty" })
    await czekaj(700)
    expect((await wczytajHistorie())?.zdarzenia.map((z) => z.seq)).toEqual([0, 1])
  })

  it("zdarzenie spoza rejestru albo z wartością spoza katalogu jest odrzucone i policzone, nie zapisane", async () => {
    await uruchomRejestrator()
    // @ts-expect-error — deliberately outside the registry
    zdarzenie({ type: "click.raw", x: 1 })
    zdarzenie({ type: "screen.open", screenId: "ekran.jan-kowalski" as never })
    zdarzenie({ type: "request.result", endpointId: "api.pvgis.tmy", httpStatus: 200, durationMs: -1 })
    expect(liczniki.odrzucone).toBe(3)
    await czekaj(700)
    expect(await wczytajHistorie()).toBeUndefined()
  })

  it("brak miejsca w magazynie nie rzuca wyjątku, wstrzymuje diagnostykę i czyści bufor", async () => {
    await uruchomRejestrator()
    const oryginal = IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put = function () {
      throw new DOMException("quota", "QuotaExceededError")
    }
    try {
      await expect(zglosBlad(KODY_BLEDOW.niezlapanyWyjatek, wyjatek("x"))).resolves.toBeUndefined()
    } finally {
      IDBObjectStore.prototype.put = oryginal
    }
    expect(stanMagazynu.wstrzymany).toBe(true)
    // paused: later calls do nothing and still never throw
    await expect(zglosBlad(KODY_BLEDOW.niezlapanyWyjatek, wyjatek("y"))).resolves.toBeUndefined()
    expect(await wczytajUstawienia()).toMatchObject({ zgoda: false })
  })

  it("awaria samej diagnostyki nie wywołuje kolejnego raportu (brak pętli)", async () => {
    vi.spyOn(indexedDB, "open").mockImplementation(() => {
      throw new Error("indexedDB niedostępne")
    })
    await expect(zglosBlad(KODY_BLEDOW.niezlapanyWyjatek, wyjatek("x"))).resolves.toBeUndefined()
    vi.restoreAllMocks()
    expect(await wczytajOczekujace()).toEqual([])
  })
})
