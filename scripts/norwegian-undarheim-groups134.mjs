import {isDeepStrictEqual} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.kvinnherad.kommune.no/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/symjehallar";
export const undarheimGroups134={
 sectionId:"no-undarheim-svommehall",website,url:"https://il-trio.no/idrettsgreiner/svomming/",checkedAt:"2027-01-02T02:37:27.575Z",
 sha256:"414d9883c9be305175ccd49eda34a835feff7dd1cd25c0c04a7219a435e4b503",
 groups:{url:"https://il-trio.no/idrettsgreiner/svomming/konkurransesymjing/",checkedAt:"2027-01-02T02:37:33.117Z",sha256:"fc284ed53df0a93d24e6de8619d31e473bb77a048a22f6410c2d802fe13b39e1"},
 recruits:{url:"https://il-trio.no/idrettsgreiner/svomming/svommeskule2/",checkedAt:"2027-01-02T02:37:33.535Z",sha256:"3a4fa7a6bb1cb528f8b7e60300f905cd486342db3166c90b27894e0f70d86d87"},
 owner:{url:website,checkedAt:"2027-01-02T02:37:52.976Z",sha256:"a02805e726e5db874cccc14c09ce557b62010565f0857ef0d226c66da7ecaaf9"},
 destination:["Undarheim symjehall","Kvinnherad kommune","4617","Undarheim symjehall","Røsslandsvegen 5, 5460 Husnes","indoor",false],
 location:[59.85361828257312,5.7472190016578475],
 guidance:"IL Trio si symjegruppe oppgir organiserte treningar for rekruttar, konkurransesymjarar og Masters (vaksne) i 25-metersbassenget ved Undarheim skule. Klubben publiserer eigne instruktørar og gruppetider. Avklar nivå, medlemskap, sesong og neste trening med klubben; ikkje ordinær offentleg bading. Ny kontroll seinast 30. mai 2027."
};
export function applyUndarheimGroups134(market,f,s,entry,checkedAt){
 const r=undarheimGroups134,at=Date.parse(checkedAt);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.owner.checkedAt)||at>=Date.parse("2027-05-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!isDeepStrictEqual(s.location,r.location)||!isDeepStrictEqual(entry.section.location,r.location)||
   f.directory!==website||entry.facility.directory!==website||!isDeepStrictEqual(s.amenities.classes,{available:null})||!s.visit?.notes||!s.visit?.links)return false;
 s.amenities.classes={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-05-30",guidance:r.guidance};
 for(const link of [{title:"IL Trio – symjegruppa ved Undarheim",url:r.url},{title:"IL Trio – konkurranse- og Masterstrening",url:r.groups.url},{title:"IL Trio – rekruttgruppa",url:r.recruits.url}])if(!s.visit.links.some(x=>x.url===link.url))s.visit.links.push(link);
 return true;
}
