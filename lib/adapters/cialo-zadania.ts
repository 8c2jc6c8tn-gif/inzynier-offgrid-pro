/** Reads a request body up to `maks` bytes; `null` when it is larger (standard 7.4: the real size, not the declared one). */
export async function wczytajCialoZLimitem(request: Request, maks: number): Promise<Uint8Array<ArrayBuffer> | null> {
  if (Number(request.headers.get("content-length") ?? 0) > maks) return null
  if (!request.body) return new Uint8Array(0)
  const czytnik = request.body.getReader()
  const czesci: Uint8Array[] = []
  let razem = 0
  for (;;) {
    const { done, value } = await czytnik.read()
    if (done) break
    razem += value.byteLength
    if (razem > maks) {
      await czytnik.cancel()
      return null
    }
    czesci.push(value)
  }
  const calosc = new Uint8Array(razem)
  let i = 0
  for (const c of czesci) {
    calosc.set(c, i)
    i += c.byteLength
  }
  return calosc
}
