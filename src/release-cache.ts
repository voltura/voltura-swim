// Each immutable catalogue is a single cache entry. A slow tab can only
// retire entries older than a catalogue it has already finished storing.
export async function saveRelease(storage: Cache, root: string, id: string, response: Response) {
  const prefix = root + "releases/";
  await storage.put(prefix + id + "/catalog.v1.json", response);
  const keys = await storage.keys();
  const newest = keys.map(key => catalogueId(key.url, prefix)).filter(Boolean).sort().at(-1);
  for (const key of keys) {
    if (!key.url.startsWith(prefix)) continue;
    const release = key.url.slice(prefix.length).split("/")[0];
    if (newest && /^\d{8}T\d{9}Z$/u.test(release) && release < newest) await storage.delete(key);
  }
}

function catalogueId(url: string, prefix: string) {
  return url.startsWith(prefix) ? /^(\d{8}T\d{9}Z)\/catalog\.v1\.json$/u.exec(url.slice(prefix.length))?.[1] : undefined;
}

export async function cachedRelease<T>(storage: Cache, root: string, decode: (response: Response) => Promise<T>) {
  const prefix = root + "releases/";
  const examined = new Set<string>();
  // A concurrent tab can retire a key between keys() and match().
  for (let attempt = 0; attempt < 2; attempt++) {
    const ids = (await storage.keys()).flatMap(key => catalogueId(key.url, prefix) ?? []).sort().reverse();
    if (!ids.length) return;
    for (const id of ids) {
      if (examined.has(id)) continue;
      const response = await storage.match(prefix + id + "/catalog.v1.json").catch(() => undefined);
      if (!response) continue;
      examined.add(id);
      try { return { id, data: await decode(response) }; }
      catch { /* Continue to the next release if the cached response cannot be decoded. */ }
    }
  }
}
