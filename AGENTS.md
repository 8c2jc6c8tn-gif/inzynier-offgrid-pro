<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Numer wersji (zasada właściciela)
Każda zmiana scalana do gałęzi głównej podnosi numer i dopisuje „Co nowego”, jednym poleceniem przed testami i pull requestem:
`python3 tools/wersja.py poprawka|funkcja|duza "Co doszło | jaki ma wpływ | kiedy działa"`
Poprawki błędów, opisy i drobiazgi: `poprawka`. Nowa funkcja: `funkcja` (co dziesiąta sama podnosi pierwszą liczbę). Cały nowy moduł, nowy wygląd
albo przeniesienie danych: `duza`. Pisz dla osoby nietechnicznej.
Nie zmieniaj VERSION ani CHANGELOG.md ręcznie. Przed scaleniem: `git fetch origin`, potem `python3 tools/wersja.py sprawdz --wobec origin/main`.
