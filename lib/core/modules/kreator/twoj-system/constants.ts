export const NAPIECIA_SYSTEMU = [12, 24, 48] as const
export type NapiecieSystemu = (typeof NAPIECIA_SYSTEMU)[number]

/** The four wizard steps that need input; the fifth (the verdict) only reads. */
export const KROKI_KREATORA = ["zuzycie", "magazyn", "pv", "instalacja"] as const
export type KrokKreatora = (typeof KROKI_KREATORA)[number]

/**
 * Plausibility ranges of the fields: a value outside them is a typo or another unit (kWh instead of Wh), not a design value.
 * They are NOT engineering limits — nothing in the verdict depends on them (hence validation, not a hard stop).
 */
export const ZAKRESY = {
  zapotrzebowanieDoboweKwh: { max: 1000, jednostka: "kWh" },
  mocSzczytowaW: { max: 200_000, jednostka: "W" },
  dniAutonomii: { max: 30, jednostka: "" },
  dodPct: { max: 100, jednostka: "%" },
  sprawnoscFalownikaPct: { max: 100, jednostka: "%" },
  wspolczynnikJednoczesnosci: { max: 1, jednostka: "" },
  uzyskPvKwhNaKwpDobe: { max: 10, jednostka: "kWh/kWp" },
  zapasPvPct: { max: 500, jednostka: "%" },
  mocPaneluWp: { max: 1500, jednostka: "Wp" },
  dlugoscTrasyDcM: { max: 500, jednostka: "m" },
  temperaturaOtoczeniaC: { min: -60, max: 90, jednostka: "°C" },
  dopuszczalnySpadekNapieciaPct: { max: 20, jednostka: "%" },
} as const

/** Tolerance of the round-up — a quotient of 12.0000000001 from floating-point arithmetic is 12 panels, not 13. */
export const BLAD_ZAOKRAGLENIA = 1e-9
