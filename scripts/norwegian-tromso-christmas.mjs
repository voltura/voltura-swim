import { load } from "cheerio";

export const tromsoHolidayUrl = "https://www.tromsobadet.no/hva-skjer/hoytid";
const normalUrl = "https://www.tromsobadet.no/apningstider";
const holidayTitle = "Jul på Tromsøbadet";
const closureText = "Julaften og 1. juledag er Tromsøbadet stengt.";
const warning = "Merk at 50-metersbaner ikke er åpne for publikum i julehøytida. Rabatterte billetter som MorgenBad, BabyPlask, SeniorBading og UngdomsSplæsj gjelder ikke i ferie- og høytider. ZenMorgen utgår også.";
const ordinarySeasonNote = "Åpningstidene kan endres i skoleferier, på helligdager og ved arrangementer eller vedlikehold. Da kan også helg- og feriepris gjelde, og konseptbilletter og morgensvøm-medlemskap gjelder normalt ikke. Tromsøbadet er normalt stengt 17. mai, 24. desember og 25. desember.";
const ordinaryGate = "Siste innslipp for badegjester er én time før stengetid.";
const holidayNote = "50-metersbanene er ikke åpne for publikum 21. desember–3. januar. Siste innslipp i juleperioden er ikke bekreftet.";
const lines = [
  ["21. desember 2026: kl. 10.00-20.00","2026-12-21","2026-12-21",600,1200],
  ["22. desember 2026: kl. 10.00-20.00","2026-12-22","2026-12-22",600,1200],
  ["23. desember 2026: kl. 10.00-20.00","2026-12-23","2026-12-23",600,1200],
  ["24. desember 2026: Stengt","2026-12-24","2026-12-24"],
  ["25. desember 2026: Stengt","2026-12-25","2026-12-25"],
  ["26.-30. desember 2026: kl. 10.00-20.00","2026-12-26","2026-12-30",600,1200],
  ["Nyttårsaften: kl. 09.00-15.00","2026-12-31","2026-12-31",540,900],
  ["1. januar 2027: kl. 09.00-18.00","2027-01-01","2027-01-01",540,1080],
  ["2-3. januar 2027: kl. 10.00-20.00","2027-01-02","2027-01-03",600,1200],
];

const tidy = text => text.replace(/\s+/gu," ").trim();
const same = (a,b) => JSON.stringify(a)===JSON.stringify(b);
const fail = part => { throw new Error("Tromsøbadet " + part + " changed; re-review"); };
const heads = "h1,h2,h3,h4,h5,h6,summary";
const blocks = heads + ",p,li,aside,section,article,div,td,dd,[role=alert]";
const festive = /\b(?:jul\p{L}*|romjul\p{L}*|nyttår\p{L}*|\d{1,2}\.?\s*(?:desember|januar)|2026-12-\d\d|2027-01-\d\d)\b/iu;
const gym = /\b(?:puls|treningssenter\p{L}*)\b/iu;
const swim = /\b(?:tromsøbadet|badet|bade\p{L}*|svømme\p{L}*|basseng\p{L}*|publikum\p{L}*)\b/iu;
const operation = /(?:steng\p{L}*|lukk\p{L}*|åpningstid\p{L}*|åpen\p{L}*\b|\båpner\b|innslipp|inngang\s+(?:fram|frem|steng)|billettsalget|avlys|utg[åa]r|ingen\s+(?:publikumsbad(?:ing)?|folkebad|bading|svømming)|\b(?:opp\s+av|forlat\p{L}*)\s+(?:vannet|basseng\p{L}*)\b|\bbading\p{L}*\s+(?:avslutt|avlys|stans)\p{L}*|\b50\s*[-– ]?\s*meter|\b\d{1,2}(?:[.:]\d\d)?\s*(?:[-–—]|til)\s*\d{1,2}(?:[.:]\d\d)?\b)/iu;

function read(html) {
  const $ = load(html ?? "");
  $("script,style,template,noscript,[hidden],[aria-hidden=true i],[inert]").remove();
  $("[style]").filter((_, x)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(x).attr("style"))).remove();
  return { $, main:$("main"), text:node=>tidy($(node).text()) };
}

function checkVisibleNotices({ $,main,text }, canonical, primary) {
  const scopeHead = node => {
    for(let cur=$(node); cur.length && !cur.is("main"); cur=cur.parent()) {
      if(cur.is(heads)) return text(cur);
      const h=cur.children(heads).first();
      if(h.length) return text(h);
      const boundary = cur.is("section,article,aside,[role=alert],.gb-banner__text");
      // An alert may split its heading and body across sibling layout
      // wrappers. Inspect only the bounded notice, not the full page.
      if (boundary) {
        const adjacent = cur.children("div,header").children(heads);
        if (adjacent.length === 1) return text(adjacent);
        break;
      }
      const prev=cur.prevAll(heads).first();
      if(prev.length) return text(prev);
    }
    return "";
  };
  const nearby = main.prevAll("aside,[role=alert],.message-block").first();
  const outsideAlerts = nearby.add(main.prev().find("[role=alert]"));
  const candidates = main.find(blocks).add(outsideAlerts).add(outsideAlerts.find(blocks));
  for (const node of candidates.toArray()) {
    if ($(node).closest(canonical).length || $(node).closest("header,nav,footer").length) continue;
    const value = tidy($(node).contents().filter((_,x)=>x.type==="text" ||
      (x.type==="tag" && !$(x).is(blocks) && !$(x).find(blocks).length)).text());
    if (!value || (primary && value===ordinarySeasonNote)) continue;
    const heading=scopeHead(node);
    const rest=value+" "+heading;
    if (gym.test(rest) && !swim.test(rest)) continue;
    const gateConflict = primary && /(?:innslipp|billettsalget|siste\s+inngang)/iu.test(value);
    // Seasonal sibling editions each own their dates; only a Christmas
    // operational statement outside its verified container conflicts.
    if (gateConflict || (festive.test(rest) && operation.test(value))) fail("competing visible operation: " + value.slice(0,160));
  }
}

export function tromsoChristmasProgramme(ordinaryHtml, holidayHtml, source) {
  if (source?.url !== normalUrl) fail("source identity");
  const regular = read(ordinaryHtml), { $:r,main:m,text:t }=regular;
  const gateHead=m.find("h2").filter((_,x)=>t(x)==="Før du kommer");
  const gateRegion=gateHead.parent();
  if (m.length !== 1 || m.find("h1").toArray().map(t).join("|")!=="Åpningstider for Tromsøbadet og Puls" ||
      gateHead.length !== 1 || !same(gateRegion.children().toArray().map(x=>r(x).is("ul") ? r(x).children("li").toArray().map(t) : t(x)),[
        "Før du kommer", [ordinaryGate,"Barn under 12 år må være i følge med en erfaren voksen svømmer.",
          "Sjekk kalenderen og fasilitetsoversikten før besøket dersom du kommer for et bestemt basseng eller tilbud."],
      ])) fail("ordinary admission proof");
  const holiday=read(holidayHtml), { $:h,main:hm,text:ht }=holiday;
  const ownedHead=hm.find("h2").filter((_,x)=>ht(x)===holidayTitle);
  const owned=ownedHead.parent(".gb-banner__text");
  if (hm.length !== 1 || hm.find("h1").toArray().map(ht).join("|")!=="Åpningstider i ferie og høytid" ||
      ownedHead.length !== 1 || owned.length !== 1 ||
      !same(owned.children().toArray().map(x=>h(x).is("ul") ? h(x).children("li").toArray().map(ht) : ht(x)),[
        holidayTitle,closureText,"Åpningstider:",lines.map(x=>x[0]),"Pris: Helg og ferie – se prisliste",warning,
      ])) fail("visible Christmas edition");
  checkVisibleNotices(regular,gateRegion,true);
  checkVisibleNotices(holiday,owned,false);
  const exceptions=lines.flatMap(([,from,to,start,end])=>[
    {kind:"swim",from,to,intervals:start===undefined ? [] : [{start,end,note:holidayNote}]},
    {kind:"entry",from,to,...(start===undefined ? {intervals:[]} : {unconfirmed:true})},
  ]);
  return { exceptions,hoursSupplement:{...source,url:tromsoHolidayUrl},
    visitNoteReplacement: {
      before:"Siste innslipp er én time før anlegget stenger. Sjekk egne tider for basseng og badstuer.",
      after:"I ordinære åpningstider er siste innslipp én time før anlegget stenger. 21. desember 2026–3. januar 2027 er siste innslipp ikke bekreftet på dager badet er åpent, og 50-metersbanene er ikke åpne for publikum. Sjekk egne tider for basseng og badstuer.",
    },
  };
}
