import { load } from "cheerio";
import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const validFrom = "2026-12-12";
const validTo = "2027-01-03";
const localDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const digest = value => createHash("sha256").update(value).digest("hex");
const news = "https://www.hicenter.dk/news/da/story/1170_%c3%a5bningstider-i-jul-og-nyt%c3%a5r-2026";
const image = "https://www.hicenter.dk/CustomerData/Files/Images/Archive/2-billeder/aabningstider_julen-2026_svoemmehal_a4_6964.jpg";
function check(ok, reason) {
  if (!ok) throw Error("Danish Christmas timetable requires review: " + reason);
}

function document(html) {
  const $ = load(html);
  if ($("meta[http-equiv=refresh i],[role=alert]").length) throw Error("Unexpected redirect or alert");
  $("script,style,noscript,svg,header,footer,nav,template,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_,e)=>/(display\s*:\s*none|visibility\s*:\s*hidden)/iu.test($(e).attr("style"))).remove();
  $("br,p,li,div,tr,td,th,h1,h2,h3,h4").each((_,e)=>{$(e).before(" ").after(" ");});
  const body = ($("main").length ? $("main") : $("body")).text().replace(/[\s\u200b]+/gu," ").trim();
  return { $, body };
}

// Recheck the timetable, notices and linked graphic together. The news post
// supplies the inclusive holiday dates, the poster supplies the sessions.
async function verifyPoster({ $, sharedPage, fetchImpl }) {
  check($("a[href]").toArray().some(a => new URL($(a).attr("href"), news).href === news), "holiday link missing");
  const story = document(await sharedPage(news));
  check(digest(story.body) === "3369912a5f71eaec1555bf91f613baf7be7841fa01dae8724b16f9c8155918fa" &&
    new URL(story.$("img[src*=julen]").attr("src"), news).href === image, "holiday notice changed");
  const response = await fetchSourceResponse(image, { redirect: "error", signal: AbortSignal.timeout(12000) }, fetchImpl);
  check(response.status === 200 && response.url === image && response.headers.get("content-type")?.startsWith("image/jpeg"), "poster unavailable");
  check(digest(await readSourceResponse(response, "bytes")) === "dc62553cf75ae0aad997ee8c7124f1167e612a60659185fafbf15b71d6dbb11c", "poster changed");
}

const interval = (start, end, note) => ({ start, end, ...(note && { restricted: true, note }) });
const date = day => day <= 3 ? "2027-01-0" + day : "2026-12-" + day;
const override = (a, b, intervals = [], kind) => ({ from: date(a), to: date(b), intervals, ...(kind && { kind }) });

function hornsyld() {
  const club = interval(360, 480, "Morgensvømning kræver tilmelding via svømmeklubben.");
  const everyone = interval(900, 1080);
  const morning = [interval(540, 720)];
  return {
    swim: [[club], [], [everyone, interval(1080, 1200, "Stilleaften og gus kræver tilmelding.")],
      [], [club, everyone], [interval(660, 840)], morning],
    entry: Array(7).fill(null),
    exceptions: [
      override(19, 20, morning, "swim"), override(21, 21), override(22, 23, morning, "swim"),
      override(24, 27), override(28, 28, morning, "swim"), override(29, 30),
      // 31 December is a pre-booked sauna event, no confirmed public swimming.
      { from: date(31), to: date(31), unconfirmed: true }, override(1, 3),
    ],
  };
}

function gribskov() {
  // The Monday call-out column says 09:00 but the general rule implies 08:30.
  // Leave water time unknown. Tickets always close one hour before the hall.
  const gate = [interval(540, 840)];
  const weekend = [interval(540, 870)];
  const split = [interval(360, 450), interval(540, 930)];
  const tickets = [interval(360, 420), interval(540, 900)];
  return {
    swim: [null, [interval(330, 1230)], [interval(360, 1110)], [interval(360, 690), interval(840, 1230)],
      [interval(360, 1110)], weekend, weekend],
    entry: [[interval(360, 480)], [interval(330, 1200)], [interval(360, 1080)], [interval(360, 660), interval(840, 1200)],
      [interval(360, 1080)], gate, gate],
    notes: ["Foreninger og skoler kan optage bassiner eller baner på hverdage."],
    exceptions: [
      override(22, 23, split, "swim"), override(22, 23, tickets, "entry"), override(24, 26),
      override(29, 30, split, "swim"), override(29, 30, tickets, "entry"), override(31, 1),
    ],
  };
}

const nordhavnPage = "https://saunahouse.dk/en/locations/nordhavn";
const prices = "https://saunahouse.dk/en/prices";

async function verifyDayPass(sharedPage) {
  const { $, body } = document(await sharedPage(prices));
  // Availability of memberships changes independently of public day passes.
  const offer = body.slice(body.indexOf("Nordhavn · Day pass"));
  check($("link[rel=canonical]").attr("href") === prices &&
    digest(offer) === "83e44280249acc764b256b3dabda4cb8db0513be977b98e0e1220eab950fe3a2",
    "Nordhavn day pass changed");
}

function nordhavn() {
  return {
    swim: Array.from({ length: 7 }, () => [interval(420, 1320)]),
    entry: Array(7).fill(null),
    notes: ["Begrænset antal dagsbilletter. Enkelte lukkedage ved rengøring og vedligeholdelse."],
    exceptions: [{ from: date(24), to: date(1), unconfirmed: true }],
  };
}

function pool(id, name, municipality, website, url, hash, programme) {
  const poster = programme === hornsyld;
  const sauna = programme === nordhavn;
  const extraUrl = poster ? news : sauna ? prices : undefined;
  return {
    id, url, through: validTo, shareEvidence: true, ...(extraUrl && { extraUrl }),
    async extra({ section, facility, source, html, sharedPage, fetchImpl }) {
      const day = localDay.format(new Date(source.checkedAt));
      check(day >= validFrom && day <= validTo && source.url === url, "outside verified period or wrong URL");
      check(facility.id === id && facility.municipalityCode === municipality && facility.sections.length === 1 &&
        section.id === id && section.name === name && section.website === website && section.environment === "indoor" &&
        !section.closure, "wrong venue or closure");
      const previous = section.sources.hours;
      const supplement = section.sources.hoursSupplement;
      check((previous.url === website && !previous.checkedAt && !section.hours.length ||
        previous.url === url && Date.parse(previous.checkedAt) <= Date.parse(source.checkedAt)) &&
        (!supplement || extraUrl && supplement.url === extraUrl && Date.parse(supplement.checkedAt) <= Date.parse(source.checkedAt)),
        "different or newer source");
      const { $, body } = document(html);
      const canonical = $("link[rel=canonical]");
      check(!canonical.length || canonical.length === 1 && new URL(canonical.attr("href")).href === url, "wrong canonical");
      check(digest(body) === hash, "schedule or notices changed");
      if (sauna) await verifyDayPass(sharedPage);
      if (poster) await verifyPoster({ $, sharedPage, fetchImpl });
      return section;
    },
    parse(html, source, key, section) {
      check(key === id && section?.id === id && source.url === url, "missing evidence");
      const { swim, entry, notes = [], exceptions } = programme();
      const hours = [
        { kind: "swim", ...(sauna ? { label: "Sauna House", facilityOnly: true } : { label: "Offentlig svømning" }),
          week: swim, notes, source, validFrom, validTo },
        { kind: "entry", label: poster || sauna ? "Sidste indgang ikke bekræftet" : "Billetsalg og indgang",
          week: entry, notes: [], source, validFrom, validTo },
      ];
      check(!section.hours.length || isDeepStrictEqual(section.hours, hours.map(group => ({ ...group, source: section.sources.hours }))),
        "unrelated timetable");
      check(section.exceptions.every(rule => exceptions.some(expected => isDeepStrictEqual(rule, expected))), "independent exception");
      return { hours, exceptions, ...(extraUrl && { hoursSupplement: { url: extraUrl, checkedAt: source.checkedAt } }) };
    },
  };
}

export const danishChristmasPools = [
  pool("dk-gribskov-svoemmehal", "Gribskov Svømmehal", "270", "https://xn--gribskovsvm-pgb.dk/",
    "https://xn--gribskovsvm-pgb.dk/aabningstider", "ff3fae4019ce0df354ef5f72b68d2fe4c3bf4b993307dc106b5634c44fcabe86", gribskov),
  pool("dk-hornsyld-idraetscenter", "Hornsyld Idrætscenter", "766", "https://www.hicenter.dk/svoemmehal.aspx",
    "https://www.hicenter.dk/aabningstider.aspx", "e94f3552df9d37bd0ee5ffbe18f36d3f4b71a3b003af180c886522ff85da27b5", hornsyld),
  pool("dk-sauna-house-nordhavn", "Sauna House Nordhavn", "101", nordhavnPage, nordhavnPage,
    "9bf468413e9c478b11b69a4265f979311b845ac9235921136fc53a2579fb16da", nordhavn),
];
