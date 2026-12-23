"use client"

/**
 * „The rates in the app were valid until…” — on every grid screen once the validity of `rozliczenia-pl-2026` has passed.
 * The bill and tariff screens warn from the calculator only when the user picks a later year; screens that always compute with
 * the file's own year would otherwise show old rates without a word.
 */
import { useSyncExternalStore } from "react"
import { czyPoWaznosci, DANE_ROZLICZEN } from "@/lib/core/dane/rozliczenia-pl-2026"
import { useTranslate } from "@/lib/i18n/language-context"

const bezSubskrypcji = () => () => {}
const poWaznosciKlient = () => czyPoWaznosci(new Date().toISOString().slice(0, 10))
const poWaznosciSerwer = () => false

export function StawkiPoWaznosci() {
  const t = useTranslate()
  const poWaznosci = useSyncExternalStore(bezSubskrypcji, poWaznosciKlient, poWaznosciSerwer)
  if (!poWaznosci) return null
  return (
    <p role="note" className="rounded-md border border-werdykt-uwaga-border bg-werdykt-uwaga/10 px-3 py-2 text-small">
      {t("SIEC-STAWKI-PO-WAZNOSCI", { waznoscDo: DANE_ROZLICZEN.waznoscDo })}
    </p>
  )
}
