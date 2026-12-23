import { act, cleanup, renderHook, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

// In-memory IndexedDB stand-in (the real adapter needs a browser).
const magazyn = new Map<string, unknown>()
const nieczytelne = new Set<string>()
vi.mock("@/lib/adapters/indexeddb-storage-adapter", () => ({
  indexedDbStorageAdapter: {
    getItem: async (k: string) => {
      if (nieczytelne.has(k)) throw new Error("read failed")
      return magazyn.has(k) ? structuredClone(magazyn.get(k)) : null
    },
    setItem: async (k: string, v: unknown) => void magazyn.set(k, structuredClone(v)),
    removeItem: async (k: string) => void magazyn.delete(k),
    listKeys: async (p: string) => [...magazyn.keys()].filter((k) => k.startsWith(p)),
  },
}))

import { usePersistedDraft, useOdczytDraftu } from "@/lib/adapters/use-persisted-draft"
import { _resetMagazynuWartosci, zapiszWartosci } from "../magazyn-wartosci"
import { KLUCZ_LISTY_PROJEKTOW, zapiszListe } from "../projekty"

type Stan = { napiecieV: string; inne: string }
const POCZ: Stan = { napiecieV: "", inne: "" }

beforeEach(() => {
  magazyn.clear()
  nieczytelne.clear()
  _resetMagazynuWartosci()
  window.localStorage.removeItem(KLUCZ_LISTY_PROJEKTOW)
  window.localStorage.removeItem("offgrid.waluta.v1")
  window.localStorage.removeItem("offgrid.kursy.v1")
})
afterEach(cleanup)

describe("usePersistedDraft — leaving the screen (audit 3.1)", () => {
  it("a change typed less than 0.5 s before the screen closes is written anyway", async () => {
    const { result, unmount } = renderHook(() => usePersistedDraft<Stan>("ekran-a", POCZ))
    await waitFor(() => expect(result.current[3]).toBe(true))
    act(() => result.current[1]((p) => ({ ...p, inne: "42" })))
    unmount()
    await waitFor(() => expect(magazyn.get("offgrid.draft.ekran-a")).toEqual({ napiecieV: "", inne: "42" }))
  })
})

describe("usePersistedDraft — filled from the project", () => {
  it("an empty linked field shows the project value; an own value is kept and offered for saving", async () => {
    await zapiszWartosci("p1", { napiecieUkladuV: "24" }, "napiecie-systemowe")
    const { result } = renderHook(() => usePersistedDraft<Stan>("ekran-b", POCZ, { projekt: { napiecieV: "napiecieUkladuV" } }))
    await waitFor(() => expect(result.current[0].napiecieV).toBe("24"))
    expect(result.current[4].pole("napiecieV")?.status.rodzaj).toBe("projekt")
    act(() => result.current[1]((p) => ({ ...p, napiecieV: "48" })))
    expect(result.current[4].pole("napiecieV")?.status).toEqual({ rodzaj: "wlasna", wProjekcie: "24" })
    // A later project change (saved on another screen) does not overwrite the own value…
    await act(() => zapiszWartosci("p1", { napiecieUkladuV: "12" }, "inny"))
    expect(result.current[0].napiecieV).toBe("48")
    // …and ↺ brings the project value back.
    act(() => result.current[4].pole("napiecieV")!.przywroc())
    expect(result.current[0].napiecieV).toBe("12")
  })

  it("switching the project loads that project's draft (an empty project starts from the initial state)", async () => {
    magazyn.set("offgrid.draft.ekran-c", { napiecieV: "", inne: "z projektu 1" })
    const { result } = renderHook(() => usePersistedDraft<Stan>("ekran-c", POCZ))
    await waitFor(() => expect(result.current[0].inne).toBe("z projektu 1"))
    act(() => zapiszListe({ aktywnyId: "p2", projekty: [{ id: "p1", nazwa: "", utworzonoIso: "", kraj: "PL" }, { id: "p2", nazwa: "B", utworzonoIso: "", kraj: "PL" }] }))
    await waitFor(() => expect(result.current[0].inne).toBe(""))
    act(() => result.current[1]((p) => ({ ...p, inne: "projekt 2" })))
    await waitFor(() => expect(magazyn.get("offgrid.p.p2.draft.ekran-c")).toEqual({ napiecieV: "", inne: "projekt 2" }))
    expect(magazyn.get("offgrid.draft.ekran-c")).toEqual({ napiecieV: "", inne: "z projektu 1" })
  })
})

describe("usePersistedDraft — audit 23.12.2026", () => {
  it("an own value cleared later is filled from the project again on the next visit", async () => {
    const opcje = { projekt: { napiecieV: "napiecieUkladuV" as const } }
    await zapiszWartosci("p1", { napiecieUkladuV: "24" }, "napiecie-systemowe")
    magazyn.set("offgrid.draft.ekran-e", { napiecieV: "48", inne: "" })
    magazyn.set("offgrid.draftprojekt.ekran-e", { napiecieV: "wlasna" })
    const a = renderHook(() => usePersistedDraft<Stan>("ekran-e", POCZ, opcje))
    await waitFor(() => expect(a.result.current[0].napiecieV).toBe("48"))
    act(() => a.result.current[1]((p) => ({ ...p, napiecieV: "" })))
    a.unmount()
    await waitFor(() => expect(magazyn.get("offgrid.draftprojekt.ekran-e")).toEqual({}))
    const b = renderHook(() => usePersistedDraft<Stan>("ekran-e", POCZ, opcje))
    await waitFor(() => expect(b.result.current[0].napiecieV).toBe("24"))
  })

  it("a failed read after switching the project shows an empty form, and does not erase the unreadable draft", async () => {
    magazyn.set("offgrid.draft.ekran-f", { napiecieV: "", inne: "z projektu 1" })
    magazyn.set("offgrid.p.p2.draft.ekran-f", { napiecieV: "", inne: "z projektu 2" })
    nieczytelne.add("offgrid.p.p2.draft.ekran-f")
    const { result, unmount } = renderHook(() => usePersistedDraft<Stan>("ekran-f", POCZ))
    await waitFor(() => expect(result.current[0].inne).toBe("z projektu 1"))
    act(() => zapiszListe({ aktywnyId: "p2", projekty: [{ id: "p1", nazwa: "", utworzonoIso: "", kraj: "PL" }, { id: "p2", nazwa: "B", utworzonoIso: "", kraj: "PL" }] }))
    await waitFor(() => expect(result.current[0].inne).toBe(""))
    await waitFor(() => expect(result.current[3]).toBe(true))
    unmount()
    await new Promise((r) => setTimeout(r, 20))
    expect(magazyn.get("offgrid.p.p2.draft.ekran-f")).toEqual({ napiecieV: "", inne: "z projektu 2" })
  })
})

describe("useOdczytDraftu — amounts of another screen (audit 3.2)", () => {
  it("an amount saved in EUR is converted to PLN for a Polish-market reader", async () => {
    magazyn.set("offgrid.draft.oplacalnosc-magazynu", { cenaBateriiZl: "1000", inne: "x" })
    magazyn.set("offgrid.draftwaluta.oplacalnosc-magazynu", { kod: "EUR", kurs: 0.25, dataEcb: null, reczny: true, narzutProc: 0 })
    // 3.55.0: the amount keeps its currency (EUR, from the old marker) and is converted at the current rate (0.25 EUR per PLN).
    window.localStorage.setItem("offgrid.kursy.v1", JSON.stringify({ pobranoMs: Date.now(), dataEcb: "2026-11-23", kursy: { EUR: 0.25 } }))
    const { result } = renderHook(() => useOdczytDraftu<{ cenaBateriiZl: string }>("oplacalnosc-magazynu", { kwoty: ["cenaBateriiZl"], waluta: "pln" }))
    await waitFor(() => expect(result.current.wczytano).toBe(true))
    expect(result.current.dane?.cenaBateriiZl).toBe("4000")
  })
})

describe("usePersistedDraft — the quiet bar", () => {
  it("a value typed into a linked field that the project does not have yet is offered for saving", async () => {
    const { wpisyPaska } = await import("../pasek")
    const { result } = renderHook(() => usePersistedDraft<Stan>("ekran-d", POCZ, { projekt: { napiecieV: "napiecieUkladuV" } }))
    await waitFor(() => expect(result.current[3]).toBe(true))
    act(() => result.current[1]((p) => ({ ...p, napiecieV: "24" })))
    await waitFor(() => expect(wpisyPaska().flatMap((w) => w.kandydaci)).toEqual([{ wielkosc: "napiecieUkladuV", wartosc: "24", wProjekcie: null, pole: "napiecieV" }]))
    await act(() => wpisyPaska()[0]!.zapisz())
    await waitFor(() => expect(wpisyPaska()).toEqual([]))
    expect(result.current[4].pole("napiecieV")?.status.rodzaj).toBe("projekt")
  })
})

describe("useOdczytDraftu — another screen's draft seen with the project values (M14)", () => {
  const opcje = { projekt: { mapa: { moc: "mocPvKwp" as const }, poczatkowy: { moc: "", inne: "" } } }

  it("a never-opened owner screen still gives the project value; nothing in the project = no data", async () => {
    const pusty = renderHook(() => useOdczytDraftu<{ moc: string; inne: string }>("siec-pv-dom", opcje))
    await waitFor(() => expect(pusty.result.current.wczytano).toBe(true))
    expect(pusty.result.current.dane).toBeNull()
    pusty.unmount()
    await zapiszWartosci("p1", { mocPvKwp: "5.5" }, "liczba-paneli")
    const { result } = renderHook(() => useOdczytDraftu<{ moc: string; inne: string }>("siec-pv-dom", opcje))
    await waitFor(() => expect(result.current.dane).toEqual({ moc: "5.5", inne: "" }))
  })

  it("an own value typed on the owner screen wins over the project", async () => {
    await zapiszWartosci("p1", { mocPvKwp: "5.5" }, "liczba-paneli")
    magazyn.set("offgrid.draft.siec-pv-firma", { moc: "8", inne: "x" })
    magazyn.set("offgrid.draftprojekt.siec-pv-firma", { moc: "wlasna" })
    const { result } = renderHook(() => useOdczytDraftu<{ moc: string; inne: string }>("siec-pv-firma", opcje))
    await waitFor(() => expect(result.current.dane).toEqual({ moc: "8", inne: "x" }))
  })
})

describe("official amounts follow the project's country (owner decision 25.11.2026)", () => {
  it("Poland: nothing changes; Germany: the official amount is in EUR, fixed, and converted to PLN for the calculator", async () => {
    window.localStorage.setItem("offgrid.kursy.v1", JSON.stringify({ pobranoMs: Date.now(), dataEcb: "2026-11-23", kursy: { EUR: 0.25 } }))
    type S = { stawka: string }
    const opcje = { kwotyKraju: ["stawka"], obliczeniaWPln: true }
    const pl = renderHook(() => usePersistedDraft<S>("ekran-kraj", { stawka: "" }, opcje))
    await waitFor(() => expect(pl.result.current[3]).toBe(true))
    act(() => pl.result.current[1]({ stawka: "1" }))
    expect(pl.result.current[2].pole("stawka")).toMatchObject({ kod: "PLN", stala: true })
    expect(pl.result.current[2].stanRoboczy.stawka).toBe("1")
    pl.unmount()
    act(() => zapiszListe({ aktywnyId: "p1", projekty: [{ id: "p1", nazwa: "", utworzonoIso: "", kraj: "DE" }] }))
    const de = renderHook(() => usePersistedDraft<S>("ekran-kraj", { stawka: "" }, opcje))
    await waitFor(() => expect(de.result.current[0].stawka).toBe("1"))
    expect(de.result.current[2].pole("stawka")).toMatchObject({ kod: "EUR", stala: true })
    expect(de.result.current[2].stanRoboczy.stawka).toBe("4")
    de.result.current[2].pole("stawka").ustaw("USD")
    expect(de.result.current[2].pole("stawka").kod).toBe("EUR")
  })
})
