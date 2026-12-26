// Testy kontroli raportu błędu (standard 21.4, 21.10). Uruchomienie bez zależności:
//   node --test docs/przyklady/diagnostyka/
// Każdy przypadek negatywny wskazuje, KTÓRA kontrola ma go odrzucić, żeby było widać,
// że schemat, katalog, prywatność i rozmiar to osobne linie obrony.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  wczytajJson, wczytajSchemat, sprawdzRaport, sprawdzStrukture, sprawdzKatalog,
  sprawdzPrywatnosc, sprawdzRozmiar, sprawdzSpojnosc, rozmiarBajty, LIMIT_RAPORTU_BAJTY,
} from './sprawdz-raport.mjs';

const tu = dirname(fileURLToPath(import.meta.url));
const PRZYKLAD = wczytajJson(join(tu, 'przyklady/raport-bledu.v1.przyklad.json'));
const KATALOG = wczytajJson(join(tu, 'przyklady/katalog-identyfikatorow.przyklad.json'));
const REJESTR = wczytajJson(join(tu, 'rejestr-zdarzen.v1.json'));
const SCHEMAT = wczytajSchemat();

const kopia = () => structuredClone(PRZYKLAD);
const zmien = (fn) => { const r = kopia(); fn(r); return r; };

test('poprawny przykład przechodzi wszystkie kontrole', () => {
  const w = sprawdzRaport(PRZYKLAD, { katalog: KATALOG });
  assert.deepEqual(w, { przyjety: true, struktura: [], katalog: [], prywatnosc: [], rozmiar: [], spojnosc: [] });
});

test('bez katalogu projektu raport nie jest przyjęty (wartości nie zostały sprawdzone)', () => {
  assert.equal(sprawdzRaport(PRZYKLAD).przyjety, false);
});

test('przykład jest syntetyczny i z środowiska testowego', () => {
  assert.equal(PRZYKLAD.synthetic, true);
  assert.notEqual(PRZYKLAD.app.environment, 'production');
});

// ---------- Struktura: obiekty zamknięte, typy, długości, liczności ----------

const odrzucaneStrukturalnie = {
  'dodatkowe pole na górze (pełny User-Agent)': (r) => { r.userAgent = 'Mozilla/5.0'; },
  'surowe error.message': (r) => { r.error.message = 'Cannot read properties of undefined'; },
  'dodatkowe pole w zdarzeniu (wartość formularza)': (r) => { r.history.events[5].value = '12.5'; },
  'dodatkowe pole w device (model urządzenia)': (r) => { r.device.model = 'SM-S918B'; },
  'identyfikator konta': (r) => { r.accountId = 'u-123'; },
  'nieznany typ zdarzenia (konsola)': (r) => { r.history.events.push({ seq: 7, tMs: 0, type: 'console.log', text: 'x' }); },
  'ponad 100 zdarzeń': (r) => { r.history.events = Array.from({ length: 101 }, (_, i) => ({ seq: i, tMs: -1000 + i, type: 'network.change', online: true })); },
  'ponad 20 ramek stosu': (r) => { r.error.stack = Array.from({ length: 21 }, () => ({ file: 'a.js', line: 1, column: 1 })); },
  'nieznana wersja schematu': (r) => { r.schemaVersion = 2; },
  'czas nie w UTC': (r) => { r.occurredAt = '2026-12-10T15:03:27+01:00'; },
  'nieznany tryb zgody': (r) => { r.consent.mode = 'always'; },
  'reportId nie jest losowym UUID v4': (r) => { r.reportId = 'raport-1'; },
  'zdarzenie starsze niż 15 minut': (r) => { r.history.events[0].tMs = -900001; },
  'status HTTP spoza zakresu': (r) => { r.history.events[2].httpStatus = 700; },
  'brak wymaganej informacji o zgodzie': (r) => { delete r.consent; },
  'pełna wersja przeglądarki zamiast głównej': (r) => { r.device.browser.major = '131.0.6778.135'; },
  'e-mail w kodzie błędu': (r) => { r.error.code = 'jan.kowalski@example.com'; },
  'URL z query zamiast nazwy endpointu': (r) => { r.history.events[2].endpointId = 'https://api.example.com/x?email=a'; },
  'ścieżka Windows w ramce stosu': (r) => { r.error.stack[0].file = 'C:\\Users\\Jan\\app.js'; },
  'tekst z nagłówkiem autoryzacji': (r) => { r.error.code = 'Bearer abc'; },
  'liczba wystąpień zero': (r) => { r.occurrences = 0; },
  'truncatedParts z nieznaną wartością': (r) => { r.truncated = true; r.truncatedParts = ['screenshot']; },
};

for (const [nazwa, fn] of Object.entries(odrzucaneStrukturalnie)) {
  test(`struktura odrzuca: ${nazwa}`, () => {
    const r = zmien(fn);
    assert.ok(sprawdzStrukture(r, SCHEMAT).length > 0, 'schemat powinien odrzucić');
    assert.equal(sprawdzRaport(r, { katalog: KATALOG }).przyjety, false);
  });
}

test('walidator nie pomija cicho nieznanego słowa kluczowego schematu', () => {
  const s = structuredClone(SCHEMAT);
  s.properties.reportId = { type: 'string', format: 'uuid' };
  assert.throws(() => sprawdzStrukture(PRZYKLAD, s), /Nieobsługiwane słowo kluczowe/);
});

// ---------- Katalog: wzorzec przepuszcza, zamknięta lista odrzuca ----------

const odrzucaneKatalogiem = {
  'ekran z danymi osobowymi w identyfikatorze': (r) => { r.context.screenId = 'ekran.jan-kowalski'; },
  'nieznany endpoint': (r) => { r.history.events[2].endpointId = 'api.klienci.szukaj'; },
  'nieznany kod błędu w zdarzeniu': (r) => { r.history.events[6].errorCode = 'blad.nowak'; },
  'inna aplikacja niż katalog': (r) => { r.app.id = 'inna-aplikacja'; },
};

for (const [nazwa, fn] of Object.entries(odrzucaneKatalogiem)) {
  test(`katalog odrzuca (schemat przepuszcza): ${nazwa}`, () => {
    const r = zmien(fn);
    assert.deepEqual(sprawdzStrukture(r, SCHEMAT), []);
    assert.ok(sprawdzKatalog(r, KATALOG).length > 0);
    assert.equal(sprawdzRaport(r, { katalog: KATALOG }).przyjety, false);
  });
}

// ---------- Prywatność: siatka bezpieczeństwa za schematem ----------

const lapanePrzezPrywatnosc = {
  'PESEL w identyfikatorze (wzorzec schematu go przepuszcza)': (r) => { r.context.screenId = 'klient.90010112345'; },
  'katalog użytkownika w ramce stosu': (r) => { r.error.stack[0].file = 'Users/jan/Documents/projekt.js'; },
  'adres IPv4 w ramce stosu': (r) => { r.error.stack[0].file = '10.0.0.1'; },
  'wyjście poza katalog w ramce stosu': (r) => { r.error.stack[0].file = 'a/x..js'; },
  'sekret o wysokiej entropii w nazwie pliku': (r) => { r.error.stack[0].file = 'k9F2x7Q4m1Z8p3L6w5R0t2Y9u4I7o1P3a.js'; },
};

for (const [nazwa, fn] of Object.entries(lapanePrzezPrywatnosc)) {
  test(`prywatność odrzuca (schemat przepuszcza): ${nazwa}`, () => {
    const r = zmien(fn);
    assert.deepEqual(sprawdzStrukture(r, SCHEMAT), [], 'ten przypadek pokazuje, że sam schemat nie wystarcza');
    assert.ok(sprawdzPrywatnosc(r).length > 0);
    assert.equal(sprawdzRaport(r, { katalog: KATALOG }).przyjety, false);
  });
}

const wstrzykniecia = [
  ['e-mail', 'jan.kowalski@example.com'],
  ['URL z query', 'https://app.example.com/projekt?id=42'],
  ['token JWT', 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.sig'],
  ['nagłówek autoryzacji', 'Bearer abc.def'],
  ['cookie', 'sid=abc123'],
  ['telefon', '600123456'],
  ['adres IPv6', '2001:db8::1'],
  ['dowolny tekst komunikatu', 'Nie można odczytać pliku Oferta Kowalski.pdf'],
];

for (const [nazwa, wartosc] of wstrzykniecia) {
  test(`prywatność łapie podstawiony ${nazwa} w każdym polu tekstowym`, () => {
    for (const ustaw of [
      (r) => { r.error.code = wartosc; },
      (r) => { r.context.screenId = wartosc; },
      (r) => { r.error.stack[0].file = wartosc; },
      (r) => { r.history.events[0].swVersion = wartosc; },
    ]) {
      const r = zmien(ustaw);
      assert.ok(sprawdzPrywatnosc(r).length > 0, `nie złapano: ${wartosc}`);
      assert.equal(sprawdzRaport(r, { katalog: KATALOG }).przyjety, false);
    }
  });
}

test('prywatność łapie zakazane nazwy pól niezależnie od schematu', () => {
  for (const pole of ['message', 'url', 'email', 'userAgent', 'deviceId', 'cookie', 'authorization', 'fileName']) {
    assert.ok(sprawdzPrywatnosc({ x: { [pole]: 'a' } }).length > 0, pole);
  }
});

// ---------- Rozmiar ----------

test('rozmiar liczony w bajtach UTF-8 JSON.stringify bez wcięć', () => {
  assert.equal(rozmiarBajty({ a: 'ł' }), Buffer.byteLength('{"a":"ł"}', 'utf8'));
  assert.equal(rozmiarBajty({ a: 'ł' }), 10);
});

test('limit rozmiaru raportu to 131072 B i jest egzekwowany', () => {
  assert.equal(LIMIT_RAPORTU_BAJTY, 131072);
  assert.deepEqual(sprawdzRozmiar(PRZYKLAD), []);
  assert.ok(sprawdzRozmiar(PRZYKLAD, 500).length > 0);
});

test('największy raport dopuszczony schematem mieści się w limicie bajtów', () => {
  const id = 'a'.repeat(64);
  const r = zmien((x) => {
    x.error.stack = Array.from({ length: 20 }, () => ({ fn: 'f'.repeat(64), file: 'b'.repeat(96), line: 10000000, column: 10000000 }));
    x.history.events = Array.from({ length: 100 }, (_, i) => ({ seq: 2147483547 + i, tMs: -900000, type: 'request.result', endpointId: id, httpStatus: 599, durationMs: 600000 }));
    x.truncated = true;
    x.truncatedParts = ['history', 'stack', 'report'];
  });
  assert.deepEqual(sprawdzStrukture(r, SCHEMAT), []);
  assert.deepEqual(sprawdzRozmiar(r), []);
});

// ---------- Spójność ----------

test('numery kolejne muszą rosnąć', () => {
  const r = zmien((x) => { x.history.events[3].seq = 1; });
  assert.ok(sprawdzSpojnosc(r).length > 0);
});

test('skrócenie musi być jawne i spójne', () => {
  assert.ok(sprawdzSpojnosc(zmien((x) => { x.truncatedParts = ['history']; })).length > 0);
  assert.ok(sprawdzSpojnosc(zmien((x) => { x.truncated = true; })).length > 0);
  assert.deepEqual(sprawdzSpojnosc(zmien((x) => { x.truncated = true; x.truncatedParts = ['history']; })), []);
});

// ---------- Rejestr zdarzeń ↔ schemat ----------

test('rejestr zdarzeń i schemat opisują te same typy i pola', () => {
  const zSchematu = Object.fromEntries(SCHEMAT.$defs.event.oneOf.map((g) => [
    g.properties.type.const,
    Object.keys(g.properties).filter((k) => !['seq', 'tMs', 'type'].includes(k)).sort(),
  ]));
  const zRejestru = Object.fromEntries(Object.entries(REJESTR.zdarzenia).map(([t, d]) => [t, Object.keys(d.pola).sort()]));
  assert.deepEqual(zRejestru, zSchematu);
  assert.equal(REJESTR.wersja, SCHEMAT.properties.schemaVersion.const);
});

test('każdy wariant zdarzenia w schemacie jest zamknięty i wymaga wszystkich swoich pól', () => {
  for (const g of SCHEMAT.$defs.event.oneOf) {
    assert.equal(g.additionalProperties, false);
    assert.deepEqual([...g.required].sort(), Object.keys(g.properties).sort());
  }
});
