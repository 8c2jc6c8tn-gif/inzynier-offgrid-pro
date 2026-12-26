import { describe, expect, it } from "vitest"
import { BuforHistorii, MAKS_ZDARZEN, OKNO_MS } from "../bufor"
import { LIMIT_HISTORII_BAJTY, rozmiarBajty } from "../sprawdz"

const T0 = 1_800_000_000_000

describe("bufor historii (21.2): trzy limity naraz", () => {
  it("trzyma najwyżej 100 zdarzeń, odrzucając najstarsze", () => {
    const b = new BuforHistorii()
    for (let i = 0; i < 150; i++) b.dodaj({ type: "network.change", online: i % 2 === 0 }, T0 + i)
    expect(b.liczba).toBe(MAKS_ZDARZEN)
    expect(b.kopia()[0].seq).toBe(50)
  })

  it("odrzuca zdarzenia starsze niż 15 minut", () => {
    const b = new BuforHistorii()
    b.dodaj({ type: "network.change", online: false }, T0)
    b.dodaj({ type: "network.change", online: true }, T0 + OKNO_MS + 1)
    expect(b.liczba).toBe(1)
    expect(b.kopia()[0]).toMatchObject({ online: true })
  })

  it("kolejny numer rośnie także po przywróceniu zapisanej historii", () => {
    const b = new BuforHistorii()
    b.dodaj({ type: "screen.open", screenId: "pulpit" }, T0)
    const zapis = b.kopia()
    const drugi = new BuforHistorii()
    drugi.przywroc(zapis, b.nastepnyNumer, T0 + 1000)
    drugi.dodaj({ type: "screen.open", screenId: "projekty" }, T0 + 2000)
    expect(drugi.kopia().map((z) => z.seq)).toEqual([0, 1])
  })

  it("migawka liczy czas względny wobec chwili błędu (0 = błąd, ujemny = wcześniej)", () => {
    const b = new BuforHistorii()
    b.dodaj({ type: "screen.open", screenId: "pulpit" }, T0)
    b.dodaj({ type: "network.change", online: false }, T0 + 4000)
    const m = b.migawka(T0 + 5000)
    expect(m.zdarzenia.map((z) => z.tMs)).toEqual([-5000, -1000])
    expect(m.skrocono).toBe(false)
    expect(m.zdarzenia[0]).not.toHaveProperty("t")
  })

  it("migawka mieści się w 64 KiB także dla największych zdarzeń", () => {
    const b = new BuforHistorii()
    for (let i = 0; i < 100; i++) b.dodaj({ type: "request.result", endpointId: "api.pvgis.tmy", httpStatus: 200, durationMs: 599_999 }, T0 + i)
    const m = b.migawka(T0 + 200)
    expect(rozmiarBajty(m.zdarzenia)).toBeLessThanOrEqual(LIMIT_HISTORII_BAJTY)
  })
})
