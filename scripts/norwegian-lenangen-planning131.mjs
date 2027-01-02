export const lenangenPlanning131={
 url:"https://www.lyngen.kommune.no/download/18.545eeff91a27417f5c22140/1797586860260/%C3%85rsbudsjett%20og%20%C3%B8konomiplan%202027-2030%20-%20Kommunestyret%20vedtak.pdf",
 checkedAt:"2027-01-02T01:17:04.391Z",sha256:"b4053b4b7170cb2fe0b828776e8c84c59024e8b3338e7b23b28fcd0f4a6bb953",
 case:"104/26",pages:[15,16,17,43,50],reviewThrough:"2027-06-30"
};
const current="https://www.lyngen.kommune.no/tjenester/kultur-og-fritid/svommehaller";
const id="no-lenangen-svommehall";
const note="Kommunestyrets vedtatte økonomiplan 2027–2030 (sak 104/26) reverserer kuttet for Lenangen svømmehall i 2027, men legger stenging inn som budsjettforutsetning fra 2028. Dette er ikke en bekreftet stengedato eller garanti for åpning i 2027; sjekk kommunens oppdaterte badetider og senere vedtak.";
function exact(f,s){
 return f?.id===id&&f.name==="Lenangen svømmehall"&&f.operator==="Lyngen kommune"&&f.municipalityCode==="5536"&&f.directory===current&&f.sections?.length===1&&f.sections[0]===s&&s.id===id&&s.name===f.name&&s.website===current&&s.environment==="indoor";
}
export function applyLenangenPlanning131(market,f,s,entry,checkedAt){
 const at=Date.parse(checkedAt);
 if(market!=="no"||!Number.isFinite(at)||at<Date.parse(lenangenPlanning131.checkedAt)||!exact(f,s)||!exact(entry?.facility,entry?.section)||!s.visit?.notes||!s.visit?.links)return false;
 const link={title:"Vedtatt kommunal økonomiplan 2027–2030, sak 104/26",url:lenangenPlanning131.url};
 const hasNote=s.visit.notes.includes(note),hasLink=s.visit.links.some(x=>x.title===link.title&&x.url===link.url);
 if(checkedAt.slice(0,10)>lenangenPlanning131.reviewThrough){
  if(hasNote)s.visit.notes=s.visit.notes.filter(x=>x!==note);
  if(hasLink)s.visit.links=s.visit.links.filter(x=>x.title!==link.title||x.url!==link.url);
  return hasNote||hasLink;
 }
 if(!hasNote)s.visit.notes.push(note);
 if(!hasLink&&!s.visit.links.some(x=>x.url===link.url))s.visit.links.push(link);
 return !hasNote||(!hasLink&&s.visit.links.includes(link));
}
