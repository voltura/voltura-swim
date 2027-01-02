import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
import {norwegianStandaloneSaunaReviews} from "./norwegian-standalone-sauna-inventory.mjs";

// Exact separately rented sauna units only. The operator's complete
// individual product listings, each independent actual host's current
// named unit, and publicly linked views of the completed cabin and its
// own water entry/cold barrel establish physical scope. Nearby diving
// structures are deliberately not addressed. Exclude Nausta (adjacent
// shared diving board) and Drammen (advertised stuperampe).
export const standaloneTower147=[
 {sectionId:"no-oppkok-andalsnes",location:[62.5681692,7.6867621],
  operator:{checkedAt:"2027-01-02T08:10:34.337Z",digest:"a482eeb22817fdb00e828c056a8d174b18b0ed4aca2b31b8cb248d7ccdceea2d",proof:"Kun privat booking: du/din gruppe har badstua alene; Liten garderobe; Kuldekulp rett utenfor"},
  host:{checkedAt:"2027-01-02T08:11:23.852Z",digest:"73c2115f3e848404bd98b160c151d40dc326fcf4b5385376bcb4b58270e3c6c8"},
  checkedAt:"2027-01-02T08:11:38.018Z",
  gallery:[
   {url:"https://grandhotel.no/wp-content/uploads/sites/16/2025/09/Bilde-1.jpg",bytes:290748,sha256:"d8ccb31ca8143217f5f26b8a6a9df35ad8859a18b90297ca24c5dae6e5858caf"},
   {url:"https://grandhotel.no/wp-content/uploads/sites/16/2025/09/IMG_8916.jpg",bytes:202669,sha256:"aef81fffcbabb58df2fa4597451bdfbe1951cde1ede056857cda6130e1f8eb36"}],
  guidance:"Den separat bookede badstua OPPKOK Åndalsnes står på hotellets terrasse med garderobe og ei kaldvannstønne. Operatør og vertshotell dokumenterer den samme ferdige enheten, uten eget fast hevet stupetårn i badstuetilbudet. Gjelder ikke hotellets øvrige tilbud, nærområdet, adgang, tillatelse eller sikkerhet ved hopping og stup, eller dagens drift. Ny kontroll senest 30. juni 2027."
 },
 {sectionId:"no-oppkok-kviltorp-camping",location:[62.7420185,7.2333282],
  operator:{checkedAt:"2027-01-02T08:10:34.711Z",digest:"0af202f9f40d450c812c2afcb0155ff8d33c1daf6e9ca16e28488333bbeaf15e",proof:"Badstuen på Kviltorp camping driftes av OPPKOK, men eies av Kviltorp Camping."},
  host:{checkedAt:"2027-01-02T08:11:25.838Z",digest:"aefacd0307eeed0581c3c72a4ed0daef9f9db4cc32d33e5e84cb41b0b2a99ea9"},
  checkedAt:"2027-01-02T08:12:05.663Z",
  gallery:[
   {url:"https://www.kviltorpcamping.no/uploads/kviltorp/_gallery/31939/673792127_1429701352505020_3732498005408162118_n.webp?v=2026-04-20.150012",bytes:114836,sha256:"bf06c770ba1174e0ca5f4e69475f6a87182a143c3463772cf8b59e7e635bb721"},
   {url:"https://www.kviltorpcamping.no/uploads/kviltorp/_gallery/31960/670612781_1424722049669617_8945523456795200448_n.webp?v=2026-04-20.150234",bytes:99248,sha256:"f36d98e64a28540352fe99beb7ccf2ccaad47cf5aadebc89e5a682ebbdb123c9"},
   {url:"https://www.kviltorpcamping.no/uploads/kviltorp/_gallery/31945/668882289_1424722066336282_3777374266816320545_n.webp?v=2026-04-20.150126",bytes:77964,sha256:"6ef3365c1f99f2be8398e71f6685e9d80bb4de376d22b0084e80d193e26b65a0"}],
  guidance:"OPPKOK ved Kviltorp Camping er en egen separat booket badstue. Eieren og operatøren beskriver samme anlegg, og eierens bilder viser det ferdige badstuebygget med egen trapp/stige mot sjøen, uten eget fast hevet stupetårn. Gjelder bare dette badstuetilbudet, ikke campingområdet, tillatelse, sikkerhet eller tilgjengelighet ved sjøbad. Ny kontroll senest 30. juni 2027."
 },
 {sectionId:"no-oppkok-villsaugarden",location:[63.3817965,7.7941829],
  operator:{checkedAt:"2027-01-02T08:10:35.352Z",digest:"768cb3335fec812f6649e93a2399cea698fcb58dd075af3898548518ee4b39ea",proof:"Kun privat booking: du/din gruppe har badstua alene; Garderobe; Flytebrygge og badestige"},
  host:{checkedAt:"2027-01-02T08:11:25.503Z",digest:"d7175e8e2c188284d71a6da9776fda96064d34233b59f89c73671f355253de01"},
  checkedAt:"2027-01-02T08:11:40.598Z",
  gallery:[
   {url:"https://images.squarespace-cdn.com/content/v1/67c45d84fdc6f827ed64fa1e/12ead204-80b9-4391-8992-d08d27f9e9b6/tempImage6Gc8PQ.jpg",bytes:898658,sha256:"e8000f572b40bcbf89860372b339274d77c2d2eac9be7c47b5fd58f6c35fcf75"},
   {url:"https://res.cloudinary.com/hanen/image/upload/c_fit,h_1024,w_1024/rupzznirnz5r8ppkrmdf",bytes:149891,sha256:"c5990bee5c77c3c60e306c7d0e3a8003430221479eecff2204fdcafbffad02e1"}],
  guidance:"OPPKOK Villsaugården er en egen separat booket badstue, med flytebrygge og badestige til sjøen. Operatørens og vertens bilder viser det samme ferdige badstueområdet uten eget fast hevet stupetårn. Gjelder bare dette badstuetilbudet, ikke gårdens øvrige områder, tillatelse, sikkerhet eller tilgjengelighet ved sjøbad. Ny kontroll senest 30. juni 2027."
 },
 {sectionId:"no-oppkok-sagafjord",location:[62.207121,6.4782582],
  operator:{checkedAt:"2027-01-02T08:10:35.953Z",digest:"08a672b8c47d9ed5381f7e139eee0d1e5db5cba386c957de5343a7b5b08fbedc",proof:"Kun privat booking: du/din gruppe har badstua alene; Liten garderobe; Vann tilgjengelig på utsiden"},
  host:{checkedAt:"2027-01-02T08:11:25.670Z",digest:"ca1949f6c64feba3dc6ff8444efd7e5fc12342e7cd7b4ec8ac4bbaa3f458302e"},
  checkedAt:"2027-01-02T08:11:40.766Z",
  gallery:[
   {url:"https://images.squarespace-cdn.com/content/v1/67c45d84fdc6f827ed64fa1e/419104a4-5e44-4683-b269-cf7b0a4d81cd/IMG_8175.jpeg",bytes:725224,sha256:"7ea5e568e01436d67b5b5a74a8f28356c1b11cacc9370550e584b8d85f1c6c0e"},
   {url:"https://sagafjordhotel.no/wp-content/uploads/sites/12/2025/07/ROA-Badstue.jpg",bytes:169433,sha256:"d29ca0126a79a3ccd1403941961b0ab2e623d5115f66742d61886d8025630345"}],
  guidance:"OPPKOK Sagafjord er en egen separat booket badstue med avkjøling i fjorden. Operatøren og vertshotellet viser samme ferdige badstuebygning ved sjøen med tilhørende adkomst, uten eget fast hevet stupetårn i badstuetilbudet. Gjelder ikke hotellets øvrige områder, tillatelse, sikkerhet eller tilgjengelighet ved sjøbad. Ny kontroll senest 30. juni 2027."
 },
 {sectionId:"no-oppkok-molde-fjordhotell",location:[62.7338824,7.1515069],
  operator:{checkedAt:"2027-01-02T08:18:12.646Z",digest:"6e22fe2ad9e5786095304b7c157d9bad056e42f0c8564aa2b3259583136a1d77",proof:"Kun privat booking: du/din gruppe har badstua alene; Garderobe; Dusj med varmt og kaldt vann; Kuldekulp"},
  host:{checkedAt:"2027-01-02T08:17:47.000Z",digest:"18416271fa3a3d7919e42cbdf3446133129377ab66272383dd3c6b529cab2a1c"},
  checkedAt:"2027-01-02T08:18:12.646Z",
  gallery:[
   {url:"https://moldefjordhotell.no/wp-content/uploads/sites/2/2024/06/ROA2.jpg",bytes:267602,sha256:"6dda0580b22c4eb5631c3f662dca9ef1a9ddbdbd39e0f97c324e44c8bac7f1f4"},
   {url:"https://moldefjordhotell.no/wp-content/uploads/sites/2/2024/06/ROA3.jpg",bytes:186191,sha256:"f86927475ac073a47d31bb180f1776ef10a2cda71bf84672ba05afa14f8b1793"},
   {url:"https://moldefjordhotell.no/wp-content/uploads/sites/2/2024/06/ROA1.jpg",bytes:186138,sha256:"13f7bc30a41cca30d4a8e7887c0ded0a0eacf47a79714925bfd2d65e49d1f771"}],
  guidance:"OPPKOK ved Molde Fjordhotell er en separat booket badstue med garderobe, dusj og kaldvannstønner. Operatør og vertshotell dokumenterer samme ferdige enhet, og hotellets bilder viser badstueterrassen uten eget fast hevet stupetårn. Gjelder bare det separate badstuetilbudet, ikke hotellets øvrige tilbud, havneområdet, adgang, tillatelse eller sikkerhet ved sjøbad. Ny kontroll senest 30. juni 2027."
 }
].map(r=>{const pin=norwegianStandaloneSaunaReviews.find(v=>v.sectionId===r.sectionId);return {...r,website:pin.website,destination:pin.destination,url:pin.url,digest:r.host.digest};});
export function applyStandaloneTower147(market,f,s,entry,time){
 const r=standaloneTower147.find(v=>v.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
    !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
    f.directory!==r.website||entry.facility.directory!==r.website||!same(s.location,r.location)||!same(entry.section.location,r.location)||
    s.poolCount!=null||entry.section.poolCount!=null||s.pools?.length!==0||entry.section.pools?.length!==0||
    s.amenities.sauna?.available!==true||s.amenities.sauna.source?.url!==r.website||
    entry.section.amenities.sauna?.available!==true||entry.section.amenities.sauna.source?.url!==r.website||
    s.amenities.divingTower!==undefined&&!same(s.amenities.divingTower,{available:null})||
    entry.section.amenities.divingTower!==undefined&&!same(entry.section.amenities.divingTower,{available:null}))return false;
 s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 return true;
}
