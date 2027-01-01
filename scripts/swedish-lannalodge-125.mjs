import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
// Provider's current two separately bookable products. Independent resort
// entrance pin at exact Lanna Golfbana 4: Golfguiden, checked 2027-01-01.
// Municipality explicitly identifies Lannalodge in Lanna, Lekeberg.
const entries={
 "lannalodge-spa":{url:"https://lannalodge.se/spapaket/",environment:"mixed",proof:["spaentré från 150 kr per person","I vår spa- och wellness avdelning hittar ni följande upplevelser","Aromångbastu 100 % fukt, 45 grader","Utomhusjacuzzi ( kallbad) på balkongen","Jacuzzin är ett kallbad i bastuvärld","Utomhusjacuzzi på bottenvåningen","Varm pool med infinity","Vinterträdgård"]},
 "lannalodge-beach-club":{url:"https://lannalodge.se/beach-club/",environment:"outdoor",proof:["Infinitypool 3 x 14 meter med ett vattenfall","17 solbäddar","500kr per solbädd","700kr för heldag per solbädd","Max 2 personer per solbädd","Sommaröppet kl 11:00-18:00 alla dagar","18 års åldersgräns."]}
};
export function scopeLannalodge125(page,venue,section,checkedAt,previous){
 const r=entries[venue.id];if(!r)return;
 if(venue.facilityId!=="lannalodge"||venue.url!==r.url||venue.address!=="Lanna Golfbana 4"||JSON.stringify(venue.location)!=="[59.24067,14.90417]"||venue.environment!==r.environment||venue.reservationOnly!==true||section.id!==venue.id)throw Error("Unrecognized Lannalodge destination");
 const article=nordicPageFingerprint(page.html(),r.url);
 if(article.canonical!==r.url||!r.proof.every(text=>article.text.includes(text)))throw Error("Lannalodge exact scope changed");
 const receipt={url:r.url,checkedAt};
 section.address=venue.address;section.location=[...venue.location];section.reservationOnly=true;
 section.hours=(previous?.hours??[]).filter(g=>g.source?.url&&g.source.url!==r.url);
 if(section.hours.length&&previous?.sources?.hours?.url&&previous.sources.hours.url!==r.url)section.sources.hours=previous.sources.hours;
 // Preserve any separately verified interruption. Seasonal hours are only
 // published as a note, since the current source provides no start/end date.
 if(previous?.closure?.url&&previous.closure.url!==r.url)section.closure=previous.closure;
 else delete section.closure;
 const independent=Object.fromEntries(Object.entries(previous?.amenities??{}).filter(([,v])=>v?.source?.url&&v.source.url!==r.url));
 section.amenities={sauna:{available:null},hotTub:{available:null},gym:{available:null},classes:{available:null},
   relaxArea:{available:true,source:receipt},...independent};
 const prior=(previous?.admission??[]).filter(row=>row.url!==r.url);
 if(venue.id==="lannalodge-spa"){
   section.amenities.sauna=independent.sauna??{available:true,source:receipt};
   section.pools=previous?.pools?.length?previous.pools:[{name:"Varm infinitypool",kind:"leisure"},{name:"Utomhusjacuzzi",kind:"leisure"},{name:"Kallbad",kind:"leisure"}];
   section.admission=[...prior,{...receipt,title:"Spaentré – publicerat frånpris",scope:"Lannalodge Spa & Bastuvärld",prices:["Spaentré från 150 kr/person"],terms:["Frånpris; varierar med dag och tid. Kontrollera vald sittning och aktuellt pris i bokningen."]}];
 }else{
   section.pools=previous?.pools?.length?previous.pools:[{name:"Infinitypool",kind:"leisure",length:14,width:3}];
   // A summer-only price list has no 2027 date confirmation. Keep it as a
   // source-linked note, not a current dated quote or opening timetable.
   if(prior.length)section.admission=prior;else delete section.admission;
 }
 const notes=[...(venue.visit?.notes??[]),...(previous?.visit?.notes??[])];
 const links=[...(venue.visit?.links??[])];for(const l of previous?.visit?.links??[])if(!links.some(x=>x.url===l.url&&x.title===l.title))links.push(l);
 section.visit={...section.visit,notes:[...new Set(notes)],links};
 section.sources.facts=receipt;section.photos=previous?.photos??[];
}
