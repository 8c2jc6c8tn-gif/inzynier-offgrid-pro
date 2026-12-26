'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/**
 * Starts the diagnostic history and the capture of real errors (docs/standards/21-diagnostyka-awarii.md).
 * Renders nothing. The code of the diagnostics is a separate chunk loaded when the browser is idle, so it never
 * competes with the first paint (perf review 24.12.2026); until then nothing is recorded. A failure of the
 * diagnostics never reaches the app: the dynamic import is guarded and the modules swallow their own errors (21.2 pkt 7).
 */
const ODROCZENIE_MS = 2000

type Przechwytywanie = typeof import('@/lib/diagnostyka/przechwytywanie')
let wczytane: Promise<Przechwytywanie | null> | null = null

function wczytaj(): Promise<Przechwytywanie | null> {
  wczytane ??= import('@/lib/diagnostyka/przechwytywanie')
    .then(async (m) => {
      await m.uruchomDiagnostyke()
      return m
    })
    .catch(() => null)
  return wczytane
}

export function DiagnostykaStart() {
  const sciezka = usePathname()

  useEffect(() => {
    let anulowano = false
    const uruchom = () => {
      void wczytaj().then((m) => {
        if (!anulowano) m?.ekranOtwarty(sciezka)
      })
    }
    // the first screen waits until the browser is idle; later screens use the already loaded chunk at once
    if (wczytane) {
      uruchom()
      return () => {
        anulowano = true
      }
    }
    if (typeof requestIdleCallback === 'function') {
      const id = requestIdleCallback(uruchom, { timeout: ODROCZENIE_MS })
      return () => {
        anulowano = true
        cancelIdleCallback(id)
      }
    }
    const id = setTimeout(uruchom, ODROCZENIE_MS)
    return () => {
      anulowano = true
      clearTimeout(id)
    }
  }, [sciezka])

  return null
}
