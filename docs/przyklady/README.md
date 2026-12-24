# docs/przyklady/ — konkretne, sprawdzone przykłady dla reguł standardu

> **Status: nie moduł opcjonalny (w odróżnieniu od `docs/biblioteka-norm/` i
> `docs/playbooki-opcjonalne/`, GOD BOOK Y.10) — dotyczy każdego projektu rodziny.**
> Każdy projekt prędzej czy później buduje CI; każdy projekt z i18n prędzej czy później
> potrzebuje mechanizmu strażniczego przed regresją. Kopiuj/adaptuj przy zwykłej
> synchronizacji (Y.9), bez warunku dopasowania.

Źródło: `inzynier-offgrid-pro`, zgłoszenie 16.09.2026 (`docs/wklad-do-standardu.md`, kategoria
DOBRA PRAKTYKA). Powód powstania: standard opisywał **co** ma być prawdą (11.2/11.5 — CI z audytem
podatności; 17.9 — mechanizm strażniczy i18n), ale bez żadnego konkretnego, zweryfikowanego
przykładu **jak** to zbudować — każdy projekt odkrywał te same pułapki od zera.

**Ważne: to przykłady do adaptacji, nie gotowe rozwiązania 1:1.** Kod w tym katalogu pochodzi z
konkretnego stacku (Next.js/TypeScript/pnpm) i konkretnego projektu — transferowalny jest **kształt
decyzji**, nie dosłowna treść pliku, choć dosłowna treść jest tu specjalnie zachowana (nie
uproszczona), bo pokazuje realne, przetestowane rozwiązanie, nie szkielet.

## Zawartość

- [`ci/`](ci/) — referencyjny CI (11.6: dwa niezależne joby, próg audytu na `high`/`critical`,
  procedura włączania bramki bez obniżania progu).
- [`i18n/`](i18n/) — mechanizm strażniczy i18n (17.11: AST zamiast regex, explicit allowlist
  modułów już zmigrowanych, złapana pułapka z wyrażeniami warunkowymi).
- [`dane-srodowiskowe/`](dane-srodowiskowe/) — wspólna paczka środowiskowa (19.13): pobieranie z przypięciem wersji i sumą SHA-256, generator modułu TS wg `meteo.konsument.json`, przykładowy lock. Jeden sposób dla wszystkich projektów; narzędzia przetestowane lokalnie na paczce 0.1.0. [10.12.2026] Dołączony test `narzedzia.test.ts` na atrapie wydania (źródło: inzynier-offgrid-pro).
- [`pwa/`](pwa/) — własny Service Worker offline (5.8–5.10, 7.3, 8.11, 10.8: precache
  wersjonowany hashem, aktualizacja przez toast nie cichy reload, kolizja wersji IndexedDB między
  kartami, `navigator.storage.persist()`, wskaźnik online, e2e bez nowych zależności). Źródło:
  `inzynier-szkieletowy-pro`.
- [`waluta/`](waluta/waluta-i-kursy.md) — waluta wyświetlania, przeliczanie kwot w polach i źródło
  kursów (17.12). Przykład referencyjny, nie reguła. Źródło: `inzynier-offgrid-pro`.
- [`diagnostyka/`](diagnostyka/) — pakiet diagnostyki awarii (21): wiążący schemat raportu błędu v1, rejestr zdarzeń, przykład syntetyczny, kontrole struktury, katalogu, prywatności i rozmiaru z testami (`node --test`, bez zależności), instrukcja implementacji klient/serwer, checklista odbioru. Źródło: specyfikacja właściciela repo, 10.12.2026. 🔎 Kod klienta i serwera niesprawdzony w żadnym projekcie.
- [`PROMPT.md`](PROMPT.md) — skrócony, samodzielny blok do wklejenia jako pierwsza wiadomość nowej
  sesji AI budującej to od zera w innym projekcie rodziny, bez czekania na przeczytanie całego
  uzasadnienia wyżej.
