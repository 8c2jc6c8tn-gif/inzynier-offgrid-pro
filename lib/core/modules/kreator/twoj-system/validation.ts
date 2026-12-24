import type { Warning } from "@/lib/core/calc-result"
import { ZAKRESY } from "./constants"
import type { KreatorSystemuInput } from "./input"
import { pozaZakresem } from "./warnings"

const POLA_LICZBOWE = [
  "zapotrzebowanieDoboweKwh",
  "mocSzczytowaW",
  "dniAutonomii",
  "dodPct",
  "sprawnoscFalownikaPct",
  "wspolczynnikJednoczesnosci",
  "uzyskPvKwhNaKwpDobe",
  "zapasPvPct",
  "mocPaneluWp",
  "dlugoscTrasyDcM",
  "temperaturaOtoczeniaC",
  "dopuszczalnySpadekNapieciaPct",
] as const satisfies readonly (keyof typeof ZAKRESY)[]

/** 0 (and an empty field) means „not entered” on every single screen of the app, so only negative values and too large ones are errors. */
export function validateInput(input: KreatorSystemuInput): { errors: Warning[] } {
  const errors: Warning[] = []
  for (const pole of POLA_LICZBOWE) {
    const v = input[pole]
    if (v === null) continue
    const z: { min?: number; max: number } = ZAKRESY[pole]
    const dol = z.min ?? 0
    if (!Number.isFinite(v) || v < dol || v > z.max) errors.push(pozaZakresem(pole, v, `${dol}…${z.max} ${ZAKRESY[pole].jednostka}`.trim()))
  }
  return { errors }
}
