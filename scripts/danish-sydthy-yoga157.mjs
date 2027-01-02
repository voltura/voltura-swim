import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.sydthykurbad.dk/aabningstider-sydthy-kurbad",url="https://www.sydthykurbad.dk/arrangementer";
export const sydthyYoga157={
 sectionId:"dk-sydthy",website,directory:website,destination:["Sydthy Kurbad","Sydthy Kurbad","787","Sydthy Kurbad","Idrætsvej 5, 7760 Hurup Thy","mixed",false],url,
 checkedAt:"2027-01-02T12:45:25.232Z",digest:"49b48926d0d121c63a661800276aae3a7b92e669a7aff1d33351323bceeab207",
 organizer:"Luna Sommer - Yoga & Mind",ticketLink:"https://billetto.dk/users/luna-sommer-yoga-mind",
 dates:["2027-01-08","2027-02-12","2027-04-02","2027-05-21"],program:["10:00–11:00 Mindful Yoga","11:00–12:00 Gong- og klangbad i varmtvandsbassin","12:00–13:00 Meditativ saunagus"],
 guidance:"Sydthy Kurbad annoncerer fire særskilt bookbare Yoga, Gong & Gus-dage med Luna Sommer – 8. januar, 12. februar, 2. april og 21. maj 2027. Der er mindful yoga i festlokalet kl. 10–11, efterfulgt af klangbad og saunagus. Dette er et særligt dagsarrangement med tilmelding, ikke et almindeligt ugentligt hold eller en inkluderet ydelse ved almindelig entré. Kontroller pladser, pris og program hos arrangøren."
};
const pin=s=>same(s.location,[56.7524131,8.415601])&&s.poolCount===undefined&&s.sources?.facts?.url===website&&(same(s.pools,[])||same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null,p.quantity??null]),[["Massagebassin","leisure",null,null],["Udendørs spa","leisure",null,null],["Vildmarksbad","leisure",null,2]]));
const unknown=a=>a===undefined||same(a,{available:null});
export function applySydthyYoga157(market,f,s,entry,time){
 const r=sydthyYoga157,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-05-22T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s)||!pin(entry.section)||!unknown(s.amenities.classes)||!unknown(entry.section.amenities.classes))return false;
 s.amenities.classes={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-05-21",guidance:r.guidance};return true;
}