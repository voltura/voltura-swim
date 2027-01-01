import { reviewSlot, weeklyReviewSlots } from "./nordic-review-slots.mjs";

export const swedishFutureClosures=[
  {id:"gullmarsborgs-simhall",name:"Gullmarsborgs simhall",operator:"Lysekils kommun",municipalityCode:"1484",address:"Skolgatan 13",
    website:"https://lysekil.se/uppleva-och-gora/gullmarsborgs-sim--och-ishall/simhall",
    url:"https://lysekil.se/uppleva-och-gora/gullmarsborgs-sim--och-ishall/simhall",
    checkedAt:"2027-01-01T15:20:52.665Z",digest:"95134710bfcb05fe36b33476157bb35211e2223b9a8fea01a4f93eba0319fb60",
    from:"2027-05-01",to:"2027-09-30",
    proof:["Hela simhallsanläggningen (bassänger, gym, dusch, bastu, omklädningsrum & entré) kommer att vara stängd mellan 1 maj – 30 september 2027 för renovering av bassängerna, samt simhalls- och driftsmiljön."],
    text:"Hela simhallsanläggningen, inklusive gym, dusch, bastu och omklädning, stängs 1 maj–30 september 2027 för renovering. Återöppningsdatum efter perioden är inte bekräftat."},
  {id:"badet-vargarda",name:"Badet – Vårgårda simhall",operator:"Vårgårda kommun",municipalityCode:"1442",address:"Kungsgatan 45",
    website:"https://vargarda.se/fritid-natur-och-kultur/simhall---badet.html",
    url:"https://vargarda.e-serve.se/facilities/badet",
    checkedAt:"2027-01-01T15:21:41.819Z",digest:"c96e10347872f6d8ee724b30831c77e04d4fadf8cd05d8a2c8e017879ad43b7a",
    from:"2027-02-08",to:"2027-02-21",
    proof:["Vecka 6 och 7 är badet stängt för en mindre renovering, kursen flyttas då fram 2 veckor.","Under vecka 6 och vecka 7 är Badet stängt för en mindre renovering, då är det ingen simskola, kursen flyttas därför fram 2 veckor."],
    text:"Badet är stängt vecka 6–7 (8–21 februari 2027) för en mindre renovering enligt kommunens kursbokning för vårterminen 2027. Simskolan pausas under perioden. Kontrollera återöppning med Badet; separat gym ingår inte i uppgiften."}
];
const slots=weeklyReviewSlots(swedishFutureClosures.map(r=>r.url));
const fits=(f,s,r)=>f.id===r.id&&f.name===r.name&&f.operator===r.operator&&f.municipalityCode===r.municipalityCode&&
  s.id===r.id&&s.name===r.name&&s.address===r.address&&s.environment==="indoor"&&!s.reservationOnly&&s.website===r.website;
const owned=(c,r)=>c?.url===r.url&&c.text===r.text&&c.from===r.from&&c.to===r.to;
const opensDuring=(s,r)=>(s?.exceptions??[]).some(e=>e.from<=r.to&&e.to>=r.from&&e.intervals?.length&&(!e.kind||e.kind==="swim"))||
  (s?.holidays??[]).some(h=>h.date>=r.from&&h.date<=r.to&&h.intervals?.length&&(!h.kind||h.kind==="swim"))||
  (s?.hours??[]).some(h=>h.kind==="swim"&&h.validFrom>=r.from&&h.validFrom<=r.to&&h.week.some(d=>d?.length));
const validAt=(at,r,stamp)=>Date.parse(at)>=Date.parse(r.checkedAt)&&Date.parse(at)<=Date.parse(stamp);
export function verifySwedishFutureClosure(html,r,fingerprint) {
  const a=fingerprint(html,r.url);
  if(a.digest!==r.digest||!r.proof.every(p=>a.text.includes(p)))throw Error("Changed dated bath closure; review the new announcement");
  return true;
}
export async function refreshSwedishFutureClosures(facilities,previous,fetchOfficial,trySource,stamp,today,fingerprint) {
  let changed=false;
  for(const r of swedishFutureClosures) {
    if(!validAt(stamp,r,stamp))continue;
    const f=facilities.find(f=>f.id===r.id),s=f?.sections.find(s=>fits(f,s,r));
    if(!s)continue;
    const prior=previous?.get(s.id);
    // Preserve independently documented closure/status or dated opening.
    const conflicting=item=>item&&(item.closure&&!owned(item.closure,r)||
      item.sources?.status&&item.sources.status.url!==r.url||opensDuring(item,r));
    if(today>r.to||conflicting(s)||conflicting(prior)){
      if(owned(s.closure,r)){
        delete s.closure;
        if(s.sources?.status?.url===r.url)delete s.sources.status;
        changed=true;
      }
      continue;
    }
    const at=[s,prior].filter(item=>item&&fits(f,item,r)&&owned(item.closure,r)&&item.sources?.status?.url===r.url)
      .map(item=>item.sources.status.checkedAt).filter(at=>validAt(at,r,stamp)).sort().at(-1)??r.checkedAt;
    let checkedAt=at;
    if(reviewSlot(stamp)===slots.get(r.url)&&at!==stamp) {
      const confirmed=await trySource(r.url,async()=>verifySwedishFutureClosure(await fetchOfficial(r.url),r,fingerprint));
      if(confirmed)checkedAt=stamp;
    }
    s.closure={from:r.from,to:r.to,text:r.text,url:r.url};
    s.sources??={};
    s.sources.status={url:r.url,checkedAt};
    changed=true;
  }
  return changed;
}
// The municipality's signed 2026-12-14 council protocol (§147, p33) returned the
// swimming-centre matter to committee. It records no reopening decision.
// PDF SHA256 45dd8aeedff9264b88cde5860cac97324ca2cdc205d4c9007cfec24145fd7ad0.
const emmabodaUrl="https://www.emmaboda.se/download/18.738c6eee1a283e83be4254/1797580561522/Kommunfullm%C3%A4ktige%20Protokoll%202026-12-14.pdf#page=33";
const emmabodaNote="Kommunfullmäktige återremitterade den 14 december 2026 ärendet om bad- och träningscentret till kommunstyrelsen (§147). Ingen återöppningsdag för badet beslutades då. Gym och gruppträning har separat driftinformation.";
export function refreshEmmabodaClosureNote(facilities,previous,_fetch,_try,stamp,today) {
  if(stamp<"2027-01-01T15:14:34.996Z")return false;
  const f=facilities.find(f=>f.id==="emmaboda-simhall"&&f.name==="Emmaboda bad- och träningscenter"&&f.operator==="Emmaboda kommun"&&f.municipalityCode==="0862");
  const s=f?.sections.find(s=>s.id==="emmaboda-simhall"&&s.name===f.name&&s.address==="Fritidsvägen"&&s.environment==="indoor"&&!s.reservationOnly&&s.website==="https://www.emmaboda.se/uppleva--gora/gora/idrott-och-motion/bad--och-traningscenter/bad.html");
  if(!s)return false;
  const valid=today<="2027-03-31"&&s.closure?.text==="Badet tillfälligt stängt."&&
    s.closure.url==="https://www.emmaboda.se/uppleva--gora/gora/idrott-och-motion/bad--och-traningscenter/oppettider.html";
  const notes=s.visit?.notes??[],links=s.visit?.links??[];
  if(!valid&&!notes.includes(emmabodaNote))return false;
  s.visit={...s.visit,notes:[...notes.filter(n=>n!==emmabodaNote),...(valid?[emmabodaNote]:[])],
    links:[...links.filter(l=>l.url!==emmabodaUrl),...(valid?[{title:"Kommunfullmäktige 14 december 2026, §147",url:emmabodaUrl}]:[])]};
  return true;
}
