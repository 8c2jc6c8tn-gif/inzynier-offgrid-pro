#!/usr/bin/env python3
"""Generates the light tile images of the dashboard (public/maskotki-bob/modul-NN-kafel.webp).

Why: the tile shows the mascot in a square of at most 128 CSS px (--ikona-kafel in app/globals.css) with
`object-cover object-top`, i.e. only the top square of the 600x900 source. Loading the whole source for
every tile cost about 2 MB on the first visit of the home page (measured 2026-12-24, perf review).
The tile image is that same top square, 384 px (3x of the largest tile), WebP q78. The module banner still
uses the full source image.

Run after adding or changing a source image:  python3 scripts/generuj-obrazy-kafli.py
Needs Pillow with WebP support. A guard test (lib/pulpit/__tests__/obrazy-kafli.test.ts) fails when a
tile image is missing or too heavy.
"""
import pathlib
import re

from PIL import Image

KATALOG = pathlib.Path(__file__).resolve().parent.parent / "public" / "maskotki-bob"
BOK = 384
JAKOSC = 78

for zrodlo in sorted(KATALOG.glob("modul-[0-9][0-9].webp")):
    numer = re.fullmatch(r"modul-(\d\d)\.webp", zrodlo.name).group(1)
    obraz = Image.open(zrodlo).convert("RGBA")
    szer, wys = obraz.size
    bok = min(szer, wys)  # object-cover on a square keeps the top `bok` x `bok` of a portrait picture
    kafel = obraz.crop((0, 0, bok, bok)).resize((BOK, BOK), Image.LANCZOS)
    cel = KATALOG / f"modul-{numer}-kafel.webp"
    kafel.save(cel, "WEBP", quality=JAKOSC, method=6)
    print(f"{cel.name}: {cel.stat().st_size // 1024} KB (zrodlo {zrodlo.stat().st_size // 1024} KB)")
