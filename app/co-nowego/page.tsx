"use client"

import { LinkPowrotu } from "@/components/ui/link-powrotu"
import { useLanguage, useTranslate } from "@/lib/i18n/language-context"
import { formatujDate } from "@/lib/i18n/liczby"
import { WYDANIA_APLIKACJI } from "@/lib/co-nowego"

/** "2026-12-25" → local noon, so the date shown never shifts a day with the user's time zone. */
const dataWydania = (iso: string) => new Date(`${iso}T12:00:00`)

/** "Co. Wpływ: x. Kiedy: y." → three parts (plain text); anything that does not fit the shape is shown whole. */
function rozbijPunkt(punkt: string): { co: string; wplyw: string; kiedy: string } | null {
  const m = /^(.+?)\. Wpływ: (.+?)\. Kiedy: (.+?)\.?$/.exec(punkt)
  return m ? { co: `${m[1]}.`, wplyw: `${m[2]}.`, kiedy: `${m[3]}.` } : null
}

export default function CoNowegoPage() {
  const t = useTranslate()
  const jezyk = useLanguage()

  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 p-6">
      <div>
        <LinkPowrotu href="/ustawienia">{t("UI-CN-USTAWIENIA")}</LinkPowrotu>
        <h1 className="mt-2 text-h1 font-semibold">{t("UI-CN-TYTUL")}</h1>
        <p className="mt-1 text-small text-muted-foreground">{t("UI-CN-OPIS")}</p>
        {jezyk !== "pl" ? <p className="mt-1 text-small text-muted-foreground">{t("UI-CN-TYLKO-PL")}</p> : null}
      </div>

      <ol className="flex flex-col gap-6">
        {WYDANIA_APLIKACJI.map((wydanie) => (
          <li key={wydanie.version} className="flex flex-col gap-2 rounded-md border p-4">
            <h2 className="text-h2 font-semibold">
              {t("UI-CN-WERSJA", { wersja: wydanie.version })}
              <span className="ml-2 text-small font-normal text-muted-foreground">{formatujDate(dataWydania(wydanie.date), jezyk)}</span>
            </h2>
            <ul className="flex list-disc flex-col gap-2 pl-5 text-small">
              {wydanie.points.map((punkt) => {
                const czesci = rozbijPunkt(punkt)
                if (!czesci) return <li key={punkt}>{punkt}</li>
                return (
                  <li key={punkt}>
                    <span className="font-medium">{czesci.co}</span>
                    <span className="mt-0.5 block text-muted-foreground">
                      {t("UI-CN-WPLYW")}: {czesci.wplyw}
                    </span>
                    <span className="mt-0.5 block text-muted-foreground">
                      {t("UI-CN-KIEDY")}: {czesci.kiedy}
                    </span>
                  </li>
                )
              })}
            </ul>
          </li>
        ))}
      </ol>
    </main>
  )
}
