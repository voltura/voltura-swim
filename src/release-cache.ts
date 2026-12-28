// IDs sort chronologically only when the time is a real UTC instant.
export function validReleaseId(id: unknown): id is string {
  if (typeof id !== "string" || !/^\d{8}T\d{9}Z$/u.test(id)) return false;
  const stamp = id.replace(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)(\d{3})Z$/u, "$1-$2-$3T$4:$5:$6.$7Z");
  return Number.isFinite(Date.parse(stamp)) && new Date(stamp).toISOString() === stamp;
}

// Each immutable catalogue is a single cache entry. A slow tab can only
// retire entries older than a catalogue it has already finished storing.
export async function saveRelease(storage: Cache, root: string, id: string, response: Response, decode?: (response: Response) => Promise<unknown>) {
  const prefix = root + "releases/";
  await storage.put(prefix + id + "/catalog.v1.json", response);
  const keys = await storage.keys();
  let newest = keys.map(key => catalogueId(key.url, prefix)).filter(Boolean).sort().at(-1);
  // A later key may be unreadable. Never evict the successful write based on its name alone.
  if (decode && newest && newest > id) newest = (await cachedRelease(storage, root, decode))?.id ?? id;
  for (const key of keys) {
    if (!key.url.startsWith(prefix)) continue;
    const release = key.url.slice(prefix.length).split("/")[0];
    if (newest && /^\d{8}T\d{9}Z$/u.test(release) && release < newest) await storage.delete(key);
  }
}

function catalogueId(url: string, prefix: string) {
  const id = url.startsWith(prefix) ? /^(\d{8}T\d{9}Z)\/catalog\.v1\.json$/u.exec(url.slice(prefix.length))?.[1] : undefined;
  return validReleaseId(id) ? id : undefined;
}

export async function saveDictionary(storage: Cache, root: string, id: string, url: string, response: Response,
  decode: (response: Response) => Promise<unknown>) {
  await storage.put(url, response);
  // A slower translation request can finish after a different tab has retired its catalogue.
  const keys = await storage.keys();
  if (!keys.some(key => (catalogueId(key.url, root + "releases/") ?? "") > id)) return;
  // A damaged successor can leave this release as the only usable offline copy.
  const newest = await cachedRelease(storage, root, decode);
  if (newest && newest.id > id) await storage.delete(url);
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
