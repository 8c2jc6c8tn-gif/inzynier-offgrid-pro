import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { NUMER_NAJNOWSZEJ_WERSJI, WYDANIA_APLIKACJI } from "../co-nowego"
import { SUPPORTED_LANGUAGES } from "../i18n/language"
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

  it("every point of the list exists in Polish, English and Russian, with all three parts filled in", () => {
    for (const wydanie of WYDANIA_APLIKACJI) {
      for (const punkt of wydanie.points) {
        for (const jezyk of SUPPORTED_LANGUAGES) {
          for (const czesc of [punkt[jezyk].co, punkt[jezyk].wplyw, punkt[jezyk].kiedy]) expect(czesc.trim().length).toBeGreaterThan(5)
        }
      }
    }
  })

  it("the three change files (CHANGELOG.md, .en.md, .ru.md) list the same versions with the same number of points", () => {
    const wersje = (plik: string) =>
      [...readFileSync(path.join(korzen, plik), "utf8").matchAll(/^## (\S+) — (\S+)\n((?:- .+\n?)+)/gm)].map((m) => [m[1], m[2], m[3].trim().split("\n").length])
    const wzorzec = wersje("CHANGELOG.md")
    expect(wzorzec.length).toBe(WYDANIA_APLIKACJI.length)
    expect(wersje("CHANGELOG.en.md")).toEqual(wzorzec)
    expect(wersje("CHANGELOG.ru.md")).toEqual(wzorzec)
  })

  // Owner's rule (D115, 2026-12-26): the middle number counts from zero after every raise of the first one; the first number grows
  // only after x.9.y or for a big novelty (`duza`). `bump` is the one place that decides it.
  describe("numbering rule (tools/wersja.py bump)", () => {
    const podbij = (wersja: string, rodzaj: string) =>
      execFileSync("python3", ["-c", "import sys; sys.path.insert(0, sys.argv[1]); import wersja; print(wersja.bump(sys.argv[2], sys.argv[3]))", path.join(korzen, "tools"), wersja, rodzaj], {
        encoding: "utf8",
      }).trim()

    it.each([
      ["4.0.0", "funkcja", "4.1.0"],
      ["4.1.0", "funkcja", "4.2.0"],
      ["4.8.3", "funkcja", "4.9.0"],
      ["4.9.0", "funkcja", "5.0.0"],
      ["4.9.7", "funkcja", "5.0.0"],
      ["4.3.2", "duza", "5.0.0"],
      ["4.0.0", "poprawka", "4.0.1"],
      ["4.0.9", "poprawka", "4.0.10"],
    ])("%s + %s → %s", (wersja, rodzaj, oczekiwana) => {
      expect(podbij(wersja, rodzaj)).toBe(oczekiwana)
    })
  })

  it("the old version list (before 25.12.2026) is kept unchanged under its new name", () => {
    const stara = readFileSync(path.join(korzen, "docs/STARA-LISTA-ZMIAN.md"), "utf8")
    expect(/^## \[3\.64\.7\]/m.test(stara)).toBe(true)
  })

  it("the stamp shows the version, with the build id in brackets when there is one", () => {
    expect(wersjaZeZnacznikiem()).toMatch(/^[\w.-]+( \([0-9a-f]{7}\))?$/)
  })
})
