import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";

const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const reviewed="2026-12-31",through="2027-01-31";
const normal="Offentlig svømning",span=(start,end,note)=>({start,end,...(note&&{restricted:true,note})});
const blocks=(pairs,note)=>pairs.map(([s,e])=>span(s,e,note));
const empty=()=>Array.from({length:7},()=>[]);
const unknown=()=>Array(7).fill(null);
const group=(kind,label,source,week,validFrom,validTo=through,notes=[],extras={})=>({kind,label,source,week,validFrom,validTo,notes,...extras});
const sw=(label,source,week,from,to=through,notes=[],extras={})=>group("swim",label,source,week,from,to,notes,{facilityOnly:true,...extras});
const override=(from,to,intervals,label,kind="swim")=>({from,to,kind,...(label&&{label}),intervals});
const closed=(from,to)=>({from,to,intervals:[]});
const dateRows=(rows,label)=>rows.map(([d,start,end])=>override(d,d,start===undefined?[]:[span(start,end)],label));
const stable=o=>Array.isArray(o)?o.map(stable):o&&typeof o==="object"?Object.fromEntries(Object.keys(o).sort().map(k=>[k,stable(o[k])])):o;
const hash=o=>createHash("sha256").update(JSON.stringify(stable(o))).digest("hex");
// Exact prior live programme signatures, not fingerprints of unrelated
// physical/visitor facts. All group timestamps must equal the section witness.
function priorState(s) {
  const source=s.sources.hours,supp=s.sources.hoursSupplement;
  if(s.hours.some(g=>g.source?.checkedAt!==source.checkedAt)||supp&&supp.checkedAt!==source.checkedAt)return;
  return hash({hours:s.hours.map(g=>({...g,source:{...g.source,checkedAt:"owned"}})),exceptions:s.exceptions,supplement:supp&&{...supp,checkedAt:"owned"}});
}
const hillerodNotice={
  url:"https://hillerodsvommehal.dk/abningstider/",from:reviewed,ongoing:true,
  text:"50-meterbassinet er midlertidigt ikke tilgængeligt, fordi bassinets bro er fastlåst. Operatøren har endnu ikke oplyst en dato for genåbning i fuld længde."
};
function bro(source) {
  const notes=["Alle skal op af vandet 15 minutter før den annoncerede lukketid. Sidste indgang er ikke bekræftet."];
  const week=[[[360,585],[900,1005],[1140,1215]],[[360,585],[900,1125]],[[360,585],[900,1005]],[[360,585],[900,1185]],[[360,585],[900,1005]],[[720,885]],[[600,885]]].map(x=>blocks(x));
  const rows=[["2026-12-28",360,945],["2026-12-29",360,945],["2026-12-30",360,945],["2026-12-31",540,765],["2027-01-01"]];
  return {hours:[sw(normal,source,week,"2026-12-28",through,notes),
    group("entry","Sidste indgang",source,unknown(),"2026-12-28")],exceptions:dateRows(rows,normal)};
}
function hillerod(source) {
  const after="Genåbning – offentlig svømning",afterAdult="Genåbning – morgensvømning for voksne";
  const adult="For voksne fra 16 år og pensionister.",elderly="Kun for førtids- eller folkepensionister; ikke efterløn.";
  const gate="Sidste indgang – tider for alle",reopen="2027-01-04",ordinary="2027-01-05";
  const pool50="50 m-konfiguration – voksne fra 16 år og pensionister";
  return {hours:[
    sw(after,source,unknown(),"2026-12-07",reopen),
    sw(afterAdult,source,unknown(),"2026-12-07",reopen,[adult]),
    group("entry","Genåbning – sidste indgang ikke bekræftet",source,unknown(),"2026-12-07",reopen,
      ["Særskilt opkald fra vandet og sidste indgang er ikke angivet i genåbningsprogrammet."]),
    sw("Offentlig svømning – for alle",source,[[[840,1080]],[],[[840,1080]],[[720,960]],[[840,1080]],[[600,1005]],[[600,945]]].map(x=>blocks(x)),ordinary),
    sw("Voksensvømning fra 16 år",source,[[[330,525],[780,840]],[[330,525],[780,900]],[[330,840],[1080,1305]],[[330,525]],[[330,525],[780,840],[1080,1140]],[[360,600]],[]].map(x=>blocks(x,adult)),ordinary,through,[adult]),
    sw("Pensionistsvømning",source,[[],blocks([[540,645]],elderly),[],[],[],[],[]],ordinary,through,[elderly]),
    group("swim",pool50,source,empty(),"2026-12-07",through,[hillerodNotice.text],{poolLength:50}),
    group("entry",gate,source,[[[840,1020]],[],[[840,1020]],[[720,900]],[[840,1020]],[[600,960]],[[600,900]]].map(x=>blocks(x)),ordinary,through,
      ["Onsdag aften samt før svømmehallens lukning lørdag og søndag sluttes svømning 15 minutter før. Der er ikke samme regel for de øvrige tider.","Svømmehallen oplyser indgangsluk 60 minutter før de anførte tider."])
  ],exceptions:[closed("2026-12-07","2027-01-03"),override(reopen,reopen,[span(600,1020)],after),
      override(reopen,reopen,[span(330,525,adult)],afterAdult)]};
}
const floengClosure="https://floengsv.dk/aabningstider-og-priser/ferie-og-lukkedage",floengHoliday="https://floengsv.dk/aabningstider-og-priser/ferieaabningstider";
function floeng(source) {
  const lap="25 m bassin",baby="Baby- og terapibassin",holiday="Ferieåbningstider – offentlig svømning";
  const ordinary="2027-01-04",dec="2026-12-21",schoolEnd="2027-01-03";
  const laps=[[[390,1230]],[[360,840]],[[390,540],[720,1230]],[[360,540]],[[360,540],[720,1110]],[[600,930]],[[540,930]]].map(x=>blocks(x));
  const babies=[[[390,480],[600,690],[750,1230]],[[360,480],[600,840]],[[390,540],[780,1230]],[[360,540]],[[360,510],[780,1110]],[[600,930]],[[540,930]]].map(x=>blocks(x));
  const rows=[["2026-12-21",660,1050],["2026-12-22",450,810],["2026-12-27",540,870],["2026-12-28",660,1050],["2026-12-29",450,810],["2026-12-30",660,1050],["2027-01-02",540,870],["2027-01-03",540,870]];
  return {hours:[
    group("swim",lap,source,laps,ordinary,through,[],{poolName:lap,poolLength:25}),
    group("swim",baby,source,babies,ordinary,through,[],{poolName:baby}),
    sw(holiday,source,unknown(),dec,schoolEnd),
    group("entry","Sidste indgang ikke bekræftet",source,unknown(),dec,through,[
      "Billetsalget lukker en time før lukketid; sidste indgang med en allerede gyldig billet er ikke bekræftet.",
      "Ferietiderne er hallens offentlige program, ikke et løfte om adgang til et bestemt bassin eller en bane. Opkald fra vand og sauna sker 30 minutter før hallens lukketid; omklædning skal forlades ved lukketid.",
      "Legetid på fire baner lørdag og søndag kl. 11–14 i den almindelige plan."])
  ],exceptions:[...dateRows(rows,holiday),closed("2026-12-23","2026-12-26"),closed("2026-12-31","2027-01-01")],
    hoursSupplement:{...source,url:floengClosure}};
}
function slotsoe(source) {
  const week=[
    [span(330,1230)],[span(330,1290)],[span(330,1230)],
    [span(330,1140),span(1140,1290,"Stilleaften, 15+")],
    [span(330,480,"Stillemorgen, 15+"),span(480,930)],[span(540,1050)],[span(540,1050)]
  ];
  const rows=[["2026-12-21",330,1230],["2026-12-22",330,1290],["2026-12-23",330,1230],["2026-12-24",540,870],["2026-12-25"],
    ["2026-12-26",540,1050],["2026-12-27",540,1050],["2026-12-28",330,1230],["2026-12-29",330,1290],["2026-12-30",330,1230],
    ["2026-12-31",540,870],["2027-01-01"],["2027-01-02",540,1050],["2027-01-03",540,1050],["2027-01-04",330,1230]];
  return {hours:[sw(normal,source,week,"2026-12-21",through,
    ["Opkald af vandet 30 minutter før luk alle dage. Særlige events og reserverede baner er ikke omfattet af det almindelige program."])],exceptions:dateRows(rows)};
}
const venues=[
 {id:"dk-broenderslev-svoemmehal",name:"Brønderslev Svømmehal",operator:"Brønderslev Hallerne",code:"810",address:"Frilandsvej 10, 9700 Brønderslev",
  url:"https://broenderslevhallen.dk/svoemmehal-aabningstider-og-priser/",site:"https://broenderslevhallen.dk/svoemmehal-aabningstider-og-priser/",title:"Svømmehal åbningstider og priser - Brønderslev Hallerne",digest:"f7052c6edcbba164c679fb3dc9636f3c75136275918ed09090ea61dbf2a3b635",prior:"42a866a9dc84b4f057a302486e76c4675e7d49104f1922a34df8c438003d7ece",read:bro},
 {id:"dk-hilleroed-svoemmehal",name:"Hillerød Svømmehal",operator:"",code:"219",address:"Milnersvej 37B, 3400 Hillerød",
  url:hillerodNotice.url,site:"https://hillerodsvommehal.dk/",canonical:"http://hillerodsvommehal.dk/abningstider/",title:"Åbningstider - Hillerød Svømmehal",digest:"e54b1d3dbfb4395bc6f7743a8bccb5cec33540f8fb286093f8a826279cb43a5d",prior:"e3372463e074f00907dd31030fa7f6d9199f327bec63139676d4b9e5f0b45486",read:hillerod},
 {id:"dk-floeng-svoemmehal",name:"Fløng Svømmehal",operator:"Høje-Taastrup Kommune",code:"169",address:"Fløng Byvej 24, 2640 Hedehusene",
  url:"https://floengsv.dk/aabningstider-og-priser/hallens-aabningstider",site:"https://floengsv.dk/aabningstider-og-priser",title:"Hallens åbningstider",digest:"d7158931b06060df0e78c042aef928bab17c990d3e5a1e62edc083a7c7b47315",prior:"ab25f6a907415412fc01f6eed7f560e0ba7b51c9d7bd27e32519ceb5be381bec",read:floeng,
  extras:[[floengClosure,"Ferie og lukkedage","defae51831eafcb0a56a93fba34dcfcb047a75d5d19bbc434fc075ea7c308629"],[floengHoliday,"Ferieåbningstider","6da32e14945f4e931ad3958549604b8e0a9182361d2ac140f4024125e572a34e"]]},
 {id:"dk-slotsoebadet",name:"Slotsøbadet",operator:"",code:"621",address:"Hospitalsgade 16, 6000 Kolding",
  url:"https://akturum.dk/slotssobadet/aabningstider/",site:"https://akturum.dk/slotssobadet/",title:"Åbningstider - Slotssøbadet - Akturum",digest:"8ba301a0d77ad3920b038006a09a38ceae0a9941a00e0f06469e7160d9a02513",prior:"a0515fde31e909b997e00fef3cdc568bdacb7bab97f3e93141618a4f4f9a79bc",read:slotsoe}
];
function need(ok,why){if(!ok)throw Error("Danish January programme needs review: "+why);}
function proof(html,url,title,digest,canonical=url) {
  const x=reviewedArticleFingerprint(html,url);
  need(x.title===title&&x.canonical===canonical&&x.digest===digest&&!load(html)("[role=alert],meta[http-equiv=refresh i]").length,"changed authoritative page "+url);
}
export function parseDanishJanuaryHours(html,source,id,extra) {
  const v=venues.find(x=>x.id===id),date=Number.isFinite(Date.parse(source?.checkedAt))?local.format(new Date(source.checkedAt)):"";
  need(v&&source.url===v.url&&date>=reviewed&&date<=through,"edition");
  proof(html,v.url,v.title,v.digest,v.canonical);
  if(v.extras){need(Array.isArray(extra)&&extra.length===v.extras.length,"supplement");v.extras.forEach(([url,title,digest],i)=>proof(extra[i],url,title,digest));}
  return v.read(source);
}
export function danishJanuaryRoute(facility,now) {
  const v=venues.find(x=>x.id===facility.id);if(!v||local.format(now)<reviewed)return;
  return {id:v.id,url:v.url,through,shareEvidence:true,
    ...(v.extras&&{extraUrl:v.extras[0][0],extra:({sharedPage})=>Promise.all(v.extras.map(([url])=>sharedPage(url)))}),
    matches(f,s) {
      const source=s.sources?.hours;
      if(f.id!==v.id||f.name!==v.name||(f.operator??"")!==v.operator||f.municipalityCode!==v.code||f.sections.length!==1||
        s.id!==v.id||s.name!==v.name||s.website!==v.site||s.address!==v.address||s.environment!=="indoor"||f.upcoming||
        s.closure||s.holidays?.length||s.memberSwimming||s.nonPublicAccess||s.reservationOnly||s.sources?.specialHours||source?.url!==v.url||
        !(Date.parse(source.checkedAt)<=+now))return false;
      if(s.notices?.length&&!(v.id==="dk-hilleroed-svoemmehal"&&same(s.notices,[hillerodNotice])))return false;
      if(priorState(s)===v.prior)return true;
      const expected=v.read(source);
      return same(s.hours,expected.hours)&&same(s.exceptions,expected.exceptions)&&same(s.sources.hoursSupplement,expected.hoursSupplement);
    },
    parse:parseDanishJanuaryHours,
    applyDetails(_f,s,parsed) {
      if(v.id==="dk-broenderslev-svoemmehal"){
        const source=parsed.hours[0].source;
        const offer={url:source.url,checkedAt:source.checkedAt,title:"Entré",scope:"Enkeltbillet",
          prices:["Voksen 60 kr.","Barn under 16 år 45 kr.","Barn under 3 år gratis.","Familie (2 voksne og 2 børn) 180 kr.","Pensionist 55 kr.","Morgenbillet 45 kr."],
          terms:["Morgenbillet skal indløses inden kl. 06.15.","Saunagus koster 15 kr. og kræver en gyldig entrébillet til svømmehallen.","Kombibillet (svømmehallens og svederens adgang) 80 kr."]};
        if(!s.admission?.length||s.admission.length===1&&same({...s.admission[0],checkedAt:source.checkedAt},offer))s.admission=[offer];
      }
      if(v.id!=="dk-hilleroed-svoemmehal")return;
      if(!s.notices.some(n=>same(n,hillerodNotice)))s.notices.push({...hillerodNotice});
      const old="Bassinets samlede længde er 50 m. Det opdeles i lege-, svømme- og springområder i den offentlige åbningstid. Se den særskilte 50 m-plan.";
      if(s.visit?.notes?.includes(old))s.visit.notes=s.visit.notes.map(n=>n===old?"Bassinets samlede længde er 50 m. Broen er midlertidigt fastlåst; svømning i fuld 50 m-længde er ikke tilgængelig.":n);
    }
  };
}
