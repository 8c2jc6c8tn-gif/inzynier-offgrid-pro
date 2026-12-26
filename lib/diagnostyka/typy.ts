/**
 * Report contract v1 as TypeScript types (docs/standards/21-diagnostyka-awarii.md, 21.4; schema:
 * docs/przyklady/diagnostyka/raport-bledu.v1.schema.json). The schema is the binding source; these types only
 * mirror it for the compiler. A field not in the schema must never appear here (a new field = a new schema version).
 */

export type KategoriaBledu =
  | "uncaught-exception"
  | "unhandled-rejection"
  | "render-error"
  | "action-error"
  | "storage-error"
  | "network-error"
  | "print-error"
  | "native-crash"
  | "other"

export type RamkaStosu = { fn?: string; file: string; line: number; column: number }

type Wspolne = { seq: number; tMs: number }

export type ZdarzenieHistorii =
  | (Wspolne & { type: "screen.open"; screenId: string })
  | (Wspolne & { type: "action.start"; actionId: string })
  | (Wspolne & { type: "action.end"; actionId: string; outcome: "success" | "cancelled" })
  | (Wspolne & { type: "action.error"; actionId: string; errorCode: string })
  | (Wspolne & { type: "network.change"; online: boolean })
  | (Wspolne & { type: "request.result"; endpointId: string; httpStatus: number; durationMs: number })
  | (Wspolne & { type: "print.start"; printId: string })
  | (Wspolne & { type: "print.error"; printId: string; errorCode: string })
  | (Wspolne & { type: "app.versions"; appVersion: string; swVersion: string })

/** An event as held in the live buffer: monotonic timestamp instead of the relative `tMs` (computed when the report is built). */
type BezCzasuWzglednego<T> = T extends unknown ? Omit<T, "tMs"> : never
export type ZdarzenieWBuforze = BezCzasuWzglednego<ZdarzenieHistorii> & { t: number }

export type WersjaSystemu = number | "unknown"

export type RaportBledu = {
  schemaVersion: 1
  reportId: string
  synthetic: boolean
  app: { id: string; version: string; buildId: string; environment: "production" | "staging" | "test" | "development" }
  occurredAt: string
  sessionId: string
  consent: { mode: "automatic" | "one-time"; noticeVersion: number }
  device: {
    runtime: "web" | "capacitor-android" | "capacitor-ios" | "capacitor-electron" | "unknown"
    category: "phone" | "tablet" | "desktop" | "unknown"
    os: {
      family: "android" | "ios" | "ipados" | "windows" | "macos" | "linux" | "chromeos" | "other" | "unknown"
      major: WersjaSystemu
    }
    browser: {
      family: "chrome" | "edge" | "firefox" | "safari" | "samsung-internet" | "webview" | "other" | "unknown"
      major: WersjaSystemu
    }
    viewport: "w-xs" | "w-sm" | "w-md" | "w-lg" | "w-xl" | "unknown"
    displayMode: "browser" | "standalone" | "unknown"
  }
  context: { screenId: string; actionId?: string; online: boolean | "unknown" }
  error: { category: KategoriaBledu; code: string; stack: RamkaStosu[] }
  history: { events: ZdarzenieHistorii[] }
  occurrences: number
  truncated: boolean
  truncatedParts?: Array<"history" | "stack" | "report">
}

export type KatalogIdentyfikatorow = {
  appId: string
  screens: readonly string[]
  actions: readonly string[]
  endpoints: readonly string[]
  prints: readonly string[]
  errorCodes: readonly string[]
}

/** Result of the five checks of 21.4 (structure, catalogue, privacy, size, consistency); empty lists = passed. */
export type WynikKontroli = {
  przyjety: boolean
  struktura: string[]
  katalog: string[]
  prywatnosc: string[]
  rozmiar: string[]
  spojnosc: string[]
}
