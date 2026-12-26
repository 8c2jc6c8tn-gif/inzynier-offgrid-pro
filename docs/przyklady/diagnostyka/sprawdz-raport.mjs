#!/usr/bin/env node
// Kontrola raportu błędu wg standardu 21.4. Bez zależności (Node >= 20).
//
// Cztery OSOBNE kontrole, bo każda łapie inny rodzaj błędu:
//   1. struktura   — JSON Schema (raport-bledu.v1.schema.json), obiekty zamknięte,
//   2. katalog     — wartości identyfikatorów z zamkniętego katalogu projektu,
//   3. prywatność  — siatka bezpieczeństwa: wzorce danych osobowych i sekretów w tekstach,
//   4. rozmiar     — bajty UTF-8 JSON.stringify(raport) bez wcięć, limit 131072,
// plus spójność (kolejność seq/tMs, informacja o skróceniu).
//
// Walidator schematu obsługuje tylko podzbiór słów kluczowych użyty w schemacie
// i ZGŁASZA BŁĄD przy nieznanym słowie kluczowym, żeby nic nie było cicho pomijane.
// W projekcie można zamiast niego użyć Ajv (draft 2020-12); kontrole 2–4 zostają.
//
// Użycie: node sprawdz-raport.mjs <raport.json> [--katalog <katalog.json>]
// Kod wyjścia: 0 = raport przyjęty, 1 = odrzucony, 2 = błąd wywołania.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const KATALOG_TEGO_PLIKU = dirname(fileURLToPath(import.meta.url));
export const LIMIT_RAPORTU_BAJTY = 128 * 1024;
export const LIMIT_HISTORII_BAJTY = 64 * 1024;

export function wczytajJson(sciezka) {
  return JSON.parse(readFileSync(sciezka, 'utf8'));
}

export function wczytajSchemat() {
  return wczytajJson(join(KATALOG_TEGO_PLIKU, 'raport-bledu.v1.schema.json'));
}

// ---------- 1. Struktura: minimalny walidator JSON Schema ----------

const ADNOTACJE = new Set(['$schema', '$id', '$defs', '$comment', 'title', 'description']);
const OBSLUGIWANE = new Set([
  ...ADNOTACJE, '$ref', 'type', 'const', 'enum', 'properties', 'required',
  'additionalProperties', 'items', 'minItems', 'maxItems', 'minLength', 'maxLength',
  'pattern', 'minimum', 'maximum', 'oneOf',
]);

function typJson(v) {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  if (typeof v === 'number') return Number.isInteger(v) ? 'integer' : 'number';
  return typeof v;
}

function pasujeTyp(v, typ) {
  const t = typJson(v);
  return t === typ || (typ === 'number' && t === 'integer');
}

function rowne(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function rozwiazRef(korzen, ref) {
  if (!ref.startsWith('#/')) throw new Error(`Nieobsługiwany $ref: ${ref}`);
  return ref.slice(2).split('/').reduce((w, k) => {
    if (w == null || !(k in w)) throw new Error(`Nierozwiązywalny $ref: ${ref}`);
    return w[k];
  }, korzen);
}

function waliduj(schemat, wartosc, sciezka, korzen, bledy) {
  for (const k of Object.keys(schemat)) {
    if (!OBSLUGIWANE.has(k)) throw new Error(`Nieobsługiwane słowo kluczowe schematu "${k}" w ${sciezka}`);
  }
  if (schemat.$ref) return waliduj(rozwiazRef(korzen, schemat.$ref), wartosc, sciezka, korzen, bledy);

  if ('const' in schemat && !rowne(wartosc, schemat.const)) {
    bledy.push(`${sciezka}: oczekiwano ${JSON.stringify(schemat.const)}`);
    return;
  }
  if (schemat.enum && !schemat.enum.some((e) => rowne(e, wartosc))) {
    bledy.push(`${sciezka}: wartość spoza listy dozwolonych`);
    return;
  }
  if (schemat.type && !pasujeTyp(wartosc, schemat.type)) {
    bledy.push(`${sciezka}: oczekiwano typu ${schemat.type}, jest ${typJson(wartosc)}`);
    return;
  }
  if (schemat.oneOf) {
    const pasujace = schemat.oneOf.filter((s) => {
      const b = [];
      waliduj(s, wartosc, sciezka, korzen, b);
      return b.length === 0;
    });
    if (pasujace.length !== 1) bledy.push(`${sciezka}: wartość pasuje do ${pasujace.length} wariantów (oneOf), wymagany dokładnie 1`);
  }
  if (typeof wartosc === 'string') {
    const dl = [...wartosc].length;
    if (schemat.minLength != null && dl < schemat.minLength) bledy.push(`${sciezka}: tekst krótszy niż ${schemat.minLength}`);
    if (schemat.maxLength != null && dl > schemat.maxLength) bledy.push(`${sciezka}: tekst dłuższy niż ${schemat.maxLength}`);
    if (schemat.pattern && !new RegExp(schemat.pattern, 'u').test(wartosc)) bledy.push(`${sciezka}: tekst niezgodny ze wzorcem`);
  }
  if (typeof wartosc === 'number') {
    if (schemat.minimum != null && wartosc < schemat.minimum) bledy.push(`${sciezka}: mniej niż ${schemat.minimum}`);
    if (schemat.maximum != null && wartosc > schemat.maximum) bledy.push(`${sciezka}: więcej niż ${schemat.maximum}`);
  }
  if (Array.isArray(wartosc)) {
    if (schemat.minItems != null && wartosc.length < schemat.minItems) bledy.push(`${sciezka}: mniej niż ${schemat.minItems} elementów`);
    if (schemat.maxItems != null && wartosc.length > schemat.maxItems) bledy.push(`${sciezka}: więcej niż ${schemat.maxItems} elementów`);
    if (schemat.items) wartosc.forEach((el, i) => waliduj(schemat.items, el, `${sciezka}[${i}]`, korzen, bledy));
  }
  if (typJson(wartosc) === 'object') {
    for (const r of schemat.required ?? []) {
      if (!(r in wartosc)) bledy.push(`${sciezka}: brak wymaganego pola "${r}"`);
    }
    const props = schemat.properties ?? {};
    for (const [k, v] of Object.entries(wartosc)) {
      if (k in props) waliduj(props[k], v, `${sciezka}.${k}`, korzen, bledy);
      else if (schemat.additionalProperties === false) bledy.push(`${sciezka}: niedozwolone pole "${k}"`);
    }
  }
}

export function sprawdzStrukture(raport, schemat = wczytajSchemat()) {
  const bledy = [];
  waliduj(schemat, raport, '$', schemat, bledy);
  return bledy;
}

// ---------- 2. Katalog: wartości z zamkniętej listy projektu ----------

export function sprawdzKatalog(raport, katalog) {
  const bledy = [];
  const w = (zbior, wartosc, sciezka) => {
    if (wartosc !== undefined && !katalog[zbior]?.includes(wartosc)) bledy.push(`${sciezka}: "${wartosc}" spoza katalogu (${zbior})`);
  };
  if (raport?.app?.id !== katalog.appId) bledy.push('$.app.id: inna aplikacja niż katalog');
  w('screens', raport?.context?.screenId, '$.context.screenId');
  w('actions', raport?.context?.actionId, '$.context.actionId');
  w('errorCodes', raport?.error?.code, '$.error.code');
  (raport?.history?.events ?? []).forEach((z, i) => {
    const s = `$.history.events[${i}]`;
    w('screens', z.screenId, `${s}.screenId`);
    w('actions', z.actionId, `${s}.actionId`);
    w('endpoints', z.endpointId, `${s}.endpointId`);
    w('prints', z.printId, `${s}.printId`);
    w('errorCodes', z.errorCode, `${s}.errorCode`);
  });
  return bledy;
}

// ---------- 3. Prywatność: siatka bezpieczeństwa ----------
// Schemat i katalog są pierwszą linią. Te wzorce łapią to, co mogłoby przejść
// przez zbyt luźny schemat projektu (np. identyfikator złożony z danych).

const ZAKAZANE_KLUCZE = /^(?:message|msg|userAgent|ua|url|href|uri|path|query|email|e-?mail|name|firstName|lastName|user|userId|accountId|installId|installationId|deviceId|deviceModel|model|serial|ip|ipAddress|location|lat|lng|lon|latitude|longitude|cookie|cookies|headers|authorization|token|password|body|payload|request|response|formData|value|values|screenshot|content|fileName|filename)$/i;

const ZAKAZANE_WZORCE = [
  ['e-mail lub znak @', /@/],
  ['adres URL (schemat://)', /[a-z][a-z0-9+.-]*:\/\//i],
  ['query string lub fragment (? # & =)', /[?#&=]/],
  ['biały znak (dowolny tekst, nie identyfikator)', /\s/u],
  ['token JWT', /eyJ[A-Za-z0-9_-]{5,}/],
  ['nagłówek autoryzacji', /\b(?:bearer|basic)\b/i],
  ['adres IPv4', /\b\d{1,3}(?:\.\d{1,3}){3}\b/],
  ['adres IPv6', /\b[0-9a-f]{1,4}(?::[0-9a-f]{0,4}){2,7}\b/i],
  ['ciąg co najmniej 9 cyfr (PESEL, telefon, numer seryjny)', /\d{9,}/],
  // Segment ≥32 znaków bez separatorów ścieżki i kropek, z co najmniej 4 cyframi.
  ['długi ciąg o wysokiej entropii (sekret, klucz)', { test: (t) => (t.match(/[A-Za-z0-9+_-]{32,}/g) ?? []).some((c) => (c.match(/\d/g) ?? []).length >= 4) }],
  ['ścieżka systemowa użytkownika', /(?:^|[/\\])(?:users|home|documents|dokumenty|desktop|pulpit|downloads|pobrane|pictures|obrazy|appdata)(?:[/\\]|$)/i],
  ['ścieżka Windows lub ukośnik wsteczny', /^[A-Za-z]:|\\/],
  ['wyjście poza katalog (..)', /\.\./],
];

// Pola o ścisłym wzorcu w schemacie, dla których heurystyka dałaby fałszywy alarm:
// losowe identyfikatory (cyfry, entropia) i znacznik czasu (dwukropki jak w IPv6).
const WYJATKI_HEURYSTYK = {
  'ciąg co najmniej 9 cyfr (PESEL, telefon, numer seryjny)': new Set(['$.reportId', '$.sessionId', '$.app.buildId']),
  'długi ciąg o wysokiej entropii (sekret, klucz)': new Set(['$.reportId', '$.sessionId', '$.app.buildId']),
  'adres IPv6': new Set(['$.occurredAt']),
};

function przejdz(w, sciezka, odwiedz) {
  odwiedz(w, sciezka);
  if (Array.isArray(w)) w.forEach((el, i) => przejdz(el, `${sciezka}[${i}]`, odwiedz));
  else if (w && typeof w === 'object') for (const [k, v] of Object.entries(w)) przejdz(v, `${sciezka}.${k}`, odwiedz);
}

export function sprawdzPrywatnosc(raport) {
  const bledy = [];
  przejdz(raport, '$', (w, sciezka) => {
    if (w && typeof w === 'object' && !Array.isArray(w)) {
      for (const k of Object.keys(w)) if (ZAKAZANE_KLUCZE.test(k)) bledy.push(`${sciezka}: zakazane pole "${k}"`);
    }
    if (typeof w !== 'string') return;
    for (const [opis, wzorzec] of ZAKAZANE_WZORCE) {
      if (WYJATKI_HEURYSTYK[opis]?.has(sciezka)) continue;
      if (wzorzec.test(w)) bledy.push(`${sciezka}: ${opis}`);
    }
  });
  return bledy;
}

// ---------- 4. Rozmiar ----------

export function rozmiarBajty(wartosc) {
  return Buffer.byteLength(JSON.stringify(wartosc), 'utf8');
}

export function sprawdzRozmiar(raport, limit = LIMIT_RAPORTU_BAJTY) {
  const bledy = [];
  const r = rozmiarBajty(raport);
  if (r > limit) bledy.push(`$: raport ma ${r} B UTF-8, limit ${limit} B`);
  const h = rozmiarBajty(raport?.history?.events ?? []);
  if (h > LIMIT_HISTORII_BAJTY) bledy.push(`$.history: historia ma ${h} B UTF-8, limit ${LIMIT_HISTORII_BAJTY} B`);
  return bledy;
}

// ---------- 5. Spójność ----------

export function sprawdzSpojnosc(raport) {
  const bledy = [];
  const zd = raport?.history?.events ?? [];
  for (let i = 1; i < zd.length; i++) {
    if (!(zd[i].seq > zd[i - 1].seq)) bledy.push(`$.history.events[${i}].seq: numery muszą rosnąć`);
    if (zd[i].tMs < zd[i - 1].tMs) bledy.push(`$.history.events[${i}].tMs: czas względny nie może się cofać`);
  }
  const czesci = raport?.truncatedParts ?? [];
  if (czesci.length > 0 && raport.truncated !== true) bledy.push('$.truncated: truncatedParts niepuste, a truncated nie jest true');
  if (raport?.truncated === true && czesci.length === 0) bledy.push('$.truncatedParts: przy truncated true wskaż, co skrócono');
  if (new Set(czesci).size !== czesci.length) bledy.push('$.truncatedParts: powtórzone wartości');
  return bledy;
}

// ---------- Całość ----------

export function sprawdzRaport(raport, { katalog, schemat } = {}) {
  const wynik = {
    struktura: sprawdzStrukture(raport, schemat),
    katalog: katalog ? sprawdzKatalog(raport, katalog) : ['(pominięto: brak katalogu projektu)'],
    prywatnosc: sprawdzPrywatnosc(raport),
    rozmiar: sprawdzRozmiar(raport),
    spojnosc: sprawdzSpojnosc(raport),
  };
  const przyjety = katalog != null && Object.values(wynik).every((b) => b.length === 0);
  return { przyjety, ...wynik };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const argumenty = process.argv.slice(2);
  const plik = argumenty[0];
  const iK = argumenty.indexOf('--katalog');
  if (!plik || plik.startsWith('--')) {
    console.error('Użycie: node sprawdz-raport.mjs <raport.json> [--katalog <katalog.json>]');
    process.exit(2);
  }
  const katalog = iK >= 0 ? wczytajJson(argumenty[iK + 1]) : undefined;
  const wynik = sprawdzRaport(wczytajJson(plik), { katalog });
  console.log(JSON.stringify(wynik, null, 2));
  process.exit(wynik.przyjety ? 0 : 1);
}
