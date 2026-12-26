"use client"

import Link from "next/link"
import { useSyncExternalStore } from "react"
import { useOdczytDraftu } from "@/lib/adapters/use-persisted-draft"
import { KLUCZ_DRAFTU_TERMINARZ, dzisiajLokalnie, liczbaPrzegladowPoTerminie, type SeedTerminarza } from "@/lib/obiekt/terminarz-przegladow-draft"
import { ThemeToggle } from "@/components/theme-toggle"
import { IkonaKafla } from "@/components/ui/ikona-modulu"
import { PrzypomnieniePrzegladowNaPulpicie } from "@/components/przypomnienia-przegladow"
import { StanPusty } from "@/components/ui/stany"
import { Ikona, IKONA } from "@/components/ui/ikona"
import { KafleIkonySymbole } from "@/components/kafle-ikony/definicje-symboli"
import { KafelIkonaSvg, KAFLE_ZE_ZBUDOWANA_IKONA } from "@/components/kafle-ikony/ikona"
import { tierKafla } from "@/lib/dostep/tier"
import { IlustracjaKafla } from "@/components/ilustracja-kafla"
import { MASKOTKA_PO_ID_KAFLA } from "@/lib/pulpit/maskotki"
import { KAFLE, USTAWIENIA_KAFEL, znajdzKafel, type KafelEntry } from "@/lib/pulpit/registry"
import { getServerSnapshot, getSnapshot, subscribe } from "@/lib/pulpit/storage"
import { useTranslate } from "@/lib/i18n/language-context"
import { NazwaKafla } from "@/components/tekst-rejestru"
import { ProjektWNawigacji } from "@/components/projekt/projekt-w-nawigacji"
import { KartaProjektu } from "@/components/projekt/karta-projektu"

/** Kafel 14 (Ustawienia): zawsze widoczny jako ostatni w siatce, poza kolejnością i ukrywaniem (D85). */
const USTAWIENIA_WPIS: KafelEntry = {
  id: USTAWIENIA_KAFEL.id,
  nazwa: USTAWIENIA_KAFEL.nazwa,
  opis: "",
  ikona: USTAWIENIA_KAFEL.ikona,
  ekrany: [],
}

const KAFLE_SIECI = [15, 16]

/** Header link: 44 px on a touch screen; on a phone (< sm) icon only, evenly spread over the row (label for screen readers via `Etykieta`). */
const LINK_NAWIGACJI =
  "rounded-md px-2 py-1.5 transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center max-sm:inline-flex max-sm:min-h-11 max-sm:min-w-11 max-sm:items-center max-sm:justify-center"

/** Label next to a header icon: on a phone only the icon is drawn, the text stays for screen readers. */
function Etykieta({ children }: { children: string }) {
  return <span className="max-sm:sr-only">{children}</span>
}

export default function PulpitPage() {
  const t = useTranslate()
  const stan = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  // Overdue inspections from the user's own schedule (screen "Terminarz przeglądów i serwisu") ring the bell; nothing is sent, the count is read on opening the app.
  const terminarz = useOdczytDraftu<SeedTerminarza>(KLUCZ_DRAFTU_TERMINARZ)
  const poTerminie = liczbaPrzegladowPoTerminie(terminarz.dane, dzisiajLokalnie())

  const widoczneKafle = stan.order
    .filter((id) => !stan.hiddenIds.includes(id))
    .map((id) => znajdzKafel(id))
    .filter((k): k is NonNullable<typeof k> => k !== undefined)
  // Tiles 15/16 (Dom – sieć, Firma – sieć) form their own group below a separator; Settings closes the main group (D85, D86).
  const kafleSieci = widoczneKafle.filter((k) => KAFLE_SIECI.includes(k.id))
  const kafleGlowne = [...widoczneKafle.filter((k) => !KAFLE_SIECI.includes(k.id)), USTAWIENIA_WPIS]

  const renderKafel = (kafel: KafelEntry) => (
    <li key={kafel.id}>
      <Link
        href={kafel.id === USTAWIENIA_KAFEL.id ? USTAWIENIA_KAFEL.href : `/moduly/${kafel.id}`}
        data-karta
        className="flex h-full min-h-28 flex-col items-center justify-start gap-1.5 rounded-lg border p-2.5 text-center transition-colors hover:border-foreground/20 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        {MASKOTKA_PO_ID_KAFLA[kafel.id] ? (
          <IlustracjaKafla kafelId={kafel.id} wariant="kafel" />
        ) : KAFLE_ZE_ZBUDOWANA_IKONA.includes(kafel.id) ? (
          <span className="block w-full min-w-(--ikona-min) max-w-(--ikona-kafel) overflow-hidden rounded-md" aria-hidden="true">
            <KafelIkonaSvg kafelId={kafel.id} />
          </span>
        ) : (
          <span className="text-2xl" aria-hidden="true">
            {kafel.ikona}
          </span>
        )}
        {/* Stałe pole na dwie linie: ikony w rzędzie zawsze na jednej wysokości, krótka nazwa centruje się w polu (D83). */}
        <span className="flex min-h-[2.5em] items-center justify-center text-small font-medium leading-tight">
          {kafel.id === USTAWIENIA_KAFEL.id ? t("UI-PUL-USTAWIENIA-KAFEL") : <NazwaKafla kafel={kafel} />}
        </span>
        {tierKafla(kafel.id) === "PRO" ? (
          <span
            className="rounded border px-1.5 text-caption font-medium text-muted-foreground"
            title={t("UI-PUL-PLAKIETKA-PRO-OPIS")}
          >
            {t("UI-PUL-PLAKIETKA-PRO")}
          </span>
        ) : null}
      </Link>
    </li>
  )

  return (
    // data-pulpit: the only screen where an appearance style's background may move (D67, Płynny gradient).
    <div data-pulpit className="min-h-screen bg-background text-foreground">
      <KafleIkonySymbole />
      {/* On a phone (< sm) the header is two lines: the name, then the icon row (labels stay for screen readers); the project name is in the project card right below. */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 text-small max-sm:gap-1 max-sm:py-2">
        <span className="flex flex-col">
          <span className="font-mono text-caption uppercase tracking-widest text-muted-foreground">
            {t("UI-PUL-INZYNIER-OFFGRID-PRO")}
          </span>
          <span className="max-sm:hidden">
            <ProjektWNawigacji rezerwujMiejsce className="w-fit rounded-md text-small font-medium hover:underline focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center" />
          </span>
        </span>
        <nav className="flex flex-wrap items-center gap-1 max-sm:w-full max-sm:flex-nowrap max-sm:justify-between">
          <Link
            href="/moduly/1"
            className={LINK_NAWIGACJI}
          >
            <IkonaKafla kafelId={1} className="mr-1 inline size-4 align-text-bottom max-sm:mr-0" />
            <Etykieta>{t("UI-PUL-LOKALIZACJA-TEREN")}</Etykieta>
          </Link>
          <Link
            href="/moduly/13"
            className={LINK_NAWIGACJI}
          >
            <IkonaKafla kafelId={13} className="mr-1 inline size-4 align-text-bottom max-sm:mr-0" />
            <Etykieta>{t("UI-PUL-TRYB-LIVE")}</Etykieta>
          </Link>
          <Link
            href="/perspektywy"
            className={LINK_NAWIGACJI}
          >
            <Ikona nazwa={IKONA.flask} className="mr-1 inline size-4 align-text-bottom max-sm:mr-0" />
            <Etykieta>{t("UI-PERSP-LINK")}</Etykieta>
          </Link>
          <Link
            href={USTAWIENIA_KAFEL.href}
            className={LINK_NAWIGACJI}
          >
            <IkonaKafla kafelId={USTAWIENIA_KAFEL.id} className="mr-1 inline size-4 align-text-bottom max-sm:mr-0" />
            <Etykieta>{t("UI-PUL-USTAWIENIA")}</Etykieta>
          </Link>
          <PrzypomnieniePrzegladowNaPulpicie poTerminie={poTerminie} />
          {poTerminie > 0 ? (
            <Link
              href="/kalkulatory/terminarz-przegladow"
              className="relative rounded-md px-1 py-1.5 text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:min-w-11 pointer-coarse:items-center pointer-coarse:justify-center"
              title={t("UI-PUL-PRZEGLADY-PO-TERMINIE", { n: poTerminie })}
              aria-label={t("UI-PUL-PRZEGLADY-PO-TERMINIE", { n: poTerminie })}
            >
              <Ikona nazwa={IKONA.bell} />
              <span aria-hidden="true" className="absolute -top-0.5 -right-0.5 min-w-4 rounded-full bg-werdykt-blad px-1 text-center text-caption leading-4 font-medium text-white tabular-nums">
                {poTerminie}
              </span>
            </Link>
          ) : (
            <span
              role="img"
              className="px-1 text-muted-foreground"
              title={t("UI-PUL-BRAK-POWIADOMIEN")}
              aria-label={t("UI-PUL-BRAK-POWIADOMIEN")}
            >
              <Ikona nazwa={IKONA.bell} />
            </span>
          )}
          <ThemeToggle />
        </nav>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 max-sm:py-4">
        <div className="mb-6 flex flex-col gap-1 max-sm:mb-4">
          <h1 className="text-display font-semibold">{t("UI-PUL-PULPIT")}</h1>
          <p className="text-small text-muted-foreground">
            {t("UI-PUL-MODULOW-WIDOCZNYCH", { length: widoczneKafle.length, length2: KAFLE.length })}{" "}
            <Link href={USTAWIENIA_KAFEL.href} className="underline decoration-muted-foreground/50 hover:decoration-foreground pointer-coarse:inline-block pointer-coarse:-my-3.5 pointer-coarse:py-3.5">
              {t("UI-PUL-SKONFIGURUJ-PULPIT")}
            </Link>
          </p>
        </div>

        <KartaProjektu />

        {widoczneKafle.length === 0 ? (
          <StanPusty tytul={t("UI-PUL-WSZYSTKIE-KAFLE-UKRYTE")}>
            <Link href={USTAWIENIA_KAFEL.href} className="underline">
              {t("UI-PUL-PRZYWROC-DOMYSLNE-USTAWIENIA")}
            </Link>
          </StanPusty>
        ) : (
          <>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">{kafleGlowne.map(renderKafel)}</ul>
            {kafleSieci.length > 0 ? (
              <>
                <div className="pulpit-separator" role="separator" />
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">{kafleSieci.map(renderKafel)}</ul>
              </>
            ) : null}
          </>
        )}
      </main>
    </div>
  )
}
