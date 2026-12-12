import { load } from "cheerio";

const base = "https://www.aanekoski.fi/kulttuuri-ja-liikunta/sisaliikunta/";
const tariff = base + "uimahallien-hinnasto-ja-saannot";
const validFrom = "2026-12-11";
const validTo = "2027-01-31";
const helsinki = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" });
const clean = value => value.replace(/[–—−]/gu,"-").replace(/\s+/gu," ").trim();
const days = ["Maanantai","Tiistai","Keskiviikko","Torstai","Perjantai","Lauantai","Sunnuntai"];
const header = ["PÄIVÄ", "UIMAHALLI", "KASSAPALVELUT, LIPUNMYYNTI"];
const closed = "SULJETTU";
const generalHoliday = "Poikkeusaukiloloaikoja: joulun aikaan ke-pe 23.-25.12. suljettu, ";
const yearEnd = "uutena vuotena to 31.12. ja pe 1.1. suljettu, loppiaisena 6.1. suljettu.";
const rows = [
  {
    id: "fi-aanekosken-uimahalli-vesivelho", path: "uimahalli-vesivelho-aanekoski",
    name: "Uimahalli VesiVelho - Äänekoski", heading: "VesiVelhon aukioloajat 17.8.2026 alkaen",
    hall: ["14.00 - 21.00","06.00 - 10.00 ja 14.00 - 21.00","14.00 - 21.00","14.00 - 21.00","06.00 - 10.00*","12.00 - 18.00","12.00 - 18.00"],
    cash: ["14.00 - 20.30","14.00 - 20.30","14.00 - 20.30","14.00 - 20.30",closed,"12.00 - 17.30","12.00 - 17.30"],
    foot: "*HUOM! Suolahden uimahalli auki pe-iltaisin",
    holiday: generalHoliday + yearEnd,
    rules: [
      "Kassapalvelut suljetaan 30 min ennen sulkemisaikaa.",
      "Kertalippujen myynti samalle päivälle uimahalliin tai kuntosalille loppuu 60 min ennen sulkemisaikaa, mutta kassalta voi ostaa muita tuotteita kassan aukioloajan.",
      "Tiistain ja perjantain aamu-uinnilla lippukassa on suljettu. Aamu-uinnille pääsee uimahallin kulkukortilla, joka on lunastettava etukäteen kassan aukioloaikoina.",
      "Allastilasta poistuttava 30 min ennen sulkemisaikaa. Uinti- ja pukeutumisaika on yhteensä 1,5 h.",
    ],
    notes: ["Tiistain ja perjantain aamu-uinnit ovat vain etukäteen hankitulla kulkukortilla, eivätkä ne sisälly yleisuintiaikoihin."],
  },
  {
    id: "fi-suolahden-uimahalli", path: "uimahalli-suolahti",
    name: "Uimahalli - Suolahti", heading: "Suolahden uimahallin aukioloajat 12.8.2026 alkaen",
    hall: ["14.00 - 21.00","14.00 - 20.00","06.00 - 09.00 ja 14.00 - 20.00","14.00 - 21.00","14.00 - 21.00","12.00 - 18.00",closed+"*"],
    cash: ["14.00 - 20.30","14.00 - 19.30","06.00 - 08.30 ja 14.00 - 19.30","14.00 - 20.30","14.00 - 20.30","12.00 - 17.30",closed],
    foot: "*HUOM! VesiVelho on auki su",
    holiday: generalHoliday + "la 26.12. auki 12-18, su 27.12. suljettu, ke 30.12. aamu-uinti 6-9 ja pidennetty ilta 14-21, " + yearEnd,
    rules: [
      "Lippukassa ja ulko-ovi suljetaan 30 min ennen hallin sulkemisaikaa",
      "Kertalipun myynti samalle päivälle uimahalliin tai kuntosalille loppuu 60 min ennen uimahallin sulkemisaikaa",
      "Uintiaika loppuu 30 min ennen sulkemisaikaa. Uinti- ja pukeutumisaika on yhteensä 1,5 h.",
    ],
    notes: ["Kaupunki ilmoittaa hallin olevan auki 26.12. klo 12-18 ja 30.12. klo 6-9 sekä 14-21. Kertalipun myynti loppuu 60 min ja uintiaika 30 min ennen sulkemista yleisten sääntöjen mukaan."],
  },
];

const assert = (ok, field) => { if (!ok) throw new Error("Äänekoski reviewed timetable changed: " + field); };
const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);
function doc(html, title) {
  const $ = load(html ?? "");
  $("main [hidden],main [aria-hidden=true],main template,main [style*='display:none'],main [style*='display: none']").remove();
  assert($("main").length === 1 && $("main h1").length === 1 && clean($("main h1").text()) === title, "venue");
  return $;
}
function region($, heading) {
  const h = $("main h2").filter((_i,e) => clean($(e).text()) === heading);
  assert(h.length === 1, heading);
  return h.nextUntil("h2");
}
function table($, scope) {
  const t = scope.filter("table").add(scope.find("table"));
  assert(t.length === 1, "table");
  return t.find("tr").toArray().map(tr => $(tr).children("th,td").toArray().map(c => clean($(c).text())));
}
const toMin = s => s.split(".").reduce((n,x) => n*60 + Number(x),0);
function windows(s) {
  return [...s.matchAll(/([0-2]\d\.\d{2}) - ([0-2]\d\.\d{2})/gu)].map(([,a,b]) => [toMin(a),toMin(b)]);
}
const closure = ["2026-12-23","2026-12-24","2026-12-25","2026-12-31","2027-01-01","2027-01-06"];
// 4-5.1 are unlisted in both the holiday sentence and the Christmas
// poster, so they stay unconfirmed rather than falling back to the
// weekly programme (recheck 20-22.12).
const uncertain = ["2026-12-26","2026-12-27","2026-12-28","2026-12-29","2026-12-30","2027-01-02","2027-01-03","2027-01-04","2027-01-05"];
// Christmas poster (Joulun_2026_aukioloajat.jpg, visually read 2026-12-12):
// hall windows; swim/entry derived by the printed -30/-60 general rules.
const datedByIndex = [new Map([
  ["2026-12-26",[[720,1080]]],["2026-12-27",[[720,1080]]],["2026-12-28",[[840,1260]]],
  ["2026-12-29",[[360,600],[840,1260]]],["2026-12-30",[[840,1260]]],
  ["2027-01-02",[[720,1080]]],["2027-01-03",[[720,1080]]]]),
 new Map([
  ["2026-12-26",[[720,1080]]],["2026-12-28",[[840,1260]]],["2026-12-29",[[840,1200]]],
  ["2026-12-30",[[360,540],[840,1260]]],["2027-01-02",[[720,1080]]],["2027-01-03",[]]])];
const generalNote = "Ajat koskevat yleisuintia, eivät yksittäistä allasta tai rataa. Kertalipun myynti loppuu 60 min ja uintiaika 30 min ennen hallin sulkemista.";

export const aanekoskiPools = rows.map((row,index) => ({
  id: row.id, url: base + row.path, extraUrl: tariff,
  parse(html, source, id, tariffHtml) {
    const day = helsinki.format(new Date(source.checkedAt));
    assert(id === row.id && source.url === base+row.path && day >= validFrom && day <= validTo, "edition");
    const $ = doc(html,row.name);
    const sc = region($,row.heading);
    assert(equal(table($,sc),[header,...days.map((d,i)=>[d,row.hall[i],row.cash[i]]),["",row.foot,""]]), "regular times");
    const relevant = /^(?:maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai)\b|sisäänpääsy|kassapalvelut sulj|kertalip|aamu-uinn|allastilasta poist|lippukassa ja ulko-ovi|uintiaika loppuu/iu;
    const rules = sc.filter("li,p").add(sc.find("li,p")).toArray().map(e => clean($(e).text())).filter(t=>relevant.test(t));
    assert(equal(rules,row.rules), "ticket, pool and access-card rules");
    const holidayRegion = region($,"Ajankohtaista");
    const holidayLike = /poikkeusa|joulun aikaan|uudenvuode|uutena vuotena|loppiais|(?<!\p{L})suljettu(?!\p{L})|lipunmyynt|kertalip|lippukassa|uintiaika loppuu|(?:\b(?:2[3-9]|3[01])\.12\.|\b[1-6]\.1\.).*(?:\bauki\b|\bklo\s*\d|\buimahalli\b)/iu;
    const holiday = holidayRegion.filter("li,p,h3,h4").add(holidayRegion.find("li,p,h3,h4")).toArray()
      .map(e=>clean($(e).text())).filter(t=>holidayLike.test(t));
    assert(equal(holiday,[row.holiday]), "holiday overrides");
    // Use the venue’s primary content component, not sidebars or unrelated related venues.
    const component = $("main h2").filter((_i,e) => clean($(e).text()) === row.heading).parent();
    const blocks = component.children().toArray();
    const relevantDate = /(?<![\d.])(?:1[1-9]|2[0-9]|3[01])\.12\.(?:2026)?(?!\d)|(?<![\d.])[1-6]\.1\.(?:2027)?(?!\d)/u;
    const operational = /suljettu|kiinni|\bauki\b|aukiolo|avautu|sulkeutu|lipunmyynt|lippukass|kertalip|kassapalvel|sisäänpääsy|allastilasta|uintiaika/i;
    const approvedProgramme = /^(?:Syyskauden 2026 viimeinen ohjattu vesijumppa|Vesijumpat käynnissä|Kuutamouinnit jatkuvat|Vastasauna kuukauden|Turvesaunat keväällä|Kevään 2027 turvesaunat|Työttömille työnhakijoille ilmaisuinnit|Syksyn vauvauintikausi|Ensimmäiset vauvauintituokiot|Keväällä aloitus)/u;
    let datedHeading = false;
    for (const block of blocks) {
      if (!/^(?:h[2-6]|p|ul|ol|div|aside)$/u.test(block.name)) continue;
      const node = $(block);
      const leaves = node.find("h2,h3,h4,h5,h6,p,li").toArray()
        .filter(el => !$(el).find("h2,h3,h4,h5,h6,p,li").length);
      for (const element of leaves.length ? leaves : [block]) {
        const text = clean($(element).text());
        if (/^h[2-6]$/u.test(element.name)) datedHeading = relevantDate.test(text);
        if (text !== row.holiday && !approvedProgramme.test(text) &&
          (datedHeading || relevantDate.test(text)) && operational.test(text)) {
          assert(false,"competing primary-component dated notice");
        }
      }
    }
    const t = doc(tariffHtml,"Uimahallien hinnasto ja säännöt");
    const tc = region(t,"Uimakassojen aukioloajat");
    assert(equal(table(t,tc), [["PÄIVÄ","UIMAHALLI VESIVELHO","SUOLAHDEN UIMAHALLI"],...days.map((d,i)=>[d,rows[0].cash[i],rows[1].cash[i]])]), "shared cashier corroboration");
    assert(tc.filter("p").toArray().some(e=>clean(t(e).text()) === "Aukioloajoissa saattaa loma- ja pyhäsesonkeina olla poikkeuksia. Katso kassan aukioloajat uimahallien omilta sivuilta."), "holiday cashier warning");
    // Match each hall slot to its separately printed cashier period. A card-only morning cannot become walk-up.
    const slots = row.hall.map((s,i)=>windows(s).filter(([start,end])=>windows(row.cash[i]).some(([a,b])=>start===a && end-30===b)));
    const specs = [{kind:"swim",label:"Yleisuinti",offset:30},{kind:"entry",label:"Kertalipun myynti",offset:60}];
    const closures = index === 1 ? [...closure,"2026-12-27"] : closure;
    return {
      hours: specs.map(({kind,label,offset})=>({
        kind,label,source,validFrom,validTo,
        ...(kind === "swim" && {facilityOnly:true}),
        notes: kind === "swim" ? [generalNote,...row.notes] : [],
        week: slots.map(w=>w.map(([start,end])=>({start,end:end-offset}))),
      })),
      exceptions: [...closures,...uncertain.filter(d=>!closures.includes(d))].sort().flatMap(d=>closures.includes(d)
        ? specs.map(({kind,label})=>({from:d,to:d,kind,label,intervals:[]}))
        : datedByIndex[index].has(d)
          ? specs.map(({kind,label,offset})=>({from:d,to:d,kind,label,intervals:datedByIndex[index].get(d).map(([start,end])=>({start,end:end-offset}))}))
          : [{from:d,to:d,unconfirmed:true}]),
      hoursSupplement: {...source,url:tariff},
    };
  },
}));
