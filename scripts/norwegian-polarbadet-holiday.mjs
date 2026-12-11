import { load } from "cheerio";

export const polarId = "no-polarbadet";
export const polarUrl = "https://www.polarbadet.no/";
export const polarHolidayFrom = "2026-12-23";
export const polarHolidayTo = "2027-01-01";
const title = "Åpningstider julen 2026";
const address = "Ole Reistads vei 35, 9325 Bardufoss";
const waterLabel = "Juleåpningstider – publikumsbad";
const gateLabel = "Juleåpningstider – innslipp ikke bekreftet";
const rows = [
  "Ordinære åpningstider frem til 22. desember.",
  "Stengt 23., 24., 25. og 26. desember.",
  "Åpent 10–15:00 27., 28., 29. og 30. desember.",
  "Stengt 31. desember og 1. januar.",
  "Ordinære åpningstider fra 2. januar 2027.",
];
const tidy = text => text.replace(/\s+/gu," ").trim();
const fail = part => { throw new Error("Polarbadet " + part + " changed; re-review"); };
const heads = "h1,h2,h3,h4,h5,h6,summary";
const blocks = heads + ",p,li,aside,section,article,div,td,dd,button,[role=alert]";
const date = /(?:\b(?:jul\p{L}*|romjul\p{L}*|nyttår\p{L}*)\b|\d{1,2}\.?\s*(?:desember|januar)|2026-12-\d\d|2027-01-\d\d)/iu;
const numericDate = /(?:^|[^\d])\d{1,2}\s*[./]\s*(?:12|0?1)(?:\s*[./]\s*20(?:26|27)|[.])?(?!\d)/u;
const urgentClosure = /\b(?:polarbadet|badelandet|hele (?:badet|anlegget))\s+(?:(?:er|blir|holder)\s+)?(?:nå\s+)?(?:steng\p{L}*|lukk\p{L}*)\s+(?:inntil\s+videre|på\s+ubestemt\s+tid)/iu;
const feature = /\b(?:kaf[eé]\p{L}*|caf[eé]\p{L}*|restaurant\p{L}*|kurs\p{L}*|styrkerom\p{L}*|treningssenter\p{L}*)(?=$|[^\p{L}])/iu;
const water = /\b(?:polarbadet|badet|badeland\p{L}*|bading\p{L}*|svømme\p{L}*|basseng\p{L}*|publikum\p{L}*)\b/iu;
const operation = /(?:steng\p{L}*|lukk\p{L}*|åpningstid\p{L}*|åpen\p{L}*|åpner|innslipp|billettsalget|siste\s+inngang|avlys|utg[åa]r|ingen\s+(?:publikumsbad(?:ing)?|folkebad|bading|svømming)|\b(?:opp\s+av|forlat\p{L}*)\s+(?:vannet|basseng\p{L}*)\b|\b\d{1,2}(?:[.:]\d\d)?\s*(?:[-–—]|til)\s*\d{1,2}(?:[.:]\d\d)?\b)/iu;

export function isPolarHolidayVenue(market, facility, section) {
  return market==="no" && facility.id===polarId && facility.municipalityCode==="5524" &&
    facility.sections.length===1 && section.id===polarId && section.website===polarUrl &&
    section.address===address && section.environment==="indoor";
}

function checkPolarHoliday(html) {
  const $ = load(html ?? "");
  $("script,style,template,noscript,[hidden],[aria-hidden=true i],[inert]").remove();
  $("[style]").filter((_, x)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(x).attr("style"))).remove();
  const text = node=>tidy($(node).text());
  const main=$("main");
  const heading=main.find("h2").filter((_,x)=>text(x)===title);
  const scope=heading.closest("section");
  const bullet=heading.next("div").children("ul");
  if (main.length!==1 || heading.length!==1 || scope.length!==1 || bullet.length!==1 ||
      !text($("footer")).includes("Ole Reistads vei 35") || !text($("footer")).includes("9325 Bardufoss") ||
      JSON.stringify(bullet.children("li").toArray().map(text))!==JSON.stringify(rows) ||
      JSON.stringify(scope.find("h1,h2,h3,h4,p,li").toArray().map(text))!==JSON.stringify([title,...rows])) fail("visible Christmas edition");
  const sectionHeads="section,article,aside,[role=alert]";
  const scopeHead = node=>{
    for(let cur=$(node);cur.length&&!cur.is("main,body");cur=cur.parent()){
      if(cur.is(heads))return text(cur);
      const direct=cur.children(heads).first();
      if(direct.length)return text(direct);
      if(cur.is(sectionHeads)){
        const adjacent=cur.children("div,header").children(heads);
        return adjacent.length===1?text(adjacent):"";
      }
      const previous=cur.prevAll(heads).first();
      if(previous.length)return text(previous);
    }
    return "";
  };
  const alert="aside,[role=alert],.message-block";
  const outside=main.prevAll(alert).first().add(main.prev().find(alert)).add(main.next(alert+",section,article")).add(main.next().find(alert));
  const vetted=new Set(heading.add(bullet.children("li")).add(heading.parent().children("button").filter((_,x)=>text(x)==="Se våre åpningstider")).toArray());
  for (const x of main.find(blocks).add(outside).add(outside.find(blocks)).toArray()) {
    if (vetted.has(x) || $(x).closest("header,nav,footer").length) continue;
    const value=tidy($(x).contents().filter((_,c)=>c.type==="text" ||
      (c.type==="tag"&&!$(c).is(blocks)&&!$(c).find(blocks).length)).text());
    if(!value)continue;
    const label=scopeHead(x), joint=value+" "+label;
    if(feature.test(joint)&&!water.test(joint))continue;
    if(urgentClosure.test(value)||((date.test(joint)||numericDate.test(joint))&&operation.test(value)))fail("competing visible dated operation: "+value.slice(0,120));
  }
}

export function applyPolarHoliday(html, section, source) {
  const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"}).format(new Date(source.checkedAt));
  if (source.url!==polarUrl || today<"2026-12-11" || today>polarHolidayTo) fail("collection edition");
  checkPolarHoliday(html);
  // No regular timetable was independently verified. Do not mix this
  // facility-wide holiday card with a future, independently reviewed series.
  const labels=[waterLabel,gateLabel];
  if(section.hours.some(g=>!labels.includes(g.label)||g.source.url!==polarUrl)) return false;
  if (Date.parse(section.sources?.hours?.checkedAt ?? "")>=Date.parse(source.checkedAt)) return false;
  const independent=section.exceptions.filter(x=>!labels.includes(x.label));
  if (independent.some(x=>x.from<=polarHolidayTo&&x.to>=polarHolidayFrom&&(!x.kind||x.kind==="swim"||x.kind==="entry"))) return false;
  const group=(kind,label)=>({kind,label,...(kind==="swim"?{facilityOnly:true}:{}),week:Array(7).fill(null),notes:[],source,
    validFrom:polarHolidayFrom,validTo:polarHolidayTo});
  const spans=[
    ["2026-12-23","2026-12-26",false], ["2026-12-27","2026-12-30",true], ["2026-12-31","2027-01-01",false],
  ];
  section.hours=[group("swim",waterLabel),group("entry",gateLabel)];
  section.exceptions=[...independent,...spans.flatMap(([from,to,open])=>[
    {kind:"swim",label:waterLabel,from,to,intervals:open?[{start:600,end:900,note:"Siste innslipp er ikke bekreftet."}]:[]},
    {kind:"entry",label:gateLabel,from,to,...(open?{unconfirmed:true}:{intervals:[]})},
  ])];
  section.sources={...section.sources,hours:source};
  return true;
}
