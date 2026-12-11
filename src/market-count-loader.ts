// Deduplicate across chooser renders. A failed lookup keeps the built-in
// label and becomes eligible for another attempt after a short cooldown.
export function marketCountLoader(load: (market: string) => Promise<number | undefined>, now = Date.now) {
  const requests = new Map<string, { promise: Promise<number | undefined>; expires: number }>();
  const waiting: Array<() => void> = [];
  let active = 0;
  async function run(market: string) {
    if (active >= 2) await new Promise<void>(resolve => waiting.push(resolve));
    else active++;
    try { return await load(market); }
    catch { return undefined; }
    finally {
      const next = waiting.shift();
      if (next) next();
      else active--;
    }
  }
  return (market: string) => {
    const cached = requests.get(market);
    if (cached && cached.expires > now()) return cached.promise;
    const record = { promise: run(market), expires: Infinity };
    requests.set(market, record);
    void record.promise.then(count => { record.expires = now() + (count === undefined ? 60_000 : 300_000); });
    return record.promise;
  };
}
