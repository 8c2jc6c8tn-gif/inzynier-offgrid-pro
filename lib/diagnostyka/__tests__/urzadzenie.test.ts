import { describe, expect, it } from "vitest"
import { opisUrzadzenia, przedzialSzerokosci } from "../urzadzenie"

const OPCJE = { maxTouchPoints: 5, szerokosc: 390, standalone: false }

describe("opis urządzenia (21.4 pkt 1): rodziny i główne wersje, bez pełnego User-Agent", () => {
  it("Chrome na Androidzie (telefon)", () => {
    const o = opisUrzadzenia("Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36", OPCJE)
    expect(o).toMatchObject({ category: "phone", os: { family: "android", major: 15 }, browser: { family: "chrome", major: 131 }, viewport: "w-sm", displayMode: "browser" })
    expect(JSON.stringify(o)).not.toMatch(/Pixel|Mozilla/)
  })

  it("Safari na iPhonie", () => {
    const o = opisUrzadzenia("Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Version/18.1 Mobile/15E148 Safari/604.1", OPCJE)
    expect(o).toMatchObject({ category: "phone", os: { family: "ios", major: 18 }, browser: { family: "safari", major: 18 } })
  })

  it("iPad podszywający się pod Maca jest rozpoznany po dotyku", () => {
    const o = opisUrzadzenia("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15", OPCJE)
    expect(o).toMatchObject({ category: "tablet", os: { family: "ipados" } })
  })

  it("Edge i Firefox na komputerze", () => {
    expect(opisUrzadzenia("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0", { ...OPCJE, maxTouchPoints: 0, szerokosc: 1920 })).toMatchObject({ category: "desktop", os: { family: "windows", major: 10 }, browser: { family: "edge", major: 130 }, viewport: "w-xl" })
    expect(opisUrzadzenia("Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0", { ...OPCJE, maxTouchPoints: 0, szerokosc: 1100 })).toMatchObject({ os: { family: "linux", major: "unknown" }, browser: { family: "firefox", major: 133 }, viewport: "w-lg" })
  })

  it("pusty User-Agent daje `unknown`, nie zgadywanie", () => {
    const o = opisUrzadzenia("", { maxTouchPoints: 0, szerokosc: 0, standalone: undefined })
    expect(o).toMatchObject({ category: "unknown", os: { family: "unknown" }, browser: { family: "unknown" }, viewport: "unknown", displayMode: "unknown" })
  })

  it("przedziały szerokości są zgodne ze schematem", () => {
    expect([359, 360, 599, 600, 1023, 1024, 1439, 1440].map(przedzialSzerokosci)).toEqual(["w-xs", "w-sm", "w-sm", "w-md", "w-md", "w-lg", "w-lg", "w-xl"])
  })
})
