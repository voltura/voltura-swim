import { load } from "cheerio";

const url = "https://www.medley.se/aktuellt/sim-sm-pa-tinnerbacksbadet-913-december/";
const full = { from: "2026-12-08", to: "2026-12-13" };
const partial = { from: "2026-12-14", to: "2026-12-16" };
const reserved = "50-metersbassängen är reserverad för Sim-SM. Motionssim finns i 25-metersbassängen.";
const stands = "Tillgången till halva 50-metersbassängen är begränsad när tävlingsläktarna monteras ned.";
const norm = value => value.replace(/\s+/gu, " ").trim();

function exactArticle(html) {
  const $ = load(html);
  const a = $("main article");
  const heading = a.children("h2").filter((_, h) => norm($(h).text()) === "Så påverkas motionssimmet");
  const lines = heading.next("ul").children("li").children("p").toArray().map(p => norm($(p).text()));
  const title = norm(a.find("h1").text());
  if ($('link[rel="canonical"]').attr("href") !== url || title !== "Sim-SM på Tinnerbäcksbadet 9–13 december" ||
    !a.find("p").toArray().some(p => /^Den 9[–-]13 december 2026 arrangeras SM i simning hos oss på Tinnerbäcksbadet i Linköping[.]/u.test(norm($(p).text())))) return;
  return {
    reserved: lines.filter(line => /^8[–-]13 december:/u.test(line)).length === 1 &&
      lines.some(line => /^8[–-]13 december: Hela 50-metersbassängen är reserverad för arrangemanget[.] Du som vill motionssimma är välkommen till 25-metersbassängen[.]$/u.test(line)),
    stands: lines.filter(line => /^14[–-]16 december:/u.test(line)).length === 1 &&
      lines.some(line => /^14[–-]16 december: Tillgången till halva 50-metersbassängen är begränsad medan tävlingsläktarna monteras ned[.]$/u.test(line)),
  };
}

export async function collectTinnerbacksbadetMeet(section, prior, today, fetchOfficial, trySource) {
  if (section.id !== "medley-tinnerbacksbadet" || today < "2026-12-04" || today > partial.to) return;
  const groups = section.hours.filter(group => group.kind === "swim" && group.poolLength === 50 && group.label === "50-meters bassäng");
  if (groups.length !== 1) return;
  const [group] = groups;
  const checked = await trySource(url, async () => exactArticle(await fetchOfficial(url)));
  const notices = section.notices.filter(item => item.url !== url);
  const proof = (range, text, valid) => {
    const matches = prior?.notices?.find(item => item.url === url && item.from === range.from && item.to === range.to && item.text === text);
    if (valid || matches) notices.push(valid ? { ...range, url, text } : matches);
    return valid || Boolean(matches);
  };
  if (today <= full.to) {
    const confirmed = proof(full, reserved, checked?.reserved);
    // Keep an explicit boundary even if both event article and earlier proof are unavailable.
    // The verified affected dates must not revert to ordinary weekend 50 m hours.
    section.exceptions.push({ ...full, label: group.label, kind: group.kind,
      ...(confirmed ? { intervals: [] } : { unconfirmed: true }) });
  }
  proof(partial, stands, checked?.stands);
  section.notices = notices;
}
