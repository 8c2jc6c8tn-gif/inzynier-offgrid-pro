import { describe, expect, it } from "vitest"
import { sprawdzPrywatnosc } from "../sprawdz"
import { APP_ID, EKRANY, ekranZeSciezki, KATALOG, KODY_BLEDOW, EKRAN_NIEZNANY } from "../katalog"

const WZORZEC = /^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/

describe("katalog identyfikatorów (21.3)", () => {
  it("każdy identyfikator ma kształt wymagany przez schemat i jest unikalny", () => {
    for (const lista of [KATALOG.screens, KATALOG.actions, KATALOG.endpoints, KATALOG.prints, KATALOG.errorCodes]) {
      expect(new Set(lista).size).toBe(lista.length)
      for (const id of lista) {
        expect(id).toMatch(WZORZEC)
        expect(id.length).toBeLessThanOrEqual(64)
      }
    }
    expect(APP_ID).toMatch(WZORZEC)
  })

  it("żaden identyfikator katalogu nie jest odrzucany przez kontrolę prywatności (np. „pulpit” = folder Desktop)", () => {
    for (const lista of [KATALOG.screens, KATALOG.actions, KATALOG.endpoints, KATALOG.prints, KATALOG.errorCodes]) {
      for (const id of lista) expect(sprawdzPrywatnosc({ id }), id).toEqual([])
    }
  })

  it("kody błędów są zebrane w jednym obiekcie i mają kod ogólny dla nieznanego wyjątku", () => {
    expect(Object.values(KODY_BLEDOW)).toContain("app.niezlapany-wyjatek")
  })

  it("ścieżka na identyfikator ekranu: statyczne, dynamiczne i nieznane", () => {
    expect(ekranZeSciezki("/")).toBe("strona-glowna")
    expect(ekranZeSciezki("/ustawienia")).toBe("ustawienia")
    expect(ekranZeSciezki("/ustawienia/")).toBe("ustawienia")
    expect(ekranZeSciezki("/kalkulatory/cold-c-rate")).toBe("kalkulatory.cold-c-rate")
    expect(ekranZeSciezki("/moduly/cokolwiek")).toBe("moduly.id")
    expect(ekranZeSciezki("/nie-ma-takiego")).toBe(EKRAN_NIEZNANY)
    expect(EKRANY).toContain(EKRAN_NIEZNANY)
  })

  it("w ścieżce nie wolno przemycić danych: wartość spoza tras to zawsze `nieznany-ekran`", () => {
    expect(ekranZeSciezki("/moduly/jan.kowalski@firma.pl/x")).toBe(EKRAN_NIEZNANY)
  })
})
