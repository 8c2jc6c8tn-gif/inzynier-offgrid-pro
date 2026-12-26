# Archiwum docs/memory.md — 09-moduly-ai-normy-sync-25-26-09

**Przeniesiono:** 24.12.2026 (archiwizacja wg zasady z `docs/memory.md`, sekcja „Archiwizacja”, GOD BOOK W.7) | **Źródło:** `docs/memory.md`, sekcje z linii 127–789 stanu sprzed tego przebiegu (bez sekcji pominiętych w zakresie, patrz INDEKS) | **Liczba sekcji:** 21
Plik jest append-only: treść pod znacznikiem to dosłowna kopia 1:1 (nic nie skrócono ani nie poprawiono). Indeks wszystkich plików archiwum: `docs/memory-archiwum/INDEKS.md`. Aktualne pułapki i decyzje w skrócie: `docs/memory.md`.

<!-- ARCHIWUM-1:1 — poniżej treść przeniesiona bez zmian z docs/memory.md, nie edytować wstecz -->

## Synchronizacja ze standardem — Y.6, automatyczne odpalenie Routine (25.09.2026, 10:57 UTC)

Pierwsze automatyczne odpalenie nowej Routine (`trig_01892Z45ThAi2T56PJRjQQAh`), zgodnie z
zaplanowanym `run_once_at`. Działanie samodzielne, bez udziału właściciela projektu.

**Krok 1:** przed dotknięciem lokalnego `main` wykonano `git fetch origin main` +
`git checkout -B main origin/main` — main był już aktualny (`fd684d9`, PR #150 z poprzedniego
sprawdzenia), żadna równoległa sesja nie scaliła nic w międzyczasie. `new-app-standards`:
`git fetch` + `git merge --ff-only` — 2 nowe commity, ale dotyczyły wyłącznie
`docs/projekty-downstream.md` (wewnętrzny plik roboczy sesji U.4 nad `new-app-standards`, nie
mirror żadnego pliku tego projektu) — commit źródła wprost potwierdza: *"inzynier-offgrid-pro
(Y.6 odświeżona do v2_38, wszystko już skonsolidowane)"*. GOD BOOK źródła bez zmiany nazwy pliku
(nadal `v2_38.md`), `AKTUALIZACJE.md` bez nowych wierszy od wczorajszego pełnego sync.

**Krok 2 — wynik: ZERO nowej treści.** Zweryfikowano wprost (`diff -rq`): `docs/standards/*`,
`docs/god-book/instrukcja-uniwersalna-biblii-projektu-v2_38.md`, `PROMPT_STARTOWY.md`,
`docs/przyklady/i18n/*` — wszystkie identyczne ze źródłem, zero różnic. Nic do zastosowania.

**Krok 3 (cykl adaptacyjny):** wczorajsze sprawdzenie zresetowało `interwał_h = 12`,
`licznik_zero_z_rzedu = 0` po pełnej synchronizacji. Dzisiejsze sprawdzenie nie znalazło nic nowego
→ `interwał_h = min(48, 12 × 1,5) = 18`, `licznik_zero_z_rzedu = 1`.

**Krok 4:** `update_trigger` na `trig_01892Z45ThAi2T56PJRjQQAh`, nowy `run_once_at` =
2026-09-26T04:58:00Z (+18h).

## Moduł 3 — pełne wyliczenie + start sesji budowy (25.09.2026)

**Znalezisko (Dyrektywa #14, ta sama klasa co luka 1.19):** 17 z 30 pozycji `Tresc_Modul_3_PV_Ekrany.md`
nie miało wiersza w `docs/rejestr-pokrycia.md` — sekcja "Moduł 3 — ekrany dodatkowe" z 04.09.2026
zapowiadała pełne wyliczenie jako "osobny, nie rozpoczęty krok", audyt N (05.09) złapał tylko PID.
Naprawione: nowa sekcja rejestru "Moduł 3 — pełne wyliczenie pozostałych pozycji źródła". Przy okazji
`mapa-wdrozenia.md` M3/M5 skorygowane (M5 29/29 od 20.09, mapa stała na 4/29) — reszta mapy nadal
z 07.09, pełna resynchronizacja dopisana do listy zadań. **Lekcja:** zapowiedź "pełne wyliczenie
później" w rejestrze to dokładnie ten stan, którego #14 zakazuje — przy starcie pracy nad modułem
najpierw grep nazw ekranów źródła w rejestrze, dopiero potem budowa.

**Decyzje właściciela projektu (25.09.2026):**
- **M3/E19 (degradacja paneli) — `⚠️ blocked`.** Źródło nie podaje modelu LID/LETID/PID; odrzucony
  też model gwarancyjny z karty katalogowej.
- **M3/E4 (liczba paneli) — zamiast 3 wariantów źródła drabinka okresów pokrycia** (propozycja:
  cze–sie / kwi–wrz / mar–paź / lut–lis / cały rok; `N = max_m(E_zapotrz,m / E_panel,m)`, miesiąc
  decydujący z danych lokalizacji). Szczegóły czekają na potwierdzenie — wtedy wpis D#.
- **M3/E9 (Złoty środek) — czeka.** Ustalone w rozmowie: z 3 krzywych tylko produkcja (silnik M1) i
  śnieg (PN-EN 1991-1-3 Tablica 5.2, `μ1 = 0,8` dla 0–30°, `0,8(60−α)/30` dla 30–60°, `0` od 60°) mają
  wzór; wiatr(kąt) wymaga PN-EN 1991-1-4 (brak w repo — wzór E6 nie zawiera kąta); brak wag
  łączenia. Przykład źródła "22° → −55% wiatru" niewyprowadzalny (rzut sin α: ok. −35%).

**Pułapka merytoryczna do zapamiętania (M3/E15, dane 2.30):** "TOPCon +5–8%, HJT +8–12% uzysku vs
PERC" — sprawność ogniwa to kWp z m², nie kWh z kWp. Różnica kWh/kWp wynika z γ, bifacjalności,
słabego światła, degradacji. Pokazywać jako dane źródła z 🔎, nigdy jako mnożnik w obliczeniu
(dotyczy też przyszłego Ekranu 27).

**Przejście nasłonecznienie → produkcja (M3/E1, E4, E20, E27):** silnik M1/E4 zwraca kWh/m²; kWh
wymaga PR instalacji — źródło go nie podaje → pole ręczne z podpowiedzią zakresu, bez domyślnego.

**[25.09.2026, po partii 1] Moduł 3 — 6 ekranów dobudowanych (E7, E12, E15, E21, E23, E25), 18/27 `done`.**
- **Echo z E13:** `obliczStrataPaneluPct` wyekstrahowane z `zacienienie-diody-bocznikujace` —
  E12 (wpływ diod bocznikujących) to ten sam fakt konstrukcyjny, nie nowa reguła; E12 nie ma
  własnego modułu domenowego ani narzędzia AI.
- **E15:** jedyne obliczenie to powierzchnia modułów z definicji STC; dane uzysku 2.30 z 🔎 (patrz
  wyżej). Nowe pliki narzędzi AI M3 testowane zbiorczo w `lib/ai/tools/__tests__/modul3-pv-tools.test.ts`
  — kolejne narzędzia M3 dopisuj tam, nie w osobnych plikach.
- **✏️ E21 — uzupełnienie eksperckie do potwierdzenia przez właściciela:** ostrzeżenie, że typowy
  mikroinwerter (falownik sieciowy) w off-gridzie wymaga sprzężenia AC z falownikiem wyspowym —
  źródło tego nie mówi, a rekomendacja "mikroinwertery przy cieniu" bez tego prowadzi do
  niedziałającej instalacji. Pełne 4 pola ✏️: `docs/rejestr-pokrycia.md`, wiersz Ekran 21.
- **Weryfikacja:** typecheck / lint (0 błędów, 2 ostrzeżenia `<img>` sprzed sesji) / i18n-guard (108
  modułów) / test 1248/1248 (+42) / build / audit:gate — czyste. `next start` + Playwright (390 px):
  6 nowych tras HTTP 200, interakcja na każdej, brak `⚠ [klucz]`; błędy konsoli tylko z
  `/_vercel/insights` (lokalnie nieobecny, niezwiązane). Poprawka po oględzinach: tabela E21 minWidth 480→320
  (na telefonie ukrywała kolumnę "Inwerter centralny").

## Licencje norm w publicznym repozytorium (25.09.2026)

**Problem (zgłoszony przez AI, do decyzji właściciela projektu):** repozytorium
`inzynier-offgrid-pro` jest **publiczne** (sprawdzone 25.09.2026), a `docs/zrodla/` zawiera PDF-y norm
chronionych prawem autorskim (np. PN-HD 60364-5-54 z nadrukiem "© Copyright by PKN") oraz pliki `.md`
z przepisaną treścią rozdziałów (np. `norma-PN-EN-1991-1-3/01…05-*.md`). Norma PN-EN 1991-1-4
dostarczona 25.09.2026 miała dodatkowo nadruk licencji jednostanowiskowej PKN ("kopiowanie i
umieszczanie w sieci zabronione") i znak wodny serwisu z danymi osobowymi pobierającego — **ten PDF
świadomie NIE trafił do repo**, w repo tylko notatka robocza z liczbami
(`docs/zrodla/norma-PN-EN-1991-1-4/00-INDEKS.md`).

**Stanowisko AI (nie porada prawna):** przepisanie całej normy do `.md` nie rozwiązuje problemu —
prawo autorskie chroni treść, nie format pliku. Bezpieczne w publicznym repo: krótkie notatki
własne — numer punktu/tablicy + liczby i wzory faktycznie używane w kodzie. Właściciel projektu:
jeśli przepisanie nie jest dopuszczalne, istniejące pliki zostają w repo do pierwszych
użytkowników/publikacji, potem oryginały na własny dysk. **Uwaga:** repo publiczne = już
opublikowane — najprostsze zabezpieczenie teraz to zmiana widoczności repo na prywatne
(Ustawienia GitHub). Zadanie z terminem "przed publikacją": `docs/lista-do-zrobienia.md`.
**Zasada od 25.09.2026:** nowa norma z nadrukiem licencji/danymi osobowymi → oryginał poza repo,
w `docs/zrodla/norma-*/00-INDEKS.md` tylko notatka robocza (punkty, tablice, liczby używane w kodzie).

## Stelaż regulowany i norma wiatrowa — ustalenia (25.09.2026)

- **Stelaż PV jako wiata jednospadowa (PN-EN 1991-1-4, Tablica 7.6)** — zaakceptowane przez
  właściciela projektu; w aplikacji oznaczane jako założenie (praktyka inżynierska, nie zapis normy).
- **Tablica 7.6 obejmuje tylko 0–30°**, 7.4.3 daje `cf = 1,80` dla płyty pionowej (90°). Przedział
  30–90° niepokryty normą — nie interpolować (Dyrektywa #1).
- **Śnieg w zakresie 0–30° nie różnicuje kątów:** `μ1 = 0,8` stałe (PN-EN 1991-1-3, Tablica 5.2) — w
  tym przedziale "złoty środek" (M3/E9) to w praktyce wybór energia vs wiatr.
- **Nowe wymaganie właściciela:** naziemny stelaż z ręcznie regulowanym kątem (zmiana kąta w ciągu
  roku, zimą większy) — D26 w `rejestr-decyzji.md`.
- **[25.09.2026] Właściciel projektu wybrał plan B:** istniejące PDF-y/`.md` norm zostają w repo do
  pierwszych użytkowników/publikacji, potem oryginały na jego dysk. Nowe normy: dalej notatki robocze
  (`docs/zrodla/norma-*/00-INDEKS.md` — punkty, tablice, wzory i liczby używane w kodzie), żeby
  kolejne sesje nie czytały 100+ stron od nowa. PDF PN-EN 1991-1-4 (dane osobowe w znaku wodnym)
  nadal poza repo.
- **[25.09.2026] M3/E9 — D27:** tor siły wiatru z PN-EN 1991-1-4 kompletny (notatka robocza, sekcja
  "Tor obliczeń siły wiatru"); balast tylko jako `m = Fw/g` do czasu PN-EN 1990 (`docs/normy-brakujace.md`).

**[25.09.2026] M3/E1 „Kąt pochylenia i azymut” — done.** Nowe wzorce do reużycia (15.19):
- **Od 25.09: każdy ekran potrzebujący lokalizacji + PVGIS TMY używa `useLokalizacjaProjektu()`
  (`lib/lokalizacja/use-lokalizacja-projektu.ts`) i `<SekcjaDanychNaslonecznienia>` — nie kopiuje logiki
  z M1/E4** (E4 M1 przepięty na nie w tej samej zmianie).
- **Tabela napromieniowania kąt×miesiąc** (`obliczTabeleNapromieniowania`, zadanie workera
  `tabela-napromieniowania`) — wejście dla M3/E4 (liczba paneli, D25), E9 (krzywa produkcji, D27), E20.
- `napromieniowanieMiesieczne` w `muneer.ts`; miesiąc liczony raz w `przygotujGodziny` (pole `miesiac`) —
  pierwsza wersja (`new Date()` w pętli) spowolniła testy M1 ponad limit 5 s — pułapka wydajności.
- **PVGIS niedostępny z kontenera** (polityka sieci: `re.jrc.ec.europa.eu` odrzucony przez proxy) —
  test w przeglądarce przez wstrzyknięcie syntetycznego roku do IndexedDB (`offgrid-storage`/`kv`,
  klucze `offgrid.pvgis-tmy.v1`, `offgrid.draft.lokalizacja-i-klimat`). Weryfikacja: tabela 169 ms,
  optimum grudzień 77° / czerwiec 19° (dane syntetyczne bezchmurne — wartości kWh zawyżone, tylko
  kontrola mechaniki). Pełny pakiet: 1261/1261 testów, build, audit, i18n-guard (109) — czyste.

**[25.09.2026] M3/E20 „Orientacja wschód-zachód” — done.** Pułapka znaleziona przy oględzinach w
przeglądarce (nie przez testy): rozkład dobowy przypisywał rekord godzinowy PVGIS w całości do godziny
zegarowej jego chwili — rekord z 11:50 czasu słonecznego (reprezentujący 11:20–12:20) szedł cały "przed
południe", co dawało 56% poranka dla paneli na południe zamiast ~50%. Naprawione w
`napromieniowanieDobowe` (podział proporcjonalny), test regresji potwierdzony w obie strony (bez
poprawki 55,6%, z poprawką < 1,5 p.p. od 50%). Lekcja: przy agregacji danych godzinowych do przedziałów
czasu zawsze sprawdzić, czy rekord to chwila czy przedział. Pełny pakiet: 1273/1273 testów, build, audit — czyste.


**[25.09.2026] M3/E9 „Złoty środek” — done (D27).** Właściciel potwierdził: PN-EN 1990 nie ma w repo ani
w paczce 25.09 (obie części Eurokodu 1 tylko się do niej odwołują — sprawdzone grepem w tekście norm).
- **Nowy wspólny moduł `lib/core/modules/pv/eurokod-1/`** (`wiatr.ts`, `snieg.ts`) — czyste funkcje
  norm, bez CalcResult. M3/E6 i M3/E2 (balast) mają liczyć wiatr STĄD, nie od nowa (echo D12).
- **Uzupełnienie notatki normy:** Tablica NA.1 ma pełny wzór dla strefy 3 przy A > 300 m
  (`0,30·[1+0,0006(A−300)]²·(20000−A)/(20000+A)`) i dla strefy 1 (`0,30·[1+0,0006(A−300)]²`) —
  wcześniejsza notatka odsyłała do oryginału; teraz wpisane w `00-INDEKS.md`.
- **Interpretacja zachowawcza:** 7.3 (3) pozwala interpolować liniowo „wartości pośrednie” — w kontekście
  φ; dla kąta α między węzłami (co 5°) bierzemy bardziej niekorzystny węzeł (jawne założenie).
- 90°: cf = 1,80 to siła POZIOMA — balast kg nie liczony (tarcie/wywracanie poza normą).
- Wysokość n.p.m. z metadanych PVGIS, gdy user nie wpisał (dane lokalizacji, nie zgadywanie).
- Na danych syntetycznych (Warszawa, strefa 1, teren III, 2 m, 12 m²): qp = 476 Pa, 30° → 10,3 kN →
  1048 kg. Przy wycenie energii 1 zł/kWh × 10 lat wygrywa 30° (energia przeważa koszt balastu 1 zł/kg).

**[25.09.2026] M3/E4 „Ile paneli potrzebujesz” — done (D25).** Pole „dodatkowe zużycie w sezonie
grzewczym” potwierdzone przez właściciela; miesiące grzewcze — wybór użytkownika (brak źródła na sezon).
- Moduł 2 NIE ma zapisanej sumy dobowego zużycia (brak draftu z bilansem) — E4 ma pole ręczne. Gdy powstanie
  ekran bilansu M2, podpiąć jako podpowiedź.
- `Math.ceil(x − 1e-9)` przy N — iloraz 12,000000001 z arytmetyki zmiennoprzecinkowej nie może dać 13.
- Deficyt: przy N rekomendacji; gdy nawet lato przekracza limit — przy pełnym limicie (ostrzeżenie).
- Status: `LP-DEFICYT-POZA-OKRESEM` to `info` (D13 — nie podnosi statusu).

**[25.09.2026] M3/E3 „Tracker czy stały stelaż” — done.** Zysk trackera 30–40% nie jako pole ręczne
(tak zapowiadał wiersz rejestru), tylko wynik dla obu granic zakresu — jak E23 (Dyrektywa #1). Stąd trzeci
werdykt „zależy”: gdy przy 30% wygrywa stały stelaż, a przy 40% tracker. Pułapka: `Math.floor(0.3/0.1)` = 2
(float) — dzielenie z `+1e-9`, test K na to. Napór trackera nieliczony (brak wzoru w źródle) — `info`, nie
`warning` (fakt ze źródła, nie ryzyko wynikające z danych użytkownika; D13).

**[25.09.2026] M3/E2 „Typ montażu” — done (6 trybów: 5 ze źródła + stelaż regulowany D26).** Każdy tryb —
osobny kalkulator w `lib/core/modules/pv/typ-montazu/` i osobny szkic UI (przełączanie nie gubi danych).
Decyzje: (1) pion porównany z najlepszym kątem stałym przy tym samym azymucie, miesiące zysku z danych — bez
sztywnej granicy „lato/zima”, której źródło nie definiuje; (2) próg „trawa/zaspa > 30 cm” zastąpiony geometrią
(przeszkoda wyżej niż dolna krawędź) — dosłowny próg przeczyłby fizyce przy panelach zawieszonych wysoko; (3)
tryby skośny/wielopołaciowy nie liczą napromieniowania od nowa — to samo zadanie workera co M1/E4, a draft M1/E4
czytany tylko do odczytu (`useOdczytDraftu`, jeden właściciel zapisu); (4) wiata: układy dwublokowe
(gilotynowe) — przyzwoite, ale nie dowiedzione optimum → jawne założenie; kierunek podziału zwraca domena
(`podzial`), UI go nie zgaduje; (5) stelaż na dachu płaskim liczony jak wiata — ostrzeżenie `warning` o
strefach krawędziowych i nośności dachu (poza modelem). Pułapka: `ulozPanele` — pętla cięcia musi dojść do
`i <= floor(L/a)` (reszta krótsza niż bok w orientacji 1 może zmieścić panel obrócony).

**[25.09.2026] M6 „Porównanie kosztów ogrzewania” (dawne 5.39 + D28) — done; potwierdzenia E15 🔎 i E21 ✏️.**
Pomysł właściciela „webasto + paliwa stałe” okazał się mieć oparcie w źródle: funkcja 5.39 (Biblia §6.27.13),
dotąd nieobecna w rejestrze (Część 2C `Tresc_Modul_6` ją tylko wymienia). Źródło nie podaje wartości
opałowych ani sprawności — wszystko wpis użytkownika; okres 10 lat jest ze źródła, więc wolno go wstawić jako
start pola (inaczej niż np. PR). Źródło z brakami nie blokuje porównania pozostałych (info zamiast INCOMPLETE
całości) — przy liście budowanej stopniowo to jedyny użyteczny tryb, i nadal bez wartości domyślnych.
**Pułapka (znaleziona i naprawiona):** `Pole`/`PoleSelect` budują `id` z etykiety — w powtarzanych kartach
(ta sama etykieta N razy) powstają zduplikowane `id`, etykiety wiążą się tylko z pierwszym polem (dostępność,
testy Playwright `getByLabel`). Naprawione tu, w M3/E2 (moc powierzchni) i w M1/E4 (korekty i powierzchnie
ręczne); przy każdym `.map()` z `Pole` podawać jawne `id`. Inne ekrany z listami `Pole` — do przejrzenia.

## Pull 25.09.2026 — dwa naprawione dryfy po PR #147–#151

Po `git pull` (14 commitów) pełny lokalny pakiet wykrył dwa dryfy (Y.2, naprawione od razu):

1. **Testy z timeoutem w pełnym pakiecie.** `orientacja-powierzchni.test.ts` — dwa nowe testy TD15
   pkt 2 ("przeszkoda od południa…", "kilka punktów powierzchni…") trwają ~3,7 s w izolacji, pod
   równoległym obciążeniem całego pakietu (4 rdzenie) przekraczały domyślne 5 s Vitest. W izolacji
   przechodziły, więc łatwo przeoczyć. Dodano `{ timeout: 30_000 }` — ten sam wzorzec, który już
   mają inne ciężkie testy w tym pliku. **Pułapka:** każdy test uruchamiający pełny przebieg
   godzinowy TMY (optimum/profil horyzontu) potrzebuje jawnego limitu — sprawdzaj pełnym `pnpm test`,
   nie tylko plikiem.
2. **Martwe linki do GOD BOOK.** Pełny sync Y.9 (24.09, v2_28→v2_38) zaktualizował `CLAUDE.md`,
   `SKILL.md`, `PROMPT_STARTOWY.md`, ale pominął `00_Biblia.md`, `01_Zasady_Pracy_i_Konwencje.md`,
   `README.md`, `docs/lista-do-zrobienia.md` — poprawione. Historyczne `USTALENIA.md`/
   `ZASADY_APLIKACJI.md` i wpisy historyczne w tym pliku celowo bez zmian.

## Paczka `docs/zrodla/New-info/` przetworzona (25.09.2026)

Właściciel projektu poprosił o zajęcie się folderem `docs/zrodla/New-info/` (13 plików PDF)
wg standardowej procedury materiałów źródłowych (15.4). Rozłożone na 7 dedykowanych folderów
(`norma-IEC-62305/`, `materialy-Purmo-PN-EN-12831-ogrzewanie/`, `norma-PN-EN-1991-1-4-wiatr/`,
`norma-PN-82-B-02403/`, `norma-PN-EN-1990-eurokod-0/`, `norma-PN-EN-1995-1-1-eurokod-5-drewno/`,
`materialy-fizyka-budowli/`) — pełny opis per plik i rekomendacja co do dalszego losu (część do
`new-app-standards`, ogólnobudowlana, nie off-grid-specyficzna): `docs/zrodla/README.md`, sekcja
"Paczka New-info".

**Pytanie o pochodzenie zadane i rozstrzygnięte:** większość plików "document-download*" nosiła
stopkę "Downloaded by Dmitrij Szulga (...)" (Studocu) — zapytano właściciela wprost, czy to
problem z legalnością/prowieniencją źródła. **Odpowiedź: to własne konta/pobrania właściciela,
źródło potwierdzone jako w porządku** — nie stawiać tego pytania ponownie przy tych plikach.

**Duplikat znaleziony i usunięty (Y.2, nie decyzja — nadmiarowość):** `559094399-060364NHDD149-ES.pdf`
(UNE-HD 60364-7-712:2017 ES) był bajt-w-bajt identyczny (MD5) z już istniejącym
`docs/zrodla/norma-HD-60364-7-712/UNE-HD-60364-7-712-2017-pelny-tekst.pdf` (już przeczytany
w całości, użyty w kodzie M3/E22 05-07.09.2026) — usunięty zamiast tworzenia martwej kopii.

**OCR wykonany w tej sesji** (tesseract, pakiet pol+eng, 250 DPI) dla trzech dużych skanów bez
warstwy tekstowej: PN-EN 1991-1-4 (wiatr, 146 str.), "A Guide to BS EN 62305" (140 str.), Eurokod 0
PN-EN 1990 (120 str., częściowo natywny tekst w załącznikach). **Tylko wstępny spot-check jakości
OCR, nie pełna weryfikacja strona-po-stronie** (w przeciwieństwie do w pełni zweryfikowanego
Załącznika B normy PN-HD 60364-5-52) — przed użyciem którejkolwiek liczby w kodzie kalkulatora,
obowiązkowa weryfikacja wizualna względem oryginalnego PDF, zgodnie z zastrzeżeniem w każdym
`00-INDEKS.md`.

**Najbardziej wartościowa pozycja: `norma-IEC-62305/`** (ochrona odgromowa, metoda toczącej się
kuli, klasy LPL) — bezpośrednio uzupełnia istniejące `ochrona-przepieciowa-spd` i
`projekt-uziemienia` (M5, `docs/rejestr-pokrycia.md` wiersze 2 i 9), kandydat na nowy ekran M8
liczący strefę ochronną zwodu odgromowego. To poradnik producenta (Furse/Thomas & Betts), nie
sama norma — jak poradnik Purmo dla PN-EN 12831 — nie traktować jako tekst normatywny wprost.

**Nic z tej paczki jeszcze nie wykorzystane w kodzie.** Trzy pozycje (Eurokod 0, Eurokod 5 drewno,
fizyka budowli) ocenione jako prawdopodobnie poza rdzeniem tego projektu (ogólne budownictwo, nie
off-grid PV) — rekomendacja przeniesienia do `new-app-standards` jako generyczna biblioteka,
decyzja czeka na najbliższą sesję nad tym repo (zgodnie z prośbą właściciela: "zaznacz jakie pliki
są potrzebne").

## Weryfikacja OCR paczki New-info (25.09.2026, wieczór)

Na prośbę właściciela („sprawdź dokładnie, czy OCR był dobrze przeprowadzony”) — przed użyciem liczb
w kodzie. Gałąź OCR (`claude/laughing-faraday-lp6ytt`) była już scalona do `main` (PR #153, squash —
drzewa identyczne), więc poprawki na bieżącym `main`.

**Wynik: OCR NIE był bezbłędny** — tekst ciągły dobry, ale tabele, wzory i Załączniki krajowe w wielu
miejscach zniekształcone albo zgubione. Najgroźniejsze znaleziska (wszystkie poprawione):
- PN-EN 1991-1-4: **Tablica NA.1 bez wiersza strefy 2** (26 m/s), NA.2/NA.3 rozsypane.
- PN-EN 1990: **poprawka Ap1 (ψ2 śniegu 0,20 → 0) — w PDF zniszczona warstwa tekstu, OCR dał losowe znaki**;
  „≤” czytane jako „<” (zmienia znaczenie warunków).
- IEC 62305 (poradnik Furse): **Tablica 2.3 (prądy SPD) zgubiona całkowicie**, wzory nieczytelne.
- Poradnik Purmo: **wszystkie 39 wzorów rozsypane** (tekst natywny, ale wzory składane z pojedynczych znaków).

**Metoda (do reużycia):** (1) kompletność stron; (2) drugi niezależny OCR (tesseract 5, 300 DPI, `--psm 6`)
i porównanie liczb strona po stronie — wskazuje strony do obejrzenia; (3) hunspell (pl/en) z poprawką tylko
przy kandydacie jednoznacznym lub potwierdzonym drugim przebiegiem (pierwsza wersja bez tego ograniczenia
„poprawiała” poprawne słowa: „nia→nią”, „cos→coś” — wycofana); (4) odczyt wizualny ze skanem dla całego
zakresu używanego w projekcie; (5) tabele z geometrią sprawdzone arytmetycznie (Tablica 4.3 IEC:
promień = wysokość · tg kąta, 150 par zgodnych).

**Pułapki:**
- Font `Symbol` w PDF Purmo wyświetla „+” jak „−” — przepisanie wzoru z podglądu daje zły znak w (3.1),
  (7.6), (9.1). Rozstrzygają dane PDF (kod znaku), nie obraz.
- W Eurokodzie 5 kod U+F06C to λ (font Symbol) albo ℓ (font MT-Extra) — nierozstrzygalne z samego tekstu,
  zostawione jako `[λ|ℓ]`.
- Błędy w samych oryginałach (nie OCR) oznaczone `[sic]`/`⚠️`, nie poprawiane: Rys. 7.20 i (A.5)/(A.12)
  w PN-EN 1991-1-4, wzór (3.17) w poradniku Furse (literówka potwierdzona przykładem z tego samego poradnika).

**Wartości gotowe do kodu:** PN-EN 1990 Tablica A1.2(A) EQU — γG,inf = 0,90, γG,sup = 1,10, γQ = 1,50;
NB = bez zmian krajowych. PN-82/B-02403 Tablica 1 — strefy I–V: −16/−18/−20/−22/−24 °C.

**Korekty opisów z sesji OCR (nie decyzje, błędy oceny):** PN-EN 1991-1-4 ma odbiorców w kodzie (D27);
PN-EN 1990 jest 🔴 potrzebna, nie „wątpliwa”; PN-82/B-02403 nie ma listy miejscowości. Dwa foldery normy
wiatrowej (`norma-PN-EN-1991-1-4/` notatka, `…-wiatr/` pełny tekst) — połączone odsyłaczami; scalenie
(A) albo zostawienie (B) — pytanie do właściciela, bez odpowiedzi.
**[25.09.2026, uzupełnienie] Rozstrzygnięte — wariant A (scalenie).** Folder `norma-PN-EN-1991-1-4-wiatr/`
przeniesiony do `norma-PN-EN-1991-1-4/` (PDF, `01-tresc-ocr.txt`; dawny `00-INDEKS.md` dopisany bez
skrótów jako sekcja „Pełny tekst normy”). Wybrano ten folder, bo wskazują go kod (`eurokod-1/wiatr.ts`)
i D26/D27. Starsze wpisy z nazwą `…-wiatr/` zostawione jako historia (z dopiskiem w README źródeł).
Uwaga: PDF normy jest teraz w publicznym repo — sprawa licencji rozstrzygnięta wcześniej przez
właściciela (wpis „Licencje norm…”), nie wracać.

Szczegóły per plik: sekcje „Weryfikacja OCR (25.09.2026)” w `00-INDEKS.md` każdego folderu paczki.

## Synchronizacja ze standardem — Y.6 na polecenie właściciela (26.09.2026, ok. 04:00 UTC)

Świeży płytki klon `new-app-standards` (`aaabc19`, 25.09 23:16). `AKTUALIZACJE.md` — nowy wiersz 2026-09-25
(blok U.4: zero-waste ×7, ten projekt ×3). **Zastosowane wg Y.8:**
- *NIETYKALNE (pełny nadpis):* GOD BOOK `v2_38.md`→`v2_39.md` (B.5 — do startu aplikacji wszystkie oryginały
  w `docs/zrodla/`, po starcie do `new-app-standards`; N.1 — kompletność źródło→rejestr liczona mechanicznie),
  `docs/standards/` 00-INDEKS, 00-filozofia, 05, 08, 10, 11, 14, 16; `PROMPT_STARTOWY.md`. Pozostałe rozdziały
  i `docs/przyklady/i18n/*` — identyczne (`diff -rq`).
- *ADAPTOWALNE (patch odsyłaczy v2_38→v2_39):* `CLAUDE.md`, `.claude/skills/standards/SKILL.md`, `00_Biblia.md`,
  `01_Zasady_Pracy_i_Konwencje.md`, `README.md`, nagłówek `docs/lista-do-zrobienia.md` (wpisy historyczne
  i `rejestr-decyzji.md` bez zmian — C.5).
- *LOKALNE:* `docs/wklad-do-standardu.md` — 3 wpisy z 25.09 oznaczone ✅ skonsolidowane (N.1/14.1, B.5, 8.10).
- **Y.2 (dryf kodu od nowej reguły 8.10, naprawiony od razu):** `Pole`/`PoleSelect` budowały `id` z etykiety →
  teraz `useId()`, jawne `id` nadal ma pierwszeństwo. Nikt nie odwoływał się do starych `id` `pole-*` (grep).
- **Uwaga B.5:** reguła mówi „do startu aplikacji wszystkie oryginały w repo” — PDF PN-EN 1991-1-4 trzymany poza
  repo (plan B z 25.09) *może* teraz trafić do `docs/zrodla/` (sformułowanie `AKTUALIZACJE.md`: „może”).
  Decyzja właściciela — oryginału i tak nie ma w tej sesji.
- **Nowe reguły do przeglądu przy okazji (nie w tym zadaniu):** 10.9 (e2e na buildzie produkcyjnym — oględziny
  tej sesji już tak robione), 16.8 (rozruch aplikacji niezależny od języka).
- Cykl adaptacyjny: znaleziono nowość → `interwał_h = 12`, `licznik_zero_z_rzedu = 0`; Routine przestawiona na +12 h.

## Balast projektowy PN-EN 1990 (M3/E9, E2, E6) — D29 (26.09.2026)

- Wspólny `lib/core/modules/pv/eurokod-0/rownowaga.ts`: EQU (6.7), Tablica A1.2(A) — `γG,inf = 0,90`, `γQ,1 = 1,50`,
  NB „bez zmian krajowych”. **Wartości zweryfikowane wizualnie** (PyMuPDF → PNG, strony PDF 34, 40, 41, 71), nie
  tylko z OCR. `poppler`/`pdftoppm` w kontenerze brak — `pip install pymupdf` działa (Read na PDF wymaga pdftoppm).
- `m = γQ·Fw/(γG,inf·g)` = 1,667 × dawne `Fw/g`. Ciężar paneli/stelaża pominięty (po stronie bezpiecznej), cała
  siła jako pionowa. Przesuw/wywracanie — nadal nie (brak μ i punktu przyłożenia) → `ZS-BALAST-EQU-TYLKO-ODRYWANIE`
  (`warning`) zastąpił `ZS-BALAST-BEZ-WSPOLCZYNNIKOW` (klucz usunięty ze słowników).
- E6: balast z `F = 0,5ρv²ACd` (info: tylko dla szczytowego porywu, tor normowy w E2/E9) + opcjonalny „planowany
  balast” → twardy stop `NW-BALAST-NIEWYSTARCZAJACY` (źródło, lista twardych stopów M3) — dopisany do rejestru.
  Stary draft E6 bez nowego pola: `stan.balastPlanowanyKg ?? ""` (`usePersistedDraft` nie scala z wartościami
  początkowymi — pułapka przy dodawaniu pola do istniejącego szkicu).
- **Pułapka (złapana przez test):** wartość referencyjną wpisałem z pamięci zamiast skopiować wynik Pythona
  (169,947 vs 169,953) — test to wychwycił. Liczby referencyjne zawsze kopiować z wydruku skryptu.
- **28.09.2026 — masa paneli+stelaża (decyzja właściciela):** `balastProjektowyEquKg(F, g, G = 0)` →
  `max(0, γQ·F/(γG,inf·g) − G)`; równoważne `γG,inf·(G + m)·g ≥ γQ·F`. Wynik = balast **dodatkowy** (clamp 0).
  W E2/regulowany `max_miesięcy(m) − G` = `max_miesięcy(m − G)` (ta sama stała). Pole `masaPaneliStelazaKg`
  (`null` = pominięta → założenie `ZS-ZALOZENIE-MASA-WLASNA-POMINIETA`), wspólny helper
  `zloty-srodek/zalozenia.ts`. Stare szkice: `?? ""` przy odczycie (ta sama pułapka co wyżej).

## M6/E1 „Straty ciepła budynku” (dawne 5.1) — 26.09.2026

- Źródło opisuje silnik fizycznie („z różnicy temperatur i współczynników U, dla każdego miesiąca”) — zbudowane
  bez PN-EN 12831-1 (jej w repo nie ma; Purmo to poradnik z zastrzeżeniem „nie zastępuje normy”). θe stref I–V
  (−16…−24 °C) z **dwóch zgodnych źródeł**: PN-82/B-02403 Tablica 1 i Purmo Tabela 2.1 (zał. krajowy PN-EN 12831).
- `wspolczynnikStratWentylacyjnychWK` wyekstrahowany z M6/E12 (echo). Przegroda „inna” (grunt, nieogrzewane)
  wymaga temperatury — bez niej INCOMPLETE, nigdy ciche „powietrze zewnętrzne” (pierwsza wersja UI podsuwała
  `NaN` — odrzucone, rozróżnienie `zewnetrzna` przeniesione do domeny).
- Przykład źródła: 8 kW × 24 h = 192 kWh ✓; „COP 3 → 60 kWh” to 64 kWh — rozbieżność przykładu (Dyrektywa #5).
- **Zapis PVGIS TMY nie przechowuje temperatur** (tylko promieniowanie) — miesiące E1 z temperatur wpisanych
  ręcznie; automatyczne wypełnienie wymaga zmiany schematu zapisu (zadanie na liście).
- Rejestr M6 Część 1: 15 brakujących wierszy dodanych (20/20) — N.1. Część 2 (74 funkcje) — zadanie na liście.
- **Oględziny:** headless Chromium domyślnie `en-US` → teksty założeń po angielsku; z `locale: "pl-PL"` poprawnie.
  Weryfikacja: typecheck / lint (0 błędów) / i18n-guard (115) / test 1362/1362 / build / audit:gate; `next start`
  + Playwright 390 px: 6 tras, brak `⚠ [klucz]`, brak zduplikowanych `id`, brak poziomego przewijania; 404 tylko
  `/_vercel/insights`. E1: 3 przegrody + wentylacja = 4,8 kW (ręcznie: 2800 + 2010 W ✓).

## N.1 dla pozostałych modułów + M6/E2, E7 + temperatury PVGIS + separator dziesiętny (26.09.2026)

- **N.1 mechanicznie:** `pnpm audit:n1` (`scripts/audit-n1-rejestr.mjs`) — zbiera `(dawne X.Y)` z sekcji modułu w Biblii,
  rozwija zakresy („8.23-28”, „8.29–8.36”) i listy („8.17,18,19”), porównuje z rejestrem i z plikiem `Tresc_*`. Wynik: 579/579.
  **Pułapka regexu (złapana):** lista po przecinku „8.2, 8.10” łapała „8” z następnego ID jako element listy — elementy listy
  muszą mieć `(?![\d.])`. Plik `Tresc_Modul_12` nie ma dawnego 8.8 (PWM vs MPPT, ekran i tak `done` z Biblii).
- **M6/E2:** C.O. z miesięcy E1 (średnia doba miesiąca), C.W.U. z `WSPOLCZYNNIK_KWH_NA_L_K` (`bojler-cwu`). Szkic E1 odczytywany
  przez `lib/ogrzewanie/draft-obciazenia-cieplnego.ts` (wydzielone z `page.tsx` — Next nie pozwala eksportować z pliku strony
  innych nazw). 50 l/osobę jako widoczna wartość startowa (źródło podaje liczbę, nie zakres).
- **M6/E7 — decyzja do potwierdzenia przez właściciela (✅🤖):** lista zadań zakładała „wymaga PN-EN ISO 14683 / 12831-1”.
  Zbudowane bez nich: Ψ wpisuje użytkownik (jak U w E1), wzór H = Σ Ψ·l z PN-EN 12831 (3.4) zweryfikowany w Purmo. Norma byłaby
  potrzebna tylko do *podpowiadania* Ψ (tablice) lub metody uproszczonej ΔU_tb. Jeśli właściciel woli czekać na normę — ekran
  zostaje, zmienia się tylko status. Ważne merytorycznie: Ψ zależy od konwencji wymiarów (zewnętrzne → narożniki ujemne) —
  założenie `MT-ZALOZENIE-WYMIARY`.
- **Temperatury PVGIS:** `T2m` było w odpowiedzi PVGIS od początku, adapter je pomijał. Teraz `temperaturyMiesieczneC` (miesiąc ze
  znacznika PVGIS, nie z czasu po offsecie). **`T2m` opcjonalne** — pierwsza wersja z polem wymaganym wysypała 8 testów narzędzi
  M1/M3 (atrapy PVGIS bez `T2m`); lepiej też produkcyjnie: brak temperatury nie może blokować nasłonecznienia. Średnie tylko przy
  komplecie 8760 godzin. Klucz zapisu bez zmian (`v1`), bez migracji — pole opcjonalne, ekran prosi o ponowne pobranie.
  Godzinowe temperatury NIE są zapisywane (tylko 12 średnich) — M7 (godziny poniżej progu) będzie wymagał rozszerzenia.
- **Separator dziesiętny:** `t()` zamienia „.”→„,” (PL/RU) w parametrach `number` i w tekstach będących w całości liczbą
  dziesiętną (`toFixed`); bez grupowania tysięcy i zaokrąglania. Teksty dla modelu AI (PL) też mają teraz przecinek.
- **Y.2 (naprawione od razu):** `ogrzewanie/obciazenie-cieplne` (E1) nie był na liście `check-i18n-guard` od budowy — dopisany.
- **Weryfikacja:** typecheck / lint (0 błędów, 2 ostrzeżenia `<img>` sprzed sesji) / i18n-guard (118) / test 1387/1387 / build /
  audit:gate / audit:n1. `next start` + Playwright 390 px, `pl-PL`, odpowiedź `/api/pvgis/tmy` podstawiona w przeglądarce (JRC
  zablokowane w kontenerze): E1 → wstaw temperatury → E2 (styczeń C.O. 70 kWh = 125,75 W/K × 23,2 K × 24 h ✓) → E7 (892 W =
  22,3 W/K × 40 K ✓); brak zduplikowanych `id`, poziomego przewijania, `⚠ [klucz]`; 404 tylko `/_vercel/insights`.

## Strażnik i18n — domknięcie migracji wszystkich modułów (26.09.2026)

- **Stan przed:** 39 modułów `lib/core/modules/*/*` (+5 podmodułów `wampiry-energetyczne/*`, których pierwszy skan nie
  widział) poza `MIGRATED_MODULES`. Z tego 9 było w pełni zmigrowanych (kody we wszystkich 3 słownikach), ale bez ochrony
  (`baterie/hierarchia-ladowania`, `napiecie-odciecia-a-zywotnosc`, `symulacja-ladowania-rozladowania`,
  `symulacja-miesiaca-zachmurzenia`, 5× wampiry), 10 to checklisty z pustymi `assumptions/warnings`, 13 zwracało gotowy tekst
  PL (14 miejsc), reszta to katalogi z samymi stałymi albo `eurokod-0/1` bez pliku silnika (strażnik nie ma czego sprawdzać).
- **Migracja 13:** 14 nowych kluczy PL/EN/RU, treść PL 1:1 z dotychczasowego tekstu. Tam, gdzie kod ostrzeżenia już
  istniał z innym tekstem, osobny klucz (`PORTECH-POJEMNOSC-NIEDODATNIA` ≠ `POJEMNOSC-NIEDODATNIA`;
  `KROK-POZA-KOLEJNOSCIA-ROZRUCH` — Black Start, `critical`, inny tekst niż `KROK-POZA-KOLEJNOSCIA`). Strony czytające
  `w.message` wprost → `w.message ?? t(w.i18nKey ?? w.code, w.params)`. **Pułapka:** `audyt-pozarowy/page.tsx` to Server
  Component — hook `useTranslate` tam nie działa; założenia przez kliencki `ZalozeniaLista` (ten sam wzorzec co `prognozy`).
  Ostrzeżenia audytu (`message` z szablonu z danymi `SAMPLE_AUDIT_ITEMS`) zostają — to dane demonstracyjne, nie tekst silnika,
  i strona ich nie wyświetla (pokazuje pozycje wprost z `SAMPLE_AUDIT_ITEMS`).
- **Luka strażnika (naprawiona):** nie widział `assumptions.push("…")` do lokalnej tablicy `string[]` — tak
  `porownanie-technologii` zwracał 2 polskie założenia. Dodana reguła AST dla `assumptions.push(literał|szablon)`.
- **Kompletność listy mechanicznie:** strażnik kończy się błędem, gdy katalog w `lib/core/modules` ma plik silnika
  (`calculator/warnings/validation.ts`), a nie ma go na liście — powtarzająca się luka (M6/E1 i 19 powyższych).
- **Weryfikacja:** typecheck / lint (0 błędów) / i18n-guard (150) / test 1387/1387 / build / audit:gate / audit:n1;
  `next start` + Playwright 390 px `pl-PL`: Black Start, demontaż ołów, połączenia elektryczne (krok poza kolejnością),
  porównanie technologii (0 i puste pole), audyt, prognozy, komunikacja BMS („inny”) — teksty widoczne, bez surowych kluczy.

## Resynchronizacja mapy wdrożenia + zduplikowane `id` (26.09.2026)

- **Zduplikowane `id`:** zadanie z 25.09 było już rozwiązane u źródła (`useId()` w `Pole`/`PoleSelect`, commit `f475302`),
  tylko wpis na liście nie dostał domknięcia. Potwierdzone skanem wszystkich 160 tras (stan domyślny + po dodaniu pozycji).
- **Dryf kolumny statusu w rejestrze (pułapka):** 13 wierszy miało „→ done” tylko w notatce, a w kolumnie statusu nadal
  `todo`/`blocked` (11× M3 z 25.09 i moje E2/E7 z 26.09). Każde liczenie po kolumnie zaniżało postęp. Zasada: przy zmianie
  statusu poprawiać **kolumnę** (aktualny stan) i dopisywać datę w notatce (historia) — jak w wierszu M6/E1.
- **Metryka mapy zmieniona z „wierszy done” na „ekrany docelowe”:** rejestr ma duplikaty między sekcjami (wzorce A–H,
  „po jednym ekranie”), więc wiersze zawyżały wynik (163 wiersze = 153 ekrany + 3 dodatkowe + 7 duplikatów). Mianowniki
  z podsumowań `Tresc_*`; M6 = 48 (20 + 2A 1 + 2C 26 + 2D 1), M12 = 43 (42 z `Tresc` + dawne 8.8 z samej Biblii), M13 = 2.
  Surowe liczenie: `pnpm rejestr:licz [moduł]` (`scripts/policz-rejestr.mjs`) — duplikaty i mianowniki nadal ręcznie.

## M6/E10 — Optymalizacja izolacji (26.09.2026)

- **Bez normy:** Rsi/Rse (PN-EN ISO 6946) nie są w repo, ale nie są potrzebne — dokładana warstwa jest oporem szeregowym,
  a 1/U obecnej przegrody już zawiera opory przejmowania: U' = 1/(1/U + d/λ). Pominięte łączniki mechaniczne i nieciągłości
  (założenie `IZOL-ZALOZENIE-WARSTWA-SZEREGOWA` — rzeczywiste U wyższe).
- **Oszczędność** z tego samego modelu miesięcznego co E1 (Σ max(0, θi − θm)·24·d); wymaga kompletu 12 miesięcy (część roku
  cicho zaniżałaby wynik → `INCOMPLETE`). Wynik w kWh ciepła, nie prądu (÷ COP — założenie).
- **🟡 „kolejny centymetr się nie zwraca”** — źródło nie daje progu; ocena tylko względem ceny ciepła wpisanej przez
  użytkownika (koszt krańcowy wariantu względem cieńszego wariantu tego samego materiału, tj. ta sama nazwa i λ).
- **Przykład źródła niespójny** (5000 zł / (300 kWh × 10 lat) = 1,67 zł/kWh, nie 0,20) — nieodtwarzany.
- **Pułapka testu przeglądarkowego:** `page.fill` na `input[type=number]` nie przyjmuje „0,5” (Playwright), w teście kropka.
- Następne w M6 wymagają decyzji: E8 (źródło: Σ m·c całego budynku; fizycznie pracuje warstwa wewnętrzna — PN-EN ISO 13786
  poza repo), E11 (🔴 „wysokie U i niskie g” bez progów liczbowych).

## M6/E8 — Pojemność cieplna budynku (26.09.2026)

- **Decyzja właściciela:** C = Σ ρ·A·d·c całych warstw (jak w źródle) + powietrze z kubatury E1, ze **stałym** ostrzeżeniem
  🟡 `POJC-CALA-MASA-ZAWYZA` (status zawsze `VALID_WITH_WARNINGS`): w dobowym wychładzaniu pracuje tylko warstwa wewnętrzna,
  więc τ i czas do zamarznięcia są zawyżone. PN-EN ISO 13786 właściciel dostarczy później — wtedy głębokość czynna
  (wpis 🔲 na liście).
- **Model:** jeden węzeł, C·dθ/dt = −H_zewn(θ − θe) − Σ H_j(θ − θj) → θ∞ = średnia ważona H, τ = C/H, wychładzanie
  wykładnicze. H z E1: Σ U·A przegród zewnętrznych + H_V; przegrody do gruntu/stref nieogrzewanych z ich stałą temperaturą.
- **Dane materiałowe** (ρ, c) tylko od użytkownika — źródło mówi „auto z Modułu 1”, ale M1 nie ma materiałów; brak tabeli
  w repo (nie wymyślane). Zakres sanity c 100–5000 J/(kg·K) łapie wpis w kJ.
- 🟡 źródła „podłogówka przy dużej bezwładności” bez progu — niewyzwalane; przykład C (18 kWh/K → 1 °C w 4 h) bez H i ΔT —
  nieodtwarzalny.
- **E11 odłożony** decyzją właściciela (progi 🔴 poda później).

## Moduł 11 (Montaż baterii) — opisy narzędzi AI, 20/20 kalkulatorów (26.09.2026)

- **Zakres.** Backlog z wpisu 20.09.2026 ("116 z 122 kalkulatorów bez opisu narzędzia AI",
  kolejność rolloutu 11→3→4→2→reszta) — Moduł 11 zamknięty jako pierwszy. Dodano 20 plików
  `lib/ai/tools/*-tool.ts` (Ścieżka A LiFePO4: 10, Ścieżka B kwasowo-ołowiowa: 10) i
  zarejestrowano w `lib/ai/pytaj-asystenta.ts` (import + tablica `NARZEDZIA`).
- **Rozbieżność liczby ekranów vs kalkulatorów (wyjaśniona, nie błąd):** Moduł 11 ma 23 ekrany
  (`docs/rejestr-pokrycia.md`), ale tylko 20 ma realny `calculator.ts` — trzy ekrany (A10
  `przechowywanie-recykling`, B11 `ratowanie-zasiarczenia`, B12 `przechowywanie-recykling-olow`)
  to Wzorzec C (czysta treść, bez funkcji liczącej, żadnego pola do zwalidowania) — świadomie
  pominięte w tym rollout-cie: rozdział 9 dotyczy narzędzi zwracających policzony wynik, a tu nie
  ma nic do policzenia (nie jest to luka wymagająca dopisania, tylko naturalna granica zakresu 9.3).
  Ekran B5 (`dobor-kabli-bezpiecznikow-olow`) ma osobne narzędzie, mimo że jest wzorcem "echo"
  Modułu 5 — wywołuje realną logikę domenową (`calculateDoborPrzekrojuKabla` +
  `calculateDoborBezpiecznikaRozlacznika`), więc kwalifikuje się jak każdy inny kalkulator.
- **Wzorzec 1:1 z istniejącymi narzędziami** (`pojemnosc-cieplna-tool.ts`, `mostki-termiczne-tool.ts`,
  `zloty-srodek-tool.ts`): `operationType: 'read'`, `requiresConfirmation: false`, handler zawsze
  deleguje do prawdziwego `calculateXxx` z `lib/core/modules/montaz-baterii/**`, ostrzeżenia/
  założenia przez `tekstyOstrzezen`/`tekstyZalozen` (i18n → PL). Dane bezpieczeństwa (napięcia
  ogniw, napięcie pakietu, gęstość elektrolitu, prąd zwarciowy, AIC bezpiecznika, docisk, rezystor
  pre-charge) opisane w `.describe()` jako "tylko od usera, nie zgaduj" — zgodnie z 9.1/9.2.
- **Weryfikacja:** `pnpm typecheck` (czysto), `pnpm lint` (0 błędów, 2 istniejące wcześniej
  ostrzeżenia `no-img-element` niezwiązane ze zmianą), `pnpm check:i18n-guard` (OK, 152 moduły),
  `pnpm test` (170 plików, 1408 testów — wszystkie przeszły, zero regresji), `pnpm build` (OK).
- **Następny w kolejności rolloutu:** Moduł 3.

## Moduł 3 (Instalacja PV) — opisy narzędzi AI, 12 nowych + 13 już istniejących (26.09.2026)

- **Zakres.** Kolejny krok rolloutu 11→3→4→2→reszta. Z 24 podkatalogów `lib/core/modules/pv/*` z
  realnym `calculator.ts`, 13 miało już narzędzie AI działające na prawdziwym `calculateXxx` tego
  ekranu (`kat-i-azymut`, `liczba-paneli`, `mikroinwertery-vs-centralny`, `mikropekniecia-termiczne`,
  `powloki-antyrefleksyjne`, `technologie-paneli`, `tracker-vs-staly`, `typ-montazu`,
  `warunki-nadmorskie-pyliste`, `wschod-zachod`, `zloty-srodek` — kilka z nich zarejestrowanych pod
  nazwą narzędzia z innego ekranu, np. `zloty-srodek-tool.ts` i `typ-montazu-tool.ts` importują też
  `eurokod-1/wiatr`, ale wywołują właściwe `calculateZlotySrodek`/`calculateDachPlaski` itd. —
  zweryfikowane treścią pliku, nie samą nazwą, jak w zadaniu). Dodano 12 nowych plików
  `lib/ai/tools/*-tool.ts`: `dopasowanie-tablicy-falownika`, `konfigurator-stringow`,
  `napor-wiatru`, `niedopasowanie-paneli`, `ochrona-stringow`, `panele-bifacjalne`, `ryzyko-pid`,
  `straty-okablowanie-dc`, `straty-zlaczki-mc4`, `stress-test-mppt`, `wplyw-temperatury`,
  `zacienienie-diody-bocznikujace` — zarejestrowane w `lib/ai/pytaj-asystenta.ts`.
- **Świadomie pominięty: `czystosc-i-snieg`.** Dane katalogowe (i18n modelu tekstowego wprost w
  polu, nie prosty `i18nKey`/`params`), tak samo jak `baterie/komunikacja-bms` i
  `baterie/porownanie-technologii` — udokumentowane jako poza zakresem migracji i18n już we
  wpisach z 19–26.09.2026 wyżej w tym pliku i w `docs/lista-do-zrobienia.md`; ten sam powód
  wyklucza go z tego rolloutu narzędzi AI (opisy narzędzia i tak musiałyby wyciągać gotowy tekst PL
  bez klucza i18n, co nie jest błędem tego ekranu, tylko jego świadomym stanem przejściowym).
  `eurokod-0`, `eurokod-1`, `typ-montazu` (ten ostatni ma już narzędzie, patrz wyżej) nie mają
  własnego `calculator.ts` — to funkcje pomocnicze/warianty wzorca reużywane przez inne ekrany, nie
  osobne ekrany kwalifikujące się do tego rolloutu wg treści zadania.
- **Wzorzec 1:1** z Modułu 11 (`montaz-mechaniczny-tool.ts` itd.): `operationType: 'read'`,
  `requiresConfirmation: false`, handler zawsze deleguje do prawdziwego `calculateXxx` z
  `lib/core/modules/pv/**`, ostrzeżenia/założenia przez `tekstyOstrzezen`/`tekstyZalozen`. Dane
  bezpieczeństwa/katalogowe (Voc/Vmp/Imp, β, Tmin, Isc, I_MOD_MAX_OCPR, rezystancja złączki/kabla,
  prędkość wiatru, procent uzysku bifacjalnego) opisane w `.describe()` jako dane usera, nie do
  zgadywania. `konfigurator-stringow-tool.ts` używa `z.discriminatedUnion` (wejście kalkulatora to
  unia trzech trybów: szereg/równolegle/mieszany). `straty-zlaczki-mc4-tool.ts` ma osobną nazwę
  narzędzia (`policz_straty_na_zlaczkach_mc4`) niż istniejący `zlacza-mc4-tool.ts` — to dwa różne
  kalkulatory w dwóch różnych modułach (`pv/straty-zlaczki-mc4` vs `okablowanie/zlacza-mc4`), nie
  duplikat.
- **Weryfikacja:** `pnpm typecheck` (czysto), `pnpm lint` (0 błędów, te same 2 istniejące wcześniej
  ostrzeżenia `no-img-element`, niezwiązane ze zmianą), `pnpm check:i18n-guard` (OK, 152 moduły),
  `pnpm test` (170 plików, 1408 testów — wszystkie przeszły, zero regresji), `pnpm build` (OK).
- **Następny w kolejności rolloutu:** Moduł 4.

## Moduł 4 (Magazyn energii / baterie) — opisy narzędzi AI (26.09.2026)

- Kontekst: rollout opisów narzędzi AI wg kolejności 11→3→4→2→reszta (wpis 20.09.2026). Moduł 4
  (`lib/core/modules/baterie/`) miał 0 istniejących narzędzi AI przed tą sesją (sprawdzone grep-em
  po treści importu `calculateXxx` z `modules/baterie`, nie tylko po nazwie pliku) — cały rollout
  tego modułu to nowe pliki.
- **32 podkatalogi w `lib/core/modules/baterie/`, z czego 29 dostało nowe narzędzie AI**:
  `chlodzenie-latem`, `cold-c-rate`, `cold-cranking-amps`, `detekcja-doziemienia`,
  `detekcja-zwarcia-efuse`, `dobor-bezpiecznika-dc`, `dobor-pojemnosci`, `grzalki-bms-mroz`,
  `hierarchia-ladowania`, `kalibracja-soc`, `koniec-ladowania`, `long-term-storage`,
  `mixing-rownolegle`, `modul-ev`, `moment-dokrecania-srub`, `napiecie-odciecia-a-zywotnosc`,
  `obwod-precharge`, `ochrona-wilgoc`, `oplacalnosc-magazynu`, `pobor-wlasny-bms`,
  `pozycjonowanie-ogniw`, `second-life`, `slabe-ogniwo`, `soh-per-ogniwo`,
  `starzenie-degradacja`, `symulacja-ladowania-rozladowania`, `symulacja-miesiaca-zachmurzenia`,
  `szyny-zbiorcze-miedzypakietowe`, `topologia-bms`, `vehicle-to-home`.
- **Pominięte (3):**
  - `matryca-alarmow-bms` — brak `calculator.ts` (Wzorzec C, czysta treść) — poza zakresem zadania.
  - `komunikacja-bms`, `porownanie-technologii` — dane katalogowe/nie-i18n, świadomie wyłączone z
    tego samego powodu co analogiczne wyłączenia z i18n (wpisy 19–26.09.2026 wyżej w tym pliku).
- **Zatrzymane na jednym pliku, do zrobienia osobno — `napiecie-systemowe` (Ekran 2):** kalkulator
  wielo-etapowy (Etapy A–H materiału źródłowego "Dobór napięcia systemu Off-Grid v3.0") — kreator
  odbiorników z analizą jednoczesności, echo doboru przekroju kabla z `okablowanie/dobor-przekroju-
  kabla` (typy `Material`/`SposobUlozenia`), trzy równoległe kosztorysy 12/24/48V z kilkunastoma
  cenami edytowalnymi, pułapka konwersji 24V→48V. Kształt wejścia/wyjścia jest znacznie bardziej
  złożony i zależny od typów innych modułów niż reszta wzorca Modułu 4 — zmapowanie 1:1 bez ryzyka
  pomyłki w danych elektrycznych/kosztorysowych wymaga osobnej, dedykowanej sesji, nie tego
  rollout-u. Zgodnie z zasadą zadania („jeśli kształt jest niejasny — zatrzymaj się na tym jednym
  pliku, opisz problem, idź dalej”) — reszta modułu zbudowana, ten jeden ekran czeka.
- **4 ekrany wcześniej opisywane w zadaniu jako „blocked/todo, cross-modułowe” — okazały się mieć
  już działający `calculator.ts`:** Symulacja czasu ładowania/rozładowania
  (`symulacja-ladowania-rozladowania`), Napięcie odcięcia a żywotność
  (`napiecie-odciecia-a-zywotnosc`), Hierarchia ładowania (`hierarchia-ladowania`), Symulacja
  miesiąca zachmurzenia (`symulacja-miesiaca-zachmurzenia`) — wszystkie cztery mają pełny, działający
  kalkulator (uproszczony wg deklaracji w komentarzach nagłówkowych, np. średnie moce zamiast
  pełnego profilu godzinowego z niebudowanych jeszcze Modułu 2/3, ale w pełni obliczalny z danych
  wejściowych usera). Zgodnie z dosłownym brzmieniem zadania („pomiń TYLKO jeśli nie mają jeszcze
  `calculator.ts`”) — zbudowane razem z resztą modułu, nie pominięte.
- **Wzorzec 1:1** z Modułów 11/3: `operationType: 'read'`, `requiresConfirmation: false`, handler
  zawsze deleguje do prawdziwego `calculateXxx` z `lib/core/modules/baterie/**`, ostrzeżenia/
  założenia przez `tekstyOstrzezen`/`tekstyZalozen`. Dane bezpieczeństwa (napięcia/prądy/rezystancje
  zmierzone, temperatury ogniw, AIC bezpiecznika, zdolność łączeniowa tranzystorów BMS, obecność
  zabezpieczeń przed doziemieniem) opisane w `.describe()` jako dane WYŁĄCZNIE od usera/pomiaru/BMS
  — model nigdy ich nie zgaduje. `hierarchia-ladowania-tool.ts` i `moment-dokrecania-srub-tool.ts`
  mają kalkulatory bez `unit`/liczbowego wzoru (klasyfikator dyskretny / checklista) — output nadal
  pełny `CalcResult` (status, ew. ostrzeżenia/założenia), zgodnie z kontraktem.
- **Weryfikacja:** `pnpm typecheck` (czysto), `pnpm lint` (0 błędów, te same 2 istniejące wcześniej
  ostrzeżenia `no-img-element`, niezwiązane ze zmianą), `pnpm check:i18n-guard` (OK, 152 moduły),
  `pnpm test` (170 plików, 1408 testów — wszystkie przeszły, zero regresji), `pnpm build` (OK).
- **Następny w kolejności rolloutu:** Moduł 2. `napiecie-systemowe` (Ekran 2, Moduł 4) zostaje jako
  jawny dług do domknięcia osobno.

## Moduł 2 (Zapotrzebowanie) — opisy narzędzi AI (26.09.2026)

Kolejność rolloutu 11→3→4→2→reszta (wpisy 20–26.09.2026 wyżej): po Module 4 zrobiony Moduł 2
(Zapotrzebowanie energetyczne). 16 z 17 podkatalogów `lib/core/modules/zapotrzebowanie/*` miało
`calculator.ts` — dla wszystkich 16 zbudowano nowe narzędzie AI (`lib/ai/tools/*-tool.ts`), żaden
ekran Modułu 2 nie miał wcześniej narzędzia (jedyny istniejący plik referencyjny modułu,
`kalkulatory-pomocnicze-tool.ts`, powstał w sesji pilotażowej i18n, nie w tym rolloucie):
`systemy-podtrzymania-zycia` (Ekran 1), `urzadzenia-zmienne` (Ekran 3), `liczba-domownikow`
(Ekran 4), `profil-astronomiczny` (Ekran 5, tylko część astronomiczna — profil godzinowy
świadomie nie zbudowany, patrz komentarz w `input.ts`), `sezonowosc` (Ekran 6), `dni-autonomii`
(Ekran 7), `moc-pozorna-cosfi` (Ekran 8, podpunkt 1 — prądy rozruchowe/współczynnik jednoczesności
poza zakresem), `pobor-wlasny-falownika` (Ekran 9), `sprawnosc-inwertera-niskie-obciazenie`
(Ekran 10), `przetwornice-dcdc` (Ekran 11), `load-shedding` (Ekran 12), `bufor-rozbudowe`
(Ekran 13), `architektura-fazowa` (Ekran 14 — bez werdyktu ok/uwaga, źródło nie podaje progu
liczbowego, opisane w `.description`), `kategorie-specjalne` (Ekran 15), `agregat-pradotworczy`
(Ekran 17), `bojler-cwu` (Ekran 2).

**Świadomie pominięty: cały `wampiry-energetyczne/`** (5 podmodułów: `automatyzacja`,
`katalog-urzadzen`, `pomiar-mocy-jalowej`, `rekomendacje-sprzetowe`, `symulacje-i-raporty` —
wszystkie mają `calculator.ts`) — zgodnie z jawnym poleceniem zadania: to osobna, znacznie
większa sesja (24 funkcje wg backlogu), nie rollout narzędzi AI dla prostego wzorca reszty
Modułu 2. Sprawdzony wpis z 19.09.2026 potwierdza, że to świadomie odłożony moduł zbiorczy — nie
odblokowany do dziś, więc pominięty w całości bez próby zmapowania.

Wzorzec 1:1 z Modułów 11/3/4: `operationType: 'read'`, `requiresConfirmation: false`, handler
zawsze deleguje do prawdziwego `calculateXxx` z `lib/core/modules/zapotrzebowanie/**`, ostrzeżenia/
założenia przez `tekstyOstrzezen`/`tekstyZalozen`. Dane, które źródło świadomie nie podaje jako
wartość domyślną (ΔT bojlera C.W.U., cos φ, sprawność przetwornicy/falownika/inwertera, granice
sezonu, moc "ogrzewanie" w Survival Core) opisane w `.describe()` jako WYŁĄCZNIE od usera — model
nigdy ich nie zgaduje. `dni-autonomii-tool.ts` i `profil-astronomiczny-tool.ts` mają pola opcjonalne
(wzorzec "echo"/podgląd) mapowane na `0`/`false` w handlerze, zgodnie z konwencją "0 = pominięte"
tych kalkulatorów.

Weryfikacja: `pnpm typecheck` (czysto), `pnpm lint` (0 błędów, te same 2 istniejące wcześniej
ostrzeżenia `no-img-element`, niezwiązane ze zmianą), `pnpm check:i18n-guard` (OK, 152 moduły),
`pnpm test` (170 plików, 1408 testów — wszystkie przeszły, zero regresji), `pnpm build` (OK).

**Następny w kolejności rolloutu:** reszta modułów spoza 11/3/4/2 wg backlogu. `napiecie-systemowe`
(Ekran 2, Moduł 4) i cały `wampiry-energetyczne` (Moduł 2) zostają jako jawny dług do domknięcia
osobno.

## Moduł 5 (Okablowanie) — opisy narzędzi AI (26.09.2026)

Pierwszy z "reszty" modułów po zakończeniu kolejki 11→3→4→2 (wpis wyżej). `lib/core/modules/okablowanie/`
ma 25 podkatalogów z `calculator.ts` (0 podkatalogów Wzorca C/informacyjnych bez `calculator.ts` w
tym module — inaczej niż sugerował ogólny backlog "reszty", tu wszystkie 25 ekranów mają jądro
obliczeniowe). 5 z 25 już miało narzędzie AI z wcześniejszych sesji (`zlacza-mc4`,
`przepust-powietrza`, `projekt-uziemienia`, `monitorowanie-izolacji-imd`, `normy-i-certyfikaty`) —
sprawdzone przez faktyczny import `calculateXxx` w treści pliku narzędzia, nie tylko po nazwie
(dwa inne pliki, `straty-zlaczki-mc4-tool.ts` i `sekwencja-montazu-tool.ts`, tylko wspominają
"okablowanie" w komentarzu/nazwie pola — nie importują niczego z tego modułu, sprawdzone i
odrzucone). Dla pozostałych 20 zbudowano nowe narzędzia (`lib/ai/tools/*-tool.ts`):
`analiza-zwarciowa` (Ekran 12), `dobor-bezpiecznika-rozlacznika` (Ekran 6), `dobor-izolacji-kabla`
(Ekran 28), `dobor-mocy-falownika` (Ekran 7), `dobor-przekroju-kabla` (Ekran 1, mega-Doradca z
tabelami PN-HD 60364-5-52), `glowna-szyna-wyrownawcza` (Ekran 10), `laczenie-cu-al` (Ekran 4),
`ochrona-odwrotna-polaryzacja` (Ekran 15), `ochrona-przed-dotykiem` (Ekran 17),
`ochrona-przed-gryzoniami` (Ekran 25), `ochrona-przepieciowa-spd` (Ekran 2),
`optymalizacja-trasy-kabla` (Ekran 26, wzorzec echo — TCO liczony realnymi stratami z
`dobor-przekroju-kabla`, nie osobnym wzorem), `oznakowanie-obwodow` (Ekran 20),
`peszle-koryta-rurki` (Ekran 24), `pomiary-powykonawcze` (Ekran 29), `puszki-polaczeniowe`
(Ekran 27), `string-box` (Ekran 22), `szyny-zbiorcze-polaczenia` (Ekran 3, tylko dolna sekcja E —
checklist momentów dokręcania, górna sekcja D dobór przekroju szyny świadomie niezbudowana w
jądrze), `uziemienie-funkcjonalne-ochronne` (Ekran 11), `wylaczniki-nadpradowe-dc` (Ekran 14),
`wylaczniki-rcd` (Ekran 16).

Wzorzec 1:1 z Modułów 11/3/4/2: `operationType: 'read'`, `requiresConfirmation: false`, handler
zawsze deleguje do prawdziwego `calculateXxx` z `lib/core/modules/okablowanie/**`, ostrzeżenia/
założenia przez `tekstyOstrzezen`/`tekstyZalozen`. Dane wysokiego ryzyka elektrycznego (napięcie/
rezystancja wewnętrzna baterii, Isc panelu, prąd zwarciowy, AIC zabezpieczeń, Voc zimowe stringu,
rezystancje/czasy zmierzone przy odbiorze) opisane w `.describe()` jako pochodzące WYŁĄCZNIE z
karty katalogowej/pomiaru/projektu instalacji — model nigdy ich nie zgaduje. Kalkulatory typu
checklist (`glowna-szyna-wyrownawcza`, `ochrona-przed-dotykiem`, `oznakowanie-obwodow`,
`szyny-zbiorcze-polaczenia`) i klasyfikatory bez wzoru liczbowego (`ochrona-odwrotna-polaryzacja`,
`ochrona-przed-gryzoniami`, `ochrona-przepieciowa-spd`, `peszle-koryta-rurki`,
`puszki-polaczeniowe`, `uziemienie-funkcjonalne-ochronne`, `wylaczniki-nadpradowe-dc`) mają
uproszczony output (bez pól, których źródłowy `calculator.ts` też nie ma), zgodnie z kontraktem
`AiToolDefinition` — nadal pełny status/ostrzeżenia gdzie kalkulator je zwraca.

Weryfikacja: `pnpm typecheck` (czysto), `pnpm lint` (0 błędów, te same 2 istniejące wcześniej
ostrzeżenia `no-img-element`, niezwiązane ze zmianą), `pnpm check:i18n-guard` (OK, 152 moduły),
`pnpm test` (170 plików, 1408 testów — wszystkie przeszły, zero regresji), `pnpm build` (OK),
`pnpm audit:gate` (OK, brak podatności high/critical).

**Następny w kolejności rolloutu:** Moduł 1 (Lokalizacja).

## Rollout opisów narzędzi AI — Moduł 1 (Lokalizacja), 26.09.2026

Sprawdzono `lib/core/modules/lokalizacja/*` (5 podkatalogów). Wynik: **0 nowych plików** —
Moduł 1 jest już w pełni pokryty albo świadomie poza zakresem, bez potrzeby żadnej zmiany kodu.

- `skaner-dzialki`, `analiza-zacienienia`, `orientacja-powierzchni` — narzędzia AI już istniały
  z sesji 24.09.2026 (`lib/ai/tools/skaner-dzialki-tool.ts`, `analiza-zacienienia-tool.ts`,
  `orientacja-powierzchni-tool.ts`), zweryfikowane treścią (realny import `calculateXxx` z
  odpowiedniego `calculator.ts`) i już zarejestrowane w `NARZEDZIA` (`lib/ai/pytaj-asystenta.ts`).
  Wzorzec 1:1 z resztą rolloutu, `analiza-zacienienia`/`orientacja-powierzchni` poprawnie
  pobierają 8760 rekordów PVGIS TMY po stronie serwera (handler), model dostaje tylko
  podsumowanie — nie zmieniano tego wzorca.
- `lokalizacja-i-klimat` (Ekran 1, "GPS i dane klimatyczne") — ma `calculator.ts`, ale bez
  jądra obliczeniowego: to ekran czysto infrastrukturalny (zapis współrzędnych/temperatury
  minimalnej wpisanych ręcznie przez użytkownika, `status: zapisano: boolean`, sam plik mówi
  wprost "Bez silnika obliczeniowego"). Świadomie pominięty — narzędzie AI nie miałoby nic do
  policzenia (user i tak podaje gotowe liczby), a 9.1–9.3 dotyczy sytuacji, gdy model inaczej
  policzyłby sam; tu nie ma nic do liczenia.
- `geometria-slonca` (`pozycja-slonca.ts`) — potwierdzone `grep`: to wewnętrzna biblioteka
  matematyczna (pozycja Słońca), reużywana przez `analiza-zacienienia`, `orientacja-powierzchni`
  i Moduł 3 (`wschod-zachod`, `kat-i-azymut`) — bez własnego ekranu/UI z sensownym wejściem od
  usera. Pominięta jako funkcja pomocnicza, nie osobny "ekran"; jej logika jest już pośrednio
  dostępna przez narzędzia AI modułów, które z niej korzystają.

Weryfikacja: `pnpm typecheck` (czysto), `pnpm lint` (te same 2 istniejące ostrzeżenia
`no-img-element`, niezwiązane), `pnpm check:i18n-guard` (OK, 152 moduły), `pnpm test` (170
plików, 1408 testów, zero regresji), `pnpm build` (OK).

**Następny w kolejności: Moduł 6 (Ogrzewanie).**

