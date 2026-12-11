import {load} from "cheerio";

const url = "https://www.joutsa.fi/vapaa-aika/liikuntapaikat/";
const extraUrl = "https://www.joutsa.fi/vapaa-aika/vapaa-aikatoimen-liikuntaryhmat/";
const id = "fi-leivonmaen-uimahalli";
const from = "2026-12-07";
const through = "2027-01-10";
const helsinki = new Intl.DateTimeFormat("en-CA", {timeZone:"Europe/Helsinki"});
const normalize = value => value.replace(/\s+/gu," ").trim();
const text = ($,node) => normalize($(node).clone().find("br").replaceWith(" ").end().text());
const lines = ($,node) => $(node).clone().find("br").replaceWith("\n").end().text().split("\n").map(normalize).filter(Boolean);
const same = (a,b) => JSON.stringify(a)===JSON.stringify(b);
const fail = part => { throw new Error("Leivonmäki " + part + " changed; re-review"); };
const hoursHeading = "Aukioloajat: Uimahalli avoinna 31.8.2026 alkaen. Tiedote 3.12.2026; Uimahalli tilapäisesti suljettu 3.12.2026 allasvedessä havaitun poikkeaman vuoksi. Uimahalli käytettävissä jälleen normaalisti ma 7.12.2026.";
const hoursRows = [hoursHeading,
  "maanantai klo 16.00-19.00", "tiistai klo 16.00-20.00", "keskiviikko klo 15.00-20.00", "torstai klo 15.00-19.00",
  "Kurkiauran liikunta- ja kuntosalin asiakkaat voivat käyttää uimahallin pukuhuone ja suihkutilaa. Saunamaksu 2 €."];
const clubHours = [
  "Leivonmäen uimahalli avoinna 31.8.2026 alkaen",
  "Ma klo 16.00-19.00, Ti klo 16.00-20.00, Ke klo 15.00-20.00, To klo 15.00-19.00.",
];
const clubClosure = [
  "HUOM! Uimahalli tilapäisesti suljettu ja kaikki vesiliikuntaryhmät peruttu 3.12.2026 allasveden laadussa havaitun poikkeaman vuoksi.",
  "Ma 7.12.2026 halli jälleen normaalisti käytössä.",
  "Uimahalli suljettu 18.12.2026-3.1.2027 sekä 6.1.2027",
];
// Halls may publish a date on its own line, then a short "closed" or new clock range.
const dateHint = /(?:\b\d{1,2}[./]\d{1,2}\b|\d{1,2}\.\s*(?:joulu|tammi)kuuta|joulun|jouluna|loppiainen|uudenvuoden|(?:maanan|tiis|keski|tors|perjan)tai|tänään|huomenna)/iu;
const operative = /(?:suljet|kiinni|avoinna|avaut|avataan|auki|uimavuor|perut|poikkea|(?:vesi|allas)\p{L}* laat\p{L}*|\bklo\s*\d|\b\d{1,2}(?:[.:]\d{2})?\s*[-–—]\s*\d{1,2}\b)/iu;
const urgent = /(?:uimahalli|allas(?:osasto)?)\s+(?:on\s+)?(?:tilapäisesti\s+suljettu|suljettu\s+toistaiseksi|ei\s+ole\s+avoinna)|poikkeavat aukioloajat/iu;
const venue = /leivonmäen\s+uimahalli|kurkiauran\s+koulun\s+uima/iu;
const scopeNodes = "article,aside,section,div,p,li,td,h2,h3,h4,h5,h6,[role=alert]";
const hidden = "[hidden],[aria-hidden=true i],script,style,template,[style*='display:none'],[style*='display: none']";
function scope(html,canonical,heading,closing) {
  const $ = load(html);
  $(hidden).remove();
  const link = $('link[rel="canonical"]'), main = $("main");
  const entries = main.find("h2").filter((_,node)=>text($,node)===heading);
  const boundary = entries.nextAll("h2").filter((_,node)=>text($,node)===closing);
  if (link.length!==1 || link.attr("href")!==canonical || main.length!==1 || entries.length!==1 || boundary.length!==1) fail("source identity");
  return {$,main,blocks:entries.nextUntil(boundary.get(0))};
}
function competing($,space,known,needVenue=false) {
  for (const n of space.add(space.find(scopeNodes)).toArray()) {
    const node=$(n);
    if (known.has(n) || node.parents().toArray().some(p=>known.has(p))) continue;
    const direct = normalize(node.contents().filter((_,x)=>x.type==="text" ||
      (x.type==="tag" && !$(x).is(scopeNodes) && !$(x).find(scopeNodes).length)).text());
    let t = direct;
    if (node.is("article,aside,section,[role=alert]") && !node.find("article,aside,section,[role=alert]").length &&
        !node.find("*").toArray().some(k=>known.has(k))) {
      const clone=node.clone();
      clone.find("p,li,h2,h3,h4,h5,h6,div").before(" ").after(" ");
      const body=text($,clone.get(0));
      if (body.length<=450) t=body;
    }
    for (const sibling of [node.prev(),node.next()]) {
      if (sibling.is("h2,h3,h4,p") && !known.has(sibling.get(0)) && dateHint.test(text($,sibling.get(0)))) {
        t += " " + text($,sibling.get(0));
      }
    }
    if (!t || needVenue && !venue.test(t)) continue;
    if (urgent.test(t) || (dateHint.test(t) && operative.test(t))) return true;
  }
  return false;
}

export const leivonmakiPool = {
  id,url,extraUrl,
  parse(html,source,candidate,extra) {
    const timestamp = new Date(source?.checkedAt ?? "");
    const checked = Number.isFinite(timestamp.getTime()) ? helsinki.format(timestamp) : "";
    if (source?.url!==url || candidate!==id || checked<from || checked>through) fail("edition");
    const a=scope(html,url,"UIMAHALLI","UIMARANNAT"), b=scope(extra ?? "",extraUrl,"Leivonmäen uimahalli ja vesiliikuntaryhmät","Lisätiedot");
    const table=a.blocks.find("table").filter((_,n)=>text(a.$,a.$(n).find("tr").first().get(0)).startsWith("Aukioloajat:"));
    if (table.length!==1 || !a.blocks.find("p").toArray().some(n=>text(a.$,n).includes("Leivonmäentie 6, 41770 Leivonmäki")) ||
        !same(table.find("tr").toArray().map(n=>text(a.$,n)),hoursRows)) fail("public timetable and reopened proof");
    const programme=b.blocks.find("p").filter((_,n)=>lines(b.$,n)[0]===clubHours[0]);
    const holiday=b.blocks.find("p").filter((_,n)=>lines(b.$,n)[0]===clubClosure[0]);
    if (programme.length!==1 || holiday.length!==1 || !same(lines(b.$,programme.get(0)),clubHours)) fail("programme public timetable");
    const whole=lines(b.$,holiday.get(0));
    if (!same(whole.slice(0,3),clubClosure) || whole[3]!=="Vesiliikuntaa maanantaisin ja torstaisin 7.9. alkaen" ||
        whole.slice(3).some(line=>(/uimahalli|allasosasto|aukiolo/iu.test(line) && operative.test(line)) ||
          (dateHint.test(line) && operative.test(line) && !/^(?:Vesiliikuntaa|vesiliikuntaryhmät ja kuljetukset|ryhmät ja kuljetukset|Kuljetus eläkeläisten vesijumppaan)/iu.test(line)))) fail("holiday and activity scope");
    const aKnown=new Set(table.toArray()),bKnown=new Set([...programme.toArray(),...holiday.toArray()]);
    if (competing(a.$,a.blocks,aKnown) || competing(b.$,b.blocks,bKnown) ||
        competing(a.$,a.main,aKnown,true) || competing(b.$,b.main,bKnown,true)) fail("competing operational notice");

    const publicSwim = [ [{start:960,end:1140}], [{start:960,end:1200}], [{start:900,end:1200}], [{start:900,end:1140}], [], [], [] ];
    const group=(kind,label,week,notes)=>({kind,label,week,notes,source,validFrom:from,validTo:through});
    const swim={...group("swim","Yleisöuinti",publicSwim,[
      "Yleisöuinnille on ilmoitettu hallin aukioloaika. Erillistä viimeistä sisäänpääsyä tai vedestä poistumisen aikaa ei ole ilmoitettu.",
      "Ohjatut vesiliikuntaryhmät eivät sisälly yleisöuinnin aukioloaikaan.",
    ]),facilityOnly:true};
    const entry=group("entry","Sisäänpääsy",Array(7).fill(null),[]);
    return {hours:[swim,entry],exceptions:[["2026-12-18","2027-01-03"],["2027-01-06","2027-01-06"]]
      .flatMap(([start,end])=>[swim,entry].map(({kind,label})=>({kind,label,from:start,to:end,intervals:[]}))),
      hoursSupplement:{url:extraUrl,checkedAt:source.checkedAt}};
  },
};
