import {saunaDocument} from "./fi-sauna-hours.mjs";
import {finnishPreviousProgramme} from "./finnish-year-end-hours.mjs";
import {dateIn,hoursEntry} from "./finnish-pool-hours-shared.mjs";
export const pajulahtiCurrentUrl="https://www.kolmekampusta.fi/fi/meista/tilat/pajulahden-uimahalli";
const website="https://www.kolmekampusta.fi/en/leisure/activities/pajulahti-swimming-hall";
const old="https://pajulahti.com/wp-content/uploads/2025/01/Yleishinnasto_2025_2.pdf#page=4";
const id="fi-pajulahden-uimahalli",from="2026-12-31",through="2027-01-31";
const proof="743d45bfca80d63998127cc96e7259496f1395ee08b8a743fda290e134de6694";
// The current Finnish venue page publishes public evening swims, whereas
// the older English page still refers to autumn 2025. Water aerobics are
// contingent on enrolment and other bookings and are not ordinary swims.
export function pajulahtiCurrentPool(reviewed=proof){
  return {id,url:pajulahtiCurrentUrl,reviewedFrom:from,through,
    matches(f,s){return f.id===id&&f.name==="Pajulahden uimahalli"&&f.operator===""&&f.municipalityCode==="398"&&
      f.sections.length===1&&f.sections[0]===s&&s.id===id&&s.name===f.name&&s.website===website&&s.environment==="indoor"&&s.address==="Pajulahdentie 167, 15560 Nastola"&&
      s.sources?.facts?.url==="https://api.lipas.fi/v1/sports-places/505933"&&!f.upcoming&&!s.reservationOnly&&!s.memberSwimming&&!s.nonPublicAccess&&!s.closure;},
    parse(html,source,key){
      if(key!==id||source.url!==pajulahtiCurrentUrl||dateIn(source)<from||dateIn(source)>through||saunaDocument(html).digest!==reviewed)
        throw Error("Pajulahti public evening swim programme needs review");
      const evening=()=>[{start:1080,end:1230}];
      const swim=hoursEntry("Yleisöuinti","swim",[[],evening(),[],evening(),[],[{start:1140,end:1260}],[]],from,through,source);
      swim.notes=["Iltauinti ti ja to: halli sulkeutuu klo 21, uintiaika päättyy klo 20.30. La: halli sulkeutuu klo 21.30, uintiaika päättyy klo 21.",
        "Osta lippu verkkokaupasta; uimahallilla ei ole kassapistettä. Viimeistä sisäänpääsyä ei ole ilmoitettu.",
        "Vesijumpat ma 4.1.–24.5. ja ke 6.1.–26.5.2027 klo 18–18.45 ovat erillisiä ryhmiä, jotka edellyttävät riittävää osallistujamäärää. Ei jumppaa 22.2. eikä 24.2.; mahdollinen 15–30 minuutin uinti riippuu muista varauksista."];
      const gate=hoursEntry("Viimeistä sisäänpääsyä ei ole vahvistettu","entry",Array(7).fill(null),from,through,source);
      return {hours:[swim,gate],exceptions:[{from,to:from,kind:"swim",intervals:[]}]};
    },
    ownsPrevious(s,result,now){
      const h=s.sources?.hours;
      if(s.closure||s.holidays?.length||s.sources?.specialHours||s.sources?.hoursSupplement)return false;
      if(h?.url===old&&h.checkedAt===""&&!s.hours.length&&!s.exceptions.length)return true;
      return h?.url===pajulahtiCurrentUrl&&Number.isFinite(Date.parse(h.checkedAt))&&Date.parse(h.checkedAt)<=+new Date(now)&&
        s.hours.every(e=>e.source?.url===h.url&&e.source?.checkedAt===h.checkedAt)&&finnishPreviousProgramme(s)===finnishPreviousProgramme(result);
    },
  };
}
