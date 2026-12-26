# docs/przyklady/diagnostyka/ — pakiet referencyjny diagnostyki awarii (standard 21)

> **Status: dotyczy każdego projektu rodziny (standard 21.0), nie moduł opcjonalny.**
> Założony 10.12.2026 na polecenie właściciela repo. 🔎 Niewdrożony w żadnym projekcie:
> kod klienta i serwera powstaje w projektach. Ten katalog daje wiążący kontrakt, materiał
> do adaptacji i wykonywalne kontrole.

Reguły są w [`docs/standards/21-diagnostyka-awarii.md`](../../standards/21-diagnostyka-awarii.md). Ten katalog ich nie powtarza.

## Zawartość

| Plik | Co to jest | Wiążące czy do adaptacji |
|---|---|---|
| [`raport-bledu.v1.schema.json`](raport-bledu.v1.schema.json) | JSON Schema 2020-12 raportu błędu, wersja 1 (21.4) | **Wiążący.** Projekt może tylko zawężać (np. `enum` z katalogu), nigdy rozszerzać |
| [`rejestr-zdarzen.v1.json`](rejestr-zdarzen.v1.json) | Rejestr dozwolonych zdarzeń i ich pól, lista danych nigdy nierejestrowanych (21.3) | **Wiążący**, zgodność ze schematem pilnuje test |
| [`przyklady/raport-bledu.v1.przyklad.json`](przyklady/raport-bledu.v1.przyklad.json) | Poprawny raport, dane syntetyczne (`synthetic: true`, środowisko `test`) | Wzór |
| [`przyklady/katalog-identyfikatorow.przyklad.json`](przyklady/katalog-identyfikatorow.przyklad.json) | Zamknięty katalog identyfikatorów aplikacji przykładowej | Do zastąpienia katalogiem projektu |
| [`sprawdz-raport.mjs`](sprawdz-raport.mjs) | Cztery kontrole: struktura, katalog, prywatność, rozmiar, plus spójność. Bez zależności | Do skopiowania; po stronie klienta i serwera ta sama logika |
| [`sprawdz-raport.test.mjs`](sprawdz-raport.test.mjs) | Testy: poprawny przykład przechodzi; dodatkowe pola, złe wartości, dane osobowe, sekrety, URL i ścieżki są odrzucane | Do skopiowania i uzupełnienia o przypadki projektu |
| [`implementacja.md`](implementacja.md) | Instrukcja implementacji po stronie aplikacji i serwera | Do adaptacji per stos |
| [`checklista-wdrozenia.md`](checklista-wdrozenia.md) | Checklista wdrożenia i odbioru (21.10, 21.11) | Do skopiowania do projektu i wypełnienia dowodami |

## Uruchomienie kontroli

```bash
# testy pakietu (Node >= 20, bez instalacji zależności)
node --test docs/przyklady/diagnostyka/*.test.mjs

# sprawdzenie pojedynczego raportu
node docs/przyklady/diagnostyka/sprawdz-raport.mjs \
  docs/przyklady/diagnostyka/przyklady/raport-bledu.v1.przyklad.json \
  --katalog docs/przyklady/diagnostyka/przyklady/katalog-identyfikatorow.przyklad.json
```

Kod wyjścia `0` oznacza raport przyjęty, `1` odrzucony. Bez `--katalog` raport nigdy nie jest przyjęty, bo wartości identyfikatorów nie zostały sprawdzone.

## Cztery kontrole, nie jedna

Schemat sprawdza **strukturę**. Nie wie, czy `ekran.jan-kowalski` to prawdziwy ekran, ani czy `klient.90010112345` nie zawiera numeru PESEL. Dlatego:

1. **struktura**: schemat z zamkniętymi obiektami;
2. **katalog**: wartość z zamkniętej listy projektu;
3. **prywatność**: wzorce zakazanych danych jako siatka bezpieczeństwa;
4. **rozmiar**: bajty UTF-8 `JSON.stringify` bez wcięć, raport ≤ 131 072 B, historia ≤ 65 536 B.

Testy zawierają przypadki, które przechodzą schemat, a odrzuca je dopiero kontrola 2 albo 3. Usunięcie którejkolwiek kontroli czyni te testy czerwonymi.

## Sprawdzenie zgodności walidatora

Wbudowany walidator obsługuje tylko słowa kluczowe użyte w schemacie i zgłasza błąd przy każdym innym, żeby nic nie było cicho pomijane. 10.12.2026 schemat skompilowano też w Ajv 8 (draft 2020-12, `strict: true`) i porównano wynik obu walidatorów na poprawnym przykładzie i 14 odmianach. Rozbieżności: 0. Ajv nie jest zależnością tego repo.

## Jak przenieść do projektu

1. Skopiuj katalog do projektu (np. `docs/diagnostyka/` na dokumentację i `src/lib/diagnostyka/` na kod) i zapisz miejsce w `docs/memory.md`.
2. Zastąp katalog przykładowy własnym katalogiem identyfikatorów. Najlepiej generuj go z kodu (stałe ekranów, czynności i endpointów), żeby nie rozjechał się z aplikacją.
3. Opcjonalnie zawęź schemat: `enum` z katalogu zamiast samego wzorca `stableId`.
4. Podłącz testy do CI (11.9) i dołóż testy własnego kodu wg `checklista-wdrozenia.md`.
5. Ustaw status wdrożenia w `docs/memory.md` (21.11).
