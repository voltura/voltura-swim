// The pool owner Transtrands Besparingsskog publishes its proposed
// redevelopment in Vår Besparing, issue 2/2026, page 5. Native 8-page
// PDF read 2027-01-02, SHA256 bc50192018dd7f5f0e44d6b904d2b07f4f34652382632852d58e1a8384149e60.
// The currently published operator describes the existing 25m pool and
// seasonal closure; no confirmed project start or completion was found.
// Keep these as plans, not current sauna, access or opening hours facts.
export const tjarnhedenPlanNote160="Ägaren Transtrands Besparingsskog beskriver i Vår Besparing nr 2/2026 ett förslag om renovering och uppgradering av Tjärnhedsbadet, med flytt av simbassängen och nya omklädningsrum, dusch och bastu i markplanet. Byggstart, genomförande och datum för återöppning var inte bekräftade vid granskningen 2 januari 2027. Uppgifterna avser ett förslag, inte färdiga faciliteter.";
export const tjarnhedenPlanLink160={title:"Ägarens renoveringsförslag i Vår Besparing nr 2/2026, sidan 5",url:"https://www.transkog.se/wp-content/uploads/VarBesparing_Nr-2_2026.pdf#page=5"};
const operatorLink={title:"Befintligt Tjärnhedsbad och aktuella besked från Sälens IF",url:"https://www.svenskalag.se/salensif/sida/73635/tjarnhedsbadet"};
const same=(a,b)=>a?.title===b.title&&a?.url===b.url;
const matches=(f,s)=>f?.id==="tjarnhedsbadet"&&f.name==="Tjärnhedsbadet"&&f.operator==="Transtrands Besparingsskog"&&f.municipalityCode==="2023"&&
 s?.id===f.id&&s.name===f.name&&s.address==="Tjärnhedens idrottsplats"&&s.environment==="outdoor"&&!s.reservationOnly&&s.website===operatorLink.url;
export function refreshTjarnhedenPlan160(facilities,_previous,_fetch,_try,stamp,today){
 const f=facilities.find(f=>f.id==="tjarnhedsbadet"),s=f?.sections?.find(s=>matches(f,s));
 if(!s)return false;
 const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==tjarnhedenPlanNote160),links=visit.links.filter(l=>!same(l,tjarnhedenPlanLink160)&&!same(l,operatorLink));
 if(today>="2027-01-02"&&today<="2027-05-31"&&Date.parse(stamp)>=Date.parse("2027-01-02T13:46:00.000Z")){
   notes.push(tjarnhedenPlanNote160);
   if(!links.some(l=>l.url===tjarnhedenPlanLink160.url))links.push(tjarnhedenPlanLink160);
   if(!links.some(l=>l.url===operatorLink.url))links.push(operatorLink);
 }
 if(JSON.stringify(notes)===JSON.stringify(visit.notes)&&JSON.stringify(links)===JSON.stringify(visit.links))return false;
 if(s.visit||notes.length)s.visit={...visit,notes,links};
 return true;
}
