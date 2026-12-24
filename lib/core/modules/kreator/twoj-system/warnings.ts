import type { Warning } from "@/lib/core/calc-result"
import type { KrokKreatora, ZAKRESY } from "./constants"

/** A numeric field of the wizard (the keys of the plausibility ranges). */
export type PoleLiczbowe = keyof typeof ZAKRESY

/** Translation key of a field name (`lib/i18n/dictionary-*.ts`), passed as `poleKey`. */
export const KLUCZ_POLA: Record<PoleLiczbowe, string> = {
  zapotrzebowanieDoboweKwh: "KSYS-POLE-ZAPOTRZEBOWANIE",
  mocSzczytowaW: "KSYS-POLE-MOC-SZCZYTOWA",
  dniAutonomii: "KSYS-POLE-DNI-AUTONOMII",
  dodPct: "KSYS-POLE-DOD",
  sprawnoscFalownikaPct: "KSYS-POLE-SPRAWNOSC",
  wspolczynnikJednoczesnosci: "KSYS-POLE-JEDNOCZESNOSC",
  uzyskPvKwhNaKwpDobe: "KSYS-POLE-UZYSK-PV",
  zapasPvPct: "KSYS-POLE-ZAPAS-PV",
  mocPaneluWp: "KSYS-POLE-MOC-PANELU",
  dlugoscTrasyDcM: "KSYS-POLE-DLUGOSC-TRASY",
  temperaturaOtoczeniaC: "KSYS-POLE-TEMPERATURA",
  dopuszczalnySpadekNapieciaPct: "KSYS-POLE-SPADEK",
}

/** Form validation: a value outside its plausible range (negative, or far too large for the unit). */
export function pozaZakresem(pole: PoleLiczbowe, wartosc: number, zakres: string): Warning {
  return {
    code: "KSYS-POZA-ZAKRESEM",
    level: "critical",
    i18nKey: "KSYS-POZA-ZAKRESEM",
    params: { poleKey: KLUCZ_POLA[pole], zakres },
    technicalMessage: `${pole} = ${wartosc} poza zakresem ${zakres}`,
    field: pole,
  }
}

const KLUCZ_KROKU: Record<KrokKreatora, string> = {
  zuzycie: "KSYS-KROK-ZUZYCIE",
  magazyn: "KSYS-KROK-MAGAZYN",
  pv: "KSYS-KROK-PV",
  instalacja: "KSYS-KROK-INSTALACJA",
}

/** A step is not filled in: its part of the verdict is missing, so the verdict as a whole cannot be green. */
export function brakKroku(krok: KrokKreatora, kod: string): Warning {
  return {
    code: kod,
    level: "warning",
    i18nKey: kod,
    params: { krokKey: KLUCZ_KROKU[krok] },
    technicalMessage: `krok „${krok}” niewypełniony — brak jego części werdyktu`,
  }
}

export const brakPv = (): Warning => brakKroku("pv", "KSYS-BRAK-PV")
export const brakInstalacji = (): Warning => brakKroku("instalacja", "KSYS-BRAK-KABLA")

/** The user chose a system voltage below the advisor's recommendation for the peak power. */
export function napiecieNizszeNizZalecane(wybraneV: number, zalecaneV: number, pradDcA: number): Warning {
  return {
    code: "KSYS-NAPIECIE-NIZSZE",
    level: "warning",
    i18nKey: "KSYS-NAPIECIE-NIZSZE",
    params: { wybrane: wybraneV, zalecane: zalecaneV, prad: Math.round(pradDcA) },
    technicalMessage: `napiecieWybraneV = ${wybraneV} < zalecane ${zalecaneV}; prąd DC ${pradDcA.toFixed(0)} A`,
    field: "napiecieWybraneV",
  }
}

/** No extra PV: after the autonomy days the battery recharges only as fast as PV beats the demand — here, not at all. */
export function pvBezZapasu(): Warning {
  return {
    code: "KSYS-PV-BEZ-ZAPASU",
    level: "warning",
    i18nKey: "KSYS-PV-BEZ-ZAPASU",
    technicalMessage: "zapasPvPct = 0 i liczba paneli bez nadwyżki — po dniach bez słońca bateria nie wraca do pełna, bo cała produkcja idzie na bieżące zużycie",
    field: "zapasPvPct",
  }
}

/** The fuse breaking capacity depends on the battery's short-circuit current, which this wizard does not know. */
export function sprawdzZdolnoscWylaczania(pradBezpiecznikaA: number): Warning {
  return {
    code: "KSYS-SPRAWDZ-AIC",
    level: "info",
    i18nKey: "KSYS-SPRAWDZ-AIC",
    params: { prad: Math.ceil(pradBezpiecznikaA) },
    technicalMessage: `bezpiecznik ≥ ${pradBezpiecznikaA.toFixed(0)} A; zdolność wyłączania > prąd zwarciowy baterii — niesprawdzona`,
  }
}

/** No standard cable fits the DC current at this voltage: the same power at the next system voltage draws a smaller current. */
export function sprobujWyzszeNapiecie(wyzszeV: number): Warning {
  return {
    code: "KSYS-KABEL-WYZSZE-NAPIECIE",
    level: "info",
    i18nKey: "KSYS-KABEL-WYZSZE-NAPIECIE",
    params: { napiecie: wyzszeV },
    technicalMessage: `brak przekroju z tabeli dla tego prądu — przy ${wyzszeV} V ten sam układ ma mniejszy prąd`,
  }
}
