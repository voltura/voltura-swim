import { createHash } from "node:crypto";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

export const egtvedId = "dk-egtved-svoemmehal";
export const egtvedUrl = "https://egtvedimc.dk/faciliteter/svoemmehal";
const files = [
  ["Svømmetider vinter 2025 (2).png", "Sv%C3%B8mmetider%20vinter%202025%20%282%29.png", "d42ade3e88b803d0e8697a1759cf53034cc0fc6271dbd16ec7bd72ad314938b3"],
  ["Åbningstider juleferie.png", "%C3%85bningstider%20juleferie.png", "ede0b20e9641a6ab3bd7c81663c21454ac968e0d132907fec2529c10777873f1"],
];
const urls = files.map(([, path]) => "https://egtvedimc.dk/onewebmedia/" + path);
const notBefore = "2026-12-10";
const notAfter = "2027-01-10";
const observed = [
  [[375,480]], [[375,480],[900,990],[1200,1290]], [[375,480]], [[375,480],[1170,1260]],
  [[375,480],[930,1080]], [[600,900]], [[600,900]],
];
const dated = {
  "2026-12-21": [420,600], "2026-12-22": [420,600], "2026-12-23": [], "2026-12-24": [], "2026-12-25": [],
  "2026-12-26": [], "2026-12-27": [600,900], "2026-12-28": [600,900], "2026-12-29": [600,900],
  "2026-12-30": [], "2026-12-31": [], "2027-01-01": [], "2027-01-02": [600,900], "2027-01-03": [600,900],
};
const norm = value => value.replace(/\s+/gu, " ").trim();

export async function fetchEgtvedPosters({ fetchImpl = globalThis.fetch } = {}) {
  const buffers = [];
  for (const url of urls) {
    const response = await fetchSourceResponse(url, { signal: AbortSignal.timeout(12000) },
      (destination, options) => fetchImpl(destination.href, options));
    if (!response.ok || !/^image\/png\b/iu.test(response.headers.get("content-type") ?? "")) {
      await response.body?.cancel();
      throw Error("Egtved timetable image is unavailable");
    }
    buffers.push(await readSourceResponse(response, "bytes"));
  }
  return buffers;
}

export function parseEgtvedPool(html, source, id, posters = []) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(source.checkedAt));
  const $ = load(html);
  const links = $("img[src]").toArray().flatMap(node => {
    try {
      const url = new URL($(node).attr("src"), egtvedUrl);
      if (url.hostname !== "egtvedimc.dk" && (url.hostname !== "impro.usercontent.one" ||
          !url.pathname.includes("/domain/egtvedimc.dk/media/egtvedimc.dk/"))) return [];
      return [decodeURIComponent(url.pathname)];
    } catch { return []; }
  });
  const instructions = $("p,li").toArray().map(node => norm($(node).text()));
  const ticketRule = instructions.some(line => /dagsbillet|dagsbilletter/iu.test(line) && /café|cafe/iu.test(line));
  if (id !== egtvedId || source.url !== egtvedUrl || today < notBefore || today > notAfter || !ticketRule ||
      files.some(([file, , sha], i) => !links.some(path => path.endsWith("/onewebmedia/" + file)) ||
        !posters[i] || createHash("sha256").update(posters[i]).digest("hex") !== sha)) {
    throw Error("Egtved posted hours or ticket conditions need review");
  }
  const span = ([start,end]) => ({ start, end });
  return { hours: [{ label: "Offentlig svømning", kind: "swim", week: observed.map(day => day.map(span)),
    validFrom: notBefore, validTo: notAfter, notes: ["Dagsbilletter sælges i caféen. Tjek caféens åbningstid."],
    source: { ...source, url: urls[0] } }],
    exceptions: Object.entries(dated).map(([day, value]) => ({ from: day, to: day, kind: "swim",
      intervals: value.length ? [span(value)] : [] })),
  };
}
