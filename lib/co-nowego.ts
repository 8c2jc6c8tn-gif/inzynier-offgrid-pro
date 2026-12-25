import dane from "./wersja-dane.json"

/**
 * Version list shown in Settings → "Co nowego". The data file is written by `tools/wersja.py` (owner's rule, D115):
 * never edit it by hand and never copy the number into code. Point texts are plain text for non-technical readers, Polish only.
 */
export type WydanieAplikacji = { version: string; date: string; points: string[] }

export const WYDANIA_APLIKACJI: readonly WydanieAplikacji[] = dane.releases
/** Newest release number, from the same file as the list (so the number and the list can never disagree). */
export const NUMER_NAJNOWSZEJ_WERSJI: string = dane.version
