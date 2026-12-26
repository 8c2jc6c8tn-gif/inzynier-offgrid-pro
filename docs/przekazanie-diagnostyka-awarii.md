# Przekazanie: diagnostyka awarii i raporty błędów (standard 21)

**Utworzono:** 24.12.2026 | **Status wdrożenia (21.11):** `w trakcie` (od 26.12.2026) | **Decyzja:** D114 | **Kod:** etapy 1–2 w PR #395 (4.2.0): kopia pakietu w `docs/przyklady/diagnostyka/`, `lib/diagnostyka/` (katalog, bufor, magazyn, rejestrator, stos, raport, przechwytywanie, kolejka, port kontroli), `components/diagnostyka/diagnostyka-start.tsx`, strażnik `pnpm check:diagnostyka-guard`. **Jeszcze nie ma:** wysyłki, ustawień zgody, `error.tsx`/ekranu odzyskania pracy (etap 3), endpointu (4), serwera (5); w etapie 2 nie podpięto jeszcze zdarzeń czynności, wydruków i żądań (`CZYNNOSCI`/`WYDRUKI` w `katalog.ts` są puste, bo martwy wpis nie przechodzi przeglądu; 4 miejsca `window.print()` i 3 wywołania `/api/*` do podpięcia osobno)

**26.12.2026:** powstała specyfikacja wdrożenia `docs/diagnostyka-awarii-specyfikacja.md` (co klient wysyła, endpoint, alerty, zgoda, offline, limity). Czytaj ją razem z tym plikiem; kolejność etapów poniżej zostaje, tam jest też tabela kroków 0–6.

Ten plik wystarcza, żeby zacząć bez czytania wcześniejszej rozmowy. Nie zastępuje reguł: te są w `docs/standards/21-diagnostyka-awarii.md`.

## 1. Co zdecydował właściciel (24.12.2026)

- **Zakres: wariant B**, czyli od razu całość: zapis błędów na urządzeniu, zgoda, automatyczna wysyłka, serwer, alerty. (Wariant A, najpierw sama część w aplikacji, odrzucony.)
- **Baza na własnym serwerze.** Właściciel potwierdził: „Mamy już działający serwer vps”.
- **Dokończenie należy do kolejnej sesji** („zapisz w repo, inna sesja to dokończy”).

Pozostałe punkty tego pliku to propozycje AI albo fakty z kodu, nie decyzje właściciela.

## 2. Czego brakuje od właściciela

Nie blokuje etapów 1–4 (sekcja 4). Potrzebne przed etapem 5.

**(a) Wynik polecenia uruchomionego na VPS** (tylko odczyt, nie pokazuje haseł, kluczy ani adresu IP). AI nie ma dostępu do serwera:

```bash
. /etc/os-release; echo "System: $PRETTY_NAME"; echo "Procesory: $(nproc)"; free -h | head -2; df -h / | tail -1; for p in docker psql nginx caddy apache2 node; do command -v $p >/dev/null && echo "jest: $p" || echo "brak: $p"; done; docker ps --format '{{.Image}}  {{.Status}}' 2>/dev/null
```

**(b) Odpowiedzi na pytania:**

1. Co już działa na tym serwerze i czego nie wolno zatrzymać?
2. Gdzie ma działać sama aplikacja? Na tym samym VPS baza nie musi być widoczna z internetu (prościej i bezpieczniej). Na zewnętrznym hostingu potrzebna jest subdomena z szyfrowanym połączeniem do serwera.
3. Czy robią się kopie zapasowe i czy trafiają poza ten serwer?
4. Kto odbiera alerty i jak? Propozycja: e-mail do właściciela.
5. Kto jest właścicielem procesu i pilnuje serwera (aktualizacje, kopie)? Wymaga tego 21.7.

**Repozytorium jest publiczne.** Adres IP, nazwy hostów, adres e-mail do alertów, hasła i klucze nigdy nie trafiają do repo ani na czat, tylko do ustawień serwera. W `.env.example` wyłącznie nazwy zmiennych.

## 3. Fakty z kodu (sprawdzone na `main` 059d1fd4)

- **Brak obsługi awarii:** w `app/` nie ma `error.tsx` ani `global-error.tsx`, nikt nie nasłuchuje `error`/`unhandledrejection`. Ekran odzyskania pracy (21.5 pkt 6) trzeba zbudować od zera.
- **Punkt wpięcia:** `lib/core/reporter.ts` (`Reporter`, `consoleReporter`; komentarz przewiduje podmianę w `lib/adapters`). `lib/core` nie może importować magazynu ani sieci. **Uwaga:** `technicalDetails` i `cause` to dowolny tekst, którego nie wolno zapisać ani wysłać (21.3). Do raportu idą tylko kod z katalogu i oczyszczone ramki stosu.
- **Bramka logowania:** `proxy.ts` zwraca 401 dla każdego `/api/*` bez sesji, gdy Supabase jest skonfigurowany. Raporty muszą dojść także od niezalogowanych, więc `POST /api/diagnostics/v1/reports` wymaga jawnego wyjątku **przed** sprawdzaniem sesji, z testem w `bramka-logowania.test.ts`. Kontrola pochodzenia (403 dla obcej strony i braku `Origin`) ma zostać.
- **Gotowe do użycia:** `lib/adapters/cialo-zadania.ts` (limit rozmiaru liczony z odebranych danych), `lib/adapters/pochodzenie-zadania.ts`, `kluczKlienta` i `utworzLimiterPodwojny` w `lib/ai/odczyt-karty/limit.ts` (limity w pamięci procesu: zerują się po restarcie). Klucz limitera powstaje z adresu IP: nie zapisywać go przy raporcie ani w logach (21.7 pkt 8).
- **Wersja i build:** `NEXT_PUBLIC_APP_VERSION` i `NEXT_PUBLIC_BUILD_ID` z `next.config.mjs`.
- **Osobna baza IndexedDB** (`app-diagnostics-v1`), nigdy `offgrid-storage`. Obsługa kolizji wersji między kartami: wzorzec w `lib/adapters/indexeddb-storage-adapter.ts` (21.2 pkt 8).
- **CSP** dopuszcza `connect-src 'self'`, więc endpoint pod własną domeną nie wymaga zmian. Przeglądarka nigdy nie łączy się z VPS bezpośrednio.
- **Migracje** Supabase (`supabase/migrations/`) dotyczą kont i kursów. Schemat raportów trzymać osobno.

**Do skopiowania ze źródła przed startem:** `docs/przyklady/diagnostyka/` z prywatnego repo `8c2jc6c8tn-gif/new-app-standards` (schemat raportu, rejestr zdarzeń, `sprawdz-raport.mjs` z testami, `implementacja.md`, `checklista-wdrozenia.md`). W tym repo tego folderu nie ma. Kopiować 1:1, nie zmieniać kontraktu.

## 4. Proponowana kolejność

| Etap | Zakres | Zależy od właściciela |
|---|---|---|
| 1 | Kopia pakietu ze źródła, katalog identyfikatorów (ekrany, czynności, endpointy, wydruki, kody błędów), test kontraktu w CI | nie |
| 2 | Magazyn na urządzeniu z limitami (21.2), zbieranie dozwolonych zdarzeń, przechwycenie rzeczywistych błędów | nie |
| 3 | Zgoda w Ustawieniach (tekst z 21.5 w PL/EN/RU), podgląd i usuwanie raportów, ręczna wysyłka, ekran odzyskania pracy | nie |
| 4 | Endpoint z ponowną walidacją, idempotencja, kolejka z ponawianiem (21.6), wyjątek w `proxy.ts`; magazyn za interfejsem, testy na lokalnym PostgreSQL | nie |
| 5 | Baza na VPS: osobna baza i użytkownik z minimalnymi uprawnieniami, retencja 30 dni, kopie, audyt dostępu, alerty; skrypt i instrukcja, które uruchamia właściciel | **tak**, sekcja 2 |
| 6 | Grupowanie zgłoszeń, backlog, próba całości raportem syntetycznym, 14 kontroli z 21.10 z dowodami | **tak** |

Każdy etap to osobny PR. Do końca etapu 5 automatyczna wysyłka zostaje wyłączona: aplikacja nie może obiecywać wysyłki, której nikt nie odbiera. Status `wdrożone i sprawdzone` dopiero po komplecie kontroli 21.10.

**Propozycja dla bazy (do potwierdzenia po wyniku z sekcji 2):** zwykły PostgreSQL, bez pełnego Supabase, bo ten zajmuje więcej pamięci, a jest potrzebny dopiero przy kontach. Zmiana tej propozycji: gdy na VPS Supabase już działa.

## 5. Konta na własnym serwerze: osobna, nierozstrzygnięta sprawa

D114 dotyczy raportów błędów. Standard 18.4 wymaga Supabase Auth; Supabase można postawić na własnym serwerze, ale przed taką decyzją trzeba sprawdzić, czy klucze dostępu (D89) działają w tej wersji (**niesprawdzone**), i mieć działające kopie zapasowe, bo awaria logowania odcina użytkowników. Bez decyzji właściciela nie zaczynać. Token CSRF (18.5) ma osobny wpis na liście zadań.
