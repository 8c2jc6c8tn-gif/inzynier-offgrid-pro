import { existsSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { MASKOTKA_KAFEL_PO_ID_KAFLA, MASKOTKA_PO_ID_KAFLA } from "../maskotki"

// Perf review 24.12.2026: the dashboard loaded the full 600x900 mascots (~2 MB) into squares of at most 128 px.
// The tile uses a light copy (scripts/generuj-obrazy-kafli.py); this guard keeps it that way.
const PUBLIC = join(__dirname, "..", "..", "..", "public")
const MAKS_BAJTOW_NA_KAFEL = 60 * 1024
const MAKS_BAJTOW_RAZEM = 700 * 1024

const sciezka = (url: string) => join(PUBLIC, url)

describe("tile images of the dashboard (public/maskotki-bob/*-kafel.webp)", () => {
  const ids = Object.keys(MASKOTKA_PO_ID_KAFLA).map(Number)

  it("every tile with a mascot has a light tile image", () => {
    expect(Object.keys(MASKOTKA_KAFEL_PO_ID_KAFLA).map(Number).sort((a, b) => a - b)).toEqual([...ids].sort((a, b) => a - b))
    for (const id of ids) {
      const url = MASKOTKA_KAFEL_PO_ID_KAFLA[id]
      expect(url, `kafel ${id}`).toMatch(/^\/maskotki-bob\/modul-\d\d-kafel\.webp$/)
      expect(existsSync(sciezka(url)), `brak pliku ${url} — uruchom python3 scripts/generuj-obrazy-kafli.py`).toBe(true)
    }
  })

  it("each is a WebP of at most 60 KB and all together at most 700 KB", () => {
    let razem = 0
    for (const id of ids) {
      const url = MASKOTKA_KAFEL_PO_ID_KAFLA[id]
      const bajty = readFileSync(sciezka(url))
      expect(bajty.subarray(0, 4).toString("ascii"), url).toBe("RIFF")
      expect(bajty.subarray(8, 12).toString("ascii"), url).toBe("WEBP")
      expect(statSync(sciezka(url)).size, `${url} za ciężki`).toBeLessThanOrEqual(MAKS_BAJTOW_NA_KAFEL)
      razem += bajty.length
    }
    expect(razem).toBeLessThanOrEqual(MAKS_BAJTOW_RAZEM)
  })

  it("the tile image is lighter than the full image kept for the module banner", () => {
    for (const id of ids) {
      expect(statSync(sciezka(MASKOTKA_KAFEL_PO_ID_KAFLA[id])).size).toBeLessThan(statSync(sciezka(MASKOTKA_PO_ID_KAFLA[id])).size)
    }
  })
})
