import {saunaTimetableKey} from "./fi-sauna-hours.mjs";
import {winterDocument} from "./nordic-winter-document.mjs";
import {dateIn,hoursEntry} from "./finnish-pool-hours-shared.mjs";
const id="fi-jarvisydamen-jarvikylpyla",through="2027-01-31";
const eveningUrl="https://www.jarvisydan.com/iltakylpyla/";
const eveningProof="f5fd89bd01fe03e4822fe336a074da93c6f6ee69d87aa430b7a52855889eca65";
const prior="4e8ffad2997ad669596e732ef5af4bcbaa3be2dd8181e4eebe84ef408ad6e46c";
export function jarvisydanEveningRoute(legacy,now,proof=eveningProof){
  if(legacy?.id!==id||dateIn({checkedAt:now})<"2026-12-31")return legacy;
  return {...legacy,extraUrl:eveningUrl,reviewedFrom:"2026-12-31",
    matches(f,s){return Boolean(legacy.matches(f,s)&&f.id===id&&s.id===id&&(!s.sources.hoursSupplement||s.sources.hoursSupplement.url===eveningUrl));},
    parse(html,source,key,extra){
      if(!extra||winterDocument(extra).digest!==proof)throw Error("Järvisydän evening swimming and admission needs review");
      const result=legacy.parse(html,source,key),eveningSource={url:eveningUrl,checkedAt:source.checkedAt};
      // The 20:30–21:00 gate is specific to the separately sold evening
      // programme. A section-wide gate would suppress ordinary daytime visits.
      const evening=hoursEntry("Romanttinen iltakylpylä (ennakkovaraus, aikuiset)","swim",
        [...Array.from({length:6},()=>[{start:1230,end:1350,restricted:true,note:"Varaus vaaditaan; vain aikuisille",publicBookable:true}]),[]],
        "2026-12-31",through,eveningSource);
      evening.notes=["Sisäänpääsy klo 20.30–21.00. Ennakkovaraus pakollinen; verkkovaraukset edellisenä päivänä klo 16 mennessä. Saman päivän varaus hotellin tai kylpylän vastaanotossa."];
      return {...result,hours:[...result.hours,evening],hoursSupplement:eveningSource};
    },
    ownsPrevious(s,result,now){
      const checked=src=>src?.checkedAt&&Date.parse(src.checkedAt)<=+new Date(now);
      if(!checked(s.sources?.hours)||s.sources.hours.url!==legacy.url||s.closure||s.holidays?.length||s.sources.specialHours||
         s.hours.some(h=>!checked(h.source)))return false;
      const key=saunaTimetableKey(s),supp=s.sources.hoursSupplement;
      return key===prior&&!supp||key===saunaTimetableKey(result)&&supp?.url===eveningUrl&&checked(supp);
    },
  };
}
