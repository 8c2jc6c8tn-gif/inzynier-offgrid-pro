/**
 * Device description for a report (docs/standards/21-diagnostyka-awarii.md, 21.4 pkt 1): families and major versions
 * only, from closed lists. The full User-Agent is read here, on the device, and never leaves this function.
 */
import type { RaportBledu } from "./typy"

type Urzadzenie = RaportBledu["device"]

const wersja = (tekst: string | undefined): number | "unknown" => {
  const n = tekst ? Number.parseInt(tekst, 10) : Number.NaN
  return Number.isFinite(n) && n >= 0 && n <= 999 ? n : "unknown"
}

export function przedzialSzerokosci(px: number): Urzadzenie["viewport"] {
  if (!Number.isFinite(px) || px <= 0) return "unknown"
  if (px < 360) return "w-xs"
  if (px < 600) return "w-sm"
  if (px < 1024) return "w-md"
  if (px < 1440) return "w-lg"
  return "w-xl"
}

export function opisUrzadzenia(ua: string, opcje: { maxTouchPoints: number; szerokosc: number; standalone: boolean | undefined }): Urzadzenie {
  const iPad = /iPad/.test(ua) || (/Macintosh/.test(ua) && opcje.maxTouchPoints > 1)
  const iPhone = /iPhone|iPod/.test(ua)

  let os: Urzadzenie["os"] = { family: "unknown", major: "unknown" }
  if (/Android/.test(ua)) os = { family: "android", major: wersja(/Android (\d+)/.exec(ua)?.[1]) }
  else if (iPhone) os = { family: "ios", major: wersja(/OS (\d+)[_.]/.exec(ua)?.[1]) }
  else if (iPad) os = { family: "ipados", major: wersja(/OS (\d+)[_.]/.exec(ua)?.[1] ?? /Version\/(\d+)/.exec(ua)?.[1]) }
  else if (/Windows NT/.test(ua)) os = { family: "windows", major: wersja(/Windows NT (\d+)/.exec(ua)?.[1]) }
  else if (/Macintosh|Mac OS X/.test(ua)) os = { family: "macos", major: wersja(/Mac OS X (\d+)[_.]/.exec(ua)?.[1]) }
  else if (/CrOS/.test(ua)) os = { family: "chromeos", major: "unknown" }
  else if (/Linux/.test(ua)) os = { family: "linux", major: "unknown" }
  else if (ua) os = { family: "other", major: "unknown" }

  let browser: Urzadzenie["browser"] = { family: "unknown", major: "unknown" }
  if (/Edg(?:e|A|iOS)?\//.test(ua)) browser = { family: "edge", major: wersja(/Edg(?:e|A|iOS)?\/(\d+)/.exec(ua)?.[1]) }
  else if (/SamsungBrowser\//.test(ua)) browser = { family: "samsung-internet", major: wersja(/SamsungBrowser\/(\d+)/.exec(ua)?.[1]) }
  else if (/Firefox\/|FxiOS\//.test(ua)) browser = { family: "firefox", major: wersja(/(?:Firefox|FxiOS)\/(\d+)/.exec(ua)?.[1]) }
  else if (/Android/.test(ua) && /; wv\)/.test(ua)) browser = { family: "webview", major: wersja(/Chrome\/(\d+)/.exec(ua)?.[1]) }
  else if (/Chrome\/|CriOS\//.test(ua)) browser = { family: "chrome", major: wersja(/(?:Chrome|CriOS)\/(\d+)/.exec(ua)?.[1]) }
  else if (/Safari\//.test(ua) && /Version\//.test(ua)) browser = { family: "safari", major: wersja(/Version\/(\d+)/.exec(ua)?.[1]) }
  else if (ua) browser = { family: "other", major: "unknown" }

  const category: Urzadzenie["category"] = !ua ? "unknown" : iPad || (/Android/.test(ua) && !/Mobile/.test(ua)) ? "tablet" : iPhone || /Mobi/.test(ua) ? "phone" : "desktop"

  return {
    runtime: "web",
    category,
    os,
    browser,
    viewport: przedzialSzerokosci(opcje.szerokosc),
    displayMode: opcje.standalone === undefined ? "unknown" : opcje.standalone ? "standalone" : "browser",
  }
}

/** Reads the real environment (browser only). */
export function opisBiezacegoUrzadzenia(): Urzadzenie {
  if (typeof navigator === "undefined" || typeof window === "undefined") return opisUrzadzenia("", { maxTouchPoints: 0, szerokosc: 0, standalone: undefined })
  let standalone: boolean | undefined
  try {
    standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
  } catch {
    standalone = undefined
  }
  return opisUrzadzenia(navigator.userAgent, { maxTouchPoints: navigator.maxTouchPoints ?? 0, szerokosc: window.innerWidth, standalone })
}
