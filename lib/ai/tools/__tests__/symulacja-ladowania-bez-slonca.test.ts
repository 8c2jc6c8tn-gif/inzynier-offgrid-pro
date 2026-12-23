import { describe, expect, it } from "vitest"
import { SymulacjaLadowaniaRozladowaniaToolOutput, symulacjaLadowaniaRozladowaniaTool } from "../symulacja-ladowania-rozladowania-tool"

describe("symuluj_ladowanie_rozladowanie_baterii — a day without sun", () => {
  it("charging power 0 gives „never full” as null (Infinity is not valid JSON), matching the output schema", async () => {
    const r = await symulacjaLadowaniaRozladowaniaTool.handler({
      pojemnoscUzytecznaKwh: 10, socStartPct: 50, mocLadowaniaKw: 0, mocRozladowaniaKw: 1, dlugoscDniaGodz: 8, socProgPct: 20,
    })
    expect(r.godzinDoPelna).toBeNull()
    expect(SymulacjaLadowaniaRozladowaniaToolOutput.safeParse(r).success).toBe(true)
  })
})
