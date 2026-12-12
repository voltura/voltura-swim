// Independent sample, with no access to the publisher or its private history.
import { readFile } from "node:fs/promises";
import { get } from "node:https";
import { BlockList, isIP } from "node:net";
import { lookup } from "node:dns";

const blocked = new BlockList();
for (const subnet of ["0.0.0.0/8","10.0.0.0/8","100.64.0.0/10","127.0.0.0/8","169.254.0.0/16",
  "172.16.0.0/12","192.0.0.0/24","192.0.2.0/24","192.88.99.0/24","192.168.0.0/16",
  "198.18.0.0/15","198.51.100.0/24","203.0.113.0/24","224.0.0.0/3"]) {
  const [address, bits] = subnet.split("/");
  blocked.addSubnet(address, Number(bits));
}
export function publicIPv4(address) {
  return isIP(address) === 4 && !blocked.check(address);
}

export function publicUrl(value) {
  const url = new URL(value);
  if (url.protocol !== "https:" || url.port || url.username || url.password || url.search ||
      !url.hostname.includes(".") || isIP(url.hostname) || url.hostname.endsWith(".") ||
      /\.(?:internal|local|localhost|home|lan|arpa)$/iu.test(url.hostname) || url.href.length > 2048)
    throw Error("Expected public HTTPS on port 443 without credentials or query");
  url.hash = "";
  return url;
}

// Pin the validated IPv4 result on the actual socket, including after a redirect.
// Zero limit checks only the status, using GET (some operators reject HEAD).
export function download(value, limit = 0) {
  const url = publicUrl(value);
  return new Promise((resolve, reject) => {
    const req = get(url, {
      family: 4, agent: false, signal: AbortSignal.timeout(12_000),
      headers: { "User-Agent": "VolturaSwim/1.0 (+https://github.com/voltura/voltura-swim)" },
      lookup(host, _, done) {
        lookup(host, { family: 4 }, (err, ip) => {
          if (err || !publicIPv4(ip)) return done(err ?? Error("Non-public address refused"));
          done(null, ip, 4);
        });
      }
    }, res => {
      const result = { status:res.statusCode, location:res.headers.location };
      res.on("error", reject);
      if (!limit || result.status !== 200) {
        resolve(result);
        res.destroy();
        return;
      }
      const chunks = [];
      let size = 0;
      res.on("data", chunk => {
        size += chunk.length;
        if (size > limit) res.destroy(Error("Document too large"));
        else chunks.push(chunk);
      });
      res.on("end", () => resolve({ ...result, bytes:Buffer.concat(chunks) }));
    });
    req.on("error", reject);
  });
}

export function sample(facilities, day, used = new Set()) {
  const entries = [];
  for (const { id, sections } of facilities) for (const { website } of sections) {
    try { entries.push({ facility:id, url:publicUrl(website) }); } catch { /* unsuitable target */ }
  }
  const chosen = [];
  for (let i=0; i<entries.length && chosen.length<3; i++) {
    const { facility, url } = entries[(day * 3 + i) % entries.length];
    if (used.has(url.hostname)) continue;
    used.add(url.hostname);
    chosen.push({ facility, url:url.href });
  }
  return chosen;
}

async function audit() {
  const day = Math.floor(Date.now()/86400000);
  const used = new Set();
  for (const market of ["ax", "dk", "fi", "is", "no", "se"]) {
    const folder = market === "se" ? "data" : "pilots/" + market;
    const { facilities } = JSON.parse(await readFile(new URL("../public/" + folder + "/catalog.v1.json", import.meta.url)));
    for (const entry of sample(facilities, day, used)) {
      let outcome;
      try {
        const { status, location } = await download(entry.url);
        outcome = { status };
        if (location && status >= 300 && status < 400) {
          outcome.redirect = true;
          // Never emit signed parameters or credentials from redirect targets to public logs.
          try { outcome.destination = publicUrl(new URL(location, entry.url)).origin; } catch { /* withheld */ }
        }
      } catch (error) {
        outcome = { error:error.code ?? error.name };
      }
      console.log(JSON.stringify({ market, ...entry, ...outcome }));
      if (outcome.status !== 200) console.log("::warning::Review the preceding source result from " + market);
    }
  }
}
if (import.meta.main) await audit();
