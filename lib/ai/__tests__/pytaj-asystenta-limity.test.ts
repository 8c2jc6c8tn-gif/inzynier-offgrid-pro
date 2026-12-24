// @vitest-environment node
/** Limity asystenta AI (7.4, 9.6; audyt Y.11, przebieg 5, B2) — model jest atrapą. */
import { beforeEach, describe, expect, it, vi } from "vitest"

const create = vi.fn()
let adres = "1.1.1.1"
vi.mock("@/lib/adapters/ai/config", () => ({ isAiConfigured: () => true }))
vi.mock("@/lib/adapters/ai/client", () => ({ createAnthropicClient: () => ({ messages: { create } }) }))
vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": adres }) }))

import { LIMIT_ASYSTENTA_GLOBALNY, LIMIT_ASYSTENTA_NA_KLUCZ, MAKS_ZNAKOW_PYTANIA, utworzLimiterAsystenta } from "../limit-asystenta"
import { pytajAsystenta } from "../pytaj-asystenta"

beforeEach(() => create.mockReset().mockResolvedValue({ stop_reason: "end_turn", content: [{ type: "text", text: "ok" }] }))

describe("pytajAsystenta — limity", () => {
  it("za długie pytanie i wejście, które nie jest tekstem, nie docierają do modelu", async () => {
    expect(await pytajAsystenta("x".repeat(MAKS_ZNAKOW_PYTANIA + 1))).toEqual({ bladKey: "UI-ASYAI-BLAD-ZA-DLUGIE-PYTANIE", params: { maks: MAKS_ZNAKOW_PYTANIA } })
    expect(await pytajAsystenta({} as never)).toEqual({ bladKey: "UI-ASYAI-BLAD-PUSTE-PYTANIE" })
    expect(create).not.toHaveBeenCalled()
    expect(await pytajAsystenta("x".repeat(MAKS_ZNAKOW_PYTANIA))).toMatchObject({ odpowiedz: "ok" })
  })

  it("po wyczerpaniu limitu z adresu: komunikat z czasem, inny adres pyta dalej", async () => {
    adres = "2.2.2.2"
    for (let i = 0; i < LIMIT_ASYSTENTA_NA_KLUCZ.maks; i++) expect(await pytajAsystenta("a")).toMatchObject({ odpowiedz: "ok" })
    expect(await pytajAsystenta("a")).toEqual({ bladKey: "UI-ASYAI-BLAD-LIMIT", params: { minuty: 60 } })
    expect(create).toHaveBeenCalledTimes(LIMIT_ASYSTENTA_NA_KLUCZ.maks)
    adres = "3.3.3.3"
    expect(await pytajAsystenta("a")).toMatchObject({ odpowiedz: "ok" })
  })

  it("limit dobowy całej aplikacji zatrzymuje także nowe adresy", () => {
    const l = utworzLimiterAsystenta(() => 0)
    for (let i = 0; i < LIMIT_ASYSTENTA_GLOBALNY.maks; i++) expect(l.sprobuj(`k${i}`).ok).toBe(true)
    expect(l.sprobuj("nowy").ok).toBe(false)
  })
})
