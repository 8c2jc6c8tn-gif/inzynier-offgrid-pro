import { describe, expect, it } from "vitest"
import { calculateKreatorSystemu } from "@/lib/core/modules/kreator/twoj-system/calculator"
import { validateAiToolDefinition } from "../../types"
import { kreatorSystemuTool, KreatorSystemuToolInput, KreatorSystemuToolOutput, type KreatorSystemuToolInputT } from "../kreator-systemu-tool"

const WEJSCIE: KreatorSystemuToolInputT = {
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

describe("policz_twoj_system", () => {
  it("jest poprawną definicją narzędzia z opisem „Użyj, gdy…”", () => {
    expect(() => validateAiToolDefinition(kreatorSystemuTool)).not.toThrow()
    expect(kreatorSystemuTool.description).toContain("Użyj, gdy")
  })

  it("zwraca dokładnie to, co silnik kreatora, w kształcie zgodnym ze schematem wyjścia", async () => {
    const wynik = await kreatorSystemuTool.handler(KreatorSystemuToolInput.parse(WEJSCIE))
    expect(KreatorSystemuToolOutput.safeParse(wynik).success).toBe(true)
    const silnik = calculateKreatorSystemu({ ...WEJSCIE })
    expect(wynik.status).toBe(silnik.status)
    expect(wynik.magazynZnamionowyKwh).toBeCloseTo(26.3158, 3)
    expect(wynik.liczbaPaneli).toBe(16)
    expect(wynik.przekrojKablaMm2).toBe(25)
    expect(wynik.napiecieV).toBe(24)
    // ostrzeżenia i założenia są tekstem PL, nie surowym kodem
    expect(wynik.ostrzezenia.join(" ")).not.toMatch(/KSYS-/)
    expect(wynik.zalozenia.length).toBeGreaterThan(0)
  })

  it("bez uzysku PV i trasy kabla zwraca resztę, a brakujące części jako null", async () => {
    const wynik = await kreatorSystemuTool.handler({ ...WEJSCIE, uzyskPvKwhNaKwpDobe: null, dlugoscTrasyDcM: null })
    expect(wynik.liczbaPaneli).toBeNull()
    expect(wynik.przekrojKablaMm2).toBeNull()
    expect(wynik.magazynZnamionowyKwh).not.toBeNull()
    expect(wynik.status).toBe("VALID_WITH_WARNINGS")
  })
})
