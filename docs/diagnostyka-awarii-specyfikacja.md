# Diagnostyka awarii — specyfikacja wdrożenia (standard 21, decyzja D114)

**Utworzono:** 26.12.2026 | **Status wdrożenia (21.11):** `niewdrożone` (ten dokument to plan, nie kod) | **Zastępuje:** nic; uzupełnia `docs/przekazanie-diagnostyka-awarii.md` (tam: stan kodu i kolejność etapów)

Reguły i kontrakt raportu są w `docs/standards/21-diagnostyka-awarii.md` i tu nie są powtarzane, tylko wskazywane numerem. Ten dokument odpowiada na pytanie „jak to zrobimy w tej aplikacji i na tym VPS”. Przyjęte założenia są oznaczone **[założenie]**: właściciel może je zmienić jednym zdaniem, bez przepisywania całości.

## 1. Co klient wysyła (i czego nigdy)

Raport powstaje **tylko po rzeczywistym błędzie** (nieobsłużony wyjątek, odrzucona obietnica, błąd renderowania, błąd zgłoszony przez kod czynności lub wydruku). Zamknięcie karty, przejście do tła czy restart telefonu nie tworzą raportu (21.1).

Wysyłamy dokładnie to, co ma kontrakt 21.4 (`raport-bledu.v1`), czyli:

- datę i godzinę błędu (UTC), wersję aplikacji (`NEXT_PUBLIC_APP_VERSION`), identyfikator builda (`NEXT_PUBLIC_BUILD_ID`), środowisko;
- kod błędu **z naszego zamkniętego katalogu** i do 20 oczyszczonych ramek stosu (ścieżka względna w buildzie, linia, kolumna), nigdy tekst błędu;
- rodzaj urządzenia, rodzinę i główną wersję systemu i przeglądarki, przedział szerokości okna, tryb PWA;
- do 100 ostatnich zdarzeń z 15 minut: nazwy ekranów i czynności (np. „otwarto kalkulator”, „rozpoczęto drukowanie”), zmiany online/offline, wyniki żądań (nazwa endpointu, kod HTTP, czas);
- losowy identyfikator sesji uruchomienia (nie konta, nie instalacji, nie urządzenia).

**Nigdy:** imię, e-mail, wartości z formularzy, wyniki obliczeń, zawartość projektów (instalacje, adresy, działki, pliki), treść wydruków, hasła i tokeny, pełne adresy URL, lokalizacja, zrzuty ekranu. Te zakazy wymusza zamknięty katalog wartości i cztery kontrole z 21.4 (struktura, katalog, prywatność, rozmiar), na urządzeniu przed zapisem i na serwerze przy przyjęciu.

**Katalog identyfikatorów** leży w kodzie (`lib/diagnostyka/katalog.ts`, `as const`) i jest jedynym źródłem wartości. Powstaje z istniejących tras (`app/`), wywołań zewnętrznych (PVGIS, kursy NBP, ULDK, mapa) i funkcji wydruku. Nowy ekran lub czynność = nowa pozycja w katalogu przy przeglądzie zmiany. Strażnik w CI (jak `check:i18n-guard`) pilnuje, że wszystko, co kod rejestruje, jest w katalogu, a w katalogu nie ma martwych pozycji.

## 2. Zgoda użytkownika i prywatność

1. **Automatyczna wysyłka domyślnie wyłączona.** Włączenie to osobny przełącznik w Ustawieniach z pełnym tekstem z 21.5 (wersja komunikatu `1`) w PL/EN/RU, z „?” przy polu i „i” przy tytule sekcji (D51). Zapis zgody: wartość, wersja komunikatu, data. Wyłączenie zgody usuwa oczekujące raporty z urządzenia.
2. **Bez zgody:** po błędzie ekran odzyskania pracy pokazuje „Zapisano raport techniczny na tym urządzeniu” i przycisk **„Zobacz i wyślij ten raport”** (jednorazowo, `consent.mode: one-time`). Podgląd to czytelna lista pól, nie surowy JSON. Użytkownik może raport usunąć.
3. **Lokalnie:** osobna baza IndexedDB `app-diagnostics-v1` (nie `offgrid-storage`), limity z 21.2 (historia 100 zdarzeń / 15 min / 64 KiB; do 3 oczekujących raportów po 128 KiB i do 7 dni; 20 potwierdzeń do 30 dni, bez treści).
4. **Polityka prywatności** (do dopisania w kroku 3 wdrożenia) mówi wprost: adres IP jest technicznie przetwarzany podczas transmisji, ale nie jest zapisywany przy raporcie; raporty wcześniej odebrane znikają z serwera po 30 dniach, bo nie mają identyfikatora użytkownika, po którym dałoby się je wskazać (21.12).
5. **Do czasu uruchomienia serwera** (krok 5 w pkt 9) przełącznik zgody i przyciski wysyłki są **ukryte** (flaga `NEXT_PUBLIC_DIAGNOSTYKA_WYSYLKA`, domyślnie wyłączona). Aplikacja nie obiecuje wysyłki, której nikt nie odbiera. Lokalna historia, raporty na urządzeniu, podgląd i usuwanie działają od razu.

## 3. Tryb offline i kolejka

- Raport jest tworzony i **utrwalany lokalnie w chwili błędu**, nie przy zamykaniu. Wysyłka to osobny krok, który może nastąpić później.
- Kolejka to `oczekujace` (21.2): maks. 3 raporty, 7 dni. Pełna kolejka: usuń przeterminowane, scal powtórzenia z tej samej sesji (`occurrences`), dopiero potem usuń najstarszy.
- Próby wysyłki: przy starcie aplikacji, przy powrocie online (`online`), przy powrocie na pierwszy plan (`visibilitychange`). Bez Background Sync jako warunku działania (nie ma go wszędzie).
- Ponowienia: ok. 1 min, 5 min, 30 min, 2 h, potem nie częściej niż co 6 h, z losowym rozproszeniem ±50%; respektujemy `Retry-After`, wiek ≤ 7 dni i ważność zgody w chwili wysyłki.
- Odpowiedź zgubiona po przyjęciu: ponawiamy z tym samym `reportId`, serwer zwraca to samo potwierdzenie (idempotencja na `app.id` + `reportId`), bez duplikatu.
- Błędy `400/413/422` nie są ponawiane (raport oznaczony lokalnie, wygasa po 7 dniach).
- Awaria diagnostyki (brak miejsca, błąd IndexedDB) jest połykana lokalnie i liczona; nie blokuje aplikacji i **nie jest raportowana tą samą diagnostyką** (21.2 pkt 7).
- Service Worker: trasa `/api/diagnostics/*` jest poza precache i nigdy nie jest serwowana z cache (do sprawdzenia w `pnpm test:e2e`).

## 4. Endpoint na serwerze

`POST /api/diagnostics/v1/reports`, pod własną domeną aplikacji (przeglądarka nigdy nie łączy się z VPS-em bezpośrednio, CSP `connect-src 'self'` bez zmian).

**[założenie, wnioskowane z repo]** Aplikacja działa na Vercel (w kodzie jest `@vercel/analytics` i `VERCEL_GIT_COMMIT_SHA`), a nie na VPS. Dlatego droga raportu to dwa przeskoki:

1. **Trasa w aplikacji (Vercel)** przyjmuje żądanie z przeglądarki, robi kontrole z listy niżej i przekazuje raport dalej.
2. **Odbiornik na VPS** (mały proces Node za HTTPS, osobna subdomena, `docs/diagnostyka-awarii-specyfikacja.md` pkt 5) przyjmuje tylko żądania od trasy aplikacji, z tajnym kluczem trzymanym wyłącznie w ustawieniach serwera Vercel (nie w kliencie, 6.3), **robi kontrole ponownie** (21.7 pkt 1) i zapisuje do bazy.

Baza na VPS nie jest widoczna z internetu (nasłuch tylko lokalny); z zewnątrz działa wyłącznie odbiornik. Gdyby jednak aplikacja stała na tym samym VPS, trasa zapisuje wprost do bazy przez ten sam interfejs `MagazynRaportow` i odbiornik nie jest potrzebny. Potwierdzenie `201` trasa zwraca przeglądarce dopiero po `201` od odbiornika (21.6 pkt 3).

Kolejność w trasie aplikacji (wszystko przed zapisem, nic z treści raportu nie trafia do logów):

1. Wyjątek w `proxy.ts` **przed** sprawdzeniem sesji (raporty muszą dojść także od niezalogowanych), z testem w `bramka-logowania.test.ts`; kontrola pochodzenia (403 dla obcej strony i braku `Origin`) zostaje.
2. Limit rozmiaru ciała 131 072 B + zapas na nagłówki, liczony z odebranych danych (`lib/adapters/cialo-zadania.ts`), inaczej `413`. `Content-Type: application/json`, inaczej `415`.
3. Cztery kontrole 21.4 tą samą logiką co klient (`sprawdz-raport.mjs` skopiowany 1:1 ze źródła standardu, z katalogiem aplikacji). Niepowodzenie: `422` z kodem kontroli, bez echa treści. Nieznana `schemaVersion` lub środowisko niezgodne z endpointem: `422`.
4. Limity nadużyć (7.9), `429` z `Retry-After`: klucz z adresu IP **tylko w pamięci procesu i tylko jako skrót**, nigdy zapisywany; osobno limit na `app.id`.
5. Przekazanie do odbiornika na VPS (HTTPS, nagłówek z tajnym kluczem, limit czasu 8 s, bez przekazywania IP ani nagłówków użytkownika). Brak odpowiedzi lub `5xx` od odbiornika: trasa odpowiada przeglądarce `503` + `Retry-After`, a klient ponawia z tym samym `reportId` (pkt 3).
6. **Odbiornik na VPS:** zapis do tabeli `raporty` (JSONB, klucz unikalny `(app_id, report_id)`) i wpis `zlecenia_analizy` (outbox) w **jednej transakcji**; `201` dopiero po zatwierdzeniu. Powtórka tego samego `reportId`: `200` z tym samym potwierdzeniem, bez nadpisania.
7. Log (trasa i odbiornik): metoda, status, czas, rozmiar, `app.id`. Bez ciała, IP, cookies, nagłówków (21.7 pkt 7, 8). **Do sprawdzenia przez właściciela w ustawieniach Vercel:** brak zewnętrznego przekazywania logów (log drains) dla tej trasy; Vercel jako sieć dostarczania technicznie widzi adres IP podczas transmisji, co mówi polityka prywatności (pkt 2.4).

## 5. Magazyn na VPS

**[założenie]** Zwykły PostgreSQL (bez pełnego Supabase: lżejszy, a pełny Supabase potrzebny dopiero przy kontach; zmiana tej propozycji: gdy na VPS Supabase już działa). Odbiornik to jeden plik Node (`node:http` + `pg`, bez frameworka), uruchamiany przez `systemd` jako zwykły użytkownik bez uprawnień administratora, za istniejącym serwerem WWW z HTTPS (reverse proxy) albo za własnym certyfikatem; **nie zatrzymuje ani nie zmienia niczego, co już działa na VPS**.

- Osobna baza i użytkownik z minimalnymi uprawnieniami (tylko tabele diagnostyki, bez prawa tworzenia obiektów), nasłuch tylko lokalny, szyfrowany dysk lub szyfrowanie na poziomie systemu gdy dostępne, TLS na każdym połączeniu spoza `localhost`.
- Środowiska rozdzielone: osobne bazy (`diag_prod`, `diag_test`). Raporty `synthetic: true` tylko w teście.
- **Retencja 30 dni**: zadanie dzienne usuwa raporty starsze niż 30 dni, razem z zleceniami, grupami bez żywych raportów i ich kopiami w eksportach. Kopie zapasowe wygasają w swoim cyklu, który zapisujemy w `docs/memory.md` (21.7 pkt 5).
- **Audyt dostępu:** kto, kiedy i który `reportId`, bez treści (wymaga 21.7 pkt 3; implementacja: tabela audytu zapisywana przez narzędzie odczytu, nie przez ręczne zapytania).

## 6. Alerty: kto i jak

**[założenie]** Odbiorcą jest właściciel, **e-mailem** (czyta z telefonu). Adres nie trafia do repo ani na czat: tylko do ustawień serwera (zmienna środowiskowa). Do ustalenia z właścicielem: adres e-mail oraz skąd wychodzi poczta (zwykła skrzynka SMTP właściciela albo usługa wysyłkowa); od tego zależy tylko jeden plik.

Skrypt `scripts/diagnostyka-alerty.mjs` uruchamiany przez timer na VPS co 5 minut (jeden krótki proces, nie stała usługa):

1. Czyta nowe zlecenia z outboxa partiami (≤ 200), grupuje wg `app.id` + `error.code` + znormalizowane ramki (wersja jest wymiarem, nie częścią klucza grupy), zapisuje/aktualizuje grupę.
2. **Alert natychmiast:** pierwszy raport nowej grupy z kategorią „utrata danych” lub „blokada pracy” oraz nagły wzrost wystąpień grupy (próg do ustalenia po pierwszych tygodniach danych: nie zgadujemy go teraz).
3. **Codzienne podsumowanie** (jeden e-mail): nowe grupy, liczby wystąpień, wersje, najwyższy priorytet pierwszy. Liczymy raporty i wystąpienia, nie „użytkowników” (kontrakt nie ma takiego identyfikatora).
4. Zlecenie, które się nie przetwarza po N próbach, trafia do kolejki błędów (dead letter) i wywołuje alert o awarii samej diagnostyki (21.7 pkt 10).
5. Alerty mają własne limity (pkt 7), żeby powódź błędów nie zrobiła powodzi poczty.

E-mail zawiera **tylko** kod grupy, liczby, wersję i `reportId`, nigdy treść raportu (raport jest niezaufanym wejściem, 21.9 pkt 2; mail trafia do osoby i do narzędzi).

**Backlog (zadania naprawcze, 21.8):** **[założenie]** grupy leżą w tabeli `grupy` i w codziennym podsumowaniu; zadanie w repo (wpis na liście lub issue) zakłada człowiek albo sesja AI, która czyta podsumowanie, bez tokena GitHub na VPS. Zautomatyzowanie założenia issue to osobna decyzja po pierwszych tygodniach danych.

## 7. Limity zasobów serwera

Parametry VPS (procesory, pamięć, dysk) nie są jeszcze znane (`docs/przekazanie-diagnostyka-awarii.md`, sekcja 2). Limity poniżej są **zachowawcze i niezależne od wielkości serwera**; po poznaniu parametrów można je podnieść, nie trzeba obniżać.

| Zasób | Limit |
|---|---|
| Ciało żądania | 131 072 B (+ zapas na nagłówki); większe: `413` bez czytania całości |
| Jednoczesne przetwarzanie raportów | maks. 4; kolejne dostają `503` + `Retry-After` |
| Połączenia z bazą | pula maks. 3, `statement_timeout` 5 s |
| Przyjmowanie | w trasie aplikacji: maks. 10 raportów/godz. na klucz klienta (pamięć jednej instancji, więc ograniczenie z natury przybliżone); w odbiorniku: maks. 600/godz. łącznie na `app.id` i 20 jednocześnie otwartych połączeń (do zmiany z danych) |
| Rozmiar tabel raportów | twardy sufit 500 MB; po przekroczeniu endpoint odpowiada `503` + `Retry-After` i wysyła alert, **nie kasuje** starszych raportów przed upływem 30 dni |
| Skrypt alertów | jeden proces co 5 min, partia ≤ 200 zleceń, maks. 60 s działania, jedna instancja naraz (blokada) |
| Poczta | maks. 1 alert na grupę na dobę, maks. 10 alertów na dobę + 1 podsumowanie |
| Logi endpointu | tylko metadane (pkt 4.6), rotacja 14 dni |

Wymóg „nie zatrzymać niczego, co już działa na VPS”: wszystko powyżej to dodatkowe, lekkie procesy; **przed uruchomieniem na VPS właściciel dostaje skrypt do przeczytania i uruchomienia samodzielnie**, AI nie ma dostępu do serwera.

## 8. Testy i odbiór

- Kontrakt: `sprawdz-raport.test.mjs` ze źródła w CI od pierwszego etapu (11.9), plus testy własnego kodu klienta i endpointu pod każdą z 14 kontroli 21.10.
- Strażnik katalogu (pkt 1) w `pnpm check:*` i w CI.
- E2E na buildzie produkcyjnym (D59): „zamknij kartę w trakcie czynności → po otwarciu brak raportu”, „błąd → raport lokalny → bez zgody brak wysyłki”, „offline → restart → ponowienie bez duplikatu”.
- Próba całości raportem syntetycznym (`synthetic: true`, środowisko testowe): urządzenie → endpoint → baza → grupa → alert (21.9 pkt 6).
- Status `wdrożone i sprawdzone` (21.11) dopiero z dowodem wszystkich 14 kontroli oraz zapisem w `docs/memory.md`: adres endpointu (bez haseł i IP), miejsce magazynu, właściciel procesu, odbiorca alertów.

## 9. Kolejność prac (każdy punkt to osobny PR; numery jak w `przekazanie-diagnostyka-awarii.md`)

| Krok | Zakres | Czeka na właściciela |
|---|---|---|
| 0 | Ta specyfikacja | nie |
| 1 | Kopia pakietu `docs/przyklady/diagnostyka/` ze źródła (1:1), katalog identyfikatorów, test kontraktu i strażnik w CI | nie |
| 2 | Klient: magazyn lokalny z limitami, rejestrator zdarzeń, przechwytywanie błędów, budowa raportu z kontrolami | nie |
| 3 | Klient: ustawienia (zgoda, tekst PL/EN/RU), podgląd i usuwanie raportów, ręczna wysyłka, ekran odzyskania pracy; wysyłka ukryta flagą | nie |
| 4 | Trasa w aplikacji z ponowną walidacją, wyjątek w `proxy.ts`, klient kolejki ponowień i idempotencji; interfejs `MagazynRaportow`, odbiornik jako kod z testami na lokalnym PostgreSQL | nie |
| 5 | VPS: baza, użytkownik, retencja, kopie, audyt, odbiornik jako usługa, skrypt alertów; instrukcja do uruchomienia przez właściciela; ustawienie tajnego klucza w Vercel; włączenie flagi wysyłki | **tak** (pkt 6, 7: e-mail, parametry serwera, adres odbiornika, kopie zapasowe, właściciel procesu) |
| 6 | Grupowanie, podsumowanie, próba syntetyczna, dowody 14 kontroli | **tak** |

## 10. Czego ta specyfikacja nie rozstrzyga

- Konta i logowanie na własnym serwerze (D114 dotyczy tylko raportów błędów).
- Progów alertu „nagły wzrost” (brak danych, nie zgadujemy).
- Potwierdzenia, że aplikacja stoi na Vercel (pkt 4 wnioskuje to z kodu repo, bez dostępu do konta); wariant „aplikacja na tym samym VPS” jest opisany, ale niebudowany.
