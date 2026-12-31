import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";

const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const reviewed="2026-12-31",through="2027-01-31",label="Offentlig svømning";
const span=(start,end,note,restricted=false)=>({start,end,...(note&&{note}),...(restricted&&{restricted:true})});
const venues=[
  {
    id:"dk-aeroe-svoemmehal",name:"Ærø Svømmehal",operator:"Ærø Kommune",code:"492",
    url:"https://www.aeroekommune.dk/mit-liv/kultur-og-fritidsliv/svoemmehal",address:"Markgade 1, 5960 Marstal",
    title:"Svømmehal",digest:"9342eec89eadc331201d768b266c2300b88183161cefffd593094cb2f77356e0",
    week:[[],[],[span(960,1200)],[],[],[span(600,840)],[span(600,840)]],
    oldNotes:["Se kommunens side for skoleferier og lukkedage."],
    notes:["Offentlig adgang er begrænset til 1,5 time pr. besøg. Betaling via MobilePay; børn under 12 år kun med voksen."],
    from:"2026-12-16",exceptions:[{kind:"swim",from:"2026-12-16",to:"2027-01-08",intervals:[]}]
  },
  {
    id:"dk-svoemmehallen-i-gudenaacenteret",name:"Svømmehallen i Gudenåcenteret",operator:"",code:"766",
    url:"https://gudenaacenteret.dk/svoemmehal/",address:"Kirkevej 10, 7160 Tørring",
    title:"Svømmehal | Gudenåcenteret",digest:"9ac397b958a59437a43521e2af615a8a627d0acb7c65fb41151ea5beb6e7a950",
    week:[[],[span(960,1060)],[span(360,460,"Morgensvømning for voksne",true),span(1140,1240)],[],[span(1020,1150)],[span(600,760)],[span(600,820)]],
    oldNotes:["Der kaldes op fra bassinerne 20 minutter før lukketid."],
    notes:["Der kaldes op fra bassinerne 20 minutter før lukketid.","Den første fredag og lørdag i måneden er der begrænset banesvømning på grund af badedyret."],
    from:reviewed,exceptions:[{kind:"swim",from:reviewed,to:"2027-01-03",unconfirmed:true}]
  },
  {
    id:"dk-naeshoejskolens-svoemmehal",name:"Næshøjskolens Svømmehal",operator:"Harlev Idræts Klub",code:"751",
    url:"https://harlev-ik.dk/forside/svomning/",address:"Gl. Stillingvej 424, 8462 Harlev J",
    title:"Svømning | harlev-ik.dk",digest:"77592123e76687e8e8364e44f565a6f0f83401628b26825d5e244a2e000818e7",
    week:[[],[],[span(1140,1260)],[],[],[span(720,840)],[]],oldNotes:[],
    notes:["Offentlig svømning; benyt indgang 14. Tjek eventuelle aflysninger i forbindelse med skoleferier."],
    from:reviewed,exceptions:[{kind:"swim",from:reviewed,to:"2027-01-03",unconfirmed:true}]
  }
];
function programme(v,source,current) {
  return {hours:[{kind:"swim",label,week:structuredClone(v.week),source,notes:[...(current?v.notes:v.oldNotes)],
    validFrom:current?v.from:"2026-12-11",validTo:current?through:"2026-12-18"}],
    exceptions:current?structuredClone(v.exceptions):[]};
}
function requireProof(ok,message){if(!ok)throw Error("Danish current winter public programme needs review: "+message);}
export function parseDanishCurrentWinterHours(html,source,id) {
  const v=venues.find(x=>x.id===id);
  const day=Number.isFinite(Date.parse(source?.checkedAt))?local.format(new Date(source.checkedAt)):"";
  requireProof(v&&source.url===v.url&&day>=reviewed&&day<=through,"edition");
  const x=reviewedArticleFingerprint(html,v.url);
  requireProof(x.canonical===v.url&&x.title===v.title&&x.digest===v.digest&&
    !load(html)("[role=alert],meta[http-equiv=refresh i]").length,"changed authoritative page "+v.url);
  return programme(v,source,true);
}
export function danishCurrentWinterRoute(facility,now) {
  const v=venues.find(x=>x.id===facility.id);
  if(!v||local.format(now)<reviewed)return;
  return {id:v.id,url:v.url,through,shareEvidence:true,
    matches(f,s){
      const source=s.sources?.hours;
      if(f.id!==v.id||f.name!==v.name||(f.operator??"")!==v.operator||f.municipalityCode!==v.code||
        f.sections.length!==1||s.id!==v.id||s.name!==v.name||s.website!==v.url||s.address!==v.address||
        s.environment!=="indoor"||f.upcoming||s.memberSwimming||s.nonPublicAccess||s.reservationOnly||s.closure||
        s.holidays?.length||s.sources?.hoursSupplement||s.sources?.specialHours||source?.url!==v.url||
        !(Date.parse(source.checkedAt)<=+now))return false;
      return [false,true].some(current=>{const expected=programme(v,source,current);
        return same(s.hours,expected.hours)&&same(s.exceptions,expected.exceptions);});
    },
    parse:parseDanishCurrentWinterHours
  };
}
