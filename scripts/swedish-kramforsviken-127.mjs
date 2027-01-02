import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
// Published camping site coordinate, not the sauna door: https://husbilskompisar.se/stallplatskartan/kramforsvikens-camping
// Independently corroborated site by https://park4night.com/en/place/420167 and municipality
// https://xn--btliv-mra.kramfors.se/ (harbour coordinate, not used as the sauna pin).
const id="kramforsviken-bastu", url="https://kramforsviken.se/aktiviteter/";
const address="Kajvägen, Kramforsviken Camping & Båthamn",pin=[62.9395,17.7753];
export function scopeKramforsviken127(page,venue,section,checkedAt,previous){
 if(venue.id!==id)return;
 if(venue.url!==url||venue.name!=="Kramforsviken"||venue.operator!=="Kramforsviken Camping & Båthamn"||
    venue.municipalityCode!=="2282"||venue.address!==address||JSON.stringify(venue.location)!==JSON.stringify(pin)||
    venue.environment!=="indoor"||venue.reservationOnly!==true||section.id!==id)throw Error("Unexpected Kramforsviken sauna destination");
 const article=nordicPageFingerprint(page.html(),url);
 if(article.canonical!==url)throw Error("Unexpected Kramforsviken product page");
 const admission=kramforsvikenAdmission(article);
 const source={url,checkedAt},independent=Object.fromEntries(Object.entries(previous?.amenities??{}).filter(([,v])=>v?.source?.url&&v.source.url!==url));
 section.address=address;section.location=[...pin];section.reservationOnly=true;
 section.pools=previous?.pools??[];if(previous?.poolCount!==undefined)section.poolCount=previous.poolCount;else delete section.poolCount;
 section.hours=(previous?.hours??[]).filter(g=>g.source?.url&&g.source.url!==url);
 if(section.hours.length&&previous?.sources?.hours?.url&&previous.sources.hours.url!==url)section.sources.hours=previous.sources.hours;
 // The operator explicitly publishes three recurring private hire blocks
 // every day of the year; this is not continuous public swimming access.
 section.hours.push({label:"Bastu – bokningsbara tretimmarspass",kind:"swim",facilityOnly:true,weeklyBookingSlots:true,
   week:Array.from({length:7},()=>[{start:660,end:840,restricted:true,publicBookable:true},{start:870,end:1050,restricted:true,publicBookable:true},{start:1080,end:1260,restricted:true,publicBookable:true}]),source,
   notes:["Förbokning via telefon krävs. Publicerade fasta tretimmarspass gäller hela den privata bastun, inte tillgång till älvbadet eller garanterade lediga pass."]});
 section.sources.hours=source;
 section.amenities={sauna:{available:true,source},hotTub:{available:null},gym:{available:null},classes:{available:null},...independent};
 const notes=[...(venue.visit?.notes??[]),...(previous?.visit?.notes??[]).filter(n=>!n.startsWith("Bokningsbara tretimmarspass"))];
 notes.push("Bokningsbara tretimmarspass året runt varje dag kl. 11.00–14.00, 14.30–17.30 och 18.00–21.00. Högst åtta personer; ring för ledig tid.");
 const links=[...(venue.visit?.links??[])];for(const l of previous?.visit?.links??[])if(!links.some(x=>x.url===l.url&&x.title===l.title))links.push(l);
 section.visit={...section.visit,notes:[...new Set(notes)],links};
 section.admission=[...(previous?.admission??[]).filter(row=>row.url!==url),{...source,title:"Vedeldad bastu – 3 timmar",scope:"Hela bastun, upp till fyra personer",
  ...admission}];
 section.sources.facts=source;section.photos=previous?.photos??[];
}

export function kramforsvikenAdmission(article){
 if(article.canonical!==url)throw Error("Unexpected Kramforsviken product page");
 const scope=article.text.match(/Vedeldad bastu, 3 timmar Bokningsbara tider, alla dagar i veckan, året runt: kl\. 11\.00 – 14\.00 kl\. 14\.30 – 17\.30 kl\. 18\.00 – 21\.00 – Ta med egen ved och värm upp bastun själva (\d{3,5}):- – Vi värmer upp bastun och ställer fram ved att fortsätta elda med (\d{3,5}):- Priserna gäller för upp till 4 personer, därefter (\d{2,5}):- tillägg per person\. Bastun är lämplig för upp till 8 personer\./gu);
 if(scope?.length!==1)throw Error("Incomplete Kramforsviken named current hire product");
 const [own,heated,extra]=scope[0].match(/\d{2,5}(?=:-)/gu).map(Number);
 if(own<=0||heated<own||extra<=0)throw Error("Inconsistent Kramforsviken hire prices");
 return {prices:[`Egen ved och uppvärmning: ${own} kr`,`Förvärmd bastu med ved: ${heated} kr`,`Tillägg per person över fyra: ${extra} kr`],
 terms:["Priserna gäller hela bastun i tre timmar för upp till fyra personer. Max åtta personer; förbokning krävs. Kontrollera ledig tid och aktuellt pris med operatören."]};
}
