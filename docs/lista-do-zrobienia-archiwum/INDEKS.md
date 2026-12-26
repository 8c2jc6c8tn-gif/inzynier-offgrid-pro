# Indeks archiwum docs/lista-do-zrobienia.md

**Wersja:** 1.1 | **Utworzono:** 03.10.2026, drugi przebieg 26.12.2026 | **Status:** append-only
**Powiązane:** `docs/lista-do-zrobienia.md` (plik aktywny), `docs/memory-archiwum/INDEKS.md`, sekcja „Archiwizacja” w `docs/memory.md`.

TL;DR: pliki 01–05 zawierają dosłowną kopię (1:1) wpisów ✅, w których najpóźniejsza data wzmianki to 26.09.2026 lub wcześniej; pliki 06–08 (drugi przebieg) — wpisów ✅ z datą do 19.12.2026 (kryterium niżej). W liście aktywnej zostają wszystkie wpisy otwarte (🔲 ⚠️ 🔄 ⏳ ✏️ 🟢 🟡 ℹ️) niezależnie od wieku oraz ✅ z datą po 26.09. Szukanie: `grep -rn "fraza" docs/lista-do-zrobienia-archiwum/`.

**Drugi przebieg (26.12.2026, wersja 4.0.1):** pliki 06–08. Kryterium: wpis ✅, którego NAJPÓŹNIEJSZA data w całej treści jest do 19.12.2026 włącznie, i który nie niesie własnej otwartej reszty („Zostaje (🔲 …)”, „nadal otwarte”, „✅/🔲”, brakujący plik, który wpis obiecuje). Przed przeniesieniem sprawdzono w kodzie i rejestrze: każdy numer wersji wspomniany we wpisie istnieje w historii wersji, ścieżki w odwrotnych apostrofach istnieją (poza ośmioma wpisami, w których plik został później przeniesiony lub usunięty — np. `public/sw.js` po przejściu na Service Worker z trasy, `docs/historia-wersji.md` po D115, listy zapadkowe usunięte w 3.64.5; opisane w `docs/memory.md`), a żaden wiersz `rejestr-pokrycia.md` ze statusem `todo`/`blocked`/`nie zbudowane` nie jest przez przeniesiony wpis uznany za zrobiony. 20 starszych wpisów ✅ z własną otwartą resztą zostało w liście aktywnej, w tym wpis „Przesuw stelaża wg Eurokodu 7” (3.40.0), bo obiecana w nim notatka `docs/zrodla/norma-PN-EN-1997-1-eurokod-7/` nie jest w `main` (leży tylko na gałęzi `claude/ec7-zrodlo`).

Uwaga o odsyłaczach: dokumenty wskazujące „wpis w `docs/lista-do-zrobienia.md`” z datą do 26.09.2026 mogą wskazywać dziś na te pliki (odsyłaczy nie przepisywano).

| Plik | Zakres | Wpisów | Rozmiar |
|---|---|---:|---:|
| [`01-zadania-cz1.md`](01-zadania-cz1.md) | Sekcja „Zadania”; daty wpisów 03.09–07.09.2026 | 28 | 10 KB |
| [`02-zadania-cz2.md`](02-zadania-cz2.md) | Sekcja „Zadania”; daty wpisów 04.09–04.09.2026 | 29 | 9 KB |
| [`03-zadania-cz3.md`](03-zadania-cz3.md) | Sekcja „Zadania”; daty wpisów 04.09–16.09.2026 | 29 | 17 KB |
| [`04-zadania-cz4.md`](04-zadania-cz4.md) | Sekcja „Zadania”; daty wpisów 16.09–20.09.2026 | 29 | 55 KB |
| [`05-pelny-audyt-20-09.md`](05-pelny-audyt-20-09.md) | Sekcja „Pełny audyt (20.09.2026…)”; daty wpisów 20.09–26.09.2026 | 29 | 19 KB |
| [`06-zadania-cz5.md`](06-zadania-cz5.md) | Sekcja „Zadania”; daty wpisów 02.10–26.11.2026; przebieg 26.12.2026 | 37 | 25 KB |
| [`07-pelny-audyt-cz2.md`](07-pelny-audyt-cz2.md) | Sekcja „Pełny audyt (20.09.2026…)”; daty wpisów 26.09–05.10.2026; przebieg 26.12.2026 | 73 | 72 KB |
| [`08-pelny-audyt-cz3.md`](08-pelny-audyt-cz3.md) | Sekcja „Pełny audyt (20.09.2026…)”; daty wpisów 30.09–10.10.2026; przebieg 26.12.2026 | 45 | 55 KB |

## Spis wpisów (początek linii dosłownie jak w oryginale, skrócony do ~110 znaków)

### 01-zadania-cz1.md

- ✅ (2026-09-03) Synchronizacja pakietu `new-app-standards`: rozdziały 00–16 odświeżone, dodano `docs/god-book/`
- ✅ (2026-09-04) **Rozstrzygnięte: migracja do kanonicznego formatu GOD BOOK wykonana.** Właściciel projektu zde
- ✅ (2026-09-04) **Część powyższej decyzji rozstrzygnięta: `docs/domena/` → `docs/zrodla/` (zmiana nazwy).** Wła
- ✅ (2026-09-04) Sprawdzono `AKTUALIZACJE.md` w `new-app-standards` (GOD BOOK Y.6) — znaleziono i zsynchronizowa
- ✅ (2026-09-03) Audyt zgodności apki ze standardem (17 rozdziałów) wykonany, 3 znalezione niezgodności naprawio
- ✅ (2026-09-07) **Rozstrzygnięte: podniesiono do `critical`.** Decyzja właściciela projektu, po audycie GOD BOO
- ✅ (2026-09-03) Ekran A1, Moduł 11 (Montaż baterii) — "Weryfikacja kompletności i kontrola wstępna ogniw" zaimp
- ✅ (2026-09-03) Ekran A3, Moduł 11 — "Połączenia elektryczne i kolejność łączenia" zaimplementowany (ten sam wz
- ✅ (2026-09-03) Ekran A4, Moduł 11 — "Podłączenie BMS" (+ procedura pre-charge, realny wzór `T = 5×R_pre×C`) za
- ✅ (2026-09-03) Ekran A6, Moduł 11 — "Demontaż pakietu" zaimplementowany (checklist z wymuszoną kolejnością + k
- ✅ (2026-09-03) Ekran A9, Moduł 11 — "Ratowanie głęboko rozładowanego ogniwa" zaimplementowany (Wzorzec D, 3 st
- ✅ (2026-09-03) Ekran A8, Moduł 11 — "Ocena zużycia ogniwa po demontażu" zaimplementowany (ocena wizualna puchn
- ✅ (2026-09-03) Ekran A10, Moduł 11 — "Przechowywanie / recykling / narzędzia diagnostyczne" (Wzorzec C) zaimpl
- ✅ (2026-09-03) Ścieżka B (kwasowo-ołowiowa), Moduł 11 — 11/12 ekranów zaimplementowane w jednym przejściu: B1 
- ✅ (2026-09-03) Ekran 4, Moduł 2 — "Liczba domowników" (Wzorzec D-lite) zaimplementowany. Liczy dobowe C.W.U. (
- ✅ (2026-09-03) **Rysunki/schematy dodane do ekranów montażu baterii, na wyraźną prośbę autora** ("w elektryce 
- ✅ (2026-09-04) Ekran 1, Moduł 4 (Baterie) — "Dobór pojemności baterii" (Wzorzec D) zaimplementowany, pierwszy 
- ✅ (2026-09-04) Ekran 7, Moduł 4 (Baterie) — "Obwód Pre-Charge" zaimplementowany, **i wzorzec "echo" zastosowan
- ✅ (2026-09-04) Ekran 12, Moduł 4 (Baterie) — "Ograniczenie prądu ładowania w mrozie (Cold C-Rate)" zaimplement
- ✅ (2026-09-04) Ekran 15, Moduł 4 (Baterie) — "Cold Cranking Amps" zaimplementowany. Wzór `V_sag = V_oc − I×R_w
- ✅ (2026-09-04) Ekran 6, Moduł 4 (Baterie) — "Starzenie i degradacja ogniw" zaimplementowany. Model liniowy 1:1
- ✅ (2026-09-04) Ekran 22, Moduł 4 (Baterie) — "Pobór własny BMS i tryb uśpienia" zaimplementowany. Wzór `E_rocz
- ✅ (2026-09-04) Ekran 28, Moduł 4 (Baterie) — "Kalibracja i dokładność SoC" zaimplementowany. Jeden próg czasow
- ✅ (2026-09-04) Ekran 16, Moduł 4 (Baterie) — "Tryb Long Term Storage (odstawienie na zimę)" zaimplementowany. 
- ✅ (2026-09-04) Ekran 18, Moduł 4 (Baterie) — "Łączenie równoległe różnych baterii (Mixing)" zaimplementowany. 
- ✅ (2026-09-04) Ekran 34, Moduł 4 (Baterie) — "Matryca alarmów BMS i reakcje systemu" zaimplementowany. Wzorzec
- ✅ (2026-09-04) Ekran 5, Moduł 4 (Baterie) — "Grzałki BMS i ochrona przed mrozem" zaimplementowany. Tylko druga
- ✅ (2026-09-04) Ekran 27, Moduł 4 (Baterie) — "Chłodzenie baterii latem" zaimplementowany. Sprawdzenie temperat

### 02-zadania-cz2.md

- ✅ (2026-09-04) Ekran 23, Moduł 4 (Baterie) — "Analiza opłacalności magazynu (True Cost of Storage)" zaimplemen
- ✅ (2026-09-04) Ekran 26, Moduł 4 (Baterie) — "Topologia BMS (Common Port vs Separate Port)" zaimplementowany. 
- ✅ (2026-09-04) Ekran 20, Moduł 4 (Baterie) — "Komunikacja BMS — CAN/RS485/Modbus" zaimplementowany. Sprawdzeni
- ✅ (2026-09-04) Ekran 10, Moduł 4 (Baterie) — "Ochrona przed wilgocią i kondensacją" zaimplementowany. Punkt ro
- ✅ (2026-09-04) Ekran 8, Moduł 4 (Baterie) — "Symulacja Słabego Ogniwa (Cell Drift & Balancing)" zaimplementowa
- ✅ (2026-09-04) Ekran 9, Moduł 4 (Baterie) — "Detekcja zwarcia i e-Fuse" zaimplementowany. **Drugie zastosowani
- ✅ (2026-09-04) Ekran 13, Moduł 4 (Baterie) — "Algorytm końca ładowania (Tail Current / Absorption)" zaimplemen
- ✅ (2026-09-04) Ekran 29, Moduł 4 (Baterie) — "Detekcja doziemienia (Ground Fault & IMD)" zaimplementowany. Spr
- ✅ (2026-09-04) Ekran 21, Moduł 4 (Baterie) — "Pozycjonowanie ogniw (kompresja/spuchnięcie)" zaimplementowany. 
- ✅ (2026-09-04) Ekran 14, Moduł 4 (Baterie) — "SoH — diagnostyka per ogniwo" zaimplementowany **częściowo**. Ty
- ✅ (2026-09-04) Ekran 17, Moduł 4 (Baterie) — "Analiza Second-Life (baterie z EV)" zaimplementowany. SoH z wiek
- ✅ (2026-09-04) **Moduł 4 zamknięty na 26/34** (reszta blocked/cross-module/wymaga integracji jeszcze nie zbudo
- ✅ (2026-09-04) **Ekran 17, Moduł 2 — "Agregat prądotwórczy — definicja i logika pracy" — domyka lukę 1.19** zn
- ✅ (2026-09-04) Ekran 9, Moduł 2 (Zapotrzebowanie) — "Pobór własny falownika" zaimplementowany. Wzór `E_doba = 
- ✅ (2026-09-04) Ekran 11, Moduł 2 (Zapotrzebowanie) — "Przetwornice DC/DC" zaimplementowany. Wzór `P_realne = P
- ✅ (2026-09-04) Ekran 8, Moduł 2 (Zapotrzebowanie) — "Zaawansowane parametry obciążenia" zaimplementowany **czę
- ✅ (2026-09-04) Ekran 13, Moduł 2 (Zapotrzebowanie) — "Bufor na rozbudowę" zaimplementowany. Wzór `E_z buforem 
- ✅ (2026-09-04) Ekran 7, Moduł 2 (Zapotrzebowanie) — "Dni autonomii" zaimplementowany. Suwak 1/2/3/5/7 dni 1:1 
- ✅ (2026-09-04) Ekran 2, Moduł 2 (Zapotrzebowanie) — "Inteligentny bojler C.W.U." zaimplementowany. Energia z p
- ✅ (2026-09-04) Ekran 6, Moduł 2 (Zapotrzebowanie) — "Sezonowość i tryb wakacyjny" zaimplementowany. Trzy typy 
- ✅ (2026-09-04) Ekran 5, Moduł 2 (Zapotrzebowanie) — "Profil dobowy + astronomiczny dzień/noc" zaimplementowany
- ✅ (2026-09-04) Ekran 12, Moduł 2 (Zapotrzebowanie) — "Macierz priorytetów odłączania (Smart Load Shedding)" za
- ✅ (2026-09-04) Ekran 2, Moduł 4 (Baterie) — "Sugestia napięcia systemowego (12/24/48V)" zaimplementowany, dawn
- ✅ (2026-09-04) Ekran 4, Moduł 4 (Baterie) — "Moduł EV — ładowanie samochodu elektrycznego" zaimplementowany. S
- ✅ (2026-09-04) Ekran 19, Moduł 4 (Baterie) — "Vehicle-to-Home (V2H)" zaimplementowany. **Czwarte zastosowanie 
- ✅ (2026-09-04) Ekran 18, Moduł 3 (Instalacja PV) — "Wpływ temperatury na wydajność" zaimplementowany. Wzór `P_
- ✅ (2026-09-04) Ekran 8, Moduł 3 (Instalacja PV) — "Straty na okablowaniu DC (efekt Joule'a)" zaimplementowany.
- ✅ (2026-09-04) Ekran 5, Moduł 3 (Instalacja PV) — "Zimowy stress-test napięciowy MPPT (Voc max)" zaimplementow
- ✅ (2026-09-04) Naprawa dryfu: deklaracja "Ekspertyza domenowa" (GOD BOOK §0.2) dopisana do `docs/memory.md`, `

### 03-zadania-cz3.md

- ✅ (2026-09-04) Ekran 17, Moduł 3 (Instalacja PV) — "Niedopasowanie mocy paneli (mismatch)" zaimplementowany. P
- ✅ (2026-09-04) **Napisano pełną Biblię projektu (12 nowych plików, format GOD BOOK).** `AKTUALIZACJE.md` w `ne
- ✅ (2026-09-04) Ekran 6, Moduł 3 (Instalacja PV) — "Aerodynamika — napór wiatru" zaimplementowany. Wzór `F=0,5×
- ✅ (2026-09-04) Ekran 22, Moduł 3 (Instalacja PV) — "Ochrona stringów (bezpieczniki, diody blokujące)" zaimplem
- ✅ (2026-09-04) Ekran 13, Moduł 3 (Instalacja PV) — "Symulacja zacienienia i wpływ na diody bocznikujące" zaimp
- ✅ (2026-09-04) Ekran 14, Moduł 3 (Instalacja PV) — "Dopasowanie tablicy PV do falownika" zaimplementowany (czę
- ✅ (2026-09-04) Ekran 26, Moduł 3 (Instalacja PV) — "Straty na złączkach MC4 w praktyce" zaimplementowany. Praw
- ✅ (2026-09-04) Ekran 16, Moduł 3 (Instalacja PV) — "Panele bifacjalne" zaimplementowany (częściowo, świadomie)
- ✅ (2026-09-04) Ekran 15, Moduł 6 (Ogrzewanie) — "Pompy cyrkulacyjne — dobór" zaimplementowany. Pierwszy nowy e
- ✅ (2026-09-04) Ekran 14, Moduł 6 (Ogrzewanie) — "Bufor ciepła — dobór pojemności" zaimplementowany. Współczynn
- ✅ (2026-09-04) Ekran dodatkowy, Moduł 6 (Ogrzewanie, dawne 5.63) — "Ryzyko wyłączenia pompy przy niskim napięc
- ✅ (2026-09-04) Ekran dodatkowy, Moduł 6 (Ogrzewanie, dawne 5.33) — "Kocioł elektryczny — porównanie kosztu z p
- ✅ (2026-09-04) Ekran 12, Moduł 6 (Ogrzewanie) — "Infiltracja powietrza (test szczelności)" zaimplementowany (c
- ✅ (2026-09-04) Ekran 3, Moduł 6 (Ogrzewanie) — "System wentylacji z odzyskiem ciepła" zaimplementowany (części
- ✅ (2026-09-04) Ekran 6, Moduł 8 (Bezpieczeństwo) — "UPS krytyczny — dobór sprzętowy" zaimplementowany (częścio
- ✅ (2026-09-04) Ekran 2, Moduł 8 (Bezpieczeństwo) — "Bezpieczeństwo pożarowe przy dogrzewaniu paliwem stałym" z
- ✅ (2026-09-04) Sprawdzono `AKTUALIZACJE.md` w `new-app-standards` (GOD BOOK Y.6) — znaleziono i zsynchronizowa
- ✅ (2026-09-06) **KOREKTA — norma PN-HD 60364-5-52 dostarczona i Załącznik B w pełni zweryfikowany
- ✅ (2026-09-06) **Ekran 1, Moduł 5 — "Dobór przekroju kabla" (mega-Doradca) zaimplementowany.**
- ✅ (2026-09-16, wpis retroaktywny) **Domknięta dziura w tym pliku za okres 2026-09-05 →
- ✅ (2026-09-15) **Rozstrzygnięte częściowo: `StorageAdapter` (wpis ⏳ z 2026-09-03) ma teraz realną
- ✅ (2026-09-15, zamknięte 2026-09-19) **Rollout rozdz. 17 (i18n) na resztę modułów.** Kontrakt
- ✅ (2026-09-16) **Luka "brak CI" (11.2/11.5) zamknięta.** `.github/workflows/ci.yml` — dwa
- ✅ (2026-09-16) **Luka "brak mechanizmu strażniczego i18n" (17.9) zamknięta.**
- ✅ (2026-09-16) **Aktualizacja ze standardu wykonana** (8 nowych wpisów `AKTUALIZACJE.md`,
- ✅ (2026-09-16, druga synchronizacja tego dnia) GOD BOOK v2.18→v2.19 — 1 nowy wpis
- ✅ (2026-09-16) **Rozstrzygnięte: wariant B — zgodnie z dosłownym 11.5.** `scripts/audit-gate.mjs`
- ✅ (2026-09-16) **Przełącznik języka w Ustawieniach + EN/RU dodane.** `lib/i18n/language.ts`
- ✅ (2026-09-16, trzecia synchronizacja tego dnia) **Aktualizacja ze standardem — 7 nowych wpisów

### 04-zadania-cz4.md

- ✅ (2026-09-16) **Rozdział 9 (AI w produkcie) — pierwsza realna integracja (Priorytet 1, punkt 1
- ✅ (2026-09-16) **5.3 (PWA offline-first) — manifest + service worker (Priorytet 2 z audytu
- ✅ (2026-09-16, czwarta synchronizacja tego dnia) **Aktualizacja ze standardem — 7 nowych wpisów
- ✅ (2026-09-16, piąta synchronizacja tego dnia) **Naprawiony krytyczny błąd CSP/RSC streaming
- ✅ (2026-09-16) **Start rolloutu i18n (moduł po module, 17.9) — pierwsza partia: 3 moduły ponad
- ✅ (2026-09-18) **Rollout i18n — druga partia: kolejne 3 moduły.** Zmigrowane do `i18nKey`/
- ✅ (2026-09-18) **Rollout i18n — trzecia partia: 5 modułów `baterie/`, decyzja o kontynuacji do
- ✅ (2026-09-18) **Rollout i18n — czwarta partia: 5 modułów `baterie/` + rozszerzenie strażnika
- ✅ (2026-09-18) **Rollout i18n — piąta partia: 5 modułów `baterie/`, wzorzec sezonowy.**
- ✅ (2026-09-18) **Rollout i18n — szósta partia: 5 modułów `baterie/`, dwie kolejne przeoczone
- ✅ (2026-09-18) **Rollout i18n — siódma partia: 5 modułów `baterie/`, zamyka "normalne" moduły
- ✅ (2026-09-18) **Rollout i18n — ósma partia: pierwsze 5 modułów `okablowanie/`.** Zmigrowane:
- ✅ (2026-09-18) **Rollout i18n — dziewiąta partia: kolejne 5 modułów `okablowanie/`.**
- ✅ (2026-09-19) **Rollout i18n — dziesiąta partia: ostatnie 5 modułów `okablowanie/`,
- ✅ (2026-09-19) **Rollout i18n — jedenasta partia: pierwsze 5 modułów `pv/`.** Zmigrowane:
- ✅ (2026-09-19) **Rollout i18n — dwunasta partia: kolejne 5 modułów `pv/`.** Zmigrowane:
- ✅ (2026-09-19) **Rollout i18n — trzynasta partia: zamyka katalog `pv/` + pierwsze 4 moduły
- ✅ (2026-09-19) **Rollout i18n — czternasta partia: zamyka katalog `zapotrzebowanie/`.**
- ✅ (2026-09-19) **Rollout i18n — piętnasta partia: zamyka cały katalog `ogrzewanie/` (6
- ✅ (2026-09-19) **Rollout i18n — szesnasta partia: start katalogu `montaz-baterii/`.**
- ✅ (2026-09-19) **Rollout i18n — siedemnasta partia: zamyka cały katalog `montaz-baterii/`
- ✅ (2026-09-19) **Rollout i18n — osiemnasta partia: zamyka `bezpieczenstwo/` +
- ✅ (2026-09-19) **Sześć otwartych pytań (zebranych z tego pliku i `docs/memory.md`)
- ✅ (2026-09-19) **Punkt 7a z prośby "5,6,7,8,9 proszę zrób"** — cztery luki z
- ✅ (2026-09-19) **Punkt 7b z tej samej prośby — Wind Chill (Moduł 7).** Wzór NWS/Environment
- ✅ (2026-09-19) **Punkt 5 z tej samej prośby — kontynuacja Modułu 2, Ekrany 3/10/14/15.**
- ✅ (2026-09-20) **Punkt 8 z tej samej prośby — rollout `usePersistedDraft` na wszystkie
- ✅ (2026-09-20) **Punkt 6, ostatni z prośby "5,6,7,8,9 proszę zrób" — kafle 08–14 wdrożone
- ✅ (2026-09-20) **Migracja i18n na client-side bundled (offline-first, `docs/standards/17-i18n.md`

### 05-pelny-audyt-20-09.md

- ✅ **[PILNE, architektura] Migracja i18n z cookie+server-side na client-side bundled —
- ✅ (2026-09-20, Routine Y.6 cykliczny) **Kolejne sprawdzenie `AKTUALIZACJE.md` — 1 nowy wpis od
- ✅ (2026-09-25, rozstrzygnięte → D27: rekomendacja + wykresy + dowolny kąt, wiatr %/N, balast kg, 1 zł/kg edyto
- ✅ (2026-09-25, potwierdzone tego samego dnia → D25 w `rejestr-decyzji.md`: okresy lato/mar–paź/lut–lis/cały ro
- ✅ (2026-09-25, zbudowane → D28: ekran M6 „Porównanie kosztów ogrzewania” z nagrzewnicą typu webasto, olejem i 
- ✅ (2026-09-25) **Weryfikacja OCR paczki New-info** — zakres używany w projekcie zweryfikowany wizualnie i prze
- ✅ (2026-09-25) ~~**Do decyzji właściciela:** dwa foldery normy wiatrowej (`norma-PN-EN-1991-1-4/` — notatka ro
- ✅ (2026-09-26) **M6/E1 „Straty ciepła budynku” (dawne 5.1)** — przegrody Σ U·A·ΔT + wentylacja, θe ze strefy I
- ✅ (2026-09-26, zweryfikowane ponownie 26.09) ~~**Audyt N.1 (GOD BOOK v2.39) w kierunku źródło → rejestr dla po
- ✅ (2026-09-26) Zamyka dwa wpisy 🔲 z 25.09 (równoległa sesja OCR, PR #154): „Balast projektowy wg PN-EN 1990 (E
- ✅ (2026-09-26) **M6/E2 „Zapotrzebowanie na C.O. i C.W.U.”** i **M6/E7 „Mostki termiczne”** (zamyka wpis 🔲 z 26
- ✅ (2026-09-26) **Temperatury miesięcy z PVGIS** na M6/E1 (zamyka część opcjonalną wpisu z 26.09) — bez zmiany 
- ✅ (2026-09-26) **Przecinki w liczbach w tekstach założeń** (zamyka wpis 🔲 „Drobne (UI)” z 26.09) — `t()` forma
- ✅ (2026-09-26, zamknięte niezależnie 26.09) ~~**Strażnik i18n — 41 modułów `lib/core/modules/*` poza listą `MI
- ✅ (2026-09-26) **Strażnik i18n — domknięte** (zamyka wpis 🔲 „41 modułów poza listą” z 26.09): 19 modułów już z
- ✅ (2026-09-26) **Zduplikowane `id` pól formularza** (zamyka wpis 🔲 z 25.09 oraz podpunkt „przejście po ekranac
- ✅ (2026-09-26) **Pełna resynchronizacja `mapa-wdrozenia.md`** (zamyka wpis 🔲 z 25.09): 153 z 314 ekranów docel
- ✅ (2026-09-26) Domknięcie dwóch martwych wpisów 🔲 z początku listy (bez zmian w kodzie): „Kontynuacja kafli pu
- ✅ (2026-09-26) **M6/E10 „Optymalizacja izolacji”** — bez PN-EN ISO 6946 (U' = 1/(1/U + d/λ), opory przejmowani
- ✅ (2026-09-26) **M6/E8 „Pojemność cieplna budynku”** (częściowo) — decyzja właściciela: C = Σ m·c całej masy j
- ✅ (2026-09-26) **Rollout opisów narzędzi AI — Moduł 3 (Instalacja PV) zamknięty.** Kolejność 11→3→4→2→reszta (
- ✅ (2026-09-26) **Rollout opisów narzędzi AI — Moduł 4 (Magazyn energii / baterie) zamknięty.** Kolejność 11→3→
- ✅ (2026-09-26) **Rollout opisów narzędzi AI — Moduł 2 (Zapotrzebowanie) zamknięty.** Kolejność 11→3→4→2→reszta
- ✅ (2026-09-26) **Rollout opisów narzędzi AI — Moduł 5 (Okablowanie) zamknięty (pierwszy z "reszty").** 20 nowy
- ✅ (2026-09-26) **Rollout opisów narzędzi AI — Moduł 1 (Lokalizacja) zamknięty (0 nowych plików).** `skaner-dzi
- ✅ (2026-09-26) **Rollout opisów narzędzi AI — Moduł 6 (Ogrzewanie) zamknięty.** 7 nowych plików `lib/ai/tools/
- ✅ (2026-09-26) **Rollout opisów narzędzi AI — Moduł 8 (Bezpieczeństwo) zamknięty.** 3 nowe pliki `lib/ai/tools
- ✅ (2026-09-26) **Rollout opisów narzędzi AI — Moduł 7 (stress-test)/9 (ESP32)/12 (mobilny) zamknięty — KOŃCZY 
- ✅ (2026-09-26) **`napiecie-systemowe` (Ekran 2, Moduł 4) — dług z rolloutu Modułu 4 domknięty.** Ponowna anali

### 06-zadania-cz5.md

- ✅ (2026-11-25, 3.57.0, D108: dodane minimalny SoC, zużycie zimowe, prąd zwarciowy magazynu, azymut; sprzeczn
- ✅ (2026-11-24, 3.55.0, D107 — doprecyzowane na karcie: przeliczenie na **walutę z Ustawień**, nie zawsze na 
- ✅ (2026-11-25, 3.56.0) ~~🔲~~ (2026-11-24, decyzja właściciela na kartach, D-3) **Nowy ekran „Bilans zapotrze
- ✅ (2026-11-26, **zamknięte**: waluty 3.55.0, „Bilans” 3.56.0, kraj 3.57.0, kolejne liczby 3.58.0, domknięcie
- ✅ (2026-11-04, 3.52.0) **Wyniki przeglądu jakości — cztery sprawy rozstrzygnięte przez właściciela 04.11.202
- ✅ (2026-10-18) **Synchronizacja ze standardem Y.9 (GOD BOOK v2_49, standard 20 rozdziałów)** — wykonana na p
- ✅ (2026-10-18, przebieg 3 w `docs/audyt-zgodnosci-kodu.md`; wynik: 2 ⚠️, 1 ➕, 1 ✅) ~~🔲~~ (2026-10-18) **Audy
- ✅ (2026-10-18, 3.35.1) **Wspólny hak formatowania liczb** — `useFormaty()` zamiast lokalnych `f0…f3` (58 ekr
- ✅ (2026-10-19, 3.36.0, D94) **Pierwsze użycie statusu `ESTIMATE`: wiatr dla paneli pod kątem powyżej 30° jak
- ✅ (2026-10-19, 3.37.0, D95) **Balast i konstrukcja dla kątów powyżej 30° w kalkulatorach zmiany kąta** — sił
- ✅ (2026-10-19, 3.44.0, D103) **Kalkulator ogrodzenia fotowoltaicznego (ogrodzenie z paneli PV)** — zrobiony 
- ✅ (2026-10-19, 3.43.0, D102) **Tablica gruntów PN-B-03020 — wariant A** (podpowiedź Φu dla gruntów niespoist
- ✅ (2026-10-19, 3.42.0, D101) **Wybór metody szacunku cf dla 31–89°** (liniowa / trend, z tabelą danych) — za
- ✅ (2026-10-19, 3.39.0, D97) **Współczynnik siły wiatru dla 31–89° liczony dla każdego stopnia** — interpolac
- ✅ (2026-10-19, 3.41.0, D99) **Kalkulator próby na miejscu dla μ** — masa bloczka + siły ruszenia z prób → μ 
- ✅ (2026-10-19, rozstrzygnięte decyzją D100: trzymamy się wartości z normy, obwiednia zostaje; pozycja nie wy
- ✅ (2026-10-18, 3.35.1) **Audyt JSX (poz. 1b) domknięty:** strażnik rozpoznaje listy klas i kod SVG; lista za
- ✅ (2026-10-18) **Generator słownika wzorów (17.11) napisany** — `scripts/generuj-formuly.mjs`, część `pnpm c
- ✅ (2026-10-18) **Decyzje po synchronizacji załatwione:** tylko potrzebne moduły opcjonalne (zostaje playbook
- ✅ (2026-10-16) **Ikony 3D zamiast Boba — wersje 3.30.0 i 3.30.1** (3.30.1: Bob ukryty także w werdyktach, pu
- ✅ (2026-10-16) **Praca bez telemetrii — wersja 3.29.0** (gałąź `claude/prace-po-d83`): zrobione pozycje 1–8 
- ✅ **PR #315 scalony do `main` (16.10.2026, merge `babc990f`) po poprawkach: `next` 16.3.8, E2E bez numeru we
- ✅ (2026-10-16, wersje 3.30.0 i 3.30.1) **Preset „Ikony zamiast Boba” (D87) — zrobiony**; opis niżej zostaje 
- ✅ **Obrazy Boba z napisem BOB (16.10.2026):** podmienione kafle 1, 2, 4, 8, 12, 13, 14, 15; kafel 3 i baner 
- ✅ (2026-10-16) ~~**Ponowny pomiar precache (D61)** — priorytet średni. Raport E2E 16.10.2026: 772 wpisy, 55,
- ✅ (2026-10-16, wersja 3.30.1) **Ukrywanie Boba w stanach interfejsu przy ikonach 3D (D88) — zrobione** (werd
- ✅ (2026-11-04: sprawdzone w `public/maskotki-bob/` i `lib/pulpit/maskotki.ts` — wszystkie 19 ilustracji z do
- ✅ (2026-10-16) **Skala rozmiarów ikon (D83, wersja 3.28.1)** — tokeny `--ikona-*`, kafel pulpitu: układ C wy
- ✅ (2026-10-11) **Porównywarka (5) — numer oferty, warunki handlowe i montaż z VAT na wydruku (wersja 3.25.0)
- ✅ (2026-10-11) **M10 12.4 + 12.43 — prognoza SoC 24–72 h i oś czasu zbudowane na danych ręcznych (wersja 3.2
- ✅ (2026-10-11) **M10 12.3 — prognoza produkcji miesięcznej zbudowana na danych ręcznych (wersja 3.23.0)** — 
- ✅ (2026-10-11) **M12 8.58 — ograniczenia przestrzenne rozbudowy zbudowane (wersja 3.22.0)** — wiersz 31 (8.5
- ✅ (2026-10-05, dryf listy — wdrożone 20.09.2026 po akceptacji artefaktu, 7 symboli `tile-*-symbol` w `compon
- ✅ (2026-10-05, dryf listy — M2 18/18 `done` od 20.09.2026, przeliczenie `mapa-wdrozenia.md` 05.10) ~~🔲~~ Kon
- ✅ (2026-10-03, właściciel potwierdził opcję A „critical”; stan faktyczny: już `critical` od 07.09.2026, kalk
- ✅ (2026-10-04, dryf dokumentacji: zawężone już 16.09.2026 commitem `97beb907` — `scripts/audit-gate.mjs`, `p
- ✅ (2026-10-02) **Telemetria — kontrakt i transporty (partia 1):** próbka, koperta ESP32 v1, CSV z profilem k

### 07-pelny-audyt-cz2.md

- ✅ (2026-10-05, zrobione 26.09.2026 i ponownie 05.10.2026 — wpis „PRZEKAZANIE SESJI” niżej) ~~🔲~~ (2026-09-25
- ✅ (2026-09-26) **Aktualizacja ze standardu (Y.6/Y.9):** GOD BOOK v2_38→v2_39 (B.5 cykl życia `docs/zrodla/`,
- ✅ (2026-09-26) **Balast projektowy PN-EN 1990 (EQU) w M3/E9, E2, E6 — D29.** γQ = 1,50, γG,inf = 0,90 (Tabli
- ✅ (zamknięte 26.09, patrz niżej wpis „Przecinki w liczbach…”; porządki 02.10) **Drobne (UI):** parametry lic
- ✅ (2026-09-26) **Audyt N.1 dla pozostałych modułów** (zamyka wpis 🔲 z 26.09): M6 Część 2, M8, M9, M10, M12, 
- ✅ (2026-09-26) **M6/E8 — głębokość czynna masy wg PN-EN ISO 13786** — czeka na normę od właściciela („potem 
- ✅ (2026-09-27) **2 pliki norm dodane do `docs/zrodla/` na polecenie właściciela:** PN-EN ISO 14683 (mostki c
- ✅ (2026-09-27) **Wykorzystać PN-EN ISO 14683 (mostki cieplne, pełny tekst) w kodzie M6.** Norma pozyskana i 
- ✅ (2026-09-27) **4 kolejne pliki dodane do `docs/zrodla/` na polecenie właściciela:** SRPS HD 60364-4-443:20
- ✅ (2026-09-27) **Dodano `docs/zrodla/materialy-szkolenie-ZIAD-Bielsko-Biala/` na polecenie właściciela** — p
- ✅ (2026-09-27) **OCR + analiza EN ISO 13786** (zamyka wpis 🔲 z 27.09 „OCR + analiza `docs/zrodla/norma-PN-EN
- ✅ (2026-09-27) **Sprawdzenie `materialy-szkolenie-ZIAD-Bielsko-Biala/`** (zamyka wpis 🔲 z 27.09): plik **ide
- ✅ (2026-09-27) **M6/E8 — głębokość czynna masy wg EN ISO 13786 Zał. A.2.4 — ODBLOKOWANE** (wpis 🔲 z 26.09 „c
- ✅ (2026-09-27) **PDF „ZIAD” (oryginał, z którego robiono `.docx`)** — identyczny (MD5) z PDF w `materialy-br
- ✅ (2026-09-27) **Poprawki ekranów odblokowanych przez nowe normy** (zamyka trzy wpisy 🔲 z 27.09: „Wykorzysta
- ✅ (2026-09-27) **M12/E32 „Ile dni pracy bez słońca — mały zestaw”** — zbudowany jako echo M4/E1 (`obliczDniA
- ✅ (2026-10-02, status odświeżony — wg `rejestr-pokrycia.md` M12: wszystkie ekrany `done` poza E41 ⚠️ blocked
- ✅ (2026-10-03, status odświeżony — liczby poniżej to stan z 27.09 i są nieaktualne: ostatni zapisany bilans 
- ✅ (2026-09-27) **M12/E9 „Ochrona przed rozładowaniem” (dozownik LVD)** — z listy triażu M12 wyżej (pierwszy 
- ✅ (2026-09-27) **Pakiet 2 M12** (z triażu wyżej): E27 urządzenie 12 V wprost, E39 panel → stacja zasilania (
- ✅ (2026-09-27) **Pakiet 3 M12: E2 + E15** (kabel i bezpiecznik małej instalacji / kampera) — echo M5/E1 + M5
- ✅ (2026-10-02, status odświeżony — runda zrobiona wpisem 28.09 „runda uproszczone wersje” i partią 01.10; M1
- ✅ (2026-09-27) **M7/E23 „Obciążenie dachu śniegiem”** (samodzielny kandydat M7 z przeglądu 27.09) — PN-EN 19
- ✅ (2026-10-02, status odświeżony — E4 `blackout` 28.09, E13 `sztywnienie-izolacji` i E19 `elektronika-w-mroz
- ✅ (2026-09-28) **M8 — blok 1: E1 awaryjne źródło ciepła (częściowo), E3 zamki drzwi ewakuacyjnych, E4 moduł 
- ✅ (2026-09-28) **M8 — blok 2: E5 centrala SSP, E7 oświetlenie awaryjne (częściowo), E8 klapy i wentylacja (c
- ✅ (2026-09-28) **M7 — blok 3: E4 Blackout, E6 strategia „Zamarzanie”, E10 SPOF** (wszystkie częściowo). M7: 
- ✅ (2026-09-28) **M7 — pozostałe ekrany po triażu 28.09:** kandydaci z echem gotowych silników: **E18** Pre-H
- ✅ (2026-09-28) **M7 — blok 4: E18 Pre-Heat, E20 bez rekuperacji, E26 awaria stringa zimą** (wszystkie części
- ✅ (2026-10-03) **ZAMKNIĘTE — M7/E25 Deep Winter Energy Budget zbudowany** (`lib/core/modules/stress-test/dee
- ✅ (2026-10-03) **ZAMKNIĘTE — M7/E24 THD i M7/E16 turbina zbudowane z danymi od użytkownika** (`lib/core/modu
- ✅ (2026-09-28) **M9 — blok 5: E2 zasilanie ESP32, E4 architektura komunikacji, E5 przydział pinów (częściowo
- ✅ (2026-09-30, porządek listy: zamknięte 29.09 — D51, PR #206) ~~🔲~~ (2026-09-28) **Chmurki „?” przy polach 
- ✅ (2026-09-28) **Runda decyzji właściciela (sesja „lista do zrobienia po kolei”) — partia 1 wdrożona:** M3/E
- ✅ (2026-09-28) **D29 — masa paneli + stelaża w równowadze EQU (M3/E9, E2, E6)** — decyzja właściciela 28.09:
- ✅ (2026-10-02, status odświeżony — wszystkie ekrany rundy `done` w `rejestr-pokrycia.md`; zamknięte wpisem 0
- ✅ (2026-09-28) **D32 i D33 potwierdzone przez właściciela (✅🤖 zamknięte):** M7/E8 — zwykły diesel 🟡 od +10°C
- ✅ (2026-10-03, właściciel wybrał A) **M14 — D41 „Ścieżka UE + inflacja”: domyślna inflacja = cel NBP 2,5%**;
- ✅ (2026-09-28) **Rozstrzygnięte: domyślna inflacja M14 = średnia GUS z 15 lat, 3,58% (D43)**. Zamyka wpis ⚠️
- ✅ (2026-09-28) ~~**Do decyzji właściciela — M12/E23, wilgotny garaż: IP55 czy IP65?** (A) Próg twardy z M4/E
- ✅ (2026-10-03, status odświeżony — kody wymienione poniżej (m.in. `GSW-UZYWANA-JAKO-PRZYLACZE`, `KOROZJA-GAL
- ✅ ~~⚠️~~ (2026-09-28) **Do potwierdzenia przez właściciela — poziomy w M12/E38 (✅🤖):** (1) gniazda 230 V bez
- ✅ (2026-09-29) **M12/E38 — pętla zwarcia (D56).** Właściciel: „Musimy to rozwiązanie ująć w kalkulatorze”. D
- ✅ ~~(2026-09-29) **Do decyzji właściciela — M12/E38: pojedynczy odbiornik z wyjścia pływającego (✅🤖 w D56).*
- ✅ ~~2026-09-29) **M12/E38 — propozycja (4): jacht — separator galwaniczny i połączenie w jednym punkcie** (W
- ✅ (2026-09-28) **[28.09.2026] Decyzje 1–3 podjęte i wykonane: D47, D48 (kod M2/E17 1.1.0 i M7/E8 1.3.0), D49
- ✅ ~~(2026-09-28) **M14 — kod, start:** plik danych `rozliczenia-pl-2026` → część Sieć (D1–D3, D8, D12, F1–F5
- ✅ (2026-09-28) **M14 — start kodu (po D50).** Plik danych `lib/core/dane/rozliczenia-pl-2026` (JSON + Zod, t
- ✅ ~~(2026-09-28) M14 — dalej wg `docs/przekazanie-nastepnej-sesji.md`: silnik TCO i ekran D7/F8 (Krok 2d), p
- ✅ (2026-09-29) **Chmurki „?” i migawka „i” na wszystkich ekranach (D34 + D51).** Odpowiedzi właściciela na p
- ✅ (2026-09-29) **Prognozy (M10) — możliwe zaniżenie energii ×3 (pytanie do właściciela).** Znalezione przy m
- ✅ (2026-10-03) **Krok 4 przekazania — strażnik i18n silnika obejmuje wszystkie pliki silników.** `scripts/ch
- ✅ (2026-10-05) **Polskie dane domyślne i nazwy zastępcze w EN/RU (wynik sprawdzenia i18n w runtime).** Po na
- ✅ (2026-10-02) **Polskie teksty ze stałych silnika (wpis 30.09) — zamknięty dla ekranów** (commit `fe913e0`)
- ✅ (2026-10-02) **Rejestr pulpitu (`lib/pulpit/registry.ts`) — nazwy/opisy kafli i etykiety 281 ekranów w EN/
- ✅ (2026-10-03) **Audyt i18n luka (3) — komunikaty błędów hooków/adapterów przez klucze.** `use-gps`, `use-da
- ✅ (2026-10-03) **Audyt i18n luka (11) — asystent AI w języku UI.** `pytajAsystenta(pytanie, jezyk)` dodaje d
- ✅ (2026-09-29) **Opisy narzędzi AI — domknięcie luk (pytanie właściciela: „czy są rozbudowane opisy funkcji 
- ✅ (2026-09-29) **D54 — odpowiedzi właściciela: CRL, kafle M14, gaz, Rsi.** M5/E2 CRL 1.1.0: pole `kolejnoscO
- ✅ (2026-09-27) **Odczyt whitepaper IEC 62109-1** (zamyka wpis 🔲 z 27.09 „Dokończyć odczyt whitepaper IEC 621
- ✅ (2026-09-27) **Przegląd wszystkich 22 folderów `docs/zrodla/` pod kątem nieprzerobionych plików:** poza wh
- ✅ (2026-09-29) **Synchronizacja Y.6 z `new-app-standards` (`af63da7`) — 2 nowe wiersze `AKTUALIZACJE.md` z 2
- ✅ (2026-09-30, porządek listy: (1)+(2) w `main` — PR #232; (3) osobny wpis niżej) ~~🔲~~ (2026-09-29) **„i” p
- ✅ (2026-09-30, gałąź `claude/physics-constants-help-text-91a9b3`) ~~🔲 (2026-09-29) **8.4b pkt (3) — liczby w
- ✅ (2026-09-30, gałąź `claude/engine-constants-formula`: 15 kalkulatorów składa `FORMULA` ze stałych przez `l
- ✅ (2026-09-30, porządek listy: strażnik w `main` — PR #232; lista zapadkowa pusta — PR #233) ~~🔲~~ (2026-09-
- ✅ (2026-09-29, wieczór: 46 do rejestru, 3 do wyjątków, 2 czekają — wpis ⚠️ niżej) ~~🔲 (2026-09-29) **Rejestr
- ✅ (2026-09-29, **wybrano B** — obniżone do 🟡, wersja kalkulatora 1.0.1; lista zapadkowa strażnika pusta, str
- ✅ (2026-09-29) **Y.11 pkt 1b — twarde polskie teksty w JSX ekranów zmienionych 29.09** (raport:
- ✅ (2026-09-29) **Porównanie `public/sw.js` ze wzorcem PWA standardu** (pytanie otwarte od 26.09, `docs/memor
- ✅ (2026-09-29) **Service Worker — decyzja właściciela: wariant C (A etapami).** Plan wykonawczy krok po krok
- ✅ (2026-09-29) **`middleware.ts` — `/sw.js`, `/register-sw.js`, `/manifest.webmanifest` wykluczone z `matche
- ✅ (2026-09-30, porządek listy: w `main` — PR #231) ~~🔲~~ (2026-09-29) **SW wariant C — etap 1: wzorzec stand

### 08-pelny-audyt-cz3.md

- ✅ (2026-09-30, porządek listy: D60 + budżet wariant A — D61, PR #235) ~~🔲~~ (2026-09-29) **SW wariant C — et
- ✅ (2026-09-30) ~~🔲~~ (2026-09-29) **5.10 — `navigator.storage.persist()` z zapamiętaniem odmowy** (raport SW
- ✅ (2026-09-30) ~~🔲~~ (2026-09-29) **5.11 — obsługa kolizji wersji IndexedDB między kartami** (raport SW, pkt
- ✅ (2026-09-30) ~~🔲~~ (2026-09-29) **Usunąć nieużywane `public/placeholder*` (5 plików z szablonu).** Wyszło 
- ✅ (2026-09-30) ~~🔲~~ (2026-09-29) **Next 16: `middleware.ts` → `proxy.ts`.** `pnpm build` ostrzega: konwencj
- ✅ (2026-09-30) **Opis ekranów dla AI projektującego wygląd** — `docs/opis-ekranow-dla-ai.md`: anatomia ekran
- ✅ (2026-09-30) **Kafle „duże” M14 + presety pulpitu (TD22 pkt 5, D53/D54).** Kafle „Dom – sieć” / „Firma – s
- ✅ (2026-09-30) **M9 — blok 6: E1 wybór płytki (częściowo), E3 montaż i obudowa, Katalogi 2–4 (aktuatory, pro
- ✅ (2026-10-01, D68: brak izolacji → 🔴, reszta bez zmian) ~~⚠️~~ (2026-09-30) **Do potwierdzenia przez właści
- ✅ (2026-09-30) **M9/E4 → link do Katalogu 3 (protokoły)** — źródło: „Link: prowadzi do katalogu protokołów k
- ✅ (2026-10-01) **M12 — wszystkie ekrany budowalne zbudowane: 40/42 ekranów `done`** (5 częściowo: E2, E11, E
- ✅ (2026-10-01, D68: (1) i (3) potwierdzone; (2) bezpiecznik większy niż przewód → 🔴, osobny punkt raportu) ~
- ✅ (2026-10-01) **M6 — ekrany bez właściciela zbudowane (gałąź `work/m6`):** E13 dystrybucja ciepła (🔴 zwykłe
- ✅ (2026-10-01, D69: (1)–(5) potwierdzone, (6) kominek → 🔴) ~~⚠️~~ (2026-10-01) **Do potwierdzenia przez właś
- ✅ (2026-10-02) **Granica Offgrid ↔ przyszła apka „Elektryk Pro” — D70.** Analiza w `/mnt/project-files/anali
- ✅ (2026-10-02) **Ceny apek rodziny — decyzja właściciela (D70 pkt 7).** Cel: min. 5000 zł netto miesięcznie 
- ✅ (2026-10-02) **M7/M6 — partia ekranów zimowych (gałąź `work/screens`, E2/E4/E6/E9 już zmergowane do main):
- ✅ (2026-10-02) **M6 Część 2 — silnik 2D „wpływ czynnika X” + ekrany 2C (gałąź `work/screens`):** 2D — jeden 
- ✅ (2026-10-02, D71: potwierdzone (1)–(7) = pkt 20; (8) rozstrzygnięte = pkt 18: `CHL-PONIZEJ-ROSY` → 🔴, zrob
- ✅ (2026-10-02, gałąź `work/m6-2b-dokladki`) ~~🔲~~ **M6 Część 2B — dokładki do ekranów Części 1 (5.27, 5.28, 
- ✅ (2026-10-02, D71: potwierdzone (1)–(8) = pkt 23; (9) rozstrzygnięte: pkt 21 `PRZ-PRZEPLYW-ZA-MALY` i `PRZ-
- ✅ (2026-10-02, gałąź `work/ekrany-bez-wlasciciela-m10-m8`, niewypchnięta) **M10 + M8 — ekrany bez właściciel
- ✅ (2026-10-02, D71: potwierdzone (1), (2), (4), (5), (6) = pkt 25 oraz (3) = pkt 24 — `UPS-AKUMULATOR-SLABY`
- ✅ (2026-10-02, D71, gałąź lokalna, niewypchnięta) **M6/2C — ekran „Pompa ciepła w taryfie nocnej” (dawne 5.5
- ✅ (2026-10-04, D73: pkt 1/5 → profil godzinowy + godziny strefy, pkt 2 → pole strat bufora, pkt 3 → ℹ️ COP n
- ✅ (2026-10-02) **Decyzja właściciela — realny dobór paliwa na zimę + dogrzewanie nagrzewnicą powietrza (zbud
- ✅ (2026-10-04, D74: pkt 5 → brak wyniku + 🟡, pkt 6 → zapotrzebowanie 12 miesięcy z „Wstaw” z M14 D3, reszta 
- ✅ (2026-10-02) **Pobieranie wieloletnich danych dobowych z PVGIS (`seriescalc`) — ZROBIONE.** Adapter `lib/a
- ✅ (2026-10-05, decyzja 1A: osobny ekran `/kalkulatory/ladowanie-z-agregatu` — moc agregatu, ładowarki, odbio
- ✅ (2026-10-05, decyzja A+B, kalkulator 1.5.0: 🟡 `DEFM-HISTORIA-BRAK-DNI` z listą dni + sekcja „Brakujące dni
- ✅ (2026-10-05) **M7/E2 — podpowiedź sprawności magazynu z M14** (decyzja 4 właściciela): przycisk „Wstaw {x}
- ✅ (2026-10-05, rozstrzygnięte decyzją 4 — wpis wyżej) ~~⚠️~~ (2026-10-05) **Pytanie do właściciela — skąd sp
- ✅ (2026-10-05, dryf listy — zrobione partiami 1–3 02.10 i skanem domykającym 03.10, `7dedac4f`; ponowny skan
- ✅ (2026-10-02, gałąź lokalna `worktree-agent-a40410a090aad845e`, niewypchnięta) **M7/E12 „Ocena ryzyka i Wsp
- ✅ (2026-10-02) **M7/E12 — skąd składowe (tabela; ta sama lista jest na ekranie).** Źródło wymienia odsyłacze
- ✅ (2026-10-02, gałąź lokalna `worktree-agent-a40410a090aad845e`, niewypchnięta) **M7/E7 „Śnieg i oblodzenie 
- ✅ (2026-10-04, D75: pkt 6 → średnia + najsłabsze ogniwo obok, pkt 3 → próg od usera (70% usunięte), reszta E
- ✅ (2026-10-05, D77: właściciel wybrał osobny ekran M7 zamiast presetu; zbudowany `app/kalkulatory/albedo-sni
- ✅ (2026-10-02, gałąź `claude/amazing-tesla-ovgwya`) **Archiwizacja `docs/memory.md` — pierwszy przebieg wyko
- ✅ (2026-10-03, zamknięte: 144 wpisy ✅ z datą ≤ 26.09 przeniesione 1:1 do `docs/lista-do-zrobienia-archiwum/`
- ✅ (2026-10-03, zamknięte: 13 wpisów „✅ skonsolidowane” → `docs/wklad-do-standardu-archiwum.md`, 105 → 92 KB,
- ✅ (2026-10-02) **Pismo reklamacyjne `test-licznika` tłumaczone** (decyzja właściciela: ma być tłumaczone) — 
- ✅ (2026-10-05, rozstrzygnięte: D80 — wariant B2, 269/312, `mapa-wdrozenia.md` 1.9) ~~⚠️~~ (2026-10-05) **Do 
- ✅ (2026-10-06, scalone na polecenie właściciela „PR i merge zrób”; lokalnie: 3246 testów, typecheck, lint 0 
- ✅ (2026-10-10, wersja 3.7.0, silnik 1.5.0, zatwierdzone przez właściciela „Ok”) ~~**Doboru paneli na zimę: z
