import { isDeepStrictEqual } from "node:util";
import { admissionVisible } from "../src/model.ts";
import { finnishTicketTables } from "./fi-ticket-tables.mjs";
import { finnishTicketReviews } from "./fi-reviewed-tickets.mjs";
import { finnishTicketDocumentReviews } from "./fi-ticket-documents-reviewed.mjs";

// Exact old editions with a separately reviewed January replacement. The
// previous publisher can have rechecked the old edition near year end even
// though the corresponding explicit through-date has passed. A marker
// retains its source identity and original observation, never its expired
// amounts or terms. Only the paired successor can consume the marker, and
// it must still pass the original full predecessor and live source checks.
const pairs = [
  ["fi-maauimalan-sauna-paimio","offers","https://julkaisu.paimio.fi/dynasty10/cgi/DREQUEST.PHP?id=87243A7BX653CX44EBX9D1BX49BB976949E1-8&page=meetingitem"],
  ["fi-petreliuksen-uimahalli","updated","https://www.turku.fi/liikunta/liikuntapalveluiden-hinnasto"],
  ["fi-peurungan-kylpyla","updated","https://peurunka.fi/kylpyla/"],
  ["fi-saaronniemen-talviuinti-turku","updated","https://www.turku.fi/toimipaikat/saaronniemen-talviuinti"],
  ["fi-haukiputaan-uimahalli-vesi-jatuli","offers","https://www.ouka.fi/media/21678/download"],
  ["fi-raatin-uimahalli","offers","https://www.ouka.fi/media/21678/download"],
  ["fi-yrjonkatu","offers","https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/liikunta/yrjonkadun-uimahalli/hinnasto"],
  ...["fi-espoonlahden-uimahalli","fi-keski-espoon-uimahalli","fi-leppavaaran-uimahalli","fi-matinkylan-uimahalli"].map(id=>
    [id,"offer","https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit"]),
  ["fi-haapaveden-uimahalli","offer","https://www.haapavesi.fi/sites/default/files/Hinnasto%202027.pdf"],
  ["fi-pieksamaen-uimahalli","offer","https://sport.pieksamaki.fi/wp-content/uploads/2026/11/Liikuntatoimenhinnasto2027.pdf"],
  ...["fi-vaajakosken-uimahalli-wellamo","fi-vesiliikuntakeskus-aaltoalvari"].map(id=>
    [id,"offer","https://www.jyvaskyla.fi/sites/default/files/2026-12/liikuntapalveluiden-hinnasto-2027.pdf"]),
];
const rules=[...finnishTicketTables,...finnishTicketReviews,...finnishTicketDocumentReviews];
const deadline=Date.parse("2026-12-31T22:00:00Z");
const exact=new Map(pairs.flatMap(([section,field,successor])=>{
  const old=rules.filter(item=>item.section===section&&item.through==="2026-12-31");
  if(old.length!==1)return [];
  const values=old[0][field];
  const offer=Array.isArray(values)?values.length===1&&values[0]:values;
  if(!offer?.prices?.length||!Array.isArray(offer.terms))return [];
  return [[section,{old:old[0],offer,successor}]];
}));
function sectionRule(section){
  const pair=exact.get(section.id);
  if(!pair)return;
  const {old}=pair;
  if(section.name!==old.name||section.website!==old.website||section.environment!==old.environment||
    ![old,...(old.alternateIdentity?[old.alternateIdentity]:[])].some(identity=>
      (section.address??null)===identity.address&&Boolean(section.reservationOnly)===Boolean(identity.reservationOnly)))return;
  return pair;
}
function markerFor(row,pair){
  const checkedAt=Date.parse(row.checkedAt);
  if(row.url!==pair.old.url||!Number.isFinite(checkedAt)||checkedAt<Date.parse(pair.old.checkedAt)||
    checkedAt<deadline-86_400_000||checkedAt>=deadline)return;
  return {title:pair.offer.title,...(pair.offer.scope!==undefined?{scope:pair.offer.scope}:{}),
    prices:[],terms:[],url:row.url,checkedAt:row.checkedAt};
}

// Returns the exact active old row and its empty display marker, but does
// not mutate. The caller must also prove the new edition's existing
// ownership before retiring it. Preserve all unrelated admission rows.
export function expiredFinnishAnnualTicket(facility,section,checkedAt){
  const ms=Date.parse(checkedAt);
  if(!Number.isFinite(ms)||ms<deadline)return;
  const pair=sectionRule(section);
  if(!pair||facility.id!==(pair.old.facility??pair.old.section)||facility.municipalityCode!==pair.old.code||
    (pair.old.owner&&(facility.name!==pair.old.owner||facility.operator!==pair.old.operator)))return;
  const rows=section.admission?.filter(row=>row.url===pair.old.url)??[];
  if(rows.length!==1)return;
  const [row]=rows;
  const {url:_url,checkedAt:_at,...offer}=row;
  const marker=markerFor(row,pair);
  if(!marker||!isDeepStrictEqual(offer,pair.offer)||!admissionVisible(row,new Date(ms)))return;
  return {row,marker,successor:pair.successor};
}

export function finnishAnnualPredecessor(item,section,checkedAt){
  const ms=Date.parse(checkedAt);
  if(!Number.isFinite(ms)||ms<deadline||item.from!=="2027-01-01")return;
  const pair=sectionRule(section);
  if(!pair||item.section!==section.id||item.url!==pair.successor)return;
  const rows=section.admission?.filter(row=>row.url===pair.old.url)??[];
  if(rows.length!==1)return;
  const [marker]=rows;
  const expected=markerFor(marker,pair);
  if(!expected||!isDeepStrictEqual(marker,expected))return;
  // Reconstruct from the exact authored old evidence and preserve the
  // actual source observation; the normal predecessor matcher still runs.
  return {marker,original:{...structuredClone(pair.offer),url:marker.url,checkedAt:marker.checkedAt}};
}
