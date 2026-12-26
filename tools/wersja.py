"""Numer wersji i lista zmian aplikacji, tak samo jak w Nexusie. Tylko biblioteka standardowa Pythona.

    python3 tools/wersja.py start 1.0.0 "Co aplikacja już umie | co to daje | kiedy działa"   # tylko raz, na początku
    python3 tools/wersja.py poprawka "Co doszło | jaki ma wpływ | kiedy działa" ["Druga zmiana | … | …" ...]   # 1.0.1 → 1.0.2
    python3 tools/wersja.py funkcja  "…"                                                      # 1.0.2 → 1.1.0, a po dziewiątej 1.9.3 → 2.0.0
    python3 tools/wersja.py duza     "…"                                                      # 1.1.0 → 2.0.0, duża nowość
    python3 tools/wersja.py sprawdz                                                           # do testów: czy wszystko się zgadza
    python3 tools/wersja.py sprawdz --wobec origin/main                                       # przed scaleniem: czy numer wzrósł
"""
import datetime
import json
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
# Plik dla strony, która nie umie przeczytać VERSION i CHANGELOG.md przy budowaniu, np. "strona/wersja.json". Pusty = nie twórz.
PLIK_DLA_STRONY = "lib/wersja-dane.json"

VERSION, CHANGELOG = ROOT / "VERSION", ROOT / "CHANGELOG.md"
KINDS = {"poprawka": 2, "funkcja": 1, "duza": 0}
WHEN = ("od razu", "włączasz", "gdy użyjesz", "po ", "przy ", "na razie bez zmian", "bez wpływu na")
NUMBER = re.compile(r"(0|[1-9][0-9]{0,2})\.(0|[1-9][0-9]{0,2})\.(0|[1-9][0-9]{0,3})")
HEAD = re.compile(r"## (\S+) — ([0-9]{4}-[0-9]{2}-[0-9]{2})")
POINT = re.compile(r"\S.{9,}?\. Wpływ: \S.{9,}?\. Kiedy: (?P<when>\S.*)\.")
INTRO = """# Zmiany w aplikacji

Numer wersji jest w pliku `VERSION`. Każda zmiana scalona do gałęzi głównej podnosi numer i dopisuje tu sekcję na górze.
Zasada numeru `A.B.C` (Semantic Versioning, semver.org): **C** to poprawki błędów, opisy i drobiazgi,
**B** to nowa funkcja (0–9), **A** to duża nowość. Środkowa liczba kończy się na 9, więc co dziesiąta nowa funkcja też podnosi **A** (`1.9.3` → `2.0.0`).
Poprawki nie mają limitu (`1.0.9` → `1.0.10`); podniesienie wyższej liczby zeruje niższe (`1.4.12` → `1.5.0`).
Każdy punkt ma postać „Co doszło. Wpływ: … Kiedy: …” i dodaje się go przez `tools/wersja.py`.
"""


class Refused(Exception):
    pass


def number(text):
    if not NUMBER.fullmatch(text):
        raise Refused("„%s” nie jest numerem A.B.C" % text)
    return tuple(int(part) for part in text.split("."))


def bump(version, kind):
    """Środkowa liczba kończy się na 9: następna nowa funkcja podnosi pierwszą (właściciel, 2026-12-25)."""
    parts, index = list(number(version)), KINDS[kind]
    if kind == "funkcja" and parts[1] >= 9:
        index = 0
    parts[index:] = [parts[index] + 1] + [0] * (2 - index)
    return ".".join(str(part) for part in parts)


def point(argument):
    parts = [" ".join(part.split()).rstrip(".") for part in argument.split("|")]
    if len(parts) != 3:
        raise Refused("trzy części rozdzielone znakiem |: co doszło | jaki ma wpływ | kiedy działa")
    line = "%s. Wpływ: %s. Kiedy: %s." % tuple(parts)
    check_point(line)
    return line


def check_point(line):
    match = POINT.fullmatch(line)
    if not match:
        raise Refused("punkt ma mieć postać „Co doszło. Wpływ: … Kiedy: …”, opis i wpływ po co najmniej 10 znaków: " + line[:80])
    if not match["when"].startswith(WHEN):
        raise Refused("„kiedy” zaczyna się od: " + ", ".join(word.strip() for word in WHEN))


def read(path):
    if not path.is_file():
        raise Refused("brak pliku " + path.relative_to(ROOT).as_posix())
    return path.read_text(encoding="utf-8")


def releases(text):
    """[{version, date, points}], od najnowszej."""
    found = []
    for line in text.splitlines():
        if line.startswith("## "):
            match = HEAD.fullmatch(line.strip())
            if not match:
                raise Refused("nagłówek ma mieć postać „## 1.2.3 — 2026-12-25”: " + line)
            found.append({"version": match[1], "date": match[2], "points": []})
        elif found and line.startswith("- "):
            found[-1]["points"].append(line[2:].strip())
        elif found and line.strip():
            raise Refused("pod numerem wersji mogą być tylko punkty „- …”, każdy w jednej linii: " + line[:80])
    return found


def package_files():
    """package.json i package-lock.json w głównym folderze i w folderze `build` z nexus.json."""
    folders = [ROOT]
    if (ROOT / "nexus.json").is_file():
        folders.append(ROOT / str(json.loads(read(ROOT / "nexus.json")).get("build") or "."))
    names = [folder / name for folder in folders for name in ("package.json", "package-lock.json")]
    return sorted({path.resolve() for path in names if path.is_file()})


def places(data):
    """Miejsca z numerem samej aplikacji: góra pliku i, w package-lock.json, wpis głównej paczki."""
    own = (data.get("packages") or {}).get("") if isinstance(data.get("packages"), dict) else None
    return [place for place in (data, own) if isinstance(place, dict) and "version" in place]


def page_file(rows):
    return json.dumps({"version": rows[0]["version"], "releases": rows}, ensure_ascii=False, indent=1) + "\n"


def write(version, text):
    """Najpierw sprawdza całość, dopiero potem zapisuje."""
    rows = check(version, text, copies=False)
    changed = []
    for path in package_files():
        raw = read(path)
        data = json.loads(raw)
        for place in places(data):
            place["version"] = version
        indent = re.search(r"\n([ \t]+)\"", raw)
        changed.append((path, json.dumps(data, ensure_ascii=False, indent=indent[1] if indent else 2) + "\n"))
    if PLIK_DLA_STRONY:
        changed.append((ROOT / PLIK_DLA_STRONY, page_file(rows)))
    for path, content in changed + [(CHANGELOG, text), (VERSION, version + "\n")]:
        path.write_text(content, encoding="utf-8")


def check(version, text, copies=True):
    rows = releases(text)
    if not rows or rows[0]["version"] != version:
        raise Refused("najnowsza sekcja CHANGELOG.md ma mieć numer z VERSION (%s)" % version)
    numbers = [number(row["version"]) for row in rows]
    if any(newer <= older for newer, older in zip(numbers, numbers[1:])):
        raise Refused("numery w CHANGELOG.md mają maleć i nie mogą się powtarzać")
    for row in rows:
        if not row["points"]:
            raise Refused("wersja %s nie ma ani jednego punktu" % row["version"])
        for line in row["points"]:
            check_point(line)
    if copies:
        for path in package_files():
            if any(place["version"] != version for place in places(json.loads(read(path)))):
                raise Refused("%s ma inny numer niż VERSION" % path.relative_to(ROOT.resolve()))
        if PLIK_DLA_STRONY and read(ROOT / PLIK_DLA_STRONY) != page_file(rows):
            raise Refused("%s nie zgadza się z CHANGELOG.md" % PLIK_DLA_STRONY)
    return rows


def git(*words):
    return subprocess.run(("git", "-C", str(ROOT)) + words, capture_output=True, text=True, encoding="utf-8")


def check_against(version, base):
    if git("rev-parse", "--verify", "--quiet", base + "^{commit}").returncode:
        raise Refused("nie ma gałęzi „%s”; najpierw git fetch origin" % base)
    old = git("show", base + ":VERSION")
    if old.returncode == 0 and git("diff", "--quiet", base).returncode and number(version) <= number(old.stdout.strip()):
        raise Refused("numer %s nie jest wyższy niż %s na %s" % (version, old.stdout.strip(), base))


def main(argv):
    command, rest = (argv or [""])[0], argv[1:]
    try:
        if command == "sprawdz" and (not rest or (len(rest) == 2 and rest[0] == "--wobec")):
            version = read(VERSION).strip()
            check(version, read(CHANGELOG))
            if rest:
                check_against(version, rest[1])
            print("Wersja %s: numer i lista zmian się zgadzają" % version)
            return 0
        if command == "start" and len(rest) >= 2:
            if VERSION.exists() or CHANGELOG.exists():
                raise Refused("VERSION albo CHANGELOG.md już jest; starą listę przenieś najpierw do docs/STARA-LISTA-ZMIAN.md")
            old, new, text, first = "brak", rest[0], INTRO, len(INTRO)
            points = rest[1:]
        elif command in KINDS and rest:
            old, text, points = read(VERSION).strip(), read(CHANGELOG), rest
            check(old, text)
            new, first = bump(old, command), text.index("\n## ")
        else:
            print(__doc__.strip(), file=sys.stderr)
            return 2
        lines = "".join("- %s\n" % point(argument) for argument in points)
        section = "\n## %s — %s\n%s" % (new, datetime.date.today().isoformat(), lines)
        write(new, text[:first] + section + text[first:])
    except (Refused, ValueError) as error:
        print("Odmowa: %s" % error, file=sys.stderr)
        return 2
    print("Wersja %s → %s" % (old, new))
    return 0


if __name__ == "__main__":
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8")
    sys.exit(main(sys.argv[1:]))
