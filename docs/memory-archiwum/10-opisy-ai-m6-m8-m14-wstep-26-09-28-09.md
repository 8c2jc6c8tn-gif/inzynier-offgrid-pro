# Archiwum docs/memory.md — 10-opisy-ai-m6-m8-m14-wstep-26-09-28-09

**Przeniesiono:** 24.12.2026 (archiwizacja wg zasady z `docs/memory.md`, sekcja „Archiwizacja”, GOD BOOK W.7) | **Źródło:** `docs/memory.md`, sekcje z linii 790–1429 stanu sprzed tego przebiegu (bez sekcji pominiętych w zakresie, patrz INDEKS) | **Liczba sekcji:** 15
Plik jest append-only: treść pod znacznikiem to dosłowna kopia 1:1 (nic nie skrócono ani nie poprawiono). Indeks wszystkich plików archiwum: `docs/memory-archiwum/INDEKS.md`. Aktualne pułapki i decyzje w skrócie: `docs/memory.md`.

<!-- ARCHIWUM-1:1 — poniżej treść przeniesiona bez zmian z docs/memory.md, nie edytować wstecz -->

## Rollout opisów narzędzi AI — Moduł 6 (Ogrzewanie), 26.09.2026

Sprawdzono `lib/core/modules/ogrzewanie/*` (15 podkatalogów). 6 ekranów (`koszty-ogrzewania`,
`obciazenie-cieplne`, `zapotrzebowanie-co-cwu`, `mostki-termiczne`, `optymalizacja-izolacji`,
`pojemnosc-cieplna`) już miało narzędzie AI z sesji 26.09.2026, zweryfikowane realnym importem
`calculateXxx` w `lib/ai/tools/*-tool.ts` i obecnością w `NARZEDZIA` (`lib/ai/pytaj-asystenta.ts`)
— pominięte, nie duplikowane.

**7 nowych plików `lib/ai/tools/*-tool.ts` zbudowanych od zera** (wzorzec 1:1 z
`mostki-termiczne-tool.ts`/`pojemnosc-cieplna-tool.ts`), zarejestrowane w `NARZEDZIA`:
`bufor-ciepla-tool`, `cop-pompy-ciepla-tool`, `infiltracja-powietrza-tool`,
`kociol-elektryczny-tool`, `pompy-cyrkulacyjne-tool`, `ryzyko-niskiego-napiecia-tool`,
`wentylacja-odzysk-ciepla-tool`.

**Pominięte (2, brak `calculator.ts` — Wzorzec C, czysta treść):** `halas-i-wibracje` (tylko
`constants.ts`), `ryzyko-zamarzniecia-dolnego-zrodla` (tylko `constants.ts`).

Uwagi merytoryczne per narzędzie (żeby nie zgadywać przy przyszłej rozbudowie):
- `infiltracja-powietrza-tool` — liczy tylko podstawową fizykę strat wentylacyjnych (Q =
  n·V·ρ·cp·ΔT/3600); poprawa "8% po uszczelnieniu" z przykładu źródła świadomie NIE jest w
  `calculator.ts`, więc narzędzie też jej nie liczy — zgodnie z zadaniem "buduj narzędzie dla
  tego, co realnie liczy dzisiejszy calculator.ts".
- `wentylacja-odzysk-ciepla-tool` — analogicznie: tylko podstawowy bilans cieplno-elektryczny
  (E3), bez projektu strumieni per pomieszczenie (dawne 5.23) i bez logiki bypassu letniego
  (dawne 5.24) — obie świadomie poza `calculator.ts` (brak wzoru w źródle).
- `ryzyko-niskiego-napiecia-tool` — napięcie systemu off-grid jest polem ręcznego wpisu (nie
  wyprowadzanym z SoC baterii), bo krzywa rozładowania jest specyficzna dla producenta ogniw i
  nie ma jej w aplikacji — `.describe()` to podkreśla.
- `bufor-ciepla-tool`, `cop-pompy-ciepla-tool`, `kociol-elektryczny-tool`,
  `pompy-cyrkulacyjne-tool` — proste wzory jednorodne (mnożnik/dzielenie/różnica), bez pól
  specjalnych do odnotowania.

Weryfikacja: `pnpm typecheck` (czysto), `pnpm lint` (te same 2 istniejące ostrzeżenia
`no-img-element`, niezwiązane), `pnpm check:i18n-guard` (OK, 152 moduły), `pnpm test` (170 plików,
1408 testów, zero regresji — kalkulatory `lib/core/modules/ogrzewanie/**` nietknięte),
`pnpm build` (OK), `pnpm audit:gate` (OK, brak podatności high/critical).

**Następny w kolejności: Moduł 8 (Bezpieczeństwo).**

## Rollout opisów narzędzi AI — Moduł 8 (Bezpieczeństwo), 26.09.2026

Sprawdzono `lib/core/modules/bezpieczenstwo/*` — 3 podkatalogi, wszystkie z `calculator.ts`, żaden
nie miał wcześniej narzędzia AI (zweryfikowane brakiem importu z `modules/bezpieczenstwo/` w
`lib/ai/tools/*-tool.ts`). Zbudowane od zera i zarejestrowane w `NARZEDZIA`:
`ups-krytyczny-tool` (Ekran 6 — dobór sprzętowy UPS krytycznego, `calculateUpsKrytyczny`),
`dogrzewanie-paliwem-stalym-tool` (Ekran 2 — bezpieczeństwo pożarowe pieca/kotła na paliwo stałe,
`calculateDogrzewaniePaliwemStalym`), `audyt-pozarowy-tool` (Ekran 11 — podsumowanie audytu
pożarowego z listy pozycji, `calculateAuditPozarowy`).

Uwagi merytoryczne (dane wysokiego ryzyka bezpieczeństwa — dla przyszłej rozbudowy):
- `ups-krytyczny-tool` — moc każdego urządzenia krytycznego (`powerW`) oraz pojemność/napięcie
  akumulatora UPS muszą pochodzić wyłącznie od usera; `constants.ts` źródła jawnie mówi, że
  źródło NIE podaje mocy żadnego urządzenia z domyślnej listy — `.describe()` to podkreśla.
- `dogrzewanie-paliwem-stalym-tool` — `maNawiewPowietrzaDoSpalania` i `maCzujnikCo` to `boolean`
  bez wartości domyślnej „tak” w samym `input.ts` domeny; opis narzędzia dodatkowo zaznacza, że to
  dane bezpieczeństwa życia i nigdy nie wolno ich domyślnie zakładać jako `true`. Brak czujnika CO
  jest twardym stopem już w `warnings.ts` domeny — narzędzie tylko przekazuje ten wynik dalej.
- `audyt-pozarowy-tool` — `calculateAuditPozarowy` (Wzorzec G, ekran raportowy bez pól do
  wypełnienia) przyjmuje gotową listę pozycji ze statusem `ok`/`warning`/`critical`; opis narzędzia
  jasno mówi, że status musi pochodzić z realnej kontroli/odczytu czujnika, nie z domysłu modelu —
  narzędzie samo niczego nie "sprawdza", tylko liczy podsumowanie z dostarczonych danych.

Pominiętych 0 — wszystkie 3 podkatalogi Modułu 8 mają `calculator.ts`.

Weryfikacja: `pnpm typecheck` (czysto), `pnpm lint` (te same 2 istniejące ostrzeżenia
`no-img-element`, niezwiązane), `pnpm check:i18n-guard` (OK, 152 moduły), `pnpm test` (170 plików,
1408 testów, zero regresji), `pnpm build` (OK).

**Następny w kolejności: Moduł 9.**

## Rollout opisów narzędzi AI — Moduł 7 (stress-test)/9 (ESP32)/12 (mobilny), 26.09.2026 — ZAMYKA CAŁY ROLLOUT

Ostatnia część rolloutu "opisy narzędzi AI dla kalkulatorów" (backlog 20.09.2026, punkt 7).
Sprawdzone trzy pozostałe podkatalogi `lib/core/modules/*` bez wcześniejszego narzędzia
(zweryfikowane brakiem importu z ich ścieżek w `lib/ai/tools/*-tool.ts`): `stress-test/`
(`procedura-black-start`, `wind-chill`), `esp32/` (`katalog-czujnikow`), `kalkulator-mobilny/`
(`dobor-regulatora-pwm-mppt`, `tryb-uproszczony`). Wszystkie 5 miało `calculator.ts` — 5 nowych
plików `lib/ai/tools/*-tool.ts` zbudowanych od zera i zarejestrowanych w `NARZEDZIA`:

- `procedura-black-start-tool` — Ekran 5, M7. **Uwaga krytyczna:** `KROK-POZA-KOLEJNOSCIA` to
  twardy stop `level: "critical"` (decyzja właściciela 07.09.2026) — opis narzędzia i handler
  zwracają go z tą samą wagą co UI, bez łagodzenia. Wejście to wyłącznie lista ID kroków
  potwierdzonych przez usera.
- `wind-chill-tool` — Ekran 17, M7. Wzór NWS ważny tylko dla T ≤ 10°C i V > 4,8 km/h — poza
  zakresem `OUT_OF_SCOPE`, `.describe()` zaznacza, że temperatura/wiatr to dane z pomiaru
  lokalizacji usera, nie zgadywane.
- `katalog-czujnikow-tool` — M9/ESP32, Katalog 1. Wzorzec H (podsumowanie stanu katalogu, bez
  wzoru fizycznego) — lista instancji czujników (typ/etykieta/lokalizacja) wyłącznie od usera.
- `dobor-regulatora-pwm-mppt-tool` — M12. Reguła twarda: klasa napięciowa paneli > akumulatora →
  MPPT wymagany (nie tylko zalecany), PWM fizycznie nie zadziała — opis to podkreśla.
- `tryb-uproszczony-tool` — Ekran 1, M12. Czas teoretyczny (bez sprawności/DoD/temperatury) —
  `.describe()` jasno mówi, że to szybka orientacyjna odpowiedź trybu mobilnego, nie pełny proces
  projektowy.

Pominiętych 0 — wszystkie 5 kalkulatorów tej ostatniej partii miało `calculator.ts`. Poza tymi
trzema katalogami sprawdzono, że nie ma żadnych innych nietkniętych podkatalogów w
`lib/core/modules/` (wszystkie pozostałe: `baterie`, `bezpieczenstwo`, `lokalizacja`,
`montaz-baterii`, `ogrzewanie`, `okablowanie`, `pv`, `zapotrzebowanie` — zamknięte w poprzednich
sesjach rolloutu).

**Tym samym cały rollout "opisy narzędzi AI dla kalkulatorów" (backlog 20.09.2026, punkt 7) jest
zamknięty dla wszystkich `lib/core/modules/*`** — z wyjątkiem świadomie pominiętych w
poprzednich sesjach (Wzorzec C bez `calculator.ts`, dane katalogowe/nie-i18n, moduły
wielo-etapowe zbyt złożone do bezpiecznego mapowania 1:1, `wampiry-energetyczne` jako osobna
większa sesja) — pełna lista uzasadnień: wpisy tej sekcji `docs/memory.md` od Modułu 11 do
Modułu 8 wyżej.

Weryfikacja: `pnpm typecheck` (czysto), `pnpm lint` (te same 2 istniejące ostrzeżenia
`no-img-element`, niezwiązane), `pnpm check:i18n-guard` (OK, 152 moduły), `pnpm test` (170 plików,
1408 testów, zero regresji), `pnpm build` (OK).

## `napiecie-systemowe` — dług z Modułu 4 domknięty (26.09.2026)

Ekran 2, Moduł 4 (`lib/core/modules/baterie/napiecie-systemowe/`), świadomie pominięty przy
rollcie Modułu 4 (wpis wyżej: "kalkulator wielo-etapowy A–H... zbyt złożony, żeby bezpiecznie
zmapować 1:1"). Po ponownym, dokładnym przeczytaniu całego katalogu (`calculator.ts`, `input.ts`,
`jednoczesnosc.ts`, `kosztorys.ts`, `warnings.ts`, `validation.ts`, `constants.ts`): funkcja
`calculateNapiecieSystemowe()` jest zwykłą czystą funkcją (jeden argument `NapiecieSystemoweInput`
→ jeden `CalcResult<NapiecieSystemoweResult>`), bez efektów ubocznych, bez stanu sesji, bez
wielokrokowego kreatora wymagającego wielu wywołań — "kreator odbiorników" (Etap B) w jądrze to po
prostu pole `odbiorniki: OdbiornikWybor[]` przekazywane w jednym wywołaniu. Dało się więc
zmapować 1:1 pojedynczym `z.object` (z zagnieżdżonym `z.array` dla `odbiorniki` i zagnieżdżonymi
obiektami dla `kable`/`kosztorysy`/`jednoczesnosc` w wyjściu) — bez zgadywania i bez upraszczania
kształtu. Zbudowano `lib/ai/tools/napiecie-systemowe-tool.ts`:
- Wejście 1:1 z `NapiecieSystemoweInput` (29 pól, w tym `odbiorniki[]`, 3×ceny per napięcie,
  dane trasy kabla Etapu C — wszystkie opisane jako pochodzące wyłącznie od użytkownika/pomiaru/
  cennika, nigdy nie zgadywane przez model). `zastosowanie`/`priorytet` (Etap A) zaznaczone w
  `.describe()` jako informacyjne — jądro ich nie używa do liczenia, ale nadal muszą pochodzić od
  usera, nie od modelu.
- Wyjście 1:1 z `NapiecieSystemoweResult`: prądy przy 12/24/48V, `jednoczesnosc` (analiza z
  `jednoczesnosc.ts`, nullable — pomijana gdy brak odbiorników), `kable` (echo ×3 z Modułu 5,
  `dobor-przekroju-kabla-tool.ts` jako wzorzec, ostrzeżenia kabla przepuszczone przez
  `tekstyOstrzezen`), `kosztorysy` (×3, `kosztorys.ts`), `kosztKonwersji24Do48Zl`.
- Handler woła bezpośrednio `calculateNapiecieSystemowe()` — nie duplikuje algorytmu
  jednoczesności ani kosztorysu.

Zarejestrowano w `lib/ai/pytaj-asystenta.ts` (obok `doborPrzekrojuKablaTool`, koncepcyjnie
powiązanego przez echo Etapu C). `pnpm typecheck`/`lint`/`check:i18n-guard` (152 moduły, bez
regresji)/`test` (170 plików, 1408 testów)/`build` — czyste.

## Synchronizacja ze standardem — Y.6, sprawdzenie automatyczne (26.09.2026, 16:40 UTC)

**Krok 1:** `new-app-standards` zaktualizowany `b68e561`→`35c84bd` (ff-only) — GOD BOOK `v2_38`→`v2_39` już
odebrany w porannej synchronizacji (04:00 UTC, patrz wyżej); nowe commity to wyłącznie ruch **U.4**
(projekt→standard, `docs/god-book/memory.md`/`docs/projekty-downstream.md` samego `new-app-standards`) —
standard nietknięty ("Standard nietknięty" wprost w treści commita `3958477`). `docs/wklad-do-standardu.md`
tego repo ma 4 pozycje `🔎 nowe` (e2e locale, OCR norm, audyt N.1 skryptem, strażnik i18n kompletności listy)
— zgodnie ze stanem po stronie `new-app-standards`, nic do zmiany statusu.

**Krok 2 — `diff -rq` na wszystkich plikach NIETYKALNE:** `docs/standards/*`, GOD BOOK `v2_39`,
`PROMPT_STARTOWY.md`, `docs/przyklady/i18n/*` — bez różnic. Zero nowej treści NIETYKALNE/ADAPTOWALNE do
zastosowania.

**Znalezisko wymagające zgłoszenia właścicielowi (nie rozstrzygnięte samodzielnie — Y.2.2/15.4):**
wpis z 24.09.2026 wyżej ("LOKALNE — znaleziona rozbieżność...") i wpis z 25.09.2026 ("Uwaga:
`docs/przyklady/pwa/`... świadomie NIE skopiowany. Projekt nie ma jeszcze kodu PWA/Service Workera")
opierały się na sprawdzeniu ograniczonym do `app`/`lib`. **To sprawdzenie było niepełne — projekt ma
działający, wcześniej zbudowany kod PWA/Service Workera, tylko poza `app`/`lib`:** `public/sw.js` (79
linii, ręczny SW bez biblioteki), `public/register-sw.js` (rejestracja przez `<script src>`, niezależna
od hydracji Reacta), `app/manifest.ts` — udokumentowane obszernie wcześniej w tym pliku (sekcja ok. l. 4384,
5363: własne logo/ikony PWA, decyzja właściciela). Nie zgaduję rozstrzygnięcia — dwie osobne sprawy dla
właściciela:
1. Wpis `AKTUALIZACJE.md` 24.09.2026 przypisujący temu projektowi zgłoszenie o Web Workerze MapLibre GL/
   `Permissions-Policy: geolocation=()` opierał częściowo swoje "nie znaleziono" na tej samej, niepełnej
   przesłance — nadal nieznaleziony w historii gita ani w `docs/wklad-do-standardu.md` tego repo, ale
   przesłanka "brak kodu SW/PWA" jako dowód na błędne przypisanie źródła jest teraz nieaktualna. Sama
   rozbieżność (MapLibre) pozostaje niezamknięta.
2. Standard ma od 24–25.09.2026 gotowy wzorzec Grupa B PWA/SW (`docs/przyklady/pwa/`, `docs/standards/05`
   5.8–5.12, `07` dopisek 7.3, `08` 8.11, `10` 10.8/10.9) zbudowany na konwencji App Router
   (`app/sw.js/route.ts`) — inny kształt niż istniejący tu ręczny `public/sw.js`. To nie jest NIETYKALNE
   ani proste "brakujący plik" (kategoria (a) Y.8 — nie mieści się jednoznacznie, bo dotyka już działającego,
   przetestowanego kodu, nie tylko dokumentacji) — **pytanie do właściciela, nie decyzja tej sesji:** czy
   porównać istniejący `public/sw.js`/`register-sw.js` z wzorcem `docs/przyklady/pwa/` (audyt zgodności,
   osobne zadanie, poza zakresem Y.6) i ewentualnie zmigrować, czy zostawić jak jest (świadome odstępstwo,
   wymagałoby wpisu D# w `rejestr-decyzji.md` z uzasadnieniem). Nic nie skopiowano, nic nie zmieniono w
   kodzie — to sprawdzenie tylko koryguje błędną przesłankę w dokumentacji.

**Cykl adaptacyjny:** realne znalezisko (błędna przesłanka w dokumentacji + pytanie do właściciela) →
`interwał_h` pozostaje `12` (już było 12 po porannej synchronizacji), `licznik_zero_z_rzedu = 0`. Routine
przestawiona na +12 h od tego sprawdzenia.

## Synchronizacja ze standardem — Y.6, sprawdzenie automatyczne (27.09.2026, 04:40 UTC)

**Krok 1:** `new-app-standards` `35c84bd`→`8eff570` (ff-only) — jedyny nowy commit to znów ruch **U.4**
(`docs/god-book/memory.md`/`docs/projekty-downstream.md` samego źródła, "2 nowe znaleziska (offgrid-pro)"
z perspektywy `new-app-standards`, dotyczy tych samych pozycji co poprzednio). `AKTUALIZACJE.md` bez
nowego wiersza (112 linii, jak przy poprzednim sprawdzeniu). Zero nowej treści NIETYKALNE/ADAPTOWALNE.

**Krok 2:** `diff -rq` na `docs/standards/*`, GOD BOOK `v2_39`, `PROMPT_STARTOWY.md`,
`docs/przyklady/i18n/*` — bez różnic. `docs/wklad-do-standardu.md` — nadal 4 pozycje `🔎 nowe` (bez zmian
od poprzedniego sprawdzenia, zgodnie ze stanem po stronie `new-app-standards`) — nic do oznaczenia ✅.
Pytanie z poprzedniego sprawdzenia (SW/PWA — porównanie `public/sw.js` ze wzorcem `docs/przyklady/pwa/`,
oraz rozbieżność MapLibre w `AKTUALIZACJE.md`) wciąż otwarte, czeka na właściciela — nic nowego do
dodania.

**Krok 2b — zero nowej treści:** `interwał_h = min(48, 12 × 1,5) = 18` (poprzednio 12),
`licznik_zero_z_rzedu = 1`. Routine przestawiona na +18 h od tego sprawdzenia.

## Dwa pliki norm dodane do `docs/zrodla/` — mostki cieplne + dynamiczne charakterystyki (27.09.2026)

Właściciel projektu przesłał 2 pliki PDF, polecił dodać do repo + opisać, powiedzieć czego jeszcze
brakuje, i zapisać co pozostało do zrobienia dla innej sesji (OCR odłożony wprost do innej sesji).

- **PN-EN ISO 14683:2007** (mostki cieplne, liniowy współczynnik przenikania ciepła) →
  `docs/zrodla/norma-PN-EN-ISO-14683-1/`. Natywny PDF (nie skan), 27 stron, **przeczytany w
  całości** w tej sesji. Zawiera Tablicę A.2 (Ψ orientacyjne dla ~9 kategorii złączy budowlanych)
  i przykład liczbowy (Załącznik B): mostki cieplne = 36–42% strat ciepła przez przenikanie w
  przykładowym budynku. Częściowo zaspokaja lukę zgłoszoną wcześniej przy PN-EN 12831-1
  (`docs/normy-brakujace.md`, "mostków cieplnych Ψ, M6/E7") — ale nie całą (12831-1 nadal
  potrzebna do strat do gruntu/zysków/nadwyżki mocy). **Niewykorzystana jeszcze w kodzie** —
  zadanie w `docs/lista-do-zrobienia.md`.
- **EN ISO 13786:2007** (dynamiczne charakterystyki cieplne komponentów budowlanych) →
  `docs/zrodla/norma-PN-EN-ISO-13786/`. **Treść NIE przeczytana** — struktura PDF wskazuje na skan
  (108 obiektów obrazu vs. 7 czcionek/62 fragmenty tekstu na ~28 stron, prawdopodobnie tylko
  okładka natywna). OCR i analiza jawnie odłożone do innej sesji, zadanie zapisane w
  `docs/lista-do-zrobienia.md` i `00-INDEKS.md` tego folderu. Nie ma jeszcze zidentyfikowanego
  ekranu/luki, którą by odblokowywała — hipoteza (akumulacyjność cieplna budynku, bufor
  termiczny off-grid) zapisana jako niepotwierdzona, do zweryfikowania po OCR.

Przy tej okazji przypomniana lista wciąż brakujących norm (bez zmian od poprzednich sprawdzeń):
PN-EN 12831-1 (pełny tekst), IEC 62109-1, IEC 61215, IEC 62619, EN 61439, pełna seria EN 62305,
HD 60364-4-443, HD 60364-5-551, PN-EN 62852, PN-EN 61427-1, PN-EN 50565-1, + 9 pozycji zgubionych
przy konwersji PPTX→DOCX materiału branżowego PV-2019. Pełny wykaz: `docs/normy-brakujace.md`.

`pnpm typecheck`/`lint`/`check:i18n-guard`/`test`/`build` czyste (brak zmian kodu, tylko
dokumentacja i pliki źródłowe w `docs/zrodla/`).

## Cztery kolejne pliki norm dodane, jeden duplikat pominięty (27.09.2026)

Właściciel projektu dostarczył 5 kolejnych PDF do dodania do `docs/zrodla/`. Jeden okazał się
identycznym duplikatem pliku już w repo (`Poradnik-Purmo-nowa-metoda-obliczania_12831_01_2012.pdf`
= treściowo ten sam plik co już posiadany `79967189-Poradnik-Purmo-...pdf`) — **nie dodany
ponownie**, żeby nie powielać treści (zasada B.5). Pozostałe 4:

- **SRPS HD 60364-4-443:2017** → `docs/zrodla/norma-HD-60364-4-443/`. Pełny tekst, natywny PDF,
  przeczytany w całości (18 stron, wersja serbska — technicznie identyczna z HD 60364-4-443:2016,
  dokument harmonizacyjny CENELEC, treść normatywna identyczna między wersjami językowymi).
  **Zamyka pozycję ⚪ "HD 60364-4-443" w `docs/normy-brakujace.md`** — przeniesiona do sekcji
  "Pozyskane". Zawiera wzór CRL do oceny konieczności SPD (443.5), tabelę kategorii przepięć I–IV
  (443.6) i 4 rozwiązane przykłady liczbowe (Załącznik A) — bezpośrednio użyteczne dla ekranu
  `ochrona-przepieciowa-spd` (M5), zadanie zapisane w `docs/lista-do-zrobienia.md`.
- **Artykuł naukowy PL "Zmiany zasad ochrony odgromowej... wg norm serii PN-EN 62305"** (Boryń,
  Olesz, Politechnika Gdańska, 2010) → dopisany do `docs/zrodla/norma-IEC-62305/00-INDEKS.md` jako
  drugie źródło wtórne (po angielskim poradniku Furse). Przeczytany w całości. **Nie zamyka luki
  EN 62305** — status bez zmian (🟡, nadal brak oficjalnego tekstu normy), ale daje krótszy,
  polskojęzyczny opis procedury R = N·P·L i tabel materiałowych/przeglądowych do krzyżowej
  weryfikacji z Furse.
- **Whitepaper "Isolation in solar power converters" (IEC 62109-1)** → nowy folder
  `docs/zrodla/norma-IEC-62109-1/`. **Rozpoznany tylko po tytule/metadanych PDF — treść NIE
  przeczytana w całości w tej sesji** (14 stron, natywny tekst, nie wymaga OCR — zadanie
  jednoznacznie dla następnej sesji, zapisane w `00-INDEKS.md` i `docs/lista-do-zrobienia.md`).
  Nie zamyka luki IEC 62109-1 (wciąż brak Części 1 normy — mamy tylko Część 2).
- **Poradnik ELEKTRA "Obliczanie EN 12831" (wyd. 2011)** → dopisany do
  `docs/zrodla/materialy-Purmo-PN-EN-12831-ogrzewanie/00-INDEKS.md`. Spis treści (z zakładek PDF)
  identyczny z już posiadanym poradnikiem Purmo (ten sam autorski krąg/bazowa metodyka, inny
  wydawca-branding) — **nie jest niezależnym drugim źródłem**, dodany jako kopia zapasowa na
  wypadek luki w treści Purmo, nieprzeanalizowany rozdział-po-rozdziale (niski priorytet).

Metoda identyfikacji treści bez OCR/renderowania stron (poppler-utils niedostępny w tej sesji):
odczyt zakładek/outline PDF (`/Title` w obiektach `/Outlines`) i ekstrakcja tekstu z zdekompresowanych
strumieni FlateDecode (Python `zlib` + regex na operatorach `Tj`/`TJ`) — pozwoliło rozpoznać pełny
spis treści `nowa_norma.pdf` (i tym samym zidentyfikować go jako dokument o PN-EN 12831) i pierwszy
fragment tekstu bez wywoływania `pdftoppm`.

Przypomniana lista wciąż brakujących norm (zaktualizowana, HD 60364-4-443 usunięta):
PN-EN 12831-1 (pełny tekst), IEC 62109-1 (norma — mamy tylko whitepaper), IEC 61215, IEC 62619,
EN 61439, pełna seria EN 62305 (mamy tylko 2 materiały wtórne), HD 60364-5-551, PN-EN 62852,
PN-EN 61427-1, PN-EN 50565-1, + 9 pozycji zgubionych przy konwersji PPTX→DOCX materiału
branżowego PV-2019. Pełny wykaz: `docs/normy-brakujace.md`.

`pnpm typecheck`/`check:i18n-guard` czyste (brak zmian kodu, tylko dokumentacja i pliki źródłowe
w `docs/zrodla/`).

## Materiał ze szkolenia ZIAD Bielsko-Biała dodany bez analizy (27.09.2026)

Właściciel projektu dostarczył plik `.docx` "Bezpieczeństwo instalacji fotowoltaicznych"
(dodatek Rynek Elektryczny nr 3/2019, egzemplarz szkolenia ZIAD Bielsko-Biała) z jawnym
poleceniem: dodać do repo, ale **nie analizować w tej sesji** — analiza odłożona do innej
sesji. Skopiowany do `docs/zrodla/materialy-szkolenie-ZIAD-Bielsko-Biala/`, opisany minimalnie
w `00-INDEKS.md` (tylko rozpoznanie tytułu/wydawcy przy pobieżnym podglądzie tekstu, bez
merytorycznej ekstrakcji).

Zauważona, ale niesprawdzona zależność: tytuł i wydawca są identyczne z już posiadanym
`docs/zrodla/materialy-branzowe-PV-2019/` — materiałem, w którym przy konwersji PPTX→DOCX
zgubiło się 9 pozycji z listy 43 norm (`docs/normy-brakujace.md`, sekcja ⚫, pozycje #2, #6,
#10, #13, #17, #27, #29, #33, #37). Spis treści widoczny przy pobieżnym podglądzie różni się
jednak numeracją rozdziałów, więc **nie jest to na pierwszy rzut oka identyczny duplikat** —
wymaga porównania treść-po-treści przez następną sesję (zadanie zapisane w
`docs/lista-do-zrobienia.md`). Jeśli okaże się, że to pełna (nieprzycięta) wersja tej samej
publikacji, zamknie to od razu 9 pozycji z listy brakujących norm bez konieczności zgadywania.

`pnpm typecheck`/`check:i18n-guard` czyste (brak zmian kodu, tylko dokumentacja i nowy plik
źródłowy w `docs/zrodla/`).

## OCR EN ISO 13786 + sprawdzenie materiału ZIAD (27.09.2026, sesja OCR)

Polecenie właściciela: „zrób OCR plików, które zostały dodane”. Z plików dodanych 27.09 **tylko EN ISO 13786 jest
skanem** (PyMuPDF: 0 znaków tekstu na wszystkich 27 stronach); pozostałe PDF (SRPS HD 60364-4-443, IEC 62109-1
whitepaper, Boryń/Olesz, ELEKTRA) mają tekst natywny na każdej stronie — OCR zbędny. `.docx` ZIAD — tekst natywny.

- **EN ISO 13786:2007** — OCR (tesseract 5.3.4 `eng`, 250 DPI auto + 300 DPI `--psm 6`, porównanie liczb strona po
  stronie) → odczyt wizualny wszystkich stron treści (PDF 6–26) → odtworzenie przykładów D.1/D.2 w Pythonie z
  przepisanych wzorów (zgodne do ostatniej cyfry). Pliki: `01-tresc-ocr.txt`, `02-wzory-i-tablice-zweryfikowane.md`.
  **Niespójności oryginału (nie OCR), nierozstrzygnięte, oznaczone ⚠️:** literówka Z12 w D.1 (−0,0754j zamiast
  −0,0705j — potwierdza to reszta tego samego przykładu); wzór (26) arg(Z12) vs Tablice D.1/D.4, które odpowiadają
  arg(Y12) — pytać właściciela dopiero, gdy kod będzie potrzebował przesunięcia fazowego.
  **Odblokowuje M6/E8** (Zał. A.2.4, Tablica A.1: 1 h/1 doba/1 tydzień → 20/100/250 mm) — zadanie w liście.
- **ZIAD = duplikat bajt-w-bajt** `materialy-branzowe-PV-2019/*.docx` (MD5 `428edf51…`). Nie usunięty (dodany na
  wyraźne polecenie) — A/B do właściciela. **Błąd poprzedniej sesji naprawiony:** 9 „zgubionych” pozycji listy norm
  były w akapitach `.docx` poza tabelami; uzupełnione w `01-tresc.md` PV-2019 po potwierdzeniu z PDF str. 8, sekcja ⚫
  `normy-brakujace.md` rozwiązana. Dawne przypuszczenie „#29 = 61730-1” było błędne (61730-1 to #27).
- **Korekta opisu z poprzedniej sesji:** 13786 miała „~28 stron, okładka natywna” — faktycznie 27 stron, 0 tekstu.
- **Pułapka narzędziowa:** równoległe `tesseract` bez `OMP_THREAD_LIMIT=1` → ~9 min/stronę (pierwszy przebieg
  przerwany); z limitem ~1,3 s/stronę. `tesseract`/`pymupdf`/`numpy`/`python-docx` w kontenerze trzeba doinstalować.
- Zgłoszenie do `docs/wklad-do-standardu.md` (MD5 przed dodaniem, akapity `.docx`, OMP, odtwarzanie przykładów).
- **[uzupełnienie, 27.09.2026] PDF „ZIAD”** dostarczony jako „plik, w którym zgubiły się rozdziały przy przeróbce” —
  identyczny (MD5 `007dfe6c…`) z PDF już w `materialy-branzowe-PV-2019/` (repo miało oryginał od 23.09). Tekst natywny,
  bez OCR. Porównanie linia po linii PDF vs `.docx`: rozdziały kompletne; konwersja zgubiła fragmenty pól tekstowych
  (str. 17 podpis Rys. 5, str. 18 przypis MC4, str. 21 akapit o odstępach separujących w materiałach stałych, podpisy
  Rys. 17/18, dwa zdania). Nowy plik `02-tresc-pelna-z-pdf.txt` (bezstratny); `01-tresc.md` uzupełniony o 2 myśli ze
  str. 21. Wniosek: przy materiałach z `.docx`-konwersją źródłem prawdy jest PDF.
- **[27.09.2026] Decyzja właściciela — wariant A:** usunięty folder `materialy-szkolenie-ZIAD-Bielsko-Biala/`
  (duplikat) i niekompletny `.docx` z `materialy-branzowe-PV-2019/` (−2×22,5 MB). Oryginałem publikacji jest tylko PDF;
  wzmianki o `.docx` w starszych opisach są historyczne (plik w historii git, commit `0033707`). Odnośniki zaktualizowane
  dopiskami (00-INDEKS PV-2019, `zrodla/README.md`, `normy-brakujace.md`, lista, biblioteka-norm-zrodlowych).

## Porządki gałęzi na GitHubie — 30 gałęzi oznaczonych jako śmieci (27.09.2026)

- **Stan:** jedyne żywe gałęzie to `main` i bieżąca gałąź sesji. Pozostałe 30 gałęzi zdalnych to **śmieci — nie weryfikuj
  ich, nie scalaj, nie porównuj z `main`**. Sprawdzone 27.09.2026 (`git cherry` + diff treści), żadna nie ma treści,
  której brakuje w `main`:
  - 5 ma identyczne łatki już w `main`: `claude/app-rules-r4guty`, `claude/prep-work-kppxeb`, `claude/sync-cadence-12h`,
    `claude/sync-offgrid-standard-ucgqok-2`, `claude/y6-routine-id-20260924`;
  - 3 zastąpione nowszymi wersjami (scalenie **cofnęłoby** dokumenty): `claude/laughing-faraday-lp6ytt` (→ PR #153),
    `claude/youthful-fermat-tbxoxg` (→ PR #154), `claude/sync-offgrid-standard-ucgqok` (GOD BOOK v2.21, w `main` v2.39);
  - 7 bez wspólnej historii z `main` (prototyp v0 z sierpnia, zastąpiony): `design-system-refinement`,
    `design-system-refinement-1`, `design-system-refinement-2`, `v0/jf7kryn4f9-6614-*` (4 gałęzie);
  - 15 pozostałych `claude/*` nie ma żadnego commita spoza `main`.
- **Dlaczego nie usunięte:** sesja w chmurze nie może kasować gałęzi zdalnych (proxy git zwraca HTTP 403 na push
  inny niż do gałęzi sesji). Właściciel może je usunąć ręcznie: GitHub → repo → *Branches* → ikona kosza.
- **[01.10.2026] Ponowna kontrola: 56 gałęzi poza `main`, wszystkie śmieci, żadna do scalenia.** 52 nie mają żadnej
  łatki spoza `main` (`git cherry`), w tym 26 nowych z 28.09–1.10 (PR scalone; `claude/engine-constants-formula` = #241).
  4 mają łatki spoza `main`, ale ich treść weszła inną drogą — scalenie **cofnęłoby** dokumenty: trzy z listy wyżej +
  `claude/screen-fixes-new-documents-80kzcm` (to samo co `bcf74de` w `main`, odczyt IEC 62109-1). Brak otwartych PR.
  Usunięcie i tagi archiwalne nadal blokowane (HTTP 403). **Pułapka:** klon sesji bywa płytki (`git rev-parse
  --is-shallow-repository` = `true`) — wtedy każda stara gałąź pokazuje setki „niescalonych” commitów; przed
  porównaniem gałęzi zawsze `git fetch --unshallow`. Dla właściciela: ustawienie repo *Automatically delete head
  branches* (Settings → General) usuwa gałąź sama po merge PR.

## Ekrany odblokowane przez normy z 27.09 (27.09.2026)

Polecenie właściciela: „wnieść poprawki w ekrany odblokowane po dodaniu nowych dokumentów”. Z plików 27.09 odblokowały
kod trzy normy (whitepaper IEC 62109-1 nadal nieprzeczytany, ELEKTRA = duplikat Purmo, Boryń/Olesz = materiał wtórny).

- **M6/E7 Mostki — PN-EN ISO 14683 Tablica A.2.** Katalog 76 detali w `mostki-termiczne/katalog-psi.ts`; wartości wyjęte
  skryptem z tekstu PDF i porównane z kodem (0 rozbieżności), opisy z odczytu rysunków (str. 12–22; W1–W18 to przekrój
  poziomy, góra = zewnątrz). Użytkownik wybiera detal (także „po poprawie”) i **system wymiarów** (Ψe/Ψoi/Ψi — E1 go nie
  zna, więc pytanie na E7); kod detalu ma pierwszeństwo przed wpisanym Ψ, kod bez systemu → `INCOMPLETE`. Testy = przykład
  Załącznika B normy (69,85 / 58,88 / 41,50 W/K). **Dryf naprawiony (Y.2, Dyrektywa #6):** E7 zwracał zawsze
  `VALID_WITH_WARNINGS`, choć jedyne ostrzeżenie było `info` — teraz `VALID`.
- **M6/E8 Pojemność — EN ISO 13786 Zał. A.** C użyte do τ = Σ n·A·κ′: dT = min(½ przegrody, grubość do izolacji,
  100 mm), (A.4) z Rsi = 0,13 (✅🤖 — ISO 6946 poza repo, wartość z D.1 i 14683 A.1). Nowe pola warstwy: położenie
  (jedna strona / obie — cała w strefie / za izolacją) i opcjonalna grubość całej przegrody; stare szkice działają
  (domyślnie „jedna strona”). Cała masa zostaje jako `pojemnoscCalkowitaKwhK` (informacyjnie). **Skutek:** w przykładzie
  testowym (strop 100 m² × 20 cm betonu) czas do 5 °C 26,1 h → 6,3 h — stary wynik był ~4× za optymistyczny.
  `POJC-CALA-MASA-ZAWYZA` usunięty (także ze słowników) → `POJC-ZALACZNIK-A-PRZYBLIZENIE` (🟡, adnotacja wymagana przez A.1).
  `CALCULATOR_VERSION` 2.0.0 (zmiana znaczenia wyniku).
- **M5/E2 SPD — HD 60364-4-443 443.4/443.5.** Nowy moduł `okablowanie/ocena-ryzyka-crl` (strażnik i18n sprawdza tylko
  `calculator/warnings/validation.ts`, więc osobny katalog zamiast pliku `crl.ts` w module SPD) + sekcja na ekranie
  (`sekcja-crl.tsx`, osobny szkic) + narzędzie AI. **Pułapka ekstrakcji:** symbole „<”/„≥” progu CRL znikają z tekstu
  PDF — kierunek rozstrzygnięty przykładami A.1–A.4. **Off-grid:** brak linii → L_P = 0 → brak wymogu z 443.5; zawsze
  info o stronie DC (712.443 — osobne wymagania) i przepięciach łączeniowych (443.4: generatory nn, magazyny).
- **Pułapka narzędziowa:** repo nie ma konfiguracji Prettiera — `npx prettier --write` przeformatował pliki domyślnymi
  ustawieniami (średniki, szerokość 80). Cofnięte; formatować ręcznie w stylu pliku (bez średników, linie do ~160).
- Weryfikacja: typecheck / lint (0 błędów) / i18n-guard (153) / test 172 plików, 1429 / build / audit:gate / audit:n1;
  `next start` + Playwright 390 px `pl-PL`: E7 (C2 → Ψoi 0,10), E8, SPD (CRL 81,7) — bez poziomego przewijania.

## Przegląd niedokończonych sekcji + M12/E32 (27.09.2026)

Polecenie właściciela: „co można jeszcze zrobić beze mnie, czy są większe niedokończone sekcje”. Stan z `mapa-wdrozenia.md`
(przeliczony 26.09): 155/314 → po tej sesji **156/314**. Największe luki: M12 (2/43), M6 (14/48), M7 (2/26), M10, M9, M8, M13.

- **M12 wybrany jako pierwszy**, bo ekrany są małe i samodzielne (źródło: „Wzorzec D-lite”), często echo gotowych silników.
  Triaż wszystkich 40 pozostałych ekranów zapisany w `docs/lista-do-zrobienia.md` (budowalne / wymagają danych / zależne).
- **E32 zbudowany** — echo M4/E1: `obliczDniAutonomiiZPojemnosci` dopisana obok `obliczPojemnoscUzytecznaKwh`
  (ten sam wzór rozwiązany względem d), nie osobny wzór w M12. Przykład źródła M4/E1 w obie strony (45 kWh ↔ 3 dni).
  Uwaga do nazwy w M4/E1: `pojemnoscUzytecznaKwh = E·d/(η·DoD)` to w praktyce pojemność **znamionowa** (dzielenie przez DoD) —
  nazwa zmiennej myląca, ale przykład źródła („45 kWh użytecznej”) tak ją nazywa; nie zmieniane (15.1), tylko odnotowane.
  W E32 wejściem jest pojemność znamionowa z tabliczki (Ah × V), więc wzór odwrotny jest spójny.
- **E41 (przedłużacz) → `⚠️ blocked`**: przewody giętkie nie są w PN-HD 60364-5-52; przykład źródła („0,75 mm², 20 m → max ~1000 W”)
  nie wynika ze spadku napięcia (1000 W → ΔU ≈ 1,8%), więc pochodzi z tablicy obciążalności, której nie mamy. Dopisane do
  `docs/normy-brakujace.md` przy PN-EN 50565-1.
- **Pułapka narzędziowa:** `playwright` nie jest w zależnościach repo — skrypt zrzutu importuje go z globalnej instalacji
  `/opt/node22/lib/node_modules/playwright/index.mjs` (skrypt w scratchpadzie, nie w repo).
- Weryfikacja: typecheck / lint (0 błędów) / i18n-guard (154) / test 1439 / build / audit:gate / audit:n1; `next start` +
  Playwright 390 px `pl-PL`: 100 Ah/12 V/80%/100%/300 Wh → „3,2 dni”, bez poziomego przewijania.
- **[27.09.2026, partia 2] M12/E9 (dozownik LVD) zbudowany.** Progi 12 V ze źródła; 24/48 V skalowane szeregowo (na ogniwo ×
  liczba ogniw). Kontrola krzyżowa: LiFePO4 11,0 V/4S = 2,75 V/ogniwo = kalibracja M4/E31 (44,0 V/16S) — brak sprzeczności między
  modułami. Kwasowy zalewowy bez progu (źródło podaje tylko AGM i LiFePO4). `PoleCheckbox` wymaga `id` → `useId()` (standard 08).
- **Pułapka narzędziowa:** `pkill -f next-server` w tym samym poleceniu Bash zabija własną powłokę (wzorzec jest w jej linii
  poleceń) — kolejne kroki się nie wykonują. Zatrzymywać serwer po porcie (`fuser -k 3123/tcp`) albo osobnym wywołaniem.
- **[27.09.2026, pakiet 2] M12/E27 (urządzenie 12 V wprost) zbudowany.** ✏️ **Rozbieżność A/B do decyzji właściciela:** górna
  granica napięcia akumulatora 12 V przy ładowaniu — `Tresc_Modul_12` (E27) **14,5 V**, Biblia §12.42 **14,6 V**. Użyte 14,5 V (plik
  ekranów = specyfikacja ekranu, Dyrektywa #13), stała w `urzadzenie-12v-bezposrednio/constants.ts`. Konsekwencja: urządzenie o
  max 14,55 V przejdzie bez 🔴, choć przy ładowarce 14,6 V (typowej dla LiFePO4) byłoby przekroczone. **Pułapka:** porównania granic
  zakresów liczonych z procentów wymagają tolerancji numerycznej (12,5 × 1,16 = 14,4999…) — tu `EPS_V = 1e-9`.
- **[27.09.2026, pakiet 2] M12/E39 (panel → stacja zasilania)** — echo `obliczNapiecieStringuZimowego` + progi M3/E5. `WerdyktPoziom`
  ma wartości `ok | uwaga | blad` (nie „ostrzezenie”). Prąd zwarciowy tylko 🟡 (źródło bez stopu, zachowanie stacji zależy od producenta).
- **[27.09.2026, pakiet 2] M12/E11 (zużycie per urządzenie)** — `obliczZuzycieDoboweWh(P, t, k%)` eksportowane (echo dla E12/E13
  kreatorów). Baza typowych mocy nie zbudowana: źródło ma tylko nazwy urządzeń — dane potrzebne od właściciela, jeśli ma powstać.
- **[27.09.2026, pakiet 2] M12/E30 (gniazdo zapalniczki)** — prąd bezpiecznika od usera (zakres 10–15 A tylko jako podpowiedź).
- **[27.09.2026, pakiet 2] M12/E42** — odsyłacz; dołożone B10 przed B11 (B11 sam mówi, że diagnoza przychodzi z B10).
- **[27.09.2026, pakiet 2] M12/E22 + E36 (checklisty wg chemii)** — wspólna logika `ocenChecklisteChemii` (E22) i wspólny komponent
  `components/wzorce/ekran-checklisty-chemii.tsx`. ⚠️ **Do decyzji właściciela:** alert Biblii o wodorze (ołowiowy bez wentylacji)
  wdrożony jako 🟡 `warning`, nie 🔴 — lista twardych stopów M12 w `Tresc` go nie wymienia. Podniesienie do 🔴 = zmiana `level` w
  `bezpieczenstwo-kamper/warnings.ts` + wpis w rejestrze twardych stopów.
- **[27.09.2026, pakiet 3] M12/E2 + E15 (kabel i bezpiecznik)** — echo M5/E1 + M5/E6 (jak M11/B5) + pierwsze użycie PN-IEC
  60364-4-43 433.2 (IB ≤ In ≤ Iz). ✏️ Przykłady źródła (15 A/3 m → 2,5 mm²; 15 A/4 m → 4 mm²) liczone wzorem jednostronnym ρ·L/S —
  ta sama rozbieżność co w M5/E1, nie powielana (2L → 6 mm² przy 3%). E15: tablice obciążalności dotyczą przewodów instalacyjnych
  PVC (H07V-K); przewody samochodowe FLRY mają osobne tablice — jawne założenie, nie blokada (inaczej niż E41, gdzie przedłużacz
  to przewód giętki poza zakresem normy i przykład źródła nie wynikał z żadnego wzoru).

### M7/E23 obciążenie dachu śniegiem (27.09.2026)

- Pierwszy ekran M7 zbudowany w pełni na normie z repo (PN-EN 1991-1-3 + NB), bez danych z M1 — strefę i wysokość n.p.m. wpisuje user. Tablice NB.1 (sk), 5.1 (Ce), E.1 (γ) i minimum μ = 0,8 przy barierkach dopisane do wspólnego `lib/core/modules/pv/eurokod-1/snieg.ts` (obok istniejącego μ1) — M3 może z nich korzystać bez duplikatu.
- **Pułapka IEEE-754 (drugi raz po E27):** 0,8 × 0,9 = 0,7200000000000001, więc s równe nośności dawało fałszywe 🔴. Porównanie z tolerancją `EPS_KN_M2 = 1e-9`. Wniosek: każde porównanie iloczynu z progiem „>” wpisanym przez usera potrzebuje tolerancji — kandydat do `docs/wklad-do-standardu.md`.
- Porównanie na wartościach charakterystycznych (bez γQ = 1,5) — założenie jawne w UI; nośność user musi podać też jako charakterystyczną.
- Otwarte dla właściciela: próg „zbliżania się do nośności” (źródło: 🔴 „zbliżające się lub przekraczające”, bez liczby) — dziś tylko % wykorzystania.

### M7/E13 sztywnienie izolacji (27.09.2026)

- Progi 1:1 ze źródła (PVC −10°C, XLPE −40°C). Asymetria świadoma: 🔴 tylko PVC (tak źródło), XLPE poniżej progu — 🟡. Guma/aluminium bez liczby → info. Para z M5/E28 (strona gorąca) — osobne ekrany, nie scalone, bo źródło ma je w dwóch modułach.

### M7/E19 elektronika w mrozie (27.09.2026)

- Źródło nie podaje progów per urządzenie — min. temperaturę pracy wpisuje user z karty katalogowej (Dyrektywa #1). 🔴 tylko BMS (jedyny „nie wystartuje” w źródle); przetwornica/falownik 🟡 mimo że realnie też krytyczne — otwarte dla właściciela (`docs/lista-do-zrobienia.md`). Porównanie ścisłe `<` (równo z minimum = w zakresie, jak E13).
- **Błąd naprawiony (wspólny komponent):** `components/wzorce/wynik-szczegoly.tsx` miał `key={w.code}` — przy kilku ostrzeżeniach o tym samym kodzie (lista urządzeń) React zostawiał nieaktualny komunikat. Teraz `key={w.code + i}`. Ten sam wzorzec `key={w.code}` jest jeszcze w ~10 stronach z własnym renderem ostrzeżeń (np. `mixing-rownolegle`, `liczba-paneli`) — nieruszone, bo tam kody są unikalne per wynik; do sprawdzenia przy dotknięciu tych ekranów. Wkład: `docs/wklad-do-standardu.md`.

### M7/E21 pompy i zawory w mrozie (27.09.2026)

- Kopia wzorca E19 (osobny moduł, nie wspólny silnik — inne kody, inne skutki, brak 🔴). Świadomie nie scalone z E19 w generyczny „sprzęt w mrozie”: dwa ekrany źródła, dwie różne listy skutków; przy trzecim podobnym ekranie rozważyć ekstrakcję.
- „Spadek ciśnienia” (sekcja B) nieliczony — źródło nie podaje zależności.

### M7/E11 grzałki dachowe (27.09.2026, częściowo)

- Wzór z przykładu źródła; 30 W/m i 6 h to przykład → pola usera. Zdanie źródła „sprawdź, czy masz zapas mocy” zamienione na realne porównanie z opcjonalnym polem „wolny zapas mocy falownika” (bez niego — info). Porównanie z pompą ciepła tylko, gdy user poda jej moc. Strefy zatorów (kosze, przy rynnach) — tylko opis; auto-identyfikacja czeka na model dachu M1.

### M7/E22 ryzyko zamarznięcia — tryb grunt (28.09.2026, częściowo)

- Zapas 20 cm dla wodociągu wzięty z `Biblia_Offgrid_v2_0` („minimum 20 cm poniżej strefy przemarzania”) — 🟡, bo tam to komunikat, nie twardy stop. Kabel/uziom: wymagane = h_z. Porównanie ścisłe `<` (dokładnie na granicy = OK).
- Mapy stref przemarzania (PN-81/B-03020) nie ma w repo → h_z od usera. Gdy właściciel dostarczy normę, można podpiąć wybór strefy.
- **Błąd naprawiony (dryf, Y.2):** `\;` w FORMULA pisane jednym backslashem — JS po cichu robi z tego `;`, odstęp LaTeX znikał. Było w 4 istniejących kalkulatorach (`powloki-antyrefleksyjne`, `mikropekniecia-termiczne`, `gniazdo-zapalniczki`, `zuzycie-per-urzadzenie`) i dwa razy w tej sesji. ESLint nie łapie (brak `no-useless-escape` w konfiguracji). Dodano strażnika: `lib/core/__tests__/formula-escapes.test.ts` (skan linii z FORMULA). **Uzupełnienie (28.09.2026):** strażnik rozszerzony o wzory łamane na kilka linii (`=`/`+`/`(` na końcu linii) — znalazł jeszcze 5 kalkulatorów (`kable-bezpieczniki-male`, `panel-do-stacji-zasilania`, `urzadzenie-12v-bezposrednio`, `koszty-ogrzewania`, `tracker-vs-staly`); poprawione. Łącznie 9 plików z dryfem. Wkład: `docs/wklad-do-standardu.md`.

### M7/E8 agregat w mrozie (28.09.2026, częściowo)

- **Konflikt w źródle (nie rozstrzygnięty samodzielnie):** próg parafinizacji zwykłego diesla — sekcja B „przy −20°C”, przykład C „nie wystartuje przy −15°C”. Dziś tylko info dla zwykłego diesla < 0°C. Wpis do decyzji: `docs/lista-do-zrobienia.md`.
- 120 h z przykładu to wymagany czas pracy, nie wynik (8 h + 1 h przez 168 h dałoby 150 h) — stąd wejście „łączny czas pracy”, a czas kalendarzowy jako wynik.

### M8 blok 1: E1, E3, E4 (28.09.2026)

Polecenie właściciela: „zacznij od modułów M8–M7 i ruszaj dalej; po każdym bloku, który możesz zrobić beze mnie — commit, push, PR, merge”.

- **E3 zamki drzwi ewakuacyjnych** — źródło sformułowało 🔴 nieprecyzyjnie („zamek elektromagnetyczny bez zasilania awaryjnego … jeśli logika nie jest fail-safe”). Fizycznie o bezpieczeństwie decyduje zachowanie przy zaniku prądu, nie typ zamka — stąd wejście „co robi zamek przy zaniku prądu” (otwiera/blokuje/nie wiem), a 🔴 = nie fail-safe ∧ brak zasilania awaryjnego. „Nie wiem” = blokuje (strona bezpieczna). Fail-secure z UPS → 🟡 (✅🤖, lista do decyzji).
- **E4 moduł gaśniczy** — 🔴 tylko dla środków wymienionych wprost jako nieskuteczne przy LiFePO4 (proszek, CO2); gaz obojętny/aerozol 🟡 (✅🤖). Próg 2 czujników z „np. dwa niezależne” — potwierdzenie jednym czujnikiem nie jest potwierdzeniem. Sekwencja 12.51 — lista na ekranie, nie logika (wykonanie to M9/M13).
- **E1 awaryjne źródło ciepła** — **pułapka echa:** przykład źródła (kominek 8 kW + bufor 400 l) pasuje liczbowo do reguły 50 l/kW z M6/E14, ale ta reguła dotyczy pompy ciepła — świadomie NIE przeniesiona na kominek (Dyrektywa #1). Paliwo m = P·t/(η·W_o): P to moc oddana, więc energia paliwa = E/η. Wartość opałowa drewna od usera (źródło jej nie podaje).
- Nowy plik testów narzędzi AI M8: `lib/ai/tools/__tests__/modul8-bezpieczenstwo-tools.test.ts`.
- Weryfikacja: typecheck / lint (0 błędów) / i18n-guard (173) / test 196 plików, 1600 / build / audit:gate / audit:n1; `next start` + Playwright 390 px `pl-PL` — trzy ekrany, werdykty zgodne z testami, bez poziomego przewijania.

### M8 blok 2: E5, E7, E8, E10 (28.09.2026)

- Wszystkie cztery to kontrole konfiguracji (Wzorzec D bez liczb): flagi domyślnie `false`, 🔴 tylko tam, gdzie źródło je daje (E5 awaria centrali, E7 niesprawna lampa) + E10 zgoda na wezwanie służb (reguła produktowa, pogrubiona w źródle — ✅🤖). E8 — źródło bez 🔴, same 🟡/info.
- E10 — wynik `autoWezwanieAktywne = auto ∧ zgoda`: kalkulator sam „wyłącza” wezwanie bez zgody zamiast tylko ostrzegać; narzędzie AI niczego nie wysyła (`read`).
- E7 — lista lamp jak w M7/E19 (`id` tylko w stanie strony, silnik go nie potrzebuje); klucze ostrzeżeń w `WynikSzczegoly` już `code + i` (poprawka z 27.09), więc powtarzający się kod per lampa renderuje się poprawnie.
- Świadomie nie zbudowane: E9 (telemetria M13), część AI E6 (brak progu „zbliżającego się rozładowania” w źródle — przykład „10 minut” to ilustracja), adaptacyjna trasa ewakuacji E7 (mapa budynku M1), reset klap E8 (sterownik).

### M7 blok 3: E4, E6, E10 (28.09.2026)

- **E4 Blackout** — czyste echo M4/E1 w obie strony (`obliczDniAutonomiiZPojemnosci`, `obliczPojemnoscUzytecznaKwh`), DoD = SoC₀ − SoC_min. Testy sprawdzają spójność odwrotną: po dołożeniu wyliczonej pojemności albo redukcji zużycia system wytrzymuje dokładnie N dni. Przykład C (14 dni, 9. dzień, 30 kWh, 40%) nie ma danych wejściowych — test na własnych liczbach tej samej skali.
- **E6 Zamarzanie** — źródło w sekcji A odsyła do M2 „Ekran 1.20” (Smart Load Shedding) → progi wzięte stamtąd jako echo stałej, nie kopiowane. Zimą bez nadwyżki PV reguła M2/E12 odłącza komfort od razu.
- **E10 SPOF** — 🔴 tylko BMS (tak źródło), pozostałe z przykładu C jako 🟡 z konkretnym zaleceniem.
- **Pułapka (drugi raz tej samej doby):** `\;` w FORMULA — strażnik `formula-escapes.test.ts` złapał to w 2 nowych plikach. **Nowa pułapka przy naprawie:** regex w Pythonie wewnątrz heredoc (`(?<!\\)\;`) po warstwach escapowania dopasował każdy `;` i zepsuł komentarze oraz poprawny plik E1 — wykryte `git diff`/`od -c`, E1 przywrócony z HEAD. Wniosek: poprawki backslashy robić `str.replace` z `chr(92)`, zawsze sprawdzać `git diff` po masowej zamianie.
- Weryfikacja: typecheck / lint / i18n-guard (180) / test / build / audit:gate / audit:n1 — wynik w PR.

### M7 blok 4: E18, E20, E26 (28.09.2026)

- **E20** — wyodrębniona `obliczStrumienCieplaPowietrzaW(V̇, ΔT, η=100)` z M6/E3 (wzorzec echo); M6/E3 teraz ją wywołuje, jego 9 testów bez zmian. Ta sama funkcja z η=100% daje moc nagrzewnicy wstępnej.
- **E18** — stała wody z M2/E2 (`WSPOLCZYNNIK_KWH_NA_L_K`) zamiast nowej liczby; bufor = Q_dom / straty (straty stałe — założenie jawne).
- **E26** — deficyt + echo M4/E1 dla dni na baterii.
- **Pułapka narzędziowa (trzeci raz):** `\;` w FORMULA pisanej przez heredoc Basha ginie do `\;` pojedynczego — pliki z wzorami LaTeX pisać narzędziem Write, a w FORMULA używać `\\quad` zamiast `\;`. Strażnik `formula-escapes.test.ts` łapie to niezawodnie.
- M7 po bloku 4: z triażu nie zostało nic budowalnego bez właściciela — E24/E25/E16 wpisane do decyzji w `docs/lista-do-zrobienia.md`.

### M9 blok 5: E2, E4, E5, E6 (28.09.2026)

- **E2** — porównanie zakresu przetwornicy z **najwyższym** napięciem magistrali (przy ładowaniu), nie z nominalnym: nominalne 48 V przy przetwornicy do 50 V wyglądałoby dobrze, a ładowanie do 58,4 V ją niszczy. Przykład źródła „48 V → MP1584” podejrzany (hipoteza, wpis do weryfikacji w `docs/lista-do-zrobienia.md`); limitów konkretnych przetwornic nie wpisano do kodu — tylko z karty od usera.
- **E5** — rozróżnienie linii magistral współdzielonych (I2C, 1-Wire, SPI MOSI/MISO/SCK) od funkcji wyłącznych (CS, ADC, UART, PWM…). Mapa ADC1/ADC2 poza źródłem — tylko przypomnienie.
- **E4** — Biblia §9.4 („konflikty adresów i prędkości”) dała więcej niż `Tresc` — obie reguły wdrożone jako 🟡.
- Pliki z FORMULA pisane narzędziem Write, bez `\;` — strażnik escapowania zielony od razu.

### Chmurki „?” przy polach — niezgodność ze standardem 8.4 (28.09.2026)

- Pytanie właściciela: czy chmurki z opisem są na każdym ekranie. Sprawdzone: opis ekranu (nagłówek) — tak, wszędzie; chmurka `?` przy polach (`PomocPole`, prop `pomoc`) — tylko na 1 kalkulatorze + `/wzornik`, choć standard 8.4 wymaga jej przy każdym polu liczbowym. Dryf bez decyzji; ekrany M7/M8/M9 z 28.09 go powieliły. Właściciel zlecił wpis do pracy planowanej (inna sesja) — pełny opis, warianty A/B/C i rekomendacja: `docs/lista-do-zrobienia.md`, wpis z 28.09 „Chmurki „?” przy polach liczbowych”. Nowe ekrany od teraz: dodawać `pomoc` od razu.

## Nowy materiał źródłowy — rozliczenia energii (gospodarstwo / przedsiębiorca) (28.09.2026)

[28.09.2026] ✅ DODANO — właściciel dostarczył 2 dokumenty (zapisane 1:1:
`docs/zrodla/Material_Przedsiebiorcy_Taryfy_C_PV_Magazyny_2026-09-28.md`,
`docs/zrodla/Material_Stawki_Dystrybucyjne_OSD_2026_2026-09-28.md`). Cel właściciela: nowy
rozdział Biblii + kalkulatory/porównywarki, **osobne ekrany dla gospodarstwa domowego i dla
przedsiębiorcy** (wybór segmentu na pierwszym kliknięciu — na ekranie wyboru albo wyżej w menu).
Proces ustalony: źródło 1:1 [wykonane] → weryfikacja + kategoryzacja F.2 [wykonane, przedstawione
właścicielowi, czeka na decyzje] → opracowanie (dokument źródłowy poprawiony/uzupełniony) →
Biblia → plan ekranów → audyt N.2 → dopiero kod (bramka N.3). **Kodu nie zaczynać.**

**Pochodzenie:** oba dokumenty z innego narzędzia AI (dok. 2 wprost: „mogę napisać kod
kalkulatora”, kolumny „Źródło” puste) — 15.1b.

**Kontekst zakresu:** aplikacja jest off-grid; sieć występuje dotąd marginalnie (M6 „pompa ciepła
w taryfie nocnej”, „jeśli jest sieć”). To rozszerzenie domeny (rynek energii, prawo energetyczne,
podatki) — do potwierdzenia jako decyzja D# (GOD BOOK 0.5 — rozszerzenie ekspertyzy o analityka
rozliczeń energii; Część K — treści prawne/podatkowe = informacja, nie porada).

**Weryfikacja — błędy merytoryczne (do adnotacji ✏️ w opracowaniu, źródło nietknięte):**
1. **Wzór opłaty za moc bierną bez pierwiastka.** Źródło: `O_b = k·C_rk·[(1+tg²φ)/(1+tg²φ₀) − 1]·A`.
   Rozporządzenie taryfowe: `O_b = k·C_rk·(√((1+tg²φ)/(1+tg²φ₀)) − 1)·A` (stosunek mocy pozornej
   do czynnej = √(1+tg²φ)). Przeliczone: wzór źródła zawyża opłatę ok. 2× (tgφ=0,5: 0,0776 vs
   0,0381). Pewność wzoru: wysoka, 🔎 potwierdzić brzmieniem aktualnego rozporządzenia.
2. **C_rk to nie cena energii klienta** — to cena energii ogłaszana przez Prezesa URE (art. 23
   ust. 2 pkt 18 lit. b Prawa energetycznego), a energia bierna pojemnościowa i indukcyjna przy
   braku poboru czynnej rozliczana jest inną formułą (całość, nie nadwyżka). 🔎 treść rozporządzenia.
3. **Moc bierna w C1x „zawsze tak”** — nadmierne uogólnienie: dla nN obowiązek dotyczy zasadniczo
   mocy umownej >40 kW, dla ≤40 kW — gdy wynika z warunków przyłączenia/umowy. 🔎.
4. **Współczynnik 1,23 depozytu dla firm** — najpewniej dotyczy prosumentów niebędących
   podatnikami VAT (gospodarstwa domowe, rekompensata VAT); przykład 1 107 zł dla firmy
   prawdopodobnie powinien dać 900 zł. Data „1.02.2025” niepotwierdzona. 🔎 (ustawa OZE).
5. **Podatki (4.4)** — dwa zdania wzajemnie sprzeczne (nadwyżka „nie stanowi przychodu” vs
   „podlega opodatkowaniu jako przychód”), plus nieprawdziwe uogólnienie „przedsiębiorcy zwolnieni z
   podatku dochodowego i akcyzy”. Sygnatura interpretacji niezweryfikowana. Nie przenosić do
   kalkulatora; do poradnika tylko jako informacja z datą i zastrzeżeniem (Część K).
6. **Dotacje (5.4)** — program NFOŚiGW i ulga termomodernizacyjna dotyczą osób fizycznych/
   budynków mieszkalnych, nie firm; nabór FEPK zakończony 31.03.2026. Dane przeterminowane.
7. **Reklamacja (7.1)** — „14 dni na złożenie” nie wynika z ustawy (14 dni to termin na
   rozpatrzenie); termin złożenia wg umowy/OWU. 🔎. Tabela „dodatkowa ekspertyza — płaci odbiorca”
   uproszczona (przy stwierdzeniu nieprawidłowości koszt ponosi przedsiębiorstwo). 🔎.
8. **Przykład 9.3 wewnętrznie sprzeczny** — dane wejściowe 9.1 mają moc umowną 30 kW, a tabela
   rekomenduje C21 (wymaga >40 kW). Kwoty w tabeli nie są wyliczone, tylko ilustracyjne.
9. **„Od 2008 ceny taryfy C nieregulowane”** — dotyczy tylko sprzedaży; dystrybucja nadal
   zatwierdzana przez URE.
10. **Brakujące składniki rachunku:** opłata przejściowa, abonamentowa, handlowa sprzedawcy;
    grupa B (SN) poza zakresem materiału; inni OSD (np. Stoen Operator).

**Dokument 2 (tabele stawek) — niewiarygodny jako dane:** Tauron i PGE mają identyczne stawki co
do grosza (niemożliwe przy różnych taryfach OSD); stawka jakościowa różna per OSD (w praktyce
jednolita); „Energa = Ergo Energy (dawniej Stoen)” — pomylenie operatorów; Tauron C21 z „strefą
zalecanego poboru” (C21 jest jednostrefowa); Tauron C22a dzień = noc. **Wniosek: żadnej liczby z
dok. 2 nie wpisywać do kodu** — dane stawek wyłącznie z oficjalnych taryf OSD 2026 (PDF), wersjonowane
rocznie (Zasada 4 „profile jako dane”), albo wpisywane przez użytkownika z faktury.

**Poprawne/potwierdzone:** tgφ₀=0,4 domyślnie; akcyza 5 zł/MWh; VAT 23%; podział C1x ≤40 kW /
C2x >40 kW; godziny opłaty mocowej 7–22 w dni robocze; mikroinstalacja ≤50 kW; depozyt 12 mies.;
test diody (15×60/1000 = 0,9 kW ✅); arytmetyka 2×450×1,23 = 1 107 ✅, 169,99×1,23 = 209,09 ✅;
0,2194 vs 0,1413 (2025) = +55,3% — spójne ze źródłem, sama stawka 🔎 (Informacja Prezesa URE).
Ceny BESS, zwrot 5–8 lat, „0,3–0,4 współczynnik bilansowania”, „54% węgla” — orientacyjne, nie
stałe do kodu (kalkulator ma to liczyć, nie przyjmować).

**[28.09.2026] ✅ Decyzja właściciela — cel rozdziału (do zapisu jako D# przy integracji do Biblii):**
„Niektórzy są jeszcze podłączeni do sieci i chcą częściowo przejść do off-grid — nie możemy ich
ignorować. Muszą mieć podgląd i porównanie, żeby zrezygnować z sieci i przejść na off-grid. To
bardzo popularny kierunek.” Konsekwencja: rozdział nie jest porównywarką taryf samą w sobie, tylko
**ścieżką przejścia sieć → off-grid** (dziś: mój rachunek; jutro: porównanie scenariuszy z
kalkulatorami M2/M3/M4/M7). Pochodzenie materiału potwierdzone przez właściciela: pisane przez AI.

**[28.09.2026, później] Opracowanie M14 + korekta własnej notatki.** Właściciel: brak dalszych
materiałów (ponownie wklejony tekst = dok. 1, już zapisany), M14 potwierdzony, **dwa duże kafle
Dom/Firma**, prowadzenie za rękę (kalkulatory opłacalności, PV, magazynu) + pełna informacja o
ryzykach odłączenia; dane stawek — Claude znajduje poprawne + użytkownik zawsze może wpisać swoje.
Opracowanie: `docs/zrodla/Opracowanie_M14_Z_Sieci_Na_OffGrid_DRAFT.md` (czeka na P1–P4 i „integruj
teraz”).
- ✏️ **Korekta mojej notatki wyżej (pkt 10 „brakuje opłaty przejściowej”):** opłata przejściowa
  **zniesiona od 1.01.2026** (decyzja Ministra Energii, 🔎A) — brak w dok. 1 był poprawny, błędny jest
  krok algorytmu dok. 2, który ją nalicza.
- **Weryfikacja danych w sieci:** WebSearch działa, ale WebFetch do `ure.gov.pl`, `gov.pl`,
  `gramwzielone.pl`, `industria.eu` blokowany przez proxy środowiska → stawki ogólnokrajowe 2026 na
  poziomie 🔎A (≥2 zgodne źródła wtórne): mocowa G 4,29/10,31/17,18/24,05 zł/mies., C 0,2194 zł/kWh;
  OZE 7,30 zł/MWh; kogeneracyjna 3,00 zł/MWh; przejściowa 0; średnia cena G 495,16 zł/MWh.
  **Pułapka:** źródła wtórne o stawkach per OSD są wzajemnie sprzeczne (mieszają netto/brutto,
  podają zniesioną opłatę przejściową) — stawki per OSD tylko z PDF taryf (zadanie DANE-1).
- Wprowadzona skala pewności 🔎A/🔎B (opracowanie §0); do kodu jako dane domyślne tylko ✅.

## Synchronizacja ze standardem — Y.6, sprawdzenie (28.09.2026, 09:55 UTC)

Świeży płytki klon `new-app-standards` (`b59a052`, 27.09 06:17 UTC) — jedyny nowy commit od `8eff570`
to znów ruch U.4 po stronie źródła (cykliczne sprawdzenie, brak treści). `AKTUALIZACJE.md` 112 linii,
bez nowego wiersza. `diff -rq` `docs/standards/*`, GOD BOOK `v2_39`, `PROMPT_STARTOWY.md`,
`docs/przyklady/i18n/*` — bez różnic. Zero nowej treści → `interwał_h = min(48, 18 × 1,5) = 27`,
`licznik_zero_z_rzedu = 2`. Kolejne sprawdzenie najpóźniej 29.09.2026 ok. 13:00 UTC.


**[28.09.2026, później] ✅ Decyzje właściciela do opracowania M14 (P1, P2):** (6) **FREE/PRO — na razie
nie ruszamy**, podział później, osobną decyzją; (7) **kafle „Dom – sieć” / „Firma – sieć”** — „moduły
opowiadają i liczą sieć, a dopiero potem jest opcja obliczenia dla przejścia Offgrid”. Opracowanie
zaktualizowane: każdy rozdział = część **Sieć** (najpierw) + część **Przejście** (opcja, wejście na
końcu części Sieć; kreator „Ścieżka przejścia” startuje stamtąd); kolumna FREE/PRO w planie ekranów
zastąpiona kolumną „Część”. Otwarte zostają P3 (autokonsumpcja w trybie prostym) i P4 (DANE-1).

**[28.09.2026, później] ✅ P3: autokonsumpcja w trybie prostym = profile** (decyzja właściciela).
Źródło kształtów: standardowe profile zużycia OSD (IRiESD) — 🔎B, do pozyskania; warianty tylko ze
źródłem albo jako jawne przesunięcie profilu typowego. **P4 (dane):** właściciel wybierze
odblokowanie domen w ustawieniach środowiska albo sam zweryfikuje ręcznie — lista kontrolna W1–W7
w opracowaniu §9.1. Najprościej: PDF-y taryf OSD, liczby wyciąga Claude.

**[28.09.2026, później] DANE-1 — pierwszy odczyt pierwotny (po zmianie sieci przez właściciela).**
Informacja Prezesa URE nr 58/2025 pobrana z `bip.ure.gov.pl` → `docs/zrodla/`: stawki mocowe 2026
✅ (4,29 / 10,31 / 17,18 / 24,05 zł/mies. ryczałt; 0,2194 zł/kWh pozostali, 15 godzin dni roboczych
od 7:00 do 22:00). **Pułapka dla kodu — granice progów:** `<500`, `500–1 200` (włącznie),
`>1 200–2 800`, `>2 800` kWh/rok — brzmienie URE, nie zaokrąglać. Ryczałt dotyczy odbiorców z art. 89a
ust. 1 pkt 1 ustawy o rynku mocy (w praktyce G) — nie „G” wprost.
**Dostęp sieciowy po zmianie:** działają `bip.ure.gov.pl`, `energa-operator.pl` (strona), a blokowane
nadal: wersje `www.` (`www.ure.gov.pl`, `www.gov.pl`, `www.nfosigw.gov.pl`, `www.pse.pl`,
`www.tauron-dystrybucja.pl`, `www.operator.enea.pl`, `www.stoen.pl` — domeny bez www przekierowują na
www), `pgedystrybucja.pl` (z i bez www), CDN z PDF-ami Energi `cdn-netpr.pl`; `isap.sejm.gov.pl` → 403.

**[28.09.2026, wieczór] DANE-1 — drugi odczyt pierwotny (sieć odblokowana w pełni, poza 2 hostami).**
Zamknięte ✅: W2 (OZE 7,30, kogeneracyjna 3,00 zł/MWh — z taryf OSD; przejściowa 0 — komunikat ME
28.11.2025 + brak w taryfach), W5 (1,23 — art. 4c ust. 4 OZE; zwrot nadpłaty 20%/30% — art. 4 ust.
11a), W7 (wzór mocy biernej z √, k=3/1/0,5, tgφ₀=0,4 min 0,2, przekroczenie = stały × suma 10
największych nadwyżek — w taryfach Tauron/Energa/Stoen). W3 częściowo: Tauron, Energa, Stoen ✅,
Enea tylko brutto (pełna taryfa = skan), PGE ❌. Otwarte: W4 profile, W6 PME, wartość `C_rk`.
**Trzy lekcje:**
1. **Moja poprawka ✏️ K4 (1,23 „tylko dla nie-VAT”, data niepotwierdzona) była błędna** — ustawa
   nie różnicuje, stosowanie od 1.02.2025 (art. 31 ustawy Dz.U. 2024/1847). Materiał właściciela miał
   rację; poprawkę wycofano jawnie (zostaje w historii). Wiedza „ekspercka” bez odczytu to 🔎B, nie ✏️.
2. **Stawki zmieniają się w trakcie roku** — jakościowa 0,0331 (I) → 0,0332 zł/kWh (od 1.02.2026, zmiana
   kok w taryfie PSE). Model danych: lista okresów `{odDnia, doDnia, wartosc}`, nie „stawka roczna”.
3. **Dostęp:** `pgedystrybucja.pl` i `www.nfosigw.gov.pl` mają niepełny łańcuch certyfikatów (brak
   pośredniego Certum) — curl je odrzuca; obejście przez dociąganie certyfikatu zablokował klasyfikator
   bezpieczeństwa → te dwa dokumenty tylko od właściciela (PDF). `isap.sejm.gov.pl` → 403, ale
   **API ELI Sejmu (`api.sejm.gov.pl/eli/...`) działa** i daje oficjalne PDF-y aktów — używać zamiast ISAP.
Narzędzia: brak `pdftotext`/`pdftoppm`; działa `pypdf` (pip `--no-deps`) z `sys.modules['cryptography']=None`
(zepsuty pakiet systemowy cryptography/cffi).

