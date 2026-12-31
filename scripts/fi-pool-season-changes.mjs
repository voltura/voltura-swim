import {saunaDocument} from "./fi-sauna-hours.mjs";
import {finnishPreviousProgramme} from "./finnish-year-end-hours.mjs";
import {dateIn,hoursEntry,parseInterval} from "./finnish-pool-hours-shared.mjs";
const from="2026-12-31";
const specs={
  "fi-kylpyla-sanifani":{
    name:"Kylpylä SaniFani",code:"208",operator:"Kalajoen Hiekkasärkät Oy",address:"Jukupolku 3, 85100 Kalajoki",
    website:"https://sanifani.fi/aukioloajat-ja-hinnasto/",url:"https://sanifani.fi/",facts:"https://api.lipas.fi/v1/sports-places/609447",
    proof:"6e26824a5c872fadd19a9dd01c5ea75f0a0f3df52b90d85c22ccea874ecf099d",previous:"d94e8caf4e7904a53e745afe55c3cfb8beeba273c3f7d4cf2a65604bf7406376",through:"2027-02-28",
    waterOffset:-15,entryName:"Sisäänpääsy",ordinary:[["2026-12-31","2027-01-10",["14-20","14-20","7-9+14-20","14-20","14-20","10-20","10-18"],"Kylpylä ja uimahalli."],
      ["2027-01-11","2027-01-17",["14-20","14-20","14-20","14-20","14-20","10-18","10-18"],"Vain uimahalli avoinna; kylpylä suljettu, ei aamu-uintia."],
      ["2027-01-18","2027-02-01",Array(7).fill(""),"Kylpylä-uimahallin täyssulku."],
      ["2027-02-02","2027-02-28",["14-20","14-20","7-9+14-20","14-20","14-20","10-18","10-18"],"Uimahallin ilmoitettu aukiolo 2.2. alkaen; kylpylän uudelleenavauspäivää ei ole ilmoitettu."]],
    changes:{"2026-12-31":"10-20","2027-01-01":"10-18","2027-01-06":"10-18"},
  },
  "fi-heinolan-uimahalli":{
    name:"Heinolan uimahalli",code:"111",operator:"Heinola",address:"Urheilukatu 3, 18100 HEINOLA",
    website:"https://www.heinola.fi/hyvinvointi-ja-vapaa-aika/liikunta-ja-ulkoilu/uimahalli/",url:"https://www.heinola.fi/hyvinvointi-ja-vapaa-aika/liikunta-ja-ulkoilu/uimahalli/uimahallin-aukioloajat/",facts:"https://api.lipas.fi/v1/sports-places/505799",
    proof:"3265cdf2493a3c858f5dbc86f162fa6efea92e0547b79826253c54a348fb3562",previous:"a5417cc31664c9d3bdb747173ef4f924542b121c7432f0634b7b7ccb1a391434",through:"2027-08-15",
    waterOffset:-30,entryName:"Kassa",ordinary:[["2026-12-31","2027-05-02",["12-19:30","8-20","8-20","8-20","12-19:30","10-16","10-16"],"Aamu-uinti tiistaisin ja torstaisin klo 6–8 vain sarjakortilla; erillinen ohjelma, ei kassan aukioloa."],
    ["2027-05-03","2027-05-30",["12-19:30","8-14","12-19:30","8-14","","10-16","10-16"],"Aamu-uinti tiistaisin ja torstaisin klo 6–8 vain sarjakortilla; erillinen ohjelma, ei kassan aukioloa."],
    ["2027-05-31","2027-08-15",Array(7).fill(""),"Uimahalli suljettu."]],
    changes:{"2026-12-31":"","2027-01-01":"","2027-01-06":"10-16","2027-03-26":"","2027-03-27":null,"2027-03-28":null,"2027-03-29":"10-16","2027-04-30":"","2027-05-01":"","2027-05-06":null,"2027-05-09":"","2027-05-16":null},
  }
};
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
const day=(row,offset)=>row?row.split("+").map(part=>{const interval=parseInterval(part);return {...interval,end:interval.end+offset};}):[];
export function poolSeasonChangeRoute(legacy,now,proof){
  const spec=specs[legacy?.id];
  if(!spec||dateIn({checkedAt:now})<from)return legacy;
  const {name,code,operator,address,website,url,facts,through}=spec,id=legacy.id;
  return {...legacy,reviewedFrom:from,through,
    matches(f,s){return f.id===id&&f.name===name&&f.operator===operator&&f.municipalityCode===code&&f.sections.length===1&&f.sections[0]===s&&
      s.id===id&&s.name===name&&s.address===address&&s.environment==="indoor"&&s.website===website&&s.sources?.facts?.url===facts;},
    parse(html,source,key){
      if(key!==id||source.url!==url||dateIn(source)<from||dateIn(source)>through||saunaDocument(html).digest!==(proof??spec.proof))throw Error("Finnish pool season programme needs review");
      const hours=[],exceptions=[];
      for(const [kind,label,offset] of [["swim","Yleisöuinti",spec.waterOffset],["entry",spec.entryName,-60]]){
        for(const [start,end,week,note] of spec.ordinary){
          const group=hoursEntry(label,kind,week.map(row=>day(row,offset)),start,end,source);
          group.notes=[note];
          hours.push(group);
        }
        for(const [date,row] of Object.entries(spec.changes))exceptions.push({from:date,to:date,kind,...(row===null?{unconfirmed:true}:{intervals:day(row,offset)})});
      }
      return {hours,exceptions};
    },
    ownsPrevious(s,result,now){
      const h=s.sources?.hours;
      if(h?.url!==url||!checked(h,now)||s.closure||s.holidays?.length||s.sources?.specialHours||s.sources?.hoursSupplement||
        s.hours.some(e=>e.source?.url!==url||!checked(e.source,now)))return false;
      const key=finnishPreviousProgramme(s);return key===spec.previous||key===finnishPreviousProgramme(result);
    },
  };
}
