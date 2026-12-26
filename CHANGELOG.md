# Zmiany w aplikacji

Numer wersji jest w pliku `VERSION`. Każda zmiana scalona do gałęzi głównej podnosi numer i dopisuje tu sekcję na górze.
Zasada numeru `A.B.C` (Semantic Versioning, semver.org): **C** to poprawki błędów, opisy i drobiazgi,
**B** to nowa funkcja (0–9), **A** to duża nowość. Środkowa liczba kończy się na 9, więc co dziesiąta nowa funkcja też podnosi **A** (`1.9.3` → `2.0.0`).
Poprawki nie mają limitu (`1.0.9` → `1.0.10`); podniesienie wyższej liczby zeruje niższe (`1.4.12` → `1.5.0`).
Każdy punkt ma postać „Co doszło. Wpływ: … Kiedy: …” i dodaje się go przez `tools/wersja.py`.

## 4.0.4 — 2026-12-26
- W raporcie o łączach wpisano decyzję właściciela, że baza środowiskowa tylko podpowiada najniższą temperaturę, a użytkownik ją zatwierdza. Wpływ: tylko dokument dla twórców, liczby w wynikach się nie zmieniają. Kiedy: bez wpływu na działanie aplikacji, bo to tylko dokument dla twórców łączy.

## 4.0.3 — 2026-12-26
- W raporcie o łączach wpisano ustaloną przez właściciela liczbę miejscowości offline na telefonie (do 5). Wpływ: tylko dokument dla twórców, liczby w wynikach się nie zmieniają. Kiedy: bez wpływu na działanie aplikacji, bo to tylko dokument dla twórców łączy.

## 4.0.2 — 2026-12-26
- Raport o łączach rozszerzony o paczki danych dla wybranych miejscowości (co w paczce, rozmiar, wersje, pobieranie, kilka miejscowości, praca bez internetu). Wpływ: tylko dokument dla twórców, liczby w wynikach się nie zmieniają. Kiedy: bez wpływu na działanie aplikacji, bo to tylko dokument dla twórców łączy.

## 4.0.1 — 2026-12-26
- Doszedł raport opisujący, jakich danych o budynku i o pogodzie Offgrid potrzebuje od Inżyniera Szkieletowego i z bazy Dane środowiskowe. Wpływ: Osoba budująca łącza dostaje gotową listę pól, jednostek i zasad wymiany danych, a liczby w wynikach się nie zmieniają. Kiedy: bez wpływu na działanie aplikacji, bo to tylko dokument dla twórców.

## 4.0.0 — 2026-12-26
- W Ustawieniach, w sekcji „O aplikacji”, widać numer wersji, a po dotknięciu „Co nowego” otwiera się lista zmian, poprawek i nowych funkcji, najnowsze na górze. Wpływ: Zawsze wiesz, z której wersji korzystasz i co się zmieniło po ostatniej aktualizacji. Kiedy: od razu po aktualizacji aplikacji.
- Aplikacja prowadzi numer wersji i listę zmian w jednym, stałym porządku, takim samym jak w innych aplikacjach właściciela. Wpływ: Każda przyszła zmiana dostanie własny numer i opis prostym językiem, a numer pierwszy rośnie szybciej niż dotąd. Kiedy: od razu po aktualizacji aplikacji.

## 3.64.7 — 2026-12-26
- Aplikacja ma kalkulatory do projektowania instalacji off-grid: panele, magazyn energii, kable i zabezpieczenia, ogrzewanie i bezpieczeństwo. Wpływ: Policzysz i sprawdzisz swój układ bez szukania wzorów i tabel. Kiedy: od razu po aktualizacji aplikacji.
- Kreator „Twój system w 10 minut” prowadzi od zużycia prądu do wstępnego doboru całego układu. Wpływ: Dostajesz jedną stronę z werdyktem: pojemność magazynu, falownik, panele, bezpiecznik i kabel. Kiedy: gdy użyjesz kreatora z menu.
- Aplikacja działa po polsku, angielsku i rosyjsku oraz po zainstalowaniu na telefonie działa bez internetu. Wpływ: Możesz liczyć w terenie bez zasięgu, a dane i szkice zapisują się u Ciebie. Kiedy: od razu po zainstalowaniu aplikacji.
- Ustawienia pozwalają ułożyć pulpit, zmienić wygląd, język, walutę i dane obiektu. Wpływ: Aplikacja wygląda i liczy tak, jak Ci wygodnie. Kiedy: włączasz w Ustawieniach.
- Na telefonie pulpit jest niższy, a przyciski i pola mają 44 px, więc łatwiej w nie trafić palcem. Wpływ: Mniej przewijania na pulpicie i rzadsze pomyłki przy dotykaniu. Kiedy: od razu po aktualizacji aplikacji.
- Testy w serwerze sprawdzają teraz automatycznie dostępność ekranów (kontrast, czytniki ekranu). Wpływ: Nowe zmiany nie psują czytelności ani obsługi dla osób z trudnościami. Kiedy: przy każdej nowej wersji, bez Twojego udziału.
