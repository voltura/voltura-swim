import { isDeepStrictEqual as same } from "node:util";
import { bjorkebadetArticleFingerprint,bjorkebadetHours } from "./norwegian-bjorkebadet-article.mjs";

const id="no-bjorkebadet",home="https://www.bjorkebadet.no/",date="2026-12-31";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const location=[59.8828764986323,11.563436342905138];
const proof="b03ee9a856f99fdb91a212a94b1435610190acdd155604cd126eaddb90eb4c9a";
export const bjorkebadetProgramme=source=>({
  hours:[{kind:"swim",label:"Publikumsbad",week:Array(7).fill(null),source,validFrom:date,validTo:date,notes:["Operatørens publiserte program gjelder 2026. Åpningstidene i 2027 er ikke bekreftet."]}],
  exceptions:[{kind:"swim",from:date,to:date,intervals:[]}]
});
export function bjorkebadetYearEndRoute(facility,now){
  if(facility.id!==id||local.format(now)<date)return;
  return {id,through:date,url:key=>key===id?bjorkebadetHours:undefined,filtersWhenUnmatched:true,
    matches(f,s){
      const source=s.sources?.hours;
      if(f.id!==id||f.name!=="Bjørkebadet"||f.operator!=="Aurskog-Høland kommune"||f.municipalityCode!=="3226"||f.sections.length!==1||
        f.upcoming||s.id!==id||s.name!==f.name||s.website!==home||s.environment!=="indoor"||s.address!=="Bassengveien 2, 1940 Bjørkelangen"||!same(s.location,location)||
        s.reservationOnly||s.memberSwimming||s.nonPublicAccess||s.closure||s.holidays?.length||s.sources?.specialHours||s.sources?.hoursSupplement||
        source?.url!==bjorkebadetHours||!Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)>+now)return false;
      const expected=bjorkebadetProgramme(source);
      return same(s.hours,expected.hours)&&same(s.exceptions,expected.exceptions);
    },
    parse(html,source,key){
      if(key!==id||bjorkebadetArticleFingerprint(html,bjorkebadetHours).digest!==proof)throw Error("Changed Bjørkebadet 2026 hours");
      return bjorkebadetProgramme(source);
    }
  };
}
