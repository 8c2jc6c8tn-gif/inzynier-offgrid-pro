import dane from "./wersja-dane.json"
import type { Language } from "./i18n/language"

/**
 * Version list shown in Settings → "Co nowego". The data file is written by `tools/wersja.py` (owner's rule, D115):
 * never edit it by hand and never copy the number into code. Every point exists in Polish, English and Russian
 * (`CHANGELOG.md`, `CHANGELOG.en.md`, `CHANGELOG.ru.md`), already split into what / impact / when, so the screen never parses text.
 */
export type PunktWydania = { co: string; wplyw: string; kiedy: string }
export type WydanieAplikacji = { version: string; date: string; points: Record<Language, PunktWydania>[] }

export const WYDANIA_APLIKACJI: readonly WydanieAplikacji[] = dane.releases
/** Newest release number, from the same file as the list (so the number and the list can never disagree). */
export const NUMER_NAJNOWSZEJ_WERSJI: string = dane.version
