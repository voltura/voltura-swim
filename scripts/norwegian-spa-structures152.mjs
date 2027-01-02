import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const checkedAt="2027-01-02T10:21:08.097Z",validTo="2027-06-30";
const norge="https://www.scandichotels.com/en/hotels/hotel-norge-by-scandic/the-pool-spa",viva="https://www.vivaspa.no/spafasiliteter",nore="https://www.norefjellskiogspa.no/",bos=nore+"aktiviteter/badogtrening/",sola="https://www.solastrandhotel.no/sola-strand-spa",roros="https://www.roroshotellene.no/roroshotell/basseng",rorosArch="https://architecturenorway.no/projects/culture/Roros_Spa_2016/";
const scope=["no-norefjell-velvaere-spa","no-norefjell-boseter-bad-trening"];
const noreWitness={url:nore+"spa/",checkedAt:"2027-01-02T10:19:06.287Z",digest:"8e8a462a7d3d6016b1fda67a33a1b462585d312dc6f887faf4cc4f684c6847a2",proof:"7th floor Wellness Spa complete list: indoor/outdoor whirlpool and champagne baths, warm and cold plunge, footbath, sauna, showers, drinks bar; separate bookable entry"};
const bosWitness={url:bos,checkedAt:"2027-01-02T10:16:59.599Z",digest:"ad233114559ec6c71e4a5258c73a043890423463d2bdede5c7f04452742f5717",proof:"Separate 3rd floor public pool 12.5m long and 1.4m deep, whirlpool, sauna, gym, distinct from Spa"};
const rorosWitness={url:roros,checkedAt:"2027-01-02T10:17:14.360Z",digest:"556b217ec358d10a68571c78762715f9543e72ee255b1346fdb41b83271c0c9a",proof:"Current operator: 27m indoor pool, wading basin, indoor whirlpool, climbing wall in deep end, outdoor pool/whirlpool seasonally closed"};
export const spaStructures152=[
 {sectionId:"no-hotel-norge-pool-spa",website:norge,directory:norge,destination:["Hotel Norge The Pool & Spa","Hotel Norge by Scandic","4601","Hotel Norge The Pool & Spa","Nedre Ole Bulls plass 4, 5012 Bergen","indoor",false],location:undefined,pools:[["Oppvarmet basseng",undefined]],emptySeed:true,checkedAt,validTo,
 witnesses:[
  {url:viva,checkedAt:"2027-01-02T10:16:59.901Z",digest:"c45a086591fc9741a91ad64986e0a4692ce9774f2f1ec2c253cd9e3ffed112e5",proof:"Spa operator current one heated pool, sauna, steam, cold shower, relaxation area"}
 ],gallery:[
 {url:"https://imagevault.scandichotels.com/publishedmedia/qml4zbn1zmil1y02yv6e/Hotel_Norge_by_Scandic_spa_pool.jpg",bytes:8234849,sha256:"ee95c5fb7e9b2deb1b828d7bf9c474fdee23830cacf639ab8ae7b20982fb2756"},
 {url:"https://www.vivaspa.no/wp-content/uploads/2026/11/spa-fas-basseng-1.webp",bytes:63862,sha256:"51baf19780d332397b3ad095e92b830d3af801232fa7d21c592309c1d14c14ee"},
 {url:"https://www.vivaspa.no/wp-content/uploads/2026/11/spa-fas-basseng-2.webp",bytes:35720,sha256:"2e96f16e4ffb6d3569c50fcc1f38514885bafe128903c08c0b5141b013e38de7"}
 ],facts:{divingTower:{available:false,url:viva,guidance:"Viva Spa dokumenterer ett oppvarmet basseng i spaet på Hotel Norge. Hotellets og spaoperatørens bilder av dette bassengrommet viser vanlige bassengkanter, trapp ned i vannet og lavt tak, ikke fast hevet stupetårn. Gjelder den ordinære spainngangen, ikke private hotellrom eller løyve til stuping. Ny kontroll senest 30. juni 2027."}}},
 {sectionId:scope[0],facilityId:scope[0],sections:scope,website:nore+"apningstider/",directory:nore+"apningstider/",destination:["Norefjell Velvære Spa","Norefjell Ski & Spa","3318","Norefjell Velvære Spa","Bøseterveien 155, 3536 Noresund","indoor",true],location:undefined,pools:[],checkedAt,validTo,
 witnesses:[noreWitness,bosWitness,{url:"https://www.strawberryhotels.com/spa/norway/norefjell/norefjell-ski-spa/",checkedAt:"2027-01-02T10:19:06.709Z",digest:"455077bc0933b3cbbe685890bc2ff88c57d3cf5bbfaab83e17eddd6e3f9ab7d2"},{url:nore+"galleri/",checkedAt:"2027-01-02T10:17:14.261Z",digest:"6422e251cef0f0606308e621ad78958bc26f4b1d2248434693cf4a13fe55facf"}],
 gallery:[{url:nore+"wp-content/uploads/2026/02/Spa-5.jpg",bytes:707489,sha256:"019ac201f8899eb070cb1378a69e763b1f8b4456fc0ed95f629b0f3076edd0c3"},{url:nore+"wp-content/uploads/2026/02/Spa-1.jpg",bytes:653637,sha256:"0c1291f9780a10669ac57c78b74b9bd42bd57f9e27f6ca432d68a658e1da1787"},{url:"https://assets.strawberry.no/5ULKhTNudAmdEoPDJ1VXex/16:9?width=3840&format=jpg&quality=80",bytes:304261,sha256:"e4bec56aea9ebc01f451c5024ed6a145394c8601c677e9cd585e277e88d1d96f"}],
 facts:{divingTower:{available:false,url:nore+"spa/",guidance:"Operatøren dokumenterer Velvære Spa i sjuende etasje med varme boble- og champagnebad, varme og kalde kulper, badstuer og fotbad. Bilder viser de grunne velværekarene ved terrassen og inne, ikke fast hevet stupetårn. Gjelder bare Velvære Spa, ikke Bøseter Bad & Trening, andre hotellaktiviteter eller løyve til stuping. Ny kontroll senest 30. juni 2027."}}},
 {sectionId:scope[1],facilityId:scope[0],sections:scope,website:bos,directory:nore+"apningstider/",destination:["Norefjell Velvære Spa","Norefjell Ski & Spa","3318","Bøseter Bad & Trening","Bøseterveien 155, 3536 Noresund","indoor",false],location:[60.22710041388627,9.520071554929995],pools:[["Svømmebasseng",12.5]],depth:[1.4,1.4],checkedAt,validTo,
 witnesses:[bosWitness,noreWitness],gallery:[{url:nore+"wp-content/uploads/2026/04/Trening-2.jpg",bytes:670743,sha256:"d7152bb61917514fd5e874c012cf0d58eb7b39223cbafccd785fcfc0d3eef03a"}],
 facts:{divingTower:{available:false,url:bos,guidance:"Det separate tilbudet Bøseter Bad & Trening i tredje etasje har ett 12,5 m basseng som er 1,4 m dypt, boblebad og badstuer. Operatørens komplette beskrivelse og bilde av anlegget viser et ordinært basseng, ikke fast hevet stupetårn. Gjelder ikke Velvære Spa eller løyve til stuping. Ny kontroll senest 30. juni 2027."}}},
 {sectionId:"no-sola-strand-spa",website:sola,directory:"https://www.visitnorway.com/listings/sola-strand-spa/275810/",destination:["Sola Strand Spa","Sola Strand Hotel","1124","Sola Strand Spa","Axel Lunds veg 27, 4055 Sola","indoor",false],location:undefined,pools:[["Velværebasseng",undefined],["Kaldtvannskulp",undefined]],checkedAt,validTo,
 witnesses:[
  {url:sola,checkedAt:"2027-01-02T10:16:59.662Z",digest:"814c2e0f6c142777995333eb60a747ff19cb71422a571f907a3ef10aef08025f"},
  {url:"https://www.solastrandhotel.no/basseng-stavanger",checkedAt:"2027-01-02T10:17:00.037Z",digest:"dc81d2e99657aa35ac93f4aca3cd99beaf01784cded6788f60ef2fdc0f2a6176",proof:"Existing ordinary countercurrent pool and separate cold plunge; treatment tub is separate"},
  {url:"https://njordef.no/eiendommer/sola-strand-hotel-as",checkedAt:"2027-01-02T10:20:54.013Z",digest:"d4d863e306064d2de5cce10d09dd4b65ac19bc04585709d0620bb64b96f05d51"},
  {url:"https://www.horecanytt.no/2010-april-2010-arkiv/nytt-spaanlegg-pa-sola-strand-hotel/334410",checkedAt:"2027-01-02T10:18:08.136Z",digest:"68705e38ebac1c30a2fed7ca206f979e0f9a5586818d0c5bc152512412d8e66f",proof:"2010 completed spa inventory included one countercurrent pool"}
 ],gallery:[{url:"https://images.squarespace-cdn.com/content/v1/602bc4cf04b36d0a00c132da/1637231124220-G89RH23C5O732DG44VHM/Skjermbilde+2021-10-14+kl.+15.48.50.png",bytes:580099,sha256:"2d34b6d4b2b460045e12a9bbff4cb409361f7c7f879bf51288079259a729e77b"},{url:"https://images.squarespace-cdn.com/content/v1/602bc4cf04b36d0a00c132da/1637231508058-8QCKU8VYSJBCRELEGVKF/Skjermbilde+2021-10-14+kl.+15.48.58.png",bytes:317983,sha256:"87143736a8ba41c4f50e734ff9f1a98e78758714c6ec5264d3923955233ea557"}],
 facts:{divingTower:{available:false,url:sola,guidance:"Det dokumenterte ordinære velværeanlegget på Sola Strand har motstrømsbasseng og kaldtvannskulp, ikke et eget stupeanlegg. Operatørens bilder viser det lille bassengrommet med vanlige bassengtrinn og lavt skråtak. Fast hevet stupetårn inngår ikke i ordinær spainngang; gjelder ikke privat bestillbar behandling, sjøbad eller løyve til stuping. Ny kontroll senest 30. juni 2027."}}},
 {sectionId:"no-roros-hotell-badeanlegg",website:roros,directory:roros,destination:["Røros Hotell badeanlegg","Røros Hotell AS","5025","Røros Hotell badeanlegg","An-Magritt-veien 120, 7374 Røros","indoor",false],location:[62.57941248944916,11.37920357854649],pools:[["Innendørs svømmebasseng",27],["Boblebad inne",undefined],["Plaskebasseng",undefined]],checkedAt,validTo,
 witnesses:[
  rorosWitness,
  {url:rorosArch,checkedAt:"2027-01-02T10:18:08.565Z",digest:"396d42466c672f81514279569adeb982fb983f6628ae96908f727e9685655628",proof:"As-built 2016 lower-level plan inventory: indoor/outdoor pool, separate plunge, grotto, seating pit, reception/bar; same architect and fish installation named by current operator"},
  {url:"https://rorosnytt.no/sak/ja-til-alle-soknader",checkedAt:"2027-01-02T10:19:07.524Z",digest:"0efb283b55071ac60964c4b9e8c1abee4d75f0efdc32bc979e39b7182accdb94",proof:"2024 local reporting of venue licence identifies bathing facility lounge separately from hotel lobby"}
 ],gallery:[{url:"https://i1.vrs.gd/roroshotellene/uploads/images/Roros-Hotell/swimming-pool/Badeanlegget-innebasseng-foto-TomGustasen.jpeg?quality=70&width=1000",bytes:93910,sha256:"fe14230d5214fa27a46c1f9f2cc9878039eb64adebe034572b41d987b02471a6"},{url:"https://i1.vrs.gd/roroshotellene/uploads/images/Roros-Hotell/swimming-pool/Utendosbadeanlegg-foto-henrik-fjortoft-3.jpeg?quality=70&width=1000",bytes:118401,sha256:"bf97cbc77395c95af79cb35a039e68db49a500b6009310410dc3b3716cbd0cc7"}],
 facts:{
  divingTower:{available:false,url:roros,guidance:"Røros Hotell dokumenterer 27 m-bassenget, plaskebassenget, gruvegang og klatrevegg i den dypere delen, samt sesongbaserte utebasseng. Arkitekturpresentasjonen av det eksisterende badeanlegget og bilder av bassengområdene dokumenterer ikke noe fast hevet stupetårn; klatreveggen er en annen attraksjon. Gjelder ikke løyve til stuping eller åpning av utebassengene. Ny kontroll senest 30. juni 2027."},
  relaxArea:{available:true,url:rorosArch,guidance:"Arkitekturpresentasjonen for det eksisterende badeanlegget viser et eget sitteområde i tillegg til badebassengene. Lokal omtale av bevillingen i 2024 identifiserer også badeanleggets lounge særskilt fra hotellobbyen. Gjelder et dokumentert oppholdsområde i badeanlegget, ikke et løfte om rolig voksenavdeling eller egne spabehandlinger."}
 }}
];
function exact(s,r){return same(s.location,r.location)&&(s.poolCount==null||s.poolCount===r.pools.length)&&(s.pools?.length===0&&r.emptySeed||s.pools?.length===r.pools.length&&r.pools.every(([name,len])=>s.pools.some(p=>p.name===name&&p.length===len)))&&(!r.depth||same(s.pools[0]?.depth,r.depth));}
const unknown=v=>v===undefined||same(v,{available:null});
export function applySpaStructures152(market,f,s,entry,time){
 const r=spaStructures152.find(x=>x.sectionId===s.id),at=Date.parse(time);
 const sections=r?.sections??[s.id];
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!same(f.sections.map(x=>x.id),sections)||!same(entry.facility.sections.map(x=>x.id),sections)||!f.sections.includes(s)||f.directory!==r.directory||entry.facility.directory!==r.directory||!exact(s,r)||!exact(entry.section,r))return false;
 let changed=false;
 for(const [field,g] of Object.entries(r.facts)){
  if(!unknown(s.amenities[field])||!unknown(entry.section.amenities[field]))continue;
  s.amenities[field]={available:g.available,source:{url:g.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:g.guidance};changed=true;
 }
 return changed;
}
