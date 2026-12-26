import { describe, expect, it } from "vitest"
import przyklad from "@/docs/przyklady/diagnostyka/przyklady/raport-bledu.v1.przyklad.json"
import katalogPrzykladu from "@/docs/przyklady/diagnostyka/przyklady/katalog-identyfikatorow.przyklad.json"
import * as wzor from "@/docs/przyklady/diagnostyka/sprawdz-raport.mjs"
import { rozmiarBajty, sprawdzRaport } from "../sprawdz"
import type { KatalogIdentyfikatorow } from "../typy"

const katalog = katalogPrzykladu as unknown as KatalogIdentyfikatorow
const kopia = () => structuredClone(przyklad) as Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

// Each mutation breaks the valid example in one way; the port must reach the same verdict as the reference
// `sprawdz-raport.mjs` (the one the standard's own tests cover), for the valid example and for every breakage.
const ZMIANY: Array<[string, (r: Record<string, any>) => void]> = [ // eslint-disable-line @typescript-eslint/no-explicit-any
  ["poprawny przykład", () => {}],
  ["dodatkowe pole najwyższego poziomu", (r) => { r.dodatkowe = 1 }],
  ["dodatkowe pole w device", (r) => { r.device.model = "x" }],
  ["zła wersja schematu", (r) => { r.schemaVersion = 2 }],
  ["reportId nie jest UUID v4", (r) => { r.reportId = "123" }],
  ["brak pola wymaganego", (r) => { delete r.sessionId }],
  ["zły typ pola", (r) => { r.occurrences = "2" }],
  ["wartość spoza enum", (r) => { r.device.category = "toaster" }],
  ["e-mail w kodzie błędu", (r) => { r.error.code = "blad.jan@firma.pl" }],
  ["identyfikator ekranu spoza katalogu", (r) => { r.context.screenId = "ekran.jan-kowalski" }],
  ["inna aplikacja", (r) => { r.app.id = "obca-aplikacja" }],
  ["URL w ścieżce ramki", (r) => { r.error.stack[0].file = "https://x.pl/a.js" }],
  ["ścieżka użytkownika w ramce", (r) => { r.error.stack[0].file = "Users/jan/a.js" }],
  ["za dużo ramek", (r) => { r.error.stack = Array.from({ length: 21 }, () => ({ file: "a.js", line: 1, column: 1 })) }],
  ["numer 9+ cyfr w identyfikatorze akcji", (r) => { r.context.actionId = "klient.90010112345" }],
  ["zdarzenie z nieznanym typem", (r) => { r.history.events[1] = { seq: 1, tMs: -5, type: "click.raw", x: 1 } }],
  ["seq nie rośnie", (r) => { r.history.events[2].seq = 0 }],
  ["tMs się cofa", (r) => { r.history.events[3].tMs = -999999 + 1 }],
  ["truncatedParts bez truncated", (r) => { r.truncatedParts = ["history"] }],
  ["truncated bez truncatedParts", (r) => { r.truncated = true }],
  ["powtórzone truncatedParts", (r) => { r.truncated = true; r.truncatedParts = ["history", "history"] }],
  ["zakazany klucz w obiekcie", (r) => { r.context.message = "x" }],
  ["historia ponad 64 KiB", (r) => {
    r.history.events = Array.from({ length: 100 }, (_, i) => ({ seq: i, tMs: -900000 + i, type: "request.result", endpointId: "api.normy.lista", httpStatus: 200, durationMs: 100 }))
    r.history.events.push(...Array.from({ length: 700 }, () => ({ seq: 1e6, tMs: 0, type: "network.change", online: true })))
  }],
  ["occurredAt w złym formacie", (r) => { r.occurredAt = "wczoraj" }],
  ["napis z białym znakiem", (r) => { r.error.code = "kod z spacją" }],
]

describe("kontrole raportu (21.4): port TypeScript zgodny z wzorcem", () => {
  it.each(ZMIANY)("%s", (_nazwa, zmien) => {
    const r = kopia()
    zmien(r)
    const port = sprawdzRaport(r, { katalog })
    const wzorzec = wzor.sprawdzRaport(r, { katalog: katalogPrzykladu })
    expect(port).toEqual(wzorzec)
    // every breakage must actually be rejected (a pair of identical "accepted" verdicts would prove nothing)
    expect(port.przyjety).toBe(_nazwa === "poprawny przykład")
  })

  it("ZNANA ROZBIEŻNOŚĆ z wzorcem: kategoria `desktop` (wartość ze schematu) przechodzi w porcie, a wzorzec ją odrzuca jako „ścieżkę”", () => {
    const r = kopia()
    r.device.category = "desktop"
    expect(wzor.sprawdzRaport(r, { katalog: katalogPrzykladu }).prywatnosc).toContain("$.device.category: ścieżka systemowa użytkownika")
    expect(sprawdzRaport(r, { katalog }).przyjety).toBe(true)
  })

  it("poprawny przykład przechodzi wszystkie kontrole", () => {
    expect(sprawdzRaport(kopia(), { katalog }).przyjety).toBe(true)
  })

  it("bez katalogu raport nigdy nie jest przyjęty", () => {
    expect(sprawdzRaport(kopia()).przyjety).toBe(false)
  })

  it("rozmiar liczy bajty UTF-8, nie znaki", () => {
    expect(rozmiarBajty({ a: "ł" })).toBe(wzor.rozmiarBajty({ a: "ł" }))
    expect(rozmiarBajty({ a: "ł" })).toBe(10)
  })
})
