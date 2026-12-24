import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const korzen = path.resolve(__dirname, "../..")
const globals = readFileSync(path.join(korzen, "app/globals.css"), "utf8")

/** iOS Safari przybliża stronę przy fokusie pola tekstowego o rozmiarze czcionki < 16 px. */
describe("pola formularzy na ekranie dotykowym (iOS: brak przybliżania przy fokusie)", () => {
  const blok = globals.match(/@media \(pointer: coarse\)\s*\{([\s\S]*?)\n\}\n/)?.[1] ?? ""

  it("globals.css has a coarse-pointer rule setting 16 px on input, select and textarea", () => {
    expect(blok).toMatch(/select/)
    expect(blok).toMatch(/textarea/)
    expect(blok).toMatch(/input:not\(/)
    expect(blok).toMatch(/font-size:\s*16px/)
  })

  it("excludes the controls that are not text fields (checkbox, radio, range, colour, file)", () => {
    for (const typ of ["checkbox", "radio", "range", "color", "file"]) expect(blok).toContain(`[type="${typ}"]`)
  })

  it("is outside any @layer, so it wins over Tailwind utilities such as text-small and text-caption", () => {
    const poczatek = globals.indexOf("@media (pointer: coarse)")
    expect(poczatek).toBeGreaterThan(-1)
    // the rule sits at the top level: every `@layer ... {` opened before it has been closed again
    const przed = globals.slice(0, poczatek)
    const otwarte = (przed.match(/\{/g) ?? []).length - (przed.match(/\}/g) ?? []).length
    expect(otwarte).toBe(0)
  })
})

describe("cele dotyku w nawigacji i pomocy (iPhone: 44 px)", () => {
  const czytaj = (plik: string) => readFileSync(path.join(korzen, plik), "utf8")

  it("the „?” / „i” trigger gets an invisible 44 px hit area on a touch screen", () => {
    const kod = czytaj("components/ui/chmurka.tsx")
    expect(kod).toContain("pointer-coarse:before:size-11")
    expect(kod).toContain("pointer-coarse:before:absolute")
  })

  it("the Back link and the project link are at least 44 px high on a touch screen", () => {
    expect(czytaj("components/nawigacja-ekranu.tsx")).toContain("pointer-coarse:min-h-11")
    expect(czytaj("components/projekt/projekt-w-nawigacji.tsx")).toContain("pointer-coarse:min-h-11")
  })
})
