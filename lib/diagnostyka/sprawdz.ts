/**
 * The five report checks of docs/standards/21-diagnostyka-awarii.md, 21.4: structure, catalogue, privacy, size,
 * consistency. A TypeScript port of the reference `docs/przyklady/diagnostyka/sprawdz-raport.mjs` (that file needs
 * Node: `node:fs`, `Buffer`), with the same logic so the device and the server judge a report the same way;
 * `__tests__/sprawdz.test.ts` runs both on the same inputs and requires identical results.
 *
 * The schema validator knows only the keywords the schema uses and THROWS on any other, so nothing is silently skipped.
 * Passing the schema is not enough: catalogue, privacy and size are separate checks (an identifier such as
 * `ekran.jan-kowalski` has a valid shape, only the catalogue rejects it).
 */
import schematRaportu from "@/docs/przyklady/diagnostyka/raport-bledu.v1.schema.json"
import type { KatalogIdentyfikatorow, WynikKontroli } from "./typy"

export const LIMIT_RAPORTU_BAJTY = 128 * 1024
export const LIMIT_HISTORII_BAJTY = 64 * 1024

type Schemat = Record<string, unknown>

const ADNOTACJE = new Set(["$schema", "$id", "$defs", "$comment", "title", "description"])
const OBSLUGIWANE = new Set([
  ...ADNOTACJE, "$ref", "type", "const", "enum", "properties", "required", "additionalProperties", "items",
  "minItems", "maxItems", "minLength", "maxLength", "pattern", "minimum", "maximum", "oneOf",
])

function typJson(v: unknown): string {
  if (v === null) return "null"
  if (Array.isArray(v)) return "array"
  if (typeof v === "number") return Number.isInteger(v) ? "integer" : "number"
  return typeof v
}

function pasujeTyp(v: unknown, typ: string): boolean {
  const t = typJson(v)
  return t === typ || (typ === "number" && t === "integer")
}

const rowne = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

function rozwiazRef(korzen: Schemat, ref: string): Schemat {
  if (!ref.startsWith("#/")) throw new Error(`Nieobsługiwany $ref: ${ref}`)
  return ref.slice(2).split("/").reduce<unknown>((w, k) => {
    if (w == null || typeof w !== "object" || !(k in (w as object))) throw new Error(`Nierozwiązywalny $ref: ${ref}`)
    return (w as Record<string, unknown>)[k]
  }, korzen) as Schemat
}

function waliduj(schemat: Schemat, wartosc: unknown, sciezka: string, korzen: Schemat, bledy: string[]): void {
  for (const k of Object.keys(schemat)) {
    if (!OBSLUGIWANE.has(k)) throw new Error(`Nieobsługiwane słowo kluczowe schematu "${k}" w ${sciezka}`)
  }
  if (typeof schemat.$ref === "string") return waliduj(rozwiazRef(korzen, schemat.$ref), wartosc, sciezka, korzen, bledy)

  if ("const" in schemat && !rowne(wartosc, schemat.const)) {
    bledy.push(`${sciezka}: oczekiwano ${JSON.stringify(schemat.const)}`)
    return
  }
  const lista = schemat.enum as unknown[] | undefined
  if (lista && !lista.some((e) => rowne(e, wartosc))) {
    bledy.push(`${sciezka}: wartość spoza listy dozwolonych`)
    return
  }
  if (typeof schemat.type === "string" && !pasujeTyp(wartosc, schemat.type)) {
    bledy.push(`${sciezka}: oczekiwano typu ${schemat.type}, jest ${typJson(wartosc)}`)
    return
  }
  const warianty = schemat.oneOf as Schemat[] | undefined
  if (warianty) {
    const pasujace = warianty.filter((s) => {
      const b: string[] = []
      waliduj(s, wartosc, sciezka, korzen, b)
      return b.length === 0
    })
    if (pasujace.length !== 1) bledy.push(`${sciezka}: wartość pasuje do ${pasujace.length} wariantów (oneOf), wymagany dokładnie 1`)
  }
  if (typeof wartosc === "string") {
    const dl = [...wartosc].length
    if (schemat.minLength != null && dl < (schemat.minLength as number)) bledy.push(`${sciezka}: tekst krótszy niż ${schemat.minLength}`)
    if (schemat.maxLength != null && dl > (schemat.maxLength as number)) bledy.push(`${sciezka}: tekst dłuższy niż ${schemat.maxLength}`)
    if (typeof schemat.pattern === "string" && !new RegExp(schemat.pattern, "u").test(wartosc)) bledy.push(`${sciezka}: tekst niezgodny ze wzorcem`)
  }
  if (typeof wartosc === "number") {
    if (schemat.minimum != null && wartosc < (schemat.minimum as number)) bledy.push(`${sciezka}: mniej niż ${schemat.minimum}`)
    if (schemat.maximum != null && wartosc > (schemat.maximum as number)) bledy.push(`${sciezka}: więcej niż ${schemat.maximum}`)
  }
  if (Array.isArray(wartosc)) {
    if (schemat.minItems != null && wartosc.length < (schemat.minItems as number)) bledy.push(`${sciezka}: mniej niż ${schemat.minItems} elementów`)
    if (schemat.maxItems != null && wartosc.length > (schemat.maxItems as number)) bledy.push(`${sciezka}: więcej niż ${schemat.maxItems} elementów`)
    if (schemat.items) wartosc.forEach((el, i) => waliduj(schemat.items as Schemat, el, `${sciezka}[${i}]`, korzen, bledy))
  }
  if (typJson(wartosc) === "object") {
    const obiekt = wartosc as Record<string, unknown>
    for (const r of (schemat.required as string[] | undefined) ?? []) {
      if (!(r in obiekt)) bledy.push(`${sciezka}: brak wymaganego pola "${r}"`)
    }
    const props = (schemat.properties as Record<string, Schemat> | undefined) ?? {}
    for (const [k, v] of Object.entries(obiekt)) {
      if (k in props) waliduj(props[k], v, `${sciezka}.${k}`, korzen, bledy)
      else if (schemat.additionalProperties === false) bledy.push(`${sciezka}: niedozwolone pole "${k}"`)
    }
  }
}

export function sprawdzStrukture(raport: unknown, schemat: Schemat = schematRaportu as Schemat): string[] {
  const bledy: string[] = []
  waliduj(schemat, raport, "$", schemat, bledy)
  return bledy
}

// ---------- 2. Katalog ----------

type Dowolny = Record<string, any> | undefined // eslint-disable-line @typescript-eslint/no-explicit-any

export function sprawdzKatalog(raport: unknown, katalog: KatalogIdentyfikatorow): string[] {
  const r = raport as Dowolny
  const bledy: string[] = []
  const w = (zbior: keyof Omit<KatalogIdentyfikatorow, "appId">, wartosc: unknown, sciezka: string) => {
    if (wartosc !== undefined && !(katalog[zbior] as readonly unknown[] | undefined)?.includes(wartosc)) {
      bledy.push(`${sciezka}: "${String(wartosc)}" spoza katalogu (${zbior})`)
    }
  }
  if (r?.app?.id !== katalog.appId) bledy.push("$.app.id: inna aplikacja niż katalog")
  w("screens", r?.context?.screenId, "$.context.screenId")
  w("actions", r?.context?.actionId, "$.context.actionId")
  w("errorCodes", r?.error?.code, "$.error.code")
  ;((r?.history?.events ?? []) as Array<Record<string, unknown>>).forEach((z, i) => {
    const s = `$.history.events[${i}]`
    w("screens", z.screenId, `${s}.screenId`)
    w("actions", z.actionId, `${s}.actionId`)
    w("endpoints", z.endpointId, `${s}.endpointId`)
    w("prints", z.printId, `${s}.printId`)
    w("errorCodes", z.errorCode, `${s}.errorCode`)
  })
  return bledy
}

// ---------- 3. Prywatność ----------

const ZAKAZANE_KLUCZE =
  /^(?:message|msg|userAgent|ua|url|href|uri|path|query|email|e-?mail|name|firstName|lastName|user|userId|accountId|installId|installationId|deviceId|deviceModel|model|serial|ip|ipAddress|location|lat|lng|lon|latitude|longitude|cookie|cookies|headers|authorization|token|password|body|payload|request|response|formData|value|values|screenshot|content|fileName|filename)$/i

type Wzorzec = { test: (t: string) => boolean }
const ZAKAZANE_WZORCE: Array<[string, Wzorzec]> = [
  ["e-mail lub znak @", /@/],
  ["adres URL (schemat://)", /[a-z][a-z0-9+.-]*:\/\//i],
  ["query string lub fragment (? # & =)", /[?#&=]/],
  ["biały znak (dowolny tekst, nie identyfikator)", /\s/u],
  ["token JWT", /eyJ[A-Za-z0-9_-]{5,}/],
  ["nagłówek autoryzacji", /\b(?:bearer|basic)\b/i],
  ["adres IPv4", /\b\d{1,3}(?:\.\d{1,3}){3}\b/],
  ["adres IPv6", /\b[0-9a-f]{1,4}(?::[0-9a-f]{0,4}){2,7}\b/i],
  ["ciąg co najmniej 9 cyfr (PESEL, telefon, numer seryjny)", /\d{9,}/],
  ["długi ciąg o wysokiej entropii (sekret, klucz)", { test: (t) => (t.match(/[A-Za-z0-9+_-]{32,}/g) ?? []).some((c) => (c.match(/\d/g) ?? []).length >= 4) }],
  ["ścieżka systemowa użytkownika", /(?:^|[/\\])(?:users|home|documents|dokumenty|desktop|pulpit|downloads|pobrane|pictures|obrazy|appdata)(?:[/\\]|$)/i],
  ["ścieżka Windows lub ukośnik wsteczny", /^[A-Za-z]:|\\/],
  ["wyjście poza katalog (..)", /\.\./],
]

const WYJATKI_HEURYSTYK: Record<string, Set<string>> = {
  "ciąg co najmniej 9 cyfr (PESEL, telefon, numer seryjny)": new Set(["$.reportId", "$.sessionId", "$.app.buildId"]),
  "długi ciąg o wysokiej entropii (sekret, klucz)": new Set(["$.reportId", "$.sessionId", "$.app.buildId"]),
  "adres IPv6": new Set(["$.occurredAt"]),
  // LOCAL DEVIATION from the reference (see docs/wklad-do-standardu.md, 26.12.2026): the whole-word list of the path rule contains
  // "desktop", so the schema's own value `device.category = "desktop"` was rejected and no desktop could ever report.
  "ścieżka systemowa użytkownika": new Set(["$.device.category"]),
}

function przejdz(w: unknown, sciezka: string, odwiedz: (w: unknown, sciezka: string) => void): void {
  odwiedz(w, sciezka)
  if (Array.isArray(w)) w.forEach((el, i) => przejdz(el, `${sciezka}[${i}]`, odwiedz))
  else if (w && typeof w === "object") for (const [k, v] of Object.entries(w)) przejdz(v, `${sciezka}.${k}`, odwiedz)
}

export function sprawdzPrywatnosc(raport: unknown): string[] {
  const bledy: string[] = []
  przejdz(raport, "$", (w, sciezka) => {
    if (w && typeof w === "object" && !Array.isArray(w)) {
      for (const k of Object.keys(w)) if (ZAKAZANE_KLUCZE.test(k)) bledy.push(`${sciezka}: zakazane pole "${k}"`)
    }
    if (typeof w !== "string") return
    for (const [opis, wzorzec] of ZAKAZANE_WZORCE) {
      if (WYJATKI_HEURYSTYK[opis]?.has(sciezka)) continue
      if (wzorzec.test(w)) bledy.push(`${sciezka}: ${opis}`)
    }
  })
  return bledy
}

// ---------- 4. Rozmiar ----------

/** One way of counting size everywhere: UTF-8 bytes of `JSON.stringify(value)` without indentation (21.2 pkt 2). */
export function rozmiarBajty(wartosc: unknown): number {
  return new TextEncoder().encode(JSON.stringify(wartosc)).length
}

export function sprawdzRozmiar(raport: unknown, limit = LIMIT_RAPORTU_BAJTY): string[] {
  const r = raport as Dowolny
  const bledy: string[] = []
  const rozmiar = rozmiarBajty(raport)
  if (rozmiar > limit) bledy.push(`$: raport ma ${rozmiar} B UTF-8, limit ${limit} B`)
  const h = rozmiarBajty(r?.history?.events ?? [])
  if (h > LIMIT_HISTORII_BAJTY) bledy.push(`$.history: historia ma ${h} B UTF-8, limit ${LIMIT_HISTORII_BAJTY} B`)
  return bledy
}

// ---------- 5. Spójność ----------

export function sprawdzSpojnosc(raport: unknown): string[] {
  const r = raport as Dowolny
  const bledy: string[] = []
  const zd = (r?.history?.events ?? []) as Array<{ seq: number; tMs: number }>
  for (let i = 1; i < zd.length; i++) {
    if (!(zd[i].seq > zd[i - 1].seq)) bledy.push(`$.history.events[${i}].seq: numery muszą rosnąć`)
    if (zd[i].tMs < zd[i - 1].tMs) bledy.push(`$.history.events[${i}].tMs: czas względny nie może się cofać`)
  }
  const czesci = (r?.truncatedParts ?? []) as string[]
  if (czesci.length > 0 && r?.truncated !== true) bledy.push("$.truncated: truncatedParts niepuste, a truncated nie jest true")
  if (r?.truncated === true && czesci.length === 0) bledy.push("$.truncatedParts: przy truncated true wskaż, co skrócono")
  if (new Set(czesci).size !== czesci.length) bledy.push("$.truncatedParts: powtórzone wartości")
  return bledy
}

// ---------- Całość ----------

export function sprawdzRaport(raport: unknown, { katalog }: { katalog?: KatalogIdentyfikatorow } = {}): WynikKontroli {
  const wynik = {
    struktura: sprawdzStrukture(raport),
    katalog: katalog ? sprawdzKatalog(raport, katalog) : ["(pominięto: brak katalogu projektu)"],
    prywatnosc: sprawdzPrywatnosc(raport),
    rozmiar: sprawdzRozmiar(raport),
    spojnosc: sprawdzSpojnosc(raport),
  }
  const przyjety = katalog != null && Object.values(wynik).every((b) => b.length === 0)
  return { przyjety, ...wynik }
}
