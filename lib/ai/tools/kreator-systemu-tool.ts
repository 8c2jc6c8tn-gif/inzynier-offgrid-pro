/**
 * Narzędzie AI (9.3) dla kreatora „Twój system w 10 minut” (`kreator/twoj-system`). `operationType: 'read'`. Łączy silniki doboru pojemności,
 * falownika, napięcia, bezpiecznika i kabla w jeden wstępny dobór; uzysk PV miesiąca projektowego podaje user (kreator nie zna danych pogodowych).
 */
import { z } from "zod"
import { STATUSY } from "@/lib/core/calc-result"
import { calculateKreatorSystemu } from "@/lib/core/modules/kreator/twoj-system/calculator"
import { NAPIECIA_SYSTEMU } from "@/lib/core/modules/kreator/twoj-system/constants"
import type { AiToolDefinition } from "../types"
import { tekstyOstrzezen, tekstyZalozen } from "./teksty-wyniku"

export const KreatorSystemuToolInput = z.object({
  zapotrzebowanieDoboweKwh: z.number().describe("Zużycie energii na dobę [kWh] — od usera (miesiąc, pod który projektuje)"),
  mocSzczytowaW: z.number().describe("Moc szczytowa odbiorników pracujących jednocześnie [W] — od usera"),
  dniAutonomii: z.number().describe("Ile dni system ma pracować wyłącznie z baterii — od usera"),
  dodPct: z.number().describe("Głębokość rozładowania DoD [%] — od usera lub z karty baterii"),
  sprawnoscFalownikaPct: z.number().describe("Sprawność falownika [%] — od usera lub z karty falownika"),
  wspolczynnikJednoczesnosci: z.number().describe("Współczynnik jednoczesności (0–1], zwykle 0,7 — margines falownika na rozruchy"),
  napiecieWybraneV: z.union([z.literal(12), z.literal(24), z.literal(48)]).nullable().describe(`Napięcie systemu wybrane przez usera (${NAPIECIA_SYSTEMU.join("/")} V); null = zalecenie doradcy`),
  uzyskPvKwhNaKwpDobe: z.number().nullable().describe("Uzysk 1 kWp w miesiącu projektowym [kWh/kWp/dobę] z już uwzględnionym PR — od usera (np. z PVGIS); null = bez paneli"),
  zapasPvPct: z.number().nullable().describe("Zapas mocy PV ponad bieżące zużycie [%]; 0 lub null = brak"),
  mocPaneluWp: z.number().nullable().describe("Moc jednego panelu [Wp]; null = bez paneli"),
  dlugoscTrasyDcM: z.number().nullable().describe("Długość kabla głównego DC bateria–falownik w jedną stronę [m]; null = bez kabla"),
  temperaturaOtoczeniaC: z.number().nullable().describe("Temperatura otoczenia kabla [°C] (tablica normy 10–60 °C); null = bez kabla"),
  material: z.enum(["Cu", "Al"]).describe("Materiał przewodnika"),
  sposobUlozenia: z.enum(["swobodnie", "w_peszlu", "w_ziemi", "w_wiazce"]).describe("Sposób ułożenia kabla"),
  dopuszczalnySpadekNapieciaPct: z.number().nullable().describe("Dopuszczalny spadek napięcia na kablu DC [%], zwykle 3; null = bez kabla"),
})
export type KreatorSystemuToolInputT = z.infer<typeof KreatorSystemuToolInput>

export const KreatorSystemuToolOutput = z.object({
  status: z.enum(STATUSY),
  napiecieV: z.number().nullable(),
  magazynZnamionowyKwh: z.number().nullable(),
  magazynUzytecznyKwh: z.number().nullable(),
  magazynZnamionowyAh: z.number().nullable(),
  falownikMinW: z.number().nullable(),
  pradDcMaksA: z.number().nullable(),
  bezpiecznikMinA: z.number().nullable(),
  liczbaPaneli: z.number().nullable(),
  mocPvKwp: z.number().nullable(),
  dniDoladowania: z.number().nullable().describe("Dób nadwyżką PV na odrobienie dni autonomii; null = brak nadwyżki albo bez paneli"),
  przekrojKablaMm2: z.number().nullable(),
  spadekNapieciaPct: z.number().nullable(),
  ostrzezenia: z.array(z.string()),
  zalozenia: z.array(z.string()),
  wersjaKalkulatora: z.string(),
})
export type KreatorSystemuToolOutputT = z.infer<typeof KreatorSystemuToolOutput>

export const kreatorSystemuTool: AiToolDefinition<KreatorSystemuToolInputT, KreatorSystemuToolOutputT> = {
  name: "policz_twoj_system",
  description:
    "Kreator „Twój system w 10 minut”: z zużycia dobowego, mocy szczytowej, dni autonomii, DoD i sprawności falownika dobiera napięcie systemu, " +
    "pojemność magazynu (znamionową i użyteczną), minimalny falownik, bezpiecznik główny DC i — gdy podano uzysk PV oraz trasę — liczbę paneli " +
    "i przekrój kabla głównego DC. Każdą liczbę daje silnik osobnego ekranu (dobór pojemności, mocy falownika, napięcia, bezpiecznika, kabla). " +
    "Wynik to dobór wstępny, nie projekt wykonawczy. Uzysk PV i dane wejściowe podaje user — nie zgaduj ich. " +
    "Użyj, gdy user pyta, jakiego zestawu potrzebuje (ile baterii, paneli, jaki falownik i kabel) albo chce policzyć cały system od zera.",
  inputSchema: KreatorSystemuToolInput,
  outputSchema: KreatorSystemuToolOutput,
  operationType: "read",
  requiresConfirmation: false,
  scope: "kreator/twoj-system",
  handler: async (input) => {
    const wynik = calculateKreatorSystemu({
      zapotrzebowanieDoboweKwh: input.zapotrzebowanieDoboweKwh,
      mocSzczytowaW: input.mocSzczytowaW,
      dniAutonomii: input.dniAutonomii,
      dodPct: input.dodPct,
      sprawnoscFalownikaPct: input.sprawnoscFalownikaPct,
      wspolczynnikJednoczesnosci: input.wspolczynnikJednoczesnosci,
      napiecieWybraneV: input.napiecieWybraneV,
      uzyskPvKwhNaKwpDobe: input.uzyskPvKwhNaKwpDobe,
      zapasPvPct: input.zapasPvPct,
      mocPaneluWp: input.mocPaneluWp,
      dlugoscTrasyDcM: input.dlugoscTrasyDcM,
      temperaturaOtoczeniaC: input.temperaturaOtoczeniaC,
      material: input.material,
      sposobUlozenia: input.sposobUlozenia,
      dopuszczalnySpadekNapieciaPct: input.dopuszczalnySpadekNapieciaPct,
    })
    const v = wynik.value
    return {
      status: wynik.status,
      napiecieV: v.napiecie?.uzyteV ?? null,
      magazynZnamionowyKwh: v.magazyn?.znamionowaKwh ?? null,
      magazynUzytecznyKwh: v.magazyn?.uzytecznaKwh ?? null,
      magazynZnamionowyAh: v.magazyn?.znamionowaAh ?? null,
      falownikMinW: v.falownik?.zalecanaMocW ?? null,
      pradDcMaksA: v.falownik?.pradDcMaksA ?? null,
      bezpiecznikMinA: v.bezpiecznikMinA,
      liczbaPaneli: v.pv?.liczbaPaneli ?? null,
      mocPvKwp: v.pv?.mocZainstalowanaKwp ?? null,
      dniDoladowania: v.pv?.dniDoladowania ?? null,
      przekrojKablaMm2: v.kabelDc?.przekrojMm2 ?? null,
      spadekNapieciaPct: v.kabelDc?.spadekNapieciaPct ?? null,
      ostrzezenia: tekstyOstrzezen(wynik.warnings),
      zalozenia: tekstyZalozen(wynik.assumptions),
      wersjaKalkulatora: wynik.calculatorVersion,
    }
  },
}
