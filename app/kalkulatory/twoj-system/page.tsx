"use client"

import { useMemo } from "react"
import Link from "next/link"
import { calculateKreatorSystemu } from "@/lib/core/modules/kreator/twoj-system/calculator"
import { KROKI_KREATORA, NAPIECIA_SYSTEMU, type KrokKreatora, type NapiecieSystemu } from "@/lib/core/modules/kreator/twoj-system/constants"
import type { KreatorSystemuInput } from "@/lib/core/modules/kreator/twoj-system/input"
import { rekomendujNapiecieV } from "@/lib/core/modules/baterie/napiecie-systemowe/calculator"
import { DOD_LIFEPO4_TYPOWY_MAX_PCT, DOD_LIFEPO4_TYPOWY_MIN_PCT, SPRAWNOSC_FALOWNIKA_SUGEROWANA_PCT } from "@/lib/core/modules/baterie/dobor-pojemnosci/constants"
import { PROG_12V_MAX_W, PROG_48V_MIN_W } from "@/lib/core/modules/baterie/napiecie-systemowe/constants"
import { DOMYSLNY_WSPOLCZYNNIK_JEDNOCZESNOSCI } from "@/lib/core/modules/okablowanie/dobor-mocy-falownika/constants"
import { DOMYSLNY_SPADEK_DC_PCT, type Material, type SposobUlozenia } from "@/lib/core/modules/okablowanie/dobor-przekroju-kabla/constants"
import { isComputed } from "@/lib/core/calc-result"
import { useOdczytDraftu, usePersistedDraft } from "@/lib/adapters/use-persisted-draft"
import { dobowaWhZOdbiornikow, KLUCZ_DRAFTU_ODBIORNIKOW, type DraftOdbiornikow } from "@/lib/obiekt/zuzycie-z-odbiornikow"
import { useWynikiDoProjektu } from "@/lib/projekt/use-wyniki-do-projektu"
import { Pole, PoleSelect } from "@/components/ui/pole"
import { PomocPola } from "@/components/ui/pomoc"
import { StanPusty } from "@/components/ui/stany"
import { ZnakStanu } from "@/components/ui/znak-stanu"
import { WerdyktPanel, type WerdyktPoziom } from "@/components/werdykt"
import { NawigacjaEkranu } from "@/components/nawigacja-ekranu"
import { EkranWczytuje } from "@/components/wzorce/ekran-wczytuje"
import { NaglowekEkranu } from "@/components/wzorce/naglowek-ekranu"
import { WynikSzczegoly } from "@/components/wzorce/wynik-szczegoly"
import { useFormaty, useTranslate } from "@/lib/i18n/language-context"

type FormularzStan = {
  /** The step on screen (0–3 = the four input steps, 4 = the verdict). */
  krok: number
  zapotrzebowanieDoboweKwh: string
  mocSzczytowaW: string
  dniAutonomii: string
  dodPct: string
  sprawnoscFalownikaPct: string
  wspolczynnikJednoczesnosci: string
  /** `auto` = the advisor's recommendation for the peak power. */
  napiecie: "auto" | `${NapiecieSystemu}`
  uzyskPvKwhNaKwpDobe: string
  zapasPvPct: string
  mocPaneluWp: string
  dlugoscTrasyDcM: string
  temperaturaOtoczeniaC: string
  material: Material
  sposobUlozenia: SposobUlozenia
  dopuszczalnySpadekNapieciaPct: string
}

const STAN_POCZATKOWY: FormularzStan = {
  krok: 0,
  zapotrzebowanieDoboweKwh: "",
  mocSzczytowaW: "",
  dniAutonomii: "",
  dodPct: "",
  sprawnoscFalownikaPct: String(SPRAWNOSC_FALOWNIKA_SUGEROWANA_PCT),
  wspolczynnikJednoczesnosci: String(DOMYSLNY_WSPOLCZYNNIK_JEDNOCZESNOSCI),
  napiecie: "auto",
  uzyskPvKwhNaKwpDobe: "",
  zapasPvPct: "",
  mocPaneluWp: "",
  dlugoscTrasyDcM: "",
  temperaturaOtoczeniaC: "",
  material: "Cu",
  sposobUlozenia: "swobodnie",
  dopuszczalnySpadekNapieciaPct: String(DOMYSLNY_SPADEK_DC_PCT),
}

const KLUCZE_KROKOW: Record<KrokKreatora | "werdykt", { tytul: string; opis: string }> = {
  zuzycie: { tytul: "UI-KSYS-KROK-ZUZYCIE", opis: "UI-KSYS-KROK-ZUZYCIE-O" },
  magazyn: { tytul: "UI-KSYS-KROK-MAGAZYN", opis: "UI-KSYS-KROK-MAGAZYN-O" },
  pv: { tytul: "UI-KSYS-KROK-PV", opis: "UI-KSYS-KROK-PV-O" },
  instalacja: { tytul: "UI-KSYS-KROK-INSTALACJA", opis: "UI-KSYS-KROK-INSTALACJA-O" },
  werdykt: { tytul: "UI-KSYS-KROK-WERDYKT", opis: "UI-KSYS-KROK-WERDYKT-O" },
}
const LICZBA_KROKOW = KROKI_KREATORA.length + 1
const KROK_WERDYKTU = KROKI_KREATORA.length

/** The screens worth opening next — each checks what this wizard cannot (labels = the dashboard's own screen names). */
const DALEJ: { href: string; klucz: string }[] = [
  { href: "/kalkulatory/stress-test-mppt", klucz: "UI-EKRAN-3-STRESS-TEST-MPPT" },
  { href: "/kalkulatory/konfigurator-stringow", klucz: "UI-EKRAN-3-KONFIGURATOR-STRINGOW" },
  { href: "/kalkulatory/analiza-zwarciowa", klucz: "UI-EKRAN-5-ANALIZA-ZWARCIOWA" },
  { href: "/kalkulatory/dobor-bezpiecznika-dc", klucz: "UI-EKRAN-4-DOBOR-BEZPIECZNIKA-DC" },
  { href: "/kalkulatory/dobor-przekroju-kabla", klucz: "UI-EKRAN-5-DOBOR-PRZEKROJU-KABLA" },
  { href: "/kalkulatory/oplacalnosc-magazynu", klucz: "UI-EKRAN-4-OPLACALNOSC-MAGAZYNU" },
]

const liczba = (s: string): number | null => (s.trim() === "" ? null : Number(s))

function doWejscia(s: FormularzStan): KreatorSystemuInput {
  return {
    zapotrzebowanieDoboweKwh: liczba(s.zapotrzebowanieDoboweKwh),
    mocSzczytowaW: liczba(s.mocSzczytowaW),
    dniAutonomii: liczba(s.dniAutonomii),
    dodPct: liczba(s.dodPct),
    sprawnoscFalownikaPct: liczba(s.sprawnoscFalownikaPct),
    wspolczynnikJednoczesnosci: liczba(s.wspolczynnikJednoczesnosci),
    napiecieWybraneV: s.napiecie === "auto" ? null : (Number(s.napiecie) as NapiecieSystemu),
    uzyskPvKwhNaKwpDobe: liczba(s.uzyskPvKwhNaKwpDobe),
    zapasPvPct: liczba(s.zapasPvPct),
    mocPaneluWp: liczba(s.mocPaneluWp),
    dlugoscTrasyDcM: liczba(s.dlugoscTrasyDcM),
    temperaturaOtoczeniaC: liczba(s.temperaturaOtoczeniaC),
    material: s.material,
    sposobUlozenia: s.sposobUlozenia,
    dopuszczalnySpadekNapieciaPct: liczba(s.dopuszczalnySpadekNapieciaPct),
  }
}

/** Is the step filled in (all its required fields typed and positive)? Drives the ✓ in the step list. */
function krokWypelniony(krok: KrokKreatora, w: KreatorSystemuInput): boolean {
  const ok = (v: number | null) => v !== null && v > 0
  switch (krok) {
    case "zuzycie":
      return ok(w.zapotrzebowanieDoboweKwh) && ok(w.mocSzczytowaW)
    case "magazyn":
      return ok(w.dniAutonomii) && ok(w.dodPct) && ok(w.sprawnoscFalownikaPct) && ok(w.wspolczynnikJednoczesnosci)
    case "pv":
      return ok(w.uzyskPvKwhNaKwpDobe) && ok(w.mocPaneluWp)
    case "instalacja":
      return ok(w.dlugoscTrasyDcM) && w.temperaturaOtoczeniaC !== null && ok(w.dopuszczalnySpadekNapieciaPct)
  }
}

/**
 * „Twój system w 10 minut” — the wizard that chains the app's engines into one verdict page (analysis 04.11.2026, point 3).
 * Four short steps of fields, then the verdict with a print / save-as-PDF button. The numbers come from the engines of the single
 * screens (`lib/core/modules/kreator/twoj-system`); the PV yield of the design month is typed by the user — no weather data is guessed.
 */
export default function TwojSystemPage() {
  const t = useTranslate()
  const { f0, f1, f2 } = useFormaty()
  const [stan, setStan, , wczytano, projekt] = usePersistedDraft<FormularzStan>("twoj-system", STAN_POCZATKOWY, {
    projekt: {
      zapotrzebowanieDoboweKwh: "zapotrzebowanieDoboweKwh",
      dniAutonomii: "dniAutonomii",
      dodPct: "dodPct",
      sprawnoscFalownikaPct: "sprawnoscFalownikaPct",
      mocPaneluWp: "mocPaneluWp",
      dlugoscTrasyDcM: "dlugoscGlownyDcM",
    },
  })
  const odbiorniki = useOdczytDraftu<DraftOdbiornikow>(KLUCZ_DRAFTU_ODBIORNIKOW).dane

  const wejscie = useMemo(() => doWejscia(stan), [stan])
  const result = useMemo(() => calculateKreatorSystemu(wejscie), [wejscie])
  const v = result.value
  const policzony = isComputed(result.status)

  // The results go to the project from the quiet bar; the nominal capacity is what the other battery screens read (`pojemnoscNominalnaKwh`).
  useWynikiDoProjektu("twoj-system", {
    pojemnoscNominalnaKwh: policzony && v.magazyn ? Number(v.magazyn.znamionowaKwh.toFixed(2)) : null,
    napiecieUkladuV: policzony && v.napiecie ? v.napiecie.uzyteV : null,
    mocFalownikaW: policzony && v.falownik ? Math.ceil(v.falownik.zalecanaMocW) : null,
    liczbaPaneli: policzony && v.pv ? v.pv.liczbaPaneli : null,
    mocPvKwp: policzony && v.pv ? Number(v.pv.mocZainstalowanaKwp.toFixed(3)) : null,
    przekrojGlownyDcMm2: policzony && v.kabelDc && v.kabelDc.przekrojMm2 > 0 ? v.kabelDc.przekrojMm2 : null,
  })

  if (!wczytano) {
    return (
      <EkranWczytuje tytul={t("UI-KSYS-TYTUL")} ekran="twoj-system" href="/kalkulatory/twoj-system" szerokosc="max-w-xl">
        {t("UI-KSYS-OPIS")}
      </EkranWczytuje>
    )
  }

  const ustaw = <K extends keyof FormularzStan>(pole: K, wartosc: FormularzStan[K]) => setStan((p) => ({ ...p, [pole]: wartosc }))
  const idzDo = (krok: number) => ustaw("krok", Math.min(Math.max(krok, 0), LICZBA_KROKOW - 1))
  const krok = Math.min(Math.max(stan.krok, 0), LICZBA_KROKOW - 1)

  const wzorOdbiornikow = odbiorniki ? dobowaWhZOdbiornikow(odbiorniki) : null
  const mocListy = odbiorniki ? odbiorniki.urzadzenia.reduce((s, u) => s + (u.mocW > 0 ? u.mocW : 0), 0) : 0
  const moc = wejscie.mocSzczytowaW
  const zalecaneV = moc !== null && moc > 0 ? rekomendujNapiecieV(moc) : null

  const poziom: WerdyktPoziom | null =
    result.status === "INVALID_INPUT"
      ? "blad"
      : result.status === "INCOMPLETE"
        ? null
        : result.warnings.some((w) => w.level === "critical")
          ? "blad"
          : result.status === "VALID"
            ? "ok"
            : "uwaga"
  const etykietaWerdyktu =
    poziom === "blad"
      ? result.status === "INVALID_INPUT"
        ? "UI-KSYS-WERDYKT-ZLE-DANE"
        : "UI-KSYS-WERDYKT-BLAD"
      : poziom === "uwaga"
        ? "UI-KSYS-WERDYKT-UWAGA"
        : "UI-KSYS-WERDYKT-OK"

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 p-6">
      <div className="print:hidden">
        <NawigacjaEkranu href="/kalkulatory/twoj-system" />
      </div>
      <NaglowekEkranu tytul={t("UI-KSYS-TYTUL")} ekran="twoj-system" wynik={result}>
        {t("UI-KSYS-OPIS")}
      </NaglowekEkranu>

      <nav aria-label={t("UI-KSYS-KROKI")} className="print:hidden">
        <ol className="grid grid-cols-5 gap-1">
          {[...KROKI_KREATORA, "werdykt" as const].map((id, i) => {
            const gotowy = id !== "werdykt" && krokWypelniony(id, wejscie)
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => idzDo(i)}
                  aria-current={i === krok ? "step" : undefined}
                  className={`flex min-h-11 w-full flex-col items-center justify-center gap-0.5 rounded-md border px-1 py-1 text-caption leading-tight transition-colors hover:bg-muted ${i === krok ? "border-primary bg-primary/10 font-semibold" : ""}`}
                >
                  <span>{gotowy ? <ZnakStanu poziom="ok" /> : i + 1}</span>
                  <span className="text-center">{t(KLUCZE_KROKOW[id].tytul)}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </nav>

      <section className="flex flex-col gap-4" aria-labelledby="krok-tytul">
        <div className={krok === KROK_WERDYKTU ? "print:hidden" : ""}>
          <p className="text-caption text-muted-foreground">{t("UI-KSYS-KROK-Z", { n: krok + 1, razem: LICZBA_KROKOW })}</p>
          <h2 id="krok-tytul" className="text-h2 font-semibold">
            {t(KLUCZE_KROKOW[krok === KROK_WERDYKTU ? "werdykt" : KROKI_KREATORA[krok]!].tytul)}
          </h2>
          <p className="text-small text-muted-foreground">{t(KLUCZE_KROKOW[krok === KROK_WERDYKTU ? "werdykt" : KROKI_KREATORA[krok]!].opis)}</p>
        </div>

        {krok === 0 && (
          <div className="flex flex-col gap-4">
            <Pole
              label={t("UI-KSYS-ZAPOTRZEBOWANIE")}
              unit="kWh"
              type="number"
              inputMode="decimal"
              min={0}
              value={stan.zapotrzebowanieDoboweKwh}
              projekt={projekt.pole("zapotrzebowanieDoboweKwh")}
              onChange={(e) => ustaw("zapotrzebowanieDoboweKwh", e.target.value)}
              pomoc={<PomocPola ekran="twoj-system" pole="zapotrzebowanie" />}
            />
            {wzorOdbiornikow !== null && (
              <button
                type="button"
                className="min-h-11 w-fit rounded-md border px-3 text-small hover:bg-muted"
                onClick={() => ustaw("zapotrzebowanieDoboweKwh", String(Number((wzorOdbiornikow / 1000).toFixed(2))))}
              >
                {t("UI-KSYS-Z-LISTY-ENERGIA", { v: f2(wzorOdbiornikow / 1000) })}
              </button>
            )}
            <Pole
              label={t("UI-KSYS-MOC-SZCZYTOWA")}
              unit="W"
              type="number"
              inputMode="decimal"
              min={0}
              value={stan.mocSzczytowaW}
              onChange={(e) => ustaw("mocSzczytowaW", e.target.value)}
              pomoc={<PomocPola ekran="twoj-system" pole="mocSzczytowa" />}
            />
            {mocListy > 0 && (
              <button type="button" className="min-h-11 w-fit rounded-md border px-3 text-small hover:bg-muted" onClick={() => ustaw("mocSzczytowaW", String(Math.round(mocListy)))}>
                {t("UI-KSYS-Z-LISTY-MOC", { v: f0(mocListy) })}
              </button>
            )}
            <Link href="/kalkulatory/zuzycie-per-urzadzenie" className="w-fit text-small underline">
              {t("UI-KSYS-LISTA-ODBIORNIKOW")}
            </Link>
          </div>
        )}

        {krok === 1 && (
          <div className="flex flex-col gap-4">
            <Pole
              label={t("UI-KSYS-DNI-AUTONOMII")}
              unit={t("UI-J-DNI")}
              type="number"
              inputMode="decimal"
              min={0}
              value={stan.dniAutonomii}
              projekt={projekt.pole("dniAutonomii")}
              onChange={(e) => ustaw("dniAutonomii", e.target.value)}
              pomoc={<PomocPola ekran="twoj-system" pole="dniAutonomii" />}
            />
            <Pole
              label={t("UI-KSYS-DOD")}
              unit="%"
              type="number"
              inputMode="decimal"
              min={0}
              max={100}
              value={stan.dodPct}
              projekt={projekt.pole("dodPct")}
              onChange={(e) => ustaw("dodPct", e.target.value)}
              pomoc={<PomocPola ekran="twoj-system" pole="dod" params={{ dodMin: DOD_LIFEPO4_TYPOWY_MIN_PCT, dodMax: DOD_LIFEPO4_TYPOWY_MAX_PCT }} />}
            />
            <Pole
              label={t("UI-KSYS-SPRAWNOSC")}
              unit="%"
              type="number"
              inputMode="decimal"
              min={0}
              max={100}
              value={stan.sprawnoscFalownikaPct}
              projekt={projekt.pole("sprawnoscFalownikaPct")}
              onChange={(e) => ustaw("sprawnoscFalownikaPct", e.target.value)}
              pomoc={<PomocPola ekran="twoj-system" pole="sprawnosc" params={{ sprawnosc: SPRAWNOSC_FALOWNIKA_SUGEROWANA_PCT }} />}
            />
            <Pole
              label={t("UI-KSYS-JEDNOCZESNOSC")}
              unit=""
              type="number"
              inputMode="decimal"
              min={0}
              max={1}
              step={0.05}
              value={stan.wspolczynnikJednoczesnosci}
              onChange={(e) => ustaw("wspolczynnikJednoczesnosci", e.target.value)}
              pomoc={<PomocPola ekran="twoj-system" pole="jednoczesnosc" params={{ wsp: DOMYSLNY_WSPOLCZYNNIK_JEDNOCZESNOSCI }} />}
            />
            <PoleSelect
              label={t("UI-KSYS-NAPIECIE")}
              value={stan.napiecie}
              onChange={(e) => ustaw("napiecie", e.target.value as FormularzStan["napiecie"])}
              pomoc={<PomocPola ekran="twoj-system" pole="napiecie" params={{ prog12: PROG_12V_MAX_W, prog48: PROG_48V_MIN_W }} />}
            >
              <option value="auto">{zalecaneV === null ? t("UI-KSYS-NAPIECIE-AUTO-BRAK") : t("UI-KSYS-NAPIECIE-AUTO", { v: zalecaneV })}</option>
              {NAPIECIA_SYSTEMU.map((n) => (
                <option key={n} value={String(n)}>
                  {n} V
                </option>
              ))}
            </PoleSelect>
          </div>
        )}

        {krok === 2 && (
          <div className="flex flex-col gap-4">
            <Pole
              label={t("UI-KSYS-UZYSK-PV")}
              unit="kWh/kWp"
              type="number"
              inputMode="decimal"
              min={0}
              step={0.1}
              value={stan.uzyskPvKwhNaKwpDobe}
              onChange={(e) => ustaw("uzyskPvKwhNaKwpDobe", e.target.value)}
              pomoc={<PomocPola ekran="twoj-system" pole="uzysk" />}
            />
            <Pole
              label={t("UI-KSYS-ZAPAS-PV")}
              unit="%"
              type="number"
              inputMode="decimal"
              min={0}
              value={stan.zapasPvPct}
              onChange={(e) => ustaw("zapasPvPct", e.target.value)}
              pomoc={<PomocPola ekran="twoj-system" pole="zapas" />}
            />
            <Pole
              label={t("UI-KSYS-MOC-PANELU")}
              unit="Wp"
              type="number"
              inputMode="decimal"
              min={0}
              value={stan.mocPaneluWp}
              projekt={projekt.pole("mocPaneluWp")}
              onChange={(e) => ustaw("mocPaneluWp", e.target.value)}
              pomoc={<PomocPola ekran="twoj-system" pole="mocPanelu" />}
            />
            <Link href="/kalkulatory/liczba-paneli" className="w-fit text-small underline">
              {t("UI-KSYS-LICZBA-PANELI-LINK")}
            </Link>
          </div>
        )}

        {krok === 3 && (
          <div className="flex flex-col gap-4">
            <Pole
              label={t("UI-KSYS-DLUGOSC-TRASY")}
              unit="m"
              type="number"
              inputMode="decimal"
              min={0}
              value={stan.dlugoscTrasyDcM}
              projekt={projekt.pole("dlugoscTrasyDcM")}
              onChange={(e) => ustaw("dlugoscTrasyDcM", e.target.value)}
              pomoc={<PomocPola ekran="twoj-system" pole="dlugoscTrasy" />}
            />
            <Pole
              label={t("UI-KSYS-TEMPERATURA")}
              unit="°C"
              type="number"
              inputMode="decimal"
              value={stan.temperaturaOtoczeniaC}
              onChange={(e) => ustaw("temperaturaOtoczeniaC", e.target.value)}
              pomoc={<PomocPola ekran="twoj-system" pole="temperatura" />}
            />
            <PoleSelect
              label={t("UI-KSYS-MATERIAL")}
              value={stan.material}
              onChange={(e) => ustaw("material", e.target.value as Material)}
              pomoc={<PomocPola ekran="twoj-system" pole="material" />}
            >
              <option value="Cu">{t("UI-DOBPRZKAB-MIEDZ")}</option>
              <option value="Al">{t("UI-DOBPRZKAB-ALUMINIUM")}</option>
            </PoleSelect>
            <PoleSelect
              label={t("UI-KSYS-ULOZENIE")}
              value={stan.sposobUlozenia}
              onChange={(e) => ustaw("sposobUlozenia", e.target.value as SposobUlozenia)}
              pomoc={<PomocPola ekran="twoj-system" pole="ulozenie" />}
            >
              <option value="swobodnie">{t("UI-DOBPRZKAB-SWOBODNIE-SCIANIE-POWIETRZU")}</option>
              <option value="w_peszlu">{t("UI-DOBPRZKAB-PESZLU-RURZE-INSTALACYJNEJ")}</option>
              <option value="w_ziemi">{t("UI-DOBPRZKAB-ZIEMI")}</option>
              <option value="w_wiazce">{t("UI-DOBPRZKAB-WIAZCE-INNYMI-KABLAMI")}</option>
            </PoleSelect>
            <Pole
              label={t("UI-KSYS-SPADEK")}
              unit="%"
              type="number"
              inputMode="decimal"
              min={0}
              value={stan.dopuszczalnySpadekNapieciaPct}
              onChange={(e) => ustaw("dopuszczalnySpadekNapieciaPct", e.target.value)}
              pomoc={<PomocPola ekran="twoj-system" pole="spadek" params={{ spadek: DOMYSLNY_SPADEK_DC_PCT }} />}
            />
          </div>
        )}

        {krok === KROK_WERDYKTU && (
          <div className="flex flex-col gap-4">
            {result.status === "INCOMPLETE" || poziom === null ? (
              <StanPusty tytul={t("UI-KSYS-WERDYKT-NIEPELNY")}>
                <button type="button" className="mt-2 min-h-11 rounded-md border px-3 text-small hover:bg-muted print:hidden" onClick={() => idzDo(krokWypelniony("zuzycie", wejscie) ? 1 : 0)}>
                  {t("UI-KSYS-UZUPELNIJ-KROK", { n: krokWypelniony("zuzycie", wejscie) ? 2 : 1 })}
                </button>
              </StanPusty>
            ) : result.status === "INVALID_INPUT" ? (
              <WerdyktPanel poziom="blad" etykieta={t(etykietaWerdyktu)}>
                <WynikSzczegoly assumptions={[]} warnings={result.warnings} />
              </WerdyktPanel>
            ) : (
              <>
                <WerdyktPanel poziom={poziom} etykieta={t(etykietaWerdyktu)}>
                  <p className="mt-1 text-small">{t("UI-KSYS-ZASTRZEZENIE")}</p>
                </WerdyktPanel>

                <h2 className="hidden text-h2 font-semibold print:block">{t("UI-KSYS-TYTUL")}</h2>
                <dl className="grid gap-2">
                  <Pozycja etykieta={t("UI-KSYS-W-NAPIECIE")} wartosc={v.napiecie ? t("UI-KSYS-V-NAPIECIE", { v: v.napiecie.uzyteV }) : null} podpis={v.napiecie && v.napiecie.uzyteV !== v.napiecie.rekomendowaneV ? t("UI-KSYS-P-NAPIECIE-ROZNE", { v: v.napiecie.rekomendowaneV }) : null} />
                  <Pozycja
                    etykieta={t("UI-KSYS-W-MAGAZYN")}
                    wartosc={v.magazyn ? t("UI-KSYS-V-MAGAZYN", { kwh: f1(v.magazyn.znamionowaKwh), ah: f0(v.magazyn.znamionowaAh), v: v.napiecie?.uzyteV ?? 0 }) : null}
                    podpis={v.magazyn ? t("UI-KSYS-P-MAGAZYN", { kwh: f1(v.magazyn.uzytecznaKwh), dod: stan.dodPct }) : null}
                  />
                  <Pozycja etykieta={t("UI-KSYS-W-FALOWNIK")} wartosc={v.falownik ? t("UI-KSYS-V-FALOWNIK", { w: f0(Math.ceil(v.falownik.zalecanaMocW)) }) : null} podpis={v.falownik ? t("UI-KSYS-P-FALOWNIK", { a: f0(v.falownik.pradDcMaksA) }) : null} />
                  <Pozycja
                    etykieta={t("UI-KSYS-W-PV")}
                    wartosc={v.pv ? t("UI-KSYS-V-PV", { n: v.pv.liczbaPaneli, wp: stan.mocPaneluWp, kwp: f2(v.pv.mocZainstalowanaKwp) }) : null}
                    podpis={v.pv ? t("UI-KSYS-P-PV", { kwh: f1(v.pv.produkcjaKwhDobe), potrzeba: f1(v.pv.potrzebnaKwhDobe) }) : null}
                    brakKrok={2}
                    onKrok={idzDo}
                    brakTekst={t("UI-KSYS-UZUPELNIJ-KROK", { n: 3 })}
                  />
                  {v.pv && (
                    <Pozycja
                      etykieta={t("UI-KSYS-W-DOLADOWANIE")}
                      wartosc={v.pv.dniDoladowania === null ? t("UI-KSYS-V-DOLADOWANIE-BRAK") : t("UI-KSYS-V-DOLADOWANIE", { d: f1(v.pv.dniDoladowania) })}
                      podpis={null}
                    />
                  )}
                  <Pozycja etykieta={t("UI-KSYS-W-BEZPIECZNIK")} wartosc={v.bezpiecznikMinA !== null ? t("UI-KSYS-V-BEZPIECZNIK", { a: f0(Math.ceil(v.bezpiecznikMinA)) }) : null} podpis={t("UI-KSYS-P-BEZPIECZNIK")} />
                  <Pozycja
                    etykieta={t("UI-KSYS-W-KABEL")}
                    wartosc={v.kabelDc && v.kabelDc.przekrojMm2 > 0 ? t("UI-KSYS-V-KABEL", { mm2: v.kabelDc.przekrojMm2, material: stan.material }) : null}
                    podpis={v.kabelDc && v.kabelDc.przekrojMm2 > 0 ? t("UI-KSYS-P-KABEL", { spadek: f2(v.kabelDc.spadekNapieciaPct), dlugosc: stan.dlugoscTrasyDcM }) : null}
                    brakKrok={wejscie.dlugoscTrasyDcM === null || wejscie.temperaturaOtoczeniaC === null ? 3 : undefined}
                    onKrok={idzDo}
                    brakTekst={t("UI-KSYS-UZUPELNIJ-KROK", { n: 4 })}
                  />
                </dl>

                <WynikSzczegoly assumptions={result.assumptions} warnings={result.warnings} formula={result.formula} formulaKey={result.formulaKey} formulaParams={result.formulaParams} />

                <div className="flex flex-col gap-2 print:hidden">
                  <h3 className="text-small font-semibold">{t("UI-KSYS-DALEJ-TYTUL")}</h3>
                  <ul className="flex flex-col gap-1 text-small">
                    {DALEJ.map((d) => (
                      <li key={d.href}>
                        <Link href={d.href} className="underline pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center">
                          {t(d.klucz)} →
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <button type="button" className="mt-2 min-h-11 w-fit rounded-md border px-3 text-small font-medium hover:bg-muted" onClick={() => window.print()}>
                    {t("UI-KSYS-DRUKUJ")}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </section>

      <div className="flex justify-between gap-2 print:hidden">
        <button type="button" disabled={krok === 0} onClick={() => idzDo(krok - 1)} className="min-h-11 rounded-md border px-4 text-small font-medium hover:bg-muted disabled:opacity-40">
          {t("UI-KSYS-WSTECZ")}
        </button>
        {krok < KROK_WERDYKTU && (
          <button type="button" onClick={() => idzDo(krok + 1)} className="min-h-11 rounded-md bg-primary px-4 text-small font-medium text-primary-foreground hover:bg-primary/90">
            {krok === KROK_WERDYKTU - 1 ? t("UI-KSYS-ZOBACZ-WERDYKT") : t("UI-KSYS-DALEJ")}
          </button>
        )}
      </div>
    </main>
  )
}

/** One line of the verdict: what, the number, a caption — or the link back to the step that is still empty. */
function Pozycja({
  etykieta,
  wartosc,
  podpis,
  brakKrok,
  onKrok,
  brakTekst,
}: {
  etykieta: string
  wartosc: string | null
  podpis: string | null
  brakKrok?: number
  onKrok?: (krok: number) => void
  brakTekst?: string
}) {
  return (
    <div className="rounded-md border p-3">
      <dt className="text-caption text-muted-foreground">{etykieta}</dt>
      {wartosc !== null ? (
        <>
          <dd className="text-body font-semibold tabular-nums">{wartosc}</dd>
          {podpis && <dd className="text-small text-muted-foreground">{podpis}</dd>}
        </>
      ) : brakKrok !== undefined && onKrok ? (
        <dd>
          <button type="button" className="min-h-11 text-small underline print:hidden" onClick={() => onKrok(brakKrok)}>
            {brakTekst}
          </button>
        </dd>
      ) : (
        <dd className="text-small text-muted-foreground">—</dd>
      )}
    </div>
  )
}
