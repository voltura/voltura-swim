import {isDeepStrictEqual} from "node:util";
const url="https://fyrinorway.com/pool-club/";
// The same reviewed Pool Club article still names the Breakfast & Pool
// Club package at Restaurant Liv, not a dedicated café. The hotel's
// independently inspected current dining guide, observed 21:22:14.898Z,
// confirms Pool Club snacks/light plates, Liv restaurant, ROA lobby bar
// and Rambler across the street. Normalized guide digest:
// 22ed34480f68d2cfecef2cf040545a31e4d74fd3c0c78a8b6e7a87e2edc0aba5.
export const fyriCafeScope123={
  sectionId:"no-fyri-pool-club",website:url,
  destination:["Fýri Pool Club","Fýri Resort","3326","Fýri Pool Club","Totteskogen 55, 3560 Hemsedal","mixed",true],
  url,checkedAt:"2027-01-01T21:21:44.662Z",digest:"2afe2b2b91bfaf9e1659b5d4063cd4fac305023a72bf20836ecf463990970f8f",
  fyriCafeScope123:true,
  withdraw:{cafe:{url,checkedAt:"2026-12-30T04:22:04.721Z",proof:"Breakfast & Pool Club Ease into the day with a mountain-view breakfast at Restaurant Liv"}},
  note:"Fýri tilbyr snacks, småretter og drikke i Pool Club. Hotellets Restaurant Liv serverer måltider, også gjennom en separat frokostpakke med Pool Club. En ordinær kafé er ikke bekreftet; sjekk egne serveringsvilkår.",
  visitLinkTitle:"Fýri – Pool Club og separat hotellservering",visitLinkUrl:"https://fyriresort.com/restaurants/"
};
export function recordFyriCafeScope123(s,review,source){
  const r=fyriCafeScope123;
  if(!isDeepStrictEqual(review,r)||s.id!==r.sectionId||s.name!==r.destination[3]||s.address!==r.destination[4]||
    s.environment!==r.destination[5]||s.reservationOnly!==true||s.website!==url||source.url!==url||
    !(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt)))return false;
  const old=s.amenities.cafe;
  // Only the old exact bare receipt owned by the retired package rule.
  // Never weaken other independently scoped or explicitly negative facts.
  let changed=false;
  if(old?.source?.url===url&&Date.parse(old.source.checkedAt)>=Date.parse(r.withdraw.cafe.checkedAt)&&
    Date.parse(old.source.checkedAt)<=Date.parse(source.checkedAt)&&
    isDeepStrictEqual(old,{available:true,source:{url,checkedAt:old.source.checkedAt}})){
    s.amenities.cafe={available:null};changed=true;
  }
  if(s.amenities.cafe?.available===true||s.amenities.cafe?.available===false)return changed;
  if(Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);changed=true;}
  if(Array.isArray(s.visit?.links)&&!s.visit.links.some(l=>l.url===r.visitLinkUrl)){
    s.visit.links.push({url:r.visitLinkUrl,title:r.visitLinkTitle});changed=true;
  }
  return changed;
}
