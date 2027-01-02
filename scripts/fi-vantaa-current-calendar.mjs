import {saunaDocument,saunaTimetableKey} from "./fi-sauna-hours.mjs";
import {finnishCityPoolUrl,parseFinnishCityPool} from "./finnish-icelandic-pool-hours.mjs";
import {dateIn} from "./finnish-pool-hours-shared.mjs";
import {load} from "cheerio";
import {isDeepStrictEqual as same} from "node:util";
const from="2026-12-31",korsonId="fi-korson-uimahalli",myyrId="fi-myyrmaen-uimahalli";
const article="https://www.vantaa.fi/fi/ajankohtaista/uutinen/korjaustoita-hakunilan-uimahallissa-ja-vetokannaksen-talviuimapaikalla-korson-uimahalli-sulkeutuu-ensi-kevaana";
const articleProof="710aa6f974495dfc3639986499a59596ca9475c385abc8a74e4d8c120c01825a";
const closure={from:"2027-04-01",ongoing:true,url:article,text:"Korson uimahalli suljetaan 31.3.2027 käyttöiän päättymisen vuoksi. Uimahallin viimeisen päivän aukioloaikaa ei ole vahvistettu. Elmon uimahalli on suunniteltu avattavaksi kesällä 2027; tarkkaa avauspäivää ei ole ilmoitettu."};
const specs={
 [korsonId]:{name:"Korson uimahalli",address:"Kisatie 29, 01450 VANTAA",facts:"505857",through:"2027-03-31",previous:"1f7fc3063845bd63de759f29e994409f22c639cbcc78effd34e05f34dd5858fe",current:"0302c0e085123cc9fadf0b5781ccaae575ca9e59cbcd68a66e6f3b4b6fee1b93",proof:"a1122776eddb78a1ad3dd231b68a9fbdc2b3ac79fa0c6cc17f23a4fcce4cb014",
  successor:{checkedAt:"2027-01-02T04:03:00.630Z",proof:"91fff634b7dce667271591be3978ed295190e55710c3d2108d6cab4a9f357d5b",key:"49e1f224f0c28c18dc76272c210a2c917e81f6fd23b8219564e554f99d72b6e1"}},
 [myyrId]:{name:"Myyrmäen uimahalli",address:"Myyrmäenraitti 4, 01600 VANTAA",facts:"505910",through:"2027-03-06",previous:"98a5e9bcbc64ab7f04a289dc6fbead1b84c9e0b083b3327e35907eefee26d336",current:"82ae8cd5441fb2b127d547b17f946a2639e0bad9a81e21d967e1d95e86f2bd1d",proof:"ef06e357da5b7529971a62004cc42a4cfced37485bbc6bc210dbcfac4bfbf45c",
  successor:{checkedAt:"2027-01-02T04:03:02.781Z",proof:"84fbb2084ddfb0158cb77d73a983218349b2f6f0c13b776802dddcebd4b0a13f",key:"39d6c8112fc9362a8e48aafeec2ff026ecb40591b7c34f096d649b2707b07e77"}},
};
function destination(f,s){
  const spec=specs[f.id],url=finnishCityPoolUrl(f.id);
  return Boolean(spec&&f.name===spec.name&&f.operator==="Vantaa"&&f.municipalityCode==="092"&&f.sections[0]===s&&
    s.id===f.id&&s.name===spec.name&&s.address===spec.address&&s.environment==="indoor"&&s.website===url&&s.sources?.facts?.url==="https://api.lipas.fi/v1/sports-places/"+spec.facts&&s.sources?.hours?.url===url);
}
function linked(html){
  const $=load(html);
  return $('a[href]').toArray().some(a=>{
    if($(a).closest("[hidden],[aria-hidden=true i],[inert],[style*='display:none'],[style*='display: none']").length)return false;
    return $(a).attr("href")===article&&/Korson uimahalli sulkeutuu keväällä 2027/iu.test($(a).text());
  });
}
export function reviewedVantaaStatusUrl(f,s){return f.id===korsonId&&destination(f,s)?article:undefined;}
export function parseVantaaCurrentCalendar(html,source,id,extra,proofs={},parse=parseFinnishCityPool){
  const spec=specs[id];
  const successor=spec?.successor&&Date.parse(source.checkedAt)>=Date.parse(spec.successor.checkedAt)?spec.successor:null;
  if(!spec||source.url!==finnishCityPoolUrl(id)||dateIn(source)<from||dateIn(source)>spec.through||saunaDocument(html).digest!==(proofs.main??successor?.proof??spec.proof)||
    id===korsonId&&(!linked(html)||!extra||saunaDocument(extra).digest!==(proofs.article??articleProof)))throw Error("Vantaa hall calendar or confirmed closure announcement needs review");
  const p=parse(html,source,id,spec.through);
  if(id===korsonId){
    for(const kind of ["swim","entry"])p.exceptions.push({from:"2027-03-31",to:"2027-03-31",kind,unconfirmed:true});
  }
  if(successor){
    // Native current hall pages remove elapsed December exceptions. Both
    // remaining full programmes, including Korson final-day unknown and
    // Myyrmäki pool-specific closure days, are independently pinned.
    for(const row of p.hours)row.validFrom="2027-01-01";
    p.exceptions=p.exceptions.filter(row=>row.from>="2027-01-01");
    if(saunaTimetableKey(p)!==(proofs.key??successor.key))throw Error("Vantaa reviewed January timetable changed");
  }
  return id===korsonId?{...p,vantaaClosure:closure,vantaaStatus:{url:article,checkedAt:source.checkedAt}}:p;
}
export async function reviewedVantaaCurrentCalendar(f,s,html,source,read,canStartSource=()=>true){
  const spec=specs[f.id];if(!spec||dateIn(source)<from||!destination(f,s)||s.holidays?.length||s.sources?.specialHours||s.sources?.hoursSupplement||
    s.hours.some(h=>h.source?.url!==source.url))return;
  const key=saunaTimetableKey(s);
  if(![spec.previous,spec.current,spec.successor?.key].includes(key))return;
  if(f.id===korsonId){
    if(s.closure&&!same(s.closure,closure)||s.sources.status&&s.sources.status.url!==article)throw Error("Korson independent status must be preserved");
    if(!canStartSource())throw Error("Korson closure source budget");
    return parseVantaaCurrentCalendar(html,source,f.id,await read(article));
  }
  if(s.closure)throw Error("Myyrmäki independent closure must be preserved");
  return parseVantaaCurrentCalendar(html,source,f.id);
}
export function applyVantaaCurrentDetails(s,id,p){
  if(id===korsonId&&p.vantaaClosure){
    s.closure=p.vantaaClosure;
    s.sources.status=p.vantaaStatus;
    const old="Kaupungin tiedotteen mukaan Korson uimahalli suljetaan 31.3.2027.";
    s.visit={...s.visit,notes:[...(s.visit?.notes??[]).filter(n=>n!==old&&n!==closure.text),closure.text],
      links:[...(s.visit?.links??[]).filter(l=>l.url!==article),{title:"Kaupungin päätös Korson uimahallin sulkemisesta",url:article}]};
  }
  if(id===myyrId&&p.hours.some(h=>h.validTo==="2027-03-06")){
    // A sauna and pool outage is not a gym closure.
    for(const [date,text] of [["2027-01-07","Allasosasto suljettu korjaustöiden takia; kuntosali avoinna ilman sauna- ja uintimahdollisuutta."],["2027-03-06","Allasosasto suljettu uintikilpailujen vuoksi; kuntosali avoinna ilman sauna- ja uintimahdollisuutta."]]){
      const n={from:date,to:date,text,url:finnishCityPoolUrl(id)};
      if(!s.notices.some(e=>same(e,n)))s.notices.push(n);
    }
  }
}
