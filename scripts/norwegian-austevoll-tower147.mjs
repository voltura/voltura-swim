import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";

// The current operator and municipality explicitly inventory the two named
// pools. The completed technical engineering and monitoring references
// independently identify the same whole wet-hall and 2m maximum main
// pool. Complementary public actual gallery photographs show both basins
// and their wet perimeter without an elevated fixed diving tower.
export const austevollTower147={
 sectionId:"no-austevollbadet",website:"https://www.austevollbadet.no/",
 destination:["Austevollbadet","Austevollbadet","4625","Austevollbadet","Prestanesvegen 51, 5392 Storebø","indoor",false],
 location:[60.094369,5.2215676],
 url:"https://protek.omega365.com/bygg/prosjekter/austevoll-symjehall",checkedAt:"2027-01-02T07:55:40.898Z",articleCheckedAt:"2027-01-02T07:55:30.664Z",digest:"80af73b416c10f3763f412617484f0983a880479ddcd1461bbb3da55560c19eb",
 proof:"Svømmehallen inneholder er 25m konkurransebasseng, opplæringsbasseng og et sosialrom som kan brukes til ulike arrangement.",
 municipality:{url:"https://www.austevoll.kommune.no/artikkel/austevollbadet-enhetsside",checkedAt:"2027-01-02T07:52:10.414Z",digest:"aa26c7e66188c965164d3a4c1a80cf4bd386eff8a65670d153b853b0947ca02b",proof:"Austevollbadet har to basseng"},
 operator:{checkedAt:"2027-01-02T07:52:32.741Z",digest:"bb5defd7a1b259051daa52c1300c47845c76a03fea2a46f342d694c8df877f3f"},
 monitoring:{url:"https://swimeye.com/projects/austevollbadet-storebo-norway/",checkedAt:"2027-01-02T07:52:11.075Z",digest:"178b3d4cfe2e31c40ccb5c0a30c46117b5d6f6b5673241bb4807a4508a260122",proof:"25.0 x 15.0 m swimming pool – depth 1 to 2.0m"},
 gallery:[
 {url:"https://protek.omega365.com/api/file/view/stbv_Content_ItemsFiles/17092138-4e1c-479f-a28d-7001f066fdb1/02-omega-areal-min.jpg",bytes:76070,sha256:"4f075cf9bda0e822aa70456387e7faebc86712ef886504d410c4b29d668c8f63"},
 {url:"https://protek.omega365.com/api/file/view/stbv_Content_ItemsFiles/8e9ab6af-3729-4820-8b15-03796a48cbbd/austevoll-symjehall-3.jpg",bytes:202474,sha256:"e8dc07ef802cf38fe92de12fb555ee7c1feb6a4aa7026cf7507a1c6fa8615d9e"},
 {url:"https://protek.omega365.com/api/file/view/stbv_Content_ItemsFiles/2bf82140-2784-4621-8c8b-5b651a30ca7f/austevoll-symjehall-1.jpg",bytes:214280,sha256:"83930bd7a773ac0fe9bdbb00630f984df70c52fd8b660971a8a23d2d75382f9a"}],
 dmo:{url:"https://www.fjordnorway.com/no/se-og-gjore/austevollbadet",checkedAt:"2027-01-02T07:54:09.354Z",digest:"966f31d09431f33014ef1d2e1f68a448ca70b7bb0578df2b31f6c33fea43051b",
 photo:{url:"https://res.cloudinary.com/djew0njor/image/upload/c_fill,h_500,w_750/q_auto/f_avif/dpr_2.0/v1/Sunnhordland/Attraksjonar/Austevoll/Austevollbadet_15_-_foto_Rebekka_Hestvik_Birkeland_y6dzvc",checkedAt:"2027-01-02T07:54:53.440Z",bytes:36772,sha256:"4f11184e59e2ebbf16bbd2d28aed7b357d9807a958385c8010aa1f7f6d3c3975"}},
 guidance:"Austevollbadet har to basseng, trenings- og terapibasseng, stadfesta av kommunen, operatøren og prosjekterande ingeniør. Dokumentasjonen og bileta av begge ferdige basseng viser ikkje eit eige fast heva stupetårn i symjehallen. Låge startpallar og hinderløype er ikkje stupetårn. Dette seier ikkje noko om reglar, løyve eller tryggleik ved hopping og stup, eller dagens drift. Ny kontroll seinast 30. juni 2027."
};
const r=austevollTower147;
function exactPools(s){return s.poolCount===undefined&&s.pools?.length===2&&s.pools.some(p=>p.name==="25 m basseng"&&p.kind==="lap"&&p.length===25&&p.lanes===6)&&s.pools.some(p=>p.name==="Terapibasseng"&&p.kind==="leisure");}
export function applyAustevollTower147(market,f,s,entry,time){
 const at=Date.parse(time);
 if(market!=="no"||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
    !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
    f.directory!==r.website||entry.facility.directory!==r.website||!same(s.location,r.location)||!same(entry.section.location,r.location)||
    !exactPools(s)||!exactPools(entry.section)||s.sources.poolMeasurements?.url!==r.website||
    s.amenities.divingTower!==undefined&&!same(s.amenities.divingTower,{available:null})||
    entry.section.amenities.divingTower!==undefined&&!same(entry.section.amenities.divingTower,{available:null}))return false;
 s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 return true;
}
