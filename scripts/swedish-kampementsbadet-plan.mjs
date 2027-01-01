// Stockholm KF 2026-06-15 §12 (KS 2026/505) adopted a revised
// direction and authorized further planning, not implementation.
// The supplied committee report's preliminary schedule (p5 and
// project details) proposed closure in summer 2028 and completion
// in 2029. Both public PDFs verified 1 Jan 2027; no current binding
// implementation decision was established. This is a dated planning
// note, never a current closure or an opening-hours claim.
export const kampementPlanNote="Kommunfullmäktige godkände fortsatt planering av Kampementsbadets ombyggnad den 15 juni 2026. Den preliminära tidsplanen i projektunderlaget anger stängt sommarsäsongen 2028 och färdigställande 2029. Genomförandebeslut och exakta datum var inte bekräftade vid granskningen 1 januari 2027. Kontrollera stadens aktuella besked.";
export const kampementPlanLinks=[
  {title:"Kommunfullmäktiges inriktningsbeslut 15 juni 2026, § 12",url:"https://meetingspublic.stockholm.se/welcome-sv/namnder-styrelser/fastighetsnamnden/mote-2026-09-29/agenda/ss12-den-15-juni-2026-reviderat-inriktningsbeslut-for-projekt-renovering-och-utveckling-av-kampementsbadet-del-av-norra-djurgarden-11pdf-90787?downloadMode=open#page=1"},
  {title:"Projektets preliminära tidplan (juni 2026)",url:"https://meetingspublic.stockholm.se/welcome-sv/namnder-styrelser/kommunfullmaktige/mote-2026-06-15/agenda/r2r7-utl-renovering-och-utveckling-av-kampementsbadet-norra-djurgarden-11-reviderat-inriktningsbeslutpdf?downloadMode=open#page=5"},
];
function matches(f,s){
  return f?.id==="kampementsbadet"&&f.name==="Kampementsbadet"&&f.operator==="Stockholms stad"&&f.municipalityCode==="0180"&&
    s?.id===f.id&&s.name===f.name&&s.address==="Sandhamnsgatan 64"&&s.environment==="outdoor"&&!s.reservationOnly&&
    s.website==="https://motionera.stockholm/hitta-utomhusbassang/utomhusbassang/kampementsbadet/";
}
export function refreshKampementPlan(facilities,_previous,_fetch,_try,stamp,today){
  const f=facilities.find(f=>f.id==="kampementsbadet"),s=f?.sections?.find(s=>matches(f,s));
  if(!s)return false;
  const visit=s.visit??{notes:[],links:[]};
  const notes=visit.notes.filter(note=>note!==kampementPlanNote);
  const links=visit.links.filter(link=>!kampementPlanLinks.some(known=>link.title===known.title&&link.url===known.url));
  if(today>="2027-01-01"&&today<="2027-05-31"&&Date.parse(stamp)>=Date.parse("2027-01-01T13:53:59.214Z")){
    notes.push(kampementPlanNote);links.push(...kampementPlanLinks);
  }
  if(JSON.stringify(notes)===JSON.stringify(visit.notes)&&JSON.stringify(links)===JSON.stringify(visit.links))return false;
  if(s.visit||notes.length)s.visit={...visit,notes,links};
  return true;
}
