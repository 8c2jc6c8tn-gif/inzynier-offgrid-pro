# 19 — Dane środowiskowe (pogoda, klimat, strefy normowe, dane agro)

Powiązane: [01 Architektura](01-architektura.md) · [02 Model danych](02-model-danych.md) · [03 Jądro obliczeniowe](03-jadro-obliczeniowe.md) · [05 Baza danych i offline-first](05-baza-danych-offline.md) · [06 API i sieć](06-api-i-siec.md) · [10 Testy](10-testy.md) · [14 Proces i pamięć](14-proces-i-pamiec.md)

Dotyczy danych o środowisku zewnętrznym, z których korzysta więcej niż jedna aplikacja rodziny: pogoda, klimat, nasłonecznienie, strefy obciążeń normowych, gleba, wegetacja, teren. Nie dotyczy danych wprowadzanych przez użytkownika ani własnej telemetrii aplikacji (czujniki użytkownika zostają w aplikacji, ten rozdział mówi tylko, jakie metadane muszą nieść, żeby dało się ich użyć — 19.6).

Źródło: wpisy U.4 z 06.10.2026 (inzynier-offgrid-pro — kontrakt danych pogodowych; inzynier-szkieletowy-pro — wspólna baza meteorologiczna, stan v2, D144/D154–D160 — **adnotacja 07.10.2026:** odczyt był nieaktualny, aktualny stan to schemat v3, patrz `docs/dane-srodowiskowe-integracja-szkieletowy.md`) oraz decyzja właściciela repo z 07.10.2026: jedna wspólna baza dla całej rodziny, projektowana tutaj, budowana w osobnym repo. Weryfikacja źródeł danych i licencji: `docs/dane-srodowiskowe-raport-zrodel.md` (tylko to repo, nie jest kopiowany do projektów — stan źródeł się starzeje, rozdział nie).

**Status rozdziału (07.10.2026): ✅ zaakceptowany przez właściciela repo (07.10.2026; wcześniej szkic do akceptacji).** [10.12.2026] Dopisano 19.15 (wyłączność bazy, migracja projektów); scalono 19.13 pkt 7a i 19.14 z gałęzi z 08.10.2026. Oznaczenia: ✅ ustalone, 🔎 do weryfikacji. Wartości liczbowe poszczególnych źródeł nie są częścią standardu — są w repo danych.

---

## 19.1. Zasada nadrzędna

Jedna wspólna baza referencyjna dla całej rodziny. Projekt nie buduje własnej bazy pogodowej ani klimatycznej, nie wpisuje wartości ręcznie i nie pobiera tych samych danych równolegle własnym kodem. Baza żyje w osobnym repo (`dane-srodowiskowe`), z potokiem skryptów, schematem i wydaniami; ten rozdział jest kontraktem i zbiorem zasad po stronie konsumenta.

[10.12.2026] ✅ DOPRECYZOWANO — decyzja właściciela repo: zasada jest **wyłączna i obejmuje migrację istniejących projektów** (nie tylko nowe funkcje) — patrz 19.15.

**Uzasadnienie:** bez wspólnej bazy każdy projekt odkrywa te same pułapki osobno (strefa czasowa, semantyka znacznika czasu, ciśnienie stacyjne kontra zredukowane, opad narastający, licencje) i buduje niezgodne schematy (wpisy U.4 offgrid i szkieletowego z 06.10.2026, niezależne od siebie).

## 19.2. Warstwy

Baza jest zbiorem **osobnych warstw** o wspólnym opisie pola (19.5). Warstwy mają niezależne wersje, źródła i licencje.

| Warstwa | Zawartość | Charakter |
|---|---|---|
| A. Lokalizacje | stacje, punkty na żądanie, współrzędne, wysokość n.p.m. | statyczna, wersjonowana |
| B. Klimatologia | normały miesięczne, rok typowy (TMY) godzinowy, stopniodni, lata rzeczywiste | statyczna, wersjonowana |
| C. Strefy normowe | strefy obciążenia śniegiem i wiatrem, strefy przemarzania, temperatury projektowe | statyczna, **osobna** od pomiarów (19.9) |
| D. Agro | gleba, susza, opady, przymrozki, ewapotranspiracja, wegetacja (NDVI) | mieszana |
| E. Obserwacje | pomiary stacji (szereg czasowy) | **nie w repo danych** — pobierane na żądanie [10.12.2026: adnotacja — obserwacje do obliczeń, zagregowane i z opóźnieniem tygodni lub miesięcy, są w bazie i odświeżane wydaniami (19.15 pkt 3); poza bazą zostają tylko dane bieżące, 19.15 pkt 6] |
| F. Prognozy | prognoza pogody i alerty | **efemeryczna, poza bazą** — tylko kontrakt i proxy (19.7) [10.12.2026: adnotacja — sposób dostarczania E i F do rozstrzygnięcia, 19.15 pkt 6] [10.12.2026, później: rozstrzygnięte — wspólna usługa pogodowa rodziny, 19.15 pkt 6] |

Do repo danych wchodzą wyłącznie warstwy A–D. Obserwacje i prognozy starzeją się w godzinach; wersjonowana baza nie jest dla nich miejscem.

## 19.3. Nośniki: JSON jako źródło prawdy, reszta jako artefakty ✅

1. **Źródło prawdy: JSON** zgodny ze schematem JSON Schema (`wersjaSchematu`, `wersjaDanych`). JSON da się przeglądać w PR i scalać w git; plik binarny nie — a projekty rodziny pracują wieloma sesjami równolegle.
2. **Artefakty budowane skryptem z JSON, nigdy edytowane ręcznie:**
   - **moduł TS / mały JSON dla konsumenta** — tylko pola i lokalizacje, które projekt zadeklarował (19.11); [07.10.2026] ✅ DOPISEK: moduł powstaje po stronie konsumenta, z **jednej wspólnej paczki** pobieranej przez wszystkie aplikacje tak samo (19.13); repo danych nie generuje modułów per projekt;
   - **SQLite / dump SQL / Parquet** — dystrybucja pełna: zapytania serwerowe (najbliższa stacja, statystyki), import do Postgresa (backend), analizy. Budowany powtarzalnie bajt w bajt; konflikt scalania pliku binarnego rozstrzyga się przebudową, nie ręcznie.
3. **SQL nie jest w ścieżce obliczeń aplikacji offline-first.** Rdzeń nie czyta bazy z platformy (01.1); dane wchodzą do silnika jako wygenerowany moduł. Powód: przeglądarkowy SQLite (WASM) to ciężar bez zysku przy danych rzędu dziesiątek KB, a pełne godzinowe lata (rząd 100 MB) w ogóle nie powinny trafić do paczki PWA.
4. Backend z Postgresem (np. farmer360) importuje warstwy A–D z wydania do tabel referencyjnych, a szeregi czasowe obserwacji trzyma w osobnej tabeli (np. Timescale) — poza wydaniem bazy.
5. **Skrypt generujący commitowane dane sprawdza wersję interpretera na starcie** [07.10.2026, źródło: inzynier-szkieletowy-pro, 06.10.2026]. Minimalna wersja jest w kodzie skryptu, nie tylko w README. Powód: ta sama przebudowa dała różnicę 0,1 K·d w 13 ze 124 serii stopniodni, bo od Pythona 3.12 `sum()` liczb zmiennoprzecinkowych jest kompensowany, a zaokrąglenie na granicy x,x5 przeniosło różnicę ostatniego bitu do danych. Walidacja porównuje przebudowę z plikami w repo: różnica jest błędem do wyjaśnienia, nie „szumem”.

## 19.4. Wydania i wersje ✅

- Wydanie = tag w repo danych + `CHECKSUMS` (SHA-256 każdego artefaktu) + `CHANGELOG-danych.md`.
- Konsument **przypina** `wersjaSchematu` i `wersjaDanych`; aktualizacja jest świadoma, nie automatyczna.
- **Zmiana wartości, która zmienia wyniki istniejących projektów użytkowników**, jest klasą „wpływ na wyniki” (przykład z wpisu szkieletowego: stopniodni 3600 → 4170 K·d zmieniły straty cieplne Warszawy o +15,8 %). Wymaga decyzji właściciela konsumenta i wpisu w jego rejestrze decyzji; nie przechodzi „po cichu” z aktualizacją danych.
- Oryginały źródeł przechowywane **bez zmian** (z SHA-256 i datą pobrania); każda liczba w bazie odtwarzalna z oryginału skryptem.

[18.10.2026] ✅ DOPISANO — dane i konsument w jednym repo, źródło: inzynier-szkieletowy-pro (U.4, wpis z 07.10.2026, D190), decyzja właściciela repo (wariant A). Powyższe wydanie z tagiem i osobne repo danych to wariant dla wielu konsumentów; **gdy konsument mieszka w tym samym repo co dane**, wydanie nadal wymaga `wersjaDanych`, `CHECKSUMS` (razem z wygenerowanym modułem konsumenta) i testu, że suma modułu zgadza się z wydaniem (19.11, ostatni punkt). Deklaracja konsumenta z przypiętą wersją wystarcza zamiast osobnego repo. W projekcie źródłowym walidator danych i test jednostkowy wykrywają ręczną edycję wygenerowanego modułu albo zapomniane przebudowanie po zmianie danych, a generator przerywa przy rozbieżności przypięcia. **Pułapka:** skrypty repo uruchamiane trybem izolowanym (`python3 -I`) nie widzą własnych modułów; tryb izolowany zostaje do czytania pobranych, nieufnych plików, nie do skryptów repo. Kodu walidatora i testu nie czytano; opis pochodzi z wpisu źródłowego.

## 19.5. Opis pola — obowiązkowy ✅

Każde pole warstw A–D niesie w schemacie: **jednostkę**, **wariant** (np. GHI/POA, ciśnienie stacyjne/zredukowane do poziomu morza, opad na przedział/narastający, średnia/porywy), **pochodzenie** (`pomiar` / `reanaliza` / `wyliczone: <wzór>` / `norma: <oznaczenie>`), **źródło**, **okres**, **znaczniki jakości** wydawcy (np. niepełny ciąg, stacja wysokogórska), **licencję i atrybucję** (19.10). Pole wyliczone jest sprawdzane testem round-trip względem wzoru w kodzie konsumenta (10).

**Zasada „brak ≠ 0”:** brak danych to jawny stan (`null` + powód), nigdy zero i nigdy wypełnienie (zgodne z 03: brak danych nie daje „zielonego”). Doba/miesiąc z niekompletnych rekordów = `null`, nie średnia z tego, co jest.

[18.10.2026] ✅ DOPRECYZOWANO — źródło: inzynier-szkieletowy-pro (U.4, wpis z 07.10.2026, D190), decyzja właściciela repo (wariant A). **Pole występujące tylko w jednym ze źródeł.** Gdy pole istnieje wyłącznie w jednym źródle (w projekcie źródłowym np. pola tylko MIIB i pole tylko PVGIS), wystarcza **strukturalna nieobecność pola** w rekordach drugiego źródła, jeśli (a) schemat jawnie zabrania tego pola w tych rekordach i (b) opis pola (19.5) podaje powód nieobecności (np. `brakDanych`). Nie wymaga to dopisywania `null` w każdym rekordzie drugiego źródła ani zmiany schematu i wszystkich plików bez zysku dla konsumenta. `null` + powód z zasady „brak ≠ 0” dotyczy braku wartości **w rekordzie, który to pole ma**. Konsument nie może odczytać nieobecnego pola jako zera: brak pola i `null` są dla niego tym samym stanem „brak danych”. Wpis źródłowy opisuje przypadek jednego projektu; nie sprawdzano, jak zapisują to inne paczki.

## 19.6. Czas, metadane źródła i import cudzych danych ✅

Plik albo strumień pogodowy (własna stacja użytkownika, import CSV, wysyłka z urządzenia) wolno zaimportować dopiero z kompletnym opisem; **metadanej nie zgadujemy** — import bez niej jest blokowany albo oznaczony 🟡 z jawnym założeniem:

1. **Legenda:** kolumny, nagłówek, separator pól i dziesiętny, znaczniki braku (`-999`, puste, `---`) → stan „brak”.
2. **Czas:** format, **strefa** (UTC / czas lokalny stały / z przestawianiem), **krok zapisu**, **semantyka znacznika** (odczyt chwilowy, średnia z przedziału, koniec przedziału). Błędna semantyka daje błąd energii o czynnik kroku; znacznik godzinowy PVGIS jest umowny i wymaga korekty o offset (przykład z offgrid, D22).
3. **Wariant i jednostka każdej wielkości** (19.5), wysokość czujnika, osłona radiacyjna (temperatura powietrza ≠ temperatura komponentu).
4. **Metadane stacji:** współrzędne, wysokość n.p.m.
5. Dane godzinowe w bazie są w **UTC**; doby (np. do stopniodni) liczone po dobie UTC — konsument, który liczy w czasie lokalnym, musi to uwzględnić 🔎.
6. **Kopia strony wydawcy zbioru** (nie tylko pliki danych) trafia do repo danych razem z datą pobrania. [07.10.2026] ✅ DODANO — źródło: szkieletowy 06.10.2026: znacznik jakości („-” przed nazwą stacji = typowy rok z niepełnego 30-letniego ciągu, „mogą być obarczone błędem”) istniał tylko na stronie HTML pod tabelą, a pliki danych go nie niosły — dwie stacje z ciągiem 11 i 14 lat były domyślne bez ostrzeżenia. Znaczniki jakości przenosimy do **metadanych rekordu** (nie tylko do opisu zbioru), żeby UI mógł je pokazać w miejscu wyboru rekordu (19.11).

## 19.7. Pomiar a prognoza; dostęp zewnętrzny ✅

- Kontrakt rozróżnia `pomiar` i `prognoza`; prognoza niesie **czas wydania, horyzont, krok i źródło**. Ekran nie pokazuje prognozy jako pomiaru ani odwrotnie.
- [10.12.2026] Adnotacja: punkt niżej dotyczy wyłącznie danych żywych (warstwy E i F). Dane referencyjne (A–D, w tym klimat punktu i TMY z PVGIS) aplikacja bierze tylko z wydania bazy, nie przez własne proxy do dostawcy — 19.15. Czy E i F zostają przy proxy w aplikacji, rozstrzyga 19.15 pkt 6. [10.12.2026, później: rozstrzygnięte — proxy tylko we wspólnej usłudze pogodowej rodziny, nie w aplikacji (19.15 pkt 6, wariant B)].
- Prognozy i obserwacje pobiera **serwerowy pośrednik** (proxy, 06): przeglądarka nie woła dostawcy bezpośrednio (CSP `connect-src 'self'`; niektórzy dostawcy wprost zabraniają wywołań z przeglądarki — PVGIS: AJAX niedozwolony, MET Norway: ruch przez pośrednika z cache). Kształt odpowiedzi i timeout dobiera się na **żywym zapytaniu próbnym**, nie z pamięci o dokumentacji (6.1).
- **Offline-first:** pobrane dane zapisuje projekt użytkownika; brak połączenia pokazuje ostatnie pobranie z datą („dane sprzed …”), nie błąd i nie pustkę.
- Wybór dostawcy prognozy jest decyzją produktu **po sprawdzeniu licencji w kontekście użycia komercyjnego** (raport źródeł); aplikacja freemium jest użyciem komercyjnym.

## 19.8. Słownik wielkości kanonicznych 🔎

Jedna nazwa, jedna jednostka, jawny wariant. Zbiór startowy (z `WIELKOSCI` w offgrid i pól bazy meteo w szkieletowym); rozszerzany w repo danych wersjonowaniem schematu.

| Wielkość | Jednostka | Warianty do jawnego wyboru |
|---|---|---|
| Nasłonecznienie | W/m² (moc), kWh/m² (suma) | pozioma całkowita/rozproszona/bezpośrednia; na płaszczyznę modułów (nachylenie, azymut); typ czujnika |
| Temperatura powietrza | °C | wysokość czujnika, osłona, temperatura punktu rosy osobno |
| Wilgotność względna | % | — |
| Wiatr | m/s | prędkość/kierunek (°); średnia/poryw; okres uśredniania; wysokość pomiaru |
| Ciśnienie | hPa | stacyjne / zredukowane do poziomu morza |
| Opad | mm | na przedział / narastający (od północy, od resetu) |
| Zachmurzenie | okta lub % | jednostka wprost |
| Śnieg | cm (pokrywa), mm (równoważnik wody) | — |
| Stopniodni | K·d | definicje A (Σ(20−θ) dla θ<15 °C) i B (Eurostat: Σ(18−θ) dla θ≤15 °C) obok siebie; konsument wybiera jawnie |

Wielkości agro (wilgotność gleby, ewapotranspiracja, wskaźnik wegetacji NDVI) — do opisania w repo danych przy pierwszym konsumencie 🔎; do tego czasu żaden projekt nie definiuje ich lokalnie na własną rękę.

## 19.9. Strefy normowe — osobna warstwa ✅/🔎

Obciążenia i parametry z norm (śnieg i wiatr wg PN-EN 1991, temperatury projektowe i przemarzanie) **nie pochodzą ze zbiorów pomiarowych** i nie wolno ich mieszać z pomiarami. Warstwa C:

1. Każda wartość niesie oznaczenie normy, **załącznika krajowego i jego wersji**, strefę i regułę zależności od wysokości (np. strefy śniegowe zależą od wysokości n.p.m.).
2. Dane stref mają **mapowanie strefa ← współrzędne/gmina** z tej samej, wskazanej podstawy (nie zgadywane z odległości).
3. 🔎 **Prawo autorskie do norm:** Polskie Normy są chronione, a reprodukcja niezmienionych fragmentów wymaga zezwolenia PKN (regulamin: zwolnienie przy przedruku do 5 % objętości normy; reprodukcja w sieci jest opłatna). Dopóki właściciel nie rozstrzygnie sposobu pozyskania wartości (zezwolenie, wartości liczbowe z odesłaniem do normy, własne opracowanie), warstwa C nie trafia do wydania publicznego poza projektami, które już mają legalny dostęp do tych norm — decyzja właściciela, nie wykonawcy. **Decyzja właściciela 07.10.2026:** wartości liczbowe wpisujemy **z odesłaniem do normy** (oznaczenie normy, załącznika krajowego i wersji przy każdej wartości), o ile jest to możliwe; zakres dopuszczalnego cytowania ocenia się per wartość przy pierwszym wypełnieniu warstwy 🔎 (prawa PKN — nie rozstrzygnięte; ryzyko przeniesione na etap wypełniania, nie na kształt schematu).
4. 🔎 **Strefa wybierana jako klasa: klasa z mapy, pas niepewności, reguła konserwatywna.** [07.10.2026] ✅ DODANO jako 🔎 — źródło: inzynier-szkieletowy-pro (U.4 07.10.2026, D181–D183, gałąź niescalona z `main`; odczyt tylko do odczytu). Gdy norma dopuszcza w pasie granicznym wartość średnią, a aplikacja wybiera **klasę**, a nie wartość: (a) pokaż klasę z mapy i jawny komunikat o sąsiedniej klasie oraz odległości do granicy, z zaznaczeniem, że odległość jest **szacunkiem z siatki** (w jednym przypadku komórka ok. 5,6 × 3,5 km); (b) szerokość pasa bierz **z normy** (tam 10 km), nie stałą z siatki (tam 15 km było niezgodne); (c) niepewność położenia (np. RMS georeferencji) przekładaj na regułę **„bardziej niekorzystna klasa”**; (d) klas, których dane nie rozdzielają, nie scalaj w jedną (zob. playbook źródeł, Krok 6 pkt 5).

> **[07.10.2026] Gdzie są normy źródłowe:** pełne teksty norm i opracowania, z których pochodzą strefy normowe, leżą w `docs/biblioteka-norm/` (w `new-app-standards`); spis, luki i status pozycji: `docs/katalog-zasobow-wspolnych.md`.

## 19.10. Licencja i atrybucja — przed udostępnieniem ✅

Każde źródło, warstwa i wydanie mają zapis: nazwa licencji, URL, **data sprawdzenia**, wymagana atrybucja (dosłowne brzmienie), użycie komercyjne (tak/nie/warunki), czy licencja wymaga tej samej licencji dla pochodnych (ShareAlike), limity techniczne. Zasady:

- Wydanie poza jedną aplikację nie powstaje, dopóki dla każdej warstwy pole `licencja` nie jest rozstrzygnięte (nie „niesprawdzone”). To odwraca dotychczasową praktykę jednego projektu (D155: „sprawdzenie niepotrzebne”) — dla bazy współdzielonej ryzyko dotyczy wszystkich. **Decyzja właściciela 07.10.2026:** rozstrzygnięcie licencji MIIB/IMGW/PVGIS jest **odroczone do dokończenia aplikacji**; do tego czasu pole `licencja` może mieć jawną wartość „nie sprawdzono” (tak jak w szkieletowym), a bramka z tego punktu obowiązuje **przed publicznym wydaniem aplikacji**, nie przed wewnętrzną współpracą rodziny nad wspólną bazą.
- Atrybucja jest wyświetlana użytkownikowi (stopka/„O danych”) w brzmieniu wymaganym przez źródło; dane przetworzone mają oznaczenie przetworzenia, jeśli źródło tego wymaga.
- **Aplikacje rodziny są użyciem komercyjnym** (freemium, rozdz. 12). Źródło ograniczone do „użytku prywatnego/niekomercyjnego” nie wchodzi do bazy bez pisemnej zgody albo płatnego planu.

## 19.11. Konsument ✅

- Projekt deklaruje w pliku (np. `meteo.konsument.json`) listę pól, warstw i lokalizacji, których używa; generator zwraca podzbiór jako moduł TS. Nie dodajemy martwych pól „na zapas” i nie rozdymamy paczki PWA offline. [07.10.2026] ✅ DOPISEK: filtr działa dopiero przy generowaniu modułu — do projektu wszyscy pobierają identyczną paczkę (19.13); deklaracja z nieistniejącym polem, lokalizacją lub źródłem jest błędem generatora, nie cichym pominięciem.
- Wybór źródła (np. dwa zbiory obok siebie) jest jawny dla użytkownika, a wynik niesie informację, które źródło użyto. Zbiory nie są mieszane po cichu; przy rozbieżności wartości (różne okresy i metody) aplikacja nie rozstrzyga sama, która jest „prawdziwsza”.
- Znacznik jakości wydawcy (niepełny ciąg pomiarowy, stacja wysokogórska) jest **przenoszony do użytkownika** jako ostrzeżenie (z propozycją najbliższych stacji pełnych), nie ukrywany i nie podmieniany automatycznie.
- **TMY składany z miesięcy różnych lat** (PVGIS TMY, typowe lata) nie jest ciągłym przebiegiem roku: reguła metody miesięcznej typu „start od pierwszego miesiąca z kondensacją po miesiącu bez” (ISO 13788) trafia na łagodny miesiąc w środku zimy i daje fałszywy wynik (w opisanym przypadku „kondensat nie odparowuje, 301 g/m²” dla przegrody, która wysycha w maju). 🔎 Reguły „pierwszy miesiąc spełniający warunek” testuj na danych o przebiegu niemonotonicznym; start cyklu liczony po **najdłuższej serii miesięcy bez kondensacji**, oznaczony jako interpretacja. [07.10.2026] ✅ DODANO — źródło: szkieletowy 05.10.2026.
- Test w konsumencie: zgodność wartości z wydaniem (checksum), zakresy fizyczne (RH 0–100 %), round-trip pól wyliczonych.

## 19.12. Zasięg i ograniczenia 🔎

Stan na 07.10.2026: istniejąca baza (szkieletowy, schemat v3; wcześniejsze „v2” = nieaktualny odczyt, adnotacja 07.10.2026) obejmuje wyłącznie Polskę (współrzędne ≈ 49–55° N, 14–24,2° E); rozszerzenie wymaga innych źródeł. Zależność od serwisów zewnętrznych (np. wersje API wyłączane przez dostawców) jest ryzykiem do monitorowania w repo danych, nie w konsumentach.

## 19.13. Jedna paczka, jeden sposób pobierania — dla wszystkich projektów ✅

[07.10.2026] Źródło: decyzja właściciela repo — jedna wspólna metoda dla obecnych i przyszłych projektów; dotychczasowy stan (szkieletowy z własnym `baza-meteo.ts` i skryptami, reszta projektów musiałaby się „dostrajać”) jest zastępowany. Wybrane warianty: kanał = GitHub Release + kopia w repo konsumenta; zakres = jeden plik dla wszystkich, filtr przy generowaniu modułu.

1. **Jedna paczka.** `srodowisko-<wersjaDanych>.json` (+ `.json.gz`, `manifest.json`, `CHECKSUMS`): warstwy A–D z 19.2 (lokalizacje, klimat miesięczny, opady, strefy normowe), opis każdego pola (19.5), źródła i stan licencji (19.10), `wersjaSchematu`, `wersjaDanych`. Bez danych godzinowych i SQLite (dystrybucja pełna, 19.3 pkt 2). Budowana skryptem w repo danych, powtarzalnie bajt w bajt (dwa przebiegi dają identyczne skróty). Rozmiar 0.1.0: ok. 1 MB, ok. 220 KB po gzipie; jeśli kolejne warstwy (agro) zmienią rząd wielkości, dzielimy na pliki **w tej samej obwiedni i tym samym kanale**, nie per projekt.
2. **Jeden kanał.** Wydanie = tag `vX.Y.Z` w repo danych → GitHub Release z assetami (workflow w repo danych). Konsument czyta najpierw `manifest.json`, pobiera paczkę, weryfikuje SHA-256 (plik `.gz` i rozpakowany). Prywatne repo → token **tylko do odczytu** (`DANE_SRODOWISKOWE_TOKEN`) w sekretach CI i środowiska sesji; nie w kodzie, nie w logu. [10.12.2026] Adnotacja: kanał przez GitHub Release zastąpiono kanałem przejściowym z pkt 8 (repo danych), a docelowo serwerem rodziny. Reszta punktu bez zmian: manifest, SHA-256 i token tylko do odczytu.
3. **Kopia w repo konsumenta (`vendor/dane-srodowiskowe/`, commitowana) + lock.** `dane-srodowiskowe.lock.json` przypina `wersjaDanych` i SHA-256 (19.4). Codzienny build i sesje AI nie potrzebują sieci ani tokenu; CI sprawdza, że `vendor/` zgadza się z lockiem. Zmiana wersji tylko świadomym poleceniem (`--zaktualizuj`), nigdy automatycznie; zmiana zmieniająca wyniki obliczeń to klasa „wpływ na wyniki” (19.4).
4. **Różnice między projektami tylko w deklaracji konsumenta** (`meteo.konsument.json`, 19.11): które lokalizacje, źródła, pola, czy strefy normowe. Generator modułu jest wspólny; odmawia, gdy paczka ma nieznany `wersjaSchematu` albo deklaracja wskazuje nieistniejące pole (brak zgadywania; brak danych w paczce = `null`, nie 0 — 19.5).
5. **Zakaz kanałów własnych.** Projekt nie buduje własnej bazy, formatu ani skryptu pobierającego (19.1), nie czyta `dane/` repo danych bezpośrednio i nie trzyma ręcznych kopii wartości. Odstępstwo wyłącznie jako świadomy wyjątek od reguły rodziny (GOD BOOK Y.2, rejestr w `docs/god-book/memory.md`), z inwentaryzacją downstream przed akceptacją (U.3).
6. **Nowy projekt: 4 kroki** (kopia narzędzi, token, pierwsze przypięcie, CI) — `docs/przyklady/dane-srodowiskowe/README.md`. Narzędzia referencyjne (`pobierz-dane-srodowiskowe.mjs`, `generuj-modul.mjs`, przykładowy `meteo.konsument.json` i lock) leżą tam; to dosłowny, przetestowany kod, nie szkielet.
7a. **Zbiory opcjonalne w tym samym wydaniu** [07.10.2026, decyzja właściciela]: oprócz rdzenia (`srodowisko-<wersja>.json`) wydanie zawiera od razu zbiory opcjonalne jako osobne pliki z tą samą `wersjaDanych` i w tym samym Release: `miejscowosci` (PRNG, nazwa → współrzędne), `strefy-mapa` i `strefy-klimatyczne` (siatki 0,05° stref wiatru/śniegu i temperatur I–V, orientacyjne), `klimat-siatka` (PVGIS TMY co 0,25°). Są wyliczone w `manifest.json` → `zbiory` (plik, SHA-256, rozmiar, źródła, `wersjaSchematu`); konsument pobiera tylko wskazane (`--zbiory`), lock przypina sumę każdego. Powód osobnych plików: PRNG to 3,4 MB (1,3 MB gz) — nie ma sensu ładować go do każdej paczki PWA. **Zakres repo danych to wyłącznie dane środowiskowe/pogodowe** (i geolokalizacja do ich użycia); zbiory o innym charakterze i rytmie zmian (taryfy, dotacje, kursy walut, stawki prawne, katalogi produktów) zostają w aplikacjach.
7. **Ewolucja.** Zmiana kształtu paczki = podbicie `wersjaSchematu` + wiersz w `AKTUALIZACJE.md` z receptą dla generatora; stare wydania zostają dostępne. Przed pierwszym wydaniem zewnętrznym obowiązuje bramka licencyjna z 19.10 (dziś `statusLicencji` paczki mówi wprost, że jest niezamknięta).
8. **Kanał przejściowy: repo danych, a docelowo serwer rodziny** [10.12.2026, decyzja właściciela repo: „Na razie niech pobierają z repo, potem jak będzie serwer, to będą z serwera pobierać paczki, które im potrzebne.”]
   - **Teraz.** Wydanie to katalog `wydania/<wersjaDanych>/` na osobnej gałęzi `wydania` repo danych. Katalog zawiera wynik `zbuduj_paczke.py --sprawdz` (paczkę, zbiory opcjonalne, `manifest.json`, `CHECKSUMS`, moduł TS), a kafelki (19.14) w podkatalogu `kafelki/`. Publikuje je wyłącznie repo danych, skryptem, nigdy ręcznie. Stare wersje zostają. Gałąź jest osobna, bo kafelki to setki MB i nie powinny obciążać `main`.
   - **Aplikacja** pobiera pliki skryptem ze standardu przez API zawartości repo, tokenem tylko do odczytu. Weryfikuje SHA-256 z `manifest.json`, zapisuje do `vendor/dane-srodowiskowe/` i przypina w locku. Pkt 3–5 obowiązują bez zmian. Czyta wyłącznie `wydania/`, nigdy `dane/` (pkt 5).
   - **Tylko przy budowie, w CI i w sesji, nigdy w przeglądarce**, bo token nie może trafić do klienta. Zbiór kafelków, którego aplikacja potrzebuje, trafia do `vendor/` w całości lub dla wymaganego obszaru. Przykładowo kafelki klimatu punktu to ok. 6 tys. plików po ok. 0,7 KB. Pobieranie pojedynczych kafelków na żądanie użytkownika czeka na serwer.
   - **Docelowo serwer rodziny** wystawia te same pliki w tym samym układzie katalogów i z tym samym manifestem, a aplikacja pobiera z niego tylko potrzebne paczki i kafelki. Przejście oznacza zmianę adresu w skrypcie pobierającym, bez zmiany formatu, locka i deklaracji konsumenta.
   - 🔎 Otwarte: (a) skrypt publikujący i rytm publikacji w repo danych; (b) przyrost repo (każda wersja kafelków to setki MB): publikować kafelki tylko przy zmianie albo przez Git LFS, decyzja sesji nad repo danych za zgodą właściciela; (c) narzędzie konsumenta do kafelków (dziś obsługuje paczkę i zbiory opcjonalne); (d) projekt serwera, który może być tą samą usługą co z 19.15 pkt 6; (e) ścieżka HTTP nie była jeszcze sprawdzona na żywej gałęzi `wydania`, bo ta jeszcze nie istnieje. Sprawdzono tylko kształt API na istniejącym pliku.

**Stan (07.10.2026):** kod po stronie repo danych (`skrypty/zbuduj_paczke.py`, `wersja.json`, `schemat/paczka.schema.json`, `.github/workflows/wydanie.yml`) leży na gałęzi `claude/env-data-repos-1t8k77` tamtego repo do czasu jej scalenia. 🔎 ścieżka HTTP (Release API prywatnego repo + pobranie assetu) **nie była sprawdzona na żywym GitHubie** — pierwszy tag wydania jest jej testem; [07.10.2026, później] `waliduj.py` i `zbuduj_ts.py` odsprzężone od konsumenta: wydanie zawiera samodzielny moduł TS `baza-meteo-<wersja>.ts` (typy w pliku, wpis `modulTs` w manifeście; `tsc --strict` OK, 62/62 lokalizacji zgodne z paczką) — do sprawdzenia w jednym konsumencie. pozostałe elementy (budowa powtarzalna, weryfikacja sum, wykrycie podmiany, generator, `tsc --strict`) sprawdzone lokalnie na paczce 0.1.0. 🔎 Przełączenie `inzynier-szkieletowy-pro` z własnego `baza-meteo.ts` na wspólną paczkę — wymaga osobnej zgody właściciela na edycję tamtego repo (test zerowej różnicy: wartości z paczki muszą dać `baza-meteo.ts` bez zmian).

## 19.14. Dane dużej objętości: tryb kafelkowy obok jednej paczki 🔎

[08.10.2026] Źródło: decyzja właściciela repo („Zrób tak”) po zebraniu ERA5/ERA5-Land w repo danych. Uzupełnia 19.13 (nie zastępuje): paczka z 19.13 zostaje jedynym kanałem dla warstw A–D; ten punkt dotyczy wyłącznie danych, których pełna objętość przekracza to, czego potrzebuje jeden użytkownik.

1. **Kiedy.** Zbiór jest gridowy lub jego pełny zakres to rząd megabajtów i więcej (ERA5 dla Polski: ok. 26–28 MB po gzipie), a konsument potrzebuje jednego punktu (ok. 6–7 KB wszystkich zmiennych i okresów). Wtedy repo danych buduje obok paczki **kafelki**: jeden mały plik JSON na komórkę siatki, zamiast dopychać zbiór do paczki PWA (19.3 pkt 3).
2. **Układ i adresowanie.** `indeks.json` (siatki, okresy, opis zmiennych, atrybucja, `wersjaDanych`, `statusLicencji`), `<zbiór>/<iy>_<ix>.json`, `manifest.json` (SHA-256 i rozmiar każdego pliku). `iy = round(lat/krok)`, `ix = round(lon/krok)` — klient liczy nazwę pliku sam. Komórka bez danych nie ma pliku; zmienna bez kompletu miesięcy jest pominięta (brak ≠ 0, 19.5).
3. **Klient** pobiera komórki wokół swojej lokalizacji (4 dla interpolacji dwuliniowej), weryfikuje SHA-256 z `manifest.json`, zapisuje lokalnie (IndexedDB w PWA offline-first, 05) i działa bez sieci. Hosting statyczny, bez backendu.
4. **Budowa** skryptem z danych zagregowanych, powtarzalnie bajt w bajt (dwa przebiegi — identyczne skróty, jak w 19.13 pkt 1); kafelków nie edytuje się ręcznie (19.3 pkt 2). Wersja kafelków = `wersjaDanych` wydania; zmiana kształtu kafelka = podbicie `wersjaSchematu` + wiersz w `AKTUALIZACJE.md`.
5. **Model, nie pomiar (19.7).** Wartości reanaliz (ERA5) niosą oznaczenie „model”; aplikacja pokazuje obok najbliższą stację pomiarową, jeśli taka jest w bazie. Średnie miesięczne składowych wiatru nie służą do wartości charakterystycznych wg PN-EN 1991-1-4 — te wynikają ze stref normowych (19.9) i maksimów, nie ze średnich.
6. **Pewność okresów.** Okres sprzed ery satelitarnej (ERA5 1950–1978) jest oznaczony jako mniej pewny i nie służy do norm; okres liczony jest tylko przy komplecie lat.
7. **Stan (08.10.2026):** wzorcowa implementacja — `skrypty/zbuduj_kafelki.py` w `dane-srodowiskowe` (7119 plików, kafelek ok. 6,5 KB gz, 4 kafelki ok. 26 KB gz). 🔎 Strona klienta (pobieranie, cache IndexedDB, interpolacja) nie jest jeszcze wdrożona w żadnym konsumencie; kafelki nie obejmują jeszcze ekstremów dobowych. Wydanie kafelków jak paczki podlega bramce licencyjnej z 19.10.

## 19.15. Wyłączność wspólnej bazy: aplikacje bez własnych źródeł ✅ (pkt 5: 🔎; pkt 6: kierunek ✅, usługa dopiero przy realnej potrzebie 🔎)

[10.12.2026] Źródło: decyzja właściciela repo: „Wszystkie apki muszą brać dane wyłącznie z naszych baz z dane środowiskowe, muszą zrezygnować ze swoich dotychczasowych baz i miejsc gdzie biorą dane. Więc system musi działać z naszej jednej dopracowanej odświeżanej bazy.” Wzmacnia 19.1 i 19.13 pkt 5. Rozszerza je na projekty, które już mają własne źródła.

1. **Jedno źródło.** Każda dana środowiskowa używana przez aplikację rodziny pochodzi wyłącznie z wydania repo `dane-srodowiskowe`: paczki (19.13), zbiorów opcjonalnych (19.13 pkt 7a) albo kafelków (19.14). Dotyczy to klimatu, stopniodni, nasłonecznienia i uzysku PV, opadów, śniegu, wiatru, stref normowych, wysokości n.p.m., miejscowości i danych agro. W aplikacji **nie wolno**:
   - trzymać plików danych poza `vendor/dane-srodowiskowe/`;
   - utrzymywać własnej bazy danych referencyjnych (SQLite, tabela w Supabase/Postgresie wypełniana spoza wydania; import wydania wg 19.3 pkt 4 jest dozwolony);
   - mieć własnego skryptu pobierającego;
   - wołać dostawcy danych referencyjnych (PVGIS, Open-Meteo, IMGW, Copernicus) bezpośrednio ani przez własne proxy API aplikacji;
   - kazać użytkownikowi ręcznie wpisywać wartość, którą baza ma (strefa śniegowa, stopniodnie). Użytkownik może ją świadomie **nadpisać**. Wtedy jest to dana użytkownika, jawnie oznaczona w wyniku (19.11).
2. **Brak w bazie oznacza zgłoszenie do bazy, nie obejście.** Gdy aplikacji brakuje pola, punktu, rozdzielczości albo zbioru, projekt zgłasza to w repo danych (`zgloszenia/` albo jego `docs/wklad-do-standardu.md`). Repo danych dodaje te dane w kolejnym wydaniu. Do tego czasu funkcja pokazuje „brak danych” (`null`, 19.5) albo używa wartości wpisanej przez użytkownika z oznaczeniem. Nie sięga do własnego źródła.
3. **Odświeżanie.** Bazę odświeża repo danych kolejnymi wydaniami (`wersjaDanych`, `CHANGELOG-danych.md`). Aplikacja przechodzi na nowe wydanie świadomie, przez lock (19.4, 19.13 pkt 3). Zmiana wartości wpływająca na wyniki wymaga decyzji właściciela konsumenta (19.4).
   [10.12.2026, później] ✅ DOPRECYZOWANO — słowa właściciela repo: „chodziło o dane pogodowe dla obliczeń, które i tak są z tygodniowym i nawet miesięcznym opóźnieniem. Ale pobierać ich z naszej bazy, co będzie co jakiś czas aktualizowana.” **Dane pogodowe do obliczeń, także z ostatnich tygodni i miesięcy, są częścią bazy, a nie danymi żywymi.** Należą do nich np. pomiary IMGW i reanaliza ERA5 zagregowane do doby lub miesiąca. Repo danych dopisuje nowe okresy w regularnej aktualizacji; w jego planie jest rutyna tygodniowa (`dane-srodowiskowe`, `docs/przekazanie-prac.md`). Aplikacja dostaje je z kolejnym wydaniem. Nie pobiera ich sama od dostawcy i nie robi tego przez usługę z pkt 6. 🔎 Rytm wydań dla konsumentów (każda aktualizacja tygodniowa czy zbiorczo, np. raz w miesiącu) ustala repo danych za zgodą właściciela.
4. **Migracja istniejących projektów to dług do spłacenia, a nie wyjątek.** Własne źródło istniejące przed 10.12.2026 nie jest odstępstwem Y.2. Każdy projekt z takim źródłem prowadzi na liście zadań wpis „migracja na `dane-srodowiskowe`” z czterema krokami: (a) inwentarz własnych źródeł; (b) zamiennik w wydaniu albo zgłoszenie brakującego zbioru; (c) test zgodności wartości (różnica = klasa „wpływ na wyniki”, 19.4); (d) usunięcie własnego źródła z adnotacją z datą, bez kasowania historii decyzji. Edycja repo projektu wymaga osobnej zgody właściciela. Stan wyjściowy jest w tabeli niżej.
5. 🔎 **Strażnik w CI konsumenta** (do wdrożenia razem z migracją). Skrypt sprawdza, że w kodzie aplikacji nie ma adresów dostawców danych referencyjnych (np. `re.jrc.ec.europa.eu`, `open-meteo.com`, `danepubliczne.imgw.pl`, `cds.climate.copernicus.eu`). Sprawdza też, że pliki danych środowiskowych są tylko w `vendor/dane-srodowiskowe/`. Wyjątki dotyczą wyłącznie warstw E i F i wynikają z decyzji z pkt 6.
6. 🔎 **Do decyzji właściciela: dane żywe (warstwy E obserwacje i F prognozy).** Wersjonowana paczka nie nadaje się do danych starzejących się w godziny (19.2). Pkt 1 nie pozwala jednak każdej aplikacji mieć własnego połączenia. Warianty:
   - (A) repo danych publikuje odświeżany kanał, np. workflow co N godzin z plikiem prognozy w tym samym kanale i z sumą kontrolną;
   - (B) jedna wspólna usługa pośrednicząca rodziny z jednym kontraktem (jak łącznik z rozdz. 20);
   - (C) świadomy wyjątek: prognoza przez wspólny moduł z `docs/przyklady/`, identyczny we wszystkich aplikacjach.

   Do czasu decyzji istniejące prognozy w projektach zostają, ale się ich nie rozbudowuje.

   **[10.12.2026] ✅ ROZSTRZYGNIĘTE — wariant B (decyzja właściciela repo): wspólna usługa pogodowa rodziny.** Warianty A i C zostają powyżej jako ślad rozważanych opcji.
   - **Jedno wejście do danych żywych.** Prognozy, alerty i bieżące obserwacje (warstwy E i F) aplikacje biorą wyłącznie z jednej małej usługi rodziny z jednym kontraktem. Usługa ma własny backend, niezależny od backendów aplikacji, w regionie UE (jak łącznik, 20.1). Aplikacja nie woła dostawcy pogody ani własnego proxy do niego. Dotychczasowy punkt 19.7 „proxy w aplikacji” zastępuje proxy we wspólnej usłudze.
   - **Kontrakt.** Odpowiedź spełnia 19.7, czyli rozróżnia pomiar i prognozę i podaje czas wydania, horyzont, krok oraz źródło. Spełnia też 19.5 (jednostka, pochodzenie, brak ≠ 0) i niesie atrybucję dostawcy. Kontrakt jest wersjonowany jako JSON Schema obok schematu paczki w repo `dane-srodowiskowe`. Zmiana kształtu = nowa wersja kontraktu + wiersz w `AKTUALIZACJE.md`.
   - **Po stronie usługi:** wybór dostawców i ich licencji komercyjnej (19.7, 19.10), wspólny cache (jedno zapytanie do dostawcy obsługuje wszystkie aplikacje), limity dostawców, monitoring, zmiana dostawcy bez zmian w aplikacjach.
   - **Prywatność.** Usługa dostaje tylko współrzędne zaokrąglone do komórki siatki dostawcy i nie zna tożsamości użytkownika. Nie zapisuje lokalizacji w logach.
   - **Offline-first.** Bez zmian względem 19.7: aplikacja zapisuje ostatnią odpowiedź z datą i bez sieci pokazuje „dane sprzed …”.
   - **Strażnik CI (pkt 5).** Po wdrożeniu usługi wyjątki dla E i F znikają. Adresy dostawców pogody mogą wystąpić wyłącznie w kodzie usługi.
   - 🔎 **Do zaprojektowania przed wdrożeniem:** repo i stos usługi, hosting i koszt, uwierzytelnienie aplikacji wobec usługi (np. tokeny wystawców jak w 20.1 albo klucz aplikacji), dostawcy i ich licencje, czas życia cache, limity, ewentualna bramka premium (rozdz. 12).
   - **Do czasu wdrożenia** istniejące wywołania prognozy w projektach (szkieletowy `/api/pogoda`) zostają bez rozbudowy. Nowa funkcja potrzebująca prognozy (np. Farmer360) jest budowana od razu na kontrakcie usługi, z atrapą odpowiedzi w testach, i nie dostaje własnego połączenia z dostawcą.
   - [10.12.2026, później] **DOPRECYZOWANO zakres (słowa właściciela repo):** „Prognozę pogody aktualną — chyba jeden kanał albo każdy sam sprawdza w jakimś serwisie typu Google … nie wiem.” Usługa z tego punktu dotyczy **wyłącznie danych bieżących** (prognoza, alerty, „pogoda teraz”), których nie używa się do obliczeń. Prognoza nie jest priorytetem rodziny. **Usługi nie projektuje się, dopóki konkretna aplikacja nie potrzebuje prognozy w swojej funkcji.** Do tego czasu dopuszczalne jest też, że aplikacja nie pokazuje prognozy wcale i odsyła do zewnętrznego serwisu. Kierunek „jeden kanał dla wszystkich” obowiązuje, gdy taka potrzeba powstanie. 🔎 Czy w ogóle pokazywać prognozę w aplikacjach, rozstrzyga się przy pierwszej takiej potrzebie.

**Stan wyjściowy migracji (10.12.2026, świeże klony, tylko odczyt).** W chwili zapisu repo danych **nie ma żadnego wydania**: brak tagu i Release, `wersja.json` = 0.1.0 z 07.10.2026. Żaden projekt nie konsumuje więc paczki. Pierwsze wydanie jest warunkiem wstępnym kroku (b). Zamienniki oznaczone 🔎 trzeba sprawdzić w `manifest.json` wydania.

| Projekt | Własne źródło dziś | Zamiennik w bazie |
|---|---|---|
| inzynier-szkieletowy-pro | `dane/meteo/` (MIIB, PVGIS TMY, `meteo.sqlite`, `baza-meteo.ts`) | rdzeń paczki. Test zerowej różnicy przeszedł 07.10.2026 (bajt w bajt). Zgoda na przełączenie udzielona 07.10.2026. |
| | `dane/strefy/`, `public/dane/strefy-mapa.json`, `public/dane/strefy-klimatyczne.json` | strefy normowe rdzenia + zbiory `strefy-mapa`, `strefy-klimatyczne` (poprawka vb0 dla A > 300 m czeka na przekazanie) |
| | `public/dane/klimat-siatka.json` | zbiór `klimat-siatka` |
| | `dane/miejscowosci/`, `public/dane/miejscowosci.json` | zbiór `miejscowosci` |
| | `/api/klimat-punktu` (PVGIS TMY na żywo, D176) | `klimat-punktu` (ERA5-Land 0,1°, kafelki 19.14) i `klimat-siatka` do symulacji godzinowej 🔎 |
| | `/api/pogoda` (Open-Meteo, bieżąca pogoda) | warstwa F, pkt 6 (otwarte) [10.12.2026, później: wspólna usługa pogodowa rodziny, pkt 6 wariant B] |
| inzynier-offgrid-pro | `/api/pvgis/tmy` + zapis lokalny `offgrid.pvgis-tmy.v1` | `klimat-siatka` / `klimat-punktu` 🔎 (godzinowy TMY w punkcie; jeśli wydanie go nie niesie, zgłoszenie do bazy) |
| | `/api/pvgis/seriescalc` | `uzyski-pv` / `uzyski-pv-miasta` 🔎 |
| | strefy śniegu i wiatru oraz stopniodnie wpisywane ręcznie | strefy normowe + `strefy-mapa`; stopniodnie z rdzenia |
| | narzędzia konsumenta skopiowane 05.11.2026, bez `vendor/` i locka | pierwsze przypięcie po wydaniu |
| farmer360.io | brak kodu | od pierwszej funkcji wyłącznie baza. Warstwa D: ET0 już jest w repo danych; gleba, NDVI i przymrozki wymagają zgłoszeń do bazy. |
| zero-waste | nie używa danych środowiskowych | brak działań |
