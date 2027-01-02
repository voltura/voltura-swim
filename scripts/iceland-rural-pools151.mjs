import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const sv="https://www.svalbardsstrond.is/is/thjonusta/ithrottir-tomstundir/sundlaug",dj="https://laug.is/laug/djupidalur",west="https://www.westfjords.is/is/thjonusta/ferdathjonustan-i-djupadal";
export const ruralPools151=[
 {sectionId:"is-sundlaug-svalbardsstrandar",website:sv,directory:"https://laug.is/allar",destination:["Sundlaug Svalbarðsstrandar","","6601","Sundlaug Svalbarðsstrandar","Sundlaug, 606 Svalbarðsstrandarhreppi","outdoor",false],location:[65.7495737,-18.0802292],url:sv,checkedAt:"2027-01-02T09:56:27.237Z",digest:"e0a65d048778931a6616fe4426994a07dc296bd4399f20e3e837c6c711799f71",ownerCheckedAt:"2027-01-02T09:56:01.426Z",
 project:{url:"https://www.svalbardsstrond.is/is/mannlifid/frettir/framkvaemdir-vid-sundlaug-svalbardsstrandarhrepps-nyr-pottur-nytt-dekk-og-nyr-skjolveggur",checkedAt:"2027-01-02T09:56:26.571Z",digest:"2dca7116643d1062c537851b95ab39602134648d8e01efbf9dc352c4fe82e2ee"},
 tourism:{url:"https://www.northiceland.is/en/service/svalbardseyri-swimming-pool",checkedAt:"2027-01-02T09:56:27.237Z",digest:"ce4f594c3cb1a4de4c3926849669ff69d5b4e7449b1394086e5080509fc5180d"},
 gallery:[
 {url:"https://www.svalbardsstrond.is/static/files/_blob/737jfpaofspm01k201xeba.jpeg",bytes:3471404,sha256:"1da5e1f8d7a6bf66e5004c05bca953876bec5b193ab684fff3e14514efd45343",caption:"Actual shallow bath side and building during deck works"},
 {url:"https://www.svalbardsstrond.is/static/files/_blob/s83ck9wzzkm3d5ts7s9x.jpeg",bytes:212997,sha256:"4960560126cdf899209bd842b23afbab66b310e2234f2d318019e5ccb7bae4cf",caption:"New hot tub surrounded by deck and shallow basin"},
 {url:"https://res.cloudinary.com/itb-database/image/upload/s--N6bK6qlH--/c_limit,f_auto,q_auto:eco,w_2560/v1/ServiceProviders/wptu70gxurvknkptoctw",bytes:93722,sha256:"c2c3efa6cb6378d03d63cbb5d8a5779db79d9d9f302be4d4d6e955e3358f6926",caption:"Existing shallow outdoor pool and old deck before hot-tub refurbishment"}],
 guidance:{divingTower:"Sveitarfélagið lýsir einu 12,5 × 6 m sundlaugarkeri sem er mest 1,2 m djúpt og einum heitum potti. Myndir sveitarfélags og ferðamálasamtaka af þessu sundlaugarsvæði sýna lága sundlaugarkanta og nýtt dekk við heitan pott án fasts upphækkaðs stökkpalls. Þetta er ekki staðfesting á leyfi til stökkva, opnun sumarsins 2027 eða lokum framkvæmda. Endurskoða fyrir 30. júní 2027."}},
 {sectionId:"is-djupidalur",website:dj,directory:"https://laug.is/allar",destination:["Sundlaugin Djúpadal","","4502","Sundlaugin Djúpadal","Djúpadal, 381 Reykhólahreppi","indoor",false],location:[65.5841867,-22.2816787],url:west,checkedAt:"2027-01-02T09:57:46.997Z",digest:"bfbceff3f22f1260fe48df672c47dd3daefed2f407d05d9b8fbd134034f2c312",regionalCheckedAt:"2027-01-02T09:56:01.705Z",
 english:{url:"https://www.westfjords.is/en/service/travel-service-djupidalur",checkedAt:"2027-01-02T09:56:01.890Z",digest:"e542257266696124514209ee44ed66c8e30ed497971daeabb45565cd7c2326db"},
 national:{url:"https://www.visiticeland.com/things-to-do/travel-service-djupidalur/",checkedAt:"2027-01-02T09:57:46.997Z",digest:"1b48eee1fd4b43b82e689144d0ab66c2d5b5a83511fb208374b5838a7ac9b5a7"},
 directoryReview:{url:"https://laug.is/en/laug/djupidalur",checkedAt:"2027-01-02T09:56:27.739Z",digest:"14b74d02598430edfba9696943d76326f74f7cf8ad9ea0d746a6ac6bb785baf8"},
 gallery:[{url:"https://assets.laug.is/images/djupidalur/main.jpg",bytes:92459,sha256:"e1de53e7834161d1b8ec8c0bd1e9f595f1a51d09345b5464e6e5c70ae77a4029",caption:"Small indoor basin, very low ceiling, entry stair and room edges"}],
 guidance:{
  divingTower:"Ferðaþjónustulýsing Djúpadals á opinberum ferðamálavef Vestfjarða tilgreinir eina litla innisundlaug með heitum potti. Ljósmynd sundlaugaskrár Laug.is sýnir lítið afmarkað laugarherbergi með lágu lofti, stiga og laugarköntum án fasts upphækkaðs stökkpalls. Þetta segir ekkert um leyfi til stökkva eða daglega opnun. Endurskoða fyrir 30. júní 2027.",
  gym:"Ferðaþjónustulýsing Djúpadals á opinberum ferðamálavef Vestfjarða tilgreinir litla innisundlaug með heitum potti. Mynd sundlaugaskrár sýnir hið afmarkaða laugarherbergi; líkamsræktarsalur er ekki hluti af þessu lýsta sundlaugarsvæði fyrir gistigesti. Þetta er ekki yfirlýsing um hugsanlega aðra þjónustu á bújörðinni. Endurskoða fyrir 30. júní 2027."
 }}
];
const unknown=a=>a===undefined||same(a,{available:null});
function exact(s,r){if(s.poolCount!==undefined||!same(s.location,r.location))return false;
 if(r.sectionId==="is-djupidalur")return same(s.pools,[])&&s.sources?.visit?.url===west&&(s.amenities.hotTub?.available===null||s.amenities.hotTub?.available===true&&s.amenities.hotTub?.source?.url===west);
 return s.pools?.length===1&&s.pools[0].name==="Sundlaug"&&s.pools[0].kind==="lap"&&s.pools[0].length===12.5&&(s.pools[0].width===undefined||s.pools[0].width===6)&&(s.pools[0].depth===undefined||same(s.pools[0].depth,[0.8,1.2]))&&s.sources?.poolMeasurements?.url===sv&&s.amenities.hotTub?.available===true&&s.amenities.hotTub?.source?.url===sv;
}
export function applyRuralPools151(market,f,s,entry,time){
 const r=ruralPools151.find(r=>r.sectionId===s.id),at=Date.parse(time);
 if(market!=="is"||!r||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||f.directory!==r.directory||entry.facility.directory!==r.directory||!exact(s,r)||!exact(entry.section,r))return false;
 let changed=false;
 for(const field of Object.keys(r.guidance))if(unknown(s.amenities[field])&&unknown(entry.section.amenities[field])){s.amenities[field]={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance[field]};changed=true;}return changed;
}
