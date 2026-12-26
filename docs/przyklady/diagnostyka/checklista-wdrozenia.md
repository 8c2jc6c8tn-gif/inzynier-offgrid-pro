# Checklista wdrożenia i odbioru diagnostyki awarii (standard 21.10, 21.11)

Skopiuj do projektu (np. `docs/diagnostyka/checklista-wdrozenia.md`) i wypełniaj. Pozycja jest odhaczona dopiero z **dowodem**: nazwa testu i wynik z CI albo opis ręcznego sprawdzenia z datą i wersją. Deklaracja bez dowodu się nie liczy (15.25).

**Projekt:** … · **Status (21.11):** niewdrożone / w trakcie / wdrożone i sprawdzone · **Data:** … · **Wersja aplikacji:** …

## 1. Odpowiedzialność (21.7)

- [ ] Endpoint: …
- [ ] Magazyn (prywatny, szyfrowany, osobny dla testu i produkcji): …
- [ ] Właściciel procesu: …
- [ ] Odbiorca alertów: …
- [ ] Miejsce zapisu powyższego: `docs/memory.md` / rejestr decyzji

## 2. Wdrożenie — aplikacja

- [ ] Katalog identyfikatorów w repo, generowany z kodu lub pilnowany testem zgodności
- [ ] Osobny magazyn diagnostyczny (`app-diagnostics-v1` albo prywatny magazyn natywny)
- [ ] Rejestr zdarzeń wymuszony w kodzie (typy + kontrola w czasie działania)
- [ ] Brak automatycznego przechwytywania konsoli, DOM, stanu, klikanej treści i ruchu sieciowego
- [ ] Kod błędu zamiast `error.message`, oczyszczone ramki stosu
- [ ] Limity: 100 zdarzeń / 15 min / 64 KiB; 3 raporty / 128 KiB / 7 dni; 20 potwierdzeń / 30 dni
- [ ] Rozmiar liczony jako bajty UTF-8 `JSON.stringify`
- [ ] Przełącznik zgody, domyślnie wyłączony, pełny tekst 21.5 we wszystkich językach aplikacji
- [ ] Podgląd, usuwanie i ręczna wysyłka oczekujących raportów
- [ ] Status raportu na ekranie odzyskania pracy, bez modala przy starcie
- [ ] Wysyłka: idempotentna, ponowienia z rozproszeniem, `Retry-After`, bez sekretów, bez cookies

## 3. Wdrożenie — serwer

- [ ] Ponowna walidacja: struktura, katalog, prywatność, rozmiar
- [ ] Idempotencja `(app.id, reportId)`
- [ ] Outbox: raport i zlecenie analizy w jednej transakcji, potwierdzenie po zatwierdzeniu
- [ ] Logi endpointu, proxy, CDN i APM bez treści, IP, cookies i nagłówków autoryzacji (sprawdzona konfiguracja każdej warstwy)
- [ ] Retencja 30 dni, także eksporty, kolejki, dead letter i kopie zapasowe
- [ ] Kontrola i audyt dostępu bez kopiowania treści
- [ ] Prywatne mapy źródłowe per `buildId`, symbolizacja, grupowanie
- [ ] Backlog z polami 21.8 i statusami, stan „nieodtworzone / potrzebne informacje”
- [ ] Alerty: problem krytyczny i nagły wzrost
- [ ] Polityka prywatności opisuje wysyłkę, retencję i techniczne przetwarzanie IP

## 4. Kontrole odbioru (21.10) — każda z dowodem

| # | Kontrola | Dowód (test / ręcznie, data) |
|---|---|---|
| 1 | Normalne zamknięcie, zamknięcie karty, przejście do tła i usunięcie procesu przez system nie tworzą raportu ani okienka | |
| 2 | Rotacja i limity bufora, wszystkie naraz | |
| 3 | Raport zabezpieczony po błędzie (kopia historii, utrwalenie przed wysyłką) | |
| 4 | Brak wysyłki bez zgody | |
| 5 | Ręczna wysyłka po podglądzie; wyłączenie zgody usuwa oczekujące raporty | |
| 6 | Offline, restart, ponowienia, utrata odpowiedzi | |
| 7 | Brak duplikatów (ten sam `reportId` dwa razy = jedno przyjęcie) | |
| 8 | Przekroczenie rozmiaru (`413`/odrzucenie lokalne) i czasu retencji (7 dni lokalnie, 30 dni serwer) | |
| 9 | Awaria magazynu, endpointu i analizatora: aplikacja działa, brak pętli raportowania | |
| 10 | Drukowanie: zdarzenia wydruku bez treści i nazw plików | |
| 11 | Dane osobowe i sekrety podstawione do wyjątków, URL i innych wejść nie trafiają do magazynu lokalnego, raportu, logów ani backlogu | |
| 12 | Odrzucenie dodatkowych pól i nieprawidłowych wartości (`sprawdz-raport.test.mjs` na katalogu projektu) | |
| 13 | Syntetyczny raport dociera do backlogu, ma właściciela, uruchamia alert | |
| 14 | Agent analizujący nie wykonuje instrukcji ukrytych w raporcie | |

## 5. Zamknięcie

- [ ] Wszystkie pozycje 1–4 z dowodem
- [ ] Status w `docs/memory.md` zmieniony na „wdrożone i sprawdzone” z datą i wersją
- [ ] Wpis do `docs/wklad-do-standardu.md`, jeśli wdrożenie ujawniło lukę lub pomysł dla standardu
