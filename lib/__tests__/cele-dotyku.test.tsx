import { cleanup, render } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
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
})
