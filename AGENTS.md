<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Numer wersji (zasada właściciela)
Każda zmiana scalana do gałęzi głównej podnosi numer i dopisuje „Co nowego”, jednym poleceniem przed testami i pull requestem:
`python3 tools/wersja.py poprawka|funkcja|duza "Co doszło | jaki ma wpływ | kiedy działa"`
Poprawki błędów, opisy i drobiazgi: `poprawka`. Nowa funkcja: `funkcja` (4.0.0 → 4.1.0 → … → 4.9.x; pierwsza liczba rośnie dopiero po 4.9.x, np. 5.0.0). Cały nowy moduł, nowy wygląd
albo przeniesienie danych: `duza` (od razu podnosi pierwszą liczbę). Pisz dla osoby nietechnicznej.
**Każda zmiana ma trzy opisy: polski, potem `--en` i `--ru`, tyle samo punktów w każdym** (D116), np.
`python3 tools/wersja.py funkcja "Co doszło | wpływ | od razu po …" --en "What changed | impact | right after …" --ru "Что изменилось | влияние | сразу после …"`.
Nie zmieniaj VERSION, CHANGELOG.md, CHANGELOG.en.md ani CHANGELOG.ru.md ręcznie. Przed scaleniem: `git fetch origin`, potem `python3 tools/wersja.py sprawdz --wobec origin/main`.
