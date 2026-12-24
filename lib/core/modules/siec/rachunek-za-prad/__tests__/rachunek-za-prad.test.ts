import { describe, expect, it } from "vitest"
import { calculateRachunek } from "../calculator"
import type { RachunekInput } from "../input"

const dom: RachunekInput = {
  segment: "dom",
  osd: "tauron",
  grupa: "G11",
  dataRozliczenia: "2026-06-30",
  fazy: "jednofazowa",
  mocUmownaKw: 0,
  okresRozliczeniowy: "1",
  zuzycieStrefKwh: { calodobowa: 2000 },
  zuzycieMiesieczneKwh: null,
  cenaEnergiiZlKwh: { calodobowa: 0.5 },
  oplataHandlowaZlMies: 0,
  energiaMocowaKwh: null,
  stawkiWlasne: {},
}

const firma: RachunekInput = {
  ...dom,
  segment: "firma",
  osd: "energa",
  grupa: "C21",
  mocUmownaKw: 50,
  zuzycieStrefKwh: { calodobowa: 100000 },
  cenaEnergiiZlKwh: { calodobowa: 0.6 },
  oplataHandlowaZlMies: 20,
  energiaMocowaKwh: 60000,
}

const braki = (r: ReturnType<typeof calculateRachunek>) =>
  r.warnings.map((w) => w.code).filter((c) => c.startsWith("SIEC-BRAK-"))

const kwota = (r: ReturnType<typeof calculateRachunek>, kod: string) =>
  r.value.skladniki.find((s) => s.kod === kod)?.kwotaNettoZl

describe("calculateRachunek — Dom (D1), Tauron G11, stawki ✅ z pliku danych", () => {
  // Hand arithmetic: 2 000 kWh; sieć zm. 0,2464; stała 1f 7,38; abonament 1 mies. 4,56;
  // mocowa ryczałt (1 200–2 800 kWh) 17,18; jakościowa 0,0332 (najdłużej); OZE 0,0073; kog. 0,003.
  const r = calculateRachunek(dom)

  it("składniki roczne netto", () => {
    expect(r.status).toBe("VALID")
    expect(kwota(r, "energia")).toBeCloseTo(1000, 9)
    expect(kwota(r, "sieciowaZmienna")).toBeCloseTo(492.8, 9)
    expect(kwota(r, "sieciowaStala")).toBeCloseTo(88.56, 9)
    expect(kwota(r, "abonament")).toBeCloseTo(54.72, 9)
    expect(kwota(r, "mocowa")).toBeCloseTo(206.16, 9)
    expect(kwota(r, "jakosciowa")).toBeCloseTo(66.4, 9)
    expect(kwota(r, "oze")).toBeCloseTo(14.6, 9)
    expect(kwota(r, "kogeneracyjna")).toBeCloseTo(6, 9)
  })

  it("netto 1 929,24 zł, brutto × 1,23, „cena trzymania sieci” = stałe × 1,23", () => {
    expect(r.value.nettoZl).toBeCloseTo(1929.24, 9)
    expect(r.value.bruttoZl).toBeCloseTo(1929.24 * 1.23, 9)
    expect(r.value.staleNettoZl).toBeCloseTo(88.56 + 54.72 + 206.16, 9)
    expect(r.value.cenaTrzymaniaSieciBruttoZl).toBeCloseTo((88.56 + 54.72 + 206.16) * 1.23, 9)
    expect(r.value.sredniaCenaKwhBruttoZl).toBeCloseTo((1929.24 * 1.23) / 2000, 12)
  })

  it("stawka jakościowa zmienna w roku bez danych miesięcznych → informacja", () => {
    expect(r.warnings.map((w) => w.code)).toContain("SIEC-STAWKA-NAJDLUZEJ")
    expect(r.warnings.every((w) => w.level === "info")).toBe(true)
  })

  it("z danymi miesięcznymi — jakościowa ważona zużyciem", () => {
    const miesiace = [300, 200, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150]
    const w = calculateRachunek({ ...dom, zuzycieMiesieczneKwh: miesiace })
    expect(kwota(w, "jakosciowa")).toBeCloseTo(300 * 0.0331 + 1700 * 0.0332, 9)
    expect(w.warnings.map((x) => x.code)).not.toContain("SIEC-STAWKA-NAJDLUZEJ")
  })

  it("trójfaz. i okres 2-mies. biorą właściwe stawki", () => {
    const w = calculateRachunek({ ...dom, fazy: "trojfazowa", okresRozliczeniowy: "2" })
    expect(kwota(w, "sieciowaStala")).toBeCloseTo(12 * 10.86, 9)
    expect(kwota(w, "abonament")).toBeCloseTo(12 * 2.28, 9)
  })

  it("próg opłaty mocowej przy 2 801 kWh → 24,05 zł/mies.", () => {
    const w = calculateRachunek({ ...dom, zuzycieStrefKwh: { calodobowa: 2801 } })
    expect(kwota(w, "mocowa")).toBeCloseTo(12 * 24.05, 9)
  })
})

describe("calculateRachunek — Firma (F1), Energa C21", () => {
  const r = calculateRachunek(firma)
  it("stała = 12 × 34,84 × 50 kW, mocowa = 60 000 × 0,2194 (zmienna)", () => {
    expect(r.status).toBe("VALID")
    expect(kwota(r, "sieciowaStala")).toBeCloseTo(12 * 34.84 * 50, 9)
    expect(kwota(r, "abonament")).toBeCloseTo(12 * 7.4, 9)
    expect(kwota(r, "mocowa")).toBeCloseTo(60000 * 0.2194, 9)
    expect(r.value.skladniki.find((s) => s.kod === "mocowa")?.charakter).toBe("zmienny")
    expect(r.value.nettoZl).toBeCloseTo(127866.8, 6)
  })

  it("brak energii w godzinach 7–22 → INCOMPLETE", () => {
    const w = calculateRachunek({ ...firma, energiaMocowaKwh: null })
    expect(w.status).toBe("INCOMPLETE")
    expect(w.warnings.map((x) => x.code)).toContain("SIEC-BRAK-ENERGIAMOCOWA")
  })

  it("Tauron C21 — abonament 9,50 z taryfy (odczyt 29.09.2026)", () => {
    const r = calculateRachunek({ ...firma, osd: "tauron" })
    expect(r.status).toBe("VALID")
    expect(r.value.skladniki.find((s) => s.kod === "abonament")?.zrodlo).toBe("taryfa")
    expect(kwota(r, "abonament")).toBeCloseTo(9.5 * 12, 6)
  })

  it("Tauron C21 przy okresie 2-mies. — taryfa nie podaje abonamentu → wymaga wpisu z faktury", () => {
    const w = calculateRachunek({ ...firma, osd: "tauron", okresRozliczeniowy: "2" })
    expect(w.status).toBe("INCOMPLETE")
    expect(braki(w)).toEqual(["SIEC-BRAK-ABONAMENT"])
    const zFaktury = calculateRachunek({ ...firma, osd: "tauron", okresRozliczeniowy: "2", stawkiWlasne: { abonamentZlMies: 10 } })
    expect(zFaktury.status).toBe("VALID")
    expect(zFaktury.value.skladniki.find((s) => s.kod === "abonament")?.zrodlo).toBe("faktura")
  })
})

describe("calculateRachunek — walidacja i tryb „moje dane z faktury” (D36)", () => {
  it("C11 przy 50 kW → INVALID_INPUT (C1x ≤ 40 kW)", () => {
    const r = calculateRachunek({ ...firma, grupa: "C11" })
    expect(r.status).toBe("INVALID_INPUT")
    expect(r.warnings[0].code).toBe("SIEC-GRUPA-NIEZGODNA-Z-MOCA")
  })

  it("C21 przy 40 kW → INVALID_INPUT (C2x > 40 kW)", () => {
    expect(calculateRachunek({ ...firma, mocUmownaKw: 40 }).status).toBe("INVALID_INPUT")
  })

  it("grupa G w segmencie firma → INVALID_INPUT", () => {
    expect(calculateRachunek({ ...firma, grupa: "G11" }).warnings[0].code).toBe("SIEC-GRUPA-NIEZGODNA-Z-SEGMENTEM")
  })

  it("strefa spoza grupy → INVALID_INPUT", () => {
    expect(calculateRachunek({ ...dom, zuzycieStrefKwh: { dzien: 100 } }).status).toBe("INVALID_INPUT")
  })

  it("PGE bez danych → INCOMPLETE z listą braków, bez zgadywania", () => {
    const r = calculateRachunek({ ...dom, osd: "pge" })
    expect(r.status).toBe("INCOMPLETE")
    expect(braki(r).sort()).toEqual(
      ["SIEC-BRAK-ABONAMENT", "SIEC-BRAK-SIECIOWAZMIENNA", "SIEC-BRAK-SIECIOWASTALA"].sort(),
    )
  })

  it("PGE z danymi z faktury → liczy, źródło „faktura”", () => {
    const r = calculateRachunek({
      ...dom,
      osd: "pge",
      stawkiWlasne: { sieciowaZmienna: { calodobowa: 0.3 }, sieciowaStala: 8, abonamentZlMies: 4 },
    })
    expect(r.status).toBe("VALID")
    expect(kwota(r, "sieciowaZmienna")).toBeCloseTo(600, 9)
    expect(r.value.skladniki.find((s) => s.kod === "sieciowaStala")?.zrodlo).toBe("faktura")
  })

  it("brak ceny energii i opłaty handlowej → INCOMPLETE", () => {
    const r = calculateRachunek({ ...dom, cenaEnergiiZlKwh: {}, oplataHandlowaZlMies: null })
    expect(r.warnings.map((w) => w.code)).toEqual(
      expect.arrayContaining(["SIEC-BRAK-CENAENERGII", "SIEC-BRAK-OPLATAHANDLOWA"]),
    )
  })

  it("rozliczenie w 2028 — stawki po terminie: ostrzeżenie i tryb faktury", () => {
    const r = calculateRachunek({ ...dom, dataRozliczenia: "2028-03-01" })
    expect(r.status).toBe("INCOMPLETE")
    expect(r.warnings.map((w) => w.code)).toContain("SIEC-STAWKI-PO-WAZNOSCI")
  })
})

describe("calculateRachunek — rok 2027 (taryfy zatwierdzone 17.12.2026)", () => {
  const dom2027 = { ...dom, dataRozliczenia: "2027-06-30" }
  const firma2027 = { ...firma, dataRozliczenia: "2027-06-30" }

  it("Dom, Tauron G11 2 000 kWh: ręczna arytmetyka (abonament dystrybucyjny 0, jakościowa 0,0358, OZE 6,40, kog. 3,41 zł/MWh)", () => {
    // sieć zm. 2000·0,2360 = 472; stała 12·8,98 = 107,76; mocowa 12·17,18 = 206,16; jakościowa 71,6; OZE 12,8; kog. 6,82; energia 1000
    const r = calculateRachunek(dom2027)
    expect(r.status).toBe("VALID")
    expect(r.warnings.map((w) => w.code)).not.toContain("SIEC-STAWKI-PO-WAZNOSCI")
    expect(kwota(r, "sieciowaZmienna")).toBeCloseTo(472, 9)
    expect(kwota(r, "sieciowaStala")).toBeCloseTo(107.76, 9)
    expect(kwota(r, "abonament")).toBe(0)
    expect(kwota(r, "mocowa")).toBeCloseTo(206.16, 9)
    expect(kwota(r, "jakosciowa")).toBeCloseTo(71.6, 9)
    expect(kwota(r, "oze")).toBeCloseTo(12.8, 9)
    expect(kwota(r, "kogeneracyjna")).toBeCloseTo(6.82, 9)
    expect(r.value.nettoZl).toBeCloseTo(1877.14, 9)
  })

  it("Firma C21 50 kW (> 16 kW): stawka jakościowa strefowa — bez stawki z faktury INCOMPLETE z wyjaśnieniem", () => {
    const r = calculateRachunek(firma2027)
    expect(r.status).toBe("INCOMPLETE")
    const kody = r.warnings.map((w) => w.code)
    expect(kody).toContain("SIEC-BRAK-JAKOSCIOWA")
    expect(kody).toContain("SIEC-JAKOSCIOWA-STREFOWA")
  })

  it("Firma C21 z jakościową z faktury 0,04: stała 12·50·35,24, mocowa 60 000 kWh × 0,1984 (najdłużej) z informacją", () => {
    const r = calculateRachunek({ ...firma2027, stawkiWlasne: { jakosciowaZlKwh: 0.04 } })
    expect(r.status).toBe("VALID")
    expect(kwota(r, "sieciowaStala")).toBeCloseTo(12 * 50 * 35.24, 9)
    expect(kwota(r, "sieciowaZmienna")).toBeCloseTo(100000 * 0.2874, 9)
    expect(kwota(r, "abonament")).toBe(0)
    expect(kwota(r, "mocowa")).toBeCloseTo(60000 * 0.1984, 9)
    expect(kwota(r, "jakosciowa")).toBeCloseTo(4000, 9)
    expect(r.warnings.map((w) => w.code)).toContain("SIEC-STAWKA-NAJDLUZEJ")
  })

  it("Firma C11 10 kW (≤ 16 kW): stawka jakościowa ryczałtowa 0,0358 z danych, bez strefowej", () => {
    const r = calculateRachunek({ ...firma2027, grupa: "C11", mocUmownaKw: 10, zuzycieStrefKwh: { calodobowa: 20000 }, energiaMocowaKwh: 12000 })
    expect(r.status).not.toBe("INCOMPLETE")
    expect(kwota(r, "jakosciowa")).toBeCloseTo(20000 * 0.0358, 9)
    expect(r.warnings.map((w) => w.code)).not.toContain("SIEC-JAKOSCIOWA-STREFOWA")
  })

  it("stawki 2026 liczą się jak wcześniej (jakościowa 0,0332 także dla C > 16 kW)", () => {
    const r = calculateRachunek(firma)
    expect(r.status).not.toBe("INCOMPLETE")
    expect(r.warnings.map((w) => w.code)).not.toContain("SIEC-JAKOSCIOWA-STREFOWA")
  })
})
