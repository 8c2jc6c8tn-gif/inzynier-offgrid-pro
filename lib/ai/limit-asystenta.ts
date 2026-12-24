/**
 * Limity asystenta AI po stronie serwera (standard 7.4, 9.6; decyzja D113). Osobne liczniki od odczytu kart
 * (`odczyt-karty/limit.ts` — tam opis ograniczeń limitu w pamięci procesu).
 */
import { utworzLimiterPodwojny, type Limiter } from "./odczyt-karty/limit"

export const MAKS_ZNAKOW_PYTANIA = 2000
export const LIMIT_ASYSTENTA_NA_KLUCZ = { maks: 30, oknoMs: 60 * 60 * 1000 } as const
export const LIMIT_ASYSTENTA_GLOBALNY = { maks: 200, oknoMs: 24 * 60 * 60 * 1000 } as const

export const utworzLimiterAsystenta = (teraz?: () => number): Limiter =>
  utworzLimiterPodwojny(LIMIT_ASYSTENTA_NA_KLUCZ, LIMIT_ASYSTENTA_GLOBALNY, teraz)
