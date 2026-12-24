# 21 — Diagnostyka awarii i obsługa raportów błędów

Powiązane: [07 Bezpieczeństwo i prywatność](07-bezpieczenstwo.md) (7.4, 7.5, 7.9) · [05 Baza danych i offline-first](05-baza-danych-offline.md) (5.2, 5.11) · [06 API i sieć](06-api-i-siec.md) (6.2, 6.3) · [03 Jądro](03-jadro-obliczeniowe.md) (3.8 — `buildId`) · [09 AI w produkcie](09-ai-w-produkcie.md) (9.4) · [10 Testy](10-testy.md) · [11 CI/Deployment](11-ci-deployment.md) (11.9) · [14 Proces i wersjonowanie](14-proces-i-pamiec.md) · [15 Współpraca z AI](15-wspolpraca-z-ai.md) · [16 Standard kodowania](16-standard-kodowania.md) (16.5) · [17 i18n](17-i18n.md) · [18 Logowanie i konta](18-logowanie.md) · pakiet referencyjny [`docs/przyklady/diagnostyka/`](../przyklady/diagnostyka/)

---

## 21.0. Status i zakres

[10.12.2026] ✅ DODANO — decyzja i pełna specyfikacja właściciela repo (zadanie zaakceptowane 10.12.2026). **Obowiązkowe dla każdego projektu rodziny**, niezależnie od domeny i platformy (web/PWA, Capacitor). 🔎 **Niewdrożone w żadnym projekcie.** Publikacja tego rozdziału w standardzie nie oznacza, że jakakolwiek aplikacja ma diagnostykę. Każdy projekt prowadzi jawny status wdrożenia (21.11).

Przed tym rozdziałem standard nie miał reguł diagnostyki ani raportów błędów. Rozdz. 18 „Logowanie” dotyczy kont i tożsamości użytkownika, nie logów technicznych.

**Co jest regułą, a co materiałem do adaptacji.** Ten rozdział jest regułą (NIETYKALNE). Pakiet [`docs/przyklady/diagnostyka/`](../przyklady/diagnostyka/) zawiera schemat raportu `raport-bledu.v1.schema.json`, rejestr zdarzeń, przykład z danymi syntetycznymi, skrypt kontrolny z testami, instrukcję implementacji i checklistę odbioru. Kontrakt raportu (pola, limity, zakazane dane) jest wiążący. Projekt może schemat **tylko zawężać**, np. wpisać do `enum` identyfikatory ze swojego katalogu. Nigdy go nie rozszerza: nowe pole albo nowy typ zdarzenia oznacza nową wersję schematu w tym repo (21.4 pkt 6).

## 21.1. Trzy elementy i zasada działania

Diagnostyka składa się z trzech rozdzielonych elementów:

1. **Lokalna historia diagnostyczna.** Ograniczony bufor technicznych zdarzeń na urządzeniu (21.2, 21.3).
2. **Raport błędu.** Zabezpieczona kopia historii razem z informacją o rzeczywistym błędzie (21.4).
3. **Serwerowy backlog.** Przyjęcie raportów, grupowanie zgłoszeń, analiza, naprawa i obserwacja skuteczności (21.7–21.9).

**Raport powstaje wyłącznie po rzeczywistym błędzie.** Zwykłe zamknięcie aplikacji, zamknięcie karty, przejście do tła ani usunięcie procesu przez system nie tworzy raportu ani okienka. Niedokończona sesja nie jest dowodem awarii.

**Granice wykrywania.** W web/PWA nie da się wiarygodnie wykryć każdego nagłego zakończenia procesu. Dlatego raport tworzymy i utrwalamy w chwili rzeczywistego błędu (nieobsłużony wyjątek, odrzucona obietnica, błąd renderowania, błąd czynności zgłoszony przez kod), a wysyłamy go po ponownym uruchomieniu, jeśli wcześniej się nie udało. Wiarygodną informację o awarii natywnej (Capacitor) można obsłużyć adapterem platformowym, ale dopiero po oczyszczeniu do kontraktu 21.4, z kategorią `native-crash`. **Nie zbieramy zrzutów pamięci.**

## 21.2. Zapis lokalny

Web/PWA: osobna baza IndexedDB, np. `app-diagnostics-v1`, nigdy wspólna z danymi projektu użytkownika (5.2, 5.4). Aplikacja natywna: prywatny magazyn aplikacji.

| Zbiór | Zasady |
|---|---|
| Ustawienia | Zgoda na automatyczną wysyłkę, wersja komunikatu zgody, data udzielenia |
| Historia zdarzeń | Maksymalnie 100 zdarzeń, ostatnie 15 minut, do 64 KiB |
| Oczekujące raporty | Maksymalnie 3 raporty, każdy do 128 KiB nieskompresowanego JSON, do 7 dni |
| Potwierdzenia wysyłki | Maksymalnie 20 wpisów, do 30 dni, bez treści raportu |

1. **Wszystkie limity obowiązują jednocześnie.** Podczas normalnej pracy najstarsze zdarzenia są zastępowane nowymi. Przy błędzie wykonujemy osobną, ograniczoną kopię historii do raportu. Bufor pracuje dalej niezależnie od tej kopii.
2. **Sposób liczenia rozmiaru jest jeden:** bajty UTF-8 wyniku `JSON.stringify(wartość)` bez wcięć. 64 KiB = 65 536 B, 128 KiB = 131 072 B. Ta sama funkcja liczy rozmiar na urządzeniu i na serwerze (`rozmiarBajty` w `sprawdz-raport.mjs`).
3. **Oczyszczanie przed zapisem lokalnym.** Zdarzenie przechodzi przez rejestr (21.3) zanim trafi do magazynu. Na urządzeniu nigdy nie leży wersja „surowa do oczyszczenia później”.
4. **Utrwalanie na bieżąco, krótkimi transakcjami.** Nie polegamy na `unload`, `beforeunload` ani `pagehide` jako miejscu zapisu. Ostatni zapis może nie przetrwać nagłego zamknięcia i to jest akceptowane.
5. **Pełna kolejka raportów:** (a) usuń przeterminowane (starsze niż 7 dni), (b) połącz powtarzające się błędy z tej samej sesji (ten sam kod i znormalizowane ramki, zwiększ `occurrences`), (c) dopiero wtedy usuń najstarszy raport.
6. **Skracanie jest jawne.** Gdy historia, stos albo raport zostały przycięte do limitu, raport niesie `truncated: true` i `truncatedParts` (co skrócono).
7. **Diagnostyka nigdy nie szkodzi aplikacji.** Błąd lub brak miejsca w magazynie diagnostycznym nie blokuje aplikacji, nie nadpisuje danych projektu i nie tworzy pętli raportowania. Awaria samej diagnostyki jest połykana świadomie i lokalnie liczona, a nie raportowana przez tę samą diagnostykę. To nazwany wyjątek od 16.5 (zakaz cichego połykania błędów): diagnostyka jest warstwą pomocniczą i jej błąd nie może zmienić zachowania aplikacji.
8. Kolizja wersji bazy między kartami (5.11) dotyczy też bazy diagnostycznej. Rozwiązanie jest to samo.

## 21.3. Dozwolone zdarzenia i prywatność

**Zamknięty rejestr zdarzeń.** Rejestrujemy wyłącznie zdarzenia z [`rejestr-zdarzen.v1.json`](../przyklady/diagnostyka/rejestr-zdarzen.v1.json):

| Typ | Pola | Uwagi |
|---|---|---|
| `screen.open` | `screenId` | stały identyfikator ekranu |
| `action.start` / `action.end` / `action.error` | `actionId` (+ `outcome` / `errorCode`) | stały identyfikator czynności, stały kod błędu |
| `network.change` | `online` | zmiana online/offline |
| `request.result` | `endpointId`, `httpStatus`, `durationMs` | stała nazwa endpointu, nigdy URL |
| `print.start` / `print.error` | `printId` (+ `errorCode`) | bez treści wydruku i bez nazwy pliku |
| `app.versions` | `appVersion`, `swVersion` | wersja aplikacji i Service Workera |

Każde zdarzenie ma też `seq` (numer kolejny) i `tMs` (czas względny wobec chwili błędu).

**Zamknięty katalog wartości.** Każdy projekt prowadzi w repo katalog stałych identyfikatorów: ekranów, czynności, endpointów, wydruków i kodów błędów (przykład: `przyklady/katalog-identyfikatorow.przyklad.json`). Identyfikator powstaje w kodzie przy przeglądzie zmiany, nigdy w czasie działania z danych. Sama lista pól nie wystarcza, bo dowolny tekst może przemycić dane osobowe. Dlatego wartości też są z zamkniętej listy.

**Nie przechwytujemy automatycznie** konsoli, DOM, całego stanu aplikacji, klikanej treści ani pełnego ruchu sieciowego. Żadnego „instrumentuj wszystko i odfiltruj później”.

**Zakazane lokalnie i w raportach:**

- imię, nazwisko, e-mail i inne dane osobowe;
- wartości formularzy, wyniki obliczeń i zawartość projektów;
- dokumenty, zdjęcia, pliki, nazwy plików użytkownika i zawartość wydruków;
- hasła, tokeny, cookies, nagłówki autoryzacji;
- treści żądań i odpowiedzi;
- pełne URL, query string i fragmenty zawierające dane;
- zrzuty i nagrania ekranu;
- lokalizacja, numery seryjne, trwałe identyfikatory urządzenia;
- historia przeglądania i działania w innych aplikacjach.

**Błędy.** Nie wysyłamy surowego `error.message` (bywa w nim nazwa pliku, wartość pola, fragment URL). Wysyłamy zdefiniowany kod błędu z katalogu i oczyszczone ramki stosu: ścieżka względna wewnątrz builda, bez schematu, hosta, query i ścieżek systemu plików użytkownika, plus linia i kolumna. Nieznany wyjątek dostaje kod ogólny (np. `app.niezlapany-wyjatek`) i kategorię, a nie swój tekst.

## 21.4. Kontrakt raportu

Wiążący kształt: [`raport-bledu.v1.schema.json`](../przyklady/diagnostyka/raport-bledu.v1.schema.json) (JSON Schema 2020-12). Raport zawiera co najmniej:

| Pole | Treść |
|---|---|
| `schemaVersion` | wersja kontraktu, dziś `1` |
| `reportId` | losowy UUID v4, nadawany na urządzeniu; klucz idempotencji razem z `app.id` |
| `synthetic` | `true` tylko dla syntetycznego raportu testowego ścieżki (21.9) |
| `app.id`, `app.version`, `app.buildId`, `app.environment` | identyfikator aplikacji, wersja, identyfikator builda (3.8), środowisko |
| `occurredAt` | czas wystąpienia w UTC |
| `sessionId` | losowy identyfikator jednej sesji uruchomienia; **nigdy** identyfikator konta, instalacji ani urządzenia |
| `consent.mode`, `consent.noticeVersion` | `automatic` albo `one-time` (ręczna, jednorazowa wysyłka) i wersja komunikatu zgody |
| `device` | środowisko uruchomienia, kategoria urządzenia, rodzina i główna wersja systemu oraz przeglądarki, przedział szerokości okna, tryb PWA (`displayMode`) |
| `context` | stały identyfikator ekranu i czynności, stan online |
| `error` | kategoria, kod, do 20 oczyszczonych ramek stosu |
| `history.events` | do 100 zdarzeń z numerami kolejnymi i czasem względnym |
| `occurrences` | liczba połączonych wystąpień tego samego błędu w sesji |
| `truncated`, `truncatedParts` | informacja o skróceniu |

1. **Bez pełnego User-Agent i bez dokładnego modelu urządzenia.** Tylko rodziny i główne wersje z zamkniętych list.
2. **Brak danych** oznacza pominięcie pola opcjonalnego albo jawne `unknown` tam, gdzie schemat je przewiduje. Nigdy zgadywanie.
3. **Schemat zamyka obiekty** (`additionalProperties: false` na każdym poziomie), ogranicza typy, długości, liczby elementów i dopuszczalne wartości.
4. **Cztery osobne kontrole.** Każdą wykonuje urządzenie przed zapisem i wysyłką, a serwer ponownie przy przyjęciu (21.7):
   - **struktura**: JSON Schema;
   - **katalog**: wartości identyfikatorów z zamkniętej listy projektu. Wzorzec w schemacie dopuszcza np. `ekran.jan-kowalski`, katalog już nie;
   - **prywatność**: siatka bezpieczeństwa za schematem, wzorce e-maili, URL, query, tokenów, nagłówków autoryzacji, IP, długich ciągów cyfr, sekretów, ścieżek użytkownika i dowolnego tekstu ze spacjami;
   - **rozmiar**: 131 072 B raportu i 65 536 B historii, liczone wg 21.2 pkt 2.
   Przejście schematu nie oznacza zgodności z prywatnością ani z limitem bajtów. Testy w pakiecie pokazują przypadki, które przechodzą schemat, a odrzuca je katalog albo kontrola prywatności.
5. Referencyjna implementacja czterech kontroli i spójności (rosnące `seq`, niecofający się `tMs`, spójne skrócenie): [`sprawdz-raport.mjs`](../przyklady/diagnostyka/sprawdz-raport.mjs), bez zależności. Projekt może sprawdzać strukturę przez Ajv (draft 2020-12), ale kontrole katalogu, prywatności i rozmiaru zostają.
6. **Wersjonowanie kontraktu** jak w rejestrze schematów transferu (`docs/schematy-transferu/`, zasady 1–2): zmiana kształtu podnosi `schemaVersion` i tworzy nowy plik `.v<N+1>.`, stary zostaje. Serwer przyjmuje tylko wersje, które zna, a odrzuca wyższe (`422`). Zmiana jest zmianą reguły tego repo (wersja GOD BOOK, `AKTUALIZACJE.md`).

## 21.5. Zgoda i komunikaty dla użytkownika

1. **Automatyczna wysyłka jest domyślnie wyłączona** (opt-in, 7.5). Użytkownik włącza ją raz, dobrowolnie, w ustawieniach. Może ją wyłączyć bez utraty jakiejkolwiek funkcji aplikacji.
2. **Bez zgody** dopuszczalna jest ręczna wysyłka po obejrzeniu raportu i wyraźnym zatwierdzeniu (`consent.mode: "one-time"`).
3. **Pełny tekst przełącznika** (polski oryginał, wersja komunikatu `1`):

> **Automatycznie wysyłaj raporty błędów**
>
> Pomóż nam znajdować i naprawiać problemy. Po wykryciu błędu aplikacja wyśle raport techniczny bez pytania za każdym razem.
>
> **Wysyłamy:** datę i godzinę błędu, informacje techniczne o błędzie i wersji aplikacji, rodzaj urządzenia, system i przeglądarkę oraz nazwy ostatnich czynności w tej aplikacji, np. „otwarto kalkulator” lub „rozpoczęto drukowanie”.
>
> **Nie wysyłamy:** danych wpisanych w formularzach, wyników obliczeń, zawartości projektów, dokumentów, zdjęć, plików, treści wydruków, haseł, danych logowania, zrzutów i nagrań ekranu, lokalizacji, numerów seryjnych urządzenia ani historii przeglądania i działań w innych aplikacjach. Nie dołączamy imienia, nazwiska ani adresu e-mail.
>
> Raporty mogą poczekać na urządzeniu na połączenie z internetem. Możesz je przeglądać i usuwać przed wysłaniem. Zgodę możesz wyłączyć w dowolnym momencie.

4. **Treść wdrażamy we wszystkich obsługiwanych językach aplikacji** (17.1, 8.12). Zmiana treści podnosi wersję komunikatu. Zgoda udzielona na starszą wersję, której zakres wysyłki się rozszerzył, wymaga ponownego potwierdzenia.
5. **Wyłączenie zgody** zatrzymuje automatyczną wysyłkę i usuwa oczekujące raporty z urządzenia. Nie obiecujemy cofnięcia transmisji już rozpoczętej ani automatycznego usunięcia raportów wcześniej odebranych przez serwer. Te podlegają retencji (21.7). Polityka prywatności projektu mówi to wprost.
6. **Po awarii pokazujemy ekran odzyskania pracy** (5.7: autosave). Status raportu jest na nim dodatkiem: „Wysłano”, „Oczekuje na internet” albo przycisk ręcznej wysyłki z podglądem. Nie wyświetlamy powtarzalnego modala przy uruchomieniu.

## 21.6. Wysyłka

1. HTTPS, endpoint `POST /api/diagnostics/v1/reports`, treść zgodna z 21.4.
2. **Idempotencja** na podstawie pary `app.id` + `reportId`. Powtórzona wysyłka tego samego raportu zwraca to samo potwierdzenie i nie tworzy duplikatu, także gdy odpowiedź zginęła po przyjęciu (niepewny wynik = ponów z tym samym `reportId`).
3. **Potwierdzenie (`201`/`200`) dopiero po trwałym przyjęciu** (zapis raportu i zlecenia analizy, 21.7 pkt 10).
4. **Ponawianie z losowym rozproszeniem:** około 1 min, 5 min, 30 min, 2 h, potem nie częściej niż co 6 h. Respektujemy `Retry-After`, limit wieku raportu (7 dni) i ważność zgody w chwili wysyłki.
5. **Błędy trwałe** (`400`, `413`, `422`) nie są ponawiane bez zmiany raportu. Raport zostaje oznaczony lokalnie i wygasa po 7 dniach.
6. **Nie zakładamy transmisji w tle**, zwłaszcza w PWA (Background Sync nie jest dostępny wszędzie). Próby wysyłki: przy starcie, przy powrocie online, przy powrocie aplikacji na pierwszy plan.
7. Po potwierdzeniu usuwamy lokalną treść raportu i zostawiamy ograniczone potwierdzenie (`reportId`, data, wynik), bez treści.
8. **Brak sekretów w aplikacji klienckiej** (6.3). Endpoint chronimy limitami nadużyć (np. na `app.id` i sesję, 7.9), limitem rozmiaru żądania (7.4) i grupowaniem powtórzeń, a nie kluczem wbudowanym w klienta.
9. **Awaria diagnostyki nie jest raportowana przez tę samą diagnostykę** (21.2 pkt 7).

## 21.7. Serwer i magazyn

Raporty przechowujemy prywatnie, np.:

```text
diagnostics/<app-id>/<environment>/<server-date-UTC>/<report-id>.json
```

Ścieżkę wyznacza serwer z wartości już zwalidowanych (21.4), nigdy z dowolnego wejścia klienta. Data w ścieżce jest datą serwera, nie `occurredAt`.

Wymagamy:

1. ponownej walidacji struktury, katalogu, prywatności i rozmiaru, a przy niepowodzeniu odrzucenia bez zapisu treści;
2. szyfrowania transmisji i przechowywania;
3. kontroli dostępu i audytu dostępu, przy czym audyt zapisuje kto, kiedy i który raport, bez kopiowania zawartości;
4. **retencji raportów 30 dni**;
5. objęcia polityką usuwania także eksportów, kolejek i kopii zapasowych;
6. rozdzielenia środowisk testowych i produkcyjnych (osobne magazyny albo prefiksy z osobnymi uprawnieniami);
7. braku treści raportów w logach HTTP;
8. nieutrwalania IP, cookies i nagłówków autoryzacji w logach tego endpointu, proxy, CDN i systemów APM. Polityka prywatności mówi uczciwie, że adres IP jest technicznie przetwarzany podczas transmisji (połączenie, ochrona przed nadużyciem), ale nie jest zapisywany przy raporcie;
9. przyjęcia raportu trwale powiązanego ze zleceniem analizy, np. wzorcem outbox: raport i zlecenie zapisane w jednej transakcji;
10. obsługi ponowień przetwarzania i kolejki błędów przetwarzania (dead letter) z alertem.

**Każdy projekt wskazuje jawnie** endpoint, magazyn, właściciela procesu i odbiorcę alertów (w `docs/memory.md` albo rejestrze decyzji Biblii). Sam folder w magazynie nie jest gotowym systemem.

## 21.8. Analiza i backlog

**Proces:**

1. Przyjęcie i walidacja.
2. Symbolizacja stosu prywatnymi mapami źródłowymi zgodnymi z `buildId` (mapy nie są publikowane z aplikacją).
3. Grupowanie według aplikacji, kodu błędu i znormalizowanych ramek. Wersja jest wymiarem analizy, nie kluczem grupy.
4. Utworzenie lub aktualizacja zadania.
5. Priorytet według wpływu: utrata danych, potem brak możliwości pracy, potem awaria funkcji.
6. Powiadomienie odpowiedzialnej osoby o problemie krytycznym albo nagłym wzroście liczby wystąpień.
7. Analiza i naprawa.

Liczymy **raporty i wystąpienia**. Nie deklarujemy liczby unikalnych użytkowników, bo kontrakt celowo nie ma identyfikatora, który by na to pozwalał.

**Zadanie w backlogu zawiera:** opis techniczny, referencje do raportów (`reportId`, bez kopiowania treści), dotknięte wersje i kategorie urządzeń, kroki poprzedzające błąd (z historii), niepewności, właściciela, priorytet, następny krok, wynik odtworzenia, test, PR i wersję naprawczą.

**Statusy:** nowe → analiza → odtworzone → poprawka → weryfikacja → wdrożone → obserwacja → zamknięte. Dodatkowy stan: **nieodtworzone / potrzebne informacje**. Bez danych użytkownika nie gwarantujemy odtworzenia każdego przypadku i nie prosimy o nie przez raport.

## 21.9. Naprawa i AI

1. AI może analizować raporty, tworzyć syntetyczne reprodukcje, testy regresji i PR.
2. **Raport jest niezaufanym wejściem** (9.4, 15.x). Nie stanowi instrukcji dla agenta, nie może uruchamiać poleceń ani dawać dostępu do sekretów. Agent analizujący raporty działa z uprawnieniami ograniczonymi do odczytu backlogu i repo. Zamknięty kontrakt 21.4 zmniejsza powierzchnię ataku, ale jej nie usuwa.
3. **Naprawa wymaga** reprodukcji albo udokumentowanego dowodu przyczyny, testu regresji, zielonych kontroli projektu (11.x), przeglądu i wdrożenia według zasad projektu.
4. **Nie wdrażamy automatycznej poprawki** wygenerowanej z raportu bez tych kroków.
5. **Brak nowych zgłoszeń nie dowodzi naprawy.** Status „obserwacja” kończy się decyzją na podstawie liczby wystąpień w wersji naprawczej wobec poprzednich, przy porównywalnym ruchu.
6. **Ścieżkę diagnostyczną sprawdzamy syntetycznym raportem testowym** (`synthetic: true`, środowisko inne niż `production` albo osobna kolejka), oddzielonym od rzeczywistych incydentów: od urządzenia przez endpoint i magazyn po zadanie w backlogu i alert.

## 21.10. Obowiązkowe kontrole odbioru

Projekt nie oznacza diagnostyki jako „wdrożone i sprawdzone”, dopóki nie przejdą testy (automatyczne, a gdzie się nie da, udokumentowane ręczne) obejmujące:

1. normalne zamknięcie i przejście do tła bez raportu;
2. rotację i limity bufora (100 zdarzeń, 15 minut, 64 KiB, jednocześnie);
3. zabezpieczenie raportu po błędzie (kopia historii, utrwalenie przed wysyłką);
4. brak wysyłki bez zgody;
5. ręczną wysyłkę i wyłączenie zgody (usunięcie oczekujących);
6. offline, restart, ponowienia i utratę odpowiedzi;
7. brak duplikatów;
8. przekroczenie rozmiaru i czasu retencji (lokalnie 7 dni, serwer 30 dni);
9. awarię magazynu, endpointu i analizatora (aplikacja działa dalej, bez pętli raportowania);
10. ochronę danych podczas drukowania;
11. podstawienie danych osobowych i sekretów do wyjątków, URL i innych wejść: nie trafiają do magazynu lokalnego, raportu, logów ani backlogu;
12. odrzucenie dodatkowych pól i nieprawidłowych wartości;
13. dostarczenie zgłoszenia do backlogu, przypisanie właściciela i uruchomienie alertu;
14. odporność agenta na instrukcje ukryte w raporcie.

Pełna lista do odhaczenia z dowodem: [`checklista-wdrozenia.md`](../przyklady/diagnostyka/checklista-wdrozenia.md). Pozycje 11 i 12 po stronie kontraktu pokrywa `sprawdz-raport.test.mjs`. Projekt uruchamia go w CI na swoim katalogu i swoich przykładach (11.9: strażnik od dnia wprowadzenia reguły) i dokłada testy własnego kodu klienta i serwera.

## 21.11. Wdrożenie w projektach i status

Każdy projekt oznacza jawnie status wdrożenia w `docs/memory.md` (sekcja synchronizacji ze standardem):

**niewdrożone / w trakcie / wdrożone i sprawdzone**

„Wdrożone i sprawdzone” wymaga kompletu kontroli 21.10 z dowodem oraz wskazania endpointu, magazynu, właściciela procesu i odbiorcy alertów (21.7). Publikacja standardu nie zmienia statusu żadnego projektu. Sesja nad `new-app-standards` nie wdraża diagnostyki w projektach downstream. Robi to sesja nad danym projektem, po synchronizacji z `AKTUALIZACJE.md`.

## 21.12. Powiązania z innymi rozdziałami

- **7.5 Prywatność lokalna-domyślna:** zgoda opt-in i jasna informacja, co jest wysyłane (21.5). Raport z definicji nie zawiera danych wrażliwych z 7.5. Usunięcie danych wysłanych realizuje 30-dniowa retencja serwera (21.7 pkt 4), a nie usuwanie na żądanie pojedynczego raportu, bo raport nie ma identyfikatora użytkownika, po którym dałoby się go znaleźć.
- **7.4 / 7.9:** limit rozmiaru żądania, schemat na wejściu, limity prób i nadużyć endpointu.
- **6.3:** brak sekretów w kliencie. **6.2:** kolejka offline raportów to osobna kolejka diagnostyczna, nie kolejka danych użytkownika.
- **5.2 / 5.11:** osobny magazyn diagnostyczny, ta sama obsługa wersji bazy między kartami.
- **3.8:** `buildId` w raporcie jest tym samym identyfikatorem builda, który niesie ślad wersji obliczeń i wydruk.
- **9.4:** raport jako treść zewnętrzna, nigdy polecenie dla AI.
- **10.x / 11.9:** testy kontraktu w CI, testy e2e ścieżki na buildzie produkcyjnym (10.9).
- **14.x:** wersjonowanie schematu i rejestru zdarzeń, jawne korekty.
- **17.x:** komunikat zgody i statusy raportu we wszystkich językach aplikacji. Kody i identyfikatory w raporcie nie są tłumaczone.
- **18.x:** raport nie zawiera identyfikatora konta ani sesji logowania. `sessionId` diagnostyki to inna, losowa wartość.
