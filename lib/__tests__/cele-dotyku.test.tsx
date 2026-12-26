import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { cleanup, render } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"

// Touch targets (3.63.2, perf/a11y review 24.12.2026): on a touch screen (`pointer: coarse`) the theme switch was
// 32 px, below the 44 px used elsewhere in the app (standard 8.x, WCAG 2.5.5/2.5.8). Measured in Playwright with the
// iPhone 13 emulation; this test keeps the class contract so a restyle cannot silently drop it.
describe("touch targets", () => {
  afterEach(cleanup)

  it("the theme switch is 44 px on a touch screen and never shrinks in a wrapping header", () => {
    const { getByRole } = render(<ThemeToggle />)
    const klasy = getByRole("button").className
    expect(klasy).toContain("pointer-coarse:h-11")
    expect(klasy).toContain("pointer-coarse:w-11")
    expect(klasy).toContain("shrink-0")
  })

  it("every Button size reaches 44 px on a touch screen (icon sizes in both directions)", () => {
    for (const size of ["default", "xs", "sm", "lg", "icon", "icon-xs", "icon-sm", "icon-lg"] as const) {
      const { getByRole, unmount } = render(<Button size={size}>x</Button>)
      const klasy = getByRole("button").className
      expect(klasy, `size=${size}`).toContain("pointer-coarse:min-h-11")
      if (size.startsWith("icon")) expect(klasy, `size=${size}`).toContain("pointer-coarse:min-w-11")
      unmount()
    }
  })

  // Guard: a fixed `min-h-8/9/10` on a control (field, chip, tab) is below 44 px on a touch screen. Every such line must also
  // carry `pointer-coarse:min-h-11` (found by the Playwright audit of 24.12.2026: ~200 fields in tables and forms were 32-40 px).
  it("no control in app/ or components/ is capped at min-h-8/9/10 without a touch-screen minimum", () => {
    const korzen = join(__dirname, "..", "..")
    const naruszenia: string[] = []
    const przejdz = (dir: string) => {
      for (const nazwa of readdirSync(dir)) {
        const sciezka = join(dir, nazwa)
        if (statSync(sciezka).isDirectory()) {
          if (nazwa !== "node_modules" && nazwa !== "__tests__") przejdz(sciezka)
        } else if (sciezka.endsWith(".tsx")) {
          readFileSync(sciezka, "utf8")
            .split("\n")
            .forEach((linia, i) => {
              if (/\bmin-h-(8|9|10)\b/.test(linia) && !linia.includes("pointer-coarse:min-h-11")) naruszenia.push(`${sciezka.slice(korzen.length + 1)}:${i + 1}`)
            })
        }
      }
    }
    przejdz(join(korzen, "app"))
    przejdz(join(korzen, "components"))
    expect(naruszenia).toEqual([])
  })
})
