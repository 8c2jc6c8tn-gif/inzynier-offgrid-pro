/**
 * CSRF dla `/api/*` (standard 7.10 pkt 4, 18.5): Route Handlery nie mają wbudowanej kontroli pochodzenia, jaką Next.js
 * daje akcjom serwerowym, więc `proxy.ts` porównuje tu nagłówek `Origin` z hostem żądania — ta sama zasada.
 */
const METODY_BEZ_SKUTKOW = new Set(["GET", "HEAD", "OPTIONS"])

export function obcePochodzenie(metoda: string, naglowki: Headers): boolean {
  if (METODY_BEZ_SKUTKOW.has(metoda.toUpperCase())) return false
  const origin = naglowki.get("origin")
  const host = naglowki.get("x-forwarded-host") ?? naglowki.get("host")
  // Every browser sends Origin with a mutating fetch; without it the source is unknown, so the request is refused.
  if (!origin || !host) return true
  try {
    return new URL(origin).host !== host.split(",")[0].trim()
  } catch {
    return true
  }
}
