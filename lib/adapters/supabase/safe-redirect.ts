/**
 * docs/standards/18-logowanie.md, 18.2 i 07-bezpieczenstwo.md, 7.10 pkt 5 — magic link/OAuth/klucz dostępu niosą
 * adres powrotny (`?next=...`), klasyczny wektor open redirect. Przechodzi tylko ścieżka względna w tej aplikacji.
 * Sam prefiks nie wystarcza: przeglądarka czyta `\` jak `/` i pomija tabulatory, więc `/\host` i `/<tab>/host`
 * prowadzą na obcy host — dlatego ścieżka jest też rozwiązywana względem stałego, fikcyjnego originu.
 */
const DOMYSLNA = "/"
const MAKS_DLUGOSC = 2048
const ORIGIN_TESTOWY = "https://app.invalid"

export function safeNextPath(next: string | null | undefined): string {
  if (typeof next !== "string" || next.length > MAKS_DLUGOSC) return DOMYSLNA
  if (!next.startsWith("/") || next.startsWith("//")) return DOMYSLNA
  if (/[\\\u0000-\u001f\u007f]/.test(next)) return DOMYSLNA
  let url: URL
  try {
    url = new URL(next, ORIGIN_TESTOWY)
  } catch {
    return DOMYSLNA
  }
  if (url.origin !== ORIGIN_TESTOWY || url.pathname.startsWith("//")) return DOMYSLNA
  // Going back to a login page would loop.
  if (url.pathname === "/auth" || url.pathname.startsWith("/auth/")) return DOMYSLNA
  return next
}
