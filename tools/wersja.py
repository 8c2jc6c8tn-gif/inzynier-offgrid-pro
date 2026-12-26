"""Numer wersji i lista zmian aplikacji, tak samo jak w Nexusie. Tylko biblioteka standardowa Pythona.

    python3 tools/wersja.py start 1.0.0 "Co aplikacja już umie | co to daje | kiedy działa" --en "What it does | what it gives you | when" --ru "Что умеет | что это даёт | когда"   # tylko raz
    python3 tools/wersja.py poprawka "Co doszło | jaki ma wpływ | kiedy działa" --en "What changed | impact | when" --ru "Что изменилось | влияние | когда"   # 1.0.1 → 1.0.2
    python3 tools/wersja.py funkcja  …                                                        # 1.0.2 → 1.1.0, po 1.9.x → 2.0.0
    python3 tools/wersja.py duza     …                                                        # 1.1.0 → 2.0.0, duża nowość
    Każda zmiana ma trzy opisy: polski (pierwszy), potem --en i --ru, tyle samo punktów w każdym (kolejne punkty: kolejne teksty po tej samej fladze).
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

# Języki listy zmian: polski jest wzorcem, angielski i rosyjski muszą mieć te same wersje, daty i liczbę punktów (właściciel, 2026-12-26).
LANGS = ("pl", "en", "ru")
VERSION = ROOT / "VERSION"
CHANGELOGS = {"pl": ROOT / "CHANGELOG.md", "en": ROOT / "CHANGELOG.en.md", "ru": ROOT / "CHANGELOG.ru.md"}
CHANGELOG = CHANGELOGS["pl"]
LABELS = {"pl": ("Wpływ", "Kiedy"), "en": ("Impact", "When"), "ru": ("Влияние", "Когда")}
KINDS = {"poprawka": 2, "funkcja": 1, "duza": 0}
WHEN = ("od razu", "włączasz", "gdy użyjesz", "po ", "przy ", "na razie bez zmian", "bez wpływu na")
NUMBER = re.compile(r"(0|[1-9][0-9]{0,2})\.(0|[1-9][0-9]{0,2})\.(0|[1-9][0-9]{0,3})")
HEAD = re.compile(r"## (\S+) — ([0-9]{4}-[0-9]{2}-[0-9]{2})")
POINTS = {
    lang: re.compile(r"(?P<what>\S.{9,}?)\. %s: (?P<impact>\S.{9,}?)\. %s: (?P<when>\S.*)\." % labels)
    for lang, labels in LABELS.items()
}
INTROS = {
    "pl": """# Zmiany w aplikacji

Numer wersji jest w pliku `VERSION`. Każda zmiana scalona do gałęzi głównej podnosi numer i dopisuje tu sekcję na górze.
Zasada numeru `A.B.C` (Semantic Versioning, semver.org): **C** to poprawki błędów, opisy i drobiazgi,
**B** to nowa funkcja (0–9), **A** to duża nowość. Środkowa liczba kończy się na 9, więc po `4.9.x` następna nowa funkcja podnosi **A** (`1.9.3` → `2.0.0`).
Poprawki nie mają limitu (`1.0.9` → `1.0.10`); podniesienie wyższej liczby zeruje niższe (`1.4.12` → `1.5.0`). Po `4.0.0` kolejne nowe funkcje dają `4.1.0`, `4.2.0` …
Każdy punkt ma postać „Co doszło. Wpływ: … Kiedy: …” i dodaje się go przez `tools/wersja.py`.
Każda zmiana ma trzy opisy: polski (ten plik), angielski (`CHANGELOG.en.md`) i rosyjski (`CHANGELOG.ru.md`), z tymi samymi numerami i taką samą liczbą punktów.
""",
    "en": """# Changes in the app

The version number is in the `VERSION` file. Every change merged into the main branch raises the number and adds a section at the top of this list.
The number `A.B.C` works like this (Semantic Versioning, semver.org): **C** is bug fixes, wording and small things,
**B** is a new feature (0–9), **A** is a big novelty. The middle number ends at 9, so after `4.9.x` the next new feature raises **A** (`1.9.3` → `2.0.0`).
Fixes have no limit (`1.0.9` → `1.0.10`); raising a higher number resets the lower ones (`1.4.12` → `1.5.0`). After `4.0.0` the next new features give `4.1.0`, `4.2.0` …
Every point has the form "What changed. Impact: … When: …" and is added with `tools/wersja.py`.
Every change has three descriptions: Polish (`CHANGELOG.md`), English (this file) and Russian (`CHANGELOG.ru.md`), with the same numbers and the same number of points.
""",
    "ru": """# Изменения в приложении

Номер версии хранится в файле `VERSION`. Каждое изменение, попадающее в основную ветку, повышает номер и добавляет раздел в начало этого списка.
Номер `A.B.C` устроен так (Semantic Versioning, semver.org): **C** — исправления ошибок, формулировки и мелочи,
**B** — новая функция (0–9), **A** — крупная новинка. Средняя цифра доходит до 9, поэтому после `4.9.x` следующая новая функция повышает **A** (`1.9.3` → `2.0.0`).
У исправлений нет предела (`1.0.9` → `1.0.10`); повышение старшей цифры обнуляет младшие (`1.4.12` → `1.5.0`). После `4.0.0` следующие новые функции дают `4.1.0`, `4.2.0` …
Каждый пункт имеет вид «Что изменилось. Влияние: … Когда: …» и добавляется командой `tools/wersja.py`.
У каждого изменения три описания: польское (`CHANGELOG.md`), английское (`CHANGELOG.en.md`) и русское (этот файл), с одинаковыми номерами и одинаковым числом пунктов.
""",
}


class Refused(Exception):
    pass


def number(text):
    if not NUMBER.fullmatch(text):
        raise Refused("„%s” nie jest numerem A.B.C" % text)
    return tuple(int(part) for part in text.split("."))


def bump(version, kind):
    """`duza` podnosi A. `funkcja` podnosi B (4.0.0 → 4.1.0 … 4.9.x), a gdy B jest już 9, podnosi A (4.9.2 → 5.0.0). `poprawka` podnosi C.
    Zasada właściciela, 2026-12-25 i 2026-12-26: środkowa liczba liczy się od zera po każdym podniesieniu A."""
    parts, index = list(number(version)), KINDS[kind]
    if kind == "funkcja" and parts[1] >= 9:
        index = 0
    parts[index:] = [parts[index] + 1] + [0] * (2 - index)
    return ".".join(str(part) for part in parts)


def point(argument, lang="pl"):
    parts = [" ".join(part.split()).rstrip(".") for part in argument.split("|")]
    if len(parts) != 3:
        raise Refused("trzy części rozdzielone znakiem |: co doszło | jaki ma wpływ | kiedy działa (%s)" % lang)
    line = "%s. %s: %s. %s: %s." % (parts[0], LABELS[lang][0], parts[1], LABELS[lang][1], parts[2])
    check_point(line, lang)
    return line


def check_point(line, lang="pl"):
    match = POINTS[lang].fullmatch(line)
    if not match:
        raise Refused("punkt (%s) ma mieć postać „Co doszło. %s: … %s: …”, opis i wpływ po co najmniej 10 znaków: %s" % (lang, *LABELS[lang], line[:80]))
    if lang == "pl" and not match["when"].startswith(WHEN):
        raise Refused("„kiedy” zaczyna się od: " + ", ".join(word.strip() for word in WHEN))


def split_point(line, lang):
    """Punkt jako {co, wplyw, kiedy}: ekran „Co nowego” nie musi niczego rozcinać po tekście."""
    match = POINTS[lang].fullmatch(line)
    return {"co": match["what"] + ".", "wplyw": match["impact"] + ".", "kiedy": match["when"] + "."}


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
    """rows: {lang: [wydania]}; w pliku dla strony każdy punkt niesie trzy języki naraz."""
    pl = rows["pl"]
    releases_out = []
    for index, row in enumerate(pl):
        points = [
            {lang: split_point(rows[lang][index]["points"][number_], lang) for lang in LANGS}
            for number_ in range(len(row["points"]))
        ]
        releases_out.append({"version": row["version"], "date": row["date"], "points": points})
    return json.dumps({"version": pl[0]["version"], "releases": releases_out}, ensure_ascii=False, indent=1) + "\n"


def write(version, texts):
    """Najpierw sprawdza całość, dopiero potem zapisuje."""
    rows = check(version, texts, copies=False)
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
    for path, content in changed + [(CHANGELOGS[lang], texts[lang]) for lang in LANGS] + [(VERSION, version + "\n")]:
        path.write_text(content, encoding="utf-8")


def check(version, texts, copies=True):
    rows = {lang: releases(texts[lang]) for lang in LANGS}
    pl = rows["pl"]
    for lang in LANGS:
        if not rows[lang] or rows[lang][0]["version"] != version:
            raise Refused("najnowsza sekcja %s ma mieć numer z VERSION (%s)" % (CHANGELOGS[lang].name, version))
    numbers = [number(row["version"]) for row in pl]
    if any(newer <= older for newer, older in zip(numbers, numbers[1:])):
        raise Refused("numery w CHANGELOG.md mają maleć i nie mogą się powtarzać")
    for lang in LANGS:
        for row in rows[lang]:
            if not row["points"]:
                raise Refused("wersja %s w %s nie ma ani jednego punktu" % (row["version"], CHANGELOGS[lang].name))
            for line in row["points"]:
                check_point(line, lang)
        shape = [(row["version"], row["date"], len(row["points"])) for row in rows[lang]]
        if shape != [(row["version"], row["date"], len(row["points"])) for row in pl]:
            raise Refused("%s ma inne wersje, daty albo liczbę punktów niż CHANGELOG.md (każda zmiana wymaga trzech opisów)" % CHANGELOGS[lang].name)
    if copies:
        for path in package_files():
            if any(place["version"] != version for place in places(json.loads(read(path)))):
                raise Refused("%s ma inny numer niż VERSION" % path.relative_to(ROOT.resolve()))
        if PLIK_DLA_STRONY and read(ROOT / PLIK_DLA_STRONY) != page_file(rows):
            raise Refused("%s nie zgadza się z CHANGELOG*.md" % PLIK_DLA_STRONY)
    return rows


def git(*words):
    return subprocess.run(("git", "-C", str(ROOT)) + words, capture_output=True, text=True, encoding="utf-8")


def check_against(version, base):
    if git("rev-parse", "--verify", "--quiet", base + "^{commit}").returncode:
        raise Refused("nie ma gałęzi „%s”; najpierw git fetch origin" % base)
    old = git("show", base + ":VERSION")
    if old.returncode == 0 and git("diff", "--quiet", base).returncode and number(version) <= number(old.stdout.strip()):
        raise Refused("numer %s nie jest wyższy niż %s na %s" % (version, old.stdout.strip(), base))


def split_flags(arguments):
    """["pl1", "pl2", "--en", "en1", "en2", "--ru", "ru1", "ru2"] → {pl: [...], en: [...], ru: [...]}; każdy język ma tyle samo punktów."""
    groups, current = {"pl": []}, "pl"
    for argument in arguments:
        if argument in ("--en", "--ru"):
            current = argument[2:]
            if current in groups:
                raise Refused("flaga %s powtórzona" % argument)
            groups[current] = []
        else:
            groups[current].append(argument)
    if set(groups) != set(LANGS) or len({len(items) for items in groups.values()}) != 1 or not groups["pl"]:
        raise Refused("każda zmiana wymaga trzech opisów: polski, potem --en i --ru, tyle samo punktów w każdym")
    return groups


def main(argv):
    command, rest = (argv or [""])[0], argv[1:]
    try:
        if command == "sprawdz" and (not rest or (len(rest) == 2 and rest[0] == "--wobec")):
            version = read(VERSION).strip()
            check(version, {lang: read(CHANGELOGS[lang]) for lang in LANGS})
            if rest:
                check_against(version, rest[1])
            print("Wersja %s: numer i lista zmian (pl, en, ru) się zgadzają" % version)
            return 0
        if command == "start" and len(rest) >= 2:
            if VERSION.exists() or any(path.exists() for path in CHANGELOGS.values()):
                raise Refused("VERSION albo CHANGELOG*.md już jest; starą listę przenieś najpierw do docs/STARA-LISTA-ZMIAN.md")
            old, new, texts = "brak", rest[0], dict(INTROS)
            groups = split_flags(rest[1:])
        elif command in KINDS and rest:
            old, texts = read(VERSION).strip(), {lang: read(CHANGELOGS[lang]) for lang in LANGS}
            check(old, texts)
            new = bump(old, command)
            groups = split_flags(rest)
        else:
            print(__doc__.strip(), file=sys.stderr)
            return 2
        for lang in LANGS:
            lines = "".join("- %s\n" % point(argument, lang) for argument in groups[lang])
            section = "\n## %s — %s\n%s" % (new, datetime.date.today().isoformat(), lines)
            text = texts[lang]
            first = len(text) if command == "start" else text.index("\n## ")
            texts[lang] = text[:first] + section + text[first:]
        write(new, texts)
    except (Refused, ValueError) as error:
        print("Odmowa: %s" % error, file=sys.stderr)
        return 2
    print("Wersja %s → %s" % (old, new))
    return 0


if __name__ == "__main__":
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8")
    sys.exit(main(sys.argv[1:]))
