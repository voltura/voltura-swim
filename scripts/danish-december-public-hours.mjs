import { load } from "cheerio";
import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";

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

// The old ordinary timetable URL now returns 404. The operator links a
// replacement holiday-only page with a responsive image. Preserve old
// ordinary hours as historical evidence, but do not infer a 4 January reopening.
const hornsyldId="dk-hornsyld-idraetscenter";
const hornsyldWebsite="https://www.hicenter.dk/svoemmehal.aspx";
const hornsyldOldUrl="https://www.hicenter.dk/aabningstider.aspx";
const hornsyldHolidayUrl="https://www.hicenter.dk/aabningstider-julen.aspx";
const hornsyldHighPoster="https://www.hicenter.dk/CustomerData/Files/Images/Archive/2-billeder/aabningstider_julen-2026_svoemmehal_a4_6968.jpg";
const hornsyldPin=["Hornsyld Idrætscenter","","766","Hornsyld Idrætscenter","Nørremarksvej 3, 8783 Hornsyld","indoor",false];
const hornsyldRechecked=Date.parse("2026-12-31T17:27:10.438Z");
const historicalEnd="2026-12-18";
function hornsyldLegacyHours(source,facilityOnly=false) {
  const {swim,entry}=hornsyld();
  return [
    {kind:"swim",label:"Offentlig svømning",week:swim,notes:[],source,validFrom,validTo,...(facilityOnly&&{facilityOnly:true})},
    {kind:"entry",label:"Sidste indgang ikke bekræftet",week:entry,notes:[],source,validFrom,validTo},
  ];
}
export function hornsyldHolidayProgramme(source, historical=[]) {
  const range={validFrom:"2026-12-19",validTo};
  const exceptions=hornsyld().exceptions.map(row=>row.from==="2026-12-31"?{from:row.from,to:row.to,kind:"swim",intervals:[]}:row);
  return {hours:[...historical,
    {kind:"swim",label:"Offentlig svømning",facilityOnly:true,week:Array(7).fill(null),notes:[],source,...range},
    {kind:"entry",label:"Sidste indgang ikke bekræftet",week:Array(7).fill(null),source,...range,
      notes:["31. december er kun nytårsgus kl. 09.30–12.00 med forhåndstilmelding senest 22. december kl. 12.00; ingen offentlig svømning. Ordinære tider efter 3. januar er ikke bekræftet."]},
  ],exceptions,hoursSupplement:{url:hornsyldHighPoster,checkedAt:source.checkedAt}};
}
function hornsyldHistory(section,now) {
  const old=section.sources?.hours,supplement=section.sources?.hoursSupplement;
  if(old?.url===hornsyldWebsite&&old.checkedAt===""&&!supplement&&!section.hours.length&&!section.exceptions.length)return [];
  if(!old||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>+now)return;
  if(old.url===hornsyldOldUrl&&supplement?.url===news&&supplement.checkedAt===old.checkedAt&&
    isDeepStrictEqual(section.hours,hornsyldLegacyHours(old,section.hours[0]?.facilityOnly===true))&&isDeepStrictEqual(section.exceptions,hornsyld().exceptions))
    return section.hours.map(group=>({...group,validTo:historicalEnd}));
  if(old.url===hornsyldHolidayUrl&&supplement?.url===hornsyldHighPoster&&supplement.checkedAt===old.checkedAt){
    const historical=section.hours.slice(0,-2);
    if(historical.length!==0&&!(historical.length===2&&historical[0].source?.url===hornsyldOldUrl&&
      Date.parse(historical[0].source.checkedAt)<=Date.parse(old.checkedAt)&&constHistory(historical)))return;
    const expected=hornsyldHolidayProgramme(old,historical);
    if(isDeepStrictEqual(expected.hours,section.hours)&&isDeepStrictEqual(expected.exceptions,section.exceptions))return historical;
  }
}
function constHistory(groups) {
  return isDeepStrictEqual(groups,hornsyldLegacyHours(groups[0].source,groups[0].facilityOnly===true).map(group=>({...group,validTo:historicalEnd})));
}
export function hornsyldHolidayRoute(facility,now) {
  if(facility.id!==hornsyldId||+now<hornsyldRechecked||localDay.format(now)>validTo)return;
  const matches=(f,s)=>f.id===hornsyldId&&f.sections.length===1&&f.sections[0]===s&&s.id===hornsyldId&&s.website===hornsyldWebsite&&
    matchesNordicReviewPin(f,s,hornsyldPin)&&!s.closure&&!s.memberSwimming&&!s.nonPublicAccess&&!s.holidays?.length&&
    !s.notices?.length&&!s.sources?.specialHours&&hornsyldHistory(s,now)!==undefined;
  return {id:hornsyldId,url:hornsyldHolidayUrl,through:validTo,matches,async collect({facility,section,source,fetchImpl}) {
    check(matches(facility,section)&&source.url===hornsyldHolidayUrl&&Date.parse(source.checkedAt)>=hornsyldRechecked,"wrong Hornsyld holiday destination");
    const read=async url=>{
      const response=await fetchSourceResponse(url,{signal:AbortSignal.timeout(12000)},(u,o)=>{
        check(u.href===url,"Hornsyld article redirect");return fetchImpl(u.href,o);
      });
      check(response.status===200&&response.url===url&&response.headers.get("content-type")?.startsWith("text/html"),"Hornsyld article unavailable");
      return readSourceResponse(response,"text");
    };
    const [main,page]=await Promise.all([read(hornsyldWebsite),read(hornsyldHolidayUrl)]);
    const a=reviewedArticleFingerprint(main,hornsyldWebsite),b=reviewedArticleFingerprint(page,hornsyldHolidayUrl);
    check(a.digest==="bf7335eb0819898b230865c646e1f410fe50e2fe6d7c9aba4e0ee18405c299af"&&
      b.digest==="3f0345e594607e492d5735d7227f77ac5145c45346724eb03ce932329d07e232","changed Hornsyld holiday or venue article");
    const $main=load(main),$=load(page),figure=$('span.inner-image[data-alt="aabningstider_julen 2026_svømmehal_a4"]'),
      mounted=figure.children('span[data-width="1150"]');
    const hidden="[hidden],[inert],[aria-hidden=true i],template";
    check($main("a[href]").toArray().some(n=>new URL($main(n).attr("href"),hornsyldWebsite).href===hornsyldHolidayUrl)&&
      figure.length===1&&mounted.length===1&&new URL(mounted.attr("data-src"),hornsyldHolidayUrl).href===hornsyldHighPoster&&
      !figure.closest(hidden).length&&![figure,...figure.parents().toArray().map(n=>$(n))].some(n=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test(n.attr("style")??"")),
      "official responsive poster not mounted");
    const response=await fetchSourceResponse(hornsyldHighPoster,{signal:AbortSignal.timeout(12000)},(u,o)=>{
      check(u.href===hornsyldHighPoster,"poster redirect");return fetchImpl(u.href,o);
    });
    check(response.status===200&&response.url===hornsyldHighPoster&&response.headers.get("content-type")?.startsWith("image/jpeg"),"poster unavailable");
    check(digest(await readSourceResponse(response,"bytes"))==="8e0d03fddded245da54cc3e2921ff96aa2beed2900509a538835bf03307ca754","poster changed");
    return hornsyldHolidayProgramme(source,hornsyldHistory(section,now));
  }};
}
