import { describe, expect, it } from "vitest"
import { MAKS_RAMEK, odciskStosu, oczyscStos } from "../stos"

const POCH = "https://offgrid.example.pl"

describe("oczyszczanie stosu (21.3): bez schematu, hosta, query i ścieżek użytkownika", () => {
  it("ramka V8 z funkcją i bez", () => {
    const { ramki } = oczyscStos(
      [
        "Error: tekst, który nigdy nie może trafić do raportu: jan@firma.pl",
        `    at obliczStrop (${POCH}/_next/static/chunks/app-3f2a9c.js?v=123:1:48213)`,
        `    at ${POCH}/_next/static/chunks/kernel-77d1e0.js:1:9120`,
      ].join("\n"),
      POCH,
    )
    expect(ramki).toEqual([
      { fn: "obliczStrop", file: "_next/static/chunks/app-3f2a9c.js", line: 1, column: 48213 },
      { fn: "anonymous", file: "_next/static/chunks/kernel-77d1e0.js", line: 1, column: 9120 },
    ])
    expect(JSON.stringify(ramki)).not.toMatch(/jan@firma|tekst|\?v=|https/)
  })

  it("ramka Firefox/Safari", () => {
    const { ramki } = oczyscStos(`obliczStrop@${POCH}/_next/static/chunks/app.js:2:3`, POCH)
    expect(ramki[0]).toMatchObject({ fn: "obliczStrop", file: "_next/static/chunks/app.js", line: 2, column: 3 })
  })

  it("obcy origin, rozszerzenie, blob i plik lokalny to `external`", () => {
    const stos = [
      "    at a (https://obcy.pl/x.js:1:1)",
      "    at b (chrome-extension://abcdef/content.js:1:1)",
      "    at c (blob:https://offgrid.example.pl/uuid:1:1)",
      "    at d (file:///Users/jan/praca/x.js:1:1)",
    ].join("\n")
    const { ramki } = oczyscStos(stos, POCH)
    expect(ramki).toHaveLength(4)
    for (const r of ramki) expect(r).toEqual({ file: "external", line: 0, column: 0 })
  })

  it("segmenty dynamiczne Next.js ([id]) są spłaszczone do poprawnego wzorca schematu", () => {
    const { ramki } = oczyscStos(`    at x (${POCH}/_next/static/chunks/app/moduly/%5Bid%5D/page-ab12cd34.js:1:2)`, POCH)
    expect(ramki[0].file).toBe("_next/static/chunks/app/moduly/_5Bid_5D/page-ab12cd34.js")
  })

  it("nazwa funkcji spoza wzorca (spacje, znaki specjalne) to `anonymous`", () => {
    const { ramki } = oczyscStos(`    at Object.<anonymous> (${POCH}/a.js:1:1)\n    at jan kowalski 90010112345 (${POCH}/a.js:1:1)`, POCH)
    expect(ramki.map((r) => r.fn)).toEqual(["anonymous", "anonymous"])
  })

  it("więcej niż 20 ramek jest przycięte i zgłoszone jako przycięcie", () => {
    const stos = Array.from({ length: 30 }, (_, i) => `    at f${i} (${POCH}/a.js:${i}:1)`).join("\n")
    const w = oczyscStos(stos, POCH)
    expect(w.ramki).toHaveLength(MAKS_RAMEK)
    expect(w.przyciety).toBe(true)
  })

  it("brak stosu daje pustą listę", () => {
    expect(oczyscStos(undefined, POCH)).toEqual({ ramki: [], przyciety: false })
  })

  it("odcisk pomija kolumny i hasze chunków, więc ten sam błąd po przebudowie to ta sama grupa", () => {
    const a = odciskStosu("app.x", [{ fn: "f", file: "_next/a-3f2a9c11.js", line: 1, column: 10 }])
    const b = odciskStosu("app.x", [{ fn: "f", file: "_next/a-99aa88bb.js", line: 1, column: 77 }])
    expect(a).toBe(b)
  })
})
