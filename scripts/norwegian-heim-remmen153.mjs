// Exact current and completed facility evidence. Source payloads are not retained.
import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const club="https://www.heimsvommeklubb.no/omklubben";
const clubHome="https://www.heimsvommeklubb.no/";
const builder="https://www.christienordang.no/prosjekt/halsa-svommehall";
const doors="https://kvanne.no/inspirasjon/halsa-svommehall/";
const plan="https://www.mercell.com/m/file/GetFile.ashx?id=104309857&version=0#page=8";
const hal="https://www.heim.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/halsa-svommehall";
const rem="https://www.halden.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/idrettsanlegg/remmen-svommehall/";
const remGym="https://www.siost.hiof.no/bolig/campuser/remmen/remmen-treningsrom";
const validTo="2027-06-30";
export const heimRemmen153=[
 {
 sectionId:"no-halsa-svommehall",website:hal,directory:hal,
 destination:["Halsa svømmehall","Heim kommune","5055","Halsa svømmehall","Glåmsmyrvegen 63, 6683 Vågland","indoor",false],
 location:[63.12009915259172,8.322739353563671],pools:[["Treningsbasseng","lap",25],["Opplæringsbasseng","teaching",12.5]],
 checkedAt:"2027-01-02T10:46:51.188Z",
 witnesses:[
 {url:club,checkedAt:"2027-01-02T10:45:25.636Z",digest:"64736e86102f16d599e0418f3398aa49a7f735658376cc017a45279fd4d59270",proof:"Current operational co-host names exact two pools, ordinary springboard, 34°C teaching pool with movable floor and roomy family changing room, sauna."},
 {url:hal,checkedAt:"2027-01-02T10:45:25.597Z",digest:"efc6597e396118b1f10d4eb8cb53daabfcd04d2c257ec9240626f3aa3fa0ce9c",proof:"Exact current public pool scope; 27°C specifically during training, not everyday public water temperature; separate adjacent Halsahallen."},
 {url:builder,checkedAt:"2027-01-02T10:45:25.510Z",digest:"b8d8ef28263b0bf524fc8073b4020bc6b09a59525ddab7c448670f8b59481d29",proof:"Completed 2020–21 swimming hall: two pools, changing rooms and sauna. Full room image shows springboard, not fixed raised platform."},
 {url:doors,checkedAt:"2027-01-02T10:45:25.626Z",digest:"3ca50725ef90461efea888c161030e037527cd526b653e0b584034e384f9ae98",proof:"Exact completed bath at 2021 opening; family changing room and tactile floor guidance paths visible."},
 {url:plan,checkedAt:"2027-01-02T10:45:25.757Z",digest:"de6e50577b17840df621302b1ac1ab8272bd2ef6a718dd621aaf66f7ba3e0432",proof:"Section 4 p8 describes planned wheelchair ramp to teaching pool, step-free entry, all functions same floor and accessible WC/shower. Only completed features corroborated are transferred."},
 {url:clubHome,checkedAt:"2027-01-02T10:46:51.123Z",digest:"05eda6c267819cea3fef50cbd3e80de307b0acfede84d29a10aba1c121e5e830",proof:"Current co-host page exact completed movable-floor pool photo shows installed sloping water entry ramp with parallel rails."}
 ],
 gallery:[
 {url:"https://cdn.prod.website-files.com/6a34e6229e312a69a755de68/6a955746c2dc351ea170d51e_halsa-svommehall-01.jpg",source:builder,bytes:2442106,sha256:"30e2d6aa7b8a0da1476fd241447c99c2bccf02f72c6d4942a91b00fd54bb8c2e"},
 {url:"https://kvanne.no/wp-content/uploads/Halsa-Svommehall.jpg",source:doors,bytes:475922,sha256:"b7bd6439f3a9247f3f4bf6d819dcda33732ef97b4919cb20db46d3ca120943de"},
 {url:"https://kvanne.no/wp-content/uploads/Halsa-SH-2-1.jpg",source:doors,bytes:368590,sha256:"76693dfdab70c39e56697727d369fdb4520193fa2f2048b8bf797935c6cdcf04"},
 {url:"https://images.squarespace-cdn.com/content/v1/66ebf88cb4e30522cbda1f15/84ef987d-84b8-4176-9fd8-b6f5564f188d/IMG_4062+%281%29.jpg?format=1000w",source:clubHome,bytes:138944,sha256:"abe049000236b11872b07ae2439c1a85aefc60ff0bcfe8300cc98da4e14c62e7"}
 ],
 facts:{
  divingTower:{available:false,url:club,guidance:"Det dokumenterte anlegget har stupebrett i 25 m treningsbasseng, men ingen fast hevet stupeplattform. Byggentreprenørens bilder av det ferdige svømmeanlegget viser de to bassengrommene og et ordinært stupebrett. Gjelder ikke løyve til stuping eller tilgang til brettet. Ny kontroll senest 30. juni 2027."},
  accessible:{available:true,url:club,guidance:"Klubben oppgir opplæringsbasseng med hev-/senkbar bunn og romslig familiegarderobe; klubbens bassengbilde viser skrå adkomst med parallelle håndløpere, som beskrevet i bygggrunnlaget. Ferdig garderobeområde har synlige ledelinjer. Avklar rullestolbruk, nødvendig assistanse og utstyr med hallen før besøk."},
  gym:{available:false,url:hal,guidance:"Ordinær Halsa svømmehall er dokumentert som to basseng, garderober og badstue; den tilstøtende Halsahallen er et separat idrettslokale. Eget treningsrom med treningsutstyr inngår ikke i ordinært bassengbesøk. Gjelder ikke organisert AquaFitness i basseng. Ny kontroll senest 30. juni 2027."}
 },temperature:{pool:"Opplæringsbasseng",value:34,url:club,checkedAt:"2027-01-02T10:45:25.636Z"}
 },
 {
 sectionId:"no-remmen-svommehall",website:rem,directory:"https://svom.no/svommehaller",
 destination:["Remmen svømmehall","Halden kommune","3101","Remmen svømmehall","B.R.A. veien 4, 1781 Halden","indoor",false],
 location:[59.1292475,11.3528033],pools:[["Svømmebasseng","lap",25]],checkedAt:"2027-01-02T10:37:06.291Z",
 witnesses:[
 {url:rem,checkedAt:"2027-01-02T10:37:06.291Z",digest:"8b1540f69cd3d3ac50432c6ddfece43d4c15069e0c8dec95c03a2581022ddc95",proof:"Municipal public swimming visit to the sole 25m pool, with distinct public ticket."},
 {url:remGym,checkedAt:"2027-01-02T10:37:06.039Z",digest:"761b7743f360630627c1a3ecd07490b22978816388f8d8cad7c0d3a10d6ee278",proof:"Separate Remmen gym in Tårnet is resident-only and requires accommodation membership."},
 {url:"https://byggforalle.no/bygning/151859",checkedAt:"2027-01-02T10:37:06.640Z",digest:"70dee73d381a01b5a1d796ec2fc0cb4c5ada31d72abb45b0e89ce8948bc66918",proof:"Campus main building and municipal pool have specified distinct access."}
 ],
 facts:{gym:{available:false,url:remGym,guidance:"Det særskilte treningsrommet på Remmen ligger i studentboligen Tårnet og er forbeholdt beboere. Det inngår ikke i ordinært besøk i kommunens svømmehall. Gjelder ikke eventuell separat adgang til høgskolens undervisnings- eller idrettslokaler. Ny kontroll senest 30. juni 2027."}}
 }
];
const unknown=v=>v===undefined||same(v,{available:null});
const geom=(s,r,seed)=>same(s.location,r.location)&&s.pools?.length===r.pools.length&&(s.poolCount==null||s.poolCount===r.pools.length)&&same(s.pools.map(p=>[p.name,p.kind,p.length]),r.pools)&&s.pools.every(p=>p.depth===undefined&&p.depthMaximum===undefined)&& (r.sectionId!=="no-halsa-svommehall"||((s.pools[0].width===8||s.pools[0].width===undefined&&seed)&&s.pools[1].width===undefined));
const noTemp=p=>p&&p.temperature===undefined&&p.temperatureApproximate===undefined&&p.temperatureSource===undefined&&p.temperatureMinimum===undefined&&p.temperatureMaximum===undefined;
export function applyHeimRemmen153(market,f,s,entry,time){
 const r=heimRemmen153.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!same(f.sections.map(x=>x.id),[s.id])||!same(entry.facility.sections.map(x=>x.id),[s.id])||!f.sections.includes(s)||f.directory!==r.directory||entry.facility.directory!==r.directory||!geom(s,r,true)||!geom(entry.section,r,true))return false;
 let changed=false;
 for(const [field,g] of Object.entries(r.facts)){
  if(!unknown(s.amenities[field])||!unknown(entry.section.amenities[field]))continue;
  s.amenities[field]={available:g.available,source:{url:g.url,checkedAt:r.checkedAt},validTo,guidance:g.guidance};changed=true;
 }
 if(r.temperature){const t=r.temperature,p=s.pools.find(x=>x.name===t.pool),orig=entry.section.pools.find(x=>x.name===t.pool);if(noTemp(p)&&noTemp(orig)){p.temperatureApproximate=t.value;p.temperatureSource={url:t.url,checkedAt:t.checkedAt};changed=true;}}
 return changed;
}
