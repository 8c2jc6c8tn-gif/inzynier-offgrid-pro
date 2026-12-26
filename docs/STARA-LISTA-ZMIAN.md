# Historia wersji programu Inżynier Offgrid

Zasady numeracji: `docs/wersjonowanie.md`. Najnowszy wpis na górze; jego numer musi zgadzać się z `package.json` (pilnuje tego test). Każdy wpis ma linię „Wpływ na liczby”.

## [3.64.7] — 24.12.2026

Interfejs na telefonie, trzecia partia. (1) **Nagłówek pulpitu** na telefonie (poniżej 640 px) zajmuje 82 px zamiast 190: nazwa programu i jeden rząd ikon (lokalizacja, tryb Live, perspektywy, ustawienia, dzwonek, motyw); podpisy ikon zostają dla czytników ekranu i w podpowiedziach, a nazwa projektu jest w karcie „Mój projekt” tuż pod spodem (na szerszych ekranach nagłówek bez zmian). Karta projektu i odstępy pulpitu są niższe; pierwszy rząd kafli zaczyna się o ok. 190 px wyżej. (2) **Cele dotyku 44 px** na ekranie dotykowym (`pointer: coarse`) w całej aplikacji, wg pomiaru w emulacji iPhone’a 13 na ok. 320 ekranach: wszystkie rozmiary przycisku `Button` (też szerokość), okruszki nad ekranami (były 28 px), linki „zobacz też” i „→” pod wynikami, pola w tabelach i formularzach (były 32–40 px), podsumowania rozwijanych sekcji, zaznaczanie grup kolorów w Ustawieniach, pole wyboru w `PoleCheckbox`. Strażnik w `lib/__tests__/cele-dotyku.test.tsx` pilnuje, żeby nowe pole z `min-h-8/9/10` miało też minimum dla dotyku. Pominięte celowo: moduły pogodowe, linki w środku zdania (wyjątek WCAG 2.5.8) i przyciski mapy (biblioteka MapLibre).

Wpływ na liczby: brak. Zmiany tylko w wyglądzie i układzie na telefonie.

## [3.64.6] — 24.12.2026

Audyt dostępności w CI. Nowy test `e2e/dostepnosc.test.mjs` (część `pnpm test:e2e`, job „E2E Service Worker”) sprawdza regułami axe-core wszystkie ekrany aplikacji na buildzie produkcyjnym, w motywie jasnym i ciemnym, na telefonie 390 px; każda nowa uwaga wywala test z listą „ekran: reguła (liczba) element”. Pominięta jest tylko strona deweloperska `/wzornik` (pokazuje stan hover przez stałą klasę). `axe-core` 4.14.0 dodany do `devDependencies` (do tej pory tylko zależność pośrednia). Negatywnie sprawdzone: po włączeniu `/wzornik` test pada na znanym kontraście.

Wpływ na liczby: brak, zmiana tylko w testach i zależnościach deweloperskich (aplikacja dla użytkownika bez zmian).

## [3.64.5] — 26.12.2026

Domknięcie punktu B12 audytu Y.11 (przebieg 5): usunięte puste listy zapadkowe `scripts/i18n-ui-guard-baseline.json` i `scripts/stopy-guard-baseline.json` razem z obsługą listy w strażnikach `check-i18n-ui-guard` i `check-stopy-guard` (11.9: pusta lista = strażnik w pełni ostry, plik do usunięcia) oraz jednorazowym narzędziem `scripts/migracja-i18n-ui.mjs`, które bez listy nie ma już czego migrować. Strażniki działają tak samo ostro jak przed zmianą (każdy nowy tekst wpisany wprost albo twardy stop bez wpisu w rejestrze dalej zatrzymuje CI). Dopisana kontrola różnicowa przebiegu 5 dla zmian z 3.62.6 i 3.63.3.

Wpływ na liczby: brak. Zmiany tylko w skryptach kontrolnych i dokumentacji.

## [3.64.4] — 25.12.2026

Limit czasu jednego testu: 60 s zamiast domyślnych 5 s (`testTimeout` w `vitest.config.mts`). Nexus uruchamia `pnpm test` z limitem 2 procesorów i tam test `liczby-w-widoku` przekraczał 5 s, więc nowa wersja nie weszłaby na serwer. Treść testów bez zmian. Przy limicie 2 procesorów przeszły wszystkie (4426, ok. 11 min; limit Nexusa to 20 min).

Wpływ na liczby: brak.

## [3.64.3] — 24.12.2026

`nexus.json`: przed każdą nową wersją Nexus (od 1.60.0) uruchamia `pnpm test` na osobnej kopii bez internetu, haseł i bazy; bez wyniku pozytywnego wersja nie wchodzi. Po podmianie adres `/` musi odpowiedzieć 200, inaczej serwer wraca do poprzedniej wersji. Testy muszą więc działać bez internetu i ustawień. Plik celowo nie opisuje budowania ani startu: te dane dla tego projektu trzyma Nexus. Sprawdzone lokalnie w piaskownicy systemd Nexusa (limit 2 GB, bez internetu), nie na serwerze.

Wpływ na liczby: brak.

## [3.64.2] — 24.12.2026

Archiwizacja `docs/memory.md` (GOD BOOK W.7, standard 14.6): 171 sekcji z okresu 25.09–26.11.2026 przeniesionych 1:1 do `docs/memory-archiwum/09…15`, plik aktywny zmniejszony z 431 KB do ok. 61 KB, do Skrótu aktywnego dopisany punkt 10 (pułapki i zasady z archiwizowanego okresu), `INDEKS.md` z listą numerów D# per plik. Dowód bezstratności: rekonstrukcja identyczna co do bajta z oryginałem. Tylko dokumentacja, kod bez zmian.

Wpływ na liczby: brak.

## [3.64.1] — 24.12.2026

Data i godzina zgodnie z językiem interfejsu (standard 17.13). Cztery miejsca wypisywały znacznik czasu przez `toLocaleString()` albo `toLocaleTimeString()` bez podanego locale, więc format szedł za ustawieniami przeglądarki, a nie za językiem aplikacji: „Pobrano” przy kursach walut (`waluta-wybor`), czas zdarzeń w historii (`historia-zdarzen`) oraz czas próbki i alarmu w „Pomiarach na żywo”. Dodane `formatujDateICzas` i `formatujCzas` w `lib/i18n/liczby.ts` oraz hak `useFormatCzasu()`; test `liczby-w-widoku` zabrania teraz także wywołań `toLocale…String()` bez locale. Przy okazji usunięty jednorazowy skrypt `scripts/migracja-i18n-ui.mjs` (lista zapadkowa tekstów interfejsu jest pusta) i zweryfikowana z kodem lista zadań (14 wpisów oznaczonych jako zrobione).

Wpływ na liczby: brak. Zmienia się tylko zapis daty i godziny (np. „18.10.2026, 14:05:09” w polskim, „18/10/2026, 14:05:09” w angielskim interfejsie).

## [3.64.0] — 24.12.2026

Nowy ekran **„Twój system w 10 minut” (kreator)** — jedna ścieżka od zużycia do wstępnego doboru całego układu, z jedną stroną werdyktu (analiza rynkowa 04.11.2026, poz. 2). Cztery kroki (zużycie, magazyn, panele PV, instalacja) i krok „Werdykt”: pojemność magazynu (znamionowa i w Ah), napięcie układu, moc falownika, bezpiecznik DC z rozłącznikiem, liczba paneli i moc PV, nadwyżka PV i czas doładowania po dobach autonomii, przekrój kabla DC ze spadkiem napięcia. Kreator **nie ma własnej fizyki** — łączy istniejące silniki („Dobór pojemności”, „Dobór mocy falownika”, „Napięcie systemowe”, „Dobór bezpiecznika i rozłącznika”, „Dobór przekroju kabla”); kabel liczony na prąd najmniejszego bezpiecznika. Zużycie i moc szczytowa można wstawić z listy odbiorników; wyniki trafiają do projektu (pojemność znamionowa, napięcie, falownik, panele, moc PV, przekrój). Strona werdyktu ma druk (PDF z przeglądarki). Uzysk PV (kWh/kWp na dobę miesiąca projektowego) wpisuje użytkownik — kreator nie zgaduje go bez danych pogodowych. Narzędzie AI `policz_twoj_system`. Wyeksportowano funkcję `rekomendujNapiecieV` z silnika „Napięcie systemowe” (ta sama reguła progów 1000/3000 W).

Wpływ na liczby: żaden istniejący ekran nie zmienia wyniku (wyeksportowanie `rekomendujNapiecieV` bez zmiany zachowania). Nowy silnik `kreator/twoj-system` 1.0.0. Przy prądzie DC powyżej ok. 150 A tabela kabli (do 35 mm² Cu) nie ma przekroju — kreator pokazuje wtedy podpowiedź wyższego napięcia zamiast liczby.

## [3.63.6] — 24.12.2026

Przegląd dostępności całej aplikacji (automatyczny audyt axe-core 4.14 na 310 trasach, telefon 390 px, motyw jasny i ciemny; przed poprawkami 26 uwag w jasnym motywie, po poprawkach 0 na ekranach użytkownika i 0 w ciemnym). Poprawione: (1) **kontrast wzoru pod wynikiem** (`opacity-70` dawało 3,4–4,4:1, teraz `opacity-85`, powyżej 4,5:1) na ok. 20 ekranach; (2) **kolor „destructive”** (przycisk usuwania konta i ostrzeżenia) ciemniejszy w motywie jasnym, kontrast 4,0 → ok. 4,7:1; (3) **czerwony tekst twardego stopu w motywie ciemnym** („Obwód pre-charge”, „Przechowywanie i recykling ołowiu”) używa tokenu tekstowego zamiast koloru obramowania; (4) **hover przycisku-linku**: rozjaśnianie (kontrast 3,45:1) zastąpione przyciemnieniem; (5) **ikona dzwonka bez powiadomień** dostała rolę `img` (aria-label na samym `span` był niedozwolony); (6) **przewijana tabela porównawcza** jest dostępna z klawiatury (fokus + pierścień).

Wpływ na liczby: brak, zmiany tylko w wyglądzie i atrybutach dostępności. Zmiana barw: przycisk „Usuń konto” i niektóre ostrzeżenia czerwone są o ton ciemniejsze w motywie jasnym.
## [3.63.5] — 24.12.2026

Tylko dokumentacja: decyzja D114 (raporty błędów w pełnym zakresie, baza na własnym serwerze VPS) i przekazanie prac kolejnej sesji w `docs/przekazanie-diagnostyka-awarii.md`. W działaniu aplikacji nic się nie zmienia; diagnostyka nie jest jeszcze wdrożona.

Wpływ na liczby: brak.

## [3.63.4] — 24.12.2026

Ekran „Uziemienie małej instalacji” (M12/E38) mówi do właściciela jachtu właściwymi słowami. Krytyczne ostrzeżenie o podwójnym połączeniu N–PE ma osobny tekst dla jachtu (keja, kadłub, metalowe części jachtu) zamiast słupka, kampera, podwozia i karoserii; tekst dla kampera nie wspomina już o jachcie. Tak samo dopasowane: opis pętli zwarcia, schemat i zdanie o samym połączeniu z ziemią (na jachcie: z wodą). PL/EN/RU. Kody i poziomy ostrzeżeń bez zmian; kalkulator 1.3.1.

Wpływ na liczby: brak.

## [3.63.3] — 24.12.2026

Naprawy bezpieczeństwa po audycie Y.11, przebieg 5 (B1–B5, D113). (1) **Adres powrotu po logowaniu** przyjmuje wyłącznie ścieżkę w tej aplikacji: odrzuca `\`, znaki sterujące, zbyt długie adresy i powrót na ekran logowania (wcześniej spreparowany link mógł po zalogowaniu kluczem dostępu przenieść na obcą stronę). (2) **Asystent AI ma limity po stronie serwera:** 2000 znaków pytania, 30 pytań na godzinę z jednego adresu i 200 na dobę w całej aplikacji; po wyczerpaniu pokazuje, za ile minut spróbować. Przy utracie połączenia pokazuje błąd zamiast zostawać na „Pytam…”. (3) **`/api/*` bez sesji** zwraca kod 401, a nie przekierowanie na stronę logowania. (4) **Żądania zmieniające do `/api/*`** z obcej strony albo bez podanego pochodzenia są odrzucane (403). (5) Usuwanie konta nie pokazuje surowego tekstu błędu usługi, a rozmiar zdjęcia karty jest liczony z faktycznie odebranych danych. Testy e2e nie zawieszają się już przy zamykaniu serwera i czekają na leniwie wczytywane obrazy pulpitu.

Wpływ na liczby: brak.

## [3.63.2] — 24.12.2026

Cele dotyku na telefonie, część druga (po 3.62.3). Na ekranie dotykowym (`pointer: coarse`) mają teraz 44 px: linki menu pulpitu (były 31 px), nazwa projektu w nagłówku i link „Projekty i porównanie” na pulpicie (były 19 px), przycisk motywu (32 px, w zawijanym nagłówku ściskał się do 31 px), przyciski „↑ ↓ Ukryj/Pokaż” kafli w Ustawieniach (28 px) oraz linki „Ekran 1/Ekran 2” w pustym stanie danych nasłonecznienia (24 px). Na myszy bez zmian. Pomiar: Playwright, emulacja iPhone’a 13, elementy `a`, `button`, `select` niższe lub węższe niż 40 px.

Wpływ na liczby: brak. Zmiany tylko w wyglądzie przy obsłudze dotykiem.

## [3.63.1] — 24.12.2026

Audyt zgodności kodu ze standardem (Y.11, przebieg 5): pełny rejestr i reguły dopisane od 18.10.2026. Pięć nowych niezgodności w obsłudze logowania i AI (B1–B5) opisanych z dowodami w `docs/audyt-zgodnosci-kodu.md`; naprawa czeka na decyzję właściciela. Tylko dokumentacja, kod bez zmian.

Wpływ na liczby: brak.

## [3.63.0] — 24.12.2026

Narzut na kursie zawsze podnosi przeliczoną kwotę (D112, decyzja właściciela). Dotąd narzut z Ustawień podnosił tylko kwoty przeliczane ze złotych; przy przeliczaniu waluty na złote je obniżał, więc zakup w euro wychodził taniej, im wyższy narzut. Teraz każda kwota wpisana w innej walucie niż waluta rozliczeniowa rośnie o narzut, dokładnie raz, także na ekranach liczących w złotych i pokazujących wynik w innej walucie. Kwota wpisana w walucie rozliczeniowej nie zmienia się. Pole narzutu jest widoczne w Ustawieniach także przy walucie zł, a przeliczenie pod polem kwoty podaje, że zawiera narzut. Udostępnione porównanie paneli w tej samej walucie u nadawcy i odbiorcy nie jest już przeliczane po kursach z różnych dni.

Wpływ na liczby: tylko przy narzucie większym niż 0 i kwotach w innej walucie niż rozliczeniowa. Przykład: 100 € przy kursie 4,30 zł i narzucie 5% to 451,50 zł (wcześniej ok. 409,50 zł). Przy narzucie 0 (domyślnym) bez zmian. Odebrane porównanie paneli w tej samej walucie zachowuje kwoty nadawcy.

## [3.62.5] — 24.12.2026

Wydajność: ekrany czekające na dane zapisane na urządzeniu pokazują nagłówek od razu. 16 ekranów (Orientacja powierzchni, Tor słońca, Porównywarka paneli, Zima bez sieci, Liczba paneli, Kąt i azymut, Odstęp rzędów, Typ montażu, Wschód–zachód, Złoty środek, Horyzont ze zdjęcia, Analiza zacienienia, Symulacja mrozu, Raport kryzysowy, Magazyn firmy, Agregat jako zapas) zwracało do czasu odczytu projektu i lokalizacji sam szkielet, więc HTML z serwera nie miał tytułu, a pierwszy tekst pojawiał się dopiero po pobraniu i hydratacji całego JS (w pomiarze: ok. 5,4 s na wolnym telefonie wobec ok. 0,8 s na pozostałych ekranach). Nowy komponent `EkranWczytuje` (`components/wzorce/ekran-wczytuje.tsx`) oddaje od razu nawigację, tytuł z „i” i opis, a szkielet tylko pod nimi, w tym samym `<main>` co gotowy ekran (bez przesunięć układu; CLS 0). Pierwszy tekst: 5,4 → 0,8 s. To samo dla `/projekty`, które do tej pory było pustym `<main>`. Test-strażnik: żaden ekran kalkulatora nie zwraca samego szkieletu (`lib/__tests__/ekran-wczytuje.test.tsx`).

Wpływ na liczby: brak. Zmiany tylko w kolejności pojawiania się treści przy ładowaniu.

## [3.62.4] — 24.12.2026

Wydajność pierwszego ładowania pulpitu (przegląd wydajności, pomiar na buildzie produkcyjnym w emulacji iPhone’a 13, łącze „wolne 4G” 1,6 Mb/s, procesor spowolniony ×4). Trzy znaleziska: (1) **kafle pulpitu ładowały pełne obrazy Boba 600×900 (88–178 KB każdy, razem ok. 2 MB), choć wyświetlają tylko górny kwadrat ≤ 128 px**; teraz kafel używa lekkiej kopii 384×384 (`modul-NN-kafel.webp`, 25–51 KB, razem ok. 0,6 MB; generator `scripts/generuj-obrazy-kafli.py`, test-strażnik `lib/pulpit/__tests__/obrazy-kafli.test.ts`), pełne obrazy zostają dla banera strony modułu; (2) **cztery rodziny czcionek miały preload na każdej stronie**, a domyślna jest tylko Inter — pozostałe trzy (Source Sans, Roboto, Lato) ładują się dopiero po wybraniu w Ustawieniach (oszczędność ok. 180 KB na każdej stronie); (3) **pulpit „skakał” po hydratacji** (CLS 0,42): nazwa projektu w nagłówku i karta „Mój projekt” pojawiały się dopiero po odczycie z pamięci urządzenia i spychały kafle w dół; teraz miejsce jest zarezerwowane (CLS 0,02). Pomiar pulpitu: największy element (LCP) 4,4 → 2,2 s, zdarzenie load 15 → 7 s, czcionki 10 plików/311 KB → 2 pliki/130 KB.

Wpływ na liczby: brak. Zmiany tylko w ładowaniu zasobów i układzie pulpitu. Skutek uboczny: Service Worker prekesza dodatkowe ok. 0,6 MB (lekkie kopie obok pełnych obrazów).

## [3.62.3] — 24.12.2026

Interfejs na telefonie (iPhone). Audyt 310 tras w emulacji iPhone’a 13 (390 px): żaden ekran nie wystaje poza szerokość, ale 33 ekrany miały pola formularza z czcionką poniżej 16 px (iOS Safari przybliża wtedy całą stronę przy kliknięciu pola i sam jej nie oddala) oraz bardzo małe cele dotyku. (1) **Pola tekstowe, listy wyboru i pola wielowierszowe mają na ekranie dotykowym 16 px** (jedna reguła w `globals.css`, `@media (pointer: coarse)`); na komputerze rozmiary bez zmian. (2) **„?” i „i” mają niewidoczny obszar dotyku 44 px** (wcześniej 16×19 px przy każdym polu). (3) **„← Wstecz”, link projektu i okruszki** mają na dotyku wysokość min. 44 px (okruszki 28 px). (4) **Jeden komponent `LinkPowrotu`** zamiast pięciu skopiowanych linków „← Pulpit” (lista modułu, projekty, ustawienia, perspektywy, wpis perspektywy).

Wpływ na liczby: brak. Zmiany tylko w wyglądzie i obsłudze dotykiem.

## [3.62.2] — 24.12.2026

Liczby wyników zgodnie z językiem interfejsu (standard 17.13, D215 z rodziny aplikacji). 37 ekranów wypisywało wynik główny wprost z `toFixed` („12.5 W”, „1.25 DC/AC”), więc w polskim i rosyjskim interfejsie liczba miała kropkę zamiast przecinka (teksty przekazywane przez `t()` miały separator poprawny, te wypisane bezpośrednio w JSX nie). Nowy formatownik `fx(x, n)` z `useFormaty()` daje dokładnie `n` miejsc po przecinku, z separatorem języka; użyty w 44 miejscach (m.in. wynik główny „Straty okablowania DC”, „Wind chill”, „COP pompy ciepła”, „UPS krytyczny”, „Dobór pojemności baterii”, lista punktów lokalizacji; „Pomiary na żywo” formatuje przez ten sam hak). Moment dokręcania śrub (`formatujMoment`) nie używa już stałego `pl-PL`: przyjmuje formatownik języka (angielski „4–4.5 N·m”). Nowy test `liczby-w-widoku` skanuje źródła po drzewie składni i zabrania stałego locale oraz `toFixed` wypisanego wprost jako treść JSX.

Wpływ na liczby: brak (te same wartości i liczba miejsc po przecinku; zmienia się tylko zapis: separator i grupowanie tysięcy wg języka, np. „1 234,5” zamiast „1234.5”).

## [3.62.1] — 24.12.2026

Ciasteczka sesji logowania zawsze z flagami bezpieczeństwa (standard 7.10 pkt 2, wymienione dla tego projektu w `AKTUALIZACJE.md` z 9.12.2026). Dotąd flagi `HttpOnly`, `Secure`, `SameSite=Lax` były podane tylko w opcjach klienta logowania, a przy zapisie ciasteczka (odświeżenie sesji w `proxy.ts`, zapis z akcji serwera) brano opcje przekazane przez bibliotekę, które mogłyby je osłabić. Teraz funkcja `wymusOpcjeCiasteczka` nakłada flagi na każde ciasteczko sesji, a resztę opcji (czas życia, domena) zostawia. Nowe testy: funkcja (nadpisanie słabszych flag, zachowanie `maxAge`, w tym 0 przy wylogowaniu) i `proxy.ts` z ciasteczkiem zapisanym przez bibliotekę bez `HttpOnly` (test pada bez poprawki).

Wpływ na liczby: brak. Logowanie działa tak samo; zmieniają się wyłącznie nagłówki `Set-Cookie`.

## [3.62.0] — 23.12.2026

Prąd zwarciowy baterii z napięcia pełnego naładowania (D111, decyzja właściciela). „Analiza zwarciowa”, „Dobór bezpiecznika DC” i „Detekcja zwarcia e-fuse” pytają teraz o **napięcie baterii przy pełnym naładowaniu** (liczba ogniw × maksymalne napięcie ładowania ogniwa z karty katalogowej albo napięcie końca ładowania z BMS/falownika), a nie o znamionowe: naładowana bateria ma napięcie wyższe, więc prąd zwarciowy z napięcia znamionowego wychodził zaniżony, w stronę niebezpieczną. Nowa liczba projektu „Napięcie baterii przy pełnym naładowaniu” (`napiecieNaladowaniaV`) łączy te trzy ekrany; pole nie bierze już „napięcia układu” z projektu. Etykiety, pomoc pól (PL/EN/RU) i opisy narzędzi AI zmienione; w „Doborze bezpiecznika DC” przykładowa wartość startowa 58,4 V (16 ogniw LiFePO4 po 3,65 V) zamiast 48 V. Silniki „Analiza zwarciowa”, „Dobór bezpiecznika DC” i „Detekcja zwarcia e-fuse” 1.1.0 (wzór bez zmian).

Wpływ na liczby: wzór I = U/R bez zmian, ale wejście ma teraz inne znaczenie, więc wynik rośnie o stosunek napięcia pełnego do znamionowego (np. LiFePO4 16S: 58,4 V wobec 51,2 V, ok. +14%). Zapisane wcześniej wartości w tych polach zostają jako wpisane (to mogło być napięcie znamionowe) — trzeba je poprawić ręcznie; ekran nie podstawia już napięcia układu z projektu.

## [3.61.0] — 23.12.2026

Stawki sieciowe i opłaty na 2027 r. (źródła pierwotne: taryfy OSD zatwierdzone przez Prezes URE 17.12.2026 w Biuletynie Branżowym URE, Informacje Prezesa URE nr 51/2026 i 52/2026). (1) **Nowy okres 2027 w pliku stawek** dla Tauron Dystrybucja, Energa-Operator, Stoen Operator, Enea Operator i — po raz pierwszy — **PGE Dystrybucja** (dziewięć grup: G11, G12, G12w, C11, C12a, C12b, C21, C22a, C22b); stawki 2026 zostają obok. Ważność pliku do 31.12.2027. (2) **Kwoty ogólnokrajowe 2027:** opłata OZE 6,40 zł/MWh, kogeneracyjna 3,41 zł/MWh, jakościowa 0,0358 zł/kWh (odbiorcy ryczałtowi: G z nN, R, C do 16 kW), opłata mocowa — ryczałt bez zmian (4,29 / 10,31 / 17,18 / 24,05 zł/mies.), a dla pozostałych **cztery stawki kwartalne** (0,1925 / 0,2141 / 0,1984 / 0,1950 zł/kWh); VAT 23%; moc bierna (k = 3, tgφ₀ = 0,4) bez zmian. (3) **Zmiany zasad w taryfach 2027, które aplikacja odwzorowuje:** opłata abonamentowa zniknęła z taryf dystrybucyjnych (rozporządzenie taryfowe z 3.09.2026) — w danych 2027 abonament = 0, a abonament sprzedawcy wpisuje się w „opłacie handlowej”; stawka jakościowa dla grup C o mocy umownej powyżej 16 kW jest od 2027 **strefowa** (godziny stref w taryfie PSE) — rachunek dla takiej firmy prosi o stawkę z faktury i mówi dlaczego. (4) **Opłata mocowa dla firm przy energii rocznej** (ekrany „Opłata mocowa”, „Magazyn firmy”, rachunek): stawka obowiązująca najdłużej w roku z informacją, że zmienia się w ciągu roku. (5) Rok domyślny rachunku i porównywarki taryf to 2027, a rok bazowy ścieżki cen i porównania scenariuszy — rok ważności danych; teksty pomocy: „2026 i 2027”.

Wpływ na liczby: dla rozliczeń 2026 bez zmian. Dla 2027 pierwszy raz liczy się z danych aplikacji (wcześniej tryb faktury z ostrzeżeniem). Rachunek firmy w grupie C powyżej 16 kW w 2027 wymaga jakościowej z faktury. Silniki „Rachunek za prąd”, „Opłata mocowa” i „Strumienie przychodów magazynu” 1.1.0. Porównanie scenariuszy i ścieżka cen mają rok bazowy 2027 zamiast 2026.

## [3.60.0] — 23.12.2026

Poprawki po przeglądzie całej aplikacji. (1) **Zgubiony minus przy współczynniku temperaturowym** — dodatnia β (Voc) albo γ (Pmax) jest teraz błędem danych na ekranach „Zimowy stress-test MPPT”, „Dopasowanie tablicy PV do falownika”, „Łączenie paneli ze stacją zasilania” i „Wpływ temperatury”; wcześniej obniżała wyliczone napięcie na mrozie i ekran mógł pokazać „bezpiecznie” przy przekroczonym limicie wejścia. Liczby projektu β i γ przyjmują tylko wartości nie większe od zera. (2) **Pole wyczyszczone po wpisaniu własnej liczby** znów wypełnia się z projektu przy następnym wejściu na ekran. (3) **Nowy projekt** nie dostaje już identyfikatora usuniętego projektu (mógł przejąć jego resztki albo stracić dane przez trwające usuwanie). (4) **Błąd odczytu szkicu po przełączeniu projektu** daje pusty formularz, a nie dane poprzedniego projektu, i nie kasuje szkicu, którego nie dało się odczytać. (5) Ekrany „Dom – sieć” i „Firma – sieć” po dacie ważności stawek (31.12.2026) pokazują informację, że mogą być nieaktualne. (6) Narzędzie AI symulacji ładowania przy zerowej mocy zwraca „nie naładuje się” zamiast nieskończoności. (7) Pulpit na telefonie nie wystaje już poza ekran (menu zawija się), a z tekstów „Trybu Live”, logowania i „Perspektyw” usunięte wewnętrzne ścieżki plików dokumentacji.

Wpływ na liczby: wzory bez zmian. Zmienia się tylko wynik dla dodatniej β/γ — zamiast liczby jest błąd danych (stary wynik był błędny i zaniżał napięcie). Pole wcześniej wyczyszczone może dostać wartość z projektu.

## [3.59.0] — 26.11.2026

Domknięcie podpięć do projektu (D110). Połączone z liczbami projektu: napięcie systemowe w „Doborze przekroju kabla” i „Optymalizacji trasy kabla”, zapotrzebowanie dobowe w „Symulacji miesiąca zachmurzenia”, kąt pochylenia panelu w „Czystości i śniegu”, pojemność pakietu w „Pierwszym uruchomieniu” i „Trybie uproszczonym”, temperatura w miejscu montażu w „Sztywnieniu izolacji”. Listy napięć w „Demontażu pakietu” i „Urządzeniu 12 V bezpośrednio” wybierają napięcie z projektu, gdy jest jedną z opcji listy. Pojemność akumulatora UPS świadomie bez połączenia.

Wpływ na liczby: wzory bez zmian. Puste pola (i domyślne 48 V w „Demontażu pakietu”) mogą dostać wartość z projektu; wpisane wcześniej liczby zostają jako własne.

## [3.58.0] — 26.11.2026

Decyzje właściciela z 26.11.2026 (D109). (1) **Pięć nowych liczb projektu:** rezystancja wewnętrzna magazynu [Ω] (Analiza zwarciowa, Detekcja zwarcia e-fuse, Dobór bezpiecznika DC), liczba stringów równoległych (Analiza zwarciowa, Ochrona stringów), strefa wiatrowa i wysokość n.p.m. (Złoty środek, Ogrodzenie PV, Wiatr powyżej 30°; Obciążenie dachu śniegiem — tylko wysokość), zużycie paliwa przy 80% obciążenia (Agregat jako zapas, Deficyty miesięczne). (2) **Suwaki kąta nachylenia** na „Kąt i azymut” i „Złoty środek” biorą kąt z projektu i pokazują znacznik pod suwakiem. (3) **Dni autonomii** — pole liczbowe zamiast listy 1/2/3/5/7 (typowe wartości w „?”), połączone z projektem; wcześniejszy wybór z listy przechodzi do pola. (4) Pod „prądem zwarciowym w tym punkcie” (Dobór bezpiecznika-rozłącznika, Wyłączniki nadprądowe DC) dopisek: wartość z projektu dotyczy baterii, dla obwodu PV wpisz własną z Analizy zwarciowej.

Wpływ na liczby: wzory bez zmian. Puste pola podpięte do nowych liczb projektu mogą dostać wartość z projektu (wypełniony ekran pokaże wynik); wpisane wcześniej liczby zostają jako własne. „Dni autonomii” przyjmują teraz dowolną liczbę dni (np. 4), wynik liczony tym samym wzorem.

## [3.57.0] — 25.11.2026

Decyzje właściciela z 25.11.2026 (D108). (1) **Kraj projektu** — wybór na stronie projektów (domyślnie Polska). Kwoty urzędowe (taryfy, ceny i opłaty z rachunku, opłata mocowa, moc bierna, RCE, depozyt, dotacje) są w walucie kraju projektu — bez wyboru waluty, z przeliczeniem przy polu; obliczenia na polskich danych dostają je w PLN po kursie NBP. Ekrany kafli „Dom – sieć” i „Firma – sieć” dla projektu poza Polską pokazują informację, że stawki i przepisy są polskie. (2) **Pojemność nominalna** zamiast „użytecznej” w polach „Okna słonecznego”, „Prognozy SoC”, „Ładowania z agregatu” i „Porównania technologii magazynów” — SoC liczy się od pełnej pojemności (kalkulatory tak liczyły; poprawione etykiety, pomoc i opisy narzędzi AI). (3) Nowe liczby projektu: **minimalny SoC** (blackout, strategia zamarzania, prognoza SoC), **zużycie dobowe zimą** (blackout, awaria stringa zimą), **prąd zwarciowy magazynu** (wynik „Analizy zwarciowej” → dobór bezpieczników, wyłączników i kabli), **azymut paneli** (7 ekranów PV; konwencja N = 0°, S = 180°).

Wpływ na liczby: wzory bez zmian. Pola pojemności na czterech ekranach należy wypełniać pojemnością nominalną (tak liczyły kalkulatory — wcześniej etykieta sugerowała użyteczną, co zaniżało wynik). Dla projektu w Polsce kwoty urzędowe liczą się jak dotąd.

## [3.56.0] — 25.11.2026

Nowy ekran **„Bilans zapotrzebowania”** w module 2 (decyzja właściciela D-3, karty 24.11.2026). Sumuje dobowe zużycie z ekranów, które użytkownik już wypełnił — lista odbiorników („Zużycie per urządzenie”, ta sama dla budynku i mikroinstalacji), bojler C.W.U., wampiry energetyczne (standby × 24 h), pobór własny falownika, urządzenia zmienne z płytą indukcyjną, kategorie specjalne i urządzenie sezonowe — bez wpisywania drugi raz. Każdą pozycję można odznaczyć (np. gdy urządzenie jest już na liście odbiorników); niewypełniony ekran jest wymieniony, nie zgadywany. Wynik: doba typowa i najgorszy miesiąc (z tabelą 12 miesięcy), z buforem z ekranu „Bufor na rozbudowę” i bez; do projektu (pasek „Zapisz w projekcie”) trafia wybrana liczba bez bufora. Ekrany bojlera, poboru falownika, urządzeń zmiennych i sezonowości zamieniają szkic na wejście kalkulatora tą samą funkcją co bilans (`lib/zapotrzebowanie/zrodla-bilansu.ts`). Narzędzie AI `policz_bilans_zapotrzebowania`, PL/EN/RU, „?” i „i”.

Wpływ na liczby: nowy wynik (suma istniejących); wzory pozostałych ekranów bez zmian.

## [3.55.0] — 24.11.2026

Waluty (D107, decyzje właściciela na kartach 24.11.2026). (1) **Kursy z NBP** — kursy średnie, tabela A (`api.nbp.pl`; dotąd EBC przez Frankfurter), serwer aplikacji i zapas offline jak dotąd; lew bułgarski tylko z kursem ręcznym (NBP go nie publikuje). (2) **Waluta robocza** = waluta z Ustawień: w niej są wszystkie wyniki i sumy. (3) **Każda kwota ma swoją walutę** — wybór przy polu (w listach osobno dla każdego wiersza), pod polem przeliczenie na walutę roboczą po kursie NBP z datą tabeli; brak kursu = kwota nie jest liczona (komunikat przy polu). (4) Zmiana waluty w Ustawieniach **nie przelicza już wpisanych kwot**; zapisane szkice dostają walutę, w której były zapisane (migracja bez utraty danych). (5) Pod wynikiem rozbicie kwot, gdy na ekranie są co najmniej dwie waluty. (6) Odczyt kwot z cudzego ekranu zawsze przez walutę każdego pola (rejestr `lib/waluta/kwoty-ekranow.ts`) — m.in. „Magazyn firmy” czyta cenę baterii z „Opłacalności magazynu” poprawnie także przy euro. Kwoty z mocy prawa złotowe (taryfy, opłaty, dotacje, RCE) bez wyboru waluty.

Wpływ na liczby: wzory bez zmian. Kursy walut pochodzą z NBP zamiast z EBC (różnica rzędu dziesiątych procenta przy walucie innej niż zł). Po zmianie waluty w Ustawieniach wpisane kwoty zostają w swojej walucie, a wyniki są przeliczane na nową walutę roboczą (wcześniej kwoty były przepisywane po kursie).

## [3.54.0] — 24.11.2026

Projekty instalacji (D106; decyzje właściciela na kartach 23–24.11.2026, naprawy z audytu `docs/audyt-powiazan-ekranow-2026-11-09.md`). (1) **Kilka projektów, jeden otwarty** (`/projekty`): nowy pusty, kopia otwartego, zmiana nazwy, usunięcie; do projektu należy szkic każdego ekranu, profil sprzętu i liczby projektu; dotychczasowe dane to „Projekt 1” (bez migracji). (2) **Liczby projektu** (`lib/projekt/wielkosci.ts`: lokalizacja, temperatura minimalna, zapotrzebowanie dobowe, napięcie układu, pojemności magazynu, DoD, dane panelu w STC, liczba paneli, moc PV, falownik, obwód bateria–falownik, agregat, ciepło budynku) — pole ekranu wypełnia się z projektu od razu (etykieta „z projektu”); liczba wpisana na ekranie jest własna i projekt jej nie nadpisuje (↺ przywraca). (3) **Cichy pasek „Zapisz w projekcie”** na dole ekranu, tylko gdy ekran różni się od projektu; ekrany oferują też wyniki (pojemność użyteczna, bufor starzenia, liczba paneli, moc PV, napięcie rekomendowane, obciążenie cieplne i roczne ciepło). (4) **Porównanie projektów** — tabela liczb obok siebie z wyróżnieniem różnic; karta „Mój projekt” na pulpicie; nazwa projektu w nawigacji. (5) Podpięto ok. 80 ekranów modułów 1–7, 10–12 i M14 (pole łączone z liczbą projektu tylko przy identycznej treści i jednostce). (6) Naprawy z audytu: ostatnia zmiana nie ginie przy wyjściu z ekranu w ciągu 0,5 s (zapis przy odmontowaniu i ukryciu strony); kwota czytana z cudzego ekranu jest przeliczana z waluty, w której ją zapisano; „Starzenie” nie ściga się już z profilem; temperatura minimalna lokalizacji i panel podstawowy z Porównywarki trafiają do ekranów; nieaktualna pojemność nie zostaje w profilu (wynik trafia do projektu tylko po zapisie). (7) Podpowiedź napięcia „Wpisz 24 V” (tryb mikroinstalacji) zastąpiona wypełnianiem z projektu. (8) Asystent AI dostaje liczby projektu i nazwę ekranu (serwer przepuszcza tylko znane wielkości liczbowe i ekrany z rejestru).

Wpływ na liczby: wzory bez zmian. Puste pole podpięte do projektu może teraz dostać liczbę z projektu, więc ekran, który był niewypełniony, pokaże wynik; liczby wpisane wcześniej przez użytkownika zostają (traktowane jako własne). Kwota w „Magazynie firmy” i w raportach czytających szkic innego ekranu przy walucie innej niż zł jest teraz przeliczana poprawnie (wcześniej brana jak złotówki).

## [3.53.5] — 09.11.2026

Audyt powiązań między ekranami (bez zmiany funkcji aplikacji): raport `docs/audyt-powiazan-ekranow-2026-11-09.md` — czy wyniki jednych ekranów trafiają do tych, które ich potrzebują, zgodnie z tabelą zależności kafli (`docs/pulpit-i-nawigacja.md`, sekcja 2) i profilem sprzętu (§10 zasad UX). Wynik: 61 z 311 pozycji rejestru pulpitu czyta dane spoza siebie; sześć błędów w istniejących połączeniach (m.in. utrata ostatniej zmiany przy wyjściu z ekranu w ciągu 0,5 s, kwota czytana z cudzego szkicu bez sprawdzenia waluty); lista brakujących połączeń i cztery decyzje właściciela (D-1…D-4) przed naprawami. Do tego skrypt pomiarowy `scripts/audyt-powiazan-ekranow.mjs` i generowany nim załącznik `docs/audyt-powiazan-ekranow-zalacznik.md`.

Wpływ na liczby: brak.

## [3.53.4] — 05.11.2026

Przygotowanie pod paczkę `dane-srodowiskowe` (standard 19.13), bez zmiany funkcji aplikacji: do `scripts/` trafiły dwa narzędzia konsumenta skopiowane 1:1 z `new-app-standards` (`pobierz-dane-srodowiskowe.mjs` — pobranie z weryfikacją SHA-256 i lockiem, `generuj-modul.mjs` — moduł TS według deklaracji `meteo.konsument.json`) oraz test `lib/__tests__/dane-srodowiskowe-narzedzia.test.ts` (12 przypadków na atrapie wydania: przypięcie wersji, wykrycie podmienionego pliku i innej sumy, odmowa nieznanego pola/lokalizacji/źródła/schematu, brak danych = `null`, znaczniki jakości lokalizacji). Sprawdzone też ręcznie na prawdziwej paczce 0.1.0 zbudowanej z `main` repo danych: 62 lokalizacje, moduł dla pól `te`, `hdd20_15`, `hdd18_15` ≈ 25 KB po kompresji, przechodzi `tsc --strict`. Nie dodano jeszcze `meteo.konsument.json`, `vendor/` ani locka — to krok po gotowej paczce i decyzji, które pola bierze Offgrid (wpis „Integracja Offgrid z paczką środowiskową” na liście zadań).

Wpływ na liczby: brak.

## [3.53.3] — 05.11.2026

Testy bez zmiany funkcji, praca „bez bazy”: (1) nowy zestaw 34 testów bramki logowania na atrapach Supabase (`lib/adapters/supabase/__tests__/bramka-logowania.test.ts`): `proxy.ts` (bramka wyłączona bez kluczy i przy wartości z `.env.example`, przekierowanie niezalogowanych z `next`, wolny dostęp do `/auth/*`, nonce inny w każdym żądaniu, CSP produkcyjne bez `unsafe-eval`, `getUser()` zamiast niezweryfikowanej sesji, matcher omija `sw.js`/manifest/obrazy), trasa `/auth/callback` (wymiana kodu, open redirect `//host`, `https://…`, `javascript:`), akcje link e-mail / Google / Apple i wylogowanie. Ten sam zestaw zostaje kontraktem zachowania po podłączeniu prawdziwego projektu Supabase. (2) Dwa testy budżetu błędu kalibracji „Horyzontu ze zdjęcia”: pudło 15 px w kliknięciu słońca < 0,5°, zegar aparatu przesunięty o 10 min daje ≈ 2–3° azymutu i < 2° nachylenia (dlatego ekran pokazuje czas zdjęcia).

Dodatkowo poprawka ekranu logowania znaleziona tymi testami: błąd powrotu z linku e-mail (`/auth/login?error=…`) nie był w ogóle pokazywany, błędy Google/Apple były gubione (przycisk ignorował wynik akcji), a błąd linku e-mail pokazywał polski tekst albo surowy komunikat usługi niezależnie od języka. Teraz akcje zwracają klucze tłumaczeń (`UI-BLAD-LOGOWANIE-*`, PL/EN/RU), a komunikat widać jednym miejscem pod przyciskami.

Wpływ na liczby: brak.

## [3.53.2] — 04.11.2026

Wydajność (bez zmiany funkcji), krok B2: teksty ekranów (`lib/i18n/ui/`) są teraz w osobnych plikach per język. Dotąd każdy z 73 plików grupy trzymał polski, angielski i rosyjski razem, a bundler nie rozdziela pliku na eksporty, więc ≈ 624 KB po kompresji (trzy języki) szło do każdej strony. Teraz grupa to `<grupa>.ts` (polski, źródło, z komentarzem nagłówkowym), `<grupa>.en.ts` i `<grupa>.ru.ts` (typowane kluczami `pl`, więc brak albo nadmiar klucza to błąd kompilacji, jak dotąd). Wspólny pakiet ma tylko polskie teksty ekranów (≈ 324 KB gz, razem ze słownikiem silnika PL ≈ 437 KB zamiast ≈ 957 KB przed krokami A i B), a angielski (≈ 306 KB) i rosyjski (≈ 369 KB) są leniwymi kawałkami z prekeszu Service Workera. Agregaty (`lib/i18n/ui-pl.ts`, `ui-en.ts`, `ui-ru.ts` dla aplikacji oraz `lib/i18n/ui/index.ts` ze wszystkimi trzema językami dla testów i skryptów) są generowane przez `scripts/generuj-slowniki-ui.mjs` (`pnpm slowniki:napraw`) i sprawdzane w `check:i18n-guard`. Dostosowane: generator formuł (czyta i zapisuje trzy pliki), narzędzie `migracja-i18n-ui.mjs`, testy. Dodane `scripts/podziel-plik-ui.mjs` do rozdzielenia pliku w starym układzie, np. z gałęzi założonej przed tą zmianą (do usunięcia, gdy żadna taka gałąź nie jest otwarta). Zmiana reguły pisania tekstów ekranów: patrz `docs/memory.md` i wpis w `docs/wklad-do-standardu.md` (standard 17.1a bez zmian, bo mirror jest nietykalny).

Wpływ na liczby: brak.

## [3.53.1] — 04.11.2026

Wydajność (bez zmiany funkcji), krok B: słowniki silnika w języku angielskim (≈ 103 KB po kompresji) i rosyjskim (≈ 129 KB) nie są już we wspólnym pakiecie każdej strony — to osobne kawałki ładowane, gdy język użytkownika ich potrzebuje; polski (domyślny, to on jest w HTML z serwera) zostaje we wspólnym pakiecie. `t()` pozostaje synchroniczne: `LanguageProvider` pokazuje polski, dopóki słownik wybranego języka nie dotrze (ładowanie rusza już przy starcie pakietu, a po pierwszej wizycie kawałki są w prekeszu Service Workera), a kod serwerowy (metadane strony i manifest) czeka na słownik przez `zaladujJezyk`. Przełącznik języka pokazuje wybór użytkownika także w trakcie ładowania. Test E2E sprawdza przełączenie PL → EN → RU → PL przy zatrzymanym serwerze oraz po przeładowaniu. Teksty ekranów (`lib/i18n/ui/*.ts`, ≈ 624 KB po kompresji w trzech językach) zostają na razie we wspólnym pakiecie, bo każdy plik trzyma `pl`, `en` i `ru` razem, a bundler nie rozdziela pliku na eksporty (sprawdzone, w tym z `sideEffects: false`); rozdzielenie ich wymaga podziału plików per język i czeka na decyzję właściciela (lista zadań).

Wpływ na liczby: brak.

## [3.53.0] — 04.11.2026

Nowy ekran „Horyzont ze zdjęcia” (`/kalkulatory/horyzont-ze-zdjecia`, Moduł 1): zdjęcie z telefonu robione w miejscu montażu paneli zamienia się na profil horyzontu (kąt wzniesienia drzew, budynków i wzgórz co 1° azymutu). Kierunek aparatu ustala się z położenia słońca zaznaczonego na zdjęciu (czas, GPS i ogniskowa z EXIF, własny czytnik JPEG, bez wysyłania zdjęcia gdziekolwiek) albo z kompasu; linię horyzontu wykrywa się automatycznie (granica nieba) lub rysuje ręcznie. Zapisywany jest tylko profil, scalany z kolejnych zdjęć. Profil wchodzi do silnika zacienienia (`analiza-zacienienia` 1.3.0: nowe opcjonalne wejście `horyzontZmierzonyDeg`, nieprzezroczysta przeszkoda, osobny udział w stracie), do ekranu „Analiza zacienienia”, jako szary obszar na wykresie „Tor słońca” oraz do narzędzia AI `policz_zacienienie` (pole `horyzont` z punktów azymut–wysokość). Silnik `lokalizacja/horyzont-ze-zdjecia` (29 testów) + 8 testów zacienienia z horyzontem. Etap 2 oceny `docs/tor-slonca-ar-ocena.md`; Etap 3 (AR na żywo) czeka na telefony testowe.

Wpływ na liczby: brak zmian dla istniejących wyników — nowe wejście silnika zacienienia jest opcjonalne i bez niego wynik jest identyczny jak w 3.51.0; zmierzony horyzont zmienia stratę zacienienia tylko tam, gdzie użytkownik go dodał.
## [3.52.2] — 04.11.2026

Wydajność (bez zmiany funkcji): treści „?” przy polach i „i” przy tytułach ekranów (≈ 662 KB po kompresji, trzy języki, wszystkie ekrany) przestały być częścią wspólnego pakietu każdej strony. Każdy plik modułu pomocy (`lib/i18n/pomoc/*.ts`) jest teraz osobnym kawałkiem ładowanym w chwili otwarcia ekranu, który z niego korzysta; do tego czasu przycisk „?”/„i” jest już na miejscu z neutralną etykietą, więc układ się nie przesuwa. Mapa „ekran → plik modułu” (`lib/i18n/pomoc/ladowanie.ts`) jest generowana (`pnpm pomoc:napraw`) i sprawdzana w `pnpm check:i18n-guard` oraz w teście, więc nie da się dodać ekranu pomocy bez wpisu w mapie. Kawałki są w prekeszu Service Workera (całe `.next/static`), a nowy test E2E sprawdza, że „?” działa offline przy zatrzymanym serwerze. Zostaje wspólny pakiet słowników ≈ 957 KB gz (krok B na liście zadań, czeka na decyzję właściciela).

Wpływ na liczby: brak.

## [3.52.1] — 04.11.2026

Audyt dostępności (bez nowych funkcji): cztery pola wyboru (ekrany „Analiza zacienienia” i „Urządzenia zmienne”) miały wyłączony obrys fokusa bez zamiennika, więc przy obsłudze klawiaturą nie było widać, które jest zaznaczone do przełączenia — dostały pierścień fokusa jak pozostałe pola (WCAG 2.4.7); dwa pola tekstowe z nazwą urządzenia („Kategorie specjalne”, zakładka pomiaru w „Wampirach energetycznych”) miały tylko tekst zastępczy, bez etykiety dla czytników ekranu — dostały `aria-label` z tego samego tekstu; globalna reguła `prefers-reduced-motion` wyłącza animacje i przejścia dla osób, które o to poprosiły w systemie (WCAG 2.2.2). Pomiar wydajności zapisany na liście zadań (bez zmian w kodzie): słowniki i teksty pomocy w trzech językach trafiają do wspólnego pakietu każdej strony.

Wpływ na liczby: brak.

## [3.52.0] — 04.11.2026

Przegląd jakości całego repozytorium (bez nowych funkcji) i uzgodnienie wersji silnika. Silnik doboru źródeł zasilania (`ai/dobor-zrodel-zasilania`) dostaje wersję 1.1.0: od 3.47.0 jego wynik w mrozie jest inny (blokada 0 A poniżej 0 °C zamiast 0,1C dla −10…0 °C, bo korzysta z `baterie/cold-c-rate` 1.1.0), a oznaczenie wersji zostało wtedy na 1.0.0 (decyzja właściciela 04.11.2026; wg `docs/wersjonowanie.md` pkt 5 zmiana drugiej cyfry silnika wymusza drugą cyfrę programu, stąd 3.52.0). Poza tym: poprawiony nieaktualny komentarz tego silnika (mówił jeszcze o blokadzie poniżej −10 °C i 0,1C), pięć ostrzeżeń lintu `no-img-element` zamknięte komentarzem z uzasadnieniem (`images.unoptimized` jest włączone, więc `next/image` nic by nie dał; obrazy dekoracyjne ze statycznych plików), poprawiony odsyłacz w nagłówku listy zadań (wskazywał nieistniejący plik GOD BOOK v2_39), adnotacja przy wierszu INFRA-1 w rejestrze pokrycia, przeliczona „Mapa wdrożenia” (275 z 312 pozycji), uzupełniony akapit o synchronizacji standardu w `CLAUDE.md` nowy przebieg 4 audytu zgodności Y.11 (`docs/audyt-zgodnosci-kodu.md`: brak nowych naruszeń) i migracja `supabase/migrations/0003_handle_new_user_search_path.sql` (stały `search_path` w funkcji `handle_new_user`; jeszcze niezastosowana, bo projekt Supabase nie jest założony). Lint (0 ostrzeżeń), typecheck, strażniki i testy zielone.

Wpływ na liczby: brak zmiany liczb. Zmienia się tylko oznaczenie wersji silnika doboru źródeł zasilania na wydrukach i w zapisanych wynikach (1.0.0 → 1.1.0); wyniki z wersji 3.47.0 i nowszych były już liczone według nowej reguły mrozu.

## [3.51.0] — 04.11.2026

Nowy ekran „Tor słońca i energia PV godzina po godzinie” (`/kalkulatory/tor-slonca`, Moduł 3): łuki słońca dla 21 czerwca, 23 września, 21 grudnia i 15. dnia wybranego miesiąca, suwak godziny z animacją, wschód, zachód i górowanie, energia PV godzina po godzinie (typowy dzień miesiąca z danych PVGIS oraz dzień przy czystym niebie) i średnia doba w każdym miesiącu. Silnik `pv/tor-slonca` (29 testów) korzysta z istniejących obliczeń pozycji słońca i nasłonecznienia płaszczyzny; wykresy są w SVG i działają offline. Narzędzie AI `tor_slonca_i_energia_pv`. Etap 1 oceny `docs/tor-slonca-ar-ocena.md`; horyzont ze zdjęcia i AR to Etapy 2–3.

Wpływ na liczby: brak dla istniejących ekranów (nowy ekran i nowy silnik, nic nie zmienia w obliczeniach innych modułów ani w zapisach).

## [3.50.1] — 04.11.2026

Dokumentacja (bez kodu): ocena wykonalności „Tor słońca z nakładką PV, horyzont ze zdjęcia/drona i AR na żywo” (`docs/tor-slonca-ar-ocena.md`), wpis na liście zadań, krótki wpis P-002 w perspektywach i notatka w `docs/memory.md`.

Wpływ na liczby: brak.

## [3.50.0] — 03.11.2026

Nowa zakładka „Perspektywy” w pasku górnym pulpitu (`/perspektywy`): ciekawostki o technologiach i patentach, każda z rachunkiem energii i kosztu, oceną realności i podziałem na „sprawdzone” i „deklaracja producenta”. Pierwszy wpis: Aircela, benzyna syntetyczna z powietrza (`/perspektywy/aircela`, PL/EN/RU): jak działa, bilans energii na galon (ok. 73–94 kWh, realnie 85–100), próg opłacalności dla Polski, Norwegii i Holandii (przy prądzie sieciowym Norwegia na granicy, Holandia tylko przy tanim hurcie, Polska nie), scenariusz własnego PV (urządzenie pracuje tylko w słońcu, więc jego koszt na litr dominuje: 4,0–9,8 €/l wobec 2,3–2,4 €/l na stacji, nie opłaca się w żadnym z trzech krajów przy deklarowanej cenie urządzenia), sens dla off-grid. Artykuł zawiera też tabelę „Oba scenariusze obok siebie” (praca ciągła na sieci albo stałej cenie vs tylko własne PV, w € i w nawiasie w zł, z litrami rocznie, kosztem urządzenia i energii na litr oraz ceną stacji w PL/NO/NL; rachunek w `lib/perspektywy/e-paliwo.ts`, komponent `components/perspektywy/porownanie-aircela.tsx`). Nowe wpisy dodaje się danymi (`lib/perspektywy/wpisy.ts`) i kluczami tłumaczeń. Pełny rachunek, założenia i luki: nowy rozdział `docs/perspektywy-projektow.md` (wpis P-001); wskaźnik w `backlog-poza-v1.md` (1.7→1.8), wpisy w `docs/lista-do-zrobienia.md`, `docs/memory.md`, `docs/wklad-do-standardu.md`, `docs/rejestr-pokrycia.md`. Silniki i kalkulatory bez zmian.

Wpływ na liczby: brak (strony informacyjne, nie zmieniają żadnego wyniku ani zapisu użytkownika).

## [3.49.2] — 04.11.2026

Lista zadań (tylko dokumentacja): wpis o 19 ilustracjach Boba oznaczony jako zrobiony po sprawdzeniu plików w `public/maskotki-bob/` (22 pliki) i `public/ikony-3d/` (18 plików, w tym „pogoda” i „bojler”); otwarta zostaje tylko wymiana na wersje z napisem „BOB” (D84a).

Wpływ na liczby: brak.

## [3.49.1] — 03.11.2026

Aktualizacja zależności po audycie bezpieczeństwa (bramka CI 11.5 była czerwona): `next` 16.3.8 → 16.4.5 (łatka dwóch podatności krytycznych — zdalne wykonanie kodu w optymalizacji obrazów z SVG i w funkcjach `use cache` — oraz jednej wysokiej, DoS w Server Actions; wersje 16.4.2–16.4.5 dokładają jeszcze poprawki cache i obrazów SVG), `eslint-config-next` zgodnie z `next`, `zod` 4.6.5 → 4.6.7 (łatka wysokiej podatności: wyczerpanie pamięci przy walidacji zbyt dużych kolekcji z ograniczeniami; 4.6.6 niesie poprawkę), `shadcn` 4.21.0 → 4.23.0 (usuwa drugą, starą kopię `zod` 3.25 sprowadzaną przez zależność narzędziową, którą bramka też zaliczała do podatnych). Bez zmian w kodzie aplikacji. Lint, typecheck, strażniki, 4134 testy, build i E2E (9/9) zielone, `pnpm audit:gate` zielony.

Wpływ na liczby: brak.

## [3.49.0] — 29.10.2026

Tryb mikroinstalacji O4 (decyzja właściciela 29.10.2026: ukrywanie tylko dla kampera): gdy rodzaj obiektu w Ustawieniach to „Kamper lub przyczepa”, listy modułów 1 i 8 nie pokazują czterech ekranów o budynku (Bryła budynku i orientacja ścian, Klapy pożarowe, Zamki drzwi ewakuacyjnych, Oświetlenie awaryjne), a ekran „Ile paneli potrzebujesz” chowa pole dodatkowego zużycia w sezonie grzewczym z miesiącami, ekran „Ochrona przeciwprzepięciowa SPD” — trzy pola o piorunochronie budynku. Pod listą i pod formularzem stoi jedno zdanie z odnośnikiem do Ustawień. Ekrany nie są zablokowane: otwierają się z odnośników na innych ekranach i z adresu. Altana, ROD, garaż, budynek i brak wyboru działają jak dotąd. Silniki bez zmian.

Wpływ na liczby: tylko dla kampera. Ukryte pola liczą się jako „nie dotyczy”: „Ile paneli potrzebujesz” liczy z dodatkowym zużyciem zimowym równym zero (wcześniej wpisana wartość by je zwiększała), a „Ochrona SPD” — jak dla obiektu bez piorunochronu. Wpisane wcześniej wartości zostają w szkicu i wracają po zmianie rodzaju obiektu.

## [3.48.0] — 29.10.2026

Ekran „Napięcie odcięcia vs żywotność” (`baterie/napiecie-odciecia-a-zywotnosc`, wersja silnika 1.1.0): każdy policzony wynik niesie teraz żółte ostrzeżenie 🟡 `MODEL-ORIENTACYJNY-PLASKA-KRZYWA` (decyzja właściciela 29.10.2026, wariant „dodaj ostrzeżenie”): krzywa napięcia LiFePO4 jest płaska, więc napięcie odcięcia może słabo odzwierciedlać faktyczny DoD, a liczba cykli to szacunek z dwóch punktów danych źródła. Dopisany ten sam zastrzeżony opis w pomocy „i” (PL/EN/RU). Model i kalibracja bez zmian.

Wpływ na liczby: brak zmiany liczb (DoD i liczba cykli takie same); zmienia się ocena: status wyniku w zakresie kalibracji to teraz „z ostrzeżeniem” zamiast „poprawny”.

## [3.47.0] — 29.10.2026

Jedna reguła ładowania LiFePO4 w mrozie (decyzja właściciela 29.10.2026, wariant „zakaz od 0 °C”): `baterie/cold-c-rate` (wersja silnika 1.1.0) blokuje ładowanie poniżej 0 °C, zgodnie z Biblią §2.15 i ekranem okna słonecznego. Usunięto przedział −10…0 °C z limitem 0,1 C (strefa, ostrzeżenie `LIMIT-PRADU-ZIMNO`, napis ekranu i wpisy w słownikach); teksty pomocy „i” i ostrzeżenie `BLOKADA-LADOWANIA-MROZ` (PL/EN/RU) mówią o progu 0 °C. Zmiana przechodzi też do ekranu doboru źródeł zasilania i do obu narzędzi AI.

Wpływ na liczby: dla temperatury ogniwa od −10 °C do poniżej 0 °C ekran „Ograniczenie prądu ładowania w mrozie”, dobór źródeł zasilania i ich narzędzia AI podają teraz blokadę (0 A) zamiast 0,1 C; przy −10 °C i pojemności 100 Ah było 10 A, jest 0 A. Pozostałe strefy (0…5 °C: 0,2 C; 5…10 °C: brak danych w źródle; powyżej 10 °C: brak limitu) bez zmian.

## [3.46.5] — 20.10.2026

Domeny aplikacji (tylko dokumentacja): w uzupełnieniu 4 do D104 właściciel rozstrzygnął wariant A (jedna polska strona na `inzynier-offgrid.pl`, przekierowania 301 z pozostałych trzech domen PL-4); dodano listę pomysłów na domeny tematyczne ze statusem rejestru z 20.10.2026; zapisano wybór 26 domen tematycznych (ASCII) i dodano `docs/plan-rozwoju-sieci-stron.md` (tablica sieci domen dla całej rodziny).

Wpływ na liczby: brak.

## [3.46.4] — 20.10.2026

Domeny aplikacji (tylko dokumentacja): uzupełnienie 4 do D104 w `rejestr-decyzji.md` (obowiązkowy zestaw czterech domen `.pl` „PL-4” na aplikację, w tym `inżynieroffgrid.pl`; domeny polskie tylko po polsku, kotwica `.pro` wielojęzyczna; otwarte pytanie: przekierowania 301 czy cztery osobne strony) oraz zaktualizowane zadanie zakupu domen w `docs/lista-do-zrobienia.md`.

Wpływ na liczby: brak.

## [3.46.3] — 20.10.2026

Domeny aplikacji (tylko dokumentacja): uzupełnienie 3 do D104 w `rejestr-decyzji.md` (zabezpieczenia domen bez myślnika, kolejność zakupu, dystrybucja PWA → Capacitor, wymagania sklepów, kandydaci na markę) oraz dwa zadania w `docs/lista-do-zrobienia.md` (zakup domen — zadanie właściciela; strony pod sklepy).

Wpływ na liczby: brak.

## [3.46.2] — 20.10.2026

Wkład do standardu (tylko dokumentacja): `docs/wklad-do-standardu.md` — wzorzec domen rodziny aplikacji PWA (angielska domena-kotwica, krajowe landingi, kolejność PWA → Capacitor) oraz pułapka sprawdzania dostępności domeny przez RDAP.

Wpływ na liczby: brak.

## [3.46.1] — 20.10.2026

Pomoc „?” w ekranie „Pierwsze uruchomienie” (PL/EN/RU): dopisane wyjaśnienie, że top balancing to jednorazowe wyrównanie przy pierwszym uruchomieniu, a nie próg startu balansera w BMS (ten pracuje na bieżąco i ma własne ustawienie).

Wpływ na liczby: brak (same teksty).

## [3.46.0] — 20.10.2026

Nowy ekran „Czas balansowania” (Moduł 4, pozycja 1 listy „Braki wykryte przy ocenie ustawień BMS”):
- ładunek do przeniesienia (pojemność ogniwa × rozjazd w %) i czas pracy balansera (Ah ÷ A); po wpisaniu, ile godzin na dobę ogniwa są powyżej progu startu balansowania, także liczba dób okna,
- rozjazd i prąd balansera wpisuje użytkownik — aplikacja ich nie zna i niczego nie zakłada; ostrzeżenie, gdy balansowanie wymaga więcej niż jednej doby okna (zimą pakiet rzadko dochodzi do progu startu),
- założenia modelu podane wprost: stały prąd (balanser pasywny w rzeczywistości zwalnia), stały rozjazd, jedno najbardziej rozjechane ogniwo,
- „?” przy polach, „i” przy tytule, PL/EN/RU, narzędzie AI `oblicz_czas_balansowania`, kafel w Module 4.

Wpływ na liczby: brak (nowy moduł, żaden istniejący silnik nie zmienił wyników).

## [3.45.0] — 20.10.2026

Nowy ekran „Zestawy ustawień JK BMS od autorów” (D105, polecenie właściciela z 17.10.2026: zbierać ustawienia różnych autorów, przechodzić między nimi i analizować):
- katalog zestawów jako dane z podanym autorem i źródłem (na start: „Pozytywnie nauczeni”, LiFePO4 314 Ah 16S, 18 parametrów); dodanie kolejnego autora to wpis w katalogu i dwie etykiety, bez zmian w silniku i ekranie,
- wybór autora (autosave), wartości 1:1 jak w aplikacji JK, napięcie całego pakietu (ogniwo × liczba ogniw), prąd ciągły w C, histereza OVP i UVP,
- porównanie z zakresami ze źródła aplikacji (Moduł 11, krok 3.3: OVP 3,60–3,65 V, UVP 2,50–2,80 V, prąd ładowania 0,2–0,5 C, start balansu 3,40 V) wyłącznie dla parametrów o potwierdzonym znaczeniu; pięć parametrów z niepotwierdzonym znaczeniem (RCV, RFV, SOC-100%, SOC-0%, Smart Sleep) jest oznaczonych i nie porównywanych,
- kontrola kolejności progów (OVPR < OVP, UVP < UVPR, Power Off < UVP) i histerezy temperatury (UTPR > UTP) z ostrzeżeniami,
- „?” przy polu, „i” przy tytule, PL/EN/RU, narzędzie AI `pokaz_zestaw_ustawien_jk_bms`, kafel w Module 4.

Wpływ na liczby: brak (nowy moduł, żaden istniejący silnik nie zmienił wyników). Zestaw jest danymi autora, nie rekomendacją aplikacji — aplikacja niczego w nim nie poprawia.

## [3.44.1] — 20.10.2026

Decyzja o domenach aplikacji (D104, tylko dokumentacja):
- `rejestr-decyzji.md`: D104 — polskie domeny `inżynier-offgrid.pl` i `inzynier-offgrid.pl`, wersja międzynarodowa `offgrid-engineer.pro` jako domena główna aplikacji, polskie domeny jako landingi reklamowe; rejestracja do wykonania przez właściciela; domena rodziny, marka i znak towarowy zapisane jako pytania otwarte.

Wpływ na liczby: brak.

## [3.44.0] — 19.10.2026

Nowy kalkulator „Ogrodzenie z paneli PV” (D103, polecenie właściciela: system sam dobiera i liczy odstępy, wysokości, rury i zagłębienie):
- układ: liczba rzędów mieszcząca się pod limitem wysokości bez pozwolenia (albo wpisana), wysokość całkowita, prześwit pod najniższym panelem (min. kontrola kurzu i rozbryzgów), rozstaw słupków z długości panelu, liczba słupków i paneli dla wpisanej długości, sprawdzenie licowania (słupek–rura poprzeczna–panel),
- wiatr wg PN-EN 1991-1-4 7.4.3 (tablica wolno stojąca albo ściana wolno stojąca, gdy z_g < h/4 i b/h > 1), siła na słupek i moment u podstawy; dobór najlżejszego profilu słupka i rygla z katalogu rur prostokątnych (nośność w zginaniu, ugięcie), stal S235/S355,
- grunt z tablicy PN-B-03020 (wybór użytkownika, jak w pomocniku μ): kąt Φu i ciężar objętościowy; fundament słupka (sztywny krótki pal w gruncie niespoistym) w dwóch metodach obok siebie (zachowawcza c = 1/6 i Broms c = 1/2), obwiednia czterech podejść PN-EN 1997-1, zagłębienie nie mniejsze niż głębokość przemarzania wpisana przez użytkownika, tabela zagłębień dla kilku średnic,
- zalecenie podsypki pod panelami (geowłóknina, piasek, żwir), autosave, PL/EN/RU, „?” przy każdym polu, narzędzie AI `policz_ogrodzenie_z_paneli_pv`, kafel w pulpicie, nowe twarde stopy w rejestrze (przesuw zbyt mały prześwit, przekroczona wysokość, brak profilu).

Wpływ na liczby: brak dla istniejących kalkulatorów (nowy moduł, nic z dotychczasowych silników nie zmieniło wyników). Wynik ogrodzenia to szacunek aplikacji (`ESTIMATE`): stal (fy, E), wzór Bromsa i głębokość przemarzania nie pochodzą z dostarczonych źródeł — oznaczone „do potwierdzenia”.

## [3.43.0] — 19.10.2026

Podpowiedź kąta tarcia Φu z PN-B-03020 dla gruntów niespoistych (D102, wariant A wybrany przez właściciela):
- w pomocniku „Nie znasz μ?” (wiatr >30°, typ montażu, „Złoty środek”) można wybrać grupę gruntu (Ż/Po, Pr/Ps, Pd/Pπ) i wpisać stopień zagęszczenia I_D 0,20–1,00; aplikacja podaje Φu z wykresu normy (interpolacja liniowa, odczyt ±0,5°, szacunek 🔎, bez ekstrapolacji poza wykresem),
- Φu to wartość charakterystyczna z korelacji, a NIE φ′cv z Eurokodu 7 (p. 6.5.3 (10)) — ostrzeżenie przy podpowiedzi; wartość trafia do pola kąta tylko po kliknięciu, nigdy automatycznie; grunty spoiste pominięte,
- nowy moduł `eurokod-7/grunty-pn-b-03020.ts` z testem kontrolnym z normy (Pr, I_D = 0,5 → 33°), pomoc „?” i teksty PL/EN/RU.

Wpływ na liczby: brak (silniki bez zmian; nowa podpowiedź przy wprowadzaniu μ — zbyt wysokie Φu może zawyżyć μ i zaniżyć balast, stąd ostrzeżenie).

## [3.42.0] — 19.10.2026

Wybór metody szacunku współczynnika siły cf dla kątów 31–89° (D101, polecenie właściciela: dwie opcje do wyboru i pokazanie danych):
- „Liniowa” (domyślna, jak w 3.39.0): prosta od cf(30°) z Tablicy 7.6 do 1,80 przy 90° (p. 7.4.3). „Trend” (ostrożniejsza): przyrost na stopień z ostatniego kroku Tablicy 7.6 (25°→30°) kontynuowany do limitu 1,80, nie mniej niż liniowa. Limit 1,80 to założenie aplikacji, nie wynik normy,
- przy polu φ w wiatrze >30°, typie montażu (dach płaski, stelaż regulowany) i „Złotym środku” jest wybór metody oraz rozwijana tabela cf co 5° dla φ = 0; 0,5; 1 i obu metod (0–30° norma, 31–89° szacunek 🔎),
- nowe założenie `WP30-ZALOZENIE-CF-TREND`, pomoc „?” i narzędzia AI (`metodaCf`), PL/EN/RU; szkice sprzed zmiany liczą liniowo.

Wpływ na liczby: brak przy domyślnej metodzie. Wybór „trend” daje w kątach 31–89° cf nie mniejsze niż liniowa (np. φ = 0,5, 35°: 1,62 → 1,70), więc balast jest wyższy lub równy; przy φ = 0 obie metody dają 1,80.

## [3.41.0] — 19.10.2026

Kalkulator próby na miejscu dla współczynnika tarcia μ (D99; użytkownik bez dokumentacji geotechnicznej nie musi zgadywać):
- przy polu μ w wiatrze >30°, typie montażu i „Złotym środku” (jeden wspólny pomocnik) można wpisać masę bloczka i siły w chwili ruszenia z kolejnych prób dynamometrem (w N albo kgf); aplikacja liczy μ = F/(m·g) z NAJNIŻSZEGO wyniku (po stronie bezpiecznej) i wpisuje je jednym przyciskiem,
- to czysta fizyka, bez normy i bez tablic: wynik jest szacunkiem użytkownika dla jego pary bloczek–grunt; opis próby (poziomo, narastająca siła, co najmniej trzy powtórzenia, także na mokrym podłożu) i pomoc „?” przy każdym polu, PL/EN/RU,
- funkcje `wspolczynnikTarciaZProby` i `parsujListeLiczb` w `eurokod-7/przesuw.ts` z testami (wartość odniesienia z Pythona).

Wpływ na liczby: brak (nowy sposób wprowadzenia μ; silniki bez zmian).

## [3.40.0] — 19.10.2026

Przesuw stelaża wg Eurokodu 7 (D98, polecenie właściciela: wdrożyć z rekomendacji po sprawdzeniu dostarczonej normy PN-EN 1997-1:2008):
- balast przeciw przesuwowi liczony wg p. 6.5.3 (stan GEO), a nie wg EQU: `H_d ≤ V_d′·tan δ_k/(γ_φ′·γ_R;h)` z oddziaływaniami wg Tablic A.3–A.5 Załącznika A; ciężar korzystny γ_G = 1,0 (wcześniej 0,9), parcie bierne gruntu pominięte,
- brak Załącznika krajowego (wskazuje podejście obliczeniowe), więc liczymy wszystkie cztery kombinacje (podejście 1 komb. 1 i 2, podejście 2, podejście 3) i bierzemy najcięższą; przy wartościach zalecanych zawsze rozstrzyga podejście 3; tabela współczynników w jednym miejscu (`eurokod-7/przesuw.ts`), więc zmiana po otrzymaniu Załącznika krajowego to edycja tabeli,
- oderwanie i przewracanie zostają EQU: Tablica A.1 normy daje te same wartości (γ_Q = 1,5, γ_G;stb = 0,9),
- ekrany pokazują przy wierszu przesuwu, które podejście rozstrzyga; nowy pomocnik „Nie znasz μ? Policz z kąta tarcia gruntu” (δ = 2/3·φ′cv dla gładkich prefabrykatów, φ′cv dla betonu formowanego na gruncie, p. 6.5.3 (10)) przy polu μ w wiatrze >30°, typie montażu i „Złotym środku”; nic nie jest podpowiadane z góry,
- narzędzia AI zwracają `podejscieEc7Przesuw`; teksty, pomoc i wzór (silniki: wiatr >30° 1.4.0, „Złoty środek” 1.5.0) zaktualizowane PL/EN/RU,
- notatka ze źródła: `docs/zrodla/norma-PN-EN-1997-1-eurokod-7/00-INDEKS.md`.

Wpływ na liczby: tak, tylko po wpisaniu tarcia. Składnik przesuwu dla samej siły poziomej wzrósł o ok. 12% względem 3.39.0 (np. 10 kN, μ = 0,5: 3399 → 3824 kg); przy dużej składowej odrywającej składnik przesuwu może być o kilka procent niższy (γ_Q·F_v = 1,5 zamiast 1,5/0,9), ale balast całkowity to nadal największy z trzech warunków, więc oderwanie ogranicza go od dołu. Oderwanie i przewracanie bez zmian.

## [3.39.0] — 19.10.2026

Współczynnik siły wiatru dla kątów 31–89° liczony dla każdego stopnia (D97, polecenie właściciela: „przeliczone na bazie naszych danych”):
- zamiast stałej wartości z 30° (D90/D95) współczynnik siły cf jest interpolowany liniowo między dwiema wartościami z normy: cf(30°, φ) z Tablicy 7.6 i cf(90°) = 1,80 z p. 7.4.3; wynik to szacunek aplikacji (norma nie podaje nic pomiędzy),
- balast (oderwanie, przesuw, przewracanie) rośnie więc z kątem, jeśli φ > 0; przy φ = 0 cf(30°) = cf(90°) = 1,8, więc współczynnik jest płaski i liczby się nie zmieniają,
- zmiana obejmuje wiatr powyżej 30° (silnik 1.3.0), dach płaski, stelaż regulowany i „Złoty środek” (1.4.0) naraz, bo wszystkie wołają `silaIBalastWiatru`; test spójności sprawdza teraz także φ = 1 i φ = 0,5,
- ciśnienia lokalne c_p,net (docisk i odrywanie w Pa na ekranie wiatru powyżej 30° oraz w Porównywarce paneli) zostają z 30° — norma nie podaje ich dla pionu, więc nie ma drugiego punktu do interpolacji,
- klucz założenia `WP30-ZALOZENIE-CF-Z-30` → `WP30-ZALOZENIE-CF-INTERPOLACJA`, teksty ostrzeżeń, pomoc, opis narzędzia AI i wzór zaktualizowane (PL/EN/RU).

Wpływ na liczby: tak. Dla kątów 31–89° i φ > 0 siła wiatru i balast są większe niż w 3.38.0 (np. φ = 1, 45°: cf 1,5 zamiast 1,4); przy φ = 0 bez zmian. Wyniki dla 0–30° i 90° bez zmian.

## [3.38.0] — 19.10.2026

Balast przeciw przesuwowi i przewracaniu dla wszystkich kątów, także 90° (D96, polecenie właściciela: „zamknąć ten system i wszystko podłączyć”):
- nowe funkcje `balastPrzesuwuEquKg` i `balastPrzewracaniaEquKg` (PN-EN 1990, te same współczynniki częściowe co oderwanie: γQ = 1,5, γG,inf = 0,9); siła wiatru prostopadła do paneli rozkładana na składowe (Fh = F·sin α, Fv = F·cos α, przy 90° cała pozioma); balast = największy z trzech warunków (oderwanie, przesuw, przewracanie),
- dane od użytkownika, bez wartości domyślnych: współczynnik tarcia o podłoże μ oraz, zależnie od ekranu, wysokość punktu przyłożenia siły i szerokość/głębokość podstawy; norma nie podaje ani tarcia, ani punktu przyłożenia siły, więc wynik jest szacunkiem aplikacji także do 30° (ostrzeżenie i założenie opisują użyte dane),
- wiatr powyżej 30° (silnik 1.2.0): trzy nowe pola, składniki balastu na ekranie; dla 90° jest teraz liczba zamiast `null`, o ile podano komplet danych,
- typ montażu (dach płaski/grunt i stelaż regulowany): geometria wynika z L, α i wysokości dolnej krawędzi (środek paneli, podstawa L·cos α albo podana głębokość); „Złoty środek” (silnik 1.3.0): opcjonalna długość spadku, tarcie i głębokość, balast i jego koszt liczone dla każdego kąta z uwzględnieniem przesuwu i przewracania,
- każdy ekran pokazuje balast wg KAŻDEGO z trzech warunków (oderwanie, przesuw, przewracanie) i wyróżnia najcięższy, który wyznacza wynik (wspólny komponent `BalastWarunki`; w „Złotym środku” także kolumna „Rozstrzyga” w tabeli kątów); test spójności pilnuje, że wiatr powyżej 30°, dach płaski, stelaż regulowany i „Złoty środek” dają dla tej samej konstrukcji identyczny balast i warunek,
- narzędzia AI (wiatr powyżej 30°, typ montażu, „Złoty środek”) przyjmują dane stateczności i zwracają składniki balastu, warunek rozstrzygający i flagę `statecznosc`; pomoc „?” (w tym skąd wziąć współczynnik tarcia — bez wartości domyślnej) i tłumaczenia PL/EN/RU.

Wpływ na liczby: tylko po wpisaniu współczynnika tarcia (i pozostałych danych stateczności). Wtedy balast może wzrosnąć względem samego oderwania, a w „Złotym środku” rośnie koszt balastu i może się zmienić rekomendowany kąt. Bez tych danych wszystkie liczby bez zmian (oderwanie, 90° bez balastu).

## [3.37.0] — 19.10.2026

Balast i konstrukcja dla kątów powyżej 30° w kalkulatorach zmiany kąta (D95, polecenie właściciela: kąt powyżej 30° użytkownik ustawia i zabezpiecza na własną odpowiedzialność według naszych obliczeń):
- jedno źródło reguły `silaIBalastWiatru`: 0–30° wg normy (Tablica 7.6), powyżej 30° do 89° SZACUNEK aplikacji (współczynnik siły z 30°) z balastem z tego samego wzoru EQU, 90° siła pozioma bez balastu,
- „Złoty środek”, stelaż regulowany i dach płaski/grunt liczą teraz siłę wiatru i balast także powyżej 30° (wcześniej „brak danych wiatru”), z oznaczeniem 🔎, ostrzeżeniem o własnej odpowiedzialności i jawnym założeniem; rekomendacja „Złotego środka” zostaje w zakresie normy, a kąt z szacunkiem o wyższym bilansie to tylko informacja,
- ekran „Wiatr dla paneli powyżej 30°” liczy po wpisaniu powierzchni, φ i masy własnej siłę na stelaż i balast (silnik 1.1.0); narzędzia AI (wiatr, „Złoty środek”, typ montażu) zwracają flagę szacunku, a pole `liczbaMiesiecyBezDanychWiatru` zmieniło się na `liczbaMiesiecySzacunekWiatru`.

Wpływ na liczby: tak. Dla kątów 31–89° w „Złotym środku”, stelażu regulowanym i dachu płaskim pojawiają się siła wiatru i balast (wcześniej brak), a w stelażu regulowanym „balast wymagany” może wzrosnąć, bo obejmuje też miesiące z kątem powyżej 30°; koszt balastu i bilans „Złotego środka” liczą się dla tych kątów. Wyniki dla 0–30° i 90° bez zmian.

## [3.36.0] — 19.10.2026

Wiatr dla paneli pod kątem powyżej 30° jako osobny kalkulator — pierwsze użycie statusu `ESTIMATE` (D94):
- nowy ekran „Wiatr dla paneli pod kątem powyżej 30°” (silnik `pv/wiatr-powyzej-30` 1.0.0): nachylenie, strefa wiatrowa, wysokość n.p.m., kategoria terenu i wysokość konstrukcji → szczytowe ciśnienie wiatru oraz docisk i odrywanie (środek i krawędź); cały wynik ma status `ESTIMATE` z oznaczeniem 🔎 i jawnymi założeniami, bo Tablica 7.6 Eurokodu kończy się na 30°, a współczynniki z 30° zachowujemy dla większych kątów (D90); do 30° zwraca `OUT_OF_SCOPE` i odsyła do wyniku normowego,
- narzędzie AI `policz_wiatr_na_panele_powyzej_30_stopni`, kafel w Module 3, pomoc „?” i „i” oraz tłumaczenia PL/EN/RU,
- Porównywarka paneli (zakładka „Obciążenia”) bierze wiatr dla paneli na konstrukcji powyżej 30° z tego kalkulatora; zakresy wysokości mają jedno źródło,
- generator słownika wzorów rozpoznaje klucz wzoru zapisany jako stała.

Wpływ na liczby: brak (Porównywarka daje te same ciśnienia; test zgodności w `wiatr-powyzej-30.test.ts`). Nowe: ekran i jego liczby.

## [3.35.1] — 18.10.2026

Wspólny hak formatowania liczb i domknięcie audytu JSX (zadania z listy po 3.35.0):
- `useFormaty()` w `lib/i18n/language-context.tsx` zwraca `f0`…`f3` (do 0…3 miejsc po przecinku, stabilne między renderami); 69 lokalnych definicji tych samych domknięć w 58 ekranach zastąpionych jednym wywołaniem, ekran „typ montażu” buduje swój zestaw (`useFormatyMontazu`) na wspólnym; 23 definicje ze stałą liczbą miejsc (`minimumFractionDigits`) zostają, bo mają inną semantykę,
- strażnik tekstów w interfejsie rozpoznaje listy klas Tailwind i statyczny kod SVG jako nie-tekst; lista zapadkowa spadła z 2 plików / 2 tekstów do zera (oba trafienia były fałszywe, nie brakujące tłumaczenia).

Wpływ na liczby: brak (wartości i zaokrąglenia te same).

## [3.35.0] — 18.10.2026

Status wyniku `ESTIMATE` (standard 3.3, audyt Y.11 poz. 9, D93):
- szósta wartość `Status` w `lib/core/calc-result.ts`, lista `STATUSY` w jednym miejscu; 278 schematów narzędzi AI buduje `z.enum(STATUSY)` zamiast własnej kopii listy,
- `isComputed` traktuje `ESTIMATE` jako policzoną liczbę, `poziomZStatusu` i nowe `poziomOstrzezen` pokazują go jako „uwaga”; ręczne sprawdzenia statusu (ok. 30 miejsc w ekranach i narzędziach AI) zastąpione tymi funkcjami,
- żaden kalkulator jeszcze nie zwraca `ESTIMATE` (pierwsze użycie: wiatr dla paneli pod kątem 30–90° — osobne zadanie).

Wpływ na liczby: brak (żaden wynik nie zmienia statusu ani wartości).

## [3.34.0] — 18.10.2026

Liczba paneli do dołożenia w raporcie kryzysowym (D92):
- raport kryzysowy ma dwa opcjonalne pola: liczbę paneli, które masz dziś, albo uzysk jednego panelu w najgorszym miesiącu (uzysk ma pierwszeństwo); z braku energii w najgorszym miesiącu liczy, ile paneli dołożyć (zaokrąglenie w górę); pola zapisują się automatycznie, mają „?” i tłumaczenia PL/EN/RU,
- to zwykła proporcja dla jednakowych paneli: nie sprawdza miejsca, stringów, okna napięcia falownika ani udźwigu baterii i falownika; bez poprawnej liczby (zero, ułamek, uzysk ≤ 0) nie podaje nic, nigdy nie zgaduje.

Wpływ na liczby: brak — istniejące liczby raportu bez zmian, dochodzi jedna linia po wpisaniu liczby paneli albo uzysku.

## [3.33.1] — 18.10.2026

Liczby i daty zgodne z językiem interfejsu (audyt Y.11 z 18.10.2026, poz. 8, standard 17.12):
- nowy pomocnik `lib/i18n/liczby.ts` (`formatujLiczbe`, `formatujDate`, mapa `LOCALE_INTL`) i hak `useFormatLiczby()`; 166 wywołań `toLocaleString("pl-PL", …)` w ekranach i komponentach oraz 3 daty przeszły przez niego, więc w EN liczby mają kropkę dziesiętną (1,234.5), a w RU przecinek i spację jako separator tysięcy,
- `formatujKwote` (waluta) korzysta z tej samej mapy ustawień regionalnych,
- daty i liczby w ofercie, koncie (klucze dostępu) i informacji o przeliczeniu przechodzą przez `formatujDate`/`formatujLiczbe` (wcześniej surowy kod języka: angielski dawał daty amerykańskie obok brytyjskich),
- generator słownika wzorów `scripts/generuj-formuly.mjs` (drzewo składni TypeScript): wiąże każdy `formulaKey` z literałem `formula` w module, wykrywa rozjazd, brakujący klucz i pojedynczy backslash (`"\\times"` daje TAB), a `pnpm formuly:napraw` poprawia słownik; sprawdzenie jest częścią `pnpm check:i18n-guard` i CI,
- test pilnuje, żeby w `lib/`, `app/` i `components/` nie wróciło `toLocaleString("pl-PL")` (wyjątek: tekst listy kontrolnej momentu dokręcania, który jest po polsku w całości).

Wpływ na liczby: brak (wartości te same; zmienia się tylko zapis separatorów w EN i RU, po polsku wygląd bez zmian).

## [3.33.0] — 18.10.2026

Wiatr dla dachu czterospadowego i ściany, powiadomienia o przeglądach, kreska w ilustracjach, rekomendacje w raporcie kryzysowym, ikony ekranów (D91):
- Porównywarka (silnik 1.11.0), zakładka „Obciążenia”: pole „Rodzaj połaci albo ściany” ma dwie nowe wartości, dach czterospadowy (Tablica 7.5, spadek 5–75°) i ściana budynku (Tablica 7.1, nachylenie 85–90°); liczby sprawdzone ze skanem PDF; dla ściany najgorsza wartość ze wszystkich pól i stosunków h/d (aplikacja ich nie zna); górne oszacowanie jak dla pozostałych połaci,
- powiadomienia przeglądarki o przeglądach po terminie: pole na ekranie terminarza (zgoda przeglądarki pytana dopiero po kliknięciu), jedno powiadomienie dziennie przy otwarciu aplikacji; nic nie przychodzi, gdy aplikacja jest zamknięta (offline, bez harmonogramu w tle); dzwonek na pulpicie działa jak dotąd,
- „Raport kryzysowy”: pod pokryciem najgorszego miesiąca pokazuje, o ile procent więcej mocy PV by to wymagało (zwykła proporcja dwóch liczb ekranu współczynnika), a przy blackoucie, którego bateria nie wytrzymuje, ile kWh pojemności brakuje (z modelu ekranu „Blackout”); liczby paneli raport nie podaje, bo zależy od uzysku jednego panelu,
- reguła grubości kreski w ilustracjach (3,2 jednostki `viewBox 256` przy 80 px, bez napisów) jako zapadka w teście; rozmiary ilustracji kafli zmierzone w emulatorze przy gęstości 1×–3× (zawsze 112 albo 128 px),
- ikony „pogoda” (ekrany prognoz) i „bojler” (bojler CWU) przy tytułach tych ekranów, tylko przy wyborze „Ikony 3D”; ikony liniowe zamiast emoji w nagłówku pulpitu.

Wpływ na liczby: tak, dla paneli równoległych do dachu czterospadowego albo do ściany z wybranym rodzajem Porównywarka pokazuje ocenę wiatru (wcześniej tylko śnieg); raport kryzysowy dostaje dwie nowe linie (bez zmiany istniejących liczb); pozostałe liczby bez zmian.

## [3.32.0] — 18.10.2026

Wiatr dla paneli równoległych do połaci i minimum czytelności ilustracji (D90):
- Porównywarka paneli (silnik 1.10.0), zakładka „Obciążenia”: dla paneli równoległych do połaci nowe pole „Rodzaj połaci” (dach jednospadowy albo dwuspadowy); wiatr liczony z ciśnienia zewnętrznego połaci c_pe,1 z Tablic 7.3 i 7.4 PN-EN 1991-1-4, dla spadku 5–75°, jako górne oszacowanie (najgorsze pole i kierunek wiatru; norma nie podaje współczynników panelu ze szczeliną pod spodem); tablice przepisane i sprawdzone ze skanem; pole zapisuje się w udostępnianym stanie, narzędzie AI `porownaj_panele` przyjmuje `typDachu`; panele pochylone na konstrukcji bez zmian (Tablica 7.6, 0–30°),
- bilans zimy: ogrzewanie elektryczne doliczone w Porównywarce rozkłada się na godziny wg temperatury godzinowej (zimne noce dostają więcej), a nie w profilu dobowym reszty prądu (spec 60); założenie jawne w wyniku,
- przycisk napięcia układu z profilu obiektu na kolejnych czterech ekranach z listą napięć (ochrona przed rozładowaniem, gniazdo zapalniczki, urządzenie 12 V bezpośrednio, tryb uproszczony),
- narzędzia AI pobierające PVGIS przyjmują własne miesięczne nasłonecznienie i temperatury (`nadpisanieGhiKwhM2`, `nadpisanieTempSrednieC`), liczone tą samą funkcją co ekran,
- ikony liniowe zamiast emoji kafli i presetów w Ustawieniach, na stronach modułów i we wzorniku (komponent `ikona-modulu`, dwie nowe ikony: kolba i kamper; emoji zostają w rejestrze jako dane do tłumaczeń),
- dzwonek na pulpicie pokazuje liczbę przeglądów po terminie z terminarza użytkownika i prowadzi do terminarza (bez wysyłania powiadomień; liczba czytana przy otwarciu aplikacji),
- panele pochylone na konstrukcji pod kątem 30–90° dostają wiatr z WŁASNEGO oszacowania aplikacji (wartości z 30° Tablicy 7.6 zachowane dla większych kątów); żadna norma ani dokument tego nie opisuje, co ekran mówi wprost w ostrzeżeniu, a narzędzie AI zwraca `wspolczynnikiWiatru: wlasne-oszacowanie`; kąty powyżej 90° i ujemne nadal poza zakresem,
- minimum czytelności ilustracji kafla pulpitu to 80 px (token `--ikona-min`, test skali ikon).

Wpływ na liczby: tak. (1) Przy włączonym doliczaniu ogrzewania elektrycznego bilans godzinowy Porównywarki (brak, pokrycie, koszt braku, dobór paneli na zimę) zmienia się: ogrzewanie przesuwa się na zimne godziny, więc brak i koszt braku zwykle rosną; zużycie miesięczne i roczne bez zmian. (2) Dla paneli równoległych do połaci z wybranym rodzajem połaci oraz dla paneli na konstrukcji pod kątem 30–90° Porównywarka pokazuje teraz ocenę wiatru (wcześniej tylko śnieg; w drugim przypadku z oznaczeniem „własne oszacowanie”); bez wyboru rodzaju połaci wynik jak dotąd (tylko śnieg). Pozostałe liczby bez zmian.

## [3.31.0] — 18.10.2026

Klucze dostępu (passkey) jako dodatkowa metoda logowania (D89):
- na ekranie logowania nowy przycisk „Zaloguj się kluczem dostępu (twarz lub odcisk palca)”; pokazuje się tylko w przeglądarce obsługującej WebAuthn, a logowanie linkiem e-mail, Google i Apple działa jak dotąd,
- w Ustawieniach, w sekcji „Konto”, nowa podsekcja „Klucze dostępu”: lista kluczy konta (data dodania i ostatniego użycia), dodanie klucza na tym urządzeniu i usunięcie klucza; klucz zakłada się po zalogowaniu inną metodą,
- weryfikacją i przechowywaniem kluczy publicznych zajmuje się Supabase Auth (funkcja oznaczona przez dostawcę jako eksperymentalna); aplikacja woła ją tylko z serwera, więc sesja nadal siedzi wyłącznie w ciasteczku `HttpOnly`, bez klienta Supabase w przeglądarce,
- tłumaczenia PL/EN/RU, testy akcji serwerowych i warstwy przeglądarkowej,
- do uruchomienia potrzebne są kroki po stronie właściciela (włączenie kluczy dostępu w projekcie Supabase, domena aplikacji); do tego czasu przycisk po kliknięciu pokazuje komunikat, a reszta logowania działa bez zmian.

Wpływ na liczby: brak — nowa metoda logowania, bez zmian w obliczeniach i w formacie zapisów użytkownika.

## [3.30.2] — 17.10.2026

Dokumentacja: ocena ustawień BMS i plan ekranu zestawów JK (bez zmian w kodzie aplikacji):
- nowy plik źródłowy `docs/zrodla/jk-bms-ustawienia-pozytywnie-nauczeni-2026-10-17.md` — 18 parametrów JK BMS autora „Pozytywnie nauczeni” (zrzut tabeli, z oznaczeniem pozycji do potwierdzenia w instrukcji JK),
- w `docs/lista-do-zrobienia.md`: ekran „Zestawy ustawień JK BMS od autorów” (decyzja właściciela), cztery braki wykryte przy ocenie (czas balansowania, histereza temperatury UTP/UTPR, rozróżnienie top balancingu od startu balansu, potwierdzenie parametrów JK) oraz dwa rozjazdy do decyzji właściciela (model napięcie odcięcia ↔ DoD ↔ cykle, ładowanie poniżej 0 °C).

Wpływ na liczby: brak — zmiana dokumentacji.

## [3.30.1] — 16.10.2026

Bob w komunikatach przy wyborze „Ikony 3D” (D87):
- gdy w Ustawieniach wybrano ikony 3D, maskotka znika też ze stanów interfejsu: panel werdyktu (zostaje znak ✓ / ▲ / ✕), pusty stan, strona 404; awatar asystenta AI (przycisk i nagłówek okna) pokazuje liniową ikonę „AI” zamiast Boba,
- wybór „Maskotka Bob” działa jak dotąd.

Wpływ na liczby: brak — zmiana wyglądu.

## [3.30.0] — 16.10.2026

Zestaw ikon 3D „zamiast Boba” (D87):
- 16 ikon 3D kafli (WebP 384 px, przezroczyste tło, razem około 0,65 MB) w `public/ikony-3d/`, mapa `IKONA_3D_PO_ID_KAFLA` obok `maskotki.ts`,
- w Ustawieniach, w sekcji wyglądu, wybór „Ilustracje modułów”: maskotka Bob (domyślnie) albo ikony 3D; dotyczy kafli pulpitu, górnej części stron modułów i Ustawień; zapis w tej przeglądarce (`ikonyKafli` w `offgrid.wyglad.v1`, stare zapisy czytają się jako Bob), tłumaczenia PL/EN/RU i pomoc „?”,
- Bob w komunikatach (werdykty, pusty ekran, 404, asystent AI) na razie zostaje także przy ikonach 3D.

Wpływ na liczby: brak — zmiana wyglądu.

## [3.29.0] — 16.10.2026

Prace bez telemetrii z listy „co zostało”:
- Porównywarka paneli (silnik 1.9.1): ostrzeżenia o pułapkach ofert — moc z karty a zima oraz cena za Wp a zimowa kWh (spec 55); w zakładce „Falownik i osprzęt” ładowanie akumulatora z wybranego regulatora dla każdego zestawu paneli, z opcjonalną pojemnością i limitem prądu akumulatora (spec 56),
- „Straty ciepła budynku”: biblioteka 20 materiałów i 3 szablony przegród szkieletowych z jawnym statusem λ (karta producenta, norma, orientacyjna; dane ze Szkieletowego, spec 57),
- nowy ekran „Bilans ciepła małego obiektu” (kamper, altana lub domek ROD, garaż): straty, moc grzania w mrozie, prąd na ogrzewanie w miesiącach użytkowania, zapas paliwa; w trybie mikroinstalacji Porównywarka dolicza to ogrzewanie do bilansu zimy (spec 58),
- tryb mikroinstalacji: przycisk napięcia układu na kolejnych 12 ekranach modułu 12; pozycje dodane z szablonu zestawu przypisują się do wybranego obiektu,
- własne średnie temperatury miesięczne zamiast PVGIS TMY (temperatury godzinowe miesiąca przesunięte tak, by średnia równała się wpisanej),
- ekran „Prognozy” liczy z punktów wpisanych przez użytkownika (kalkulator 1.2.0); dane demonstracyjne tylko na przycisk „Wstaw przykład”,
- nowe ekrany: „Tryb wyjazdu i tryb nocny” (zużycie ograniczone z listy odbiorników; M13 7.27 i 7.49 bez telemetrii) i „Terminarz przeglądów i serwisu” (własne interwały użytkownika; M13 7.32), z narzędziami AI,
- ikony interfejsu: liniowe SVG zamiast emoji w werdykcie (znak ✓ / ▲ / ✕ zamiast kolorowych kółek — poziom widać po kształcie, nie tylko po kolorze), przełączniku motywu, Ustawieniach, stanach i ostrzeżeniach na ekranach kalkulatorów,
- pomiar precache (D61): 793 wpisy, 54,1 MiB surowo, 18,8 MiB gzip, 15,3 MiB brotli (wpis w `docs/memory.md`).

Wpływ na liczby: wyniki istniejących ekranów nie zmieniają się dla tych samych danych, z czterema wyjątkami: (1) ekran „Prognozy” nie ma już domyślnych danych demonstracyjnych — liczy z wpisanych punktów; (2) przy wpisaniu własnych średnich temperatur miesięcznych zmieniają się wyniki wszystkich ekranów liczących z temperatury godzinowej (uzysk paneli, Porównywarka, M7) w tej lokalizacji; (3) Porównywarka w trybie mikroinstalacji z włączonym doliczaniem ogrzewania bierze je z nowego ekranu „Bilans ciepła małego obiektu”, nie ze „Strat ciepła budynku”; (4) wybór materiału lub szablonu w „Stratach ciepła budynku” wstawia λ z biblioteki (orientacyjne, do weryfikacji) — U z warstw zależy od tego, co wpisano.

## [3.28.2] — 16.10.2026

Ikony liniowe i napisy BOB na kaflach:
- komponent `Ikona` (`components/ui/ikona.tsx`) z 26 ikonami liniowymi na siatce 24 px, rysowanymi kolorem tekstu (`currentColor`), więc zmieniają kolor razem ze stylem aplikacji; nazwy ikon w stałych `IKONA`, żeby komponenty nie przekazywały gołych tekstów (strażnik i18n 17.1a),
- w interfejsie emoji zastąpiły ikony: 🔔 w nagłówku pulpitu, ✕ w oknie i na przycisku asystenta AI oraz przy punktach lokalizacji, ← na stronie 404 (reszta emoji w kolejnym pakiecie),
- kafle 1, 2, 4, 8, 12, 13, 14 i 15 mają nowe obrazy Boba z napisem BOB na kasku i plakietką na kamizelce (kafel 3 i baner modułu 7 zostają bez zmian: właściciel potwierdził, że zestaw jest zgodny).

Wpływ na liczby: brak — zmiana wyglądu.

## [3.28.1] — 16.10.2026

Skala rozmiarów ikon (D83, `docs/ikony-rozmiary.md`):
- ilustracje kafli pulpitu wypełniają szerokość kafla (układ C wybrany przez właściciela), do limitu 112 px na telefonie i 128 px od 640 px szerokości (wcześniej 44 px, przez co kreski i napisy były rozmyte); maskotki na kaflach używają tego samego rozmiaru,
- kafle pulpitu mają ikonę, nazwę i plakietkę PRO wycentrowane w poziomie, kafle w jednym rzędzie tę samą wysokość, a ikony leżą na jednej linii: pod ikoną jest stałe pole na dwie linie nazwy, w którym krótka nazwa centruje się w pionie (wcześniej wszystko było przy lewej krawędzi, a kafle z dłuższą nazwą były wyższe i przesuwały ikony),
- kafel Ustawienia (14) jest widoczny jako ostatni kafel siatki pulpitu, z klucza `UI-PUL-USTAWIENIA-KAFEL` (PL/EN/RU),
- kafel 7 (Stress-test zimowy) ma nową ilustrację z wyciętym tłem, a dotychczasowa scena z domem jest banerem strony modułu 7 (`modul-07-baner.webp`),
- maskotka Bob na kaflach 1 (Lokalizacja i teren), 2 (Zapotrzebowanie), 4 (Magazyn energii), 3 (nowy obraz z wyciętym tłem), 10 (AI i prognozy), 8 (Bezpieczeństwo), 12 (Szybki kalkulator) oraz 13 (Tryb Live), 15 (Dom – sieć) i 16 (Firma – sieć) na pulpicie i stronach modułów oraz na stronie Ustawień (kafel 14 nie ma miejsca w siatce pulpitu); dwa nowe pliki WebP w `public/maskotki-bob/`, wygenerowane z promptów D84,
- dokument z 19 promptami do ilustracji maskotki Bob (`docs/maskotka-bob-prompty.md`, D84), bez zmian w kodzie,
- układ pulpitu (D86): Ustawienia stoją zaraz po Trybie Live, a „Dom – sieć” i „Firma – sieć” są zwykłymi kaflami na samym końcu, oddzielone cienką czerwoną linią, która zwęża się i zanika 1 cm od krawędzi ekranu,
- Bob w stanach interfejsu (D88, seria C): awatar asystenta AI na przycisku i w nagłówku okna, miny werdyktu 🟢🟡🔴 obok etykiety w `WerdyktPanel`, Bob z kartonem w `StanPusty`, Bob z wtyczką na stronie 404 (wyśrodkowany w pionie i w poziomie, 224 px); wszystkie obrazy są tylko dekoracją (`alt=""`), a kolory i teksty werdyktu bez zmian,
- ikona aplikacji (PWA: `icon-192.png`, `icon-512.png`, `apple-icon.png`) to głowa Boba na tle koloru głównego, w manifeście także jako ikona maskable,
- rozmiar bierze się z tokenów `--ikona-*` w `app/globals.css`, a nie z liczby w komponencie; dodany test pilnujący skali.

Wpływ na liczby: brak — zmiana wyglądu pulpitu.

## [3.28.0] — 11.10.2026

Tryb mikroinstalacji O5: szablony zestawów jako punkt startu listy odbiorników (spec `docs/tryb-mikroinstalacji-specyfikacja.md`, sekcja 7):
- ekran „Zużycie energii per urządzenie”: wybór szablonu (kamper, jacht, domek, warsztat, kemping) i przycisk „Dodaj odbiorniki z szablonu”,
- dodawane są same nazwy typowych odbiorników; moc i czas pracy zostają puste i wpisujesz je sam (zasada: aplikacja nie zakłada mocy),
- powtórne kliknięcie nie dubluje pozycji, które już są na liście.

Wpływ na liczby: bez zmian — nowe puste pozycje nie wchodzą do sumy, dopóki nie wpiszesz mocy i czasu.

## [3.27.0] — 11.10.2026

Tryb mikroinstalacji: decyzje właściciela z 11.10.2026 (spec `docs/tryb-mikroinstalacji-specyfikacja.md`, sekcja 7):
- Ustawienia → „Rodzaj obiektu”: nowe pole „Napięcie układu (opcjonalnie)” — 12, 24 albo 48 V, wybierane raz dla mikroinstalacji; puste, dopóki go nie wybierzesz,
- ekrany „Akumulator kampera”, „Ładowanie akumulatora z regulatora” i „Dobór regulatora PWM/MPPT” pokazują obok swojego pola napięcia przycisk „Wpisz 24 V” z tą wartością (nie wpisują jej same i znikają, gdy pole już ją zawiera),
- „Zużycie energii per urządzenie”: wspólna lista odbiorników, ale każde urządzenie ma zaznaczenie „Dla jakich obiektów” (kamper, altana lub domek ROD, garaż); domyślnie dotyczy wszystkich; zużycie miesięczne mikroinstalacji w Porównywarce liczy tylko urządzenia wybrane dla rodzaju obiektu z Ustawień,
- garaż zostaje osobnym rodzajem obiektu (bez zmian).

Wpływ na liczby: bez zmian dla dotychczasowych list — urządzenia bez zaznaczonych obiektów liczą się w każdym obiekcie, jak dotąd; zmienia się tylko zużycie miesięczne mikroinstalacji, gdy zaznaczysz obiekty przy urządzeniach. Suma dobowa na ekranie zużycia nadal liczy wszystkie urządzenia.

## [3.26.0] — 11.10.2026

Porównywarka paneli, zakładka „Oferta (wydruk)”: suma „Razem brutto z montażem” (spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 54):
- decyzja właściciela (11.10.2026): ceny w Porównywarce są zawsze brutto (z VAT) — pole „Cena brutto za sztukę”, cennik osprzętu przeliczony o VAT 23 %, własne ceny osprzętu wpisywane brutto,
- gdy podasz cenę netto montażu i stawkę VAT, wydruk dolicza cenę brutto montażu do ceny paneli każdej wersji oferty (oraz do zakresu „panele, urządzenie i osprzęt”, jeśli wybrano urządzenie); bez stawki VAT sum nie liczy i mówi dlaczego,
- zmieniono opisy i pomoc „?” przy polach montażu (wcześniej mówiły, że kwota nie jest sumowana).

Wpływ na liczby: bez zmian w silnikach i wynikach porównania — dochodzi tylko suma na wydruku oferty (ceny brutto paneli i osprzętu + montaż brutto, do grosza).

## [3.25.0] — 11.10.2026

Porównywarka paneli, zakładka „Oferta (wydruk)”: numer oferty, warunki handlowe i montaż z VAT (spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 53):
- nowe pola oferty: „Numer oferty” (drukowany u góry jako „Oferta nr …”) i „Warunki handlowe” (osobna sekcja z tekstu, który wpiszesz) — aplikacja niczego nie numeruje ani nie podpowiada,
- sekcja „Montaż i podłączenie”: wpisujesz cenę netto montażu i stawkę VAT, a wydruk pokazuje kwotę VAT i cenę brutto (do grosza); bez stawki pokazuje samą kwotę netto i mówi, że stawki nie podano; stawki aplikacja nie zakłada,
- kwota montażu nie jest dodawana do cen paneli i osprzętu z tabeli, bo program nie wie, czy te ceny wpisano netto czy brutto (wydruk to mówi),
- nowe pola nie są dołączane do porównania udostępnianego linkiem lub plikiem (to dane sprzedawcy).

Wpływ na liczby: bez zmian — dodatkowe sekcje wydruku, żaden wynik porównania się nie zmienia.

## [3.24.0] — 11.10.2026

Moduł 10, ekran „Prognoza stanu naładowania i oś czasu” (dawne 12.4 i 12.43; spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 52):
- nowy ekran: wpisujesz baterię z karty (pojemność, najniższy i najwyższy dopuszczalny stan naładowania, opcjonalnie sprawności i limity mocy), godzinę początku i długość prognozy (24, 48 albo 72 h) oraz profil doby — średnią produkcję paneli i zużycie w ośmiu oknach 3-godzinnych; ekran liczy stan naładowania co godzinę,
- pokazuje, kiedy bateria osiągnie najniższy dopuszczalny stan („jeśli nic nie zmienisz”), ile energii zabraknie odbiornikom i ile produkcji się nie zmieści w baterii — czyli kiedy włączyć bojler czy pralkę,
- oś czasu dzieli prognozę na odcinki (bateria się ładuje, jest nadwyżka, bateria zasila odbiorniki, brakuje energii) i pokazuje szczyty produkcji i zużycia na wykresie,
- dla prognozy dłuższej niż doba możesz wpisać, jaki procent produkcji dadzą panele w kolejnych dobach (np. przy zachmurzeniu); wszystkie wartości profilu musisz wpisać sam (zera też) — aplikacja niczego nie zakłada; pogody i temperatury baterii ekran nie zna (zimny akumulator ujmiesz obniżonym limitem mocy ładowania); wody, temperatury i harmonogramów urządzeń z pełnej osi czasu źródła jeszcze nie ma,
- pomoc „?” przy polach, tłumaczenia PL/EN/RU i narzędzie AI `policz_prognoze_soc`.

Wpływ na liczby: bez zmian — nowy ekran, żaden istniejący wynik się nie zmienia.

## [3.23.0] — 11.10.2026

Moduł 10, ekran „Prognoza produkcji miesięcznej” (dawne 12.3; spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 51):
- nowy ekran: wpisujesz produkcję paneli z każdego miesiąca ostatnich 12 miesięcy (z falownika, regulatora albo rachunku) i roczną degradację paneli z karty, a ekran prognozuje produkcję na 1–12 miesięcy naprzód — wykres słupkowy, tabela i zmiana względem tych samych miesięcy rok wcześniej,
- opcjonalnie wpisujesz wahania pogody między latami, a ekran pokazuje zakres dolny i górny (to Twoje założenie, nie przedział ufności ze statystyki),
- miesiąc bez wpisanej produkcji nie dostaje prognozy (brak danych, nie zero); brak degradacji jest liczony jako 0 %, o czym ekran ostrzega,
- ekran nie przewiduje pogody, rozrostu zacienienia ani zabrudzenia paneli; ma pomoc „?” przy polach, tłumaczenia PL/EN/RU i narzędzie AI `policz_prognoze_miesieczna`.

Wpływ na liczby: bez zmian — nowy ekran, żaden istniejący wynik się nie zmienia.

## [3.22.0] — 11.10.2026

Szybki kalkulator (Moduł 12), ekran 8.58 „Planowanie rozbudowy”: nowy ekran „Miejsce na rozbudowę — ile się zmieści” (spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 50):
- wpisujesz wymiary wolnego miejsca (kamper, altana, skrzynia, półka) i jednego panelu albo akumulatora; ekran liczy, ile sztuk fizycznie się zmieści w prostokątnej siatce, i sam wybiera ustawienie elementu (wzdłuż albo obrócone o 90°), które mieści więcej,
- odstępy między elementami i od ścian wpisujesz sam (z karty urządzenia albo własna decyzja) — aplikacja nie zakłada żadnej wartości; puste pole to 0 mm, o czym ekran ostrzega,
- opcjonalnie: piętrowanie (po wpisaniu wysokości miejsca i elementu) oraz plan „ile chcę dołożyć” — ekran mówi, czy się zmieści i ile sztuk brakuje miejsca,
- to wyłącznie geometria: ekran nie ocenia wentylacji, dostępu serwisowego, masy ani kabli; ma pomoc „?” przy polach, tłumaczenia PL/EN/RU i narzędzie AI `policz_miejsce_na_rozbudowe`.

Wpływ na liczby: bez zmian — nowy ekran, żaden istniejący wynik się nie zmienia.

## [3.21.0] — 11.10.2026

Dane nasłonecznienia (INFRA-2): własne miesięczne sumy promieniowania zamiast wartości PVGIS (spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 49):
- w sekcji „Dane nasłonecznienia” (na wszystkich ekranach liczących nasłonecznienie: Kąt i azymut, Liczba paneli, Złoty środek, Odstęp rzędów, Porównywarka paneli, Symulacja mrozu i inne) jest rozwijane „Własne miesięczne sumy promieniowania (opcjonalnie)”: dla każdego miesiąca można wpisać sumę promieniowania całkowitego na płaszczyznę poziomą [kWh/m²], pod polem widać wartość PVGIS i współczynnik skali,
- godzinowe dane PVGIS wpisanego miesiąca są mnożone przez jeden współczynnik (wpisana ÷ PVGIS), więc kształt doby i udział promieniowania rozproszonego zostają; temperatury bez zmian; pusty miesiąc = dane PVGIS bez zmian; wartości niedodatnie są pomijane z komunikatem,
- wpisy zapisują się lokalnie (osobno od dużego zapisu PVGIS) i dotyczą lokalizacji, dla której je wpisano; „Wróć do danych PVGIS” je czyści.

Wpływ na liczby: bez zmian, dopóki użytkownik niczego nie wpisze. Po wpisaniu zmieniają się wyniki ekranów liczących nasłonecznienie w aplikacji (nie narzędzia AI, które pobiera dane PVGIS osobno).

## [3.20.0] — 11.10.2026

Tryb mikroinstalacji, etap O3: odbiorniki sezonowe na ekranie „Zużycie per urządzenie” (spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 48):
- każde urządzenie na liście ma „Miesiące pracy”: domyślnie pracuje we wszystkich miesiącach użytkowania obiektu (jak dotąd), a odznaczenie miesięcy pozwala ująć grzałkę do wody tylko latem albo ogrzewanie postojowe (np. Webasto) tylko zimą,
- zużycie miesięczne mikroinstalacji, z którego korzysta Porównywarka paneli, liczy w każdym miesiącu tylko urządzenia, które w nim pracują; ekran pokazuje też tabelę dobowego zużycia w poszczególnych miesiącach,
- moc i pobór wpisujesz z karty urządzenia (dla ogrzewania postojowego: pobór elektryczny pompki i wentylatora, nie moc cieplna) — aplikacja nie zakłada żadnej z tych wartości; ekran mówi to wprost,
- listy zapisane wcześniej działają bez zmian (brak miesięcy = wszystkie miesiące użytkowania).

Wpływ na liczby: dla list bez zaznaczonych miesięcy zużycie miesięczne jest identyczne jak w 3.19.0. Zmienia się tylko lista, w której użytkownik odznaczył miesiące pracy urządzenia. Silnik `zuzycie-per-urzadzenie` (suma dobowa) bez zmian.

## [3.19.0] — 11.10.2026

Tryb mikroinstalacji, etap O2: „Ładowanie akumulatora z regulatora” (spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 47):
- nowy ekran w szybkim kalkulatorze (Moduł 12): wpisujesz moc paneli, napięcie akumulatora i limity z kart (prąd regulatora, moc wejścia PV regulatora, prąd ładowania akumulatora), a ekran liczy, jaki prąd realnie popłynie do akumulatora i co go ogranicza — panele, regulator czy akumulator,
- model regulatora i falownika hybrydowego można wybrać z katalogu urządzeń PV: ekran wstawia jego limity z karty producenta (do poprawienia ręcznie); pole puste znaczy „limit nieznany” i nie jest liczone, a ekran mówi, których limitów brakuje,
- gdy możliwy prąd jest większy, niż akumulator przyjmie, ekran ostrzega, że limit prądu trzeba ustawić w regulatorze; nadmiar mocy paneli ponad wejście PV regulatora jest pokazany osobno,
- z pojemnością i zakresem stanu naładowania ekran podaje szybkość ładowania (C), energię i czas przy stałym prądzie; prąd jest górną granicą (moc w STC), a czas dolną (pod koniec ładowania prąd spada),
- narzędzie AI „policz ładowanie z regulatora”.

Wpływ na liczby: brak zmian w istniejących wynikach. Nowe liczby pojawiają się wyłącznie na nowym ekranie (silnik `ladowanie-z-regulatora` 1.0.0).

## [3.18.0] — 11.10.2026

Moduł 7, Ekran 3: „Raport kryzysowy” (spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 46):
- nowy ekran zbiorczy w Stress-teście zimowym, bez pól do wypełnienia: zestawia w jednym miejscu wyniki ekranów Symulacja mrozu, Deficyty miesięczne i agregat, Blackout oraz Współczynnik Bezpieczeństwa Zimowego,
- pokazuje Współczynnik Bezpieczeństwa Zimowego z najsłabszą składową, pokrycie zapotrzebowania w najgorszym miesiącu i brakujące kWh, dni z deficytem przy mrozie, godziny pracy agregatu, paliwo i koszt oraz to, czy magazyn wytrzyma dni bez słońca,
- część, której ekran nie jest jeszcze wypełniony, jest oznaczona jako brak (z linkiem do ekranu) — nigdy jako zero,
- „Drukuj lub zapisz jako PDF” przez okno drukowania przeglądarki.

Wpływ na liczby: brak. Raport nie liczy własnym modelem — przelicza zapisane szkice tymi samymi silnikami co ekrany źródłowe; wspólne mapowanie formularzy wyciągnięto z ekranów (Deficyty miesięczne, Współczynnik Bezpieczeństwa Zimowego, Symulacja mrozu) do wspólnych plików bez zmiany wyników.

## [3.17.0] — 11.10.2026

Moduł 7, Ekran 1: „Symulacja przy −20°C i −30°C” (spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 45):
- nowy ekran w Stress-teście zimowym: dzień po dniu przez cały miesiąc przy stałym mrozie (domyślnie −20 i −30 °C, do sześciu scenariuszy): produkcja paneli z danych pogodowych lokalizacji projektu, zużycie domu plus ogrzewanie budynku rosnące ze spadkiem temperatury, dodatkowe zużycie z mrozu i spadek pojemności baterii wpisany z karty ogniwa,
- wynik na scenariusz: ile dni z deficytem, najdłuższa seria, ile energii trzeba pokryć agregatem, jaka część zużycia jest pokryta bez agregatu i tabela dzień po dniu; ogrzewanie bierze dane budynku z ekranu „Straty ciepła budynku”, a bez nich ekran mówi, że deficyty są zaniżone,
- magazyn liczony tak jak w „Deficytach miesięcznych”; spadku pojemności ani COP w mrozie aplikacja nie zgaduje — wpisuje je użytkownik z karty,
- narzędzie AI „policz symulację mrozu”.

Wpływ na liczby: dotychczasowe wyniki bez zmian. Ekran „Straty ciepła budynku” liczy tak samo (silnik 1.2.0 → 1.3.0, tylko dwa nowe pola wyniku: współczynnik strat zewnętrznych i strumień stały). Nowe liczby pojawiają się wyłącznie na nowym ekranie (silnik symulacji 1.0.0).

## [3.16.0] — 11.10.2026

Zima z ociepleniem budynku: okna i drzwi, odzysk z wentylacji, źródło ciepła i spięcie z bilansem zimy na panelach (spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 44):
- ekran „Straty ciepła budynku” ma osobne sekcje: „Okna i drzwi” (powierzchnia i U każdego otworu), „Wentylacja” (wymiany powietrza i nowe pole „odzysk ciepła z wentylacji”) oraz „Źródło ciepła” (prąd z COP albo paliwo z wartością opałową, sprawnością i zapasem),
- dla paliwa ekran liczy, na ile dni starczy zapasu przy mrozie obliczeniowym, a po wpisaniu temperatur miesięcy — zużycie roczne, jaką część ciepła pokrywa zapas i ile paliwa brakuje; wartości opałowej ani sprawności aplikacja nie zgaduje,
- w Porównywarce paneli nowe pole „Dolicz ogrzewanie elektryczne”: dodaje do miesięcznego zużycia prąd na ogrzewanie z tego ekranu (ciepło ÷ COP), tylko gdy komplet danych jest znany; ekran mówi, kiedy i dlaczego nic nie doliczył, i ostrzega przed podwójnym liczeniem, gdy rachunki już zawierają ogrzewanie elektryczne,
- narzędzie AI „policz straty ciepła budynku” przyjmuje odzysk z wentylacji i zapas paliwa.

Wpływ na liczby: dotychczasowe wejścia dają te same wyniki (bez wpisanego odzysku strata wentylacyjna jak dotąd). Nowe liczby powstają tylko po wpisaniu odzysku, paliwa albo włączeniu doliczania ogrzewania w Porównywarce. Silnik obciążenia cieplnego 1.1.0 → 1.2.0; silnik porównywarki bez zmian (1.9.0).

## [3.15.0] — 11.10.2026

Porównywarka paneli PV: udostępnianie porównania linkiem lub plikiem (spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 43):
- w bloku „Moje zestawy” nowa sekcja „Udostępnij porównanie”: „Skopiuj link” (porównanie jest zapisane w samym adresie, bez konta i serwera) albo „Pobierz plik .json”; bez danych pogodowych, lokalizacji projektu, profilu firmy i danych klienta z oferty,
- odbiorca otwiera link, wkleja link lub kod albo wczytuje plik; widzi, co przyszło, i dopiero po kliknięciu „Dodaj do moich zestawów” dostaje to jako nowy zestaw — formularz, nad którym pracuje, zostaje bez zmian; kwoty są przeliczone na jego walutę,
- dane z zewnątrz są sprawdzane: limit rozmiaru (także po rozpakowaniu), przepisanie tylko znanych pól, kontrola wyliczeń i identyfikatorów katalogów, czytelny komunikat przy uszkodzonym lub obcym pliku.

Wpływ na liczby: brak. Silnik obliczeń bez zmian (1.9.0); zmiana dotyczy zapisu i wymiany danych wejściowych.

## [3.14.0] — 11.10.2026

Porównywarka paneli PV: własny katalog z pliku CSV i eksport wyników do CSV (spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 42):
- w kroku „Panele” nowa sekcja „Własny katalog paneli z pliku CSV”: pobierasz wzorzec pliku, wypełniasz go (cennik dostawcy albo własna tabela z kart katalogowych) i wczytujesz; aplikacja pokazuje, które wiersze przyjęła, a które odrzuciła i dlaczego, a dopiero potem zapisujesz je w katalogu na tym urządzeniu (dołączasz albo zastępujesz katalog),
- wiersz jest przyjęty tylko wtedy, gdy przejdzie tę samą kontrolę danych co formularz panelu; puste komórki to brak danych, nic nie jest dopełniane „typową” wartością; separator (średnik, przecinek, tabulator) i przecinek dziesiętny są rozpoznawane automatycznie,
- przy każdym panelu porównania pojawia się wybór „Z Twojego katalogu (CSV)”, który wstawia nazwę, moc, cenę i pozostałe wpisane liczby (dane elektryczne jako wpisane ręcznie),
- w zakładce „Opłacalność” przycisk „Pobierz wyniki jako CSV”: jeden wiersz na panel, liczby bez formatowania, jednostka w nagłówku, kolumny z osprzętem przy włączonym przełączniku; formuły w nazwach są zabezpieczone przed wykonaniem w arkuszu.

Wpływ na liczby: brak. Silnik obliczeń bez zmian (1.9.0); zmiana dotyczy wprowadzania danych i zapisu wyników.

## [3.13.0] — 11.10.2026

Porównywarka paneli PV: osprzęt w scenariuszu „tańszy panel = więcej paneli” (spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 41):
- w zakładce „Więcej paneli?” pod dotychczasowym wynikiem (z samych cen paneli) pojawia się wariant „Z urządzeniem i osprzętem”: ceny obu zestawów razem z wybranym urządzeniem i osprzętem z zakładki „Falownik i osprzęt”, a liczba dodatkowych paneli jest wyszukiwana, nie dzielona, bo każda dokupiona sztuka zmienia układ stringów, liczbę urządzeń i ilości osprzętu,
- włącza go ten sam przełącznik „Wlicz urządzenie i osprzęt do ceny” z zakładki „Opłacalność”; ceny osprzętu są zakresem, więc liczba paneli jest podana dla obu końców zakresu, a energia dla ostrożniejszej liczby,
- bez wybranego urządzenia, bez najniższej temperatury albo gdy żaden układ nie mieści się w limitach urządzenia ekran mówi, czego brakuje; nic nie jest zgadywane.

Wpływ na liczby: brak dla dotychczasowych wejść i głównych wyników scenariusza (te nadal liczą się z samych cen paneli). Nowy wariant dokłada osobne liczby tylko wtedy, gdy włączono przełącznik i wybrano urządzenie. Silnik porównywarki 1.8.0 → 1.9.0.

## [3.12.0] — 11.10.2026

Porównywarka paneli PV: limity mocy baterii i falownika w bilansie godzinowym (spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 40):
- w zakładce „Bilans godzinowy” trzy opcjonalne pola z kart katalogowych: maksymalna moc ładowania baterii, maksymalna moc rozładowania baterii i moc ciągła falownika [kW]; puste pole = bez ograniczenia tej mocy (bez wartości domyślnej),
- bilans nie zakłada już, że sprzęt przeniesie każdą moc: nadwyżka ponad moc ładowania jest odcinana, brakująca część ponad moc rozładowania i ponad moc falownika liczy się jako brak energii (sieć albo agregat); dotyczy też doboru liczby paneli na zimę,
- narzędzie AI porównania paneli przyjmuje limity; pola mają „?” i tłumaczenia PL/EN/RU; założenie wyniku mówi, które limity wpisano.

Wpływ na liczby: brak dla dotychczasowych wejść (bez wpisanych limitów bilans jest taki sam). Z limitami spada pokrycie zużycia i rośnie brak energii oraz odcięta nadwyżka, więc zmieniają się: pokrycie, cykle baterii, koszt braku i dobór paneli na zimę w zakładce „Bilans godzinowy”. Silnik porównywarki 1.7.0 → 1.8.0.

## [3.11.0] — 11.10.2026

Porównywarka paneli PV: profil dobowy zużycia w bilansie godzinowym (spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 39):
- w zakładce „Bilans godzinowy” trzy opcjonalne pola: jaka część dobowego zużycia przypada na dzień (6–18), wieczór (18–22) i noc (22–6); bez nich zużycie jest rozłożone równo na dobę jak dotąd (bez wartości domyślnej),
- zużycie każdego miesiąca dzieli się na godziny doby według tego profilu, więc bilans pokazuje realniejszy brak energii wieczorem i w nocy (albo mniejszy, gdy prąd zużywasz głównie w dzień); dotyczy też doboru liczby paneli na zimę,
- narzędzie AI porównania paneli przyjmuje profil w trzech porach doby; pola mają „?” i tłumaczenia PL/EN/RU.

Wpływ na liczby: brak dla dotychczasowych wejść (bez wpisanego profilu bilans jest taki sam). Z profilem zmienia się rozkład zużycia w ciągu doby, więc zmieniają się: pokrycie, brak energii, cykle baterii, koszt braku i dobór paneli na zimę w zakładce „Bilans godzinowy”. Suma zużycia miesiąca zostaje. Silnik porównywarki 1.6.0 → 1.7.0.

## [3.10.0] — 11.10.2026

Porównywarka paneli PV: test „co, jeśli panel ma mniej mocy, niż deklaruje” (spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 38):
- w zakładce „Opłacalność” nowe pole: o ile procent mniej mocy może mieć panel niż na karcie lub naklejce (bez wartości domyślnej; puste = bez testu),
- po wpisaniu ekran pokazuje obok siebie liczby z karty i po zaniżeniu mocy: moc, energię zimą i w roku, cenę za Wp rzeczywistej mocy, koszt zimowej kWh i okres zwrotu, przy tej samej cenie panelu,
- narzędzie AI porównania paneli przyjmuje ten procent i zwraca scenariusz osobno dla każdego panelu; pole ma „?” i tłumaczenia PL/EN/RU.

Wpływ na liczby: brak dla dotychczasowych wejść (bez wpisanego procentu żaden wynik się nie zmienia, a z procentem główne wyniki też zostają). Nowe liczby powstają tylko w osobnym scenariuszu. Silnik porównywarki 1.5.0 → 1.6.0.

## [3.9.0] — 10.10.2026

Straty ciepła budynku (moduł 6, Ekran 1): U przegrody z warstw na ekranie i w narzędziu AI (spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 37):
- przy każdej przegrodzie nowa sekcja „Policz U z warstw”: kierunek strumienia ciepła, warstwy (nazwa, grubość i λ albo gotowy opór R) i na żywo wyliczone U razem z oporem całkowitym; wpisane U ma pierwszeństwo i ekran o tym informuje,
- widoczna uwaga: bez mostków cieplnych (U ściany szkieletowej jest zbyt optymistyczne), dokładne liczenie jest w Inżynierze Szkieletowym Pro; λ wpisuje użytkownik z karty produktu, aplikacja jej nie zgaduje,
- ekrany zależne od Ekranu 1 (pojemność cieplna, optymalizacja izolacji) biorą U policzone z warstw,
- narzędzie AI „policz straty ciepła budynku” przyjmuje warstwy i kierunek zamiast U, a w wyniku zwraca U każdej przegrody,
- pola nowej sekcji mają „?” i tłumaczenia PL/EN/RU; stare szkice bez warstw działają jak dotąd.

Wpływ na liczby: brak dla dotychczasowych wejść (U wpisane ręcznie liczy się jak dotąd). Silnik obciążenia cieplnego bez zmian (1.1.0).

## [3.8.0] — 10.10.2026

Obciążenie cieplne budynku (moduł 6, Ekran 1): podstawa pod „Zimę z ociepleniem budynku” (spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 37):
- silnik umie policzyć U przegrody z warstw: U = 1 / (Rsi + Σ d/λ + Rse), gdzie Rsi = 0,10 / 0,13 / 0,17 m²·K/W zależnie od kierunku strumienia ciepła (dach / ściana / podłoga), Rse = 0,04 (PN-EN ISO 6946:2017, tablica 7); warstwa może mieć też gotowy opór R (np. szczelina z karty producenta),
- wpisane U przegrody nadal ma pierwszeństwo; niepełna warstwa albo brak kierunku strumienia daje „brak danych”, bez zgadywania; grubość, λ i opór ≤ 0 to błąd danych,
- widoczne założenie: mostki cieplne (słupki, belki, łączniki) nie są liczone, więc U ściany szkieletowej z tej funkcji jest optymistyczne; dokładne liczenie jest w Inżynierze Szkieletowym Pro.
Ekranu z warstwami jeszcze nie ma (kolejny etap); na razie to warstwa silnika z testami.

Wpływ na liczby: brak dla dotychczasowych wejść (przegroda z wpisanym U liczy się jak dotąd). Silnik obciążenia cieplnego 1.0.0 → 1.1.0.

## [3.7.0] — 10.10.2026

Porównywarka paneli PV: „Ile paneli pokryje zimę” bez sztywnego limitu 200 paneli (spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 36):
- liczba paneli na cel zimowy jest liczona bez górnej granicy; gdy cel jest nieosiągalny nawet przy dowolnej liczbie paneli, ekran podaje fizyczne maksimum pokrycia z wpisaną baterią,
- gdy znamy wymiary miejsca, obok widać, ile paneli się mieści i jakie pokrycie zimy dają, oraz czy potrzebna liczba się mieści (miejsce nie obcina wyniku),
- poprawione sformułowanie założenia o nocy: brak pokrycia nocy dotyczy pojemności baterii 0, nie „braku baterii” jako zwykłego przypadku,
- narzędzie AI zwraca dodatkowo liczbę paneli mieszczących się w miejscu, pokrycie na miejscu i informację, czy potrzebna liczba się mieści.

Wpływ na liczby: tylko dobór liczby paneli na cel zimowy, i to wyłącznie tam, gdzie dotąd wychodziło „nieosiągalne do 200 paneli”: teraz podajemy rzeczywistą liczbę albo fizyczne maksimum (bywa wyższe niż dotychczasowe „pokrycie przy 200 panelach”). Pozostałe wyniki bez zmian. Silnik porównywarki 1.4.0 → 1.5.0.

## [3.6.0] — 10.10.2026

Porównywarka paneli PV: „Ile paneli pokryje zimę” w zakładce „Bilans godzinowy” (spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 36):
- opcjonalny cel: jaką część zużycia z listopada–lutego mają pokryć panele; ekran podaje, ile paneli to da „w sumie” (zbyt optymistycznie) i godzina po godzinie z baterią, albo że cel jest nieosiągalny (z informacją, ile najwyżej da się uzyskać przy 200 panelach),
- narzędzie AI rozszerzone o cel zimowy.

Wpływ na liczby: nowa funkcja, tylko gdy użytkownik wpisze cel; żaden dotychczasowy wynik się nie zmienia. Silnik porównywarki 1.3.0 → 1.4.0.

## [3.5.0] — 10.10.2026

Porównywarka paneli PV: zakładka „Producenci” (Etap C, spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcje 15 i 35):
- fakty o producentach paneli z katalogu (kraj, rok założenia, siedziba, giełda, obecność na listach niezależnych testów Kiwa PVEL i RETC, hurtownie w Polsce), każdy z odnośnikiem do źródła i datą odczytu, wpis czeka na akceptację właściciela aplikacji,
- jawne braki: czego nie sprawdzono (certyfikaty, serwis w Polsce, oficjalny dystrybutor) i co jest niespójne w źródłach.

Wpływ na liczby: brak. Opisy są tylko informacją, nie dodają punktów w gwiazdkach; silnik porównywarki (1.3.0) i wszystkie wyniki bez zmian.

## [3.4.0] — 09.10.2026

Porównywarka paneli PV: zakładka „Bilans godzinowy” (Etap A5, spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 34):
- godzina po godzinie roku typowego: ile energii z paneli zużyjesz od razu, ile przejdzie przez baterię, ile brakuje z sieci albo agregatu i ile nie mieści się w baterii, osobno zimą (XI–II) i w roku,
- pojemność baterii wpisana albo wzięta z ekranu „Dobór pojemności baterii”, opcjonalna sprawność cyklu, koszt brakującej energii wg wybranej wyceny kWh (także taryfy dzienno-nocnej wg godziny braku), cykle baterii, brak po miesiącach,
- narzędzie AI rozszerzone o bilans godzinowy.

Wpływ na liczby: nowa funkcja; żaden dotychczasowy wynik (energia, koszty, stringi, zwrot, nadwyżka) się nie zmienia. Nowe liczby powstają tylko po wpisaniu pojemności baterii i przy uzupełnionym zużyciu. Silnik porównywarki 1.2.0 → 1.3.0.

## [3.3.0] — 09.10.2026

Porównywarka paneli PV: odczyt karty katalogowej albo naklejki ze zdjęcia lub PDF (Etap B, spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 33):
- blok „Wypełnij ze zdjęcia lub PDF karty (AI)” przy panelu wpisywanym ręcznie: asystent AI przepisuje liczby (moc, Voc, Vmp, Isc, Imp, współczynniki temperaturowe, wymiary, masa, obciążenia mechaniczne i inne), a użytkownik zatwierdza każdą z nich osobno, zanim trafi do formularza,
- jawna zgoda na wysłanie pliku do dostawcy AI przy każdym odczycie, limit odczytów po stronie serwera, kontrole spójności odczytu (Vmp·Imp a moc, Voc > Vmp, Isc > Imp, sprawność z wymiarów, znak współczynników).

Wpływ na liczby: brak. Odczyt tylko wypełnia istniejące pola formularza po zatwierdzeniu przez użytkownika; silnik porównywarki (1.2.0) i wszystkie wyniki bez zmian.

## [3.2.0] — 09.10.2026

Porównywarka paneli PV: zakładka „Obciążenia” (spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcja 32):
- obciążenie panelu śniegiem i wiatrem wg Eurokodu (PN-EN 1991-1-3, 1991-1-4, 1990) zestawione z nośnością mechaniczną z karty, osobno dla środka pola i krawędzi,
- nośności mechaniczne wpisane do katalogu paneli z kart, pola dla panelu ręcznego,
- ostrzeżenie, gdy obciążenie obliczeniowe przekracza nośność panelu; narzędzie AI rozszerzone.

Wpływ na liczby: nowa funkcja; żaden dotychczasowy wynik (energia, koszty, stringi, zwrot) się nie zmienia. Nowe liczby (obciążenia w Pa, wykorzystanie nośności) powstają tylko po wpisaniu warunków miejsca. Silnik porównywarki 1.1.0 → 1.2.0.

## [3.1.0] — 09.10.2026 (początek numeracji)

Porównywarka paneli PV, etapy A3b, A4 i dalsze (spec `docs/porownywarka-paneli-pv-specyfikacja.md`, sekcje 26–31):
- ręczne dane elektryczne panelu spoza katalogu,
- zakładka „Falownik i osprzęt”: dopasowanie do falownika, regulatora MPPT i mikroinwertera z katalogu, orientacyjny koszt osprzętu,
- wydruk oferty (PDF) z danymi firmy i logo, wersjami A/B/C i napisami „Wykonano w programie Inżynier Offgrid”,
- ślad wersji programu, silnika i danych na wydruku,
- włącznik „Wlicz urządzenie i osprzęt do ceny” w Opłacalności,
- tryb prosty dla początkujących (trzy pytania, jedna rekomendacja).

Wpływ na liczby: nowe funkcje; wyniki istniejącego porównania paneli bez zmian, a z włączonym wliczaniem osprzętu okres zwrotu i koszt zimowej kWh są liczone od ceny paneli plus urządzenie i osprzęt (zakres). Numer 3.1.0 jest punktem startowym: poprzednie wersje nie były numerowane.
