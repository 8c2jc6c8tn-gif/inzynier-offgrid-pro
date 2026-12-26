// Accessibility e2e on a production build (WCAG 2.x A/AA rules of axe-core): every screen of the app in the light and in the
// dark theme, phone viewport (390 px). Found 26 + 2 findings on 24.12.2026 (3.63.6, docs/memory.md) — this test keeps the count at 0.
// Unlike the service worker tests it does not need the worker, so the browser blocks it (a fresh worker would only add noise).
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { after, before, test } from 'node:test'
import axe from 'axe-core'
import { ADRES, KORZEN, przegladarka, uruchomSerwer, zatrzymaj, zbuduj } from './pomocnicze.mjs'

/**
 * Routes excluded on purpose: `/wzornik` is the developer showcase of component states, and one example there paints the hover
 * look with a static class (`hover:bg-primary/80`) to show it — that is a demonstration, not a screen of the app.
 */
const POMIJANE = new Set(['/wzornik'])
const WSPOLBIEZNOSC = 4

function trasy() {
  const app = path.join(KORZEN, 'app')
  const wynik = ['/', '/ustawienia', '/wzornik', '/perspektywy', '/projekty']
  for (const d of fs.readdirSync(path.join(app, 'kalkulatory'))) {
    if (fs.existsSync(path.join(app, 'kalkulatory', d, 'page.tsx'))) wynik.push(`/kalkulatory/${d}`)
  }
  return wynik.filter((r) => !POMIJANE.has(r))
}

let serwer
let browser

before(async () => {
  if (process.env.E2E_BEZ_BUILDU !== '1') zbuduj()
  serwer = await uruchomSerwer()
  ;({ browser } = await przegladarka())
})

after(async () => {
  await browser?.close()
  await zatrzymaj(serwer)
})

/** All violations of one theme as `route: rule (n nodes) first target`, empty when the theme is clean. */
async function audyt(schemat) {
  const context = await browser.newContext({
    locale: 'pl-PL',
    colorScheme: schemat,
    viewport: { width: 390, height: 844 },
    serviceWorkers: 'block',
  })
  const lista = trasy()
  const uwagi = []
  let nastepna = 0
  async function robotnik() {
    const page = await context.newPage()
    while (nastepna < lista.length) {
      const trasa = lista[nastepna++]
      try {
        await page.goto(ADRES + trasa, { waitUntil: 'load', timeout: 30_000 })
        await page.waitForTimeout(250)
        await page.evaluate(axe.source)
        const wynik = await page.evaluate(async () => {
          const r = await globalThis.axe.run(document, { resultTypes: ['violations'] })
          return r.violations.map((v) => ({ id: v.id, n: v.nodes.length, cel: v.nodes[0].target.join(' ') }))
        })
        for (const v of wynik) uwagi.push(`${trasa}: ${v.id} (${v.n}) ${v.cel}`)
      } catch (blad) {
        uwagi.push(`${trasa}: audit failed — ${String(blad).slice(0, 120)}`)
      }
    }
    await page.close()
  }
  await Promise.all(Array.from({ length: WSPOLBIEZNOSC }, robotnik))
  await context.close()
  return uwagi
}

for (const schemat of ['light', 'dark']) {
  test(`no accessibility violations on any screen (${schemat} theme)`, { timeout: 600_000 }, async () => {
    const uwagi = await audyt(schemat)
    assert.deepEqual(uwagi, [], `axe-core violations:\n${uwagi.join('\n')}`)
  })
}
