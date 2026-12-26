// @vitest-environment node
/**
 * Standard 17.13 (pkt 3): liczby i daty na ekranie idą za językiem interfejsu, a nie za stałym locale.
 * Skan źródeł po drzewie składni (nie wyrażeniem regularnym):
 *  1. `toLocale(Date|Time)?String("…")` z literałem locale oraz `toLocale…String()` bez argumentu (locale przeglądarki,
 *     nie języka UI) i `Intl.(Number|DateTime)Format("…")` z literałem są zabronione
 *     w `app/`, `components/` i `lib/` (wyjątki: moduł formatujący `lib/i18n/liczby.ts` i jawna lista niżej);
 *  2. `x.toFixed(n)` wypisane wprost jako treść JSX (dziecko elementu) są zabronione — w polskim interfejsie
 *     dawały „12.5 W” zamiast „12,5 W”; używaj `fx(x, n)` z `useFormaty()`. `toFixed` w parametrach `t()`,
 *     w atrybutach (ścieżki SVG, `value`) i poza JSX zostaje (separator w parametrach `t()` ustawia `podstaw`).
 */
import { describe, expect, it } from "vitest"
import ts from "typescript"
import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"

const ROOT = path.resolve(import.meta.dirname, "..", "..")

/** Locale w literale uzasadnione technicznie (stały format, nie tekst dla użytkownika). */
const WYJATKI_LOCALE = new Set([
  "lib/i18n/liczby.ts", // jedyne miejsce wyboru locale wg języka UI
  "lib/core/telemetria/dobowa-energia.ts", // klucz doby „en-CA” = RRRR-MM-DD, nie tekst widoczny dla użytkownika
])

function pliki(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name === "__tests__" || e.name.startsWith(".")) continue
    const rel = path.posix.join(dir, e.name)
    if (e.isDirectory()) pliki(rel, out)
    else if (/\.(ts|tsx)$/.test(e.name) && !/\.test\./.test(e.name)) out.push(rel)
  }
  return out
}

function wezly(rel: string): { sf: ts.SourceFile; wszystkie: ts.Node[] } {
  const sf = ts.createSourceFile(rel, readFileSync(path.join(ROOT, rel), "utf8"), ts.ScriptTarget.Latest, true, rel.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
  const wszystkie: ts.Node[] = []
  const odwiedz = (n: ts.Node) => {
    wszystkie.push(n)
    ts.forEachChild(n, odwiedz)
  }
  odwiedz(sf)
  return { sf, wszystkie }
}

const TOLOCALE = new Set(["toLocaleString", "toLocaleDateString", "toLocaleTimeString"])
const INTL = new Set(["NumberFormat", "DateTimeFormat"])

function pozycja(sf: ts.SourceFile, n: ts.Node): string {
  return `${sf.fileName}:${sf.getLineAndCharacterOfPosition(n.getStart()).line + 1}`
}

describe("liczby i daty zgodnie z językiem interfejsu (17.13)", () => {
  it("żadne źródło nie podaje stałego locale do toLocale…String ani Intl.*Format", () => {
    const naruszenia: string[] = []
    for (const rel of [...pliki("app"), ...pliki("components"), ...pliki("lib")]) {
      if (WYJATKI_LOCALE.has(rel)) continue
      const { sf, wszystkie } = wezly(rel)
      for (const n of wszystkie) {
        if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && TOLOCALE.has(n.expression.name.text)) {
          const a = n.arguments[0]
          if (a && ts.isStringLiteralLike(a)) naruszenia.push(`${pozycja(sf, n)} ${n.expression.name.text}("${a.text}")`)
          // Bez argumentu = locale przeglądarki, nie języka interfejsu (znacznik czasu po polsku w EN i odwrotnie).
          if (!a) naruszenia.push(`${pozycja(sf, n)} ${n.expression.name.text}() bez locale`)
        }
        if (ts.isNewExpression(n) && ts.isPropertyAccessExpression(n.expression) && n.expression.expression.getText(sf) === "Intl" && INTL.has(n.expression.name.text)) {
          const a = n.arguments?.[0]
          if (a && ts.isStringLiteralLike(a)) naruszenia.push(`${pozycja(sf, n)} Intl.${n.expression.name.text}("${a.text}")`)
        }
      }
    }
    expect(naruszenia).toEqual([])
  })

  it("toFixed nie jest wypisywany wprost jako treść JSX (użyj fx z useFormaty)", () => {
    const naruszenia: string[] = []
    for (const rel of [...pliki("app"), ...pliki("components")].filter((p) => p.endsWith(".tsx"))) {
      const { sf, wszystkie } = wezly(rel)
      for (const n of wszystkie) {
        if (!(ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === "toFixed")) continue
        let wTresci = false
        for (let p: ts.Node | undefined = n.parent; p; p = p.parent) {
          if (ts.isCallExpression(p) && ts.isIdentifier(p.expression) && p.expression.text === "t") break
          if (ts.isJsxAttribute(p)) break
          if (ts.isJsxExpression(p) && (ts.isJsxElement(p.parent) || ts.isJsxFragment(p.parent))) {
            wTresci = true
            break
          }
          if (ts.isFunctionLike(p) && !ts.isArrowFunction(p)) break
        }
        if (wTresci) naruszenia.push(pozycja(sf, n))
      }
    }
    expect(naruszenia).toEqual([])
  })
})
