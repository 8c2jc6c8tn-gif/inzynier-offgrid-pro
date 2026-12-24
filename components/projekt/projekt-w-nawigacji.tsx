"use client"

import Link from "next/link"
import { useTranslate } from "@/lib/i18n/language-context"
import { useAktywnyProjekt, useListaProjektow } from "@/lib/projekt/use-projekt"
import { nazwaProjektu } from "./nazwa-projektu"

/**
 * „Project: Name” — which project the screen works on; leads to the project list. Nothing until the list is known.
 * `rezerwujMiejsce`: until the list is read (server HTML, first client render) an empty line of the same height is
 * kept, so the dashboard header does not jump down when the name appears (CLS 0.42 on a slow phone, perf review 24.12.2026).
 */
export function ProjektWNawigacji({ className, rezerwujMiejsce = false }: { className?: string; rezerwujMiejsce?: boolean }) {
  const t = useTranslate()
  const lista = useListaProjektow()
  const projekt = useAktywnyProjekt()
  if (!lista) return rezerwujMiejsce ? <span aria-hidden="true" className="block h-[1.45em] text-small pointer-coarse:h-11" /> : null
  if (!projekt) return null
  return (
    <Link href="/projekty" className={className ?? "inline-flex w-fit items-center text-xs text-muted-foreground hover:text-foreground hover:underline pointer-coarse:min-h-11"}>
      {t("UI-PRJ-NAW-PROJEKT", { nazwa: nazwaProjektu(projekt, lista, t) })}
    </Link>
  )
}
