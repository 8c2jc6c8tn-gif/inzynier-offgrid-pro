import { describe, expect, it } from "vitest"
import { safeNextPath } from "../safe-redirect"

describe("safeNextPath — docs/standards/18-logowanie.md 18.2 (open redirect)", () => {
  it("przepuszcza zwykłą ścieżkę względną", () => {
    expect(safeNextPath("/kalkulatory/pomocnicze")).toBe("/kalkulatory/pomocnicze")
  })

  it("brak wartości → strona główna", () => {
    expect(safeNextPath(null)).toBe("/")
    expect(safeNextPath(undefined)).toBe("/")
    expect(safeNextPath("")).toBe("/")
  })

  it("pełny URL zewnętrzny → odrzucone (nie zaczyna się od /)", () => {
    expect(safeNextPath("https://zly-adres.pl/phishing")).toBe("/")
    expect(safeNextPath("http://zly-adres.pl")).toBe("/")
  })

  it("protocol-relative // → odrzucone (przeglądarka traktuje jak zewnętrzny host)", () => {
    expect(safeNextPath("//zly-adres.pl/phishing")).toBe("/")
  })

  it("ścieżka bez wiodącego / → odrzucone", () => {
    expect(safeNextPath("kalkulatory/pomocnicze")).toBe("/")
  })

  it.each(["/\\zly-adres.pl", "/\t/zly-adres.pl", "/\n/zly-adres.pl", "/.//zly-adres.pl", "/" + "a".repeat(3000)])(
    "obejście prefiksu %j → strona główna (7.10 pkt 5)",
    (next) => expect(safeNextPath(next)).toBe("/"),
  )

  it.each(["/auth/login", "/auth/login?next=/", "/x/../auth/login"])("powrót na logowanie %s → strona główna (pętla)", (next) =>
    expect(safeNextPath(next)).toBe("/"),
  )

  it("zachowuje parametry i kotwicę", () => {
    expect(safeNextPath("/projekty?a=1#b")).toBe("/projekty?a=1#b")
  })
})
