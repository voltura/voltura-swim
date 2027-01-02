import {isDeepStrictEqual} from "node:util";
const url="https://www.sandefjord.kommune.no/kultur-idrett-fritid/idrett-og-idrettsanlegg/idrettshaller-og-idrettsanlegg/svommehaller/andebu-svommehall.30739.aspx";
// The unchanged operator page contains a coarse 12m / ca28°C summary.
// Its ordinary publicly openable, specifically named "Om svømmebassenget"
// answer gives 12.5×10 m and approx28–32°C. The independent public local
// activity listing also names the same Andebu school pool12.5×10,
// native00:47:41.362Z f9d58cb4132e0e09e88619654a7ee0ff0f162ea2817a28eb79bc734923af5403.
// Keep both published precisions transparent, no actual water reading.
export const andebuDetail130={
 sectionId:"no-andebu-svommehall",website:url,destination:["Andebu svømmehall","Sandefjord kommune","3907","Andebu svømmehall","Andebu Sentrum 8, 3158 Andebu","indoor",false],
 url,checkedAt:"2027-01-02T00:46:29.121Z",digest:"380ec11394716d99a12b4c0f40de3485a429ff1a58349e75a021fea274cb079d",andebuDetail130:true,inventory:[],
 pools:[{name:"Svømmebasseng",measuredLength:12.5,width:10,temperatureRangeApproximate:[28,32],proof:"Svømmebasseng er 12,5 x 10 m. Nyoppussede garderober. Vannet er ca. 28-32 grader."}]
};
const former="Barn under 13 år må ha følge med voksen. Bassenget ligger ved Andebu ungdomsskole. Kommunens beskrivelser av bassenglengde og vanntemperatur spriker; nøyaktige mål og temperatur er ikke bekreftet.";
const note="Barn under 13 år må ha følge med voksen. Bassenget ligger ved Andebu ungdomsskole. Kommunens detaljerte bassengopplysninger angir 12,5 × 10 m og omtrent 28–32 °C, mens kortomtalen oppgir 12 × 10 m og ca. 28 °C. Målene er operatørens publiserte opplysninger; temperaturintervallet er ikke en aktuell måling eller garanti.";
export function recordAndebuDetail130(section,review,source,rechecked){
 if(!isDeepStrictEqual(review,andebuDetail130)||section.id!==review.sectionId||section.website!==url||
  section.name!==review.destination[3]||section.address!==review.destination[4]||section.environment!=="indoor"||section.reservationOnly||section.poolCount!==undefined||
  !isDeepStrictEqual(section.location,[59.30475588614467,10.171857657938027])||source.url!==url||!(Date.parse(source.checkedAt)>=Date.parse(review.checkedAt)))return false;
 const prior=section.sources.poolMeasurements,existing=section.pools?.[0];
 if(section.pools?.length!==1||prior?.url!==url||!(Date.parse(prior.checkedAt)>=Date.parse("2027-01-01T10:58:31.351Z"))||!(Date.parse(prior.checkedAt)<=Date.parse(source.checkedAt)))return false;
 const blank=isDeepStrictEqual(existing,{name:"Svømmebasseng",width:10});
 const same=rechecked&&Date.parse(prior.checkedAt)>=Date.parse(review.checkedAt)&&isDeepStrictEqual(existing,{name:"Svømmebasseng",width:10,length:12.5,temperatureRangeApproximate:[28,32],temperatureSource:prior});
 if(!blank&&!same)return false;
 section.pools=[{...existing,length:12.5,temperatureRangeApproximate:[28,32],temperatureSource:{...source}}];section.sources.poolMeasurements={...source};
 section.visit??={notes:[],links:[]};section.visit.notes=section.visit.notes.map(x=>x===former?note:x);if(!section.visit.notes.includes(note))section.visit.notes.push(note);
 if(!section.visit.links.some(x=>x.url===url))section.visit.links.push({title:"Kommunens bassengdetaljer",url});
 return true;
}
