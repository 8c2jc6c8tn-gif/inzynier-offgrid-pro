import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { EkranWczytuje } from "@/components/wzorce/ekran-wczytuje"

// Perf review 24.12.2026: 16 screens returned only a skeleton while waiting for the data saved on the device, so
// the server HTML had no <h1> and the first text appeared after all JS (~5 s on a slow phone vs ~0.8 s elsewhere).

describe("EkranWczytuje — a screen waiting for saved data", () => {
  const html = renderToString(
    <EkranWczytuje tytul="Tytuł ekranu" ekran="orientacja-powierzchni" href="/kalkulatory/orientacja-powierzchni">
      Opis ekranu
    </EkranWczytuje>,
  )

  it("puts the title, the description and the navigation in the server HTML", () => {
    expect(html).toContain("<h1")
    expect(html).toContain("Tytuł ekranu")
    expect(html).toContain("Opis ekranu")
    expect(html).toContain("<nav")
  })

  it("keeps the skeleton below the header, in the same <main> as the loaded screen", () => {
    expect(html).toContain('<main class="mx-auto flex max-w-2xl flex-col gap-6 p-6">')
    expect(html.indexOf("<h1")).toBeLessThan(html.indexOf('role="status"'))
  })

  it("takes the width class of the screen", () => {
    expect(renderToString(<EkranWczytuje tytul="T" href="/" szerokosc="max-w-md" />)).toContain("max-w-md")
  })
})

describe("guard: no calculator screen answers the waiting state with a bare skeleton", () => {
  const korzen = join(__dirname, "..", "..", "app", "kalkulatory")
  const ekrany = readdirSync(korzen, { withFileTypes: true }).filter((d) => d.isDirectory())

  it("`return <StanLadowania …/>` is not the answer of a whole page (use EkranWczytuje)", () => {
    const naruszenia: string[] = []
    for (const e of ekrany) {
      let kod = ""
      try {
        kod = readFileSync(join(korzen, e.name, "page.tsx"), "utf8")
      } catch {
        continue
      }
      if (/return\s*<StanLadowania\b/.test(kod)) naruszenia.push(e.name)
    }
    expect(naruszenia).toEqual([])
  })
})
