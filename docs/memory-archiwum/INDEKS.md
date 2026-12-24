# Indeks archiwum docs/memory.md

**Wersja:** 1.0 | **Utworzono:** 02.10.2026 | **Status:** append-only (nowe pliki i wiersze dopisujemy na końcu; nic nie edytujemy wstecz)
**Powiązane:** `docs/memory.md` (plik aktywny: skrót obowiązujących pułapek i decyzji + sekcje z ostatnich 7 dni), `docs/wklad-do-standardu.md` (wpis z 02.10.2026 o mechanizmie archiwizacji).

TL;DR: Pliki w tym katalogu zawierają dosłowną kopię (1:1, bez skrótów i poprawek) sekcji `docs/memory.md` z okresu 05.09–24.09.2026, przeniesionych 02.10.2026. Dzięki temu aktywny `memory.md` jest krótki, a nic nie zginęło. Jak szukać: (1) tabela niżej wskazuje plik po temacie i dacie, (2) `grep -rn "fraza" docs/memory-archiwum/`, (3) sekcja „Archiwizacja” w `docs/memory.md` opisuje procedurę i dowód bezstratności.

Uwaga o odsyłaczach: komentarze w kodzie i dokumenty zawierające „`docs/memory.md`, wpis DD.MM.2026” z datą do 24.09.2026 włącznie wskazują dziś na te pliki (odsyłaczy nie przepisywano); wpisy z 25.09.2026 i późniejsze są nadal w `docs/memory.md`.

Uwaga o numeracji: numer „c.d. N” w nagłówkach „Decyzje i uzasadnienie” to kolejność dopisywania w jednym pliku roboczym, nie data — datę niesie treść wpisu (np. „2026-09-04 — …”).

| Plik | Okres / temat | Sekcji | Rozmiar |
|---|---|---:|---:|
| [`01-audyty-i-pierwsze-ekrany-wrzesien-05.md`](01-audyty-i-pierwsze-ekrany-wrzesien-05.md) | 05.09: audyty GOD BOOK Część N (13 modułów), Dyrektywa #14, M11/A2+A5, M5/E6+E22, norma PN-HD 60364-5-52 (OCR) | 6 | 18 KB |
| [`02-synchronizacja-ze-standardem-04-23-09.md`](02-synchronizacja-ze-standardem-04-23-09.md) | 04–23.09: log synchronizacji Y.6/Y.9 z new-app-standards (GOD BOOK v2.3→v2.28), CI i audit-gate, CSP, spór o limit Actions, odstępstwo 17.7b | 1 | 44 KB |
| [`03-decyzje-i-uzasadnienia-cz1.md`](03-decyzje-i-uzasadnienia-cz1.md) | 29.08–04.09 (część 1): audyt 20.09, start Etapu 1, ekrany wzorców A–H, pulpit, motyw/kolory/czcionki, v0, ikony kafli, M11 ścieżki A/B, M4 ekrany 1–12 | 36 | 74 KB |
| [`03-decyzje-i-uzasadnienia-cz2.md`](03-decyzje-i-uzasadnienia-cz2.md) | 04.09 (część 2): M4 ekrany 5–34, M2 ekrany 2–17, M3 ekrany 5–18, Biblia GOD BOOK (pliki Części S) | 39 | 74 KB |
| [`03-decyzje-i-uzasadnienia-cz3.md`](03-decyzje-i-uzasadnienia-cz3.md) | 04–13.09 (część 3): M3 ekrany 6–26, M6 i M8 ekrany dodatkowe, normy 5-52/5-54/4-41/4-43/7-712/EN 1991-1-3, M5/E1, korekta ochrona-stringow, D20, Black Start | 25 | 75 KB |
| [`04-moduly-storage-i18n-pilotaz-logowanie-13-16-09.md`](04-moduly-storage-i18n-pilotaz-logowanie-13-16-09.md) | 13–15.09: mapa orientacyjna, M5 partie 1–3, moduł „Dobór napięcia” (M4/E2 v2.x), §8.11, StorageAdapter/autosave, pilotaż i18n, szkielet logowania, strażnik i18n | 19 | 59 KB |
| [`05-blad-procesowy-edycja-standardu-16-09.md`](05-blad-procesowy-edycja-standardu-16-09.md) | 16.09: błąd procesowy (edycja new-app-standards), audyt pełny, i18n EN/RU (wariant cookie), logowanie 18.5/18.8, PWA/SW, CSP nonce, pierwsze narzędzie AI, start rolloutu i18n | 1 | 48 KB |
| [`06-rollout-i18n-18-19-09.md`](06-rollout-i18n-18-19-09.md) | 18–19.09: rollout i18n partie 2–19 (Warning/assumptions → klucze), pułapki rolloutu | 18 | 54 KB |
| [`07-zaleglosci-i-kafle-19-23-09.md`](07-zaleglosci-i-kafle-19-23-09.md) | 19–23.09: 6 decyzji właściciela, „Mój sprzęt”, logo, M2 ekrany 3/10/14/15, autosave 114 ekranów, kafle 08–14, i18n client-side, CI/Actions, M5 29/29, asystent AI globalny, M4 „Item 3”, Wampiry energetyczne, D21 | 18 | 62 KB |
| [`08-moduly-1-i-sync-24-09.md`](08-moduly-1-i-sync-24-09.md) | 23–24.09: Y.6 adaptacyjny, Moduł 1 (jądro + proxy PVGIS + ULDK + UI), TD14–TD19, narzędzia AI M1, sync v2.38 | 11 | 39 KB |

## Spis sekcji w plikach (nagłówki dosłownie jak w oryginale)

### 01-audyty-i-pierwsze-ekrany-wrzesien-05.md

- Audyt GOD BOOK Część N (05.09.2026)
- Audyt GOD BOOK Część N — pełne przejście 13 modułów (05.09.2026)
- Decyzja procesowa: praca małymi partiami, rejestracja natychmiastowa (05.09.2026)
- Ekran A2, Moduł 11 (Montaż mechaniczny + separacja ogniw) — 05.09.2026
- Ekran 6, Moduł 5 (Dobór bezpieczników i rozłączników) — 05.09.2026
- Norma PN-HD 60364-5-52:2011 dostarczona i przeanalizowana (05.09.2026)

### 02-synchronizacja-ze-standardem-04-23-09.md

- Synchronizacja ze standardem

### 03-decyzje-i-uzasadnienia-cz1.md

- Pełny audyt na polecenie właściciela projektu (20.09.2026) — Y.6/Y.9 + Część N
- Decyzje i uzasadnienie
- Pułapki i lekcje
- Konwencje specyficzne dla projektu
- Decyzje i uzasadnienie (c.d. 2)
- Decyzje i uzasadnienie (c.d. 3)
- Decyzje i uzasadnienie (c.d. 4)
- Otwarte sprawy / dług
- Decyzje i uzasadnienie (c.d.)
- Decyzje i uzasadnienie (c.d. 5)
- Decyzje i uzasadnienie (c.d. 6)
- Decyzje i uzasadnienie (c.d. 7)
- Decyzje i uzasadnienie (c.d. 8)
- Decyzje i uzasadnienie (c.d. 9)
- Decyzje i uzasadnienie (c.d. 10)
- Decyzje i uzasadnienie (c.d. 11)
- Decyzje i uzasadnienie (c.d. 12)
- Decyzje i uzasadnienie (c.d. 13)
- Decyzje i uzasadnienie (c.d. 14)
- Decyzje i uzasadnienie (c.d. 15)
- Decyzje i uzasadnienie (c.d. 16)
- Decyzje i uzasadnienie (c.d. 17)
- Decyzje i uzasadnienie (c.d. 18)
- Decyzje i uzasadnienie (c.d. 19)
- Decyzje i uzasadnienie (c.d. 20)
- Decyzje i uzasadnienie (c.d. 21)
- Decyzje i uzasadnienie (c.d. 22)
- Decyzje i uzasadnienie (c.d. 23)
- Decyzje i uzasadnienie (c.d. 24)
- Decyzje i uzasadnienie (c.d. 25)
- Decyzje i uzasadnienie (c.d. 26)
- Decyzje i uzasadnienie (c.d. 27)
- Decyzje i uzasadnienie (c.d. 28)
- Decyzje i uzasadnienie (c.d. 29)
- Decyzje i uzasadnienie (c.d. 30)
- Decyzje i uzasadnienie (c.d. 31)

### 03-decyzje-i-uzasadnienia-cz2.md

- Decyzje i uzasadnienie (c.d. 32)
- Decyzje i uzasadnienie (c.d. 33)
- Decyzje i uzasadnienie (c.d. 34)
- Decyzje i uzasadnienie (c.d. 35)
- Decyzje i uzasadnienie (c.d. 36)
- Decyzje i uzasadnienie (c.d. 37)
- Decyzje i uzasadnienie (c.d. 38)
- Decyzje i uzasadnienie (c.d. 39)
- Decyzje i uzasadnienie (c.d. 40)
- Decyzje i uzasadnienie (c.d. 41)
- Decyzje i uzasadnienie (c.d. 42)
- Decyzje i uzasadnienie (c.d. 43)
- Decyzje i uzasadnienie (c.d. 44)
- Decyzje i uzasadnienie (c.d. 45)
- Decyzje i uzasadnienie (c.d. 46)
- Decyzje i uzasadnienie (c.d. 47)
- Decyzje i uzasadnienie (c.d. 48)
- Decyzje i uzasadnienie (c.d. 49)
- Decyzje i uzasadnienie (c.d. 50)
- Decyzje i uzasadnienie (c.d. 51)
- Decyzje i uzasadnienie (c.d. 52)
- Decyzje i uzasadnienie (c.d. 53)
- Decyzje i uzasadnienie (c.d. 54)
- Decyzje i uzasadnienie (c.d. 55)
- Decyzje i uzasadnienie (c.d. 56)
- Decyzje i uzasadnienie (c.d. 57)
- Decyzje i uzasadnienie (c.d. 58)
- Decyzje i uzasadnienie (c.d. 59)
- Decyzje i uzasadnienie (c.d. 60)
- Decyzje i uzasadnienie (c.d. 61)
- Decyzje i uzasadnienie (c.d. 62)
- Decyzje i uzasadnienie (c.d. 63)
- Decyzje i uzasadnienie (c.d. 64)
- Decyzje i uzasadnienie (c.d. 65)
- Decyzje i uzasadnienie (c.d. 66)
- Decyzje i uzasadnienie (c.d. 67)
- Decyzje i uzasadnienie (c.d. 68)
- Decyzje i uzasadnienie (c.d. 69)
- Decyzje i uzasadnienie (c.d. 70)

### 03-decyzje-i-uzasadnienia-cz3.md

- Decyzje i uzasadnienie (c.d. 71)
- Decyzje i uzasadnienie (c.d. 72)
- Decyzje i uzasadnienie (c.d. 73)
- Decyzje i uzasadnienie (c.d. 74)
- Decyzje i uzasadnienie (c.d. 75)
- Decyzje i uzasadnienie (c.d. 76)
- Decyzje i uzasadnienie (c.d. 77)
- Decyzje i uzasadnienie (c.d. 78)
- Decyzje i uzasadnienie (c.d. 79)
- Decyzje i uzasadnienie (c.d. 80)
- Decyzje i uzasadnienie (c.d. 81)
- Decyzje i uzasadnienie (c.d. 82)
- Decyzje i uzasadnienie (c.d. 83)
- Decyzje i uzasadnienie (c.d. 84)
- Decyzje i uzasadnienie (c.d. 85)
- Decyzje i uzasadnienie (c.d. 86)
- Decyzje i uzasadnienie (c.d. 87)
- Decyzje i uzasadnienie (c.d. 88)
- Decyzje i uzasadnienie (c.d. 89)
- Decyzje i uzasadnienie (c.d. 90) — korekta wpisu 89
- Decyzje i uzasadnienie (c.d. 91)
- Decyzje i uzasadnienie (c.d. 92)
- Decyzje i uzasadnienie (c.d. 93)
- Decyzje i uzasadnienie (c.d. 94)
- Decyzje i uzasadnienie (c.d. 95)

### 04-moduly-storage-i18n-pilotaz-logowanie-13-16-09.md

- Mapa orientacyjna
- Moduł 5 — 7 nowych ekranów niezablokowanych (13.09.2026)
- Nowy materiał źródłowy — propozycja modułu "Dobór napięcia systemu Off-Grid v3.0" (13.09.2026)
- Poprawki do modułu "Dobór napięcia" — runda 2 (13.09.2026)
- Poprawki do modułu "Dobór napięcia" — runda 3: C.3 rozstrzygnięte (13.09.2026)
- Poprawki do modułu "Dobór napięcia" — runda 4: A.3 rozstrzygnięte (13.09.2026)
- Miejsce modułu "Dobór napięcia" — ROZSTRZYGNIĘTE (13.09.2026)
- Budowa modułu "Dobór napięcia" — zakończona (14.09.2026)
- Moduł 5 — druga partia niezablokowanych ekranów (13.09.2026)
- Moduł 5 — trzecia partia: ostatnie 5 niezablokowanych ekranów (13.09.2026)
- B5 (Moduł 11) i M4/Ekran 25 — echo doboru kabli, nowa fizyka podziału prądu (14.09.2026)
- Dobudowa Etapu D w module "Dobór napięcia" (14.09.2026)
- Nowa reguła standardu: Ekrany pochodne i Kreator Pro (14.09.2026)
- Opracowanie "Oświetlenie LED" — wstrzymane na jednym punkcie (14.09.2026)
- M4/Ekran2 (Dobór napięcia systemowego) — poprawki Etapu B + usunięcie Etapów D/F/G (14.09.2026)
- Pierwsza realna implementacja `StorageAdapter` — autozapis Seed formularza (15.09.2026)
- Pierwsza implementacja i18n — pilotaż na module `kalkulatory-pomocnicze` (15.09.2026)
- Szkielet logowania (rozdz. 18) — bez realnych kluczy Supabase (15.09.2026)
- Mechanizm strażniczy i18n — `scripts/check-i18n-guard.mjs` (16.09.2026)

### 05-blad-procesowy-edycja-standardu-16-09.md

- Błąd procesowy: bezpośrednia edycja `new-app-standards` z tej sesji (16.09.2026)

### 06-rollout-i18n-18-19-09.md

- Rollout i18n — druga partia (18.09.2026)
- Rollout i18n — trzecia partia i decyzja o kontynuacji do końca (18.09.2026)
- Rollout i18n — czwarta partia: luka w strażniku + pierwszy przypadek "dane katalogowe" poza planem (18.09.2026)
- Rollout i18n — piąta partia: wzorzec "słowo-parametr jako identyfikator wariantu" (18.09.2026)
- Rollout i18n — szósta partia: strażnik `validation.ts` udowodnił swoją wartość (18.09.2026)
- Rollout i18n — siódma partia: zamknięcie katalogu `baterie/` (poza odłożonymi) (18.09.2026)
- Rollout i18n — ósma partia: start katalogu `okablowanie/` (18.09.2026)
- Rollout i18n — dziewiąta partia: kolejne 5 modułów `okablowanie/` + realny bug echa (18.09.2026)
- Rollout i18n — dziesiąta partia: zamknięcie katalogu `okablowanie/` (19.09.2026)
- Rollout i18n — jedenasta partia: start katalogu `pv/` (19.09.2026)
- Rollout i18n — dwunasta partia: kolejne 5 modułów `pv/` + drugi realny bug UI w tej rundzie (19.09.2026)
- Rollout i18n — trzynasta partia: zamknięcie katalogu `pv/`, start `zapotrzebowanie/` (19.09.2026)
- Rollout i18n — czternasta partia: zamknięcie katalogu `zapotrzebowanie/` (19.09.2026)
- Rollout i18n — piętnasta partia: start katalogu `ogrzewanie/` (19.09.2026)
- Rollout i18n — szesnasta partia: start katalogu `montaz-baterii/` (19.09.2026)
- Rollout i18n — siedemnasta partia: zamyka cały katalog `montaz-baterii/` (19.09.2026)
- Rollout i18n — osiemnasta partia: zamyka `bezpieczenstwo/` + `kalkulator-mobilny/` (19.09.2026)
- Rollout i18n — dziewiętnasta (ostatnia realna) partia: `baterie/napiecie-systemowe` (19.09.2026)

### 07-zaleglosci-i-kafle-19-23-09.md

- Sześć otwartych pytań zebranych i rozstrzygniętych przez właściciela projektu (19.09.2026)
- Kontynuacja: punkty 5/6/7/8/9 z listy zaległości (19.09.2026)
- Punkt 5 — kontynuacja Modułu 2 "Zapotrzebowanie", 4 pozostałe ekrany numerowane (19.09.2026)
- Punkt 8 — rollout `usePersistedDraft` na wszystkie pozostałe ekrany kalkulatorów (20.09.2026)
- Punkt 6 — kafle 08–14, wdrożenie po akceptacji (20.09.2026)
- Migracja i18n na client-side bundled (offline-first, 17.4) — 20.09.2026
- Limit minut GitHub Actions wyczerpany + `paths-ignore` w CI — 20.09.2026
- Aktualizacja ze standardu (20.09.2026, druga tego dnia) — 9.0a, 15.7a, doprecyzowanie 9.3
- Doprecyzowanie zasady: konsolidacja do new-app-standards nigdy z tej sesji (20.09.2026, trzecia dziś)
- Moduł 5 (Okablowanie) domknięty — 29/29, ostatnie 6 ekranów (20.09.2026)
- Asystent AI: scentralizowane okno zamiast integracji per-ekran (20.09.2026)
- Anulowany job CI przy PR #132 (20.09.2026) — zbadane, przyczyna NIE jest limitem minut
- Synchronizacja ze standardem przed sesją "3 i 5" (20.09.2026)
- Ekran 3, Moduł 4 — Symulacja czasu ładowania/rozładowania (20.09.2026)
- Ekrany 31/32/33, Moduł 4 — dopełnienie "Item 3" (20.09.2026)
- Zamknięcie Item 3 (PR #135) + skan zakresu przed Item 5 "Wampiry energetyczne" (20.09.2026)
- Zamknięcie Item 5 — moduł zbiorczy "Wampiry energetyczne" (20.09.2026)
- D21 — cykl Y.6 obniżony lokalnie do ≤12h (23.09.2026)

### 08-moduly-1-i-sync-24-09.md

- Konfiguracja Y.6 adaptacyjnego + sprawdzenie 24.09.2026 — GOD BOOK v2.21→v2.37 (16 wersji, NIE zastosowane, propozycja czeka na decyzję właściciela)
- Moduł 1 (Lokalizacja), Ekrany 2–4 — jądro obliczeniowe (23.09.2026)
- Proxy PVGIS TMY (23.09.2026) — D22, dane dla Ekranu 4 Modułu 1
- TD16 naprawiony — model Muneera w Ekranie 4 Modułu 1 (24.09.2026)
- ULDK bezpośrednio z przeglądarki — D23 (24.09.2026)
- Moduł 1 — UI Ekranów 2–4 (24.09.2026) — D22
- Narzędzia AI modułów zmigrowanych do i18n — tekst PL zamiast kodu (24.09.2026)
- TD15 (2) naprawiony — zacienienie we wskaźniku Ekranu 4 Modułu 1 (24.09.2026)
- TD14 naprawiony — Ekran 3 liczy stratę całkowitej energii na danych TMY (24.09.2026)
- TD17 — przeszkody o obrysie wielokąta w Skanerze (24.09.2026)
- Synchronizacja ze standardem — Y.6, pełny nadpis NIETYKALNE/ADAPTOWALNE (24.09.2026)

## Przebieg archiwizacji 24.12.2026 (pliki 09–15, GOD BOOK W.7)

Przeniesiono 171 sekcji dosłownie 1:1 (ok. 370 KB) z `docs/memory.md` (430 923 B przed → 58 KB po). Kryterium: NAJPÓŹNIEJSZA data w całej treści sekcji starsza niż 17.12.2026 (7 dni przed przebiegiem). W pliku aktywnym zostało 10 sekcji z datami 23–24.12.2026 oraz sekcja „E2E Service Worker w CI… (18.10.2026)”, bo niesie dopiski z 24.12.2026 (razem 11). Plik 14 to jedna wyjątkowo długa sekcja (nie da się jej ciąć na granicy sekcji bez naruszenia 1:1). Zakres linii w nagłówkach plików 09–15 dotyczy stanu `docs/memory.md` sprzed tego przebiegu; sekcja E2E (linie 2900–2907 tamtego stanu) leży poza plikami. Uwaga o odsyłaczach z początku tego pliku: odsyłacze „`docs/memory.md`, wpis DD.MM.2026” z datą do 26.11.2026 włącznie wskazują dziś na archiwum.

| Plik | Okres / temat | Sekcji | Rozmiar |
|---|---|---:|---:|
| [`09-moduly-ai-normy-sync-25-26-09.md`](09-moduly-ai-normy-sync-25-26-09.md) | 25–26.09: sync Y.6, M3 pełne wyliczenie, normy i licencje, balast D29, M6 straty ciepła, rollout opisów narzędzi AI (M11, M3, M4, M2, M5, M1) | 21 | 56 KB |
| [`10-opisy-ai-m6-m8-m14-wstep-26-09-28-09.md`](10-opisy-ai-m6-m8-m14-wstep-26-09-28-09.md) | 26–28.09: rollout opisów AI (M6, M8, M7/M9/M12), normy 27.09, porządki gałęzi, rozliczenia energii M14 (D39–D41), audyt N.3 | 15 | 58 KB |
| [`11-m14-chmurki-d58-sw-d59-28-09-30-09.md`](11-m14-chmurki-d58-sw-d59-28-09-30-09.md) | 28–30.09: M14 zbudowany, chmurki „?”/„i” D51, D52–D57, D58 UI-*, SW wariant C/D59, strażnik stopów, D60 | 33 | 54 KB |
| [`12-ekrany-m6-m7-m9-m12-style-d58-30-09-02-10.md`](12-ekrany-m6-m7-m9-m12-style-d58-30-09-02-10.md) | 30.09–02.10: SW etap 2, M9 blok 6, M12, style wyglądu D67, D58 domknięcie, M6/M7 ekrany, D70/D71, telemetria kontrakt, waluta, archiwizacja | 34 | 54 KB |
| [`13-telemetria-m7-e25-e24-e16-i18n-d73-d81-02-10-09-10.md`](13-telemetria-m7-e25-e24-e16-i18n-d73-d81-02-10-09-10.md) | 02–09.10: telemetria, audyty i18n, formulaKey, M7 E25/E24/E16, D73–D79, porównywarka paneli PV D81 (A0–A2), odstęp rzędów | 38 | 46 KB |
| [`14-baza-falownikow-d81-a4-09-10.md`](14-baza-falownikow-d81-a4-09-10.md) | 09.10: baza falowników (D81, A4) — jedna duża sekcja | 1 | 49 KB |
| [`15-d82-d98-bms-passkey-wiatr-16-10-26-11.md`](15-d82-d98-bms-passkey-wiatr-16-10-26-11.md) | 16.10–26.11: D83–D98 (ikony, BMS JK, passkey, wiatr/balast), sync 18.10, ESTIMATE D93, tor słońca, projekty instalacji D106–D110 | 29 | 59 KB |

### Spis sekcji i numery D# (pliki 09–15)

### 09-moduly-ai-normy-sync-25-26-09.md

D# wspomniane w treści (pełne opisy: `rejestr-decyzji.md`): D12, D13, D25, D26, D27, D28, D29

- Synchronizacja ze standardem — Y.6, automatyczne odpalenie Routine (25.09.2026, 10:57 UTC)
- Moduł 3 — pełne wyliczenie + start sesji budowy (25.09.2026)
- Licencje norm w publicznym repozytorium (25.09.2026)
- Stelaż regulowany i norma wiatrowa — ustalenia (25.09.2026)
- Pull 25.09.2026 — dwa naprawione dryfy po PR #147–#151
- Paczka `docs/zrodla/New-info/` przetworzona (25.09.2026)
- Weryfikacja OCR paczki New-info (25.09.2026, wieczór)
- Synchronizacja ze standardem — Y.6 na polecenie właściciela (26.09.2026, ok. 04:00 UTC)
- Balast projektowy PN-EN 1990 (M3/E9, E2, E6) — D29 (26.09.2026)
- M6/E1 „Straty ciepła budynku” (dawne 5.1) — 26.09.2026
- N.1 dla pozostałych modułów + M6/E2, E7 + temperatury PVGIS + separator dziesiętny (26.09.2026)
- Strażnik i18n — domknięcie migracji wszystkich modułów (26.09.2026)
- Resynchronizacja mapy wdrożenia + zduplikowane `id` (26.09.2026)
- M6/E10 — Optymalizacja izolacji (26.09.2026)
- M6/E8 — Pojemność cieplna budynku (26.09.2026)
- Moduł 11 (Montaż baterii) — opisy narzędzi AI, 20/20 kalkulatorów (26.09.2026)
- Moduł 3 (Instalacja PV) — opisy narzędzi AI, 12 nowych + 13 już istniejących (26.09.2026)
- Moduł 4 (Magazyn energii / baterie) — opisy narzędzi AI (26.09.2026)
- Moduł 2 (Zapotrzebowanie) — opisy narzędzi AI (26.09.2026)
- Moduł 5 (Okablowanie) — opisy narzędzi AI (26.09.2026)
- Rollout opisów narzędzi AI — Moduł 1 (Lokalizacja), 26.09.2026

### 10-opisy-ai-m6-m8-m14-wstep-26-09-28-09.md

D# wspomniane w treści (pełne opisy: `rejestr-decyzji.md`): 

- Rollout opisów narzędzi AI — Moduł 6 (Ogrzewanie), 26.09.2026
- Rollout opisów narzędzi AI — Moduł 8 (Bezpieczeństwo), 26.09.2026
- Rollout opisów narzędzi AI — Moduł 7 (stress-test)/9 (ESP32)/12 (mobilny), 26.09.2026 — ZAMYKA CAŁY ROLLOUT
- `napiecie-systemowe` — dług z Modułu 4 domknięty (26.09.2026)
- Synchronizacja ze standardem — Y.6, sprawdzenie automatyczne (26.09.2026, 16:40 UTC)
- Synchronizacja ze standardem — Y.6, sprawdzenie automatyczne (27.09.2026, 04:40 UTC)
- Dwa pliki norm dodane do `docs/zrodla/` — mostki cieplne + dynamiczne charakterystyki (27.09.2026)
- Cztery kolejne pliki norm dodane, jeden duplikat pominięty (27.09.2026)
- Materiał ze szkolenia ZIAD Bielsko-Biała dodany bez analizy (27.09.2026)
- OCR EN ISO 13786 + sprawdzenie materiału ZIAD (27.09.2026, sesja OCR)
- Porządki gałęzi na GitHubie — 30 gałęzi oznaczonych jako śmieci (27.09.2026)
- Ekrany odblokowane przez normy z 27.09 (27.09.2026)
- Przegląd niedokończonych sekcji + M12/E32 (27.09.2026)
- Nowy materiał źródłowy — rozliczenia energii (gospodarstwo / przedsiębiorca) (28.09.2026)
- Synchronizacja ze standardem — Y.6, sprawdzenie (28.09.2026, 09:55 UTC)

### 11-m14-chmurki-d58-sw-d59-28-09-30-09.md

D# wspomniane w treści (pełne opisy: `rejestr-decyzji.md`): D1, D2, D3, D4, D5, D7, D9, D11, D12, D13, D14, D29, D30, D32, D33, D34, D35, D36, D37, D38, D39, D40, D41, D42, D43, D44, D47, D48, D49, D50, D51, D52, D53, D54, D56, D57, D58

- Synchronizacja ze standardem — Y.6, sprawdzenie na starcie sesji (28.09.2026, ok. 09:20 UTC)
- Sesja decyzji po kolei (28.09.2026)
- Duplikat D29 i przejęcie gałęzi poprzedniej sesji (28.09.2026)
- Integracja M14 do Biblii (28.09.2026, „Integruj teraz”)
- M14 — decyzje D39/D40 i „Ścieżka UE” (28.09.2026)
- M14 — D41 „Ścieżka UE + inflacja” (28.09.2026)
- Audyt końcowy N.3 całej Biblii (28.09.2026, polecenie „Audyt końcowy”)
- Audyt N.3 — decyzje 1–3 właściciela wykonane (28.09.2026)
- M12/E38 — uziemienie małej instalacji i dryf rejestru twardych stopów M5 (28.09.2026)
- M14 — start kodu: plik danych `rozliczenia-pl-2026` i część Sieć (28.09.2026)
- M14 — rozdział zbudowany w całości (28.09.2026, „Rób dalej… commit push pr i merge”)
- M14 — DANE-1 uzupełnione: Enea netto, Stoen C22, abonament C Tauronu (29.09.2026, „Zrób to”)
- Chmurki „?” i migawka „i” — infrastruktura + M12 (29.09.2026, D51)
- Opisy narzędzi AI — strażnik (29.09.2026)
- M12/E38 — D52 i sprawdzenie kolizji po zmianach na `main` (29.09.2026)
- M12/E38 — D57 słupek, namiot, jacht (29.09.2026)
- M12/E38 — D56 pętla zwarcia (29.09.2026)
- Rsi per kierunek — liczby odtworzone (29.09.2026)
- D53 — odpowiedzi właściciela na odłożone pytania (29.09.2026)
- Sprawdzenie stanu po D53 (29.09.2026, „sprawdź jak daleko poszedł projekt”)
- Prognozy M10 — Δt, decyzja A; narzędzia AI domknięte (29.09.2026)
- D54 — CRL od budynku, gaz 🟡 z propozycją, kafle M14, Rsi (29.09.2026)
- Whitepaper IEC 62109-1 przeczytany + przegląd kompletności źródeł (27.09.2026)
- Przegląd niescalonych gałęzi zdalnych (29.09.2026)
- Synchronizacja ze standardem — Y.6 (29.09.2026, 19:00 UTC, na polecenie właściciela „przeprowadź aktualizacje”)
- Y.11 — pierwszy audyt zgodności kodu (29.09.2026, na żądanie właściciela)
- D58 — teksty ekranów przez klucze UI-*, strażnik i18n na warstwie UI (29.09.2026, „wybieram A + B”)
- Porównanie `public/sw.js` ze wzorcem PWA standardu (29.09.2026, na żądanie właściciela)
- SW — decyzja „wariant C” + poprawka `matcher` (29.09.2026)
- D58 — uzupełnienie + pułapka „dwie sesje w jednym katalogu” (29.09.2026, wieczór)
- Strażnik rejestru twardych stopów — `pnpm check:stopy-guard` (29.09.2026, wieczór)
- 8.4b — „i” z założeniami i panel od dołu na telefonie (29.09.2026, wieczór)
- 8.4b pkt (3) — liczby silnika w tekstach pomocy przez `parametry` (30.09.2026)

### 12-ekrany-m6-m7-m9-m12-style-d58-30-09-02-10.md

D# wspomniane w treści (pełne opisy: `rejestr-decyzji.md`): D21, D22, D24, D35, D39, D53, D54, D58, D59, D60, D61, D62, D66, D67, D70, D71, D86

- Stałe silnika w `FORMULA` — wzór składany, nie przepisywany (30.09.2026)
- SW wariant C — etap 1 (29.09.2026, D59)
- Drobne zadania + SW etap 2 + 5.10/5.11 (30.09.2026, D60)
- Migracja etykiet starych ekranów na `UI-*` — narzędzie i pułapki (30.09.2026)
- Duże kafle M14 + presety pulpitu (30.09.2026)
- M9 blok 6 (30.09.2026) — E1, E3, Katalogi 2–4; M9 kompletny
- M12 — ostatnia partia ekranów (01.10.2026, gałąź `claude/ekrany-m12-8ac1e6`)
- Style wyglądu — mechanizm i pierwsza partia (01.10.2026, D67 kroki 1–4, gałąź `work/styles`)
- Style wyglądu — partia 2: pozostałe 22 style (01.10.2026, D67 krok 5, gałąź `work/styles2`)
- D58 — migracja kolejnych modułów + pułapka „useTranslate w Server Component” (01.10.2026, gałąź `work/i18n`)
- D58 — domknięcie migracji ekranów + pułapki narzędzia (02.10.2026, gałąź `work/i18n2`)
- M6 — ekrany bez właściciela (01.10.2026, gałąź `work/m6`)
- M7/M6 — ekrany zimowe (01–02.10.2026, gałąź `work/screens`)
- D70 — granica z apką „Elektryk Pro” i cel przychodu (02.10.2026, wątek analizy rozdzielnic)
- M6 Część 2 — silnik 2D „wpływ czynnika X” + ekrany 2C (02.10.2026, gałąź `work/screens`)
- M6 Część 2B — dokładki do ekranów Części 1 + 2C 5.64/5.68 (02.10.2026, gałąź `work/m6-2b-dokladki`)
- Domknięcia listy + M9/E4 link do Katalogu 3 (02.10.2026, gałąź `work/m9-e4-link-katalog3`)
- M10 + M8 ekrany bez właściciela (02.10.2026, gałąź `work/ekrany-bez-wlasciciela-m10-m8`, niewypchnięta)
- D71 — potwierdzenia ✅🤖 i nowe stopy cieplne + taryfa nocna (02.10.2026, gałąź lokalna, niewypchnięta)
- Realny dobór paliwa (M7/E2 1.1.0) i nagrzewnica powietrza (M6) — 02.10.2026, gałąź `worktree-agent-aeec741df94f9f9f7`, niewypchnięta
- Telemetria — kontrakt i transporty (02.10.2026)
- i18n poza zasięgiem strażników (02.10.2026)
- 2026-10-02 — waluta wyświetlania i metadane per rynek
- 2026-10-02 — parametryzacja `{waluta}` w słownikach (decyzja właściciela: rynek PL = PLN, inny = wybrana waluta)
- 2026-10-02 — przeliczanie wartości pól przy zmianie waluty (decyzja właściciela: przeliczać)
- Audyt i18n poza strażnikami — `pv/czystosc-i-snieg` (02.10.2026)
- M7/E12 + M7/E7/E14 v2.0.0 (02.10.2026)
- Audyt i18n — konwencja `*Key` w params (02.10.2026)
- Archiwizacja memory.md — pierwszy przebieg (02.10.2026, gałąź `claude/amazing-tesla-ovgwya`)
- Zasada stała od właściciela: ważne rzeczy do standardu bez pytania (02.10.2026)
- 2026-10-02 — Audyt i18n, kategoria C: katalogi `label:` nie wymagają migracji
- 2026-10-02 — Pismo reklamacyjne w `test-licznika` przestało być wyjątkiem
- 2026-10-02 — PVGIS `seriescalc` zbudowany (M7/E2 „deficyty-miesieczne”)
- 2026-10-02 — Telemetria partia 2(a): ekran „Źródła danych telemetrii”

### 13-telemetria-m7-e25-e24-e16-i18n-d73-d81-02-10-09-10.md

D# wspomniane w treści (pełne opisy: `rejestr-decyzji.md`): D2, D3, D40, D41, D73, D74, D75, D76, D77, D78, D79, D81

- 2026-10-03 — Telemetria partia 2(b): „Pomiary na żywo i alarmy”
- 2026-10-03 — Telemetria: zapisane profile mapowania CSV
- 2026-10-03 — Telemetria: historia zdarzeń i odtwarzanie (7.43, 7.34)
- 2026-10-03 — Telemetria: powiadomienia przeglądarki (7.7)
- 2026-10-03 — Telemetria: podsumowanie i eksport CSV (7.50, 7.30)
- 2026-10-03 — Przekazanie sesji (telemetria i jakość)
- Przegląd gałęzi 02.10.2026 — powtórzony błąd procesu (zapis w Skrócie aktywnym)
- 2026-10-03 — Kroki 2 i 4 przekazania, przywrócenie zasady o gałęziach
- 2026-10-03 — Archiwizacja `docs/lista-do-zrobienia.md` (pierwszy przebieg)
- 2026-10-03 — Archiwizacja `docs/wklad-do-standardu.md` (GOD BOOK Y.8)
- 2026-10-03 — Audyt i18n: zamknięte luki (4), (5), (6), (9), (10)
- 2026-10-03 — Zasada współpracy: pytania do właściciela tylko w pełnej formie (polecenie właściciela, obowiązuje stale)
- 2026-10-03 — Audyt i18n luka (2): `formulaKey` / `formulaParams` (decyzja właściciela 1 A, 2 B)
- 2026-10-03 — Decyzje właściciela po `formulaKey` (1A + akceptacje)
- 2026-10-03 — M7: E25 Deep Winter Budget, E24 Falownik THD, E16 Turbina wiatrowa (zbudowane)
- 2026-10-04 — Decyzje właściciela: E25 próg 🔴 i E16 oblodzenie łopat
- 2026-10-04 — Decyzje właściciela do punktów 2–6 (M7 E25/E24/E16)
- 2026-10-04 — Kontrola gałęzi zdalnych i scalenie PR #274
- 2026-10-04 — Taryfa nocna (5.59) po decyzjach właściciela (D73)
- 2026-10-04 — M7/E2 1.2.0 i nagrzewnica po decyzjach właściciela (D74)
- 2026-10-04 — M7/E12 1.1.0 po decyzji właściciela (D75)
- 2026-10-05 — M7/E9 albedo w śniegu jako osobny ekran (D77)
- 2026-10-05 — D78, D79: decyzje sprzedażowe i mapa FREE/PRO jako dane
- 2026-10-05 — M7/E2 1.3.0: magazyn energii w historii (lista, pkt (a))
- 2026-10-05 — M7/E2 1.4.0: podział doby dzień/noc + korekta tekstów założeń; waluta (a2)/(b)
- 2026-10-05 — M7/E2 1.5.0 + ekran „Ładowanie magazynu z agregatu” (decyzje właściciela 1A, 2 A+B, 3, 4)
- 2026-10-05 — Polecenie wg przekazania z 03.10: punkty 1, 3, 4 już zrobione; przeliczenie mapy (pkt 2)
- 2026-10-05 — KOREKTA: punkt 1 przekazania nie był domknięty — regresja `labelKey` przekazywanego pozycyjnie
- 2026-10-05 — Nazwy zastępcze i dane checklisty w EN/RU: `nazwaElementu` + zagnieżdżony `*Key`
- 2026-10-05 — `check-i18n-keys.mjs`: druga warstwa strażnika i18n na kompilatorze TS (+ pułapka „w toku” bez kodu)
- 2026-10-06 — Przegląd niescalonych gałęzi przed scaleniem PR #285
- 2026-10-06 — M8/E11 Audyt pożarowy: dane demo usunięte, ręczna checklista (decyzja właściciela)
- 2026-10-08 — Porównywarka paneli PV: specyfikacja zatwierdzona, kod nie istnieje (D81)
- 2026-10-08 — Porównywarka paneli PV: Etap A0 (audyt echo) wykonany, bez kodu (D81)
- 2026-10-08 — Porównywarka paneli PV: Etap A1 wdrożony (D81)
- 2026-10-08 — Porównywarka paneli PV: Etap A2, część 1 (liczba paneli z miejsca, energia użyteczna, scenariusz „tańszy = więcej”) (D81)
- 2026-10-08 — Porównywarka paneli PV: Etap A2, część 2 (miejsca, panel podstawowy, zestawy, ranking, narzędzie AI) (D81)
- 2026-10-09 — Odstęp rzędów paneli pochylonych (nowy kalkulator) i zmiana rankingu katalogu (D81)

### 14-baza-falownikow-d81-a4-09-10.md

D# wspomniane w treści (pełne opisy: `rejestr-decyzji.md`): D33, D61, D81, D82, D83, D84, D85, D88

- 2026-10-09 — Baza falowników: decyzja właściciela (D81, A4)

### 15-d82-d98-bms-passkey-wiatr-16-10-26-11.md

D# wspomniane w treści (pełne opisy: `rejestr-decyzji.md`): D61, D83, D88, D89, D90, D91, D92, D93, D94, D95, D96, D97, D98, D100, D101, D102, D103, D104, D105, D106, D107, D108, D109, D110

- 16.10.2026 — PR #315 scalony, ikony liniowe (3.28.2)
- 16.10.2026 — pomiar precache po D83–D88 (D61)
- 16.10.2026 — praca bez telemetrii (wersja 3.29.0)
- 17.10.2026 — ocena ustawień BMS (JK) i plan ekranu zestawów autorów (wersja 3.30.2, tylko dokumentacja)
- 18.10.2026 — klucze dostępu (passkey) w logowaniu (wersja 3.31.0, D89)
- 2026-10-18 — wiatr dla paneli równoległych, minimum 80 px (wersja 3.32.0, D90)
- 2026-10-18 — reszta listy po D90 (wersja 3.33.0, D91)
- Synchronizacja ze standardem — Y.6/Y.9 (18.10.2026, na polecenie właściciela „Aktualizacja”)
- Po synchronizacji 18.10.2026 — decyzje właściciela i audyt Y.11 (przebieg 3)
- Migracja liczb i dat na język UI — wersja 3.33.1 (18.10.2026)
- Generator słownika wzorów (18.10.2026, wersja 3.33.1)
- Korekta zakresu synchronizacji 18.10.2026 — kopiujemy tylko to, co projekt potrzebuje (decyzja właściciela)
- Status `ESTIMATE` dodany do kontraktu — wersja 3.35.0 (D93, 18.10.2026)
- Hak formatowania, audyt JSX i `ESTIMATE` bez zastosowania — wersja 3.35.1 (18.10.2026)
- Wiatr dla paneli powyżej 30° — osobny kalkulator, pierwszy `ESTIMATE` (wersja 3.36.0, D94, 19.10.2026)
- Kąty powyżej 30° w kalkulatorach zmiany kąta — siła wiatru i balast jako szacunek (wersja 3.37.0, D95, 19.10.2026)
- Balast przeciw przesuwowi i przewracaniu dla wszystkich kątów (wersja 3.38.0, D96, 19.10.2026)
- Współczynnik siły dla 31–89° liczony dla każdego stopnia (wersja 3.39.0, D97, 19.10.2026)
- Przesuw wg Eurokodu 7 (wersja 3.40.0, D98, 19.10.2026)
- Tor słońca z kamerą, zdjęcie z drona — ocena wykonalności (wersja 3.50.1, 04.11.2026)
- Ekran „Tor słońca” — Etap 1 zrobiony (wersja 3.51.0, 04.11.2026)
- Ekran „Horyzont ze zdjęcia” — Etap 2 zrobiony (wersja 3.53.0, 04.11.2026)
- Audyt powiązań między ekranami (3.53.5, 09.11.2026)
- Projekty instalacji i liczby projektu (3.54.0, 23–24.11.2026, D106)
- Waluty: waluta robocza i waluta każdej kwoty (3.55.0, 24.11.2026, D107)
- Bilans zapotrzebowania (3.56.0, 25.11.2026, D-3)
- Kraj projektu i kwoty urzędowe (3.57.0, 25.11.2026, D108)
- Kolejne liczby projektu, suwaki, dni autonomii (3.58.0, 26.11.2026, D109)
- Domknięcie podpięć, listy o stałych opcjach (3.59.0, 26.11.2026, D110)
