import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
// The original completed building review describes the exact public main
// entrance and new vertical connection to the spa (not a hotel-room-only
// access claim). The project architect confirms the completed 2019 spa
// and address; the current operator independently confirms paid day guests.
export const britanniaAccess141={
 sectionId:"no-britannia-spa",website:"https://britannia.no/en/spa/spa",
 url:"https://berre-ellefsen.no/kunnskap/artikkel/britannia-gjenfortalt",checkedAt:"2027-01-02T05:25:04.838Z",
 digest:"4354c180cce7f98a7cc3437ad8d47802a3954d3e070655d1e8fd77aa486567cd",
 proof:"Et virvar av trappeløp og korridorer er ordnet gjennom en ny vertikal hovedforbindelse med trappehus og heis. Spisesteder, konferanseavdeling, spa-avdeling og ny kjelleretasje kan enkelt nås fra bygningens hjerte, rett innenfor hovedinngangen",
 architect:{url:"https://pka.no/britannia-hotell",checkedAt:"2027-01-02T05:25:05.051Z",digest:"7f23c6240d7db5f57b9b7ebb764e832b22d371cc1f3848aa1a91133e8bc189d9",proof:"Status Ferdigstilt 2019 Sted Dronningens gate 5, Trondheim"},
 owner:{url:"https://britannia.no/en/spa/spa",checkedAt:"2027-01-02T05:25:38.692Z",digest:"76afc2ad59e499fb1fd677d420853582f9f88677287f790916eb44f578eb0d34",proof:"External guests We are now also opening our doors to external guests."},
 day:{url:"https://britannia.no/collector/britannia-spa-velvaereopplevelse-i-trondheim",checkedAt:"2027-01-02T05:25:05.934Z",digest:"f448aea1ae835377ca995db553fc1a20b6639c8ad880ada872bc68c269c4a971",proof:"Britannia Spa offers day passes for anyone wishing to treat themselves with a break from everyday life, without staying overnight at the hotel."},
 destination:["Britannia Spa","Britannia Hotel","5001","Britannia Spa","Dronningens gate 5, 7011 Trondheim","indoor",false],
 guidance:"Bygningsadkomst: fagomtalen av ferdigstilt ombygging i 2019 beskriver heis i den nye hovedforbindelsen og adkomst til spaavdelingen fra området like innenfor hotellets hovedinngang. Dagens spa tar imot betalende daggjester. Heisens mål/drift, eventuell trinnfri rute helt inn i våtsonen, tilrettelagt garderobe og bassengadkomst er ikke bekreftet. Avklar behovet med hotellet før bestilling."
};
export function applyBritanniaAccess141(market,f,s,entry,checkedAt){
 const r=britanniaAccess141,at=Date.parse(checkedAt);
 if(market!=="no"||!Number.isFinite(at)||at<Date.parse(r.owner.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||f.sections.length!==1||f.sections[0]!==s||
   f.directory!==r.website||entry.facility.directory!==r.website||s.location!==undefined||entry.section.location!==undefined||
   (s.amenities.accessible!==undefined&&(s.amenities.accessible.available!==null||s.amenities.accessible.source!==undefined))||
   !Array.isArray(s.visit?.links))return false;
 s.amenities.accessible={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 for(const link of [{title:"Arkitekturfaglig omtale – hovedinngang og heisforbindelse",url:r.url},{title:"Ferdigstilt hotell og spa – prosjektarkitekt",url:r.architect.url},{title:"Britannia Spa – daggjester",url:r.day.url}])if(!s.visit.links.some(x=>x.url===link.url))s.visit.links.push(link);
 return true;
}
