import { describe, expect, it } from "vitest"
import { parsujTabeleNbp } from "../kursy-zrodlo"
import { kwotaDoPln, przeliczMiedzyWalutami, rozbiciePoWalutach, sciezkiKonkretne, stanWWalucie, walutyPoZmianie, walutyZeStaregoSzkicu, type KursOd } from "../kwoty-pol"

// Rates per 1 PLN from NBP table A 227/A/NBP/2026 (23.11.2026): EUR mid 4.4556, USD mid 4.0601.
const kurs: KursOd = (k) => ({ EUR: 1 / 4.4556, USD: 1 / 4.0601 })[k as string] ?? null

describe("NBP table A", () => {
  it("mid (PLN per unit) becomes units per 1 PLN; unknown codes and bad numbers are dropped", () => {
    const r = parsujTabeleNbp([
      { table: "A", no: "227/A/NBP/2026", effectiveDate: "2026-11-23", rates: [{ code: "EUR", mid: 4.4556 }, { code: "XDR", mid: 5.4 }, { code: "USD", mid: -1 }, { code: "GBP", mid: "x" }] },
    ])
    expect(r?.date).toBe("2026-11-23")
    expect(r?.rates.EUR).toBeCloseTo(1 / 4.4556, 12)
    expect(Object.keys(r!.rates)).toEqual(["EUR"])
    expect(parsujTabeleNbp({})).toBeNull()
    expect(parsujTabeleNbp([{ effectiveDate: "2026-11-23", rates: [] }])).toBeNull()
  })
})

describe("conversion between any two currencies goes through PLN", () => {
  it("EUR → PLN, PLN → EUR, EUR → USD; unknown rate = null", () => {
    expect(przeliczMiedzyWalutami(100, "EUR", "PLN", kurs)).toBeCloseTo(445.56, 9)
    expect(przeliczMiedzyWalutami(445.56, "PLN", "EUR", kurs)).toBeCloseTo(100, 9)
    expect(przeliczMiedzyWalutami(100, "EUR", "USD", kurs)).toBeCloseTo((100 * 4.4556) / 4.0601, 9)
    expect(przeliczMiedzyWalutami(5, "GBP", "PLN", kurs)).toBeNull()
    expect(przeliczMiedzyWalutami(5, "GBP", "GBP", kurs)).toBe(5)
  })
})

type Stan = { cena: string; panele: { id: string; cena: string }[] }
const DEKL = ["cena", "panele.*.cena"]

describe("currency of each field and list row", () => {
  it("paths of flat fields and of list rows", () => {
    expect(sciezkiKonkretne({ cena: "1", panele: [{ id: "a", cena: "" }, { id: "b", cena: "2" }] }, DEKL)).toEqual(["cena", "panele.a.cena", "panele.b.cena"])
  })

  it("an amount typed into an empty field gets the working currency of that moment and keeps it", () => {
    const s1: Stan = { cena: "1000", panele: [] }
    const w1 = walutyPoZmianie(s1, DEKL, {}, "PLN")
    expect(w1).toEqual({ cena: "PLN" })
    const s2: Stan = { cena: "1000", panele: [{ id: "a", cena: "200" }] }
    const w2 = walutyPoZmianie(s2, DEKL, w1, "EUR")
    expect(w2).toEqual({ cena: "PLN", "panele.a.cena": "EUR" })
    expect(walutyPoZmianie({ cena: "", panele: [] }, DEKL, w2, "EUR")).toEqual({})
    expect(walutyPoZmianie(s2, DEKL, w2, "USD")).toBe(w2)
  })

  it("an old draft: every amount is in the draft's old denomination", () => {
    expect(walutyZeStaregoSzkicu({ cena: "5", panele: [{ id: "a", cena: "1" }] }, DEKL, "EUR")).toEqual({ cena: "EUR", "panele.a.cena": "EUR" })
  })

  it("the state for the calculator is in one currency; an unknown rate empties the amount", () => {
    const s: Stan = { cena: "100", panele: [{ id: "a", cena: "445.56" }, { id: "b", cena: "10" }] }
    const w = { cena: "EUR", "panele.a.cena": "PLN", "panele.b.cena": "GBP" } as const
    const r = stanWWalucie(s, DEKL, w, "PLN", kurs)
    expect(r.cena).toBe("445.56")
    expect(r.panele[0]!.cena).toBe("445.56")
    expect(r.panele[1]!.cena).toBe("")
    expect(s.cena).toBe("100")
    expect(rozbiciePoWalutach(s, DEKL, w)).toEqual({ EUR: 100, PLN: 445.56, GBP: 10 })
  })
})

describe("markup from Settings (D112): a converted amount is always higher, by the markup counted once", () => {
  const r: KursOd = (k) => ({ EUR: 1 / 4.3, USD: 1 / 4 })[k as string] ?? null
  const N = 5

  it("raises the amount in every direction; the same currency is untouched", () => {
    expect(przeliczMiedzyWalutami(100, "EUR", "PLN", r, N)).toBeCloseTo(451.5, 9)
    expect(przeliczMiedzyWalutami(430, "PLN", "EUR", r, N)).toBeCloseTo(105, 9)
    expect(przeliczMiedzyWalutami(100, "EUR", "USD", r, N)).toBeCloseTo(107.5 * 1.05, 9)
    expect(przeliczMiedzyWalutami(100, "EUR", "EUR", r, N)).toBe(100)
  })

  it("a calculator in PLN shown in the working currency: typed amounts come back as typed, foreign ones with one markup", () => {
    // Results in PLN are shown at the rate with the markup (`useZl`).
    const pokaz = (pln: number | null) => pln! * r("EUR")! * 1.05
    expect(pokaz(kwotaDoPln(100, "EUR", "EUR", r, N))).toBeCloseTo(100, 9)
    expect(pokaz(kwotaDoPln(100, "USD", "EUR", r, N))).toBeCloseTo((400 / 4.3) * 1.05, 9)
    expect(kwotaDoPln(430, "PLN", "EUR", r, N)).toBe(430)
    expect(kwotaDoPln(100, "EUR", "PLN", r, N)).toBeCloseTo(451.5, 9)
    expect(kwotaDoPln(100, "GBP", "EUR", r, N)).toBeNull()
  })

  it("the state for the calculator uses the same rules", () => {
    const s: Stan = { cena: "100", panele: [{ id: "a", cena: "100" }] }
    const w = { cena: "EUR", "panele.a.cena": "PLN" } as const
    expect(stanWWalucie(s, DEKL, w, "PLN", r, N).cena).toBe("451.5")
    expect(stanWWalucie(s, DEKL, w, "PLN", r, N).panele[0]!.cena).toBe("100")
    expect(Number(stanWWalucie(s, DEKL, w, "PLN", r, N, "EUR").cena)).toBeCloseTo(430 / 1.05, 2)
  })
})
