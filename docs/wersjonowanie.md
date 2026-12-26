# Wersjonowanie programu Inżynier Offgrid

> **ZASTĄPIONE od 25.12.2026 (decyzja D115, polecenie właściciela).** Obowiązuje jedna zasada dla wszystkich aplikacji właściciela: numer w pliku `VERSION`, lista zmian prostym językiem w `CHANGELOG.md`, oba prowadzone poleceniem `python3 tools/wersja.py` (instrukcja w `CLAUDE.md`, sekcja „Numer wersji”). Numeracja jest ciągła: ostatni numer według zasad niżej to **3.64.7**, następne liczone są według nowej zasady (A: nowy moduł, nowy wygląd, zmiana wymagająca pracy właściciela albo nowa funkcja po `x.9.y`; B: nowa funkcja, liczona od zera po każdym podniesieniu A, czyli 4.0.0 → 4.1.0 → … → 4.9.x → 5.0.0; C: poprawki bez limitu; decyzja D116). Każda zmiana ma opisy po polsku, angielsku i rosyjsku (`CHANGELOG.md`, `CHANGELOG.en.md`, `CHANGELOG.ru.md`). Poprzednia lista zmian leży bez zmian w `docs/STARA-LISTA-ZMIAN.md` (dawniej `docs/historia-wersji.md`). Poniższy opis zostaje jako zapis dawnych zasad (D82); z jednej z nich zostaje obyczaj: w „Wpływie” każdego punktu napisz, czy zmieniają się liczby w wynikach i dla kogo.

**Status:** obowiązuje, potwierdzone przez właściciela 09.10.2026 („pasuje”); decyzja D82 w `rejestr-decyzji.md`. Numeracja startuje od **3.1.0**.

Wersja programu to pole `version` w `package.json` w formacie `PIERWSZA.DRUGA.TRZECIA`. Widać ją na wydrukach (stopka i blok „Wersja obliczeń i danych”), razem z krótkim znacznikiem builda (skrót commita) jako dodatkowym śladem. Po to jest: z samej wersji ma dać się ustalić, czy dany wynik policzono według tych samych zasad i danych, co dziś.

**Pytanie rozstrzygające:** czy ten sam zestaw danych wejściowych da teraz inną liczbę, albo czy stary zapis użytkownika przestanie działać? Jeśli tak, to nie jest zmiana trzeciej cyfry.

## Kiedy którą cyfrę podbijamy

| Cyfra | Kiedy | Przykłady |
|---|---|---|
| **Pierwsza** (zmiana zasad) | Zmieniły się zasady, według których program liczy, albo format danych użytkownika. | Nowy model obliczeń, wzór, norma, współczynnik albo próg w kalkulatorze, jeśli zmienia wyniki dla tych samych danych w sposób nieoczekiwany dla użytkownika (np. inny model nasłonecznienia, inna norma obciążeń). Zmiana formatu zapisanych szkiców bez automatycznej migracji (stare zapisy przestają działać). Usunięcie ekranu lub modułu. |
| **Druga** (coś nowego albo nowe dane) | Doszła funkcja albo dane, które mogą zmienić wynik lub zakres wyboru. | Nowy ekran, zakładka, moduł, tryb (np. wydruk oferty, tryb prosty). Nowa albo poprawiona partia danych: katalog paneli lub urządzeń, cennik, dane pogodowe. Poprawka błędu w obliczeniu, który zmieniał wynik (stary wynik był błędny). Nowa kontrola lub ostrzeżenie zmieniające ocenę (np. nowy próg 🔴). |
| **Trzecia** (bez wpływu na liczby) | Nic się nie zmienia w wynikach ani w zapisach. | Teksty i tłumaczenia, wygląd i układ, dostępność, wydajność, poprawki interfejsu, dokumentacja, testy, refaktoryzacja bez zmiany zachowania. |

## Zasady stosowania

1. Podbicie wyższej cyfry zeruje niższe (3.1.4 → 3.2.0 → 4.0.0). Cyfry nie przechodzą po 9: każda jest zwykłą liczbą, więc po 3.1.9 jest 3.1.10, a druga cyfra rośnie dopiero wtedy, gdy zmiana jest tego rodzaju (nowa funkcja lub dane), nie dlatego, że trzecia „się skończyła”.
2. **Jedno podbicie na pakiet zmian** (PR albo scalenie), według najwyższego poziomu wśród zmian; nie po każdym commicie. Podbicie i wpis w `docs/historia-wersji.md` idą w tym samym commicie co zmiana.
3. Wątpliwość między dwoma poziomami: wyższy.
4. Każdy wpis w historii ma linię **„Wpływ na liczby”**: „brak” albo co się zmienia i dla kogo (np. „wyniki Porównywarki przy włączonym wliczaniu osprzętu”). To właśnie ta linia pozwala sprawdzić, czy stary wynik jest nadal aktualny.
5. Wersja silnika kalkulatora (np. `CALCULATOR_VERSION` Porównywarki) jest podbijana tymi samymi regułami dla zmian w tym kalkulatorze. Zmiana silnika na poziomie pierwszej lub drugiej cyfry wymusza co najmniej ten sam poziom w wersji programu.
6. Znacznik builda (skrót commita) nie jest numerem wersji; zmienia się z każdym zbudowaniem, a wersja tylko wtedy, gdy ktoś ją świadomie podbije według powyższych zasad.
7. Test `lib/__tests__/wersja.test.ts` pilnuje, żeby wersja w `package.json` zgadzała się z najnowszym wpisem w `docs/historia-wersji.md`.
