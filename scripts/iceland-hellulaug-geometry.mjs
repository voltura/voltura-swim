import {isDeepStrictEqual as same} from "node:util";

// This environmental assessment is the road authority's exact measured
// physical description of Hellulaug, hosted in the municipal record.
// Page 25 identifies the 3x4 m rock-sided basin, 60 cm depth and usual
// water temperature around 38°C. A separately published 2023 expedition's
// direct field measurements corroborate its position and ~4x3 m dimensions:
// https://ore.eu/article/view/1394 (site HL230905, 65.5776628,-23.1597213).
export const hellulaugGeometryUrl="https://vesturbyggd.oneportal.is/meetingsearch2/displaydocument.aspx?filename=Vegager%C3%B0in_60_34-38_Mau_2020.03.16_Matsskyrsla_hluti-2.pdf.pdf&itemid=FVw0oBrRUGCtUkJHkX_ug&meetingid=xbGQ1z0OwkS6xJnZKOOPNw1";
const digest="d04f26de50c34f514323ed421492a62127e19128ee14f0fdebe83008f026bd64";
const id="is-hellulaug",website="https://www.westfjords.is/en/place/hellulaug";
const address="Vatnsfjörður við Flókalund, 451 Patreksfjörður";
const oldUrl="https://www.vestfjardaleidin.is/is/moya/travel-vest/place/hellulaug";
const beforeAt="2026-12-11T11:43:37.027Z";
const before={name:"Náttúrulaugin",kind:"leisure",depthApproximate:0.6};
const after={...before,length:4,width:3};
const proof="Hellulaug er staðsett neðarlega í fjöruborðinu í gjótu eða vík á klöppunum. 3x4 metra stór laug hefur verið mynduð með grjóthleðslu og steypu. Laugin er 60 cm djúp og vatnið í henni um 38°C.";
export const hellulaugGeometryReview={
  sectionId:id,destination:["Hellulaug við Flókalund","","4604","Hellulaug við Flókalund",address,"outdoor",false],
  website,url:hellulaugGeometryUrl,checkedAt:"2027-01-01T04:22:51.829Z",digest,pdfPage:25,hellulaugPhysicalGeometry:true,
  pools:[{name:after.name,kind:after.kind,measuredLength:4,width:3,depthApproximate:0.6,proof}],
};

// Preserve independently sourced water temperatures. Only expand the
// unchanged single leisure basin with the unchanged incumbent depth.
// Do not classify it as a swimming/lap pool or infer water conditions.
export function recordHellulaugGeometry(section,review,source,rechecked=false){
  if(section.id!==id||section.name!==hellulaugGeometryReview.destination[3]||section.website!==website||section.address!==address||
     section.environment!=="outdoor"||section.reservationOnly||section.poolCount!==undefined||section.pools?.length!==1||
     !same(review,hellulaugGeometryReview)||source.url!==hellulaugGeometryUrl||
     !(Date.parse(source.checkedAt)>=Date.parse(review.checkedAt)))return false;
  const pool=section.pools[0],old=section.sources?.poolMeasurements;
  const observed=Date.parse(old?.checkedAt);
  if(!Number.isFinite(observed)||observed>Date.parse(source.checkedAt))return false;
  const geometry=Object.fromEntries(Object.entries(pool).filter(([key])=>[
    "name","kind","length","width","depth","depthApproximate","depthMaximum","swimLength","quantity","restricted"
  ].includes(key)));
  const incumbent=old.url===oldUrl&&observed>=Date.parse(beforeAt)&&(rechecked||observed<=Date.parse(review.checkedAt))&&
    (same(geometry,before)||observed===Date.parse(beforeAt)&&same(geometry,{name:before.name,kind:before.kind}));
  const own=rechecked&&old.url===hellulaugGeometryUrl&&observed>=Date.parse(review.checkedAt)&&same(geometry,after);
  if(!incumbent&&!own)return false;
  Object.assign(pool,after);section.sources.poolMeasurements=structuredClone(source);
  return true;
}
