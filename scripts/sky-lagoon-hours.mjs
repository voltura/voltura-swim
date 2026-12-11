import { load } from "cheerio";
import { assertVisibleIcelandHoursDocument, isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";
import { checkEdition, interval, normalized, regularHours } from "./iceland-pool-hours-shared.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

const url = "https://www.skylagoon.com/is/heimsokn/opnunartimi/";
const waterOut = "Vinsamlegast athugið að gestir eru beðnir að yfirgefa lónið hálftíma fyrir almennan lokunartíma.";

function waterHours(value) {
  const {start,end} = interval(value);
  if (end - start <= 30) throw Error("No time in the lagoon");
  return [{start,end:end - 30}];
}

export function parseSkyLagoon(html, source) {
  checkEdition(source);
  const $ = load(assertVisibleIcelandHoursDocument(html));
  $("script,style,template,noscript,svg,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_, node) => !isVisibleIcelandEvidence($, node)).remove();
  const main = $("main");
  if (source.url !== url || main.length !== 1 || normalized(main.find("h1").text()) !== "Opnunartímar í Sky Lagoon") {
    throw Error("Unexpected Sky Lagoon page");
  }
  main.find("p,br,li,h1,h2,h3,tr,td,div,span,strong").each((_, n) => { $(n).before(" ").after(" "); });
  const text = normalized(main.text()).replace(/\s*[-–]\s*/gu, "-");
  const regular = /Sky Lagoon Opnunartími Vetur 21\. október til 30\. apríl (\d\d-\d\d) Vor /u.exec(text);
  const days = /Hátíðar opnunartímar 24\. desember: (\d+-\d+) 25\. desember: (\d+-\d+) 26\. desember: (\d+-\d+) 31\. desember: (\d+-\d+) 1\. janúar: (\d+-\d+) /u.exec(text);
  if (!regular || !days || text.split(waterOut).length !== 3 || !text.includes(days[0] + waterOut) ||
      /lokað|lokuð|lokun\b|viðhald|breytt|closed|maintenance|desember|janúar/iu.test(text.replace(days[0],""))) {
    throw Error("Sky Lagoon winter timetable or holiday policy changed");
  }
  const week = Array.from({length:7}, () => waterHours(regular[1]));
  const group = regularHours("Opnunartími lóns","swim",week,"2026-12-11","2027-04-30",source);
  const entry = regularHours("Aðgangur háður framboði","entry",Array(7).fill(null),group.validFrom,group.validTo,source);
  return {
    hours:[{...group,facilityOnly:true},entry],
    exceptions:["2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"].map((date,i) =>
      ({from:date,to:date,kind:"swim",intervals:waterHours(days[i+1])})),
  };
}

async function render() {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({timeout:15000});
  try {
    const page = await browser.newPage({serviceWorkers:"block",timezoneId:"Atlantic/Reykjavik"});
    await page.route("**/*",route => {
      const request = route.request();
      const allowed = request.resourceType() === "document"
        ? request.frame() === page.mainFrame() && request.url() === url
        : ["script","xhr","fetch"].includes(request.resourceType()) && new URL(request.url()).origin === "https://www.skylagoon.com";
      return allowed && request.method() === "GET" ? route.continue() : route.abort();
    });
    const response = await page.goto(url,{waitUntil:"domcontentloaded",timeout:16000});
    if (response?.status() !== 200 || response.url() !== url || response.headers().refresh !== undefined ||
        !/^text\/html\b/iu.test(response.headers()["content-type"] ?? "")) throw Error("Unexpected Sky Lagoon browser response");
    await page.locator("main h3").filter({hasText:"Hátíðar opnunartímar"}).first().waitFor({timeout:12000});
    const html = await page.content();
    if (page.url() !== url || Buffer.byteLength(html) > 4000000) throw Error("Unexpected Sky Lagoon document");
    return html;
  } finally { await browser.close(); }
}

export const skyLagoon = {
  slug:"sky-lagoon", url, parse:parseSkyLagoon,
  destination: (facility,section) => facility.sections.length === 1 && section.id === "is-sky-lagoon" && section.website === "https://www.skylagoon.com/" && section.sources.hours.url === url,
  async collect(source, _slug, {fetchImpl}, browser = render) {
    checkEdition(source);
    if (source.url !== url) throw Error("Wrong Sky Lagoon source");
    const html = assertVisibleIcelandHoursDocument(await fetchNordicSource(url,{fetchImpl}));
    const $ = load(html);
    const shell = normalized($("title").text()) === "Opening Hours | Sky Lagoon" && $('script[src^="/bundles/js/main.js"]').length === 1 &&
      $('img[alt="Loading Image"]').length === 1 && normalized($("body").clone().find("script,style").remove().end().text()) === "Skip to Content";
    return parseSkyLagoon(shell ? await browser() : html,source);
  },
};
