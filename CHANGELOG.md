# Zmiany w aplikacji

Numer wersji jest w pliku `VERSION`. Każda zmiana scalona do gałęzi głównej podnosi numer i dopisuje tu sekcję na górze.
Zasada numeru `A.B.C` (Semantic Versioning, semver.org): **C** to poprawki błędów, opisy i drobiazgi,
**B** to nowa funkcja (0–9), **A** to duża nowość. Środkowa liczba kończy się na 9, więc po `4.9.x` następna nowa funkcja podnosi **A** (`1.9.3` → `2.0.0`).
Poprawki nie mają limitu (`1.0.9` → `1.0.10`); podniesienie wyższej liczby zeruje niższe (`1.4.12` → `1.5.0`). Po `4.0.0` kolejne nowe funkcje dają `4.1.0`, `4.2.0` …
Każdy punkt ma postać „Co doszło. Wpływ: … Kiedy: …” i dodaje się go przez `tools/wersja.py`.
Każda zmiana ma trzy opisy: polski (ten plik), angielski (`CHANGELOG.en.md`) i rosyjski (`CHANGELOG.ru.md`), z tymi samymi numerami i taką samą liczbą punktów.

## 4.2.0 — 2026-12-26
- Aplikacja zapisuje na urządzeniu krótką historię technicznych zdarzeń i po prawdziwym błędzie tworzy raport techniczny, bez żadnych danych osobowych; do tego powstał plan wysyłki raportów na serwer. Wpływ: raport leży tylko na urządzeniu, nic nie jest jeszcze wysyłane, a ekrany i liczby w wynikach się nie zmieniają. Kiedy: od razu po aktualizacji aplikacji, gdy wystąpi błąd.

## 4.1.1 — 2026-12-26
- Poprawiony opis zasad pracy nad aplikacją: sprawdzanie zgodności ze wspólnym standardem opisuje teraz właściwy, zmienny rytm zamiast starego „raz na 7 dni”. Wpływ: Dokumentacja jest spójna z regułą, według której naprawdę pracujemy; liczby w wynikach się nie zmieniają. Kiedy: od razu po aktualizacji, dotyczy tylko dokumentów, nie działania kalkulatorów.

## 4.1.0 — 2026-12-26
- Lista „Co nowego” jest teraz po polsku, angielsku i rosyjsku, zgodnie z językiem aplikacji. Wpływ: Każdy może przeczytać, co się zmieniło, we własnym języku. Kiedy: od razu po aktualizacji aplikacji.
- Numer wersji rośnie spokojniej: po 4.0.0 nowe funkcje dają 4.1.0, 4.2.0 i dalej, a pierwsza liczba rośnie dopiero po 4.9 albo przy dużej nowości. Wpływ: Numer lepiej pokazuje wielkość zmiany i nie skacze co każdą funkcję. Kiedy: od razu po aktualizacji aplikacji.

## 4.0.2 — 2026-12-26
- Do dokumentacji dołączono brakującą notatkę o normie PN-EN 1997-1 (Eurokod 7), na której opiera się liczenie przesuwu stelaża. Wpływ: Działanie aplikacji i wyniki obliczeń bez zmian; wpis na liście zadań i komentarz w kodzie wskazują teraz istniejący plik. Kiedy: bez wpływu na ekrany aplikacji, zmiana dotyczy tylko dokumentacji projektu.

## 4.0.1 — 2026-12-26
- Lista zadań projektu została uporządkowana: zakończone wpisy trafiły do archiwum, a w liście zostały tylko otwarte sprawy i najnowsze zmiany. Wpływ: Działanie aplikacji i wyniki obliczeń bez zmian; szybciej wczytuje się lista przy starcie pracy nad projektem. Kiedy: bez wpływu na ekrany aplikacji, zmiana dotyczy tylko dokumentacji projektu.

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
