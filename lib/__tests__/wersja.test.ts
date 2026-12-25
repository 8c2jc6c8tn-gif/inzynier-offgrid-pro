import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { NUMER_NAJNOWSZEJ_WERSJI, WYDANIA_APLIKACJI } from "../co-nowego"
import { wersjaZeZnacznikiem } from "../wersja"

const korzen = path.resolve(__dirname, "../..")
const wersjaPakietu = (JSON.parse(readFileSync(path.join(korzen, "package.json"), "utf8")) as { version: string }).version
const wersjaPliku = readFileSync(path.join(korzen, "VERSION"), "utf8").trim()

// The number lives in VERSION and the list in CHANGELOG.md; `tools/wersja.py sprawdz` (the first part of `pnpm test`) checks the
// format of both. These tests check what only the app can see: that the copies it really uses agree with VERSION (D115).
describe("wersja programu", () => {
  it("is a three-part number", () => {
    expect(wersjaPliku).toMatch(/^\d+\.\d+\.\d+$/)
  })

  it("package.json carries the number from VERSION", () => {
    expect(wersjaPakietu).toBe(wersjaPliku)
  })

  it("the list shown in Settings (Co nowego) starts with the number from VERSION and has points for every release", () => {
    expect(NUMER_NAJNOWSZEJ_WERSJI).toBe(wersjaPliku)
    expect(WYDANIA_APLIKACJI[0]?.version).toBe(wersjaPliku)
    for (const wydanie of WYDANIA_APLIKACJI) expect(wydanie.points.length).toBeGreaterThan(0)
  })

  it("the old version list (before 25.12.2026) is kept unchanged under its new name", () => {
    const stara = readFileSync(path.join(korzen, "docs/STARA-LISTA-ZMIAN.md"), "utf8")
    expect(/^## \[3\.64\.4\]/m.test(stara)).toBe(true)
  })

  it("the stamp shows the version, with the build id in brackets when there is one", () => {
    expect(wersjaZeZnacznikiem()).toMatch(/^[\w.-]+( \([0-9a-f]{7}\))?$/)
  })
})
