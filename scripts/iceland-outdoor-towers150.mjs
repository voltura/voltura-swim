import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const hd="https://www.heidarbaer.is/sundlaug",sd="https://www.skagafjordur.is/is/thjonusta/ithrottir-og-utivera/sundlaugar",so="https://sotisummits.is/en/article/a-living-tradition-icelandic-pool-culture-at-soti-lodge/";
export const outdoorTowers150=[
 {sectionId:"is-heidarbaer",website:hd,directory:"https://laug.is/allar",destination:["Heiðarbær","","6100","Heiðarbær","Heiðarbæ, 641 Húsavík (dreifbýli)","outdoor",false],location:[65.8884029,-17.3199523],pool:["Sundlaug","leisure"],poolSource:hd,url:hd,checkedAt:"2027-01-02T09:43:02.761Z",digest:"1a89f0e012b31529613685c12b5d4a7306cd543fa631d5499c08e3dd5046043a",ownerCheckedAt:"2027-01-02T09:42:14.197Z",
 about:{url:"https://www.heidarbaer.is/um-okkur",digest:"69094d426d81a75f623277ee774b1d1a4099375eb10c4d1be32cead62334defe",checkedAt:"2027-01-02T09:42:14.283Z"},
 tourism:{url:"https://www.visiticeland.com/things-to-do/heidarbaer/",digest:"385feaa34a8a65005722c976f551de6fa891a0f698777eb7fab547f8053ac73b",checkedAt:"2027-01-02T09:43:02.761Z"},
 galleryPage:{url:"https://sundlaugar.is/en/sundlaugasafn/heidarbaer/",digest:"42c6340744223456575a9e19072408394297ae7384e7f83fb2e6fd975d5cc3df",checkedAt:"2027-01-02T09:43:02.434Z"},
 gallery:[
 {url:"https://static.wixstatic.com/media/8fa618_4123a1c03ad34e46949cecd559014233~mv2.jpg/v1/fill/w_713,h_475,al_c,q_80,usm_0.66_1.00_0.01,enc_avif,quality_auto/8fa618_4123a1c03ad34e46949cecd559014233~mv2.jpg",bytes:74295,sha256:"ec6f0fa8f20b328cf4f9f2b39541ff2e82f9c952da11a98196ebe713cdf14435"},
 {url:"https://sundlaugar.is/wp-content/uploads/2026/12/Heidarbaer-2024-1-768x1024.jpg",bytes:168371,sha256:"5047724c8879877f5726b46ea2b886e26c8ae5fe874cd88592da166079032d99"},
 {url:"https://sundlaugar.is/wp-content/uploads/2026/12/Heidarbaer-2024-2-480x360.jpg",bytes:27363,sha256:"dc71739729dcfaeb97482ee9a0768f31a1dd5a665aa5362f14e5ee38e58419fa"}],
 guidance:"Eigandi lýsir einni lítilli útilaug og einum heitum potti við Heiðarbæ. Ljósmyndir eiganda og sundlaugaskrár frá ólíkum sjónarhornum sýna laugarkanta, heitan pott og afgirt útisvæði án fasts upphækkaðs stökkpalls. Þetta er ekki yfirlýsing um reglur, stökk eða opnun laugarinnar utan sumars. Endurskoða fyrir 30. júní 2027."},
 {sectionId:"is-sundlaugin-solgordum",website:sd,directory:"https://laug.is/allar",destination:["Sundlaugin Sólgörðum","","5716","Sundlaugin Sólgörðum","Sólgörðum, 570 Fljótum","outdoor",false],location:[66.05217,-19.11775],pool:["Barðslaug","lap"],poolSource:so,url:so,checkedAt:"2027-01-02T09:43:03.824Z",digest:"ad220eae9dc93151048b280d210d1f0394d258fe4bd82b078735107c42a8f81f",ownerCheckedAt:"2027-01-02T09:42:13.653Z",
 hotel:{url:"https://sotisummits.is/en/hotel/",digest:"6984011648f6c8b2715cfb42932800e0c876ceb8dc9724c2791c7fb6fab4b59b",checkedAt:"2027-01-02T09:43:02.992Z"},
 tourism:{url:"https://www.northiceland.is/is/upplifun/badstadir/sundlaugar/soti-travel-soti-lodge",digest:"2d656b75369f88a93f0f8066dad34384588c0156b22135c7b0ebee8f60e2a816",checkedAt:"2027-01-02T09:42:14.036Z"},
 galleryPage:{url:"https://sundlaugar.is/en/sundlaugasafn/solgardar-i-fljotum/",digest:"86c3d84990842a88988085dff175207ac0a8d8833f7bc5f81fc8b85a44ca2fe3",checkedAt:"2027-01-02T09:43:03.824Z"},
 gallery:[
 {url:"https://i0.wp.com/sotisummits.is/wp-content/uploads/2025/12/20200828-A7R04520.jpg",bytes:3266320,sha256:"f0f23c992497bb848d3e113cc4748d8b075ebdc0ddac7f1a65754291c444d8a4"},
 {url:"https://i0.wp.com/sotisummits.is/wp-content/uploads/2025/12/IMG_7434-scaled.jpeg",bytes:426929,sha256:"1d025917c8b86fce6edd97ce373d2c5f3763ac1da1ae43d23f614b9695e60e4f"},
 {url:"https://sundlaugar.is/wp-content/uploads/2026/12/Sundlaugin-Solgordum-2017-Custom-1024x521.jpg",bytes:104467,sha256:"3bb233d4f49947bbc746944005c63fa7a251f66f188b9f2321aac1efff2cd2a2"}],
 guidance:"Rekstraraðili Sóti Lodge lýsir einni útisundlaug Barðslaugar ásamt heitum potti og sánu. Ljósmyndir rekstraraðila frá vetri og sumri og heildarmynd sundlaugaskrár sýna alla laugarkanta og afgirt útisvæði án fasts upphækkaðs stökkpalls. Þetta er ekki yfirlýsing um reglur, leyfi til stökkva eða daglega opnun. Endurskoða fyrir 30. júní 2027."}
];
const unknown=a=>a===undefined||same(a,{available:null});
const exact=(s,r)=>s.poolCount===undefined&&s.pools?.length===1&&s.pools[0].name===r.pool[0]&&s.pools[0].kind===r.pool[1]&&same(s.location,r.location)&&s.sources?.poolMeasurements?.url===r.poolSource&&s.amenities.hotTub?.available===true;
export function applyOutdoorTowers150(market,f,s,entry,time){
 const r=outdoorTowers150.find(r=>r.sectionId===s.id),at=Date.parse(time);
 if(market!=="is"||!r||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||f.directory!==r.directory||entry.facility.directory!==r.directory||!exact(s,r)||!exact(entry.section,r)||!unknown(s.amenities.divingTower)||!unknown(entry.section.amenities.divingTower))return false;
 s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};return true;
}
