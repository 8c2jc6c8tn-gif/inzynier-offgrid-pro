/**
 * „Twój system w 10 minut” — one wizard that chains the engines the app already has (battery capacity, inverter power, system
 * voltage, main DC fuse and cable) into one verdict page (analysis `co-brakuje-do-przewagi-rynkowej-2026-11-04.md`, point 3).
 * The wizard has no formulas of its own beyond the PV sizing line; every other number comes from the engine of its own screen.
 *
 * A field is `null` while it is not entered (0 counts as not entered too, as on the single screens). Nothing is guessed: the
 * PV yield of the worst month is typed by the user (a weather-data source is a separate, later input — see `README` of the
 * chapter in `docs/memory.md`).
 */
import type { Material, SposobUlozenia } from "@/lib/core/modules/okablowanie/dobor-przekroju-kabla/constants"
import type { NapiecieSystemu } from "./constants"

export type KreatorSystemuInput = {
  // Step 1 — what the site uses.
  /** Daily energy demand [kWh/day] — the design month's figure (the worst one for a year-round system). */
  zapotrzebowanieDoboweKwh: number | null
  /** Peak power of the loads running together [W]. */
  mocSzczytowaW: number | null

  // Step 2 — storage and inverter.
  /** Days the system has to run on the battery alone. */
  dniAutonomii: number | null
  /** Depth of discharge the battery is allowed to use [%]. */
  dodPct: number | null
  /** Inverter efficiency [%]. */
  sprawnoscFalownikaPct: number | null
  /** Simultaneity factor of the inverter sizing screen (0, 1]. */
  wspolczynnikJednoczesnosci: number | null
  /** System voltage chosen by the user; `null` = take the advisor's recommendation. */
  napiecieWybraneV: NapiecieSystemu | null

  // Step 3 — PV.
  /** Specific yield of the design month [kWh per kWp per day], performance ratio already included — typed by the user. */
  uzyskPvKwhNaKwpDobe: number | null
  /** Extra PV on top of the demand, so the battery can recharge after cloudy days [%]; 0 = none. */
  zapasPvPct: number | null
  /** Power of one panel [Wp]. */
  mocPaneluWp: number | null

  // Step 4 — the main DC run (battery ↔ inverter).
  /** One-way length of the main DC cable [m]. */
  dlugoscTrasyDcM: number | null
  /** Ambient temperature along the cable run [°C]. */
  temperaturaOtoczeniaC: number | null
  material: Material
  sposobUlozenia: SposobUlozenia
  /** Allowed voltage drop on the main DC run [%]. */
  dopuszczalnySpadekNapieciaPct: number | null
}
