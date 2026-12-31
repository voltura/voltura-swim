import {dateIn,hoursEntry} from "./finnish-pool-hours-shared.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {finnishPreviousProgramme} from "./finnish-year-end-hours.mjs";

const id="fi-savitaipaleen-uimahalli",name="Savitaipaleen uimahalli";
const url="https://savitaipale.fi/uimahalli",from="2026-12-31",through="2027-06-13";
const proof="9d808226564447fe4be73cb7460a73806e56025c7b80e7cd8969c3385f394a36";
const i=(start,end)=>[{start,end}];
const week=[i(900,1110),i(360,510),i(900,1170),i(360,510),i(900,1110),i(720,1050),null];
function programme(source) {
  // The official season runs through June 13. The current ordinary list
  // contains only Monday–Saturday; Sunday is not asserted closed. December
  // 31 is missing, and "pe 1.1.2026" contradicts New Year's actual date.
  const hours={...hoursEntry("Yleisöuinti","swim",week,from,through,source),
    notes:["Uintiaika päättyy 30 minuuttia ennen uimahallin sulkemisaikaa. Uintiaika on 1,5 tuntia."]};
  const exceptions=[...["2026-12-31","2027-01-01"].map(from=>({from,to:from,kind:"swim",unconfirmed:true})),
    ...["2027-01-06","2027-03-26","2027-03-29","2027-05-01","2027-05-06"].map(from=>({from,to:from,kind:"swim",intervals:[]}))];
  return {hours:[hours],exceptions};
}
function previousWebsite(value) {
  try {
    const source=new URL(value);
    return source.protocol==="https:"&&source.hostname==="www.savitaipale.fi"&&
      source.pathname==="/media/ajankohtaista/kuntatiedote-2-26.pdf"&&source.hash==="#page=4";
  }catch{return false;}
}
export function savitaipaleCurrentRoute(original,now) {
  if(original?.id!==id||dateIn({checkedAt:now})<from)return original;
  return {id,url,through,reviewedFrom:from,
    matches(f,s) {
      return f.id===id&&f.name===name&&f.operator==="Savitaipale"&&f.municipalityCode==="739"&&f.sections.length===1&&
        s.id===id&&s.name===name&&previousWebsite(s.website)&&s.address==="Peltoinlahdentie 15, 54800 Savitaipale"&&
        s.environment==="indoor"&&s.sources?.hours?.url===url&&!f.upcoming&&!s.memberSwimming&&!s.reservationOnly&&
        !s.nonPublicAccess&&!s.closure;
    },
    parse(html,source,key) {
      const day=dateIn(source);
      if(key!==id||source.url!==url||day<from||day>through||reviewedArticleFingerprint(html,url).digest!==proof)
        throw Error("Savitaipale current operating edition changed");
      return programme(source);
    },
    ownsPrevious(s,result,now) {
      const source=s.sources?.hours;
      if(s.closure||s.holidays?.length||s.sources?.specialHours||s.sources?.hoursSupplement||source?.url!==url||
         !Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)>+new Date(now)||
         s.hours.some(h=>h.source?.url!==url||h.source?.checkedAt!==source.checkedAt))return false;
      const prior=finnishPreviousProgramme(s);
      return prior==="6068854089167a57c7e5f4643e6f0bceef4285cc19f4ad3240ed61157443411d"||prior===finnishPreviousProgramme(result);
    },
  };
}
