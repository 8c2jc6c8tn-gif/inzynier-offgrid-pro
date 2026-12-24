import type { ReactNode } from "react"
import { NawigacjaEkranu } from "@/components/nawigacja-ekranu"
import { StanLadowania } from "@/components/ui/stany"
import { NaglowekEkranu } from "@/components/wzorce/naglowek-ekranu"
import type { EkranPomocy } from "@/lib/i18n/pomoc"

/**
 * Ekran czekający na dane zapisane na urządzeniu (projekt, lokalizacja, szkic): nawigacja, tytuł z „i” i opis są
 * w HTML z serwera od razu, a szkielet zajmuje tylko miejsce treści. Wcześniej ekrany zwracały sam szkielet i pierwszy tekst
 * pojawiał się dopiero po pobraniu i hydratacji całego JS (ok. 5 s na wolnym telefonie zamiast ok. 0,8 s; przegląd
 * wydajności 24.12.2026). Układ (`<main>`) ma być identyczny jak po wczytaniu, żeby nic nie przeskakiwało.
 */
export function EkranWczytuje({
  href,
  tytul,
  ekran,
  parametry,
  szerokosc = "max-w-2xl",
  children,
}: {
  /** Ten sam `href` co w `NawigacjaEkranu` właściwego ekranu. */
  href: string
  tytul: string
  ekran?: EkranPomocy
  parametry?: Record<string, string | number>
  /** Klasa szerokości `<main>` właściwego ekranu. */
  szerokosc?: string
  /** Opis pod tytułem — ten sam co we właściwym ekranie. */
  children?: ReactNode
}) {
  return (
    <main className={`mx-auto flex ${szerokosc} flex-col gap-6 p-6`}>
      <NawigacjaEkranu href={href} />
      <NaglowekEkranu tytul={tytul} ekran={ekran} parametry={parametry}>
        {children}
      </NaglowekEkranu>
      <StanLadowania linie={6} />
    </main>
  )
}
