# Raport dla sesji budującej łącza: co Offgrid bierze ze Szkieletowego i z „Danych środowiskowych”

Stan na 26.12.2026 (wersja programu 4.0.0). Autor: sesja nad Offgrid Pro, na polecenie właściciela („napisz dokładnie jakich danych o budynku potrzebujesz od Inżyniera Szkieletowego, jakie dane pogodowe i jak często — przekażę to sesji robiącej łącze”).

> **Raport jest w dwóch plikach (podział na prośbę właściciela, 26.12.2026, bo jeden był za duży na jedną wiadomość).**
> **Plik 1 z 2 (ten):** streszczenie dla właściciela, mapa przepływów i część A (dane o budynku ze Szkieletowego).
> **Plik 2 z 2:** `lacze-szkieletowy-i-dane-srodowiskowe-raport-2026-12-26-cz2-srodowisko-i-kontrakt.md` — część B (dane środowiskowe), B2 (paczka miejscowości), C (kontrakt serwer–serwer), D (decyzje i pytania), E (ściągawka nazw), F (co sprawdzone). Odwołania w streszczeniu do części B, B2, C, D, E, F prowadzą do pliku 2.


**Jak czytać ten raport.** Każde twierdzenie ma znacznik pewności:

- ✅ **KOD** — sprawdzone w kodzie tego repo (podana ścieżka). To jest fakt o Offgrid.
- 📄 **DOK** — wzięte z dokumentacji tego repo (standard 18, 19, 20, spec porównywarki, lista zadań), niezweryfikowane w kodzie drugiej strony.
- 🔎 **DO SPRAWDZENIA** — moje przypuszczenie albo coś, czego z tego repo nie da się sprawdzić (najczęściej: co umie Szkieletowy i co ma serwer „Dane środowiskowe”). Sesja budująca łącze musi to potwierdzić po tamtej stronie.
- ⛔ **DECYZJA WŁAŚCICIELA** — nie rozstrzygam sam.

**Czego nie robiłem:** nie czytałem repo Szkieletowego ani repo `dane-srodowiskowe` (poza zakresem tej sesji). Wszystko, co o nich piszę, pochodzi z dokumentów tego repo i jest tak oznaczone. Nie zmieniałem kodu aplikacji, to jest tylko raport.

---

## 0. Streszczenie dla właściciela (czytaj tylko to, jeśli jesteś na telefonie)

1. **Dane o budynku są potrzebne w dwóch etapach.** Etap 1 (ustalony 10.10.2026, wariant C) to „migawka sum”: współczynniki strat W/K, powierzchnia, kubatura, temperatura wewnątrz, z datą eksportu. Etap 2 to dane wejściowe (geometria, warstwy przegród, okna, wentylacja), z których Offgrid liczy sam. Na dziś **ani jeden, ani drugi eksport nie istnieje po stronie Szkieletowego**, a Offgrid nie ma importu. 📄
2. **Najważniejsze dla Offgrid są te pola:** `htrWK`, `hveWK`, `afM2`, `vM3`, `tWewnetrznaC`, współrzędne, a w Etapie 2 lista przegród z warstwami (grubość + λ), okna z U, krotność wymian powietrza i sprawność odzysku. Pełna lista z jednostkami i kto je zużywa jest w części A.
3. **Do PV z budynku brakuje jednej rzeczy, której nie ma w dotychczasowym szkicu:** orientacji budynku/połaci (azymut) i wymiarów połaci. Bez tego użytkownik dalej wpisuje je ręcznie. Czy Szkieletowy to w ogóle ma, nie wiem 🔎.
4. **Rozdzielnic i listy odbiorników nie żądamy.** Offgrid nie ma modułu, który zużywałby takie dane z budynku (granica D70: głębokie rozdzielnice idą do przyszłej apki „Elektryk Pro”). Szkieletowy nie ma bazy odbiorników. ✅ 📄
5. **Dane pogodowe, które Offgrid realnie zużywa dziś:** godzinowy rok typowy (promieniowanie GHI, DNI, DHI w W/m² i temperatura 2 m w °C, 8760 godzin), wieloletnie sumy dobowe promieniowania na płaszczyznę modułów (2005–2023), oraz — wpisywane dziś ręcznie — strefa śniegowa 1–5, strefa wiatrowa 1–3, strefa klimatyczna 1–5 (temperatura obliczeniowa), wysokość n.p.m., najniższa temperatura, głębokość przemarzania. ✅
6. **Brakuje w Offgrid i trzeba zbudować po jego stronie:** stopniodni (HDD) — dziś ich w kodzie nie ma; ogrzewanie liczy z miesięcznych średnich temperatur, Szkieletowy z HDD. To dwie różne metody, więc wyniki dla tego samego domu będą się różnić, jeśli tego nie ujednolicimy (część A.6). ✅ 📄
7. **Jak często:** rok typowy, strefy i klimat miesięczny pobiera się **raz na lokalizację projektu** i trzyma lokalnie (aplikacja działa offline). Odświeżenie tylko wtedy, gdy zmieni się `wersjaDanych` albo lokalizacja, i **tylko za zgodą użytkownika**, bo nowe dane zmieniają wyniki. Dane godzinowe „na żywo” i prognozy **nie są dziś potrzebne żadnemu ekranowi**. ✅ 📄
8. **Kontrakt (część C):** przeglądarka woła wyłącznie serwer Offgrid, serwer Offgrid woła serwer „Dane środowiskowe”. Cztery zapytania (a po założeniu o paczkach także manifest i części paczki, część B2.7): profil punktu (strefy, klimat, ekstrema, wysokość), rok typowy godzinowy, historia dobowa, wersja danych. Wersjonowanie `/v1`, kody błędów zgodne z dzisiejszym UI, `null` zamiast zera, odpowiedź zawsze z `wersjaDanych` i atrybucją.
9. **Założenie architektury od właściciela (26.12.2026, po pierwszej wersji raportu):** telefon trzyma offline **tylko paczkę dla wybranej miejscowości** (czasem kilku, do porównań), bo cała baza to ponad 10 GB. Duże obliczenia i korekty robi serwer i przygotowuje gotowe paczki. Opis w nowej części **B2**: zawartość paczki, szacunek rozmiaru (kilkadziesiąt do ok. 200 KB po kompresji zamiast dzisiejszych 1,3 MB), wersjonowanie, pobieranie, wiele miejscowości, tryb offline, korekty serwera.
10. **Decyzje czekają na Ciebie** (dziesięć w części D, D8–D10 dodane po założeniu o paczkach, a ustalone już są: liczba miejscowości w D10 (do 5) i D4 (baza tylko podpowiada najniższą temperaturę); cztery najważniejsze): (a) co z użytkownikami poza Polską, bo baza pokrywa dziś tylko Polskę, a Offgrid pozwala wybrać 30 krajów; (b) czy zmiana źródła danych (PVGIS → baza rodziny) jest „zmianą wyników” i wymaga Twojej zgody, bo liczby się przesuną; (c) czy serwer Offgrid może trzymać własną kopię odpowiedzi (standard 19.15 zabrania własnej bazy referencyjnej); (d) ✅ ustalone: najniższą temperaturę baza tylko **podpowiada**, a wpisuje i zatwierdza użytkownik (tak jest dziś, „nie zgaduj”).

---

## 1. Mapa przepływów

```
 Inżynier Szkieletowy ──(koperta 18.16: plik dziś, łącznik z rozdz. 20 później)──► Offgrid (klient)
        │  niesie: dane budynku + WSPÓŁRZĘDNE + wersjaPaczkiSrodowiskowej (NIE niesie pogody ani stref)
        ▼
 Dane środowiskowe (serwer) ◄──── serwer Offgrid (/api/srodowisko/*) ◄──── przeglądarka / PWA Offgrid
        wszystkie dane pogodowe, strefy normowe, klimat       (jedyny punkt styku, CSP connect-src 'self')
```

- Budynek i pogoda to **dwa osobne strumienie** (18.16 pkt 6, 20.10: dane środowiskowe nie jadą kopertą ani łącznikiem). 📄
- Szkieletowy i Offgrid muszą liczyć na **tej samej wersji danych środowiskowych**, bo inaczej ten sam dom da dwa różne wyniki. Dlatego koperta niesie `wersjaPaczkiSrodowiskowej`, a Offgrid porównuje ją ze swoją i ostrzega o różnicy (18.16 pkt 1, 19.4). 📄
- Dziś w Offgrid przeglądarka woła `/api/pvgis/tmy` i `/api/pvgis/seriescalc`, a serwer Offgrid woła PVGIS (`lib/adapters/pvgis/*`, `app/api/pvgis/*`). To jest wzorzec, który zastąpi nowy adapter. ✅

---

# CZĘŚĆ A. Dane o budynku ze Szkieletowego

## A.1 Zasady, które już obowiązują

- **Transfer = plik z kopertą** (18.15, 18.16): nagłówek `schemat`, `wersjaSchematu` (liczba całkowita), `rodzajDanych` (`dane-wejsciowe` albo `migawka-wynikow`), `zrodlo{aplikacja, wersjaAplikacji}`, `wyeksportowano` (ISO 8601 ze strefą), `projekt{id, nazwa}`, `wersjaPaczkiSrodowiskowej`, `sumaKontrolna` (SHA-256 kanonicznego JSON pola `dane`). 📄
- **Ładunek `dane`:** same liczby, identyfikatory i kody, **bez tekstów dla człowieka**; jednostka w nazwie klucza (`htrWK`, `afM2`, `grubosc_mm` albo `gruboscMm`); `null` = nie wpisano, `0` = zero; liczby są liczbami. 📄
- **Import w Offgrid:** odmawia przy wyższej `wersjaSchematu`, migruje starsze, ignoruje nieznane pola, odrzuca brak wymaganych, waliduje schematem (Zod / JSON Schema) **przed** użyciem, pokazuje podgląd i prosi o zgodę, nic nie trafia do projektu bez zgody. 📄
- **Jednorazowa kopia, nie synchronizacja** (18.15 reguła 3). Po zmianie domu w Szkieletowym użytkownik importuje ponownie. UI pokazuje „stan na <data>”. 📄
- **Decyzja właściciela z 10.10.2026 (wariant C):** Etap 1 = migawka sum (świadomy wyjątek od „tylko Seed”), Etap 2 = dane wejściowe, gdy silnik mostków w Szkieletowym będzie zweryfikowany. Wyjątek musi spełnić warunki 1–6 z 18.15 (rodzaj danych jawnie, data i wersja, dziedziczony status, oznaczenie „cudze”, brak synchronizacji zwrotnej, wygaszenie wyjątku zapisane w rejestrze decyzji). 📄
- **Stan wykonania:** w Offgrid **nie ma żadnego kodu importu** (✅ grep po `lib/`, `app/`: brak schematu, brak ekranu importu; istnieje tylko import CSV telemetrii i własny katalog paneli). W repo nie ma też `docs/schematy-transferu/` (to katalog z `new-app-standards`, niewniesiony celowo, `docs/memory.md`). Schemat `budynek-sumy-strat` v1 wg rozdziału 18.16 istnieje jako „roboczy 🔎” w `new-app-standards`; tutaj znam go tylko z opisu w spec 37.7. 📄 🔎

## A.2 Co Offgrid zużywa z danych budynku (to jest lista „po co”)

Poniżej wszystkie moduły, które przyjmują cechy budynku. Tylko to, co tu jest, ma sens żądać. Pola „skąd dziś” opisują, jak użytkownik podaje je ręcznie.

| # | Moduł / ekran (kod) | Pola wejściowe o budynku (nazwy z kodu) | Skąd dziś | Czy może przyjść ze Szkieletowego |
|---|---|---|---|---|
| 1 | M6/E1 „Straty ciepła” `lib/core/modules/ogrzewanie/obciazenie-cieplne` (v1.3.0), szkic `lib/ogrzewanie/draft-obciazenia-cieplnego.ts` ✅ | `przegrody[]`: `nazwa`, `powierzchniaM2`, `uWM2K` **albo** `warstwy[]` (`nazwa`, `gruboscMm`, `lambdaWmK` **albo** `oporM2KW`) + `kierunekStrumienia` (`w-gore` dach / `poziomo` ściana / `w-dol` podłoga), `zewnetrzna` (bool), `temperaturaPoDrugiejStronieC`; otwory (`nazwa`, `powierzchniaM2`, `uWM2K`); `temperaturaWewnetrznaC`; `kubaturaM3`; `wymianyPowietrzaNaH`; `sprawnoscOdzyskuPct` | ręcznie; biblioteka materiałów `lib/core/dane/materialy-przegrod` (λ skopiowane ze Szkieletowego) | **TAK, Etap 2** (Seed). To główny odbiorca. |
| 2 | `ogrzewanie/maly-obiekt-bilans-ciepla` (kamper, altana/ROD, garaż) ✅ | `dlugoscM`, `szerokoscM`, `wysokoscM`, `uScianWM2K`, `uDachuWM2K`, `uPodlogiWM2K`, `podlogaNadPowietrzem`, `temperaturaPodPodlogaC`, `otworyM2`, `uOtworowWM2K`, `temperaturaWewnetrznaC`, `wymianyPowietrzaNaH`, `sprawnoscOdzyskuPct` | ręcznie | TAK, jeśli Szkieletowy projektuje takie obiekty 🔎. Z Seedu Offgrid wyliczy U ścian/dachu/podłogi z warstw. |
| 3 | `ogrzewanie/mostki-termiczne` ✅ | `mostki[]` (`nazwa`, `dlugoscM`, `psiWmK`, `kodKatalogu` z ISO 14683), `systemWymiarow`, `obciazenieBezMostkowW` | ręcznie + katalog Ψ (ISO 14683) | **Tylko jako suma** w Etapie 1 (`dHtrMostkowWK`). Lista mostków dopiero po zweryfikowaniu silnika mostków po stronie Szkieletowego 📄. |
| 4 | `ogrzewanie/optymalizacja-izolacji` ✅ | `przegroda{nazwa, powierzchniaM2, uWM2K}` (warianty izolacji i ceny są użytkownika) | ręcznie | TAK: powierzchnia i U przegrody. |
| 5 | `ogrzewanie/pojemnosc-cieplna` ✅ | `warstwy[]` (`powierzchniaM2`, `gruboscCm`, `gestoscKgM3`, `cieploWlasciweJKgK`, `strona`, `gruboscElementuCm`), `kubaturaM3`, `hZewnetrzneWK` | ręcznie | CZĘŚCIOWO: geometria i grubości tak; gęstość i ciepło właściwe tylko jeśli Szkieletowy je trzyma 🔎 (nie żądam, opcjonalne). |
| 6 | M7/E1 „Symulacja mrozu” `stress-test/symulacja-mrozu`, `BudynekMrozu` ✅ | `wspolczynnikStratZewnetrznychWK`, `stalyStrumienStratW`, `temperaturaWewnetrznaC` | wyliczane z E1 (`useDaneMrozuZEkranu1`) | TAK z Etapu 1 (`htrWK` + `hveWK`), z zastrzeżeniem A.5 (grunt). |
| 7 | Porównywarka paneli, zima z ogrzewaniem (`PorownywarkaInput.ogrzewanieElektryczne`) ✅ | `miesiaceKwh[12]`, `temperaturaWewnetrznaC` | z E1 | Pośrednio, przez 1 i 6. |
| 8 | `ogrzewanie/raport-efektywnosci-budynku`, `plan-poprawy-efektywnosci` ✅ | `pozycje[]` (`nazwa`, `strataW`), `cieploRokKwh`, `powierzchniaM2` | z E1, ręcznie | TAK: `afM2` (powierzchnia ogrzewana) i rozbicie strat po przegrodach. |
| 9 | `ogrzewanie/wentylacja-grawitacyjna`, `infiltracja-powietrza`, `wentylacja-odzysk-ciepla` ✅ | `kubaturaM3`, `wymianyPowietrzaNaH` (`wymianyNaDobe`), `sprawnoscOdzyskuPct`, `szczelnyDom` | ręcznie | TAK: kubatura, n, ηrek. |
| 10 | PV na dachu: `kat-i-azymut`, `typ-montazu`, `odstep-rzedow`, `wschod-zachod`, `analiza-zacienienia`, `orientacja-powierzchni` ✅ | `Powierzchnia{nazwa, nachylenieDeg, azymutDeg, horyzontyDeg}`; `dlugoscWzdluzSpaduM` | ręcznie lub „model działki” (M1/E2) | **TAK, jeśli Szkieletowy ma kąt i azymut połaci** 🔎. Kąt dachu jest w szkicu 37.6; azymutu tam nie ma. |
| 11 | Porównywarka, zakładka „Obciążenia” (`WarunkiObciazen`), `wymiaryMiejsca` ✅ | `wysokoscKonstrukcjiM`, `typDachu` (`jednospadowy`, `dwuspadowy`, `czterospadowy`, `sciana`), `kategoriaTerenu`, `ekspozycjaSniegu`; wymiary połaci `dlugoscM`, `szerokoscM`, `marginesM` | ręcznie | CZĘŚCIOWO: typ dachu, kąt, wysokość kalenicy/okapu, wymiary połaci tak (geometria). Kategoria terenu i ekspozycja to ocena użytkownika, nie import. |
| 12 | `stress-test/obciazenie-dachu-sniegiem` ✅ | `katDachuDeg`, `nosnoscDachuKnM2`, `barierkiLubAttyka`, `ekspozycja` | ręcznie | `katDachuDeg` tak. **Nośności dachu nie żądamy** (to wynik obliczeń konstrukcyjnych, a Offgrid nie ma silnika konstrukcji; wpisuje użytkownik). |
| 13 | Lokalizacja projektu (`lib/lokalizacja/use-lokalizacja-projektu.ts`, `WIELKOSCI.szerokoscGeoDeg`, `dlugoscGeoDeg`) ✅ | szerokość, długość | GPS, mapa, działka (ULDiK), ręcznie | TAK: współrzędne budynku (propozycja do zatwierdzenia). |

**Czego Offgrid NIE zużywa z budynku** (więc nie żądamy; nie wymyślam pól, których kod nie potrzebuje):

- **Rozdzielnice i obwody.** ✅ W kodzie nie ma modułu rozdzielnic (jedyny trafiony `grep` to nazwa stylu graficznego „Rozdzielnica”). Wpis D70 pkt 4–5 na liście zadań (karta „Przekaż elektrykowi”) jest otwarty i nie ma wejścia z budynku. Gdy powstanie, trzeba będzie osobno ustalić pola; teraz każda propozycja byłaby zgadywaniem.
- **Lista odbiorników i zużycie energii.** ✅ Zużycie powstaje z listy odbiorników wpisywanej w M12 (`lib/obiekt/zuzycie-z-odbiornikow.ts`), z liczby osób albo z rachunku. 📄 Szkieletowy nie ma bazy odbiorników (sprawdzone w repo Szkieletowego 11.10.2026, wpis `OBIEKT-O5` na liście zadań). **Jedyne zużycie energii „z budynku” to ogrzewanie** (z bilansu cieplnego, A.4).
- **Liczba mieszkańców** (`WIELKOSCI.liczbaOsob`, moduł `liczba-domownikow`, `zapotrzebowanie-co-cwu.liczbaOsob`) ✅ — opcjonalnie, jeśli Szkieletowy ją trzyma 🔎. Nie wymagana.
- **Zyski słoneczne przez okna, Glaser/punkt rosy, klasy EP.** Offgrid ich nie liczy (spec 37.5), więc `g` okien, orientacji okien itp. nie są potrzebne. 📄

## A.3 Etap 1: migawka sum — schemat `budynek-sumy-strat` v1 (propozycja pól, do zatwierdzenia po stronie Szkieletowego)

`rodzajDanych: "migawka-wynikow"`. Opis Etapu 1 jest w spec 37.7. Poniżej doprecyzowanie po sprawdzeniu, co kod Offgrid faktycznie może przyjąć.

| Pole `dane.` | Typ | Jednostka | Wymagane | Zużywa | Uwagi |
|---|---|---|---|---|---|
| `htrWK` | liczba > 0 | W/K | **tak** | M6, M7/E1, porównywarka (zima), raport efektywności | Przenikanie **z mostkami**: Σ U·A + straty mostków. **Zdefiniować, czy obejmuje przegrody do gruntu i nieogrzewanych**: Szkieletowy liczy `Qtr = ΣU·A·HDD` jakby wszystko było przy powietrzu zewnętrznym (📄 spec 37.1), a Offgrid rozróżnia `zewnetrzna` i stałą temperaturę po drugiej stronie (✅ `obciazenie-cieplne`). Dlatego dodaję pole `modelGruntu`. |
| `modelGruntu` | enum `"jak-powietrze"` \| `"osobno"` | — | tak | M6, M7 | `"jak-powietrze"` = jak w `obliczBilans` Szkieletowego. Offgrid ostrzeże, że wynik jest bardziej zachowawczy niż model z gruntem. |
| `hveWK` | liczba ≥ 0 | W/K | **tak** | M6, M7/E1 | Wentylacja **po odzysku**. Offgrid liczy `ρ·cp/3600 = 1,2·1005/3600 ≈ 0,335 W/(m³·K)` (✅ `infiltracja-powietrza/constants.ts`), Szkieletowy `0,34` (📄 spec 37.1): różnica 1,5 %. Test krzyżowy ma mieć tolerancję ≥ 2 % albo uzgodnić stałą. |
| `afM2` | liczba > 0 | m² | **tak** | raport efektywności (kWh/m²), kreator | Powierzchnia użytkowa ogrzewana. |
| `vM3` | liczba > 0 | m³ | **tak** | M6, wentylacja | Kubatura ogrzewana (wewnętrzna). Podać wprost, **nie** liczyć z szerokości × długości × wysokości (poddasze, kondygnacje). |
| `tWewnetrznaC` | liczba | °C | **tak** | M6, M7, porównywarka | Domyślnie 20 w Szkieletowym; Offgrid pokazuje zmianę jawnie. |
| `wymianyPowietrzaNaH` | liczba ≥ 0 | 1/h | nie | podgląd, test spójności | Pozwala sprawdzić `hveWK ≈ 0,335·n·V·(1−η)`. |
| `sprawnoscOdzyskuPct` | liczba 0–100 | % | nie | jw. | **Uwaga na jednostkę:** Szkieletowy trzyma `ηrek` jako ułamek 0–1 (📄 spec 37.6). Offgrid pracuje w %. Eksporter ma przeliczyć i nazwać pole z `Pct`. |
| `przegrody[]` | tablica | — | nie | tylko **wyświetlenie** | Każdy element: `rodzaj` (`sciana`, `dach`, `podloga`, `strop-nad-nieogrzewanym`, `inna`), `powierzchniaM2`, `uWM2K`, `udzialMostkowPct`. Bez tekstów. |
| `wspolrzedne` | `{szerokoscGeoDeg, dlugoscGeoDeg}` | ° (WGS84) | nie (zalecane) | lokalizacja projektu, dane środowiskowe | Dokładność min. 4 miejsca po przecinku. |
| `wynikiRoczne` | `{qTrKwhRok, qVeKwhRok, hddKd, hddDefinicja}` | kWh/rok, K·d | nie (zalecane) | **tylko test krzyżowy** | Wyniki Szkieletowego. `hddDefinicja`: `"A"` (Σ(20−θ), θ<15 °C) albo `"B"` (Eurostat). Offgrid porównuje, nie ufa (18.15 reguła 2, warunek 3). |
| `zalozenia` | `{zyskiBytoweW, dniSezonu, wspolczynnikWykorzystaniaZyskow}` | W, dni, – | nie (zalecane) | spójność z spec 37.4 pkt 2 | W Szkieletowym 250 W, 220 dni, 0,9 (📄); Offgrid ma je pokazać jako założenia. |
| (nagłówek koperty) | — | — | tak | — | wg A.1. `wersjaPaczkiSrodowiskowej` jest tu **kluczowe**, bo `hddKd` zależy od wersji danych. |

**Co Offgrid musi dołożyć u siebie, żeby ten etap działał** (✅: dziś silnik M6/E1 przyjmuje wyłącznie listę przegród, nie przyjmie samych sum): ścieżkę „H_tr i H_V podane wprost” w `obciazenie-cieplne` (nowa wersja silnika, nowy status `ESTIMATE` dziedziczony z migawki 18.15 warunek 3) oraz pole źródła „migawka z Szkieletowego, stan na <data>”.

**Czego Etap 1 nie da:** rozbicia strat na przegrody w obliczeniach, kosztu poprawy izolacji, zapasu paliwa liczonego po przegrodach, modułów 3–5 z tabeli A.2. Dla użytkownika to znaczy: „wystarczy do bilansu zimy PV, nie wystarczy do analiz izolacji”.

## A.4 Etap 2: dane wejściowe — schemat `budynek-szkieletowy` v1 (szkic z spec 37.6, doprecyzowany względem kodu)

`rodzajDanych: "dane-wejsciowe"`. Offgrid liczy wszystko własnym silnikiem, **nie przyjmuje wyników** (poza testem krzyżowym). Tabela mówi, co każde pole daje i co się dzieje, gdy go brak.

### Geometria (`geometria`)

| Pole | Typ | Jednostka | Wymagane | Zużywa | Brak → |
|---|---|---|---|---|---|
| `szerokoscM`, `dlugoscM` | liczba > 0 | m | tak (dla rzutu) | mały obiekt, szkic, wymiary połaci | wynik czeka (`INCOMPLETE`), nic się nie zgaduje |
| `wysokoscScianM` | liczba > 0 | m | nie | `maly-obiekt-bilans-ciepla`, `wysokoscKonstrukcjiM` (wiatr) | wiatr nie liczony |
| `wysokoscKalenicyM` | liczba > 0 | m | nie (zalecane) | `wysokoscKonstrukcjiM` (ze = h, Tablica 7.x) | wpisuje użytkownik |
| `katDachuDeg` | liczba 0–90 | ° | tak dla dachu | PV (nachylenie), `obciazenie-dachu-sniegiem`, wiatr | wpisuje użytkownik |
| `typDachu` | enum `jednospadowy`, `dwuspadowy`, `czterospadowy` | — | nie | `WarunkiObciazen.typDachu` | wiatr dla połaci nie liczony (jak dziś) |
| `liczbaKondygnacji` | całkowita ≥ 1 | — | nie | podpowiedź kubatury | — |
| `kubaturaOgrzewanaM3`, `powierzchniaUzytkowaM2` | liczba > 0 | m³, m² | tak (kubatura) | M6, raporty | wynik czeka |
| **`azymutBudynkuDeg`** | liczba 0–360 | ° (N=0, E=90, S=180, W=270) | nie | `Powierzchnia.azymutDeg`, całe PV | wpisuje użytkownik. **Nie ma w szkicu 37.6, a jest najcenniejszy dla PV** 🔎 |
| `polacie[]` | tablica | — | nie | `wymiaryMiejsca`, `odstep-rzedow` | wpisuje użytkownik |

`polacie[]`: `katDeg`, `azymutDeg` (konwencja Offgrid: N=0), `dlugoscWzdluzSpaduM`, `szerokoscM`. **Konwencja azymutu:** Offgrid używa N=0, E=90, S=180, W=270 (✅ `WIELKOSCI.azymutDeg`), PVGIS S=0, W=+90, E=−90 (✅ `app/api/pvgis/seriescalc`). W kopercie ustalamy **jedną** konwencję: Offgrid (N=0) i nazywamy pole `azymutDeg`.

### Przegrody (`przegrody[]`)

| Pole | Typ | Jednostka | Wymagane | Uwagi |
|---|---|---|---|---|
| `id` | tekst | — | tak | stały identyfikator elementu |
| `rodzaj` | enum `sciana-zewnetrzna`, `dach`, `podloga`, `strop-nad-nieogrzewanym`, `sciana-do-nieogrzewanego`, `podloga-na-gruncie` | — | tak | z niego Offgrid wyprowadza `kierunekStrumienia`: dach → `w-gore`, ściana → `poziomo`, podłoga → `w-dol` (✅ `obciazenie-cieplne/u-z-warstw.ts`) |
| `powierzchniaM2` | liczba > 0 | m² | tak | **netto, po odjęciu okien i drzwi**; inaczej otwory policzą się dwa razy (w Offgrid są osobną pozycją) |
| `doPowietrzaZewnetrznego` | bool | — | tak | = `zewnetrzna` w Offgrid |
| `temperaturaPoDrugiejStronieC` | liczba lub `null` | °C | gdy `false` powyżej | grunt, strych, garaż; Offgrid przyjmuje stałą w roku (jawne założenie) |
| `warstwy[]` | tablica | — | tak (albo `uWM2K`) | od zewnątrz do wewnątrz |
| `uWM2K` | liczba lub `null` | W/(m²·K) | nie | **Nie niesiemy U policzonego w Szkieletowym** (reguła 2 i spec 37.6): Offgrid liczy `U = 1/(Rsi + Σd/λ + Rse)`. Wyjątek: przegroda bez warstw (np. gotowe okno) |

`warstwy[]`: `typ` (`konstrukcja`, `izolacja`, `wykonczenie`, `pokrycie`, `membrana`, `pustka`), `materialId` (**dopasowanie do biblioteki Offgrid** `lib/core/dane/materialy-przegrod`, np. `welna-038`, `osb-3`; nieznany id = importuj tylko liczby), `gruboscMm`, `lambdaWmK` (`null` dla pustki i membrany), `oporM2KW` (jeśli podany, wygrywa nad `d/λ`, jak w ✅ `oporWarstwy`), `statusLambda` (`karta-producenta`, `norma`, `orientacyjne`, ✅ taki sam wyliczeniowy typ jak w Offgrid; Offgrid **wyświetla** ten status i nie podaje λ „orientacyjnych” jako pewnika), `pominietaWOporze` (bool).

**Pułapka do uzgodnienia:** Szkieletowy w sumie oporu pomija membrany, folie i pustki powietrzne (📄 spec 57 i komentarz w `materialy-przegrod/index.ts`), a Offgrid wymaga, by każda warstwa miała `d+λ` **albo** `R`, inaczej `uZWarstw` zwraca `null` i cała przegroda czeka (✅). Eksporter ma więc **nie wysyłać** warstw bez oporu albo oznaczyć je `pominietaWOporze: true`. Mostki słupków i legarów (ISO 6946 §6.7.2, Zał. F) Offgrid **nie** liczy: U z warstw jest „optymistyczne” (komentarz w kodzie ✅), dopóki nie przyjdzie suma mostków.

### Otwory (`otwory[]`)

`rodzaj` (`okno`, `drzwi`), `powierzchniaM2` > 0, `uWM2K` (liczba lub `null`). Brak U: Szkieletowy nie liczy straty przez taki otwór i sygnalizuje to; Offgrid **blokuje wynik** (wiersz niepełny blokuje, ✅ decyzja 11.10.2026) i pokazuje ostrzeżenie. Orientacja i `g` okien: nie żądamy.

### Wentylacja, temperatura, lokalizacja

`wymianyPowietrzaNaH` (1/h, ≥ 0, wymagane), `sprawnoscOdzyskuPct` (0–100, `null` = brak), `tWewnetrznaC` (°C, wymagane), `wspolrzedne` (`szerokoscGeoDeg`, `dlugoscGeoDeg`, WGS84), `wysokoscNpmM` (opcjonalnie; jeśli brak, bierze się z danych środowiskowych).

Offgrid nakłada na `sprawnoscOdzyskuPct` tę samą zasadę co Szkieletowy: odzysk dotyczy **całego** `wymianyPowietrzaNaH` (✅ komentarz w `obciazenie-cieplne/input.ts`). Jeśli w Szkieletowym część wymian jest infiltracją omijającą rekuperator, trzeba to rozdzielić w kopercie (dodatkowe pole `wymianyBezOdzyskuNaH`) 🔎.

### Czego nie przenosimy (z 37.6, potwierdzone)

Wyników (U, Qtr, EUco) poza `wynikiRoczne` do testu krzyżowego, danych konstrukcyjnych (belki, krokwie, fundamenty), kosztów, dziennika projektu, danych pogodowych i stref.

## A.5 Co się dzieje w Offgrid po imporcie

1. Walidacja schematem i sumy kontrolnej; podgląd; zgoda (7.5).
2. Zapis do **szkicu** ekranu (dziś szkice są tekstowe: `SeedObciazenia`, `PrzegrodaSeed`, `OtworSeed`) i do **wielkości projektu** (`szerokoscGeoDeg`, `dlugoscGeoDeg`, `wysokoscNpmM`, `zapotrzebowanieCieplaRokKwh` zostaje wynikiem Offgrid, nie importem). Wartość wchodzi do projektu tylko po zapisaniu na pasku projektu (✅ zasada z `lib/projekt/wielkosci.ts`).
3. Oznaczenie „Dane z Inżyniera Szkieletowego Pro, stan na <data>” i „po zmianie projektu zaimportuj ponownie”.
4. Porównanie `wersjaPaczkiSrodowiskowej` z wersją w Offgrid. Różnica = ostrzeżenie (klasa „wpływ na wyniki”, 19.4).
5. Test krzyżowy: te same stopniodni, ten sam dom → `Qtr` i `Qve` w tolerancji (zaokrąglenia + stała 0,335 vs 0,34).

## A.6 Ryzyka i rozjazdy metod (znalezione przy sprawdzaniu kodu)

| # | Rozjazd | Skutek | Proponowane rozwiązanie |
|---|---|---|---|
| 1 | Offgrid liczy miesięczne ciepło ze **średnich miesięcznych temperatur**: `Q_m = [ΣUA_zewn + H_V]·max(0, θi − θm)·24·d_m` (✅ `obciazenie-cieplne/calculator.ts`). Szkieletowy liczy `Q = H·HDD·24/1000` ze stopniodni A (θ<15 °C, spec 37.1). | Dla tego samego domu i tego samego klimatu różne roczne kWh (zwłaszcza w miesiącach przejściowych). Stopniodni **w kodzie Offgrid nie występują** (✅ `grep`: tylko test narzędzi). | Dodać w Offgrid tryb „stopniodni z danych środowiskowych” (spec 37.4 pkt 1 już tak postanawia) i **pokazywać obie metody**, dopóki właściciel nie wybierze jednej ⛔. |
| 2 | Stała `ρ·cp/3600`: 0,335 (Offgrid) vs 0,34 (Szkieletowy) | 1,5 % w `H_V` | Zapisać jawnie w teście krzyżowym albo ujednolicić ⛔. |
| 3 | `ηrek`: ułamek (Szkieletowy) vs % (Offgrid) | błąd ×100 przy imporcie | Jednostka w nazwie klucza (`...Pct`), test kontraktowy. |
| 4 | Grunt: Szkieletowy traktuje wszystko jak powietrze, Offgrid ma stałą temperaturę po drugiej stronie | Offgrid mniejsze straty przez podłogę | Pole `modelGruntu` (A.3) i ostrzeżenie. |
| 5 | Przegrody brutto/netto (okna w ścianie) | podwójne liczenie okien | `powierzchniaM2` **netto**, test: ΣA przegród + ΣA otworów = pole obwiedni. |
| 6 | λ „orientacyjne” | pewność wyniku | `statusLambda` niesione do UI; Offgrid pokazuje status. |
| 7 | HDD A vs B (20 °C vs 18 °C) | 10–15 % różnicy rocznych strat 🔎 | Koperta niesie `hddDefinicja`, baza środowiskowa daje obie (19.8). |
