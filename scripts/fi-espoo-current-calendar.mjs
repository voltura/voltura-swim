import {saunaDocument,saunaTimetableKey} from "./fi-sauna-hours.mjs";
import {finnishCityPoolUrl,parseFinnishCityPool} from "./finnish-icelandic-pool-hours.mjs";
import {dateIn} from "./finnish-pool-hours-shared.mjs";
const from="2026-12-31";
const specs={
  "fi-espoonlahden-uimahalli":{name:"Espoonlahden uimahalli",address:"Espoonlahdenkuja 4, 02320 Espoo",facts:"505790",through:"2027-05-09",
    proof:"f4321fc01a89485345e85c832bc2d3054bdfda76862d0e05799c5d9e867657db",previous:"aa29d2b3361f49c4f74b312b0596e802f821b57ece93446a0b1a26660b72a310",current:"8708255f80a44c92a1ecccd20c51151504bd039d9330dde0f82d751f0f3576a8",
    // Exact current municipal January edition removes only the elapsed
    // December cash-desk exception rows; all current competition and
    // holiday rows and both weekly programmes were independently checked.
    successor:{checkedAt:"2027-01-02T01:27:28.654Z",proof:"a73706b6ba3fc2218a4084a5357ed76ce4a899b2e07f60706c2a376bdf1eabbd",
      key:"5f4f8c49ab0e849bbe8c54551367b1df562fe18c4d766d30e62c4b0f36873cc8"}},
  "fi-keski-espoon-uimahalli":{name:"Keski-Espoon uimahalli",address:"Kaivomestarinniitty 2, 02770 Espoo",facts:"505843",through:"2027-01-31",
    proof:"0e3e2ac21a85c6af4b1e4d212a6f58a772742ce2e0a54753d961aabe4ccd16eb",previous:"688e4855af2e2955fc547f617cea4f40d2ebb75a590ed52bf37d058511d8016d",current:"4d0798a98394691fc8808259dd3e16e62468f2f07941b120b13fadfd4d96c3a1",
    successor:{checkedAt:"2027-01-02T04:02:58.087Z",proof:"192762b2c019a7552fa12542b86cde67ef468a6ed8d19bee4fa3d846e55326d5",
      key:"a151fe28a97083c36958c78a8a1efaef3a9f91e106de2f43eb6a32e169558aa3"}},
  "fi-leppavaaran-uimahalli":{name:"Leppävaaran uimahalli",address:"Veräjäpellonkatu 15, 02650 Espoo",facts:"505889",through:"2027-01-31",
    proof:"ce3abf4d3435dae612c355cff36a5b00626f59d7245f05263567ab6fbb32beb8",previous:"c0872b47ee4ee3557bea8ac2cc39c1ef514acc10263fbf22fbb8a220bb6690a7",current:"63a5b3f7d9e3c46755ecf829c10a3a96af6d0a711c349eaa571cf946a5f298ba",
    successor:{checkedAt:"2027-01-02T04:02:59.741Z",proof:"82395385cbcfade2f2f0e8882974cbc8b57b907490c8360c61cdf3bc9a04893a",
      key:"b87b2a500841684665fbd49d32dfe9076625fea9089a67581059a5bf4dcd7c06"}},
};
export function parseEspooCurrentCalendar(html,source,id,spec=specs[id],parse=parseFinnishCityPool){
  const successor=spec?.successor&&Date.parse(source.checkedAt)>=Date.parse(spec.successor.checkedAt)?spec.successor:null;
  if(!spec||source.url!==finnishCityPoolUrl(id)||dateIn(source)<from||dateIn(source)>spec.through||saunaDocument(html).digest!==(successor?.proof??spec.proof))throw Error("Espoo reviewed current pool calendar needs review");
  const p=parse(html,source,id,spec.through);
  function dated(date,values){
    for(const kind of ["swim","entry"]){
      const value=values?.[kind],record={from:date,to:date,kind,...(value===undefined?{unconfirmed:true}:{intervals:value})};
      const index=p.exceptions.findIndex(e=>e.from===date&&e.to===date&&e.kind===kind);
      if(index===-1)p.exceptions.push(record);else p.exceptions[index]=record;
    }
  }
  if(id==="fi-leppavaaran-uimahalli")dated("2027-01-01",{swim:[],entry:[]}); // exact current holiday banner
  if(id==="fi-keski-espoon-uimahalli"){
    // The women's session is explicitly on break through Jan3. Ordinary
    // public Sunday starts 11:00; do not make a new 09:00 walk-in.
    const [swim,entry]=p.hours;
    dated("2027-01-03",{swim:swim.week[6].filter(i=>!i.restricted),entry:entry.week[6].filter(i=>!i.restricted)});
    swim.notes=["Naisten uintivuoro jatkuu 10.1.2027 sunnuntaisin klo 9–10.30; normaali yleisöuinti alkaa sunnuntaisin klo 11."];
  }
  if(id==="fi-espoonlahden-uimahalli"){
    // The current municipal calendar lists named competition days and
    // March 25/28 reduced desk hours. Keep unlisted public holidays unknown.
    for(const date of ["2027-03-29","2027-04-30","2027-05-01","2027-05-06"])dated(date);
  }
  if(successor){
    // Native Jan2 review for each exact hall confirmed the complete
    // remaining January/season programme is unchanged. Do not retain or
    // renew already elapsed December holiday rows.
    for(const row of p.hours)row.validFrom="2027-01-01";
    p.exceptions=p.exceptions.filter(row=>row.from>="2027-01-01");
    if(saunaTimetableKey(p)!==successor.key)throw Error("Espoo reviewed January timetable changed");
  }
  return p;
}
export function reviewedEspooCurrentCalendar(f,s,html,source){
  const spec=specs[f.id];if(!spec||dateIn(source)<from)return;
  const url=finnishCityPoolUrl(f.id);
  if(f.name!==spec.name||f.operator!=="Espoo"||f.municipalityCode!=="049"||f.sections[0]!==s||s.id!==f.id||s.name!==f.name||s.address!==spec.address||
    s.website!==url||s.environment!=="indoor"||s.sources?.facts?.url!=="https://api.lipas.fi/v1/sports-places/"+spec.facts||s.sources?.hours?.url!==url||
    s.closure||s.holidays?.length||s.sources.specialHours||s.sources.hoursSupplement||s.hours.some(h=>h.source?.url!==url))return;
  const key=saunaTimetableKey(s);
  if(![spec.previous,spec.current,spec.successor?.key].includes(key))return;
  return parseEspooCurrentCalendar(html,source,f.id);
}
