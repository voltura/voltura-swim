import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";

const base = "https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/";
const holidayUrl = base + "holmen-svommehall/avvikende-apningstider-askerbadene/";
const from = "2026-12-11";
const legacyThrough = "2027-01-01";
const through = "2027-01-31";
const oslo = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const days = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
const waterNotice = "Åpningstidene gjelder for bassengområdet, alle må være ute av bygget til hel. Billettsalg og inngang avsluttes 45 minutter før stenging av bassengområdet.";
const ticketNotice = "NB! Billettsalg og inngang avsluttes én time før stengetid.";
const holidayLink = "Se her for når vi har åpent i jula, og andre avvikende åpningstider!";
const holmenCompetitionTitle = "Svømmehallen stengt pga. stevne 10.-13. desember";
const holmenCompetition = [
  holmenCompetitionTitle,
  "Asker svømmeklubb arrangerer NM ungdom",
  "Torsdag 10. desember: Vi åpner som vanlig kl. 6, men billettsalg og inngang avsluttes kl. 15:00 Alle opp av vannet senest kl. 15:45, ute av hallen innen kl. 16:00 Resten av kvelden er hele hallen stengt for stevne (gjelder også treningsrom)",
  "Fredag 11. til og med søndag 13. desember: Svømmehallen stengt for stevne hele dagen (gjelder også treningsrom).",
  "Mandag 14. desember: Vanlig åpningstid, men det er mulig det er noen grader kjøligere i varmtvannsbassenget.",
  "Gjester med 30 dager, 1/2 års- og årskort kan besøke Risenga svømmehall fra kl. 15.00 torsdag 10. og ut søndag 13. desember uten ekstra kostnad.",
];
const configured = {
  "no-risenga-svommehall": {
    name: "Risenga svømmehall", slug: "risenga-svommehall", alias: /\brisenga\b/iu,
    week: ["09.00 - 20.45","06.30 - 20.45","09.00 - 20.45","06.30 - 20.45","09.00 - 20.45","09.00 - 17.30","09.00 - 17.30"],
    note: waterNotice, event: "Åpen døds-session, torsdager kl. 18.00-20.00",
  },
  "no-holmen-svommehall": {
    name: "Holmen svømmehall", slug: "holmen-svommehall", alias: /\bholmen\b/iu,
    week: ["06.00 - 20.45","06.00 - 16.45","06.00 - 20.45","06.00 - 20.00","06.00 - 20.45","09.00 - 17.45","09.00 - 17.45"],
    note: "Billettsalg og inngang avsluttes 45 minutter før stengetid.",
  },
};
const normal = value => value.replace(/\s+/gu, " ").trim();
const same = (left,right) => JSON.stringify(left) === JSON.stringify(right);
const fail = part => { throw new Error("Asker public timetable " + part + " changed; re-review"); };
const heads = "h1,h2,h3,h4,h5,h6";
const blocks = heads + ",summary,dt,dd,p,li,aside,div,section,td,[role=alert]";
const operation = /(?:stengt|stenger|lukket|lukker|(?:^|[^\p{L}])åpner|åpen(?:t)?\s+(?:fra|til|kl\b|\d)|åpningstid|siste\s+(?:innslipp|inngang|billett)|billettsalget|inngang\s+avsluttes|avlys|utgår|kun\s+(?:for|utleie)|ikke\s+(?:åpent|tilgjengelig)|(?:ingen|ikke|uten)\s+(?:publikumsbad(?:ing)?|folkebad|offentlig\s+(?:svømming|bading))|innstilt|\b(?:[01]?\d|2[0-4])(?:[.:][0-5]\d)?\s*[-–—]\s*(?:[01]?\d|2[0-4])(?:[.:][0-5]\d)?\b)/iu;
const knownOrdinaryNonHours = new Set([
  "Alle billetter du finner nedenfor kan du kjøpe i resepsjonen i svømmehallen. Billettsalg på nett er inntil videre stengt.",
  "Prisene gjelder også dersom enkelte områder er stengt.",
  "Det er 16 års aldersgrense på bruk av treningsrommet. Kategorien \"ungdom\" gjelder altså kun for de som er 16 og 17 år. Student rabatt får man inntil man fyller 25 år.",
  "Fredtunveien parkeringsplass Gratis parkering etter kl. 16.00 på lørdager og gratis på søndager. Hverdager mellom kl. 07-20 mot avgift, og etter kl. 20 gratis. Gangveien til idrettsparken er godt skiltet. (Her er det også p-plasser for deg med parkeringstillatelse for forflytningshemmede)",
]);

function inspect(html, title, url) {
  const $ = load(html ?? "");
  $("[hidden],[aria-hidden=true i],script,style,template,noscript,[style*='display:none'],[style*='display: none']").remove();
  $("br").replaceWith("\n");
  const main = $("main#main-content");
  const txt = node => normal($(node).text());
  const direct = node => normal($(node).contents().filter((_, x) => x.type === "text" ||
    (x.type === "tag" && !$(x).is(blocks) && !$(x).find(blocks).length)).text());
  const canon = $('link[rel="canonical"]');
  if (main.length !== 1 || main.find("h1").length !== 1 || txt(main.find("h1")) !== title ||
      canon.length !== 1 || canon.attr("href") !== url) fail("source identity");
  return { $, main, txt, direct };
}

function operationalNotices({ $, main, txt, direct }, known, scopedOut = new Set(), accepts = () => true) {
  const area = main.add($("body aside,body [role=alert]"));
  const skip = node => scopedOut.has(node) || $(node).parents().toArray().some(parent => scopedOut.has(parent));
  for (const node of area.add(area.find(blocks)).toArray()) {
    if (known.has(node) || skip(node)) continue;
    const value = direct(node);
    if (!value) continue;
    const current = $(node);
    // Heading+paragraph pairs carry scope, including a bare time range or a
    // short "Ingen publikumsbading." that does not repeat the venue/date.
    const nearby = [current, ...current.parents("div,section,aside,[role=alert]").toArray().map(x => $(x))]
      .map(element => element.prev().first()).find(prev => prev.is(heads) && !known.has(prev.get(0)));
    const context = nearby ? txt(nearby) : "";
    const claim = context + " " + value;
    if (accepts(claim) && operation.test(value)) fail("visible operational notice");
  }
}

function ordinary(html, spec, url, day) {
  const view = inspect(html, spec.name, url);
  const { $, main, txt, direct } = view;
  const header = main.find(".article__aside dl.details-list-flex > dt").filter((_, x) => txt(x) === "Åpningstider");
  const summary = header.next("dd");
  const details = summary.children().toArray();
  const expected = spec.week.map((line,i) => days[i] + ": " + line);
  const rows = $(details[0]).text().split("\n").map(normal).filter(Boolean);
  if (header.length !== 1 || !same(details.map(x => x.name), ["p","p","p"]) ||
      !same(rows, expected) || txt(details[1]) !== spec.note || txt(details[2]) !== holidayLink ||
      $(details[2]).find("a").length !== 1 ||
      new URL($(details[2]).find("a").attr("href"), url).href !== holidayUrl) fail("ordinary hours block");
  const ticket = main.find(".article__content > p").filter((_, x) => txt(x) === ticketNotice);
  if (ticket.length !== 1) fail("conflicting admission wording");

  const known = new Set([header.get(0), summary.get(0), ...details, ticket.get(0)]);
  const messages = main.find(".message-block__text");
  if (spec.slug === "holmen-svommehall") {
    const event = messages.filter((_, n) => txt($(n).children().first()) === holmenCompetitionTitle);
    if (event.length > 1 || (!event.length && day <= "2026-12-13") ||
        (event.length && !same(event.children().toArray().map(txt), holmenCompetition))) fail("Holmen competition banner");
    for (const node of event.children().toArray()) known.add(node);
  } else {
    for (const node of messages.find("h2").filter((_, x) => txt(x) === spec.event).toArray()) known.add(node);
  }
  for (const node of main.find("p,li").toArray()) {
    const text = direct(node);
    if (knownOrdinaryNonHours.has(text) || /^(?:Barn|Ungdom) \(\d{1,2}-\d{1,2} år\) — (?:\d+ kr|hverdag kr \d+,- \/ helg kr \d+,-)$/u.test(text) ||
        text === "Vanntett badebleie til kr 25,- (Billett til barn 0-2 år er gratis)") known.add(node);
  }
  operationalNotices(view, known);
  const minute = time => time.slice(0,2) * 60 + Number(time.slice(3));
  return spec.week.map(row => {
    const [start,end] = row.split(" - ").map(minute);
    return [{ start,end }];
  });
}

function holiday(view, spec, sibling) {
  const { $, main, txt } = view;
  const content = main.find(".article__content._jsArticleContent");
  const nodes = content.children().toArray();
  const title = text => nodes.findIndex(node => node.name === "h3" && txt(node) === text);
  const positions = [title(configured["no-risenga-svommehall"].name), title(configured["no-holmen-svommehall"].name)];
  const end = h => nodes.findIndex((node,i) => i > h && node.name === "h2");
  const event = end(positions[1]);
  const season = content.children("p").filter((_, x) => txt(x) === "Datoer for vinterhalvåret 2026/2027:");
  if (content.length !== 1 || season.length !== 1 || positions[0] < 0 || positions[1] <= positions[0] || event <= positions[1]) fail("holiday scope");
  const regions = [nodes.slice(positions[0],positions[1]), nodes.slice(positions[1],event)];
  const ownIndex = spec.slug === "risenga-svommehall" ? 0 : 1;
  const scopedOut = new Set(regions[1-ownIndex]);
  const scope = regions[ownIndex];
  const known = new Set([main.find("h1").get(0),scope[0],scope[1]]);
  if (scope[1]?.name !== "ul" || txt(scope[2]) !== waterNotice) fail("holiday admission wording");
  for (const node of $(scope[1]).children("li").toArray()) known.add(node);
  known.add(scope[2]);
  const ignoredKnown = new Set([
    "Kommende stevner (kun Holmen svømmehall)",
    "NM Ungdom 2026 11.-13. desember",
    "Torsdag 10.: Svømmehallen åpent frem til kl. 15:45, billettsalg avsluttes kl. 15, alle må være ute av hallen til kl. 16:00.",
    "Fredag - søndag 11.-13.: Svømmehallen stengt.",
    "Med mindre noe annet er spesifiser betyr stengt svømmehall at alle fasiliteter er utilgjengelige, inkludert badstuer og treningsrom.",
    "Vanndisco, fredag kl. 17.30 - 20.30",
    "Hinderløype, flyteleker og masse vannmoro! En fredag i måneden kl. 17.30 - 20.45. Mer info kommer",
  ]);
  for (const node of content.find(blocks).toArray()) if (ignoredKnown.has(txt(node))) known.add(node);
  // A contradictory notice in the sibling's section is local to it unless
  // the wording names this hall explicitly.
  for (const node of scopedOut) {
    if (spec.alias.test(txt(node)) && operation.test(txt(node))) fail("cross-venue holiday notice");
  }
  operationalNotices(view, known, scopedOut, claim => !sibling.alias.test(claim) || spec.alias.test(claim));
  return $.html();
}

const currentFrom = "2026-12-31";
const currentProofs = {
  [holidayUrl]: "31ca68237e0698e80896db7b86f50b29f0aee5cde6e95aa9e903d9a444e88c95",
  [base+"holmen-svommehall/"]: "c6fbe27755ca0576121a72ef41059f4cfa0a7d3cd0193dce7130e480a055f162",
  [base+"risenga-svommehall/"]: "e2345379014e356fcb21473da0519c92a3289f4df660c9e7c88bc967516568a4",
};
// Jan2 current owner pages changed only tariff tables and removed elapsed
// lane-plan links. The shared holiday article, ordinary hours and published
// 45-minute entry cutoff remain identical. Keep the historical edition
// available for its own dates; do not renew it as the new edition.
const januaryProofs={
  ...currentProofs,
  [base+"holmen-svommehall/"]:"785371a2f3718bd6d34de8a8b32f0251ab67d7751ea8a70899121f649cbcc0df",
  [base+"risenga-svommehall/"]:"44f74cce5864cef16a0bdd92f27b0a08d2c79bf7c3b1d8a5b99a8c65ca9905a3",
};
function currentPage(html, title, url, day) {
  const view = inspect(html,title,url);
  let proof;
  try { proof=reviewedArticleFingerprint(html,url); }
  catch { fail("current edition identity"); }
  if(proof.title!==title+" | Asker kommune"||proof.canonical!==url||proof.digest!==(day>="2027-01-02"?januaryProofs:currentProofs)[url])
    fail("current edition");
  // The full visible article fingerprint covers the whole pool page. An
  // operational alert outside it must still invalidate the reviewed edition.
  const known=new Set(view.main.add(view.main.find(blocks)).toArray());
  operationalNotices(view,known);
}
const currentDated = {
  "no-holmen-svommehall": [
    ["2026-12-11","2026-12-13",[]],["2026-12-21","2026-12-22",[[360,1245]]],
    ["2026-12-23","2026-12-23",[[360,1065]]],["2026-12-24","2026-12-26",[]],
    ["2026-12-27","2026-12-30",[[540,1065]]],["2026-12-31","2026-12-31",[[540,945]]],
    ["2027-01-01","2027-01-01",[]],
  ],
  "no-risenga-svommehall": [
    ["2026-12-21","2026-12-23",[[540,1050]]],["2026-12-24","2026-12-25",[]],
    ["2026-12-26","2026-12-30",[[540,1050]]],["2026-12-31","2026-12-31",[[540,930]]],
    ["2027-01-01","2027-01-01",[]],
  ],
};
function currentProgramme(id, spec, source, canonical, holidayHtml, ordinaryHtml) {
  const day=oslo.format(new Date(source.checkedAt));
  currentPage(holidayHtml,"Avvikende åpningstider Askerbadene",holidayUrl,day);
  currentPage(ordinaryHtml,spec.name,canonical,day);
  const minute = time => time.slice(0,2) * 60 + Number(time.slice(3));
  const week = spec.week.map(row => {
    const [start,end]=row.split(" - ").map(minute);
    return [{start,end}];
  });
  const gates = slots=>slots.map(({start,end})=>({start,end:end-45}));
  const group={source:{...source,url:canonical},validFrom:from,validTo:through};
  const notes=["Åpningstidene gjelder anlegget generelt, ikke et bestemt basseng eller en bestemt bane."];
  if(id==="no-holmen-svommehall") notes.push("Fra 2. januar gjelder vanlige åpningstider. I juleferien oppgis minst tre ledige baner i 25-metersbassenget.");
  else notes.push("25-metersbassenget er kun tilgjengelig frem til kl. 16.30 23. desember; vanndisco 8. januar er et eget arrangement.");
  const hours=[
    {...group,label:"Publikumsbading",kind:"swim",facilityOnly:true,week,notes},
    {...group,label:"Billettsalg og inngang",kind:"entry",week:week.map(gates),notes:["Billettsalg og inngang avsluttes 45 minutter før bassengene stenger."]},
  ];
  const exceptions=currentDated[id].flatMap(([from,to,windows])=>{
    const intervals=windows.map(([start,end])=>({start,end}));
    return [{from,to,kind:"swim",source,intervals},{from,to,kind:"entry",source,intervals:gates(intervals)}];
  });
  if(id==="no-risenga-svommehall") {
    for(const kind of ["swim","entry"])exceptions.push({from:"2027-01-08",to:"2027-01-08",kind,source,unconfirmed:true});
  }
  return {hours,exceptions};
}

export function askerPublicPool(id, parseHoliday) {
  const spec = configured[id];
  const sibling = Object.values(configured).find(venue => venue !== spec);
  const canonical = base + spec.slug + "/";
  return {
    id, through, url: candidate => candidate === id ? holidayUrl : undefined, extraUrl: canonical,
    parse(holidayHtml, source, candidate, ordinaryHtml) {
      const now = new Date(source?.checkedAt ?? "");
      const day = Number.isFinite(now.getTime()) ? oslo.format(now) : "";
      if (candidate !== id || source?.url !== holidayUrl || day < from || day > through) fail("edition");
      if(day>=currentFrom) return currentProgramme(id,spec,source,canonical,holidayHtml,ordinaryHtml);
      const week = ordinary(ordinaryHtml, spec, canonical, day);
      const html = holiday(inspect(holidayHtml, "Avvikende åpningstider Askerbadene", holidayUrl), spec, sibling);
      const { exceptions } = parseHoliday(html, source, id, true);
      const group = { source: { ...source, url: canonical }, validFrom: from, validTo: legacyThrough };
      return {
        hours: [
          { ...group, label: "Publikumsbading", kind: "swim", facilityOnly: true, week, notes: [
            "Åpningstidene gjelder anlegget generelt, ikke et bestemt basseng eller en bestemt bane.",
          ] },
          { ...group, label: "Siste innslipp ikke bekreftet", kind: "entry", week: Array(7).fill(null), notes: [
            "Kommunens sider oppgir ulike frister for billettsalg og inngang. Sjekk med svømmehallen før et sent besøk.",
          ] },
        ],
        exceptions,
      };
    },
  };
}
