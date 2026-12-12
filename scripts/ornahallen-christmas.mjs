
import { createHash } from "node:crypto";
import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { heading } from "./swedish-timetable.mjs";

export const ornahallenId = "ornahallens-halsocenter";
const primary = "https://www.hylte.se/uppleva-och-gora/ornahallens-halsocenter/kontakt-och-oppettider";
const poster = "https://www.hylte.se/images/18.2924d86a1a22b7cc1fd5746/1796291255623/%C3%84ndrade%20%C3%B6ppettider%20i%20jul%20(1920%20x%201080%20px)%20(2).png";
const first = "2026-12-22", last = "2027-01-06";
const closed = ["2026-12-28", "2027-01-04"];
const lapOnly = ["2026-12-22", "2026-12-29"];
const sha256 = "40a8b5102aa157ea505cd8eb8b3acedee6d546373492e734dd0400a2ef32ffb9";

export async function refreshOrnahallenChristmas(section, prior, openingHtml, fetchOfficial, trySource, stamp, today) {
  if (section.id !== ornahallenId || today > last || section.sources.hours.url !== primary) return;
  const $ = load(openingHtml);
  const title = $("main h1");
  const canonical = $("link[rel=canonical]");
  const image = $("main div.sv-image-portlet#svid12_2924d86a1a22b7cc1fd5748 > img[src]");
  if (title.length !== 1 || normal(title.text()) !== "Kontakt och öppettider" ||
    canonical.length !== 1 || canonical.attr("href") !== primary) return;

  const normalized = image.length === 1 && URL.parse(image.attr("src"), primary)?.href;
  const exactTerm = heading($, "^Öppettider .*terminen").length &&
    section.hours.some(group => group.kind === "swim" && group.label === "Simhall" && group.validTo === "2026-12-21");
  const previous = prior?.sources.status?.url === poster ? prior.sources.status : undefined;
  const verified = normalized === poster && (exactTerm || previous) && await trySource(poster, async () => {
    const bytes = await fetchOfficial(poster, "bytes");
    return createHash("sha256").update(bytes).digest("hex") === sha256;
  });
  const retained = !verified && previous;
  if (!verified && !retained) return;

  const roles = [["swim", "Simhall"], ["entry", "Reception"]];
  for (const [kind, label] of roles) {
    if (!section.hours.some(group => group.kind === kind && group.label === label)) return;
  }
  for (const date of closed) {
    for (const [kind, label] of roles) {
      const match = row => row.kind === kind && row.label === label && row.from === date && row.to === date;
      if (retained && !prior.exceptions.some(row => match(row) && row.intervals?.length === 0)) continue;
      const current = section.exceptions.filter(match);
      if (current.some(row => row.unconfirmed || row.intervals?.length)) {
        // Both sources are official. An explicit opening that conflicts with the poster is not a verified closure.
        section.exceptions = section.exceptions.filter(row => !match(row));
        section.exceptions.push({ from: date, to: date, kind, label, unconfirmed: true });
      } else if (!current.length) section.exceptions.push({ from: date, to: date, kind, label, intervals: [] });
    }
  }
  for (const row of section.exceptions) {
    if (row.label !== "Simhall" || row.kind !== "swim" || row.from !== row.to || !lapOnly.includes(row.from)) continue;
    const former = retained && prior.exceptions.find(old => old.kind === "swim" && old.label === "Simhall" && old.from === row.from);
    row.intervals = row.intervals?.map(window => window.start === 360 && window.end === 510 &&
      (verified || former?.intervals?.some(old => old.start === 360 && old.end === 510 && old.note === "Endast motionssim"))
      ? { ...window, note: "Endast motionssim" } : window);
  }
  section.sources.status = verified ? { url: poster, checkedAt: stamp } : retained;
  // Do not advance the timetable stamp for an active bulletin when the image proof could not be refreshed.
  if (retained && today >= first && today <= last && prior.sources.hours.url === primary) {
    section.sources.hours = prior.sources.hours;
  }
}
