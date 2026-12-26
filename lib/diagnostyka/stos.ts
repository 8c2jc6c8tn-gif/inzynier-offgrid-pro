/**
 * Sanitised stack frames for a report (docs/standards/21-diagnostyka-awarii.md, 21.3, 21.4).
 * Never the raw `error.message` and never a raw stack: a frame keeps only a path relative to the build (no scheme,
 * host, query or user's file system path), a function name of code and line/column. A frame that cannot be cleaned
 * (extension, `blob:`, a local file, another origin) becomes `{ file: "external", line: 0, column: 0 }`.
 */
import type { RamkaStosu } from "./typy"

export const MAKS_RAMEK = 20
const ZEWNETRZNA: RamkaStosu = { file: "external", line: 0, column: 0 }
const WZORZEC_PLIKU = /^(?:[A-Za-z0-9_-]+\/){0,6}[A-Za-z0-9_-][A-Za-z0-9_.-]{0,95}$/
const WZORZEC_FUNKCJI = /^(?:[A-Za-z_$][A-Za-z0-9_$.]{0,63}|anonymous)$/

function oczyscPlik(adres: string, wlasnePochodzenie: string): string | null {
  let url: URL
  try {
    url = new URL(adres)
  } catch {
    return null
  }
  if ((url.protocol !== "http:" && url.protocol !== "https:") || url.origin !== wlasnePochodzenie) return null
  // Segments outside [A-Za-z0-9_.-] (Next.js dynamic folders `[id]`, percent-encoding) are flattened to "_"; the path keeps only
  // the last 7 segments (6 directories + file) and the file name at most 96 characters, as the schema requires.
  const segmenty = url.pathname.split("/").filter(Boolean).map((s) => s.replace(/[^A-Za-z0-9_.-]/g, "_"))
  if (segmenty.length === 0) return null
  const przyciete = segmenty.slice(-7)
  const plik = przyciete[przyciete.length - 1]
  if (plik.length > 96) przyciete[przyciete.length - 1] = plik.slice(-96)
  const wynik = przyciete.join("/")
  return WZORZEC_PLIKU.test(wynik) && wynik.length <= 160 ? wynik : null
}

function oczyscFunkcje(nazwa: string | undefined): string {
  if (!nazwa) return "anonymous"
  const czysta = nazwa.replace(/^(?:async|new)\s+/, "").trim()
  return WZORZEC_FUNKCJI.test(czysta) ? czysta : "anonymous"
}

const liczba = (tekst: string) => Math.min(10_000_000, Math.max(0, Number.parseInt(tekst, 10) || 0))

// "at fn (https://host/a.js:1:2)" / "at https://host/a.js:1:2" (V8) and "fn@https://host/a.js:1:2" (Firefox, Safari)
const RAMKA_V8 = /^\s*at\s+(?:(.*?)\s+\()?(.*?):(\d+):(\d+)\)?\s*$/
const RAMKA_GECKO = /^(.*?)@(.*?):(\d+):(\d+)\s*$/

/**
 * @param stos       `error.stack` as given by the engine (or undefined)
 * @param pochodzenie origin of the page; frames from any other origin are `external`
 */
export function oczyscStos(stos: string | undefined, pochodzenie: string): { ramki: RamkaStosu[]; przyciety: boolean } {
  if (!stos) return { ramki: [], przyciety: false }
  const ramki: RamkaStosu[] = []
  let przyciety = false
  for (const linia of stos.split("\n")) {
    const trafienie = RAMKA_V8.exec(linia) ?? RAMKA_GECKO.exec(linia)
    if (!trafienie) continue
    if (ramki.length >= MAKS_RAMEK) {
      przyciety = true
      break
    }
    const [, nazwa, adres, linia1, kolumna] = trafienie
    const plik = oczyscPlik(adres, pochodzenie)
    ramki.push(plik ? { fn: oczyscFunkcje(nazwa), file: plik, line: liczba(linia1), column: liczba(kolumna) } : { ...ZEWNETRZNA })
  }
  return { ramki, przyciety }
}

/** Fingerprint for merging repeats within a session: code + frames without columns and without chunk hashes. */
export function odciskStosu(kod: string, ramki: RamkaStosu[]): string {
  return [kod, ...ramki.map((r) => `${r.fn ?? ""}@${r.file.replace(/-[0-9a-f]{6,}(?=\.js$)/, "")}:${r.line}`)].join("|")
}
