import { describe, expect, it } from "vitest"
import { calculateDoborPojemnosci } from "@/lib/core/modules/baterie/dobor-pojemnosci/calculator"
import { rekomendujNapiecieV } from "@/lib/core/modules/baterie/napiecie-systemowe/calculator"
import { calculateDoborMocyFalownika } from "@/lib/core/modules/okablowanie/dobor-mocy-falownika/calculator"
import { calculateKreatorSystemu } from "../calculator"
import type { KreatorSystemuInput } from "../input"

const PELNE: KreatorSystemuInput = {
  zapotrzebowanieDoboweKwh: 10,
  mocSzczytowaW: 1500,
  dniAutonomii: 2,
  dodPct: 80,
  sprawnoscFalownikaPct: 95,
  wspolczynnikJednoczesnosci: 0.7,
  napiecieWybraneV: null,
  uzyskPvKwhNaKwpDobe: 2,
  zapasPvPct: 20,
  mocPaneluWp: 400,
  dlugoscTrasyDcM: 3,
  temperaturaOtoczeniaC: 25,
  material: "Cu",
  sposobUlozenia: "swobodnie",
  dopuszczalnySpadekNapieciaPct: 3,
}

const kody = (r: ReturnType<typeof calculateKreatorSystemu>) => r.warnings.map((w) => w.code)

describe("kreator „Twój system” — łańcuch silników", () => {
  const r = calculateKreatorSystemu(PELNE)
  const v = r.value

  it("pojemność, falownik i napięcie są dokładnie wynikami silników własnych ekranów", () => {
    const poj = calculateDoborPojemnosci({ zapotrzebowanieDoboweKwh: 10, dniAutonomii: 2, sprawnoscFalownikaPct: 95, dodPct: 80 })
    expect(v.magazyn!.znamionowaKwh).toBe(poj.value.pojemnoscUzytecznaKwh)
    const fal = calculateDoborMocyFalownika({ mocSzczytowaW: 1500, mocPozornaVa: 0, wspolczynnikJednoczesnosci: 0.7, mocFalownikaWybranaW: 0 })
    expect(v.falownik!.zalecanaMocW).toBe(fal.value.mocFalownikaZalecanaW)
    expect(v.napiecie).toEqual({ rekomendowaneV: rekomendujNapiecieV(1500), uzyteV: 24 })
  })

  it("liczby przeliczone ręcznie: 10·2/(0,95·0,8) = 26,32 kWh nominalnych, 21,05 kWh użytecznych, 1096 Ah przy 24 V", () => {
    expect(v.magazyn!.znamionowaKwh).toBeCloseTo(26.3158, 3)
    expect(v.magazyn!.uzytecznaKwh).toBeCloseTo(21.0526, 3)
    expect(v.magazyn!.znamionowaAh).toBeCloseTo(1096.49, 1)
  })

  it("prąd DC = moc falownika / (U·η) = 2142,86 / (24·0,95) = 93,98 A, bezpiecznik ≥ 1,25 razy tyle", () => {
    expect(v.falownik!.pradDcMaksA).toBeCloseTo(93.985, 2)
    expect(v.bezpiecznikMinA).toBeCloseTo(93.985 * 1.25, 1)
  })

  it("PV: 10/0,95·1,2 = 12,63 kWh/dobę → 6,32 kWp → 16 paneli po 400 Wp = 6,4 kWp", () => {
    expect(v.pv!.potrzebnaKwhDobe).toBeCloseTo(12.6316, 3)
    expect(v.pv!.potrzebnaMocKwp).toBeCloseTo(6.3158, 3)
    expect(v.pv!.liczbaPaneli).toBe(16)
    expect(v.pv!.mocZainstalowanaKwp).toBeCloseTo(6.4, 6)
    expect(v.pv!.produkcjaKwhDobe).toBeCloseTo(12.8, 6)
  })

  it("nadwyżka PV i czas doładowania po dniach autonomii: (10·2/0,95) / (12,8 − 10/0,95) ≈ 9,26 doby", () => {
    expect(v.pv!.nadwyzkaKwhDobe).toBeCloseTo(2.2737, 3)
    expect(v.pv!.dniDoladowania).toBeCloseTo(9.2593, 3)
  })

  it("kabel główny DC: przekrój z silnika kabla, obciążalność nie mniejsza niż najmniejszy bezpiecznik", () => {
    expect(v.kabelDc!.przekrojMm2).toBe(25)
    expect(v.kabelDc!.obciazalnoscEfektywnaA).toBeGreaterThanOrEqual(v.bezpiecznikMinA!)
    expect(v.kabelDc!.spadekNapieciaPct).toBeLessThanOrEqual(3)
  })

  it("komplet danych bez ostrzeżeń silników → VALID, tylko informacja o zdolności wyłączania bezpiecznika", () => {
    expect(r.status).toBe("VALID")
    expect(kody(r)).toEqual(["KSYS-SPRAWDZ-AIC"])
  })

  it("liczba paneli nie zaokrągla w górę szumu zmiennoprzecinkowego (dokładnie 16 paneli = 16, nie 17)", () => {
    // 9,5/0,95 = 10 kWh/dobę × 1,28 = 12,8 → /2 = 6,4 kWp → /400 Wp = 16 dokładnie (w arytmetyce zmiennoprzecinkowej ≈ 16,000000000000004).
    const wejscie = { ...PELNE, zapotrzebowanieDoboweKwh: 9.5, zapasPvPct: 28 }
    const wynik = calculateKreatorSystemu(wejscie).value.pv!
    expect(wynik.potrzebnaMocKwp).toBeCloseTo(6.4, 6)
    expect(wynik.liczbaPaneli).toBe(16)
  })
})

describe("kreator — napięcie systemu", () => {
  it("przy 3000 W szczytu rekomendacja to 24 V, powyżej 3000 W 48 V, poniżej 1000 W 12 V (reguła doradcy, jedna funkcja)", () => {
    expect(rekomendujNapiecieV(999)).toBe(12)
    expect(rekomendujNapiecieV(1000)).toBe(24)
    expect(rekomendujNapiecieV(3000)).toBe(24)
    expect(rekomendujNapiecieV(3001)).toBe(48)
  })

  it("wybór niższego napięcia niż zalecane daje ostrzeżenie z prądem DC, wyższe nie", () => {
    const nizsze = calculateKreatorSystemu({ ...PELNE, mocSzczytowaW: 4000, napiecieWybraneV: 24 })
    expect(kody(nizsze)).toContain("KSYS-NAPIECIE-NIZSZE")
    expect(nizsze.status).toBe("VALID_WITH_WARNINGS")
    const wyzsze = calculateKreatorSystemu({ ...PELNE, mocSzczytowaW: 1500, napiecieWybraneV: 48 })
    expect(kody(wyzsze)).not.toContain("KSYS-NAPIECIE-NIZSZE")
    expect(wyzsze.value.napiecie).toEqual({ rekomendowaneV: 24, uzyteV: 48 })
    // ten sam falownik przy dwukrotnie wyższym napięciu: prąd DC o połowę mniejszy
    expect(wyzsze.value.falownik!.pradDcMaksA).toBeCloseTo(calculateKreatorSystemu(PELNE).value.falownik!.pradDcMaksA / 2, 6)
  })

  it("prąd poza tabelą kabli (235 A przy 24 V) → 🔴 z silnika kabla, brak przekroju i podpowiedź wyższego napięcia", () => {
    const r = calculateKreatorSystemu({ ...PELNE, mocSzczytowaW: 3000 })
    expect(r.value.kabelDc).toBeNull()
    expect(kody(r)).toContain("BRAK-PASUJACEGO-PRZEKROJU")
    expect(kody(r)).toContain("KSYS-KABEL-WYZSZE-NAPIECIE")
    expect(r.warnings.find((w) => w.code === "KSYS-KABEL-WYZSZE-NAPIECIE")!.params).toEqual({ napiecie: 48 })
    expect(r.status).toBe("VALID_WITH_WARNINGS")
  })
})

describe("kreator — brakujące kroki i zakresy", () => {
  it("bez zapotrzebowania (albo szczytu, dni, DoD, sprawności) nic nie da się dobrać → INCOMPLETE z pustym wynikiem", () => {
    for (const pole of ["zapotrzebowanieDoboweKwh", "mocSzczytowaW", "dniAutonomii", "dodPct", "sprawnoscFalownikaPct", "wspolczynnikJednoczesnosci"] as const) {
      const r = calculateKreatorSystemu({ ...PELNE, [pole]: null })
      expect(r.status, pole).toBe("INCOMPLETE")
      expect(r.value.magazyn).toBeNull()
      expect(r.warnings).toEqual([])
    }
    expect(calculateKreatorSystemu({ ...PELNE, dodPct: 0 }).status).toBe("INCOMPLETE")
  })

  it("bez kroku PV werdykt nie jest zielony: magazyn, falownik i kabel policzone, PV null, ostrzeżenie o braku kroku", () => {
    const r = calculateKreatorSystemu({ ...PELNE, uzyskPvKwhNaKwpDobe: null })
    expect(r.value.pv).toBeNull()
    expect(r.value.magazyn).not.toBeNull()
    expect(r.value.kabelDc).not.toBeNull()
    expect(kody(r)).toContain("KSYS-BRAK-PV")
    expect(r.status).toBe("VALID_WITH_WARNINGS")
    expect(calculateKreatorSystemu({ ...PELNE, mocPaneluWp: null }).value.pv).toBeNull()
  })

  it("bez kroku instalacji: PV i magazyn policzone, kabel null, ostrzeżenie o braku kroku", () => {
    for (const pole of ["dlugoscTrasyDcM", "temperaturaOtoczeniaC", "dopuszczalnySpadekNapieciaPct"] as const) {
      const r = calculateKreatorSystemu({ ...PELNE, [pole]: null })
      expect(r.value.kabelDc, pole).toBeNull()
      expect(r.value.pv, pole).not.toBeNull()
      expect(kody(r), pole).toContain("KSYS-BRAK-KABLA")
    }
  })

  it("temperatura 0 °C to wpisana wartość (nie „brak”): krok instalacji jest uznany, a poza tabelą normy odpowiada silnik kabla", () => {
    const r = calculateKreatorSystemu({ ...PELNE, temperaturaOtoczeniaC: 0 })
    expect(kody(r)).not.toContain("KSYS-BRAK-KABLA")
    expect(kody(r)).toContain("TEMPERATURA-POZA-ZAKRESEM")
    expect(r.value.kabelDc).toBeNull()
  })

  it("zapas PV 0 % i panele równo na zużycie → brak nadwyżki: ostrzeżenie i brak czasu doładowania", () => {
    // 3,8/0,95 = 4 kWh/dobę, uzysk 2 → 2 kWp = dokładnie 5 paneli po 400 Wp → produkcja równa zużyciu, nadwyżki nie ma
    const r = calculateKreatorSystemu({ ...PELNE, zapotrzebowanieDoboweKwh: 3.8, zapasPvPct: 0 })
    expect(r.value.pv!.liczbaPaneli).toBe(5)
    expect(r.value.pv!.nadwyzkaKwhDobe).toBeNull()
    expect(r.value.pv!.dniDoladowania).toBeNull()
    expect(kody(r)).toContain("KSYS-PV-BEZ-ZAPASU")
    expect(r.status).toBe("VALID_WITH_WARNINGS")
  })

  it("wartość ujemna albo absurdalna → INVALID_INPUT i 🔴 walidacyjny z nazwą pola", () => {
    const ujemna = calculateKreatorSystemu({ ...PELNE, zapotrzebowanieDoboweKwh: -1 })
    expect(ujemna.status).toBe("INVALID_INPUT")
    expect(ujemna.warnings[0]).toMatchObject({ code: "KSYS-POZA-ZAKRESEM", level: "critical", field: "zapotrzebowanieDoboweKwh" })
    expect(ujemna.value.magazyn).toBeNull()
    expect(calculateKreatorSystemu({ ...PELNE, dodPct: 101 }).status).toBe("INVALID_INPUT")
    expect(calculateKreatorSystemu({ ...PELNE, temperaturaOtoczeniaC: -61 }).status).toBe("INVALID_INPUT")
    expect(calculateKreatorSystemu({ ...PELNE, temperaturaOtoczeniaC: -40 }).status).not.toBe("INVALID_INPUT")
    expect(calculateKreatorSystemu({ ...PELNE, uzyskPvKwhNaKwpDobe: Number.NaN }).status).toBe("INVALID_INPUT")
  })

  it("więcej dni autonomii = proporcjonalnie większy magazyn, PV bez zmian (autonomia dotyczy tylko baterii)", () => {
    const a = calculateKreatorSystemu(PELNE).value
    const b = calculateKreatorSystemu({ ...PELNE, dniAutonomii: 4 }).value
    expect(b.magazyn!.znamionowaKwh).toBeCloseTo(a.magazyn!.znamionowaKwh * 2, 9)
    expect(b.pv!.liczbaPaneli).toBe(a.pv!.liczbaPaneli)
    expect(b.pv!.dniDoladowania).toBeCloseTo(a.pv!.dniDoladowania! * 2, 9)
  })
})
