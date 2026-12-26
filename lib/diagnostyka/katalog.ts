/**
 * Closed catalogue of stable identifiers (docs/standards/21-diagnostyka-awarii.md, 21.3).
 * The only source of values the diagnostics may record or send. An identifier is created here, in a reviewed
 * change, never at run time from data — a free-form string could smuggle personal data into a report.
 * Screens come from the routes (`ekrany.generated.ts`, `pnpm diagnostyka:napraw`); the rest is listed by hand.
 */
import { EKRANY_Z_TRAS } from "./ekrany.generated"
import type { KatalogIdentyfikatorow } from "./typy"

export const APP_ID = "inzynier-offgrid-pro"

/** Screens that are not a route of their own. */
export const EKRAN_NIEZNANY = "nieznany-ekran"
export const EKRAN_ODZYSKANIE_PRACY = "odzyskanie-pracy"

export const EKRANY = [...EKRANY_Z_TRAS.map((e) => e.id), EKRAN_NIEZNANY, EKRAN_ODZYSKANIE_PRACY] as const

/** User actions. Empty until a first action is instrumented (a dead entry would fail the catalogue review). */
export const CZYNNOSCI = [] as const

/** Names of the app's own network calls (never a URL, 21.3). The diagnostics endpoint itself is not recorded (no loops). */
export const ENDPOINTY = ["api.pvgis.tmy", "api.pvgis.seriescalc", "api.odczyt-karty"] as const

export const WYDRUKI = [] as const

export const KODY_BLEDOW = {
  niezlapanyWyjatek: "app.niezlapany-wyjatek",
  odrzuconaObietnica: "app.odrzucona-obietnica",
  bladRenderowania: "app.blad-renderowania",
  przekroczonyLimitMagazynu: "storage.przekroczony-limit",
  brakOdpowiedzi: "net.brak-odpowiedzi",
} as const

export type KodBledu = (typeof KODY_BLEDOW)[keyof typeof KODY_BLEDOW]
export type EkranId = (typeof EKRANY)[number]
export type EndpointId = (typeof ENDPOINTY)[number]

export const KATALOG: KatalogIdentyfikatorow = {
  appId: APP_ID,
  screens: EKRANY,
  actions: CZYNNOSCI,
  endpoints: ENDPOINTY,
  prints: WYDRUKI,
  errorCodes: Object.values(KODY_BLEDOW),
}

const DYNAMICZNE = EKRANY_Z_TRAS.map((e) => ({
  id: e.id,
  wzorzec: new RegExp(`^${e.trasa.replace(/\[[^/]+\]/g, "[^/]+")}$`),
  dynamiczna: e.trasa.includes("["),
}))

/** Screen identifier of a pathname; a path outside the catalogue (404, a new route not yet generated) is `nieznany-ekran`. */
export function ekranZeSciezki(sciezka: string): EkranId {
  const czysta = sciezka.length > 1 ? sciezka.replace(/\/+$/, "") : sciezka
  // exact (static) routes first, so `/moduly/nowy` could never be taken for `/moduly/[id]` if both existed
  const trafienie = DYNAMICZNE.find((e) => !e.dynamiczna && e.wzorzec.test(czysta)) ?? DYNAMICZNE.find((e) => e.dynamiczna && e.wzorzec.test(czysta))
  return (trafienie?.id as EkranId | undefined) ?? EKRAN_NIEZNANY
}
