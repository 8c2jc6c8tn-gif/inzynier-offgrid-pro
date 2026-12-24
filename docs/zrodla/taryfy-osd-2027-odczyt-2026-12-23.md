# Taryfy OSD na 2027 r. — źródła i odczyt (23.12.2026)

Dane wpisane do `lib/core/dane/rozliczenia-pl-2026/rozliczenia-pl-2026.json` jako okres 2027 (wersja programu 3.61.0). Tylko wartości odczytane ze źródeł pierwotnych; nic z pamięci.

## Źródła pierwotne (Biuletyn Branżowy URE, decyzje z 17.12.2026)

| Dokument | Adres | Uwagi odczytu |
|---|---|---|
| Informacja Prezesa URE nr 51/2026 (30.10.2026), stawki opłaty mocowej na 2027 | `https://www.ure.gov.pl/download/9/16549/InformacjaPUREstawkioplmocowej2027.pdf` (kopia: `URE-Informacja-51-2026-stawki-oplaty-mocowej-2027.pdf`) | tekst; ryczałt 4,29 / 10,31 / 17,18 / 24,05 zł/mies.; pozostali: 0,1925 / 0,2141 / 0,1984 / 0,1950 zł/kWh kwartalnie |
| Informacja Prezesa URE nr 52/2026 (04.11.2026), stawka opłaty OZE | strona URE „Prezes URE opublikowała wysokość stawki opłaty OZE na 2027 rok” | 6,40 zł/MWh |
| Taryfa Energa-Operator na 2027 | `https://bip.ure.gov.pl/download/3/21394/ENERGAOperator.pdf` (BB nr 222 (5036)) | tekst; tabele 8.1, 8.2 |
| Taryfa Stoen Operator na 2027 | `https://bip.ure.gov.pl/download/3/21396/StoenOperator.pdf` (BB nr 224 (5038)) | tekst + kontrola wzrokowa tabel 7.3–7.5 (stała G w komórce scalonej G11/G12/G12w) |
| Taryfa Enea Operator na 2027 | `https://bip.ure.gov.pl/download/3/21395/EneaOperator.pdf` (BB nr 223 (5037)) | skan; odczyt wzrokowy tabel 7.1 i 7.2 (str. 65–66 taryfy) |
| Taryfa Tauron Dystrybucja na 2027 | `https://bip.ure.gov.pl/download/3/21397/TauronDystrybucja.pdf` (BB nr 225 (5039)) | skan; odczyt wzrokowy tabeli 7.1 (str. 44 z 50) i pkt 7.4 |
| Taryfa PGE Dystrybucja na 2027 | `https://bip.ure.gov.pl/download/3/21398/PGEDystrybucja.pdf` (BB nr 226 (5040)) | skan; odczyt wzrokowy tabel 7.3, 7.4, 7.9 (str. 56–57, 62); G12w to stawka dzienna/nocna |
| Informacja URE z 18.12.2026 „Prezes URE zatwierdziła taryfy … w 2027 r.” | strona URE, aktualności | opłata kogeneracyjna 3,41 zł/MWh; likwidacja abonamentu w dystrybucji |

Stawka kogeneracyjna 3,41 zł/MWh i OZE 6,40 zł/MWh są też w taryfach Energa (pkt 8.3–8.4), Stoen (7.8–7.9), Tauron (7.5–7.6).

## Rozbieżność w źródłach wtórnych

Informacja URE z 18.12.2026 podaje stawkę jakościową dla odbiorców ryczałtowych jako „35,24 zł/MWh”. We wszystkich pięciu taryfach OSD (Energa 8.2, Stoen 7.7, Tauron 7.4, Enea, PGE 7.10) wynosi ona **0,0358 zł/kWh (35,80 zł/MWh)**; 35,24 to stawka składnika stałego Energa dla grup C2x (zł/kW/m-c), więc prawdopodobnie przeoczenie w komunikacie. W danych wpisano 0,0358 (taryfy są dokumentem wiążącym).

## Zmiany zasad w 2027, uwzględnione w danych

- Abonament zniknął z taryf dystrybucyjnych (żaden z odczytanych dokumentów nie ma składnika „abonament”) — dane 2027 mają abonament 0.
- Stawka jakościowa: jednostrefowa 0,0358 zł/kWh dla G z nN, R i C o mocy umownej ≤ 16 kW; dla pozostałych strefowa 0,0371 (strefa średnich cen / „Oszczędzaj”), 0,0485 (wysokich / „Ograniczaj”), 0,0277 (niskich / „Zużywaj”) zł/kWh. Godziny stref są w taryfie PSE — **nie wpisane** (tekst PSE w Biuletynie nie daje się odczytać maszynowo; do odczytu wzrokowego przy budowie rachunku godzinowego).
- Opłata mocowa dla firm kwartalnie; godziny naliczania bez zmian (15 godzin od 7:00 do 22:00 w dni robocze, Informacja nr 50/2026).

## Niesprawdzone

- VAT 23% na 2027: ustawa o VAT bez uchwalonej zmiany stawki na energię (wyszukiwanie 23.12.2026 nie wskazało zmiany; projekt z druku sejmowego 2393 o 5% nie jest ustawą). Do potwierdzenia w Dz.U. przed publiczną sprzedażą.
- Moc bierna 2027 (k = 3,00 dla nN, tgφ₀ = 0,4 / min 0,2): potwierdzone w taryfach Energa i Stoen; Tauron, Enea, PGE nie sprawdzane osobno.
