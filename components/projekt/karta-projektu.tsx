"use client"

/**
 * „My project” card on the dashboard (owner decision 24.11.2026): the open project's name and its key numbers, missing ones as
 * „—”, with a link to the project list and comparison. Read-only — numbers get into the project from the screens' save bar.
 */
import Link from "next/link"
import { useFormatLiczby, useTranslate } from "@/lib/i18n/language-context"
import { useAktywnyProjekt, useListaProjektow, useWartosciProjektu } from "@/lib/projekt/use-projekt"
import { WIELKOSCI, type WielkoscId } from "@/lib/projekt/wielkosci"
import { nazwaProjektu } from "./nazwa-projektu"

const KLUCZOWE: WielkoscId[] = ["zapotrzebowanieDoboweKwh", "mocPvKwp", "pojemnoscUzytecznaKwh", "napiecieUkladuV", "mocFalownikaW", "temperaturaMinC"]

export function KartaProjektu() {
  const t = useTranslate()
  const f = useFormatLiczby()
  const lista = useListaProjektow()
  const projekt = useAktywnyProjekt()
  const wartosci = useWartosciProjektu(projekt?.id ?? null)
  // Until the list is read (server HTML, first client render) the card keeps its exact size with empty lines, so the tiles
  // below do not jump down by ~280 px when it appears (CLS 0.24 on a slow phone, perf review 24.12.2026).
  if (!lista) return <KartaProjektuRezerwa />
  if (!projekt) return null
  return (
    <section aria-label={t("UI-PRJ-KARTA-TYTUL")} data-karta className="mb-6 flex flex-col gap-3 rounded-lg border p-4 max-sm:mb-4 max-sm:gap-2 max-sm:p-3">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 max-sm:gap-y-0">
        <h2 className="mr-auto text-h3 font-semibold">
          {t("UI-PRJ-KARTA-TYTUL")}: {nazwaProjektu(projekt, lista, t)}
        </h2>
        <Link href="/projekty" className="text-small underline decoration-muted-foreground/50 hover:decoration-foreground pointer-coarse:-my-3.5 pointer-coarse:py-3.5">
          {t("UI-PRJ-KARTA-LINK")}
        </Link>
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 max-sm:gap-y-1.5 sm:grid-cols-3">
        {KLUCZOWE.map((id) => {
          const v = wartosci?.[id]?.v
          return (
            <div key={id} className="flex flex-col">
              <dt className="text-caption text-muted-foreground">{t(WIELKOSCI[id].etykieta)}</dt>
              <dd className="font-medium tabular-nums">{v === undefined ? "—" : `${f(Number(v), { maximumFractionDigits: 3 })} ${WIELKOSCI[id].jednostka}`.trim()}</dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}

/** Same structure and text styles as the card, filled with non-breaking spaces: only the height matters. */
const PUSTA_LINIA = "\u00a0"

function KartaProjektuRezerwa() {
  return (
    <div aria-hidden="true" className="mb-6 flex flex-col gap-3 rounded-lg border p-4 max-sm:mb-4 max-sm:gap-2 max-sm:p-3">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 max-sm:gap-y-0">
        <span className="mr-auto text-h3 font-semibold">{PUSTA_LINIA}</span>
        <span className="text-small pointer-coarse:-my-3.5 pointer-coarse:py-3.5">{PUSTA_LINIA}</span>
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 max-sm:gap-y-1.5 sm:grid-cols-3">
        {KLUCZOWE.map((id) => (
          <div key={id} className="flex flex-col">
            <dt className="text-caption">{PUSTA_LINIA}</dt>
            <dd className="font-medium">{PUSTA_LINIA}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
