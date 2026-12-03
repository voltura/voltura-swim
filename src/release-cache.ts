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

export async function cachedRelease(storage: Cache, root: string) {
  const prefix = root + "releases/";
  // A concurrent tab can retire a key between keys() and match().
  for (let attempt = 0; attempt < 2; attempt++) {
    const ids = (await storage.keys()).flatMap(key => catalogueId(key.url, prefix) ?? []).sort().reverse();
    if (!ids.length) return;
    for (const id of ids) {
      const response = await storage.match(prefix + id + "/catalog.v1.json");
      if (response) return { id, response };
    }
  }
}
