import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
import {hammerfestVenue,hammerfestSources} from "./norwegian-hammerfest-pair.mjs";

// The builder's completed-work gallery shows the fixed stair/platform
// structure in the same 25 m hall after the 2019 rehabilitation. The
// municipal plan explicitly names the repainted tower; the 2026 municipal
// maintenance notice identifies sand-filter replacement, not new pool work.
// Current owner describes the same named three basins at Meridiangata 8.
// The observation does not establish operational availability or heights.
export const isbjornTower140={
  sectionId:"no-isbjornhallen",website:hammerfestSources.i,
  destination:["Isbjørnhallen","Hammerfest kommune","5603","Isbjørnhallen","Meridiangata 8, 9601 Hammerfest","indoor",false],
  url:"https://www.hblix.no/isbjornhallen",checkedAt:"2027-01-02T04:52:07.279Z",sha256:"550ff63fcc3c726c33d24fce5665499e9b833768e63db9c043656114ef3e29da",
  image:{url:"https://www.hblix.no/web_images/direkteopplastet/5dfdfbc2f1d48_received499341504016980.jpeg",checkedAt:"2027-01-02T04:52:20.076Z",sha256:"a4058b931e1164623e9be28a44091bf12ebde979fda49491214a456ccf22a44d"},
  owner:{url:hammerfestSources.i,checkedAt:"2027-01-02T04:51:47.212Z",sha256:"9e23917fe0c45c1ee32945d1eca357a63546e5a696d370294e9446914b9f118d"},
  plan:{url:"https://hammerfest.kommune.no/_f/p1/i06828e17-fa78-47f6-8f09-7976ca55a07e/idrett-og-fysisk-aktivitet.pdf#page=9",checkedAt:"2027-01-02T04:53:09.844Z",sha256:"fe4c75caf3a379749b7d73b8eb28e4843b1223480ced56a76506db174b3420d4"},
  maintenance:{url:"https://hammerfest.kommune.no/ung/ungdomsnyheter/svommebassenget-i-isbjornhallen-apner-igjen-etter-vedlikeholdsarbeid.25534.aspx",checkedAt:"2027-01-02T04:52:53.687Z",sha256:"345c3fb1461b4af9db13bd911bd88b2d1077bc2d9be0cd30c3d066ab44238445"},
  guidance:"Kommunens anleggsplan omtaler stupetårnet, og entreprenørens galleri fra ferdigstilt rehabilitering viser den faste stupestrukturen ved Isbjørnhallens store basseng. Dagens kommunale side beskriver samme basseng. Ingen bestemt høyde eller adgang til stupetårnet er bekreftet for dagens besøk. Ny kontroll senest 30. juni 2027."
};
export function applyIsbjornTower140(market,f,s,entry,checkedAt){
  const r=isbjornTower140,at=Date.parse(checkedAt);
  if(!Number.isFinite(at)||at<Math.max(...[r,r.owner,r.image,r.plan,r.maintenance].map(x=>Date.parse(x.checkedAt)))||at>=Date.parse("2027-06-30T22:00:00Z")||
    !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||hammerfestVenue(market,f,s)!=="i"||hammerfestVenue(market,entry.facility,entry.section)!=="i"||
    !(s.amenities.divingTower===undefined||same(s.amenities.divingTower,{available:null}))||!s.visit?.links)return false;
  s.amenities.divingTower={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
  for(const l of [{title:"H Blix – ferdigstilt rehabilitering, fast stupestruktur i galleri",url:r.url},{title:"Hammerfest kommune – anleggsplan, stupetårn",url:r.plan.url}])if(!s.visit.links.some(x=>x.url===l.url))s.visit.links.push(l);
  return true;
}
