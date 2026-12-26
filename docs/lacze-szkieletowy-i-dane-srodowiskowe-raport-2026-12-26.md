# Raport dla sesji budującej łącza: co Offgrid bierze ze Szkieletowego i z „Danych środowiskowych”

Stan na 26.12.2026 (wersja programu 4.0.0). Autor: sesja nad Offgrid Pro, na polecenie właściciela („napisz dokładnie jakich danych o budynku potrzebujesz od Inżyniera Szkieletowego, jakie dane pogodowe i jak często — przekażę to sesji robiącej łącze”).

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

---

# CZĘŚĆ B. Dane środowiskowe, których Offgrid potrzebuje

## B.1 Zasady

- **Wyłączność źródła (19.1, 19.15):** aplikacja nie woła PVGIS, Open-Meteo, IMGW ani Copernicus bezpośrednio, nie trzyma własnych plików danych poza `vendor/dane-srodowiskowe/`, nie każe wpisywać wartości, którą baza ma (użytkownik może ją świadomie nadpisać, wynik jest wtedy oznaczony). Dziś Offgrid łamie to w dwóch miejscach, jako zadeklarowany dług migracyjny (19.15 pkt 4): `/api/pvgis/tmy` i `/api/pvgis/seriescalc`, a strefy i temperatury wpisuje użytkownik. ✅ 📄
- **„Brak ≠ 0”:** brak danych to jawny stan, `null` + powód, nigdy zero i nigdy wypełnienie (19.5). ✅ kod Offgrid ma tę zasadę wszędzie (np. `PORP-…` ostrzeżenia, `INCOMPLETE`).
- **Offline-first:** pobrane dane zapisuje projekt użytkownika. Bez sieci aplikacja pokazuje ostatnie pobranie z datą („dane sprzed …”), nie błąd (19.7). ✅ dziś: `offgrid.pvgis-tmy.v1` w IndexedDB (jedno miejsce, ostatnia lokalizacja, tolerancja dopasowania 0,01° ≈ 1 km — ✅ `lib/lokalizacja/dane-tmy.ts`).
- **Pomiar a prognoza** (19.7): odpowiedź mówi, co jest czym.

## B.2 Zestawienie: co, w jakich jednostkach, kto zużywa, jak często

Skrót kolumn: **Obow.** = bez tego ekran/funkcja nie policzy; **Odśw.** = jak często odświeżać (uzasadnienie w B.4).

| # | Dane | Pole kanoniczne i jednostka | Rozdzielczość czasowa / przestrzenna | Kto zużywa w Offgrid | Obow. | Odśw. |
|---|---|---|---|---|---|---|
| 1 | **Rok typowy godzinowy (TMY)** | `ghiWm2` (GHI), `dniWm2` (DNI, na płaszczyznę ⟂ do promieni), `dhiWm2` (DHI) — **W/m²**; `temp2mC` — **°C** | godzinowa, **8760 godzin** (8784 dopuszczone, ✅ `bledyDanychGodzinowych`), czas UTC, punkt (komórka danych; dziś PVGIS ~5 km) | `orientacja-powierzchni`, `kat-i-azymut`, `liczba-paneli`, `wschod-zachod`, `zloty-srodek`, `typ-montazu`, `odstep-rzedow`, `analiza-zacienienia`, `tor-slonca` (nakładka), porównywarka (uzysk godzinowy, bilans godzinowy, temperatura ogniwa NOCT/γ), M7 symulacja mrozu (`produkcjaDobowaMiesiaca`), M14 `SekcjaUzyskuPv`, narzędzia AI ✅ | **TAK** (rdzeń PV) | raz na lokalizację i wersję danych |
| 2 | **Historia dobowa napromieniowania na płaszczyznę modułów** | `lata[].dniKwhM2[]` — **kWh/m²/dobę**, `null` = doba niekompletna | doba (UTC), lata 2005–2023, płaszczyzna: nachylenie 0–90°, azymut | `deficyty-miesieczne` (okno najgorszych dni, percentyl, deficyt miesięczny), potencjalnie dni autonomii ✅ | nie (ekran działa też na danych wpisanych) | na żądanie; po nowym wydaniu |
| 3 | **Klimat miesięczny** | `tempSredniaC[12]` (°C), `hddA_KD[12]` i `hddB_KD[12]` (**K·d**, miesięczne i suma roczna), opcjonalnie `opadMm[12]`, `opadSniegMm[12]` | miesięczna (wartości wieloletnie, nie rok typowy) | M6 (`srednieTemperaturyMiesieczneC`), `optymalizacja-izolacji`, `maly-obiekt-bilans-ciepla`, zima w porównywarce (spec 37), `model-sezonowy-pompy`, `koszty-ogrzewania` ✅ | dla ogrzewania tak | raz na lokalizację i wersję |
| 4 | **Strefy normowe** | `strefaSniegowa` (1–5), `strefaWiatrowa` (1–3), `strefaKlimatyczna` (1–5; z niej θe −16…−24 °C, ✅ `TEMPERATURA_OBLICZENIOWA_ZEWNETRZNA_C`), `glebokoscPrzemarzaniaCm` | strefa na punkt; z odesłaniem do normy, załącznika krajowego i wersji (19.9) | Eurokod 1: `obciazenie-dachu-sniegiem`, porównywarka „Obciążenia”, `napor-wiatru`, `typ-montazu`, `wiatr-powyzej-30`; M6 `strefaKlimatyczna`; `ryzyko-zamarzniecia`, `kolektor-gruntowy` (`glebokoscPrzemarzaniaM`) ✅ | nie (ręczny wpis zostaje) | raz na lokalizację; przy zmianie normy |
| 5 | **Wysokość n.p.m.** | `wysokoscNpmM` — **m**, ze źródłem i dokładnością | punkt | `obciazenieSniegiemGruntuSk(strefa, A)`, `bazoweCisnienieWiatruPa(strefa, A)`, ψ0 śniegu (powyżej 1000 m) ✅ | tak dla Eurokodu | raz |
| 6 | **Ekstrema temperatury** | `tempMinEkstremalnaC` (°C), opcjonalnie `tempMaxEkstremalnaC` | punkt, okres w metadanych | `tminC`: dopasowanie tablicy do falownika, `stress-test-mppt`, elektryka stringów w porównywarce (Voc zimą), `temperaturaMinimalnaC` (agregat, elektronika, pompy i zawory, sztywnienie izolacji, grzałki BMS, magazynowanie długoterminowe) ✅ | nie; **tylko propozycja** ⛔ | raz |
| 7 | **Wiatr średni** | `wiatrSredniMs` — **m/s**, wysokość odniesienia 10 m (podać), miesięczny | miesięczna | `turbina-wiatrowa` (`sredniaPredkoscMs`) ✅; `wind-chill` to scenariusz użytkownika | nie (opcjonalne) | raz |
| 8 | **Wilgotność względna średnia** | `rhSredniaPct[12]` — **%** | miesięczna | `cykle-odszraniania` (`wilgotnoscPct`), flagi `wilgotnoscWysoka` (PID, nadmorskie) ✅ | nie (opcjonalne, v2) | raz |
| 9 | **Śnieg i albedo** | `dniZPokrywaSniezna[12]`, `sredniaPokrywaCm[12]`, `albedoMiesiaczne[12]` — dni, cm, – | miesięczna | `albedo-snieg`, `osad-na-pv`, `czystosc-i-snieg` dziś liczą z wpisu użytkownika (np. `zyskPct`) ✅ | nie (v2) | raz |
| 10 | **Horyzont terenu (DEM)** | `horyzontTerenuDeg[360]` — ° wzniesienia na każdy 1° azymutu | punkt | wstępne wypełnienie „Horyzontu ze zdjęcia” (profil 360 wartości, ✅ `horyzont-zmierzony.ts`) | nie (v2) | raz |
| 11 | **Prognoza i obserwacje bieżące** | — | — | **nikt** (ekran „Prognozy” M10 pracuje na danych demonstracyjnych 📄; telemetria z własnego ESP32 zostaje lokalna) | **nie** | nie dotyczy |

**Uwaga o wietrze w TMY:** spec 6.1 wspomina „wiatr jeśli dostępny”, ale ✅ kod Offgrid **nie zużywa** prędkości wiatru z TMY (model temperatury ogniwa to NOCT bez wiatru, `uzysk.ts`). Nie żądam prędkości wiatru w TMY. Pole można zarezerwować w schemacie na przyszłość (`ws10Ms`), ale nie jest potrzebne w v1.

## B.3 Szczegóły, które decydują o poprawności wyników

### B.3.1 Rok typowy godzinowy — semantyka czasu (to najczęstsze źródło cichych błędów)

Offgrid dziś (✅ komentarze w `lib/adapters/pvgis/tmy.ts`):

- Znacznik PVGIS to `HH:00` UTC, ale wartości odpowiadają chwili `HH:00 + irradiance_time_offset` (SARAH zależnie od szerokości, ERA5 stałe 0,5 h). Adapter **dodaje offset**, więc `czasUtcMs` to rzeczywista chwila pomiaru. Od tego zależy pozycja słońca (`pozycjaSlonca(lat, lon, czasUtcMs)`) i podział kąta padania.
- **Rok typowy składa się z miesięcy z różnych lat** (np. styczeń 2008, luty 2012). Offgrid zachowuje rok źródłowy w czasie (`Date.UTC(rok, …)`) i liczy miesiąc z **oryginalnego znacznika**, a nie z przesuniętego, żeby offset <1 h nie przerzucił ostatniej godziny miesiąca do następnego (✅ komentarz w `parsujOdpowiedzTmy`).
- 19.11 ostrzega: TMY nie jest ciągłym przebiegiem roku, więc reguł typu „pierwszy miesiąc spełniający warunek” nie wolno stosować bez ostrożności.

**Wymagania na kontrakt:**

1. Serwer podaje czas każdej godziny jako **chwilę rzeczywistą w UTC** (Unix sekundy, `czasUtcS`) **po zastosowaniu offsetu**, oraz osobno `miesiac[]` (1–12) z **nominalnego** znacznika. Offgrid nie powinien zgadywać, który wariant dostał.
2. W metadanych: `przesuniecieCzasuH` (informacyjnie), `bazaPromieniowania` (np. `PVGIS-SARAH3`), `bazaMeteo` (np. `ERA5`), `rokOd`, `rokDo`, `rokiZrodloweMiesiecy[12]`. Offgrid wypisuje je w narzędziach AI i opisach źródła (✅ `PVGIS TMY (${bazaPromieniowania}, lata ${rokOd}–${rokDo})`).
3. Jednostki: GHI/DNI/DHI w **W/m²** jako **średnia z godziny** (nie suma), temperatura w °C. Energia = moc × 1 h (✅ `KROK_GODZIN = 1`). Jeśli baza poda kWh/m² na godzinę, trzeba to powiedzieć wprost w polu `jednostka`.
4. Wartości ≥ 0 dla promieniowania (✅ walidacja odrzuca ujemne: `daneUjemne`), `null` zamiast 0 dla braku (Offgrid dziś odrzuca cały rok, gdy rekord jest zły).
5. **Horyzont terenu.** PVGIS domyślnie stosuje własny horyzont terenu (`use_horizon`), a Offgrid przechowuje to w metadanych (`horyzontTerenu`, `zrodloHoryzontu`), ale **nigdzie tego nie sprawdza** (✅ `grep`). Potem nakłada **własny** horyzont przeszkód użytkownika. Nie wiem, czy to jest podwójne liczenie zacienienia terenowego 🔎. Kontrakt ma dawać `horyzontTerenuUwzgledniony: bool` i, jeśli to możliwe, wariant **bez** horyzontu terenu, żeby Offgrid decydował.
6. **Rozmiar:** dziś ok. 1,3 MB JSON na punkt (✅ komentarz `PVGIS_TIMEOUT_MS`). Zalecam kolumnowy zapis (osobne tablice) i kompresję gzip/br, bo przeglądarka trzyma to w IndexedDB, a rekord idzie przez serwer Offgrid.

### B.3.2 Historia dobowa (`deficyty-miesieczne`)

✅ Dziś: PVGIS `seriescalc`, lata 2005–2023, ~0,75 MB/rok, zredukowane po stronie serwera do sum dobowych (**doba = data UTC**, doba bez kompletu 24 rekordów = `null`, `Math.round(suma Wh)/1000`). Odpowiedź ~kilkadziesiąt KB. Ekran liczy z niej najgorsze okno `oknoDni` w każdym roku, percentyl i deficyt.

Wymagania:

- Parametry płaszczyzny: `nachylenieDeg` (0–90) i `azymutDeg` — **jedna konwencja**: Offgrid (N=0). Dziś ekran przekazuje PVGIS-owe S=0 (✅ `parametrySeriescalcSchema`: „0 = południe, 90 = zachód”), więc przy zmianie adaptera trzeba konwencję w UI przeliczyć albo zachować PVGIS-ową w tym jednym parametrze i **nazwać go inaczej** (`azymutPvgis`), żeby nie pomylić.
- Zakres lat w odpowiedzi i `wersjaDanych`; lata dochodzą z kolejnymi wydaniami (górna granica dziś 2023, ✅ `SERIESCALC_ROK_MAX`).
- **Opcja zasadnicza do rozważenia (⛔ dla sesji łącza):** zamiast serii na płaszczyznę, serwer mógłby zwracać godzinowe GHI/DNI/DHI wielu lat, a Offgrid transponowałby sam (jak dla TMY). Zaleta: jedna seria na wszystkie płaszczyzny. Wada: rząd 14 MB na punkt i dłuższe liczenie po stronie klienta. Rekomendacja: **v1 zostaje przy dobowych sumach na płaszczyznę** (jak dziś), godzinowa historia dopiero na wyraźną potrzebę.

### B.3.3 Klimat miesięczny, stopniodni i temperatury

- Offgrid dziś bierze **temperatury miesięczne z TMY** (✅ `temperaturyMiesieczneC` w `DaneTmy`, UI `components/lokalizacja/temperatury-z-pvgis.tsx`), z możliwością nadpisania wpisem (`offgrid.pvgis-tmy-nadpisanie.v1`). Nowe źródło (wieloletnie średnie miesięczne z bazy) da **inne** liczby niż temperatura z roku typowego, to jest klasa „wpływ na wyniki” (19.4) ⛔.
- Stopniodni: oba warianty obok siebie (19.8): A = Σ(20−θ) dla θ<15 °C, B (Eurostat) = Σ(18−θ) dla θ≤15 °C. Offgrid musi dostać je **miesięcznie** (nie tylko rocznie), bo ogrzewanie i zima w porównywarce są miesięczne. Czy paczka niesie wartości miesięczne czy tylko roczne, nie wiem 🔎 (✅ `scripts/generuj-modul.mjs` wybiera pola z `klimatMiesieczny[id][źródło].miesiace[]`, więc najpewniej miesięczne). Nazwy pól `te`, `hdd20_15`, `hdd18_15`, `opad`, `opadSnieg` pochodzą z kopii narzędzi z 05.11.2026 (paczka schemat 1) i mogły się zmienić 🔎.
- Dzień do doby liczony po UTC (19.6 pkt 5) — przy Polsce skutek jest niewielki, ale odpowiedź ma niesieść definicję doby w metadanych.

### B.3.4 Strefy normowe, wysokość, ekstrema

- **Strefa śniegowa 1–5, wiatrowa 1–3:** Offgrid zna wzory i współczynniki z norm w kodzie (✅ `eurokod-1/snieg.ts`, `wiatr.ts`; Załącznik krajowy NB). Baza ma podać **wyłącznie strefę** i wysokość; wartości charakterystyczne (`s_k`, `q_b`) liczy Offgrid, żeby nie mieć dwóch implementacji. Do cross-checku baza może dodać `skKnM2` i `qb0KnM2` z odesłaniem do normy.
- **Pasy graniczne** (19.9 pkt 4): jeśli punkt leży w pasie niepewności między strefami, odpowiedź ma niesieść `strefaKonserwatywna`, `strefaZMapy` i `odlegloscDoGranicyKm` (oraz informację, że to szacunek z siatki). Offgrid wtedy proponuje niekorzystniejszą strefę, użytkownik zatwierdza.
- **Strefa klimatyczna 1–5 → θe:** w Offgrid θe wynika ze strefy wg PN-82/B-02403 (✅ `constants.ts`; PN-EN 12831 nie ma w repo). Baza ma podać strefę i `tempObliczeniowaC` z odesłaniem do normy.
- **Wysokość n.p.m.:** podać `wysokoscNpmM`, `zrodlo` (np. NMT/DEM), `rozdzielczoscM` i dokładność. Wzory śniegu mają współczynnik 0,007 kN/m² na metr (strefa 1), więc ±10 m to ±0,07 kN/m².
- **Ekstrema temperatury (`tminC`):** wszędzie w kodzie to „**dana użytkownika, nie zgaduj**” (✅ opisy narzędzi AI `tminC`, `temperaturaMinimalnaC`; spec 6.1: „TMY nie jest temperaturą projektową”). Baza może dać **propozycję** z jawną definicją (najniższa temperatura godzinowa z okresu X–Y, albo wartość o okresie powtarzania Z), a Offgrid pokaże ją jako podpowiedź do zatwierdzenia. **Nie wstawiamy jej po cichu**: to wartość bezpieczeństwa (napięcie Voc zimą) ⛔.
- **Głębokość przemarzania:** w Offgrid używana jako liczba (cm w `ryzyko-zamarzniecia`, m w `kolektor-gruntowy`). Strefa przemarzania wg normy (PN-B-03020) nie jest dziś w repo 🔎; jeśli baza ma ją z odesłaniem do normy, to pole jest wartościowe. W razie braku zostaje wpis ręczny.

## B.4 Jak często odświeżać (zalecenia)

| Dane | Rytm | Dlaczego |
|---|---|---|
| Rok typowy, klimat miesięczny, strefy, wysokość, ekstrema | **raz na lokalizację projektu**, potem z pamięci lokalnej; ponowne pobranie tylko przy zmianie lokalizacji (poza tolerancją 0,01°) albo nowej `wersjaDanych` | to dane wieloletnie, nie zmieniają się w ciągu dnia; PWA ma działać offline (05) ✅ |
| Historia dobowa | **na żądanie** (klik użytkownika, jak dziś); cache 24 h w przeglądarce; nowe lata z kolejnymi wydaniami | archiwum nie zmienia się w ciągu dnia (✅ `Cache-Control: private, max-age=86400`) |
| Sprawdzenie, czy jest nowsza `wersjaDanych` | **przy starcie aplikacji online, najwyżej raz na dobę** (zapytanie lekkie, `GET /v1/wersja` albo `If-None-Match`) | wystarczy, bo aktualizacje są rzadkie (rytm tygodniowy po stronie repo danych 📄, rytm dla konsumentów otwarty 🔎) |
| Nowa wersja danych w zapisanym projekcie | **nigdy po cichu**: komunikat „dostępne nowsze dane, mogą zmienić wyniki” i decyzja użytkownika; wyniki z poprzednią wersją pozostają w zapisie z jej numerem | 19.4: zmiana wartości zmieniająca wyniki istniejących projektów wymaga świadomej aktualizacji |
| Paczka miejscowości (część B2) | pobranie **raz na wybraną miejscowość**; sprawdzenie manifestu najwyżej raz na dobę online; wymiana tylko za zgodą | zgodne z założeniem właściciela: telefon trzyma tylko wybrane dane |
| Prognoza i dane żywe | **nie potrzebujemy** | żaden ekran Offgrid nie pracuje na prognozie; wspólna usługa pogodowa rodziny (19.15 pkt 6) powstanie, gdy któraś apka zażąda; telemetria z ESP32 pozostaje lokalna ✅ 📄 |

**Liczba zapytań:** nie mam pomiaru. Cache po komórce (nie po surowych współrzędnych, C.6) sprawia, że kolejne zapytania o ten sam punkt nie powinny obciążać bazy 🔎.

---

# CZĘŚĆ B2. Paczka miejscowości: telefon trzyma tylko to, co wybrał (dodane 26.12.2026)

**Założenie właściciela** (wiadomość z 26.12.2026, 13:41): na telefonie jest tylko to, co dotyczy wybranej miejscowości, bo całość to ponad 10 GB i nie ma sensu jej pobierać. Telefon pobiera wyłącznie wybrane dane i trzyma je offline do obliczeń, może kilka miejscowości do porównań. **Duże obliczenia i korekty robi serwer**, a potem przygotowuje paczki dla miejscowości.

To zmienia sposób dostarczania z części C: **głównym kanałem jest gotowa paczka**, a pojedyncze zapytania z C.3 stają się „częściami paczki” (te same pola, ten sam schemat). Poniżej, co z tego wynika dla Offgrid. Zgodne z 19.14 (kafelki: klient pobiera tylko komórki wokół swojej lokalizacji) i z 19.13 pkt 8 (docelowo serwer rodziny wystawia pliki w tym samym układzie i z tym samym manifestem). 📄

## B2.1 Co jest w paczce miejscowości i ile to waży

Rozmiary to **szacunek na danych syntetycznych** (moje wyliczenie 26.12.2026: 8760 godzin × 4 wielkości, zapis kolumnowy JSON, gzip poziom 9), nie pomiar na prawdziwej paczce 🔎. Dla porównania **dziś** jeden rok typowy z PVGIS to ok. 1,3 MB JSON (✅ komentarz `PVGIS_TIMEOUT_MS`), a Offgrid trzyma go jako jeden rekord.

| Część paczki | Zawartość | Obowiązkowa | Szacunek po gzip | Kto zużywa |
|---|---|---|---|---|
| `rdzen` | punkt i komórka, wysokość n.p.m., strefy normowe, klimat miesięczny (temperatura, HDD A i B, opady), ekstrema, atrybucje, metadane źródła | **tak** | ok. 3–10 KB | M6, Eurokod 1, wszystkie ekrany z lokalizacją |
| `tmy` | rok typowy godzinowy (`ghiWm2`, `dniWm2`, `dhiWm2`, `temp2mC`, czas) | **tak** (rdzeń PV) | ok. 35–60 KB (bez znaczników czasu 33 KB, z nimi 56 KB) | cały PV, porównywarka, M7, kreator |
| `historia` | sumy dobowe 2005–2023 na płaszczyznę, dla **zestawu płaszczyzn** | nie | ok. 16–40 KB **na płaszczyznę** | `deficyty-miesieczne` |
| `uzyski` (opcja serwera) | gotowe miesięczne napromieniowanie na płaszczyznę dla siatki kątów i azymutów (odpowiednik `TabelaNapromieniowania`), gotowe uzyski zestawu na 1 kWp | nie | ok. 5–20 KB 🔎 | `kat-i-azymut`, `liczba-paneli`, kreator, M14 |
| `horyzont` (opcja) | horyzont terenu z modelu terenu, 360 wartości | nie | < 2 KB | wstępne wypełnienie „Horyzontu ze zdjęcia” |

**Razem: rdzeń + rok typowy to ok. 40–70 KB, z historią dla 3–5 standardowych płaszczyzn ok. 100–250 KB** na miejscowość. Pięć miejscowości to rząd 0,5–1,5 MB. To mieści się w IndexedDB bez kłopotu, więc **limit „kilka miejscowości” wynika z wygody użytkownika, nie z miejsca** 🔎 (do potwierdzenia pomiarem na prawdziwej paczce).

**Problem płaszczyzn historii.** Dziś użytkownik wpisuje dowolne nachylenie i azymut (✅ `deficyty-miesieczne/page.tsx`: pola `pvgisNach`, `pvgisAzym`). W paczce da się zmieścić tylko skończony zestaw. Propozycja: serwer dołącza kilka standardowych płaszczyzn (np. poziomo, 35° na południe, 90° na południe, 30° na wschód i zachód) i oznacza je w manifeście; **dowolna inna płaszczyzna** idzie osobnym zapytaniem `GET /v1/historia-dobowa` (online, potem zapis lokalny jak dziś) ⛔ (D8). Zalecenie: pozostawić to zapytanie jako część kontraktu, nawet gdy paczka jest głównym kanałem.

## B2.2 Adresowanie: miejscowość, komórka czy punkt

Offgrid dziś pracuje na **dowolnych współrzędnych** (GPS, mapa, działka z ULDiK, wpis ręczny; ✅ `use-lokalizacja-projektu.ts`), a nie na liście miejscowości. Dopasowanie zapisu ma tolerancję 0,01° (≈1 km, ✅ `TOLERANCJA_ZAPISU_DEG`).

Proponuję trzy poziomy, z których użytkownik widzi tylko pierwszy:

1. **Wybór przez użytkownika:** nazwa miejscowości (wyszukiwanie) **albo** „użyj mojej lokalizacji”/współrzędne.
2. **Rozwiązanie po stronie serwera:** nazwa lub współrzędne → **komórka siatki** (`komorkaId`) + korekta na wysokość punktu. Wyszukiwarka nazw (zbiór PRNG ma ok. 3,4 MB, 1,3 MB gz, 📄 19.13 pkt 7a) **zostaje na serwerze** i nie jedzie na telefon: zapytanie `GET /v1/miejscowosci?q=…`. Bez sieci wybiera się wcześniej pobraną miejscowość z listy lokalnej albo wpisuje współrzędne.
3. **Paczka adresowana komórką:** `idPaczki = <komorkaId>`; miejscowość jest tylko nazwą wskazującą komórkę.

**Granica dopasowania:** punkt użytkownika może leżeć w tej samej komórce co miejscowość, ale na innej wysokości (góry). Paczka niesie `wysokoscKomorkiM` i `wysokoscPunktuM` oraz informację, czy korekta temperatury na wysokość jest już w danych (B2.4). Offgrid pokazuje „dane dla <miejscowość>, odległość X km, różnica wysokości Y m”, gdy któraś wartość przekracza próg ustalony przez serwer ⛔ (D9: próg odległości i wysokości, powyżej którego serwer przygotowuje paczkę dla punktu, a nie dla miejscowości).

## B2.3 Wersjonowanie, pobieranie, aktualizacja

- **Manifest paczki** (lekki, ok. 1 KB): `idPaczki`, `komorkaId`, `nazwaMiejscowosci`, `wersjaSchematu`, `wersjaDanych`, `rewizjaPaczki` (podbijana, gdy serwer przebuduje paczkę z poprawką bez zmiany wersji danych), `czesci[]` (`nazwa`, `rozmiarBajt`, `rozmiarPoGzipBajt`, `sha256`), `zbudowano` (ISO 8601), `korekty[]` (B2.4), `atrybucje`, `statusLicencji`.
- **Pobieranie:** klient najpierw bierze manifest, pokazuje rozmiar („około 120 KB”), pobiera `rdzen` i `tmy`, a `historia` i `uzyski` dopiero, gdy użytkownik wejdzie na ekran, który ich potrzebuje (albo zaznaczy „pobierz wszystko do offline”). Każda część jest weryfikowana SHA-256 (WebCrypto) przed zapisem; niezgodność = odrzucenie, nie zapis.
- **Zapis lokalny:** IndexedDB, **osobny store** na paczki w tej samej bazie (standard 5.3: nowe klasy danych dostają osobny store w tym samym `onupgradeneeded`; ✅ baza `offgrid-storage`, `DB_VERSION = 2`, store `kv` i `telemetria-probki`). Klucz `paczka:<idPaczki>`, rekord: manifest, części, `pobrano`, `przypieta` (bool). Trwały magazyn jest już proszony przy zapisie (✅ `trwaly-magazyn.ts`, standard 5.10), co chroni paczki przed wyrzuceniem przez przeglądarkę.
- **Aktualizacja:** sprawdzenie manifestu najwyżej raz na dobę online (zapytanie warunkowe `If-None-Match`). Zmiana `wersjaDanych` albo `rewizjaPaczki` pokazuje komunikat „dostępne nowsze dane dla <miejscowość>” i **decyzję użytkownika**. Stara paczka zostaje do czasu zatwierdzenia, a **projekt zapisuje, z której wersji liczył** (`idPaczki` + `wersjaDanych` + `rewizjaPaczki`), żeby wynik dało się odtworzyć i opisać na wydruku (✅ wydruk już niesie „Wersję obliczeń i danych”, spec 29). Zmiana wartości zmieniająca wyniki to klasa „wpływ na wyniki” (19.4).
- **Starsze wersje na serwerze:** serwer przechowuje poprzednie wersje paczek przez ustalony czas (⛔ D10, propozycja 12 miesięcy), żeby projekt zapisany na starej wersji mógł ją pobrać ponownie na nowym telefonie. (Zostaje otwarta część D10 o czasie przechowywania.)

## B2.4 Co robi serwer, a czego Offgrid nie powtarza

„Duże obliczenia i korekty” po stronie serwera. Z kodu wynika, które z nich mają sens i **muszą być jawne w manifeście** (`korekty[]`: `nazwa`, `metoda`, `parametr`, `zrodlo`), bo standard wymaga pochodzenia pola `wyliczone: <wzór>` i zakazuje cichych podmian (19.5, 19.11):

| Korekta/obliczenie | Po co | Uwagi |
|---|---|---|
| Złożenie roku typowego z surowych danych, zastosowanie przesunięcia czasu (offset PVGIS) | czas rekordu = rzeczywista chwila | dziś robi to adapter Offgrid (✅ `tmy.ts`); po zmianie serwer i Offgrid **nie mogą zrobić tego dwa razy** (B.3.1 pkt 1) |
| Korekta temperatury na wysokość punktu względem komórki | góry, doliny | metoda i gradient w `korekty[]`; 🔎 Offgrid tego dziś nie robi |
| Wariant z horyzontem terenu i bez | uniknięcie podwójnego liczenia z horyzontem użytkownika (B.3.1 pkt 5) | pole `horyzontTerenuUwzgledniony` |
| Dopełnienie luk | `null` zamiast zera; luki nie są wypełniane po cichu | zasada „brak ≠ 0” |
| Wyliczenie stopniodni miesięcznych (A i B) | M6, zima w porównywarce | 19.8 |
| `uzyski` na siatce płaszczyzn | `kat-i-azymut`, kreator | **tylko jako podpowiedź i szybki start**; silnik Offgrid (Muneer, `lib/core`) liczy z godzinowego `tmy` i zostaje źródłem prawdy dla ekranów PV, żeby nie mieć dwóch różnych odpowiedzi na to samo pytanie (3, jądro) |

**Czego serwer nie powinien robić za Offgrid:** wyników projektu użytkownika (uzysk konkretnego zestawu z jego zacienieniem, bilans z baterią), bo to dane wejściowe użytkownika i silnik w `lib/core` (reguła 2 z 18.15 w wersji dla danych środowiskowych).

## B2.5 Wiele miejscowości i porównania

Dziś Offgrid trzyma **jeden** zapis roku typowego (ostatnia lokalizacja, `KLUCZ_TMY`) i **jedną** lokalizację projektu (✅). Wiele miejscowości to **nowa zdolność**, nie rozszerzenie:

- **Zestaw lokalizacji:** lista przypiętych paczek (**limit 5 miejscowości: ustalone przez właściciela 26.12.2026**, D10 część o liczbie zamknięta) z nazwą, datą pobrania i rozmiarem; zarządzanie (usuń, odśwież) w Ustawieniach. Usuwanie paczki używanej przez projekt wymaga potwierdzenia.
- **Lokalizacja projektu a lokalizacje porównawcze:** projekt ma **jedną** lokalizację podstawową (z niej liczą wszystkie ekrany) i opcjonalnie wskazuje inne paczki „do porównania”. Porównanie to nowy ekran (np. ten sam zestaw PV w kilku miejscowościach: uzysk zimowy, deficyty, strefy), którego dziś nie ma 🔎; trzeba go zamówić osobno.
- **Kolejka obliczeń:** `obliczenia.worker.ts` i `use-obliczenia-w-tle.ts` liczą dziś jedną lokalizację (✅). Porównanie N miejscowości to N razy ciężki przebieg Muneera (8760 godzin × płaszczyzny); trzeba je liczyć kolejno i buforować wyniki per `idPaczki` + `rewizjaPaczki`.

## B2.6 Tryb offline

- **Normalnie bez sieci:** wszystkie ekrany pracują na zapisanej paczce. W nagłówku danych widać „<miejscowość>, dane z <data pobrania>, wersja <wersjaDanych>”. Brak sieci nie jest błędem (19.7).
- **Bez paczki i bez sieci:** jak dziś: ręczne wpisanie miesięcznych sum GHI i temperatur (✅ `nadpisanie-nasloneczenia.ts`), ręczne strefy, ręczny uzysk w kreatorze (C.5).
- **Wybór nowej miejscowości offline:** niemożliwy z listy serwerowej; dostępne są tylko pobrane wcześniej miejscowości i wpis współrzędnych, dla którego nie ma paczki (czeka na sieć). Aplikacja mówi to wprost i nie sięga po dane z innego źródła (19.15 pkt 1).
- **Service worker** nie obsługuje `/api/**` (✅ `sw-rdzen.js`, linia z `indexOf('/api/') === 0`), więc pobieranie paczek robi kod aplikacji (nie SW) i zapisuje do IndexedDB; paczki nie wchodzą do precache aplikacji. Aplikacja mobilna (Capacitor/natywna) użyje tego samego `StorageAdapter` ✅ (architektura przygotowana na przeniesienie).
- **Limity przeglądarki:** magazyn na iPhonie bywa ograniczony, a przeglądarka może go wyczyścić, jeśli trwały magazyn nie zostanie przyznany (✅ `trwaly-magazyn.ts` opisuje 7-dniowe czyszczenie ITP Safari). Przy kilkuset KB na paczkę to małe ryzyko, ale **bez trwałego magazynu użytkownik może nagle stracić paczki**, więc aplikacja po utracie paczki pokazuje „pobierz ponownie”, a projekt zachowuje swoje wpisy.

## B2.7 Wpływ na część C (kontrakt)

Dodać do C.3 punkty: `GET /v1/paczki/{idPaczki}/manifest`, `GET /v1/paczki/{idPaczki}/{czesc}`, `GET /v1/miejscowosci?q=` (wyszukiwanie nazw, wynik: `idPaczki`, `nazwa`, `komorkaId`, `szerokoscGeoDeg`, `dlugoscGeoDeg`, `wysokoscNpmM`) i `GET /v1/paczki/rozwiaz?lat=&lon=` (współrzędne → `idPaczki` + odległość + różnica wysokości). Istniejące `/v1/profil`, `/v1/tmy`, `/v1/historia-dobowa` mają zwracać **te same obiekty**, co części paczki (`rdzen`, `tmy`, `historia`), więc jest jedna walidacja schematem po stronie Offgrid. Cache i prywatność z C.6 bez zmian; paczki są niezmienne dla pary (`idPaczki`, `wersjaDanych`, `rewizjaPaczki`) i mogą być `public, immutable` w CDN.

---

# CZĘŚĆ C. Propozycja kontraktu serwer–serwer

Propozycja do uzgodnienia z sesją budującą serwer „Dane środowiskowe”. Zgodna z 19.5, 19.7, 19.13 pkt 8, 19.15 pkt 6 (wspólna usługa, jeden kontrakt) i 20.1 (osobne backendy).

## C.1 Architektura

- **Przeglądarka nigdy nie woła serwera środowiskowego.** Woła `GET /api/srodowisko/…` na serwerze Offgrid (ta sama domena, CSP `connect-src 'self'` bez zmian, ✅ `proxy.ts`), a ten woła serwer „Dane środowiskowe”. Powody: sekret klucza, CSP, zaokrąglanie współrzędnych (prywatność), jeden walidator odpowiedzi, cache.
- **Offgrid nie trzyma własnej kopii danych referencyjnych.** 19.15 pkt 1 zabrania „własnej bazy danych referencyjnych (tabela w Supabase wypełniana spoza wydania)”. Dla kursów walut Offgrid ma wzorzec „kopia w Supabase → źródło → ostatnia kopia nieaktualna” (✅ `lib/adapters/kursy/serwis.ts`), ale to nie dane środowiskowe. **Rekomendacja:** dla danych środowiskowych tylko cache HTTP (CDN `s-maxage`, `stale-while-revalidate`) i IndexedDB u klienta, bez tabeli w bazie ⛔ (patrz D3 w części D).
- **Hosting Offgrid:** w kodzie są ślady Vercela (`/_vercel/**` w `sw-rdzen.js`, `VERCEL_GIT_COMMIT_SHA`) 🔎. Dzisiejszy timeout historii 90 s (`PVGIS_SERIESCALC_TIMEOUT_MS`) może przekraczać limit funkcji serwerowej. Serwer środowiskowy z cache powinien odpowiadać w pojedynczych sekundach, więc timeouty można obniżyć (TMY 15 s, historia 30 s).

## C.2 Transport, uwierzytelnienie, wersjonowanie

- HTTPS, JSON, UTF-8, `Content-Encoding: gzip/br`.
- **Uwierzytelnienie aplikacji:** nagłówek `Authorization: Bearer <klucz-aplikacji>`; klucz w zmiennej środowiskowej serwera Offgrid (np. `SRODOWISKO_API_KEY`), nigdy w kliencie ani w repo. Alternatywa: tokeny wystawców jak w 20.1 🔎 ⛔ (decyzja sesji łącza). Serwer środowiskowy zna aplikację po kluczu, **nie zna użytkownika**.
- **Nagłówki informacyjne:** `X-Aplikacja: inzynier-offgrid-pro/<wersja>` i `X-Wersja-Kontraktu: 1`.
- **Wersjonowanie:** ścieżka `/v1/…`; każda odpowiedź niesie `kontrakt: 1`, `wersjaSchematu` (liczba całkowita, 19.13) i `wersjaDanych` (np. `0.2.0`). Konsument **odrzuca** wyższą `wersjaSchematu`, **ignoruje** nieznane pola, **odrzuca** brak wymaganych (jak 18.16 pkt 4). Zmiana łamiąca = `/v2` + wiersz w `AKTUALIZACJE.md`; stara wersja działa równolegle co najmniej okres do ustalenia ⛔.
- **Stabilność:** `wersjaDanych` jest częścią klucza cache i zapisuje się razem z danymi w Offgrid.

## C.3 Punkty dostępu i schematy (skrócone)

### `GET /v1/wersja`

```json
{ "kontrakt": 1, "wersjaSchematu": 1, "wersjaDanych": "0.2.0", "wydano": "2026-12-20", "statusLicencji": "…", "zasieg": ["PL"] }
```

### `GET /v1/profil?lat=<°>&lon=<°>[&warstwy=punkt,strefy,klimat,ekstrema,agro]`

Mała odpowiedź (kilka KB), cała na jedno zapytanie przy zmianie lokalizacji. Warstwa nieobsługiwana = `status: "brak"` z `powod`, nie błąd całego zapytania.

```json
{
  "ok": true, "kontrakt": 1, "wersjaSchematu": 1, "wersjaDanych": "0.2.0",
  "punkt": {
    "zapytanie": { "szerokoscGeoDeg": 50.06, "dlugoscGeoDeg": 19.94 },
    "komorka": { "szerokoscGeoDeg": 50.05, "dlugoscGeoDeg": 19.95, "krokDeg": 0.05, "odlegloscKm": 1.4 },
    "wysokoscNpm": { "wartoscM": 212, "zrodlo": "NMT", "rozdzielczoscM": 30 },
    "kraj": "PL", "wZasiegu": true
  },
  "strefy": {
    "status": "ok",
    "snieg":    { "strefa": 2, "norma": "PN-EN 1991-1-3/NA", "wersjaNormy": "…", "pasGraniczny": null },
    "wiatr":    { "strefa": 1, "norma": "PN-EN 1991-1-4/NA", "wersjaNormy": "…", "pasGraniczny": null },
    "klimat":   { "strefa": 3, "tempObliczeniowaC": -20, "norma": "PN-82/B-02403" },
    "przemarzanieCm": { "wartosc": 100, "norma": "PN-B-03020" }
  },
  "klimat": {
    "status": "ok", "zrodlo": "…", "okres": ["1991", "2020"],
    "miesiace": [ { "miesiac": 1, "tempSredniaC": -1.2, "hddA_KD": 590, "hddB_KD": 540, "opadMm": 28, "opadSniegMm": 21 } ],
    "stopniodniRokKD": { "A": 3600, "B": 3300 }
  },
  "ekstrema": { "status": "ok", "tempMinC": { "wartosc": -27.4, "definicja": "najniższa temperatura godzinowa 2 m, 1991–2020", "podpowiedz": true } },
  "atrybucje": ["…"]
}
```

Pola zawsze z jednostką w nazwie albo opisie; `null` + `powod` zamiast 0 (19.5). Wartości liczbowe z norm niosą oznaczenie normy, załącznika krajowego i wersji (19.9). Nazwy pól tutaj są propozycją Offgrid; **sesja łącza może je zmienić**, o ile zachowa semantykę z B.2.

### `GET /v1/tmy?lat=<°>&lon=<°>[&horyzont=terenu|bez]`

Zapis kolumnowy (jedna tablica na wielkość), 8760 lub 8784 pozycji:

```json
{
  "ok": true, "kontrakt": 1, "wersjaSchematu": 1, "wersjaDanych": "0.2.0",
  "punkt": { "komorka": { "szerokoscGeoDeg": 50.05, "dlugoscGeoDeg": 19.95, "odlegloscKm": 1.4 }, "wysokoscNpmM": 212 },
  "zrodlo": { "bazaPromieniowania": "PVGIS-SARAH3", "bazaMeteo": "ERA5", "rokOd": 2005, "rokDo": 2023,
              "przesuniecieCzasuH": 0.0, "horyzontTerenuUwzgledniony": true, "jednostkaPromieniowania": "W/m2-srednia-godzinowa" },
  "godziny": {
    "n": 8760,
    "czasUtcS": [1199145600, 1199149200],
    "miesiac": [1, 1],
    "ghiWm2": [0, 0], "dniWm2": [0, 0], "dhiWm2": [0, 0], "temp2mC": [-3.1, -3.4]
  },
  "atrybucje": ["…"]
}
```

Wymagania szczegółowe w B.3.1. **Opcjonalnie** (jeśli sesja łącza chce oszczędzić przeglądarce pracę): `meta.temperaturyMiesieczneC[12]`, bo Offgrid dziś liczy je sam z `T2m`; ale wtedy trzeba zachować regułę „tylko kompletny rok daje średnie” (✅ `temperaturaKompletne`).

### `GET /v1/historia-dobowa?lat=<°>&lon=<°>&od=<rok>&do=<rok>&nachylenieDeg=<0–90>&azymutDeg=<0–360, N=0>`

```json
{
  "ok": true, "kontrakt": 1, "wersjaSchematu": 1, "wersjaDanych": "0.2.0",
  "plaszczyzna": { "nachylenieDeg": 35, "azymutDeg": 180 },
  "zrodlo": { "bazaPromieniowania": "PVGIS-SARAH3", "jednostka": "kWh/m2/dobe", "dobaWUtc": true },
  "lata": [ { "rok": 2005, "dniKwhM2": [0.41, null, 0.88] } ]
}
```

`dniKwhM2` ma 365/366 elementów od 1 stycznia; `null` = doba niekompletna, **nigdy dopełniana** (✅ jak dziś).

## C.4 Błędy

Zawsze JSON: `{ "ok": false, "kod": "…", "szczegoly": "…", "powtorzyc": true|false, "retryAfterS": 5 }`.

| Kod nowy | HTTP | Odpowiednik dzisiejszy (`KodBleduPvgis`, klucze UI już istnieją) | Zachowanie Offgrid |
|---|---|---|---|
| `SRODOWISKO-PARAMETRY-NIEPOPRAWNE` | 400 | `PVGIS-PARAMETRY-NIEPOPRAWNE` | komunikat o współrzędnych |
| `SRODOWISKO-POZA-ZASIEGIEM` | 422 | `PVGIS-ODRZUCIL-ZAPYTANIE` | „brak danych dla tego miejsca”, wpis ręczny (patrz C.5) |
| `SRODOWISKO-TIMEOUT` | 504 | `PVGIS-TIMEOUT` | „spróbuj ponownie za chwilę” |
| `SRODOWISKO-NIEDOSTEPNE` | 502/503 | `PVGIS-NIEDOSTEPNY` | jak wyżej + użycie ostatniego zapisu z datą |
| `SRODOWISKO-NIEOCZEKIWANY-FORMAT` | wykrywa Offgrid | `PVGIS-NIEOCZEKIWANY-FORMAT` | odrzucenie odpowiedzi |
| `SRODOWISKO-SCHEMAT-NIEOBSLUGIWANY` | 406/501 | (nowy) | „zaktualizuj aplikację” |
| `SRODOWISKO-ZA-DUZO-ZAPYTAN` | 429 | (nowy) | ponowienie po `retryAfterS` |

Dzisiejsze komunikaty i klucze tłumaczeń (PL/EN/RU) zostają: ✅ `KLUCZ_BLEDU_PVGIS`, `KLUCZ_BLEDU_SERIESCALC` (`lib/lokalizacja/dane-tmy.ts`, `dane-seriescalc.ts`). Zmieniają się tylko kody źródłowe.

**Retry:** serwer Offgrid ponawia **raz** po 500 ms przy 502/503/504, nigdy przy 4xx; pozostałe ponowienia robi użytkownik.

## C.5 Co przy braku danych (zachowanie Offgrid, sprawdzone w kodzie)

| Sytuacja | Zachowanie Offgrid |
|---|---|
| Brak TMY (punkt poza zasięgiem, serwer niedostępny, brak sieci i brak zapisu) | ekrany PV pokazują „brak danych nasłonecznienia” i **nie liczą** (`INCOMPLETE`); dostępne jest ręczne wpisanie miesięcznych sum GHI i średnich temperatur (✅ `nadpisanie-nasloneczenia.ts`, klucz `offgrid.pvgis-tmy-nadpisanie.v1`). **Dla kreatora „Twój system w 10 minut”**: uzysk PV w kWh/kWp/dobę wpisuje użytkownik, jak dziś (✅ `KreatorSystemuInput.uzyskPvKwhNaKwpDobe`) |
| Brak stref | użytkownik wpisuje strefę/wysokość sam; wynik oznaczony jako dana użytkownika (19.15 pkt 1) |
| Brak klimatu miesięcznego | M6: użytkownik wpisuje 12 średnich temperatur (✅ jak dziś) |
| Brak historii dobowej | ekran „Deficyty miesięczne” dalej przyjmuje historię z pomiaru lub wpisaną ręcznie (✅ `ZrodloHistorii`: `pomiar-budynku`, `wpisane-reczne`) |
| Baza zwraca `null` z powodem | Offgrid pokazuje powód; **nigdy** nie zamienia na 0 ani na wartość z innego źródła |
| Użytkownik poza zasięgiem bazy | Brak awaryjnego sięgania do PVGIS (19.15 pkt 1) ⛔ (patrz D1) |

## C.6 Cache i prywatność

- **Serwer środowiskowy:** odpowiedzi są niezmienne dla pary (komórka siatki, `wersjaDanych`): `Cache-Control: public, max-age=86400, stale-while-revalidate=604800`, `ETag: "<wersjaDanych>-<komórka>-<skrót>"`, obsługa `If-None-Match`. Klucz cache = **komórka**, nie surowe współrzędne.
- **Serwer Offgrid:** przed wywołaniem **zaokrągla współrzędne do 0,01°** (≈1 km; to zarazem obecna tolerancja dopasowania zapisu `TOLERANCJA_ZAPISU_DEG`) i przesyła tylko je (19.15 pkt 6: usługa dostaje współrzędne zaokrąglone do komórki, nie zna tożsamości użytkownika, nie loguje lokalizacji). Offgrid nie przekazuje identyfikatorów użytkownika ani projektu.
- **Klient (IndexedDB):** zapis rozszerzony o `zrodlo`, `wersjaDanych`, `komorka`, `pobrano`. Klucz `offgrid.pvgis-tmy.v1` → `…v2`; stare zapisy czytane w trybie „źródło: PVGIS (stare dane)” aż do ponownego pobrania. Dziś jest **jedno** miejsce zapisu (ostatnia lokalizacja); projekty z kilkoma lokalizacjami wymagałyby zmiany 🔎.
- **Atrybucje** są częścią każdej odpowiedzi i wyświetlane użytkownikowi („O danych”, 19.10).

## C.7 Co zmienia się w Offgrid (zakres pracy po tej stronie; nie robię tego w tej sesji)

| Element | Dziś (✅) | Po zmianie |
|---|---|---|
| Adaptery | `lib/adapters/pvgis/tmy.ts`, `seriescalc.ts` | `lib/adapters/srodowisko/*`: klient HTTP + walidacja Zod odpowiedzi + mapowanie na istniejące typy `DaneTmy`, `RekordGodzinowy`, `DaneSeriescalc`, żeby silniki (`lib/core`) **nie wiedziały, skąd** dane (spec 6.1: „silnik nie zna źródła”) |
| Trasy | `app/api/pvgis/tmy`, `app/api/pvgis/seriescalc` | `app/api/srodowisko/{profil,tmy,historia-dobowa}`; stare trasy wygaszone po okresie przejściowym (test `lib/pwa/__tests__/precache.test.ts` wymienia je) |
| Zapis klienta | `ZapisTmy`, `KLUCZ_TMY` | wersja 2 z `wersjaDanych` |
| Nowe pola w UI | brak | strefy z podpowiedzią i oznaczeniem „z bazy / wpisane”, `wersjaDanych` w „O danych”, komunikat „nowsze dane” |
| Stopniodni | brak w kodzie | nowy parametr w M6 i w zimie porównywarki (spec 37) |
| Strażnik CI | brak | zakaz adresów dostawców danych w kodzie aplikacji (19.15 pkt 5) |
| Testy | `tmy.test.ts`, `seriescalc.test.ts`, `dane-tmy.test.ts`, `dane-srodowiskowe-narzedzia.test.ts` | test kontraktowy z atrapą odpowiedzi; test „te same dane → te same wyniki co przed migracją” (różnica = klasa „wpływ na wyniki”) |
| Wersja programu | — | zmiana źródła danych podnosi numer wg `CLAUDE.md`; opis „czy zmieniają się liczby” obowiązkowy |

---

# CZĘŚĆ D. Decyzje właściciela i pytania do sesji łącza

## D.1 Decyzje właściciela

| # | Pytanie | Rekomendacja | Warunek zmiany rekomendacji |
|---|---|---|---|
| D1 | Baza środowiskowa pokrywa **dziś tylko Polskę** (19.12), a Offgrid pozwala wybrać 30 krajów (`lib/projekt/kraje.ts`) i dziś działa globalnie przez PVGIS. Co z użytkownikami spoza Polski? | Serwer środowiskowy ma mieć po swojej stronie adapter globalnego TMY (PVGIS na serwerze, nie w aplikacji), z oznaczeniem „poza główną bazą” | jeśli Offgrid ma być wyłącznie polski, można wprost zadeklarować zasięg „PL” i resztę świata odesłać do wpisu ręcznego |
| D2 | Zmiana źródła (PVGIS bez zmian → baza rodziny, inne średnie miesięczne, stopniodni) **zmienia liczby** w istniejących projektach. Czy to „wpływ na wyniki” wymagający Twojej zgody (19.4)? | Tak: migracja z porównaniem „przed/po” na kilku lokalizacjach i Twoim zatwierdzeniem | — |
| D3 | Czy serwer Offgrid może trzymać kopię odpowiedzi (jak dla kursów walut) | Nie; tylko cache HTTP i pamięć klienta | jeśli serwer środowiskowy bywa niedostępny i potrzebna jest odporność |
| D4 | ✅ **Ustalone przez właściciela 26.12.2026: baza środowiskowa tylko podpowiada najniższą temperaturę (`tempMinC`), a użytkownik ją zatwierdza; nic nie zmienia się po cichu.** Zostaje do sprecyzowania definicja podpowiedzi (okres, powtarzalność; pytanie 5 w D.2). | Podpowiedź z jawną definicją, wartość wpisuje i zatwierdza użytkownik | zakaz podpowiedzi, jeśli definicja nie jest bezpieczna dla Voc zimą |
| D5 | Dwie metody ogrzewania (średnie miesięczne vs stopniodni) obok siebie czy jedna | Obok siebie z oznaczeniem, do czasu testu na kilku budynkach | Gdy test krzyżowy pokaże zgodność <5 %, wybrać jedną |
| D6 | Stała `ρ·cp/3600` 0,335 vs 0,34 | Zostawić 0,335 (z fizyki), w teście krzyżowym tolerancja 2 % | uzgodnić ze Szkieletowym wspólną stałą |
| D7 | Wprowadzić pole `azymutBudynkuDeg` i wymiary połaci do koperty (jeśli Szkieletowy je ma) | Tak, to najcenniejsze pole dla PV | jeśli Szkieletowy nie przechowuje orientacji, nie dodawać |
| D8 | Historia dobowa jest na **płaszczyznę** (nachylenie, azymut), a paczka może pomieścić skończony zestaw. Które płaszczyzny dołączać, a resztę pobierać na żądanie? | 3–5 standardowych płaszczyzn w paczce, dowolna inna na żądanie online | jeśli użytkownicy zwykle wpisują własne kąty, dołączyć gęstszą siatkę kosztem rozmiaru |
| D9 | Kiedy paczka „dla miejscowości” jest za daleko od punktu użytkownika (odległość i różnica wysokości)? | Próg ustala serwer; powyżej progu przygotowuje paczkę dla punktu | — |
| D10 | ✅ **Liczba miejscowości: ustalone przez właściciela 26.12.2026: telefon trzyma offline do 5 miejscowości.** ⛔ Otwarte: jak długo serwer trzyma stare wersje paczek? | Starsze wersje 12 miesięcy | — |

## D.2 Pytania do sesji budującej łącze (rzeczy, których nie da się sprawdzić w tym repo)

**Po stronie Szkieletowego:**
1. Czy ma i czy może wyeksportować: `azymutBudynkuDeg`, wymiary połaci, wysokość kalenicy i okapu, typ dachu, liczbę kondygnacji? (A.4)
2. Jak definiuje `htrWK`: czy wlicza grunt, czy mostki, które mostki? Czy `Qtr` zawiera przegrody wewnętrzne? (A.3)
3. Czy `λ` każdej warstwy ma status (`karta-producenta`, `norma`, `orientacyjne`)? Czy trzyma gęstość i ciepło właściwe warstw?
4. Jakie wartości `n` i `ηrek` są domyślne i czy część wymian omija rekuperator?
5. Jakiej wersji paczki środowiskowej używa dziś do liczenia (pole `wersjaPaczkiSrodowiskowej`)? Czy jego HDD to definicja A?
6. Czy eksport będzie plikiem (18.16) czy od razu łącznikiem (rozdz. 20)? Offgrid przyjmie to, co jest w standardzie, w tej kolejności: plik pierwszy.

**Po stronie serwera „Dane środowiskowe”:**
1. Aktualne nazwy pól i jednostki paczki (schemat v3 wg adnotacji 07.10.2026) wobec propozycji z C.3; czy klimat miesięczny niesie HDD miesięcznie czy tylko rocznie? (B.3.3)
2. Czy da się obsłużyć `czasUtcS` po zastosowaniu offsetu i `miesiac[]` z nominalnego znacznika? (B.3.1)
3. Wariant TMY z horyzontem terenu i bez; które z nich jest w bazie? (B.3.1 pkt 5)
4. Źródło i dokładność wysokości n.p.m.; strefy: czy pasy graniczne są w danych? (B.3.4)
5. Czy definicja `tempMinC` może być sprecyzowana (okres, powtarzalność) tak, by była bezpieczna do doboru stringów? (D4)
6. Rytm wydań dla konsumentów (19.15 pkt 3: otwarte) i polityka zgodności wstecznej `/v1`.
7. Uwierzytelnianie aplikacji wobec serwera i limity zapytań (C.2).
8. Zasięg geograficzny i polityka dla punktów poza zasięgiem (D1).
9. **Paczki miejscowości (B2):** czy serwer zbuduje paczki z częściami `rdzen`, `tmy`, `historia`, opcjonalnie `uzyski` i `horyzont`; jak adresuje paczkę (komórka, miejscowość, punkt); jaki jest realny rozmiar po kompresji (potwierdzenie szacunku z B2.1)?
10. Czy manifest może niesieć `rewizjaPaczki`, `korekty[]` z metodą i źródłem oraz SHA-256 każdej części, i czy serwer przechowuje stare wersje paczek (D10)?
11. Czy wyszukiwanie nazw miejscowości (`/v1/miejscowosci?q=`) i rozwiązywanie współrzędnych na paczkę będą po stronie serwera, tak by telefon nie pobierał całego zbioru PRNG?

---

## E. Dodatek: ściągawka nazw (Offgrid ↔ proponowane pole kontraktu)

| Pole w kodzie Offgrid | Typ / jednostka | Pole w kontrakcie | Skąd w kontrakcie |
|---|---|---|---|
| `RekordGodzinowy.czasUtcMs` | ms UTC (po offsecie) | `godziny.czasUtcS` × 1000 | `/v1/tmy` |
| `RekordGodzinowy.ghi` / `dni` / `dhi` | W/m² | `ghiWm2` / `dniWm2` / `dhiWm2` | `/v1/tmy` |
| `RekordGodzinowy.tempC` | °C | `temp2mC` | `/v1/tmy` |
| `MetadaneTmy.bazaPromieniowania`, `rokOd`, `rokDo`, `wysokoscNpmM`, `przesuniecieCzasuH` | tekst, rok, m, h | `zrodlo.*`, `punkt.wysokoscNpmM` | `/v1/tmy` |
| `DaneTmy.temperaturyMiesieczneC[12]` | °C | liczone z `temp2mC` albo `klimat.miesiace[].tempSredniaC` | `/v1/tmy`, `/v1/profil` |
| `RokHistorii.dni[]` | kWh/m²/dobę, `null` | `lata[].dniKwhM2[]` | `/v1/historia-dobowa` |
| `StrefaSniegowa` 1–5 | — | `strefy.snieg.strefa` | `/v1/profil` |
| `StrefaWiatrowa` 1–3 | — | `strefy.wiatr.strefa` | `/v1/profil` |
| `StrefaKlimatyczna` 1–5 | — | `strefy.klimat.strefa` (+ `tempObliczeniowaC`) | `/v1/profil` |
| `wysokoscNpmM` (`WIELKOSCI`, −500…9000) | m | `punkt.wysokoscNpm.wartoscM` | `/v1/profil` |
| `temperaturaMinC` (`WIELKOSCI`, −70…30), `tminC`, `temperaturaMinimalnaC` | °C | `ekstrema.tempMinC.wartosc` (podpowiedź) | `/v1/profil` |
| `glebokoscPrzemarzaniaCm` / `…M` | cm / m | `strefy.przemarzanieCm.wartosc` | `/v1/profil` |
| `srednieTemperaturyMiesieczneC[12]` | °C | `klimat.miesiace[].tempSredniaC` | `/v1/profil` |
| (brak) stopniodni | K·d | `klimat.miesiace[].hddA_KD`, `hddB_KD` | `/v1/profil` |
| `ZapisTmy.pobrano` | ISO 8601 | stempel klienta; serwer: `wersjaDanych` | klient |

## F. Co sprawdziłem w kodzie, co wziąłem z dokumentów, co zgaduję

**Sprawdzone w kodzie (✅):** adaptery PVGIS i ich schematy; trasy `app/api/pvgis/*`, `app/api/kursy`; pamięć lokalna TMY i nadpisania; `RekordGodzinowy` i jego walidacja; model Muneera (użycie `ghi`, `dni`, `dhi`, `czasUtcMs`); uzysk i bilans godzinowy porównywarki; wejścia wszystkich modułów ogrzewania, stress-testów, PV i M14 wymienionych w tabelach; wzory śniegu i wiatru; stałe `ρ·cp`; `WIELKOSCI`; brak stopniodni, importu budynku, modułu rozdzielnic i zużycia prędkości wiatru z TMY.

**Z dokumentów (📄):** standardy 18.15, 18.16, 19, 20; spec porównywarki sekcje 6.1, 32, 37, 57; lista zadań (wpisy o integracji i o zimie z ociepleniem); `docs/memory.md` (granica D70, decyzje o imporcie ze Szkieletowego); `docs/wklad-do-standardu.md` (kontrakt danych pogodowych).

**Zgaduję lub nie wiem (🔎):** wszystko o wnętrzu Szkieletowego (czy ma azymut, wymiary połaci, gęstość materiałów, definicję `htrWK`); aktualny schemat paczki i serwera środowiskowego; hosting Offgrid i jego limity funkcji; czy `use_horizon` w PVGIS TMY powoduje podwójne liczenie zacienienia terenowego; liczba zapytań dziennie.
