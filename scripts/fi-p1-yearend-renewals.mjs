import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { finnishPreviousProgramme } from "./finnish-year-end-hours.mjs";
import { dateIn } from "./finnish-pool-hours-shared.mjs";

const from = "2026-12-31";
const close = (from, to = from) => ({from,to,intervals:[]});
const cap = from => ({from,to:from,cap:1050});
const interval = (start,end) => [{start,end}];
const weekly = (ranges) => ranges.map(x=>x ? interval(...x) : []);
const oldLuumaki = "02887b00db2af5d5e781c53adab1bf738dda89742651d87e153bafab5a1924c6";
const oldAlajarvi = "115c118a410970048c6a39586a968456d8394c5a6008e608dd3c8aa534a64314";

const renewals = [
  {
    id:"fi-luumaen-palvelukeskuksen-allasosasto",
    name:"Luumäen palvelukeskuksen allasosasto", operator:"Luumäen kunta", code:"441", address:"Patteritie 7, 54500 Taavetti",
    url:"https://www.luumaki.fi/fi/palvelut/palvelukeskus/allasosasto", title:"Allasosasto - Luumäki",
    digest:"9b063b936594531ab3cba0d33ec10ab4640f75331e4969c256aa1ca299e008e7",
    evidence:["ALLAS SULJETTU: 23.-27.12.", "31.12 allas auki klo 9-15. 1.1.2027 allas suljettu. 6.1 allas suljettu.", "YLEISET VUOROT 2026"],
    prior:oldLuumaki, through:"2027-01-06",
    programme(source) {
      // The published ordinary heading still says 2026 only. As of the current
      // source, January 1 and 6 are closed; other January dates remain unknown.
      const base = {label:"Yleisöuinti",kind:"swim",source,notes:[]};
      const current = weekly([[840,1140],[840,1140],[840,1140],[840,1140],[600,1020],[510,780],[600,840]]);
      return {hours:[
        {...base,week:current,validFrom:"2026-12-08",validTo:"2026-12-31"},
        {...base,week:Array(7).fill(null),validFrom:"2027-01-01",validTo:"2027-01-06"},
      ],exceptions:[close("2026-12-23","2026-12-27"),{from:"2026-12-31",to:"2026-12-31",intervals:interval(540,900)},close("2027-01-01"),close("2027-01-06")]};
    },
  },
  {
    id:"fi-alajarven-uimahalli", name:"Alajärven uimahalli", operator:"Alajärvi", code:"005", address:"Urheilutie 2, 62900 Alajärvi",
    url:"https://alajarvi.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/", title:"Uimahalli - Alajärven kaupunki",
    digest:"5a1ee994b4b3c76d94679be47b6aa98479ee70388d196f0380e8f93d9c0fc173",
    evidence:["Uimahalli suljettu perjantaina 1.1.2027, torstaina 31.12.2026 suljemme 18.00", "Lipunmyynti, kahvio ja allasosasto suljetaan puoli tuntia ennen sulkemisaikaa.", "PE 1.1.2027 UUSI VUOSI (to 31.12.2026 suljemme 18.00)", "Uimahalli suljettu sunnuntaisin 1.4.-30.9."],
    prior:oldAlajarvi, through:"2027-05-06",
    programme(source) {
      // 30-minute water and ticket exit rule applies to the new New Year's Eve
      // building closing time 18:00. Preserve the previously reviewed season.
      const week = weekly([[480,1200],[480,1200],[480,1200],[360,1200],[720,1200],[720,1050],[720,1050]]);
      const group = {kind:"swim",label:"Uinti",week,source,notes:[]};
      return {hours:[
        {...group,validFrom:"2026-10-01",validTo:"2027-03-31"},
        {...group,week:[...week.slice(0,6),[]],validFrom:"2027-04-01",validTo:"2027-09-30"},
      ],exceptions:[close("2026-12-23","2026-12-26"),close("2027-01-01"),close("2027-01-06"),close("2027-03-26","2027-03-29"),
        close("2027-05-01"),close("2027-05-06"),...["2027-01-05","2027-03-25","2027-04-30","2027-05-05","2026-12-31"].map(cap)]};
    },
  },
];

export function p1YearEndRoute(original, now) {
  const spec = original && renewals.find(item => item.id === original.id);
  if (!spec || dateIn({checkedAt:now}) < from) return original;
  return {
    id:spec.id,url:spec.url,through:spec.through,
    matches(facility, section) {
      return facility.id===spec.id && facility.name===spec.name && facility.operator===spec.operator &&
        facility.municipalityCode===spec.code && facility.sections.length===1 && section.id===spec.id &&
        section.name===spec.name && section.website===spec.url && section.address===spec.address &&
        section.environment==="indoor" && !facility.upcoming && !section.memberSwimming && !section.reservationOnly &&
        !section.nonPublicAccess && !section.closure && section.sources.hours.url===spec.url;
    },
    parse(html, source, id) {
      const current = dateIn(source);
      if (id!==spec.id || source.url!==spec.url || current<from || current>spec.through ||
          load(html)("[role=alert],meta[http-equiv=refresh i]").length) throw Error("P1 Finnish edition identity/date changed");
      const article=reviewedArticleFingerprint(html,spec.url);
      if (article.title!==spec.title || article.canonical!==spec.url || article.digest!==spec.digest ||
          !spec.evidence.every(x=>article.text.includes(x))) throw Error("P1 Finnish operator schedule or notice changed");
      return spec.programme(source);
    },
    ownsPrevious(section,result,date) {
      const old=section.sources.hours;
      if (section.closure || section.holidays?.length || section.sources.hoursSupplement || section.sources.specialHours ||
          old?.url!==spec.url || !(Date.parse(old.checkedAt)<=+new Date(date)) ||
          section.hours.some(x=>x.source?.url!==spec.url || !(Date.parse(x.source?.checkedAt)<=+new Date(date)))) return false;
      const actual=finnishPreviousProgramme(section);
      return actual===spec.prior || actual===finnishPreviousProgramme(result);
    },
  };
}
