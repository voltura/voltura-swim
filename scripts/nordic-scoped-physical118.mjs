import {isDeepStrictEqual} from "node:util";
import {icelandScopedPhysical110Reviews} from "./iceland-scoped-physical110.mjs";

const validTo="2027-06-30",until="2027-07-01T00:00:00Z";
const blank={available:null};
const from110=(id,field,prior,statement)=>{
  const r=icelandScopedPhysical110Reviews.find(row=>row.sectionId===id);
  return {sectionId:id,destination:r.destination,website:r.website,url:r.url,checkedAt:r.checkedAt,digest:r.digest,
    poolNames:r.poolNames,scopedPhysical118:true,validTo,until,prior:{[field]:prior},
    absent:[field],amenities:{[field]:Object.values(r.amenities)[0]},amenityGuidance:{[field]:statement}};
};
const vessel=(sectionId,destination,website,url,checkedAt,digest,proof,scope)=>({
  sectionId,destination,website,url,checkedAt,digest,poolNames:[],scopedPhysical118:true,validTo,until,
  prior:{gym:blank,hotTub:blank},absent:["gym","hotTub"],amenities:{gym:proof,hotTub:proof},
  amenityGuidance:{
    gym:scope+" Ingen särskild träningslokal ombord. Detta gäller endast den bokade bastuflotten, inte landanläggningar eller andra aktiviteter.",
    hotTub:scope+" Havsbad, men ingen separat uppvärmd badtunna ombord. Inga uppgifter om badsäkerhet, vattentemperatur eller tillgänglighet.",
  },
});
export const nordicScopedPhysical118Reviews=[
  // The exact current owner and independently corroborated complete built
  // bath inventory were already reviewed in 110. Reuse dates, never restamp.
  from110("is-krauma","divingTower",undefined,
    "Krauma er afmörkuð baðaðstaða með fimm heitum náttúrulaugum og einni kaldri laug. Enginn sérstakur fastur stökkturn eða stökkpallur er hluti af þessari baðaðstöðu. Þetta staðfestir ekki öryggi við sund eða köfun."),
  from110("is-giljabodin","sauna",blank,
    "Giljaböðin í gilinu eru jarðhitalaugar og lítið búningshús. Engin sérstök sauna er hluti af þessari afmörkuðu baðaðstöðu. Þetta á ekki við hótelið eða aðra starfsemi í Húsafelli."),
  // Current Icelandic owner explicitly describes soaking in constructed
  // geothermal hot pots. Independent actual 2022 on-site report describes
  // the tubs, and current national visitor description confirms the site.
  // https://www.aluxurytravelblog.com/2022/09/28/husafell-canyon-baths-iceland/
  // https://www.visiticeland.com/article/husafell-canyon-baths/
  {
    sectionId:"is-giljabodin",
    destination:["Giljaböðin í Húsafelli","","3609","Giljaböðin í Húsafelli","Húsafelli, 320 Reykholti ","outdoor",true],
    website:"https://www.husafell.com/activities/husafell-canyon-baths",
    url:"https://www.husafell.is/afthreying/husafell-giljabod",
    checkedAt:"2027-01-01T19:42:43.340Z",digest:"ff454e64f3f4561984355a7773baae759428f5ea56f203eb0624f0ac2f477efc",
    poolNames:["Giljaböðin — two geothermal pools, 30–41°C"],scopedPhysical118:true,validTo,until,
    prior:{hotTub:blank},amenities:{hotTub:"skipta um föt og fara í pottana"},
    amenityGuidance:{hotTub:"Rekstraraðili lýsir jarðhitapottum til setbaðs í gilinu. Þetta eru heitir pottar, en nuddstútar, hitastig og framboð við tiltekna heimsókn eru ekki staðfest með þessari heimild."},
    visitLinkTitle:"Húsafell – staða köldu laugarinnar 1. janúar 2027",
    visitProof:"Sem stendur er kalda laugin okkar ekki nothæf",
    note:"Samkvæmt rekstraraðila 1. janúar 2027 var kalda laugin í Giljaböðum ekki nothæf. Rekstraraðilinn vonaðist til að hún yrði opnuð aftur, en dagsetning eða staðfest enduropnun liggur ekki fyrir. Athugið stöðu fyrir heimsókn.",
  },
  // Direct operator complete physical raft layout and current independent
  // Visit Åland exact same Geta raft / Sauna Marin (19:48:47.135Z,
  // digest4308a4148202f1e4665c53f789f5b119b621cf13f217875e9521b6bec3319de2).
  // https://visitaland.com/upplev/koppla-av/bada-och-ma-bra/
  vessel("ax-snacko-canvas-bastuflotte",["Snäckö Canvas – bastuflotte","Snäckö Canvas Hotell & Kajak","065","Snäckö Canvas – bastuflotte","Snäckövägen 100, 22340 Geta","mixed",true],
    "https://www.snackocanvashotell.com/blank","https://www.snackocanvashotell.com/blank",
    "2027-01-01T19:48:46.920Z","9a10f232ec9b3485a30f1e54e4e3215b2da2f11fd26fb1f9412503961ab65df8",
    "15 kvm invändigt, med två välplanerade rum bestående av förmak och bastu",
    "Operatören beskriver flottens två rum (förmak och bastu), 15 m² invändigt."),
  vessel("ax-saunax",["Saunax – M/S Sauna Marin","Saunax","478","Saunax – M/S Sauna Marin","Östra hamnen, 22100 Mariehamn","mixed",true],
    "https://www.saunax.ax/","https://www.saunax.ax/information",
    "2027-01-01T19:48:47.006Z","a93170d7bde1704c22c75ecb5478cc3aeb3f7315e714dcfa376f13fcaed20a9d",
    "Bastuflotten M/S Sauna Marin är 10 x 4 meter",
    "M/S Sauna Marin är en 10 × 4 m bastuflotte med bastu, lounge, dusch och däck."),
  // 125 direct operator's current same exact complete vessel page explicitly
  // says guests bring their own food/drinks. Independent Visit Åland native
  // 2027-01-01 19:48:47.135Z SHA4308a4148202f1e4665c53f789f5b119b621cf13f217875e9521b6bec3319de2
  // confirms this private 12-person boat, lounge fridge/wifi/music/roof terrace.
  // https://visitaland.com/upplev/koppla-av/bada-och-ma-bra/
  // Separate carrier pages failed native HTTP 403 (Viking) and 404 (Eckerö);
  // neither is used as evidence. No shore/harbour business inference.
  {
    sectionId:"ax-saunax",
    destination:["Saunax – M/S Sauna Marin","Saunax","478","Saunax – M/S Sauna Marin","Östra hamnen, 22100 Mariehamn","mixed",true],
    website:"https://www.saunax.ax/",url:"https://www.saunax.ax/information",
    checkedAt:"2027-01-01T22:25:28.583Z",digest:"a93170d7bde1704c22c75ecb5478cc3aeb3f7315e714dcfa376f13fcaed20a9d",
    poolNames:[],scopedPhysical118:true,validTo,until,prior:{cafe:undefined},absent:["cafe"],
    amenities:{cafe:"Ni ska självklart ta med er det ni gillar att äta och dricka"},
    amenityGuidance:{cafe:"Den privat bokade bastuflotten M/S Sauna Marin har lounge och kylskåp. Operatören uppger att gäster tar med egen mat och dryck; inget särskilt kafé ombord. Detta gäller endast själva flotten, inte serveringar eller tjänster i land."},
  },
];
const byId=Map.groupBy(nordicScopedPhysical118Reviews,r=>r.sectionId);
export function recordNordicScopedPhysical118(section,review,source){
  const pin=byId.get(section.id)?.find(r=>isDeepStrictEqual(review,r));
  if(!pin||section.name!==pin.destination[3]||section.address!==pin.destination[4]||
      section.environment!==pin.destination[5]||Boolean(section.reservationOnly)!==pin.destination[6]||
      section.website!==pin.website||section.poolCount!=null||!Array.isArray(section.pools)||
      !isDeepStrictEqual(section.pools.map(p=>p.name),pin.poolNames)||
      source.url!==pin.url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||
      !(Date.parse(source.checkedAt)<Date.parse(pin.until)))return false;
  let changed=false;
  for(const field of Object.keys(pin.amenities)){
    if(!isDeepStrictEqual(section.amenities[field],pin.prior[field]))continue;
    section.amenities[field]={available:!pin.absent?.includes(field),source:{url:pin.url,checkedAt:pin.checkedAt},
      validTo:pin.validTo,guidance:pin.amenityGuidance[field]};
    changed=true;
  }
  if(pin.note&&Array.isArray(section.visit?.notes)&&!section.visit.notes.includes(pin.note)){
    section.visit.notes.push(pin.note);changed=true;
  }
  if(pin.note&&Array.isArray(section.visit?.links)&&!section.visit.links.some(l=>l.url===pin.url&&l.title===pin.visitLinkTitle)){
    section.visit.links.push({url:pin.url,title:pin.visitLinkTitle});changed=true;
  }
  return changed;
}
