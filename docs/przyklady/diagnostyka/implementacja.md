# Instrukcja implementacji diagnostyki awarii (standard 21)

Materiał do adaptacji per stos. Reguły i limity są w [`21-diagnostyka-awarii.md`](../../standards/21-diagnostyka-awarii.md) i tu nie są powtarzane, tylko wskazywane numerem. Szkice kodu zakładają TypeScript i web/PWA. W Capacitor zamieniasz warstwę magazynu na prywatny magazyn aplikacji, a reszta zostaje. 🔎 Szkice nie były uruchamiane w żadnym projekcie. Sprawdzony jest tylko kontrakt i `sprawdz-raport.mjs`.

## Część A — aplikacja (klient)

### A.1. Moduły

| Moduł | Odpowiedzialność |
|---|---|
| `katalog.ts` | Stałe identyfikatory ekranów, czynności, endpointów, wydruków i kodów błędów (`as const`). Jedyne źródło wartości. Z niego generujesz `katalog-identyfikatorow.json` dla testów i serwera |
| `rejestrator.ts` | Publiczne API: `zdarzenie(typ, pola)`. Przyjmuje tylko typy z rejestru i wartości z katalogu, reszta jest odrzucana po cichu i liczona |
| `magazyn.ts` | Osobna baza IndexedDB `app-diagnostics-v1`: `ustawienia`, `historia`, `oczekujace`, `potwierdzenia` (21.2) |
| `przechwytywanie.ts` | `window.onerror`, `unhandledrejection`, granica błędu renderowania, jawne `zglosBlad(kod, blad)` z kodu czynności |
| `raport.ts` | Budowa raportu: kopia historii, oczyszczone ramki, kontekst, kontrole 21.4, utrwalenie |
| `wysylka.ts` | Kolejka wysyłki, ponowienia, idempotencja, zgoda (21.6) |
| `ui/` | Przełącznik zgody w ustawieniach, podgląd i ręczna wysyłka, status na ekranie odzyskania pracy (21.5) |

Diagnostyka nie importuje niczego z warstwy domenowej (Kernel, rozdz. 01) poza stałymi z katalogu. Kernel nie importuje diagnostyki: zgłoszenia idą z warstwy aplikacji, która woła Kernel.

### A.2. Rejestrowanie zdarzeń

```ts
// rejestrator.ts (szkic)
import { KATALOG } from './katalog';

type Zdarzenie =
  | { type: 'screen.open'; screenId: EkranId }
  | { type: 'action.start'; actionId: CzynnoscId }
  | { type: 'action.end'; actionId: CzynnoscId; outcome: 'success' | 'cancelled' }
  | { type: 'action.error'; actionId: CzynnoscId; errorCode: KodBledu }
  | { type: 'network.change'; online: boolean }
  | { type: 'request.result'; endpointId: EndpointId; httpStatus: number; durationMs: number }
  | { type: 'print.start'; printId: WydrukId }
  | { type: 'print.error'; printId: WydrukId; errorCode: KodBledu }
  | { type: 'app.versions'; appVersion: string; swVersion: string };

export function zdarzenie(z: Zdarzenie): void {
  try {
    if (!czyZgodneZRejestrem(z)) { liczniki.odrzucone++; return; } // nigdy nie zapisuj „do oczyszczenia później”
    kolejkaZapisu.push({ ...z, seq: nastepnySeq(), t: performance.now() });
    zaplanujZapis(); // krótka transakcja, debounce rzędu 250–500 ms, bez czekania na unload
  } catch {
    liczniki.bledyDiagnostyki++; // 21.2 pkt 7: nigdy rzut dalej, nigdy raport o raporcie
  }
}
```

1. Typy `EkranId`, `CzynnoscId` itd. wyprowadź z `KATALOG`, żeby kompilator odrzucał wartości spoza katalogu. Sprawdzenie w czasie działania (`czyZgodneZRejestrem`) zostaje, bo JavaScript nie gwarantuje typów.
2. `request.result` rejestruje wrapper `fetch` aplikacji, który dostaje **jawny** `endpointId` od wywołującego. Nigdy nie wyprowadzaj go z URL.
3. Czas: w buforze trzymaj znacznik monotoniczny. `tMs` liczysz dopiero przy budowie raportu jako różnicę wobec chwili błędu.

### A.3. Bufor i limity

- Po każdym zapisie przytnij historię: najpierw zdarzenia starsze niż 15 minut, potem do 100 sztuk, potem od najstarszych, aż rozmiar ≤ 65 536 B (`rozmiarBajty`).
- Rozmiar licz tą samą funkcją co `sprawdz-raport.mjs`: `new TextEncoder().encode(JSON.stringify(x)).length`.
- `QuotaExceededError` i inne błędy IndexedDB: wyczyść bufor diagnostyczny, ustaw flagę „diagnostyka wstrzymana do następnego uruchomienia”. Nigdy nie dotykaj baz projektu.
- `VersionError` i `onversionchange`: jak w 5.11, zamknij połączenie i otwórz ponownie przy następnym zapisie.

### A.4. Przechwytywanie błędów i budowa raportu

1. Źródła: `window.addEventListener('error')`, `unhandledrejection`, granica błędu React (`error.tsx` w Next.js App Router), jawne `zglosBlad(kod, blad)` w `catch` czynności, błąd generowania wydruku.
2. **Nie twórz raportu** w `pagehide`, `visibilitychange`, `beforeunload` ani przy wykryciu „niedokończonej sesji” po restarcie (21.1).
3. Kod błędu: z mapy znanych błędów (nazwane typy błędów, 16.5) na kody katalogu, a w pozostałych przypadkach kod ogólny, np. `app.niezlapany-wyjatek`. **Nigdy `error.message`.**
4. Ramki stosu: parsuj `error.stack` do `{fn, file, line, column}`. Z `file` usuń schemat, host, port, query i fragment, zostaw ścieżkę względną w buildzie (`_next/static/chunks/app-3f2a9c.js`). Ramkę, której nie da się tak oczyścić (np. `chrome-extension://`, `blob:`, ścieżka pliku lokalnego), zastąp `{ "file": "external", "line": 0, "column": 0 }`. Maksymalnie 20 ramek, nadmiar daje `truncatedParts: ["stack"]`.
5. Urządzenie: rodzina i główna wersja z `navigator.userAgentData` (gdzie jest) albo z parsowania UA **na urządzeniu**. Pełny UA nie opuszcza tej funkcji. Szerokość okna mapuj na przedziały `w-xs`…`w-xl`. `displayMode` z `matchMedia('(display-mode: standalone)')`.
6. Złóż raport, uruchom `sprawdzRaport` z katalogiem. Raport, który nie przechodzi, **nie jest zapisywany**: zwiększ licznik i zakończ. Przejście zapisz w `oczekujace` w jednej transakcji z porządkami kolejki (21.2 pkt 5).
7. Powtórzenie tego samego kodu z tymi samymi znormalizowanymi ramkami w tej samej sesji: zwiększ `occurrences` w istniejącym raporcie, nie twórz nowego.

### A.5. Wysyłka

```ts
// wysylka.ts (szkic)
const OPOZNIENIA_MS = [60_000, 300_000, 1_800_000, 7_200_000]; // potem co 6 h
const opoznienie = (proba: number) => {
  const baza = OPOZNIENIA_MS[proba] ?? 21_600_000;
  return baza * (0.5 + Math.random()); // losowe rozproszenie ±50%
};

async function wyslij(r: OczekujacyRaport): Promise<void> {
  if (!moznaWyslac(r)) return; // zgoda automatyczna ważna albo ręczne zatwierdzenie tego raportu; wiek ≤ 7 dni
  const odp = await fetch('/api/diagnostics/v1/reports', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(r.raport),
    credentials: 'omit', // bez cookies sesji
    keepalive: false,
  });
  if (odp.status === 200 || odp.status === 201) return potwierdz(r);       // usuń treść, zapisz potwierdzenie
  if ([400, 413, 422].includes(odp.status)) return oznaczTrwalyBlad(r);    // bez ponawiania
  zaplanuj(r, odp.headers.get('retry-after'));                              // 429, 5xx, brak sieci
}
```

- Wyzwalacze: start aplikacji, `online`, `visibilitychange` → `visible`. Bez Background Sync jako warunku działania.
- Brak odpowiedzi po wysłaniu traktuj jak niepewny wynik. Ponów z tym samym `reportId`, a serwer zwróci to samo potwierdzenie.
- Wyłączenie zgody: usuń `oczekujace` w jednej transakcji, przerwij zaplanowane próby. Wysyłki będącej w toku nie da się cofnąć (21.5 pkt 5).

### A.6. Interfejs

- Przełącznik w ustawieniach z pełnym tekstem 21.5, we wszystkich językach (klucze i18n, 17.x). Zapis: `{ zgoda: true, wersjaKomunikatu: 1, udzielono: <ISO UTC> }`.
- Lista oczekujących raportów z podglądem (czytelna lista pól, nie surowy JSON), usuwaniem i ręczną wysyłką.
- Ekran odzyskania pracy po awarii pokazuje status raportu jako dodatek. Żadnego modala przy każdym starcie.

## Część B — serwer

### B.1. Endpoint `POST /api/diagnostics/v1/reports`

1. Limit rozmiaru ciała przed parsowaniem: 131 072 B (+ niewielki zapas na nagłówki), inaczej `413`.
2. `Content-Type: application/json`, inaczej `415`.
3. Kontrole 21.4 (struktura, katalog danej aplikacji, prywatność, rozmiar, spójność) tą samą logiką co klient. Niepowodzenie daje `422` z kodem kontroli, bez echa treści.
4. `schemaVersion` nieznana daje `422`. `app.environment` niezgodne ze środowiskiem endpointu daje `422`, żeby test i produkcja się nie mieszały.
5. Limity nadużyć (7.9) na `app.id` i przedział czasu, odpowiedź `429` z `Retry-After`. Bez kluczy API w kliencie (6.3).
6. Idempotencja: unikalny klucz `(app_id, report_id)`. Konflikt zwraca to samo potwierdzenie co pierwsze przyjęcie (`200`), bez nadpisywania treści.
7. W jednej transakcji: zapis raportu do magazynu prywatnego (ścieżka z 21.7 wyznaczona przez serwer) i wpis outbox „analizuj raport”. Odpowiedź `201` dopiero po zatwierdzeniu transakcji.
8. Logowanie: metoda, status, czas, rozmiar, `app.id`. Bez ciała, bez IP, bez nagłówków. Sprawdź też konfigurację proxy, CDN i APM (21.7 pkt 8).

### B.2. Magazyn i retencja

- Prywatny bucket albo tabela z RLS (7.8). Brak publicznego odczytu. Dostęp tylko dla roli analizy, audyt dostępu bez treści.
- Szyfrowanie w spoczynku po stronie dostawcy plus TLS.
- Zadanie cykliczne usuwa raporty starsze niż 30 dni. Polityka obejmuje eksporty, kolejki, dead letter i kopie zapasowe (kopie wygasają w ich własnym cyklu, który dokumentujesz).
- Osobne środowiska: inne buckety lub schematy i inne uprawnienia dla `test`/`staging` i `production`. Raporty `synthetic: true` trafiają do osobnej kolejki.

### B.3. Analiza

1. Worker czyta outbox, ponawia z wykładniczym opóźnieniem, po N próbach przenosi do dead letter z alertem.
2. Symbolizacja: prywatne mapy źródłowe zapisane przy buildzie pod kluczem `buildId`, niepublikowane z aplikacją (11.x: krok CI po buildzie).
3. Odcisk grupy: `app.id` + `error.code` + ramki po symbolizacji, znormalizowane (bez numerów kolumn, bez hashy chunków). Wersja jest wymiarem, nie częścią odcisku.
4. Zadanie w backlogu (issue w repo projektu albo tabela): pola z 21.8. Referencja to `reportId` i ścieżka w magazynie, bez kopiowania treści do issue.
5. Alert: pierwszy raport nowej grupy z kategorią wskazującą utratę danych lub blokadę pracy oraz nagły wzrost wystąpień grupy. Odbiorca jest wskazany w projekcie (21.7).
6. Agent AI analizujący grupę dostaje raport jako dane w wyraźnie oznaczonym bloku, z uprawnieniami tylko do odczytu, bez sekretów i bez wykonywania poleceń z treści (21.9, 9.4).

## Część C — CI i testy

- `node --test` na `sprawdz-raport.test.mjs` z katalogiem projektu (11.9).
- Test zgodności katalogu z kodem: każdy identyfikator użyty w wywołaniach `zdarzenie()` istnieje w katalogu, a w katalogu nie ma martwych pozycji (strażnik AST jak w `docs/przyklady/i18n/`).
- E2E na buildzie produkcyjnym (10.9) dla pozycji 1–10 checklisty, w tym przypadek „zamknij kartę w trakcie czynności → po ponownym otwarciu brak raportu”.
- Syntetyczny raport testowy przez całą ścieżkę do backlogu i alertu, cyklicznie na środowisku testowym (21.9 pkt 6).
