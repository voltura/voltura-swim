// Reviewed from the official municipal public meeting portal on 2027-01-01:
// electronically adjusted KS 2026-10-19 § 249, Dnr 2026/228, pp. 16–17.
// The portal's public document link has access-like query values; only the
// stable municipal landing is retained. This is a dated review, not a live
// tariff recheck. Midyear review requires new evidence, not assumed expiry.
export const vastervikReviewedSeniorLink={
  title:"Kommunstyrelsens beslut 19 oktober 2026 § 249 (mötesportal)",
  url:"https://www.vastervik.se/Kommun-och-politik/politik-och-demokrati/moten-handlingar-protokoll"
};
export const vastervikReviewedSeniorNote="Kommunstyrelsen beslutade 19 oktober 2026 (§ 249) om möjlighet till fri entré för personer över 80 år från 1 januari 2027. Uppföljning vid halvårsskiftet 2027, därefter nytt beslut om eventuell fortsättning. Protokoll granskat 1 januari 2027; kontrollera aktuella villkor med simhallen.";
export function applyVastervikReviewedSeniorAdmission(facility,section,today){
  if(facility?.id!=="vasterviks-simhall"||section?.id!==facility.id)return;
  const visit=section.visit??{notes:[],links:[]};
  const notes=visit.notes.filter(note=>note!==vastervikReviewedSeniorNote);
  const links=visit.links.filter(link=>link.title!==vastervikReviewedSeniorLink.title||link.url!==vastervikReviewedSeniorLink.url);
  // Stop presenting the reviewed advice when the follow-up is due; do
  // not declare the decision expired or change any other senior tariff.
  if(today>="2027-01-01"&&today<="2027-06-30"){
    notes.push(vastervikReviewedSeniorNote);
    links.push(vastervikReviewedSeniorLink);
  }
  if(section.visit||notes.length) section.visit={...visit,notes,links};
}
