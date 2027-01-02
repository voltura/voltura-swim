import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const host="https://www.jesperhus.dk/",website=host+"priser/entrepriser/",url=host+"planlaeg-besoeg/praktiske-oplysninger/";
export const jesperSauna157={
 sectionId:"dk-jesperhus",website,directory:website,destination:["Hugos Badeland i Jesperhus","Jesperhus","773","Hugos Badeland i Jesperhus","Legindvej 30, 7900 Nykøbing Mors","mixed",false],url,
 checkedAt:"2027-01-02T12:49:12.362Z",verifiedAt:"2027-01-02T12:50:00Z",digest:"2dc16a9310864452d00d1609285d760eb0bdd6d73399be0df2593c1b4bab8dfe",
 camping:{url:host+"overnatning/campingplads/",checkedAt:"2027-01-02T12:49:49.565Z",digest:"456e71c15e64b3cb626b5013b156f9d8db4c84c621b1668a85bc0269b911cb53",scope:"Camping guests have included indoor and outdoor waterpark access; service buildings belong to the same camping property"},
 campingOwn:{url:host+"overnatning/egen-campingvogntelt/",checkedAt:"2027-01-02T12:49:49.645Z",digest:"e7a359e3ddb7f8a89cba2cdb56683468bae8640ac9c3eee9358d0abfb7befcfa",scope:"Same Kirsebærhaven service building is the only one open week43 until Easter, not a sauna schedule"},
 pool:{url:host+"aktiviteter/feriecenter/badeland/",checkedAt:"2027-01-02T12:49:12.456Z",digest:"e1d3a0db162ffa408f4c4fe0134f7e81c7c47b13d4ee37d9383450717a209f72"},
 guidance:"For campister, der bor på Jesperhus Feriecenter og har adgang til Hugos Badeland som del af opholdet, angiver Jesperhus en sauna i servicebygningen i Kirsebærhaven. Den ligger ikke i selve badelandet. Saunaadgang er ikke dokumenteret med en almindelig dagsbillet til badelandet. Kontakt Jesperhus om saunaens aktuelle drift, adgangsvilkår og eventuelle særskilte betaling; servicebygningens åbning er ikke en saunatidsplan."
};
const pin=s=>same(s.location,[56.76455,8.8149405])&&s.poolCount===undefined&&s.sources?.facts?.url===website&&(same(s.pools,[])||same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),[["Børnebassin","leisure",null],["Soppebassin","leisure",null],["Spabad","leisure",null],["Svømmebassin","lap",25]]));
const unknown=a=>a===undefined||same(a,{available:null});
export function applyJesperSauna157(market,f,s,entry,time){
 const r=jesperSauna157,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s)||!pin(entry.section)||!unknown(s.amenities.sauna)||!unknown(entry.section.amenities.sauna))return false;
 s.amenities.sauna={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};return true;
}