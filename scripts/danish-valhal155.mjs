import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://vandogidraetsby.vallensbaek.dk/valhal/faciliteter";
export const valhal155={
 sectionId:"dk-valhal-havbad",website,destination:["Valhal havbad","Vallensbæk Kommune","187","Valhal havbad","Vallensbæk Strandpark, 2665 Vallensbæk Strand","outdoor",false],
 url:"https://vi39vbad.klub-modul.dk/faq",checkedAt:"2027-01-02T11:49:26.245Z",digest:"190c81bc6db74521b84bbb10cba3dee13eaaac96b6d46e83f1401c09533d63d3",
 havet:{url:"https://www.badeforeninghavet.dk/aabningstider/",checkedAt:"2027-01-02T11:49:41.959Z",digest:"8b59dba52c6e73ea775ea215599183f0c3c385e09cd830facb047d78ce69c6df"},
 faq:{url:"https://www.badeforeninghavet.dk/faq-2/",checkedAt:"2027-01-02T11:49:26.099Z",digest:"de2d41931189694bc6b72b16eb471a8648a9a5eb5e880d4f8caf80e8e72c8009"},
 municipality:{url:"https://www.vallensbaek.dk/borger/idraet-fritid-kultur-og-foreningsliv/fritid/naturoplevelser",checkedAt:"2027-01-02T11:49:25.316Z",digest:"eea006c895b9894d056c7790f67bd5cca3313263e1c93a98d6678d3f905fdffe"},
 harbour:{url:"https://vhkb.dk/valhal/",checkedAt:"2027-01-02T11:49:27.139Z",digest:"084c6b4b8b75de8f742a0c8d352544e0bbe94a627850af797b9e540567dc73f1"},
 note:"Sauna og omklædning kræver gyldigt medlemskab af en af de to foreninger ved Valhal; de har hver deres tildelte tider. VI39 har aldersgrænse 18 år og vintertider til 20. juni 2027: tirsdag/torsdag 05.30–22.00, lørdag 05.30–13.30 og søndag 13.30–22.00. Havet har i uge 33–24 mandag/onsdag/fredag 05.30–22.00, lørdag 13.30–22.00 og søndag 05.30–13.30; medlemsarrangementer med saunagus kræver særskilt tilmelding. Børn har ikke adgang til VI39's sauna. Havet oplyser, at adgangsbroen ikke har gelænder og ikke saltes i vinterhalvåret. Kommunens og havnens beskrivelser af udendørsadgang har forskellig sæsonafgrænsning; bekræft offentlig adgang uden medlemskab samt aktuelle badeforhold hos kommunen før et vinterbesøg."
};
const links=[{title:"VI39 medlemskab og tildelte tider",url:valhal155.url},{title:"Havet medlemsåbning",url:valhal155.havet.url},{title:"Havet saunagus og adgangsbro",url:valhal155.faq.url},{title:"Kommunens havbad og sæson",url:valhal155.municipality.url}];
const pin=s=>s.location===undefined&&s.poolCount===undefined&&s.sources?.facts?.url===website&&same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),[["Havbassin","leisure",null]]);
export function applyValhal155(market,f,s,entry,time){
 const r=valhal155,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.havet.checkedAt)||at>=Date.parse("2027-06-21T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==website||entry.facility.directory!==website||!pin(s)||!pin(entry.section))return false;
 let changed=false;
 if(Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);changed=true;}
 if(Array.isArray(s.visit?.links))for(const link of links)if(!s.visit.links.some(x=>x.url===link.url)){s.visit.links.push({...link});changed=true;}
 return changed;
}
