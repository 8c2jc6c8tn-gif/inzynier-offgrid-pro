import { describe, expect, it } from "vitest"
import przyklad from "@/docs/przyklady/diagnostyka/przyklady/raport-bledu.v1.przyklad.json"
import { dodajDoKolejki, MAKS_OCZEKUJACYCH, usunPrzeterminowane, WIEK_MAKS_MS, type OczekujacyRaport } from "../kolejka"
import type { RaportBledu } from "../typy"

const T0 = 1_800_000_000_000
let licznik = 0
function raport(opcje: Partial<OczekujacyRaport> & { sessionId?: string; occurrences?: number } = {}): OczekujacyRaport {
  const baza = structuredClone(przyklad) as unknown as RaportBledu
  licznik++
  baza.reportId = `3f6c2a9e-8b1d-4c7a-9e2f-${String(licznik).padStart(12, "0")}`
  if (opcje.sessionId) baza.sessionId = opcje.sessionId
  baza.occurrences = opcje.occurrences ?? 1
  return { raport: baza, odcisk: opcje.odcisk ?? `odcisk-${licznik}`, utworzono: opcje.utworzono ?? T0, proby: 0, stan: "oczekuje" }
}

describe("kolejka oczekujących raportów (21.2 pkt 5): kolejność porządków a, b, c", () => {
  it("mieści najwyżej 3 raporty, usuwając najstarszy dopiero na końcu", () => {
    let k: OczekujacyRaport[] = []
    for (let i = 0; i < 4; i++) k = dodajDoKolejki(k, raport({ utworzono: T0 + i }), T0 + i)
    expect(k).toHaveLength(MAKS_OCZEKUJACYCH)
    expect(Math.min(...k.map((r) => r.utworzono))).toBe(T0 + 1)
  })

  it("powtórzenie tego samego błędu z tej samej sesji zwiększa licznik zamiast zajmować miejsce", () => {
    const pierwszy = raport({ odcisk: "x", sessionId: "9d2e4f61-0a3b-4c5d-8e7f-1a2b3c4d5e6f" })
    let k = dodajDoKolejki([], pierwszy, T0)
    k = dodajDoKolejki(k, raport({ odcisk: "x", sessionId: pierwszy.raport.sessionId }), T0 + 1)
    k = dodajDoKolejki(k, raport({ odcisk: "x", sessionId: pierwszy.raport.sessionId }), T0 + 2)
    expect(k).toHaveLength(1)
    expect(k[0].raport.occurrences).toBe(3)
    expect(k[0].raport.reportId).toBe(pierwszy.raport.reportId)
  })

  it("ten sam odcisk z innej sesji to osobny raport", () => {
    let k = dodajDoKolejki([], raport({ odcisk: "x", sessionId: "9d2e4f61-0a3b-4c5d-8e7f-1a2b3c4d5e6f" }), T0)
    k = dodajDoKolejki(k, raport({ odcisk: "x", sessionId: "aaaaaaaa-0a3b-4c5d-8e7f-1a2b3c4d5e6f" }), T0)
    expect(k).toHaveLength(2)
  })

  it("raport starszy niż 7 dni wygasa przy następnym dodaniu", () => {
    const stary = raport({ utworzono: T0 })
    const k = dodajDoKolejki([stary], raport({ utworzono: T0 + WIEK_MAKS_MS + 1 }), T0 + WIEK_MAKS_MS + 1)
    expect(k).toHaveLength(1)
    expect(k[0].raport.reportId).not.toBe(stary.raport.reportId)
    expect(usunPrzeterminowane([stary], T0 + WIEK_MAKS_MS)).toHaveLength(1)
    expect(usunPrzeterminowane([stary], T0 + WIEK_MAKS_MS + 1)).toHaveLength(0)
  })

  it("licznik wystąpień nie przekracza maksimum ze schematu", () => {
    const sesja = "9d2e4f61-0a3b-4c5d-8e7f-1a2b3c4d5e6f"
    const k = dodajDoKolejki([raport({ odcisk: "x", sessionId: sesja, occurrences: 9999 })], raport({ odcisk: "x", sessionId: sesja, occurrences: 5 }), T0)
    expect(k[0].raport.occurrences).toBe(10_000)
  })
})
