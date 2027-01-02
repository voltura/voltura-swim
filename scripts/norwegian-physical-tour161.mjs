import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const checkedAt="2027-01-02T14:25:08.974Z",validTo="2027-06-30";
const bade="https://badeparken.no/badeparken",hotel="https://www.strawberry.no/spa/norge/langesund/badeparken/";
const bj="https://www.bjorkebadet.no/",solar="https://www.solarnorge.no/konsepter-tjenester/konsepter/solar-light/light-prosjekter/svommehall-bjorkelangen/";
const photo=(url,bytes,digest)=>({url,bytes,digest});
export const physicalTour161=[
 {sectionId:"no-badeparken-i-langesund",website:bade,directory:bade,
 destination:["Badeparken Langesund","Quality Hotel Skjærgården","4012","Badeparken Langesund","Stathelleveien 35, 3970 Langesund, Norge","mixed",false],
 location:[59.0140244,9.7448607],pools:["Innendørsbasseng","Utendørsbasseng","Barnebasseng"],
 witnesses:[
  {url:bade,checkedAt:"2027-01-02T14:25:08.826Z",digest:"bf8304fe555569ce774e8b83d8f406a3b2b91d7b59d808124813fdc94eaf5526",proof:"Current complete water park facility inventory: indoor/outdoor pools, child basin, two whirlpools, slides, wellness area; links to two View360 tours."},
  {url:hotel,checkedAt,digest:"651b97ddd31fab911160df11738750a9cdab7965aa8f8048e14ea2cc4c1e1556",proof:"Hotel confirms connected indoor/outdoor pool, separate little splash pool, waterslide, whirlpool and steam sauna."},
  {url:bade,checkedAt,capture:"Two linked View360 Sweden February 2024 panoramas, ordinary anonymous Google Maps UI, four compass headings each; all main pool surround, raised structure gives stair access only to water slides, adjacent café and connecting walkway. No raw image or page persisted.",renderedDigests:["b4a5d331c6dfdb9579ce48b924556cc73006350ba7b6faa3b3917bdbbbe83678","d83621fa9e4f65833acf4b96dbac369e474beec2c84cc96abe503c671d6f637d","50f1ced4a1f627da69963f70f612ddf39996914c9ffaa762e2d222be07993a37","c42e117370488e5d1500f79b1a30e50dc74f283258e482acb5ee17a5f3718c6d","7e82bfcc38b4f34685b5e9534847ddd44d7811a33e875efb7f5451fad65adad6","68b30bc8d60912ba5d496dbffb6d228c1cad40285fe8d5236015245f3ee5468e","80dda8b934c8c3b3bce84d6dba484ef56504abcf9971b77ab78cfa7901e5a15c","89dfcf17b9175c980e89abc3045d6ed13a3c2d22429a791c1d1ee7da8bc607dd"]}
 ],
 photos:[
  photo("https://static.thatsup.website/512/55229/_DSF1580-HDR.jpg?v=1742569199",516762,"4d690becd469543a814e8dd977f3d7010df3eb27ac45ab6f985839316c2c5866"),
  photo("https://static.thatsup.website/512/55199/_DSF1099.jpg?v=1742568836",272619,"d59419af059b29f6a71bac0d4fa78986c2377c3b2d4fe9267307c3b95c2ca753"),
  photo("https://assets.strawberry.no/19G1tkru4IlsKsC3fXz41v/16:9?width=1280&format=jpg&quality=80&locale=nb",140394,"ebe360c2f4e6199548852eea5ea82272593dc8b6860b0213e6c8a52d3bd7a861"),
  photo("https://assets.strawberry.no/1KusliOgzMN1PYCLhb0lD1/16:9?width=1280&format=jpg&quality=80&locale=nb",128457,"1541517d6c3e0866858709303f56f7da34a0f781decd5a174269e3646b738b06"),
  photo("https://assets.strawberry.no/ByAl8Sl1CmPTK4O85YWxU/16:9?width=1280&format=jpg&quality=80&locale=nb",115985,"d6d61b89ee9dc12898ce55252a8e9b1b900687da17c7b24230d13cfe61e3fe8c"),
  photo("https://assets.strawberry.no/6NWQhdFnDN44Q3haDCz4Nr/16:9?width=1280&format=jpg&quality=80&locale=nb",119574,"6ef5a5bd2a11223e8e01b8bd730fd589841a927905cf05e6b464e541c3ce605c"),
  photo("https://assets.strawberry.no/1Q69X8jiyTzuQL2u5buXl8/16:9?width=1280&format=jpg&quality=80&locale=nb",126688,"331f6558b76b14265f05acd947cb8c8855b1a720ed2a5837672f561c7489f461")
 ],
 url:bade,guidance:"Operatørens komplette anleggsbeskrivelse, panoramavisning og hotellets bassengbilder viser det sammenhengende inne- og utebassenget og barnebassenget. Den høye konstruksjonen midt i badeparken er inngangstrapp for vannsklie, ikke et eget fast hevet stupetårn. Gjelder selve badeparken, ikke stranden eller sjøbad, tillatelse, sikkerhet eller dagens drift."
 },
 {sectionId:"no-bjorkebadet",website:bj,directory:bj,
 destination:["Bjørkebadet","Aurskog-Høland kommune","3226","Bjørkebadet","Bassengveien 2, 1940 Bjørkelangen","indoor",false],
 location:[59.8828764986323,11.563436342905138],pools:["25-metersbasseng","Terapibasseng","Plaskebasseng","Boblebad","Kaldkulp"],
 witnesses:[
  {url:bj+"fasiliteter/",checkedAt:"2027-01-02T14:23:36.611Z",digest:"36daea968d5ce3ef11bcc999149535a0df80e8d21f22d9aa1a09883b048550fc",proof:"Complete current operator inventory lists 25m pool depth 1–1.8m, therapy pool 0–1.6m, splash pool 20cm, whirlpool and cold plunge."},
  {url:bj+"fasiliteter/25-metersbasseng/",checkedAt:"2027-01-02T14:23:36.742Z",digest:"b92e2b30e05402bb5b173c576b3680fd03dd6ae29d86fc18fcc41e56ea372044",proof:"Owner opposing photos of six-lane basin show low starting blocks, stands and wall, no fixed tower."},
  {url:bj+"fasiliteter/varmtvannsbasseng/",checkedAt:"2027-01-02T14:23:36.848Z",digest:"d4cf993c30e16141f9c6e4be369dd4312f99a1701fc6e620a87dc99273f7ac52"},
  {url:solar,checkedAt:"2027-01-02T14:23:37.145Z",digest:"fba94c18906337408ce35fa3243c8b1a8eb75fae47bb24b5f81e51c44965fb61",proof:"Lighting supplier as-built four photographs show therapy basin, whirlpool, lane pool opposite sides and shallow play basin."},
  {url:bj+"informasjon/reglement-2/reglement/",checkedAt:"2027-01-02T14:23:37.276Z",digest:"b867af5c6ca5098f6d3e2d4a5711e8067606537efff5a62acfa5dbf581ed2126",proof:"Rules separately restrict dives and jumps to deep part of 25m pool, not evidence of installed tower."}
 ],
 photos:[
  photo(bj+"wp-content/uploads/2018/10/IMG_6457.jpg",1662516,"e6fa3aa041516f2e38cee9b3b65451300a470bc822d3dbec6ea828f18e69784d"),
  photo(bj+"wp-content/uploads/2018/10/IMG_7017_redcut-1024x634.jpg",121504,"dec05ada7229f142cf68f46d53210d1ecfa6f90a50178a5586a76636ceb4a726"),
  photo(bj+"wp-content/uploads/2018/10/IMG_20181016_115224CUT_red.jpg",1926881,"bc5f64b45c065ea3b2319e5c8042cb4fb87d9e827ee496cda60fcf9b7ade0e02"),
  ...[[1,301920,"9d21ac246a78d0485d55863ab165b9526b031ec1a737b8f1ddd5a9f41cb086d6"],[2,291058,"b20cca3faa57b418019a3ef3c4baefdfc7afb2b7968297a6f9559925870cd429"],[3,331598,"34dabdf5edb77e3ab94d90336b1397dfb937eab8f214813631b1f87c45fd9889"],[4,364249,"186f7416dc72f37ebf623d3fd83ce5343ac8cf9939e9127b4ef34f4bfeee9391"]].map(([i,n,h])=>photo("https://www.solar.dk/globalassets/shared/concepts/solar-light/cases/svommehall_"+i+".jpg",n,h))
 ],
 url:bj+"fasiliteter/",guidance:"Bjørkebadets komplette bassengoversikt og bilder av ferdig anlegg fra eier og belysningsleverandør dokumenterer bassengene uten eget fast hevet stupetårn. De lave startpallene er ikke stupetårn. Gjelder ikke reglene om hopping og stup fra bassengkanten. Følg alltid skilting og badevertenes anvisninger."
 }
];
const unknown=v=>v===undefined||same(v,{available:null});
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
function exact(s,r){return same(s.location,r.location)&&same(s.pools?.map(p=>p.name),r.pools)&&(s.poolCount==null||s.poolCount===r.pools.length);}
export function applyPhysicalTour161(market,f,s,entry,time){
 const r=physicalTour161.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(checkedAt)||local.format(at)>validTo||
 !isNordicReviewDestination(market,f,s,entry,{...r,checkedAt},time)||f.sections.length!==1||f.sections[0]!==s||
 f.directory!==r.directory||entry.facility.directory!==r.directory||!exact(s,r)||!exact(entry.section,r)||
 !unknown(s.amenities.divingTower)||!unknown(entry.section.amenities.divingTower))return false;
 s.amenities.divingTower={available:false,source:{url:r.url,checkedAt},validTo,guidance:r.guidance+" Ny kontroll senest 30. juni 2027."};
 return true;
}
