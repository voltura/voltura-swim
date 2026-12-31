import { isDeepStrictEqual as same } from "node:util";
import { winterDocument } from "./nordic-winter-document.mjs";
import { dateIn,hoursEntry } from "./finnish-pool-hours-shared.mjs";

const id="fi-ahveniston-maauimala",name="Ahveniston maauimala";
const website="https://api.lipas.fi/v1/sports-places/515409",url="https://www.appara.fi/ahveniston-maauimala";
const from="2026-12-31",through="2027-03-31";
const note="Maauimalan kesäkausi 2026 on päättynyt. Maauimala avautuu jälleen loppukeväästä 2027; tarkkaa avauspäivää ei ole ilmoitettu.";
const closure={from,to:through,text:note,url};
function programme(source){return {hours:[hoursEntry("Yleisöuinti","swim",Array.from({length:7},()=>[]),from,through,source)],exceptions:[]};}
export const ahvenistoSeasonClosure={
  id,url,through,
  matches(f,s) {
    return f.id===id&&f.name===name&&f.operator==="Hämeenlinna"&&f.municipalityCode==="109"&&f.sections.length===1&&
      s.id===id&&s.name===name&&s.website===website&&s.sources?.facts?.url===website&&
      s.address==="Olympiakatu 18-20, 13130 Hämeenlinna"&&s.environment==="outdoor"&&
      Array.isArray(s.location)&&s.location.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-[60.9931438777761,24.4217171307943][i])<0.0001)&&
      !f.upcoming&&!s.memberSwimming&&!s.reservationOnly&&!s.nonPublicAccess;
  },
  parse(html,source,key) {
    const checked=dateIn(source),p=winterDocument(html);
    // winterDocument includes the actual header containing the season
    // notice; the ordinary article fingerprint removes that header.
    if(key!==id||source.url!==url||checked<from||checked>through||p.title!==name||
      p.digest!=="9e3f545c0429f2b9a9088835ff7b896c112a1e9945001268e6aa34cc7bfcb528"||
      !p.text.includes("Kiitos kesäkaudesta 2026 - maauimala avautuu taas loppukeväästä 2027!"))
      throw Error("Ahveniston seasonal closure changed; needs review");
    return programme(source);
  },
  ownsPrevious(s,result,now) {
    const h=s.sources?.hours;
    if(s.holidays?.length||s.exceptions?.length||s.sources.hoursSupplement||s.sources.specialHours)return false;
    if(h?.url===website&&h.checkedAt===""&&!s.hours.length&&!s.closure&&!s.sources.status)return true;
    return h?.url===url&&Date.parse(h.checkedAt)<=+new Date(now)&&same(s.hours,programme(h).hours)&&
      same(s.closure,closure)&&s.sources.status?.url===url&&Date.parse(s.sources.status.checkedAt)<=+new Date(now)&&same(result.exceptions,[]);
  },
  visitor(s,source) {
    return {fields:{closure,visit:{...s.visit,notes:[...new Set([...(s.visit?.notes??[]),note])],
      links:(s.visit?.links??[]).map(l=>l.url===website&&l.title==="Aukiolo ja sisäänpääsy"?{...l,url}:l)}},
      sources:{status:source,visit:source}};
  }
};
