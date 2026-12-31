import { createHash } from "node:crypto";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const seinajoki = "https://www.seinajoki.fi/kulttuuri-ja-liikunta/liikunta/liikunta-ja-ulkoilupaikat/liikuntahallit-ja-uimahalli/uimahalli-urheilutalo/";
const seinajokiRules = seinajoki + "ohjeita-uimahalliin/";
const pore = "https://ilmajoki.fi/harrasta-ja-viihdy/liikunta/virkistysuimala-pore/";
const poreRules = pore + "jarjestyssaannot/";
const pdfBase = "https://ilmajoki.fi/wp-content/uploads/2026/02/";
const winter = pdfBase + "Ilmajoki-hallin-ja-Poreen-aukioloajat-2026-2027.pdf";
const holiday = pdfBase + "liite_ilmajokihallin_ja_poreen_poikkeavat_aukiolot_2026.pdf";
const hashes = [
  "89acd16fd8257abd22c6206392c6d12829bb5b49cffa7c186d26f0ab92c99ed3",
  "dfd79973d73221763148bd4f7af25b78e50f5953d4fcf7bff55ef7fed2a5880f",
];
const from = "2026-12-11";
const through = "2027-01-31";
const helsinki = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" });
const norm = t => t.replace(/[–—−]/gu,"-").replace(/\s+/gu," ").trim();
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const fail = detail => { throw new Error("South Ostrobothnia evidence changed: "+detail); };
const verify = (ok,detail) => {if(!ok) fail(detail);};
const htmlDoc = h => { const $ = load(h ?? "");
  $("[hidden],[aria-hidden=true i],template,script,style,[style*='display:none'],[style*='display: none']").remove();
  return $;
};
const lines = ($,e) => $(e).clone().find("br").replaceWith("\n").end().text().split("\n").map(norm).filter(Boolean);
const holidayRows = [
  "2026","Pe 11.12. klo 18-20 Kynttiläuinti ja Kauneimmat Joululaulut. Huom. Hyppytorni ja vesiliukumäki eivät ole käytössä tapahtuman aikana.",
  "La 12.12. Uppopallomaajoukkue hyppyaltaassa klo 11.30-12.30 ja 16-17.30",
  "Su 13.12. Uppopallomaajoukkue hyppyaltaassa klo 10-11 ja 16-17.30",
  "Ke 23.12. Uimahalli-Urheilutalo suljetaan klo 18.00, sisään klo 17.15 asti.",
  "To 24.- la 26.12. Uimahalli-Urheilutalo suljettu, joulu",
  "To 31.12. Uimahalli-Urheilutalo suljetaan klo 18.00, sisään klo 17.15 asti.",
  "2027","Pe 1.1. Uimahalli-Urheilutalo suljettu, uudenvuodenpäivä",
  "Ti 5.1. Uimahalli-Urheilutalo suljetaan klo 18.00, sisään klo 17.15 asti.",
  "Ke 6.1. Uimahalli-Urheilutalo suljettu, loppiainen",
];
const laterYear = /^(?:to 25\.3\.|pe 26\.- ma 29\.3\.|pe 30\.4\.|la 1\.5\.|ke 5\.5\.|to 6\.5\.) /iu;
const dated = /(?:\b(?:1[1-9]|2[0-9]|3[01])\.12\.|\b(?:[1-9]|[12][0-9]|3[01])\.1\.|\b(?:1[1-9]|2[0-9]|3[01])\.\s+joulukuuta\b|\b(?:[1-9]|[12][0-9]|3[01])\.\s+tammikuuta\b|\b(?:jouluaatto|joulupäivä|tapaninpäivä|uudenvuodenaatto|uudenvuodenpäivä|loppiainen)\b)/iu;
const operation = /sulje|kiinni|\bauki\b|avoinna|avaamme|avautu|sulkeutu|kertalip|lipunmyynt|lippukass|kassapalvel|sisäänpääsy|sisään\s+klo|allastiloista|uintiaika|klo\s*\d|ei\s+yleisuintia/iu;
const urgent = /^(?:Virkistysuimala Pore|Uimahalli(?:-Urheilutalo)?|Yleisuinti) (?:on |ovat )?(?:suljettu|kiinni)|suljettu toistaiseksi|poikkeuksellisesti suljettu|ei\s+yleisuintia|yleisuinti\p{L}*\s+(?:peruttu|keskeytetty)|(?:toistaiseksi|teknisen vian vuoksi)\s+(?:kiinni|suljettu)/iu;
const hallSubject = /(?:\buimahall\p{L}*|\buimal\p{L}*|\buimahalli-urheilutal\p{L}*|\bvirkistysuimal\p{L}*|\byleisuint\p{L}*)/iu;
const otherUse = /^Yksittäiset allas-\/ tilavaraukset|^Uppopallomaajoukkue|^Vauvauinti|^Uimakoulu|^(?:Kuntosali|Hyppyallas|Hyppytorni|Vesiliukumäki|Opetusallas|Monitoimiallas|Kahvio|Puhelinpalvelu|Puhelin|Toimisto)\b/iu;
function competing($,scope,ignored) {
  const block = "h2,h3,h4,h5,p,li,[role=alert],aside,div";
  for (const root of scope.toArray()) {
    let datedHeading = false;
    for (const e of $(root).find(block).toArray()) {
      if (ignored.includes(e) || $(e).parents().toArray().some(x=>ignored.includes(x))) {
        if (/^h[2-5]$/u.test(e.name)) datedHeading = false;
        continue;
      }
      const node=$(e);
      // Read visible direct content in wrappers; their headings and paragraphs
      // are scanned separately in document order so side-by-side components
      // don't create one synthetic aggregate alert.
      const content=node.clone();
      content.find(block).remove();
      const txt=lines($,content).join(" ");
      if (/^h[2-5]$/u.test(e.name)) datedHeading = dated.test(txt);
      if (!txt || (otherUse.test(txt) && !hallSubject.test(txt))) continue;
      if (urgent.test(txt) || ((datedHeading || dated.test(txt)) && operation.test(txt))) return true;
    }
  }
  return false;
}
function identity(source,id,expected,url){
  const at=new Date(source?.checkedAt ?? "");
  const day=Number.isFinite(at.getTime()) ? helsinki.format(at) : "";
  verify(id===expected && source?.url===url && day>=from && day<=through,"venue or edition");
}
function sourceRule($,scope,expected,rule){
  const matching=scope.find("p,li").toArray().flatMap(e=>lines($,e)).filter(t=>rule.test(t));
  verify(same(matching,[expected]),"water/entry rule");
}
const swim = "Yleisuinti";
const gate = "Sisäänpääsy";
const closures = ["2026-12-24","2026-12-25","2026-12-26","2027-01-01","2027-01-06"];
const shortDays = [["2026-12-23",480],["2026-12-31",390],["2027-01-05",390]];
const seWeek = [[480,1260],[390,1215],[480,1260],[390,1215],[480,1260],[600,1080],[600,1080]];
const poWeek = [[720,1260],[720,1260],[420,1260],[720,1260],[420,1200],[600,1080],[720,1080]];
const window = (start,end) => [{start,end}];
const hours = (source,kind,label,week,notes=[]) => ({kind,label,week,notes,source,validFrom:from,validTo:through,
  ...(kind==="swim" && {facilityOnly:true})});
const over = (date,kind,label,intervals) => ({from:date,to:date,kind,label,intervals});

const se = {
  id:"fi-seinajoen-uimahalli",url:seinajoki,extraUrl:seinajokiRules,
  parse(html,source,id,extra){
    identity(source,id,se.id,seinajoki);
    const $=htmlDoc(html), article=$("main article#content");
    verify(article.length===1 && article.find("h1").length===1 && norm(article.find("h1").text())==="Uimahalli-Urheilutalo","Seinäjoki identity");
    const regular=article.children("h2").filter((_i,e)=>norm($(e).text())==="Uimahallin ja kuntosalin aukioloajat");
    const specials=article.children("h3").filter((_i,e)=>norm($(e).text())==="Muutoksia aukioloaikoihin");
    const ordinary=regular.next("ul"), specialsBody=specials.next("ul").next("p");
    const weekly=ordinary.children("li").toArray().map(e => lines($,e).join(" "));
    verify(regular.length===1 && specials.length===1 && ordinary.length===1 &&
      same(weekly,["Maanantai, keskiviikko, perjantai 8-21, sisään 20.15 asti","Tiistai, torstai 6.30-20.15, sisään 19.30 asti","Lauantai, sunnuntai 10-18, sisään 17.15 asti"]),"Seinäjoki regular timetable");
    verify(specialsBody.length===1 && same(lines($,specialsBody.get(0)).filter(t=>!laterYear.test(t)),holidayRows),"Seinäjoki holiday timetable");
    verify(!competing($,article,[regular.get(0),ordinary.get(0),specials.get(0),specialsBody.get(0)]),"Seinäjoki competing notice");
    const rules=htmlDoc(extra), rs=rules("main article#content");
    verify(rs.length===1 && norm(rs.find("h1").text())==="Ohjeita uimahalliin","Seinäjoki visitor rules");
    verify(!competing(rules,rs,[]),"Seinäjoki competing visitor-rule notice");
    sourceRule(rules,rs,"Sisään uimahalliin pääsee 45 min ennen sulkemista ja uintiaika päättyy 15 min ennen sulkemista.",/sisään uimahalliin|uintiaika päätty/iu);
    return {
      hours:[hours(source,"swim",swim,seWeek.map(([a,b])=>window(a,b-15)),
        ["Ajat koskevat yleisuintia, eivät yksittäistä allasta tai rataa. Hyppyaltaan, hyppytornin ja vesiliukumäen tapahtumarajoitukset eivät sulje koko uimahallia."]),
        hours(source,"entry",gate,seWeek.map(([a,b])=>window(a,b-45)))],
      exceptions:[...closures.flatMap(d=>[over(d,"swim",swim,[]),over(d,"entry",gate,[])]),
        ...shortDays.flatMap(([d,a])=>[over(d,"swim",swim,window(a,1065)),over(d,"entry",gate,window(a,1035))])],
      hoursSupplement:{...source,url:seinajokiRules},
    };
  },
};

async function get(url,format,fetchImpl) {
  const r=await fetchSourceResponse(url,{headers:{"User-Agent":"VolturaSwim/1.0 (+https://swim.voltura.se)"},signal:AbortSignal.timeout(16000)},fetchImpl);
  verify(r.ok,"Pore supplemental fetch");
  return readSourceResponse(r,format);
}
const po = {
  id:"fi-ilmajoen-uimahalli",url:pore,
  async extra({fetchImpl}) {
    const rules=await get(poreRules,"text",fetchImpl);
    const digs=[];
    for (const u of [winter,holiday]) digs.push(createHash("sha256").update(await get(u,"bytes",fetchImpl)).digest("hex"));
    return {rules,digs};
  },
  parse(html,source,id,extra){
    identity(source,id,po.id,pore);
    const $=htmlDoc(html), title=$("h1").filter((_i,e)=>norm($(e).text())==="Virkistysuimala Pore");
    const scope=$(".col-content");
    verify(title.length===1 && [winter,holiday,poreRules].every(u=>scope.find("a[href]").toArray().some(x=>$(x).attr("href")===u)),"Pore linked current editions");
    const entryRule="Lipunmyynti suljetaan tuntia ja allasosasto puoli tuntia aikaisemmin.";
    const entryEls=scope.find("p,li").toArray().filter(e=>lines($,e).includes(entryRule));
    verify(entryEls.length===1,"Pore entry rule");
    const holidayHead=scope.find("h3").filter((_i,e)=>norm($(e).text())==="Joulun ajan aukiolot:");
    const knownHoliday=["Joulun ajan aukiolot:","23.12 klo 7.00-16.00","24.12-26.12.2026 suljettu",
      "31.12-1.1.2027 suljettu","6.1.2027 suljettu"];
    let confirmed=[];
    if(helsinki.format(new Date(source.checkedAt))>="2026-12-31" && holidayHead.length) {
      // The operator repeated the exact current PDF holiday programme as
      // five visible sibling headings. Do not ignore a competing closure.
      const rows=holidayHead.add(holidayHead.nextAll().slice(0,4));
      verify(holidayHead.length===1 && holidayHead.parent().is("div.col-text.col-content") &&
        rows.length===5 && rows.toArray().every(e=>e.name==="h3") &&
        same(rows.toArray().map(e=>lines($,e).join(" ")),knownHoliday),"Pore holiday heading changed");
      confirmed=rows.toArray();
    }
    verify(!competing($,scope,[...entryEls,...confirmed]),"Pore competing notice");
    verify(same(extra?.digs,hashes),"Pore exact PDF editions");
    const rules=htmlDoc(extra.rules), rs=rules(".col-content");
    verify(rs.find("h2").filter((_i,e)=>norm(rules(e).text())==="Virkistysuimala Poreen järjestyssäännöt").length===1,"Pore visitor-rule identity");
    verify(!competing(rules,rs,[]),"Pore competing visitor-rule notice");
    sourceRule(rules,rs,"Allastiloista on poistuttava viimeistään 30 min ja pesutiloista viimeistään 10 min ennen uimahallin sulkemista.",/allastiloista on poistuttava|pesutiloista viimeistään/iu);
    // Entry: lipunmyynti closes 60 min before hall close (pinned above, r313).
    const closed = [...closures,"2026-12-31"];
    return {
      hours:[hours(source,"swim",swim,poWeek.map(([a,b])=>window(a,b-30)),["Altaista on poistuttava 30 minuuttia ennen hallin sulkemista. Lipunmyynti suljetaan tuntia aikaisemmin."]),
        hours(source,"entry",gate,poWeek.map(([a,b])=>window(a,b-60)))],
      exceptions:[...closed.flatMap(d=>[over(d,"swim",swim,[]),over(d,"entry",gate,[])]),
        over("2026-12-23","swim",swim,window(420,930)),over("2026-12-23","entry",gate,window(420,900))],
      hoursSupplement:{...source,url:poreRules},
    };
  },
};
export const southOstrobothniaPools = [se,po];
