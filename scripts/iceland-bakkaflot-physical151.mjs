import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://bakkaflot.is/gisting/",directory="https://www.northiceland.is/en/experiences/bathing-wellness/swimming-pools/bakkaflot-travel-service";
export const bakkaflotPhysical151={
 sectionId:"is-bakkaflot",website,directory,destination:["Sundlaugin á Bakkaflöt","Ferðaþjónustan Bakkaflöt","5716","Sundlaugin á Bakkaflöt","Bakkaflöt, 560 Varmahlíð","outdoor",false],location:[65.46368611111112,-19.345368055555554],url:website,checkedAt:"2027-01-02T09:48:28.563Z",digest:"a6199f5a25e0c92322d04b78eba11e60d844e6e32191dba1e8a6f7563afc3997",ownerCheckedAt:"2027-01-02T09:45:48.915Z",
 scope:"Owner FAQ confirms one small outdoor swimming pool and two hot tubs by the main building; pool amenities are separate from overnight cabins, indoor lodging and restaurant. Both national and regional official tourism descriptions corroborate.",
 english:{url:"https://bakkaflot.is/en/accommodation/",checkedAt:"2027-01-02T09:48:27.068Z",digest:"cab729b578290f8139d68b77bc46bb7a81c131799712c8b3ab1ab7405f773c16"},
 national:{url:"https://www.visiticeland.com/things-to-do/bakkaflot-travel-service/",checkedAt:"2027-01-02T09:48:28.082Z",digest:"5aa82ef13ecb6519cf76d08f2e84f730b1d874ed39d6011f2a11b65f7f8192a9"},
 regional:{url:directory,checkedAt:"2027-01-02T09:45:34.221Z",digest:"eab2cfed3f0fd17e217bcdd3ac1ce125441c7f42e1e08c907346afc87c258683"},
 regionalCurrent:{url:"https://www.northiceland.is/en/service-1/bakkaflot-travel-service",checkedAt:"2027-01-02T09:48:28.563Z",digest:"62ebd2514c5b50483a8be71226c829814354c1a997514086bde73f06f7034887"},
 gallery:{url:"https://res.cloudinary.com/itb-database/image/upload/s--sCgmQCob--/c_limit,f_auto,q_auto:eco,w_2560/v1/ServiceProviders/Bakkaflot_Visit_Iceland_original_photos",bytes:299137,sha256:"ce7e54c310279d7f004e83a279479494f93f3af58d0517b86cc326ef7ead9b33",caption:"Actual small fenced outdoor pool, two tubs and adjacent deck/building, lower right"},
 guidance:{
  divingTower:"Eigandi og opinberar ferðavefur lýsa einni lítilli útisundlaug og tveimur heitum pottum við aðalbyggingu Bakkaflatar. Ljósmynd ferðamálasamtaka sýnir afmarkað sundlaugarsvæði með handriðum og laugarköntum án fasts upphækkaðs stökkpalls. Þetta er ekki yfirlýsing um reglur, stökk eða leyfi. Endurskoða fyrir 30. júní 2027.",
  gym:"Eigandi skilgreinir venjulegan aðgang að sundlaugarsvæðinu sem litla útisundlaug og tvo heita potta við aðalbyggingu. Opinberar ferðalýsingar og myndin staðfesta þetta afmarkaða baðsvæði; líkamsræktarsalur er ekki hluti af venjulegum sundlaugaraðgangi hér. Þetta segir ekkert um hugsanlega aðra þjónustu gististaðar eða nágrennis. Endurskoða fyrir 30. júní 2027."
 }
};
const r=bakkaflotPhysical151,unknown=a=>a===undefined||same(a,{available:null});
function exact(s){return s.poolCount===undefined&&s.pools?.length===1&&s.pools[0].name==="Lítil útisundlaug"&&s.pools[0].kind==="leisure"&&same(s.location,r.location)&&s.sources?.visit?.url===website&&s.amenities.hotTub?.available===true&&s.amenities.hotTub?.source?.url===website;}
export function applyBakkaflotPhysical151(market,f,s,entry,time){
 const at=Date.parse(time);
 if(market!=="is"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||f.directory!==r.directory||entry.facility.directory!==r.directory||!exact(s)||!exact(entry.section))return false;
 let changed=false;
 for(const field of ["gym","divingTower"])if(unknown(s.amenities[field])&&unknown(entry.section.amenities[field])){s.amenities[field]={available:false,source:{url:website,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance[field]};changed=true;}
 return changed;
}
