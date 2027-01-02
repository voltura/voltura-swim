// Full municipal poolroom inventories and explicitly distinct dry-rental facilities.
import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const dir="https://svom.no/svommehaller";
const grev="https://www.vestby.kommune.no/tjenester/kultur-og-idrett/svommehall";
const grevHall="https://www.vestby.kommune.no/tjenester/kultur-og-idrett/idrettsanlegg-og-kulturlokaler/grevlingen-flerbrukshall";
const gaustad="https://www.fredrikstad.kommune.no/tjenester/idrett-aktivitet-og-friluftsliv/svoemmehaller/gaustadbadet-svoemmehall/";
const gaustadRental="https://www.fredrikstad.kommune.no/tjenester/idrett-aktivitet-og-friluftsliv/svoemmehaller/utleie-svoemmehaller-og-basseng/";
const gaustadOverview="https://www.fredrikstad.kommune.no/tjenester/idrett-aktivitet-og-friluftsliv/svoemmehaller/";
const elvet="https://www.nittedal.kommune.no/artikkel/folkebadet";
const elvetRental="https://nittedal.kommune.no/artikkel/leie-av-lokaler";
const lier="https://www.lier.kommune.no/kultur-og-fritid/lierhallen/";
const lierRental="https://www.lier.kommune.no/kultur-og-fritid/idrettsanlegg/";
const list=(id,name)=>"https://www.bookup.no/api/public/list/?clientId=undefined&configId=&DateFrom=&DateTo=&ClientIds%5B%5D="+id+"&SearchWord="+name+"&Config=&People=0";
const book=id=>"https://www.bookup.no/utleie/Index/"+id;
const pic="https://prokomsaas.blob.core.windows.net/bookup/Private/";
const photo=(id,path,bytes,sha256)=>({url:pic+path,source:book(id),bytes,sha256});
const checkedAt="2027-01-02T11:35:58.000Z",validTo="2027-06-30";
const gaustadPool=[["Svømmebasseng","lap",25]];
const elvetPools=[["Treningsbasseng","lap",25],["Opplæringsbasseng","teaching",12.5]];
export const bookUpInventories155=[
 {sectionId:"no-grevlingen-svommehall",website:grev,directory:dir,checkedAt,
 destination:["Grevlingen svømmehall ","Vestby kommune","3216","Grevlingen svømmehall ","Sonsveien 53, 1555 Son","indoor",false],location:[59.5170926,10.7018377],seedPools:[],pools:[["Svømmebasseng",undefined,25]],
 witnesses:[
 {url:grev,checkedAt:"2027-01-02T11:34:55.020Z",digest:"0dc45db7a76cbad8d8b145900d7c5fcbeba1ae4a852a31f52fb4aa8fe5f91c9d",proof:"Exact municipal public swimming pool, one 25 x 12m pool, ordinary public programme and link to municipal booking."},
 {url:grevHall,checkedAt:"2027-01-02T11:34:55.195Z",digest:"a3cb09865f28ce0e12dff6d3ce4e3c1f8001184d3a5dd44108e49f259d17aae8",proof:"Municipal inventory distinguishes separate multiuse halls, small training room and swimming hall."},
 {url:list(245,"Grevlingen"),checkedAt:"2027-01-02T11:34:55.505Z",digest:"b02812ca93e3a215c3eee2331661ba963145d22c75f82efd71dbf55d28e11702",proof:"Active exact pool object 127 changed February 2026: one 25x12m pool, six starting blocks, one approx 1m springboard, two changing rooms and small tribune. Separate active object 1771 trimroom (no fixed strength machines; mats), and 124 rented foyer/school kitchen for meetings, changed November 2026. Not ordinary pool gym or café service."}
 ],
 gallery:[
 photo(127,"fjayacanipa/IMG_1524_c899e4.jpeg",4476314,"9d098227af35a4918146da082d79042f17eec0ead7c85e4eaa724b89c988a5ce"),
 photo(127,"fjayacanipa/IMG_1530_a5ff0a.jpeg",4362691,"50c10b62a0df2a96b494dc2b5caca09b18bfeca7e6d587cbc1ef5a22c9197b56"),
 photo(127,"fjayacanipa/IMG_1535_7842e2.jpeg",4255419,"11f50b8ff375b93db3f8ef857008e3a6096bf3d24f62aca2f7d32a601130759c"),
 photo(127,"fjayacanipa/IMG_1536_bbed5c.jpeg",4005733,"35c3eacdc82f1dd4601680e1affe88b368c9eaeff3c71a9fe390223533768477")
 ],
 facts:{
 divingTower:{available:false,url:book(127),guidance:"Vestby kommunes utleiebeskrivelse og bilder av Grevlingen svømmehall dokumenterer ett basseng med seks startpaller og et sviktbrett på omtrent én meter, men ikke et eget fast hevet stupetårn. Gjelder ikke tillatelse eller sikkerhet ved hopping og stup. Ny kontroll senest 30. juni 2027."},
 gym:{available:false,url:grevHall,guidance:"Vestby kommune skiller svømmehallen fra flerbrukshallene og et separat utleid trimrom. Kommunens utleiebeskrivelse oppgir at trimrommet har løse matter, men ingen fastmonterte styrketreningsapparater. Ordinært folkebad inkluderer ikke eget treningssenter. Gjelder ikke særskilt leie av idrettslokaler. Ny kontroll senest 30. juni 2027."},
 cafe:{available:false,url:book(124),guidance:"Kommunens utleieoversikt skiller svømmehallen fra kulturhusets separat utleide foajé og skolekjøkken, beskrevet som lokaler for samlinger og møter med enkel kjøkkenadgang. Dette er ikke ordinær kaféservering til folkebadet. Gjelder ikke særskilte arrangementer. Ny kontroll senest 30. juni 2027."}
 }},
 {sectionId:"no-gaustadbadet",website:gaustad,directory:dir,checkedAt,
 destination:["Gaustadbadet","Fredrikstad kommune","3107","Gaustadbadet","Lervikveien 9, 1626 Fredrikstad","indoor",false],seedLocation:[59.2229,10.9419],location:[59.26612205849393,10.773155623684769],seedPools:gaustadPool,pools:gaustadPool,
 witnesses:[
 {url:gaustad,checkedAt:"2027-01-02T11:34:54.859Z",digest:"a3e582181227e0f4ac01c34c02242a90545b26b2c907f676991b0d18d053cda6",proof:"Current exact Gaustadbadet public swimming owner source."},
 {url:gaustadOverview,checkedAt:"2027-01-02T11:35:57.750Z",digest:"591c1aecb472db5752b84dfb30f8c2650bfa6e47947f23b08ea888c25be03735",proof:"Municipal inventory explicitly Gaustadbadet: a 25m pool and saunas in changing rooms; children's pool described only at separate Kongstenbadet."},
 {url:gaustadRental,checkedAt:"2027-01-02T11:34:54.860Z",digest:"d3f485ae9b87dbc998c18d2df15ede0b7bf9d792f4e9cfbe92800e73933aaaba",proof:"Official Fredrikstad municipal rental source directs to BookUp."},
 {url:list(241,"Gaustad"),checkedAt:"2027-01-02T11:34:55.602Z",digest:"b501fef566fdcf49439812db422872f5c19a71087921137236c5c980d7f2b9e9",proof:"Exact active object 75 at Lervikveien 9, 25m pool five lanes, two complementary basin photos. Separately active sports hall 74 and small adjacent rented exercise hall 81, equipment wall bars/beam/basket hoops, not public swimming gym."}
 ],
 gallery:[photo(75,"ixaxocabige/Gaustad%20(13)_e82f.jpg",142108,"4c0400678f54b5832a761404da7f1a1429c12a6ffd4bc7e11e2e104f1a8e2d62"),photo(75,"ixaxocabige/DSCF4119_e9ed.JPG",4019105,"b917c6d86c47d733138b43daafd7b141fdda03ec9c508bfb1b2fa1f44c620096")],
 facts:{
 hotTub:{available:false,url:gaustadOverview,guidance:"Fredrikstad kommunes anleggsoversikt og utleiebeskrivelse av Gaustadbadet dokumenterer ett 25-metersbasseng og badstuene i garderobene. Bassengbildene viser samme bassengrom. Eget varmt boblekar eller boblebasseng er ikke del av det dokumenterte anlegget. Gjelder ikke Kongstenbadet eller dagens drift, og sier ikke om vanlige massasjedyser finnes. Ny kontroll senest 30. juni 2027."},
 divingTower:{available:false,url:book(75),guidance:"Kommunens utleieoversikt og bilder fra begge sider av Gaustadbadets eneste 25-metersbasseng dokumenterer et ordinært bassengrom uten eget fast hevet stupetårn. Gjelder ikke Kongstenbadet, tillatelse eller sikkerhet ved hopping og stup. Ny kontroll senest 30. juni 2027."},
 gym:{available:false,url:gaustadRental,guidance:"Kommunens bookingoversikt skiller Gaustadbadets svømmehall fra den separat utleide idrettshallen og nabosalen for barneidrett og trimgrupper. Eget treningssenter med treningsutstyr inngår ikke i ordinært folkebad. Gjelder ikke separat leie eller organisert aktivitet i de andre lokalene. Ny kontroll senest 30. juni 2027."}
 }},
 {sectionId:"no-elvetangenbadet",website:elvet,directory:elvet,checkedAt,
 destination:["Elvetangenbadet","Nittedal kommune","3232","Elvetangenbadet","Sloraveien 9, 1488 Hakadal","indoor",false],location:[60.11217413796914,10.849942524894919],seedPools:elvetPools,pools:elvetPools,
 witnesses:[
 {url:elvet,checkedAt:"2027-01-02T11:34:55.037Z",digest:"c1a5a4a78bbf11b4646ca5560b509d0885ec42660ad510f38b6dc25d85dbb66c",proof:"Exact municipal public swimming programme."},
 {url:elvetRental,checkedAt:"2027-01-02T11:34:55.155Z",digest:"8f136d1e5ce235d2cc2e7690482f61f596d5ed6415d4042fa0718e839c8b98f2",proof:"Municipal BookUp rental of swimming and sport venues."},
 {url:list(18290,"Elvetangen"),checkedAt:"2027-01-02T11:34:55.631Z",digest:"b9d51be4cdccc3a7f2f5e31024cfbfc5ff2331ba45afb3c2baa864ab37f474e5",proof:"Exact active separate two pool objects 4902 and 4903, 25 x 12.5, 12.5 x 9.5 moving-floor and ramp. Current owner rental photos from across both basins."}
 ],
 gallery:[photo(4902,"scejffjctn/Elvetangenbadet%202_b59718.jpeg",3379557,"ce0024770b216d9a2d95a5668801c681280e80445b814ce7acfe1f0db931bded"),photo(4902,"scejffjctn/Elvetangenbadet%204_897ebb.jpeg",3199454,"799111884565fbcbe3228d6b3fac1e77d20cd21083dfd42d8bb693db8f793d39"),photo(4903,"cwiqzwezwj/Elvetangenbadet%207_5044d2.jpeg",2639426,"3206019c972d6dd44a95fef1f7759fe4ada8d1b0f8c58c0652af49ac47f86332"),photo(4903,"cwiqzwezwj/Elvetangenbadet%206_961b20.jpeg",2775934,"7748c59cfef94193f686bc9411a2a034a2f0bdf17e5bf761c0be25bdd7de9089")],
 facts:{divingTower:{available:false,url:book(4902),guidance:"Nittedal kommunes utleiebeskrivelse og bilder av de to bassengene på Elvetangenbadet viser treningsbasseng med lave startpaller og eget opplæringsbasseng med rampe, men ikke fast hevet stupetårn. Lave startpaller er ikke stupetårn. Gjelder ikke tillatelse eller sikkerhet ved hopping og stup. Ny kontroll senest 30. juni 2027."}}
 },
 {sectionId:"no-lier-svommehall",website:lier,directory:dir,checkedAt,
 destination:["Lier svømmehall","Lier kommune","3312","Lier svømmehall","Jensvollveien 44, 3400 Lier, Norge","indoor",false],location:[59.7598463,10.2377353],seedPools:[],pools:[["Svømmebasseng",undefined,25]],
 witnesses:[
 {url:lier,checkedAt:"2027-01-02T11:34:55.190Z",digest:"292600c120b198f0e2bbd0f06112c7b84cc06bb45330b6e12d3c115bf8bed33f",proof:"Municipal public swimming page identifies Lierhallen public entrance."},
 {url:lierRental,checkedAt:"2027-01-02T11:34:55.340Z",digest:"6f518eabb3df243e7901f78f1eae2e0b604bcfa99ac0eb072fc0babab3475961",proof:"Official municipal sports-rental portal link."},
 {url:list(255,"Lierhallen"),checkedAt:"2027-01-02T11:34:55.623Z",digest:"2cc7dfc6f3603c0ee237ab0837101cf5c5a42246bfa5c31785d374e1e29b4de8",proof:"Exact active swimming hall object 155 changed January 2026; photos of pool, internal waiting area with handrails and exact public swimming entrance exterior with ramp."}
 ],
 gallery:[photo(155,"evajovayoqu/DSC_0068_849b.jpg",317343,"f13644f90b1c98f8aa527576671e05592e625688454f23d6e9da5c865538a128"),photo(155,"evajovayoqu/IMG_4300_f507.JPG",3530968,"427213d63fe137d79e8fc32b38d6d82f3b23abf360269b48957f3b712df951e9")],
 facts:{accessible:{available:true,url:book(155),guidance:"Lier kommunes publiserte utleiebilder viser rampe med håndløpere til den skiltede publikumsinngangen for svømmehallen, samt håndløpere innendørs. Avklar terskler, garderobetilgang og eventuell bassengheis før besøk; selvstendig adgang helt ned i vannet er ikke bekreftet."}}
 }
];
const unknown=v=>v===undefined||same(v,{available:null});
function geom(s,r,seed){const p=s.pools?.map(p=>[p.name,p.kind,p.length]);
 if(!(same(s.location,r.location)||r.seedLocation&&same(s.location,r.seedLocation))||!Array.isArray(p)||(s.poolCount!=null&&s.poolCount!==p.length)||s.pools.some(p=>p.depth!==undefined||p.depthMaximum!==undefined))return false;
 return same(p,seed?r.seedPools:r.pools)||!seed&&same(p,r.seedPools);
}
export function applyBookUpInventories155(market,f,s,entry,time){
 const r=bookUpInventories155.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!same(f.sections.map(x=>x.id),[s.id])||!same(entry.facility.sections.map(x=>x.id),[s.id])||!f.sections.includes(s)||f.directory!==r.directory||entry.facility.directory!==r.directory||!geom(s,r,false)||!geom(entry.section,r,true))return false;
 let changed=false;
 for(const [field,g] of Object.entries(r.facts)){
  if(!unknown(s.amenities[field])||!unknown(entry.section.amenities[field]))continue;
  s.amenities[field]={available:g.available,source:{url:g.url,checkedAt},validTo,guidance:g.guidance};changed=true;
 }
 return changed;
}
