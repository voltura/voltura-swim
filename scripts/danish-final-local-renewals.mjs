import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { tableWitness } from "./danish-january-renewals.mjs";
import { readNordicVisitorDocument } from "./nordic-visitor-document.mjs";

const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const reviewed="2026-12-31",jan4="2027-01-04";
const publicLabel="Offentlig svømning";
const span=(start,end,note,restricted=false)=>({start,end,...(note&&{note}),...(restricted&&{restricted:true})});
const day=(...pairs)=>pairs.map(([s,e])=>span(s,e));
const repeat=(range,n)=>Array.from({length:n},()=>day(range));
const unknown=()=>Array(7).fill(null), empty=()=>Array.from({length:7},()=>[]);
const sw=(source,label,week,validFrom,validTo,notes=[])=>({kind:"swim",label,week,validFrom,validTo,notes,source});
const closed=(from,to=from)=>({from,to,intervals:[]});
const solbjergCalendar="https://xn--svm-1na.solbjerg-if.dk/generel/ferieplan/";
const vardeSchool="https://vardekommune.dk/borger/familie-unge-og-born/skoler-og-uddannelse/info-om-skoleomraadet/";
const vardePDF="https://vardekommune.dk/wp-content/uploads/2025/08/Skolernes-ferieplan-2026-2027.pdf";
const pdfHash="87c6d7d1d1e6210dfa32274a011b2e38b6a826770efb5c1614fadc79033a48c6";
const tidy=text=>text.replace(/\s+/gu," ").trim();
function visible($) {
  $("script,style,noscript,template,nav,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_,n)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test(n.attribs.style)).remove();
  $("br").replaceWith(" ");
  return $;
}
function need(ok,why){if(!ok)throw Error("Danish local timetable renewal needs review: "+why);}

function solbjerg(source) {
  const week=empty();week[5]=day([630,720]);
  return {hours:[sw(source,publicLabel,week,jan4,"2027-05-29",[
    "Åben svømmehal lørdag kl. 10.30–12.00 i forårssæsonen. Billet købes hos livredderen med MobilePay, og godkendt betaling fremvises inden omklædning."
  ])],exceptions:[
    closed(reviewed,"2027-01-03"),closed("2027-02-15","2027-02-20"),closed("2027-03-22","2027-03-29"),
    closed("2027-05-01"),closed("2027-05-06"),closed("2027-05-15","2027-05-17")
  ],hoursSupplement:{...source,url:solbjergCalendar}};
}

function oelgod(source) {
  const normalThrough="2027-01-31",adult="Offentlig svømning (19:40-20:30 kun voksne)";
  const evening=[span(1080,1180),span(1180,1230,"Kun voksne.",true)];
  return {hours:[
    sw(source,"Morgensvømning",[...repeat([360,465],5),day([420,525]),[]],jan4,normalThrough,
      ["Der kaldes op af vandet kl. 07.45 på hverdage og kl. 08.45 om lørdagen."]),
    sw(source,adult,[[],evening,[],evening,[],[],[]],jan4,normalThrough,
      ["Tirsdag og torsdag kl. 19.40–20.30 kun voksne. Særskilt tidligere opkald om aftenen er ikke oplyst."]),
    sw(source,publicLabel,[[],[],[],[],[],day([810,940]),day([810,940])],jan4,normalThrough,
      ["Der kaldes op af vandet kl. 15.40 i weekenden."]),
    {kind:"entry",label:"Billetsalg – sidste adgang ikke oplyst",week:unknown(),validFrom:jan4,validTo:normalThrough,notes:[],source}
  ],exceptions:[
    // Retain every prior unconfirmed holiday scope. The operator points
    // to separate school-holiday hours, so no regular fallback until Jan4.
    ...["2026-12-24","2026-12-25","2026-12-26",reviewed,"2027-01-01"].map(date=>({from:date,to:date,kind:"swim",unconfirmed:true})),
    {from:"2027-01-02",to:"2027-01-03",kind:"swim",unconfirmed:true}
  ],hoursSupplement:{...source,url:vardePDF}};
}

export async function verifyVardeSchoolCalendar(sharedPage,fetchImpl) {
  const $=visible(load(await sharedPage(vardeSchool)));
  const links=$("a[href]").toArray().filter(a=>{
    try{return tidy($(a).text())==="Skolernes ferieplan | 2026-2027"&&new URL(a.attribs.href,vardeSchool).href===vardePDF;}catch{return false;}
  });
  need(links.length===1,"school calendar no longer linked by Varde Kommune");
  const bytes=await readNordicVisitorDocument(vardePDF,fetchImpl,{label:"Varde school calendar"});
  need(createHash("sha256").update(bytes).digest("hex")===pdfHash,"school holiday calendar changed");
  return true;
}

const venues=[
  {
    "key": "solbjerg",
    "id": "dk-solbjerg-svoemmehal",
    "name": "Solbjerg Svømmehal",
    "operator": "Solbjerg IF Svømning",
    "code": "751",
    "address": "Kærgårdsvej 4, 8355 Solbjerg",
    "site": "https://xn--svm-1na.solbjerg-if.dk/%C3%A5ben-svoemmehal/",
    "priorSource": "https://xn--svm-1na.solbjerg-if.dk/%C3%A5ben-svoemmehal/",
    "prior": "b2132b51650fa56b5a331db4152ea53e03e7bd858ac0a40aec13791548c8a823",
    "through": "2027-05-29",
    "pages": [
      {
        "url": "https://xn--svm-1na.solbjerg-if.dk/%C3%A5ben-svoemmehal/",
        "title": "Svømning - Åben Svømmehal",
        "canonical": "",
        "digest": "fb09b8039e4c5a09e54e074183e6f8bedbf9ddeb74c0cfa5ec24d7a1247608b8",
        "table": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945"
      },
      {
        "url": "https://xn--svm-1na.solbjerg-if.dk/generel/ferieplan/",
        "title": "Svømning - Ferieplan",
        "canonical": "",
        "digest": "6c8ce3c1e3eb62345ce94b59d5209b58d33824d877857bc173c245f40cc58737",
        "table": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945"
      }
    ],
    "priorSupplement": "https://xn--svm-1na.solbjerg-if.dk/generel/ferieplan/"
  },
  {
    "key": "oelgod",
    "id": "dk-oelgod-svoemmehal",
    "name": "Ølgod Svømmehal",
    "operator": "",
    "code": "573",
    "address": "Skolegade 18, 6870 Ølgod",
    "site": "https://www.oelgod-hallerne.dk/",
    "location": [
      55.8114816,
      8.6136302
    ],
    "priorSource": "https://www.oelgod-hallerne.dk/svm/bningstider1",
    "prior": "5266358087a478ff0cb7e29a77b6561b95c4700e8a7e02d5cc39ca344170e62a",
    "through": "2027-01-31",
    "pages": [
      {
        "url": "https://www.oelgod-hallerne.dk/svm/bningstider1",
        "title": "Åbningstider |",
        "canonical": "https://www.oelgod-hallerne.dk/svm/bningstider1",
        "digest": "aaa091d342d6da9ee3842635595ae6adba51830631ca01cd4d277f4888e3a731",
        "table": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945"
      }
    ]
  }
]
;
const programmes={solbjerg,oelgod};
const stable=o=>Array.isArray(o)?o.map(stable):o&&typeof o==="object"?Object.fromEntries(Object.keys(o).sort().map(k=>[k,stable(o[k])])):o;
const hash=o=>createHash("sha256").update(JSON.stringify(stable(o))).digest("hex");
function priorState(s) {
  const source=s.sources?.hours,supplement=s.sources.hoursSupplement;
  if(s.hours.some(g=>g.source?.checkedAt!==source.checkedAt||g.source?.url!==source.url)||supplement&&supplement.checkedAt!==source.checkedAt)return;
  return hash({source:{...source,checkedAt:"owned"},hours:s.hours.map(g=>({...g,source:{...g.source,checkedAt:"owned"}})),
    exceptions:s.exceptions,supplement:supplement&&{...supplement,checkedAt:"owned"}});
}
export function parseDanishFinalLocalRenewal(html,source,id,extra) {
  const v=venues.find(x=>x.id===id);
  const date=Number.isFinite(Date.parse(source?.checkedAt))?local.format(new Date(source.checkedAt)):"";
  need(v&&source.url===v.pages[0].url&&date>=reviewed&&date<=v.through,"edition");
  const docs=v.key==="solbjerg"?[html,extra]:[html];
  need(docs.length===v.pages.length&&(v.key!=="oelgod"||extra===true),"supporting school calendar");
  for(let i=0;i<docs.length;i++){
    const p=v.pages[i],doc=docs[i],x=reviewedArticleFingerprint(doc,p.url);
    need(x.title===p.title&&x.canonical===p.canonical&&x.digest===p.digest&&tableWitness(doc)===p.table,"changed official programme "+p.url);
    if(v.key==="solbjerg"){
      const $=visible(load(doc)),body=tidy($("body").text());
      need(body.includes("Solbjerg IF Svømning")&&body.includes("Kærgårdsvej 4, 8355 Solbjerg"),"Solbjerg venue identification");
    }
  }
  return programmes[v.key](source);
}
export function danishFinalLocalRoute(facility,now) {
  const v=venues.find(x=>x.id===facility.id);
  if(!v||local.format(now)<reviewed)return;
  const url=v.pages[0].url;
  return {id:v.id,url,through:v.through,shareEvidence:true,
    extraUrl:v.key==="solbjerg"?solbjergCalendar:vardePDF,
    extra:({sharedPage,fetchImpl})=>v.key==="solbjerg"?sharedPage(solbjergCalendar):verifyVardeSchoolCalendar(sharedPage,fetchImpl),
    matches(f,s) {
      const source=s.sources?.hours;
      if(f.id!==v.id||f.name!==v.name||(f.operator??"")!==v.operator||f.municipalityCode!==v.code||
        f.sections.length!==1||s.id!==v.id||s.name!==v.name||s.website!==v.site||s.address!==v.address||
        !same(s.location,v.location)||s.environment!=="indoor"||f.upcoming||f.hotel||s.closure||s.holidays?.length||s.notices?.length||
        s.memberSwimming||s.nonPublicAccess||s.reservationOnly||s.statusRequired||s.outdoorStatusRequired||
        s.sources?.specialHours||source?.url!==url||!(Date.parse(source.checkedAt)<=+now))return false;
      if(source.url===v.priorSource&&s.sources.hoursSupplement?.url===v.priorSupplement&&priorState(s)===v.prior)return true;
      const expected=programmes[v.key](source);
      return same(s.hours,expected.hours)&&same(s.exceptions,expected.exceptions)&&same(s.sources.hoursSupplement,expected.hoursSupplement);
    },
    parse:parseDanishFinalLocalRenewal
  };
}
