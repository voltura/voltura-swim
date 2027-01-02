import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const site="https://www.klaustur.is/is/ibuar/heilsa-og-fristundir/ithrottamidstodin-kirkjubaejarklaustri",tourism="https://www.klaustur.is/visitklaustur/afthreying/sundlaug-kirkjubaejarklaustri",repair="https://www.klaustur.is/is/stjornsysla/utgafa-og-auglysingar/frettir/framvinda-vidgerdar-a-heita-pottinum-vid-sundlaugina",hotel="https://hotelklaustur.is/is/ahugaverdir-stadir/sundlaug-og-likamsraekt/";
export const klaustur162={sectionId:"is-sundlaugin-kirkjubaejarklaustri",website:site,url:tourism,directory:"https://laug.is/allar",location:[63.7871591,-18.0534339],
 destination:["Sundlaugin Kirkjubæjarklaustri","","8509","Sundlaugin Kirkjubæjarklaustri","Klausturvegi 4, 880 Kirkjubæjarklaustri","indoor",false],
 checkedAt:"2027-01-02T14:44:50.019Z",digest:"dbb57bc4cae4d619b8aae381f6f1e30715075a536d285450e453f2e7a300848b",verifiedAt:"2027-01-02T14:47:00Z",
 operator:{url:site,checkedAt:"2027-01-02T14:44:50.356Z",digest:"ff2ac276549cfd896c09ca3bc48b3ce6947c7d6b07285f1ec9e59e56552669a5"},
 repair:{url:repair,published:"2026-12-16",checkedAt:"2027-01-02T14:44:50.381Z",digest:"be3a9e5c06104f9a4f5c80d532ffbd2fc4879851e0ab663ead374862805eff58"},
 independent:{url:hotel,checkedAt:"2027-01-02T14:44:50.327Z",digest:"1e264c705bf2685e01bb074188fdb27e6d7de95fdb45c57411fd3d8acd90745d"},
 gallery:[
 {url:"https://www.klaustur.is/static/extras/images/1391096387_sundlaug48.jpg",sha256:"b6eaabcf87ca5139271adb50db25ebc12b2ecc57d1ae9c3a7f87fb7d76b674d4",scope:"Aquatic area, main pool, shallow children's basin, distinct adult oval pot."},
 {url:"https://hotelklaustur.is/wp-content/uploads/2025/05/kirkjubaejarklaustur-swimming-pool-1024x682.jpg",sha256:"c9ac02f2da731db70298af2365320204d1d488984a44667d41c6a8acf1d246a2",scope:"Wide opposing view of enclosed main pool perimeter, part of adjacent basins and short blue slide."},
 {url:"https://hotelklaustur.is/wp-content/uploads/2025/05/klaustur-pool-1024x684.jpg",sha256:"9e6371c6383901b9c3e6b4e2d75a971110348c7e571b7697cc2246c905ba190c",scope:"Elevated opposite view of all visible water basins, entire fenced deck and slide."}],
 guidance:"Opinber lýsing á baðsvæðinu og ljósmyndir sveitarfélags og Hótels Klausturs sýna aðallaug, vaðlaug og heitan pott á afmörkuðu útisvæði með lágum laugarköntum og lítilli vatnsrennibraut en engum föstum upphækkuðum stökkpalli. Viðgerðartilkynning sveitarfélagsins 16. desember 2026 varðar hreinsibúnað og yfirborð heita pottsins. Þetta er ekki staðfesting á leyfi til stökkva eða enduropnun pottsins.",
 note:"Aðallaugin, vaðlaugin og heiti potturinn fyrir fullorðna eru aðskildir hlutar útisvæðisins samkvæmt opinberri staðarlýsingu og ljósmyndum. Ekki er staðfestur fjórði aðskilinn pottur, né nákvæmur vatnshiti. Sjá viðgerðartilkynningu sveitarfélagsins frá 16. desember 2026 um heita pottinn; enduropnun hans er óstaðfest."};
const prior=[["Sundlaug","lap",null],["Barnalaug","leisure",null]],addition={name:"Heitur pottur fyrir fullorðna",kind:"leisure"},full=[...prior,[addition.name,addition.kind,null]];
const shape=s=>s.pools?.map(p=>[p.name,p.kind??null,p.length??null]);
function pin(s){return same(s.location,klaustur162.location)&&s.poolCount===undefined&&s.sources?.facts?.url===site&&[prior,full].some(p=>same(shape(s),p));}
const unknown=a=>a===undefined||same(a,{available:null});
export function applyKlaustur162(market,f,s,entry,time){
 const r=klaustur162,at=Date.parse(time);
 if(market!=="is"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s)||!pin(entry.section))return false;
 const source={url:r.url,checkedAt:r.checkedAt};
 if(s.sources.poolInventory&&!same(s.sources.poolInventory,source))return false;
 let changed=false;
 if(same(shape(s),prior)){s.pools.push(structuredClone(addition));s.sources.poolInventory=source;changed=true;}
 if(unknown(s.amenities.divingTower)&&unknown(entry.section.amenities.divingTower)){s.amenities.divingTower={available:false,source,validTo:"2027-06-30",guidance:r.guidance};changed=true;}
 if(Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);changed=true;}
 return changed;
}
