import { load } from "cheerio";

const id = "fi-jamsan-uimahalli-koskikara";
const url = "https://jamsa.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahalli-koskikara/";
const validFrom = "2026-12-11";
const validTo = "2027-01-31";
const helsinki = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" });
const normalize = value => value.replace(/[–—−]/gu,"-").replace(/\s+/gu," ").trim();
const lines = ($,el) => $(el).clone().find("br").replaceWith("\n").end().text().split("\n").map(normalize).filter(Boolean);
const title = "Uimahalli Koskikara";
const expected = [
  ["Lipunmyynti"],
  ["Uintiaika päättyy yhden (1h) tunnin päästä lipunmyynnin päättymisestä.",
    "Puolentoista (1,5h) tunnin päästä lipunmyynnin päättymisestä tulee olla uimahallin tiloista poistuneena."],
  ["Sovellusmaksut tehdään aina uimahallin kassalla; niitä ei voi tehdä etukäteen."],
  ["Uimahallin lipunmyynnin aukioloajat:"],
  ["maanantaisin suljettu"],
  ["tiistaisin ja perjantaisin klo 6.30 - 19.30", "keskiviikkoisin ja torstaisin klo 13.30 - 19.30",
    "lauantaisin ja sunnuntaisin klo 12 - 16.30"],
  ["Poikkeavat aikataulut 2026:"],
  ["Jouluaatto TO 24.12. SULJETTU", "Joulupäivä PE 25.12. SULJETTU", "Tapaninpäivä LA 26.12. klo 12 - 16.30",
    "Uudenvuodenaatto TO 31.12. klo 12 - 16.30"],
  ["Poikkeavia aikatauluja vuonna 2027:", "Uudenvuodenpäivä PE 1.1. SULJETTU", "Loppiainen ke 6.1. klo 12 - 16.30"],
];
const ticketWeek = [[], [[390,1170]], [[810,1170]], [[810,1170]], [[390,1170]], [[720,990]], [[720,990]]];
const closed = ["2026-12-24","2026-12-25","2027-01-01"];
const special = ["2026-12-26","2026-12-31","2027-01-06"];
const uncertain = ["2026-12-23"];
const visibility = "[hidden],[aria-hidden=true i],template,script,style,[style*='display:none'],[style*='display: none']";
const date = /(?<![\d.])(?:1[1-9]|2[0-9]|3[01])\.\s*(?:12\.|joulukuuta\b)|(?<![\d.])[1-6]\.\s*(?:1\.|tammikuuta\b)|jouluaatto|joulupäivä|tapaninpäivä|loppiainen|uudenvuoden/iu;
const scope = /^(?:kuntosali|hyppyallas|vesiliukumäki|terapia-allas|lastenallas|sauna|kahvio|puhelin(?:palvelu)?|avanto)(?:\s|:)/iu;
const hallSubject = /(?:\buimahall\p{L}*|\byleisuint\p{L}*|\blipunmyynt\p{L}*)/iu;
const operational = /sulje|kiinni|\bauki\b|avoinna|avautu|avaamme|sulkeutu|lippukass|lipunmyynt|kertalip|uintiaika|yleisuintia?|sisäänpääsy|klo\s*\d/iu;
const urgent = /^(?:Koskikara|Uimahalli|Yleisuinti) (?:on |ovat )?(?:suljettu|kiinni)|suljettu toistaiseksi|poikkeuksellisesti suljettu|ei\s+yleisuintia|yleisuinti\p{L}*\s+(?:peruttu|keskeytetty)/iu;
const block = "h1,h2,h3,h4,h5,p,li,[role=alert],aside,div,section";
const ancillary = "nav,[role=navigation],.sidebar__layouts,section.related,section.related-posts";
function competing($, roots, excluded) {
  for (const root of roots.toArray()) {
    let datedHeading = false;
    for (const e of $(root).find(block).add($(root).filter(block)).toArray()) {
      if (e===excluded || $(e).parents().toArray().includes(excluded) || $(e).closest(ancillary).length) {
        if (/^h[1-5]$/u.test(e.name)) datedHeading = false;
        continue;
      }
      const node=$(e);
      // Avoid merging unrelated sibling cards into one synthetic dated notice.
      const content=node.clone();
      content.find(block).remove();
      const text=lines($,content).join(" ");
      if (/^h[1-5]$/u.test(e.name)) datedHeading = date.test(text);
      if (!text || (scope.test(text) && !hallSubject.test(text))) continue;
      if (urgent.test(text) || ((datedHeading || date.test(text)) && operational.test(text))) return true;
    }
  }
  return false;
}

export const jamsaKoskikaraPool = { id, url, parse(html,source,candidate) {
  const at=new Date(source?.checkedAt ?? "");
  const day=Number.isFinite(at.getTime()) ? helsinki.format(at) : "";
  const fail=reason=>{throw new Error("Koskikara timetable "+reason+"; re-review");};
  if(candidate!==id || source?.url!==url || day<validFrom || day>validTo)fail("edition/venue changed");
  const $=load(html);
  $(visibility).remove();
  const main=$("main");
  const heading=main.find("h1");
  const venue=$("main article.rs-read-content");
  if(main.length!==1 || heading.length!==1 || normalize(heading.text())!==title || venue.length!==1 ||
     $("link[rel=canonical]").length!==1 || $("link[rel=canonical]").attr("href")!==url) fail("page identity changed");
  const timetable=venue.find(".layout-textblock__text").filter((_i,e)=>$(e).children("p").toArray()
    .some(n=>lines($,n)[0]===expected[3][0]));
  const content=timetable.children().toArray().map(e=>[e.name,lines($,e)]);
  // The municipality retired just the Christmas rows. Accept that exact
  // shorter block only once those dates have passed.
  const current = expected.map((rows,index) => ["p",index === 7 ? rows.slice(-1) : rows]);
  const trimmed = day >= "2026-12-27" && JSON.stringify(content) === JSON.stringify(current);
  if(timetable.length!==1 || !trimmed && JSON.stringify(content)!==JSON.stringify(expected.map(r=>["p",r])))fail("source text changed");
  if(competing($,main,timetable.get(0)))fail("operational notice changed");

  const specs=[{kind:"swim",label:"Yleisuinti"},{kind:"entry",label:"Sisäänpääsy"}];
  const cashier = [
    "Kassan lipunmyynti: ti ja pe klo 6.30–19.30, ke ja to klo 13.30–19.30, la ja su klo 12–16.30. Maanantaisin suljettu.",
    (trimmed ? "" : "26.12., ") + "31.12. ja 6.1. kassan lipunmyynti klo 12–16.30; uinti päättyy klo 17.30.",
    "Kassan sulkeutuminen ei vahvista kaikkia uimareita koskevaa viimeistä sisäänpääsyaikaa.",
  ];
  const windows=(periods,extra)=>periods.map(([start,end])=>({start,end:end+extra}));
  return {
    hours:specs.map(({kind,label})=>({
      kind,label,source,validFrom:trimmed ? "2026-12-27" : validFrom,validTo,
      week:kind==="swim" ? ticketWeek.map(p=>windows(p,60)) : ticketWeek.map(p=>p.length ? null : []),
      ...(kind==="swim" && {facilityOnly:true}),
      notes:kind==="swim" ? ["Lipunmyynti päättyy tuntia ennen uintiajan päättymistä. Uimahallista on poistuttava 30 minuuttia uintiajan päättymisen jälkeen. Ajat eivät vahvista yksittäisen altaan tai radan saatavuutta.",...cashier] : ["Viimeistä sisäänpääsyaikaa ei ole vahvistettu."],
    })),
    exceptions:[
      ...closed.flatMap(d=>specs.map(({kind,label})=>({kind,label,from:d,to:d,intervals:[]}))),
      ...special.map(d=>({kind:"swim",label:"Yleisuinti",from:d,to:d,intervals:windows([[720,990]],60)})),
      ...uncertain.map(d=>({from:d,to:d,unconfirmed:true})),
    ].filter(row => !trimmed || row.from >= "2026-12-27"),
  };
} };
