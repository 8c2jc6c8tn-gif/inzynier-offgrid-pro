import type { Assumption, CalcResult, Warning } from "@/lib/core/calc-result"
import { calculateDoborPojemnosci } from "@/lib/core/modules/baterie/dobor-pojemnosci/calculator"
import { rekomendujNapiecieV } from "@/lib/core/modules/baterie/napiecie-systemowe/calculator"
import { calculateDoborMocyFalownika } from "@/lib/core/modules/okablowanie/dobor-mocy-falownika/calculator"
import { calculateDoborBezpiecznikaRozlacznika } from "@/lib/core/modules/okablowanie/dobor-bezpiecznika-rozlacznika/calculator"
import { calculateDoborPrzekrojuKabla } from "@/lib/core/modules/okablowanie/dobor-przekroju-kabla/calculator"
import { BLAD_ZAOKRAGLENIA, NAPIECIA_SYSTEMU, type NapiecieSystemu } from "./constants"
import type { KreatorSystemuInput } from "./input"
import { validateInput } from "./validation"
import { brakInstalacji, brakPv, napiecieNizszeNizZalecane, pvBezZapasu, sprawdzZdolnoscWylaczania, sprobujWyzszeNapiecie } from "./warnings"

export const CALCULATOR_VERSION = "1.0.0"

export type MagazynWyniku = {
  /** Capacity to buy [kWh] — the nameplate one: `E·d / (η·DoD)` of the battery screen. */
  znamionowaKwh: number
  /** Energy the battery gives within the allowed depth of discharge [kWh]: `znamionowa · DoD`. */
  uzytecznaKwh: number
  /** The nameplate capacity at the system voltage [Ah]. */
  znamionowaAh: number
}

export type PvWyniku = {
  /** Energy PV has to deliver in the design month [kWh/day]: demand ÷ inverter efficiency, plus the extra. */
  potrzebnaKwhDobe: number
  /** Power needed [kWp] and the panels that give it. */
  potrzebnaMocKwp: number
  liczbaPaneli: number
  /** Power of the whole array [kWp] and its yield in the design month [kWh/day]. */
  mocZainstalowanaKwp: number
  produkcjaKwhDobe: number
  /** Surplus over the demand [kWh/day]; `null` = no surplus (it never recharges the battery). */
  nadwyzkaKwhDobe: number | null
  /** Days of that surplus to refill the energy used during the autonomy days; `null` = no surplus. */
  dniDoladowania: number | null
}

export type KabelWyniku = {
  /** The cross-section found [mm²]; 0 = no standard one fits (the sub-engine warns). */
  przekrojMm2: number
  spadekNapieciaPct: number
  obciazalnoscEfektywnaA: number
}

export type KreatorSystemuResult = {
  napiecie: { rekomendowaneV: NapiecieSystemu; uzyteV: NapiecieSystemu } | null
  magazyn: MagazynWyniku | null
  falownik: { zalecanaMocW: number; pradDcMaksA: number } | null
  /** Smallest fuse for the main DC run [A] (1.25 × the inverter's DC current — the product rule of the fuse screen). */
  bezpiecznikMinA: number | null
  pv: PvWyniku | null
  kabelDc: KabelWyniku | null
}

const FORMULA =
  "C = \\dfrac{E \\cdot d}{\\eta \\cdot DoD} \\;;\\; P_{inv} = \\dfrac{P_{szczyt}}{w} \\;;\\; I_{DC} = \\dfrac{P_{inv}}{U \\cdot \\eta} \\;;\\; P_{PV} = \\dfrac{E \\,/\\, \\eta \\cdot (1 + z)}{Y}"

const dodatnia = (v: number | null): v is number => v !== null && v > 0

function pustyWynik(): KreatorSystemuResult {
  return { napiecie: null, magazyn: null, falownik: null, bezpiecznikMinA: null, pv: null, kabelDc: null }
}

/**
 * „Twój system w 10 minut”: demand → battery → inverter → voltage → PV → main DC fuse and cable, each from the engine of its own screen
 * (`dobor-pojemnosci`, `dobor-mocy-falownika`, `napiecie-systemowe`, `dobor-bezpiecznika-rozlacznika`, `dobor-przekroju-kabla`). Only the PV
 * line is new here: panels = ⌈ (E / η · (1 + extra)) / yield / panel power ⌉, with the yield of the design month typed by the user.
 *
 * Status: `INVALID_INPUT` for a value outside its plausible range, `INCOMPLETE` while the demand, the peak power or the battery fields are
 * missing (nothing can be sized), `VALID_WITH_WARNINGS` when a step is missing or a sub-engine warns, `VALID` only when all four steps
 * are filled in and nothing warns. The cable is sized for the FUSE current (cable ≥ fuse ≥ load), which is the cautious reading.
 */
export function calculateKreatorSystemu(input: KreatorSystemuInput): CalcResult<KreatorSystemuResult> {
  const { errors } = validateInput(input)
  const inputs: Record<string, number> = {}
  for (const [k, v] of Object.entries(input)) if (typeof v === "number") inputs[k] = v
  const wynik = (status: CalcResult<KreatorSystemuResult>["status"], value: KreatorSystemuResult, warnings: Warning[], assumptions: Assumption[] = []) => ({
    value,
    unit: "kWh",
    status,
    formula: FORMULA,
    inputs,
    assumptions,
    warnings,
    calculatorVersion: CALCULATOR_VERSION,
  })

  if (errors.length > 0) return wynik("INVALID_INPUT", pustyWynik(), errors)

  const { zapotrzebowanieDoboweKwh: e, mocSzczytowaW: pSzczyt, dniAutonomii: d, dodPct, sprawnoscFalownikaPct: eta, wspolczynnikJednoczesnosci: w } = input
  if (!dodatnia(e) || !dodatnia(pSzczyt) || !dodatnia(d) || !dodatnia(dodPct) || !dodatnia(eta) || !dodatnia(w)) {
    return wynik("INCOMPLETE", pustyWynik(), [])
  }

  const warnings: Warning[] = []
  const assumptions: Assumption[] = [{ kod: "KSYS-ZAL-POJEMNOSC-ZNAMIONOWA" }, { kod: "KSYS-ZAL-FALOWNIK-MOC-CIAGLA" }]

  // Battery — the engine of „Dobór pojemności baterii”.
  const pojemnosc = calculateDoborPojemnosci({ zapotrzebowanieDoboweKwh: e, dniAutonomii: d, sprawnoscFalownikaPct: eta, dodPct })
  const znamionowaKwh = pojemnosc.value.pojemnoscUzytecznaKwh

  // Inverter and voltage — „Dobór mocy falownika” and the advisor's voltage rule.
  const falownik = calculateDoborMocyFalownika({ mocSzczytowaW: pSzczyt, mocPozornaVa: 0, wspolczynnikJednoczesnosci: w, mocFalownikaWybranaW: 0 })
  const mocFalownikaW = falownik.value.mocFalownikaZalecanaW
  const rekomendowaneV = rekomendujNapiecieV(pSzczyt)
  const uzyteV: NapiecieSystemu = input.napiecieWybraneV ?? rekomendowaneV
  const pradDcMaksA = mocFalownikaW / (uzyteV * (eta / 100))
  if (uzyteV < rekomendowaneV) warnings.push(napiecieNizszeNizZalecane(uzyteV, rekomendowaneV, pradDcMaksA))

  // Fuse of the main DC run — „Dobór bezpieczników i rozłączników” (without the short-circuit current: the AIC stays unchecked).
  const bezpiecznik = calculateDoborBezpiecznikaRozlacznika({ pradZnamionowyA: pradDcMaksA, pradZwarciowyA: 0, aicBezpiecznikaA: 0 })
  const bezpiecznikMinA = bezpiecznik.value.pradBezpiecznikaZalecanyA
  warnings.push(sprawdzZdolnoscWylaczania(bezpiecznikMinA))

  // PV — the only formula of the wizard.
  let pv: PvWyniku | null = null
  const zapasPct = input.zapasPvPct ?? 0
  if (dodatnia(input.uzyskPvKwhNaKwpDobe) && dodatnia(input.mocPaneluWp)) {
    const potrzebnaKwhDobe = (e / (eta / 100)) * (1 + zapasPct / 100)
    const potrzebnaMocKwp = potrzebnaKwhDobe / input.uzyskPvKwhNaKwpDobe
    const liczbaPaneli = Math.ceil((potrzebnaMocKwp * 1000) / input.mocPaneluWp - BLAD_ZAOKRAGLENIA)
    const mocZainstalowanaKwp = (liczbaPaneli * input.mocPaneluWp) / 1000
    const produkcjaKwhDobe = mocZainstalowanaKwp * input.uzyskPvKwhNaKwpDobe
    const biezaceKwhDobe = e / (eta / 100)
    const nadwyzka = produkcjaKwhDobe - biezaceKwhDobe
    const maNadwyzke = nadwyzka > BLAD_ZAOKRAGLENIA
    pv = {
      potrzebnaKwhDobe,
      potrzebnaMocKwp,
      liczbaPaneli,
      mocZainstalowanaKwp,
      produkcjaKwhDobe,
      nadwyzkaKwhDobe: maNadwyzke ? nadwyzka : null,
      dniDoladowania: maNadwyzke ? ((e * d) / (eta / 100)) / nadwyzka : null,
    }
    if (!maNadwyzke) warnings.push(pvBezZapasu())
    assumptions.push({ kod: "KSYS-ZAL-PV-MIESIAC-PROJEKTOWY" }, { kod: "KSYS-ZAL-BEZ-STRAT-LADOWANIA" })
  } else {
    warnings.push(brakPv())
  }

  // Main DC cable — „Dobór przekroju kabla”, for the fuse current.
  let kabelDc: KabelWyniku | null = null
  if (dodatnia(input.dlugoscTrasyDcM) && input.temperaturaOtoczeniaC !== null && dodatnia(input.dopuszczalnySpadekNapieciaPct)) {
    const kabel = calculateDoborPrzekrojuKabla({
      pradA: bezpiecznikMinA,
      napiecieV: uzyteV,
      dlugoscTrasyM: input.dlugoscTrasyDcM,
      material: input.material,
      sposobUlozenia: input.sposobUlozenia,
      temperaturaOtoczeniaC: input.temperaturaOtoczeniaC,
      liczbaKabliWWiazce: 1,
      dopuszczalnySpadekNapieciaPct: input.dopuszczalnySpadekNapieciaPct,
      sprawdzanyPrzekrojMm2: null,
    })
    kabelDc = { przekrojMm2: kabel.value.przekrojMm2, spadekNapieciaPct: kabel.value.spadekNapieciaPct, obciazalnoscEfektywnaA: kabel.value.obciazalnoscEfektywnaA }
    // The cable engine's own warnings (no standard cross-section fits, ambient out of the table range…) reach the verdict as they are.
    // Only its „thin margin” note is left out: the cable is sized for the SMALLEST fuse, so the margin to that fuse is thin by construction
    // (the assumption `KSYS-ZAL-KABEL-NA-BEZPIECZNIK` says what to do once a real fuse rating is chosen).
    warnings.push(...kabel.warnings.filter((x) => x.level !== "info" && x.code !== "PRZEKROJ-NA-GRANICY"))
    if (kabel.status === "OUT_OF_SCOPE" || kabel.status === "INVALID_INPUT") {
      kabelDc = null
      const wyzsze = NAPIECIA_SYSTEMU.find((v) => v > uzyteV)
      if (kabel.warnings.some((x) => x.code === "BRAK-PASUJACEGO-PRZEKROJU") && wyzsze !== undefined) warnings.push(sprobujWyzszeNapiecie(wyzsze))
    }
    assumptions.push({ kod: "KSYS-ZAL-KABEL-NA-BEZPIECZNIK" })
  } else {
    warnings.push(brakInstalacji())
  }

  const value: KreatorSystemuResult = {
    napiecie: { rekomendowaneV, uzyteV },
    magazyn: {
      znamionowaKwh,
      uzytecznaKwh: znamionowaKwh * (dodPct / 100),
      znamionowaAh: (znamionowaKwh * 1000) / uzyteV,
    },
    falownik: { zalecanaMocW: mocFalownikaW, pradDcMaksA },
    bezpiecznikMinA,
    pv,
    kabelDc,
  }
  const status = warnings.some((x) => x.level !== "info") ? "VALID_WITH_WARNINGS" : "VALID"
  return wynik(status, value, warnings, assumptions)
}
