import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const checkedAt="2027-01-02T09:58:17.082Z",validTo="2027-06-30";
const municipality="https://www.lillestrom.kommune.no/kultur-fritid-og-friluftsliv/idrettsanlegg-og-baner/svommehaller-og-badeplasser/";
const plan="https://www.lillestrom.kommune.no/contentassets/a0f9de2ea18c4c1bb94a16961763c07f/tiltaksplan---svommeanlegg-i-lillestrom-kommune-2025---2041.pdf";
export const lillestromPlan151={url:plan,checkedAt:"2027-01-02T09:56:56.799Z",digest:"6c1571f8e93ff148320e96e4694fd2f2fa4098d2aaaf479644a17c1f92e4e07b",bytes:1687692,proof:"Existing hall photographs pages 4–5; full one-basin inventory page 7"};
const fet={url:"https://www.fetsk.no/folkebad/",checkedAt:"2027-01-02T09:57:45.527Z",digest:"f5086bd24fd8aa3ab6ab5e7641a34b9d5525d3edd4299f0b80611a3b527302d6"};
const triton={url:"https://www.tritonlillestrom.no/folkebad",checkedAt:"2027-01-02T09:56:11.186Z",digest:"8c3e01bb2a53ca8fbe2d754f099eda95353c8eff91bf325a6e44dd902cbbe9f0"};
const skjetten={url:municipality+"skjetten-folkebad/",checkedAt:"2027-01-02T09:57:45.674Z",digest:"18aaf93d8d952fbca0071161f8bd375f5e8a9881cf59e6c37125302f4b7a1c95",proof:"Badstue: Kun i svømmehallen på Skjetten (scope: Triton public pools Skjetten and Volla)"};
const common=(name,operator,address)=>[name,operator,"3205",name,address,"indoor",false];
const towerNote=(name,detail)=>"Kommunens tiltaksplan for svømmeanlegg 2025–2041 viser eksisterende bassengrom og ett basseng ved "+name+". "+detail+" Det dokumenterte bassengrommet har ikke fast hevet stupetårn. Gjelder ikke reglene for stuping. Ny kontroll senest 30. juni 2027.";
function row(id,website,directory,destination,location,pool,page,witnesses,detail,extra={}){
 return {sectionId:id,website,directory,destination,location,pool,page,witnesses,checkedAt,validTo,guidance:{divingTower:{url:plan+"#page="+page,text:towerNote(destination[0],detail)},...extra}};
}
export const lillestromTowers151=[
 row("no-dalen-svommehall",fet.url,"https://svom.no/svommehaller",common("Dalen svømmehall","Dalen svømmehall","Dalheimveien 55, 1903 Gan"),[59.876773149930244,11.218512569537264],["Hovedbasseng",25],4,[fet,{url:municipality+"dalen-svommehall/",checkedAt,digest:"82d2b89ea00c82cb41313f3fc6e74a8b0705413718bb13851467c0ef2488e629"}],"Foto av Dalen viser ordinære startblokker."),
 row("no-melvold-svommehall",municipality+"folkebadet-pa-frogner---melvold-svommehall/","https://svom.no/svommehaller",common("Melvold svømmehall","Lillestrøm kommune","Trondheimsveien 376, 2016 Frogner"),[60.026014,11.104634],["Svømmebasseng",25],4,[{url:municipality+"folkebadet-pa-frogner---melvold-svommehall/",checkedAt:"2027-01-02T09:57:45.519Z",digest:"beba2fea0cd73490f49a866b0ae2466f02698cdad96784ca447bcae75ee2a8db"},{url:"https://www.betonmast.no/prosjekter/betonmast-romerike/frogner-skole-kultursenter/",checkedAt:"2027-01-02T04:17:23.187Z",digest:"b79e1fdd0e8172a5ede2b82e8cc6cb54db99f1683a297cd91dae3f9118d85123"}],"Foto av Melvold viser hele det smale bassengrommet."),
 row("no-skjetten-svommehall",triton.url,"https://svom.no/svommehaller",common("Skjetten svømmehall","Skjetten svømmehall","Skjettenveien 78, 2013 Skjetten"),[59.960186,10.99466],["Hovedbasseng",25],4,[triton,skjetten],"Foto av Skjetten viser 25 m-bassenget og vanlige startblokker."),
 row("no-volla-svommehall",municipality+"volla-folkebad/",municipality+"volla-folkebad/",common("Volla svømmehall","Triton Lillestrøm svømme- og triatlonklubb","Nittedalsgata 59, 2000 Lillestrøm"),[59.95850299497062,11.040807075798213],["Svømmebasseng",25],4,[triton,skjetten,{url:municipality+"volla-folkebad/",checkedAt:"2027-01-02T09:56:11.118Z",digest:"b03e8040ee5811d98657679e0ffcf3779d2ae618bb5ca38adee1b01b2fee8b86"}],"Foto av Volla viser hele bassenget med ordinære bassengkanter.",{sauna:{url:skjetten.url,text:"Kommunen opplyser uttrykkelig at badstue bare tilbys i Skjetten svømmehall, ikke i Volla, i Tritons folkebadstilbud. Gjelder ordinær publikumsbading. Ny kontroll senest 30. juni 2027."}}),
 row("no-ostersund-svommehall",municipality+"ostersund-svommehall/",municipality+"ostersund-svommehall/",common("Østersund svømmehall","Fet Svømmeklubb","Kirkeveien 97, 1900 Fetsund"),[59.92103646963835,11.167540461934351],["Svømmebasseng",16.666666666666668],5,[fet,{url:municipality+"ostersund-svommehall/",checkedAt:"2027-01-02T09:58:16.980Z",digest:"73a873dda858553e5a558148c2e0b2c8e313e6134d440db3ea88f1ba543f4bf4"}],"Foto av Østersund viser det ene bassenget med ordinære badestiger."),
];
const valer="https://www.valer.kommune.no/aktuelt/na-apnes-svommehallen-pa-valer-ungdomsskole",valerPhoto="https://www.valer.kommune.no/aktuelt/valer-ungdomsskole-og-kulturarena";
const revetal="https://www.tonsberg.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall/revetal-svommehall/";
lillestromTowers151.push(
 {sectionId:"no-valer-ostfold-svommehall",website:valer,directory:valer,destination:["Våler svømmehall","Vansjø/Svinndal IL","3114","Våler svømmehall","Skoleveien 1, 1592 Våler i Østfold","indoor",false],location:[59.4899637,10.8579052],pool:["Svømmebasseng",25],checkedAt,validTo,
 witnesses:[
  {url:valer,checkedAt:"2027-01-02T09:54:24.481Z",digest:"0b3ea2aa3597cd8413924bc6a2cc7d9c278b85ac265ea33b2b77a78ca1657cda"},
  {url:valerPhoto,checkedAt:"2027-01-02T09:54:24.583Z",digest:"e9a48362297d91e04fb658c0f0ee4c50f10a62ce954db656bdfbecd47a938e3e"},
  {url:"https://ofk.no/aktuelt/spillemidler-sikret-ny-svommehall-i-valer-kommune.224006.aspx",checkedAt:"2027-01-02T09:54:24.507Z",digest:"446a379954d66c2c63873aad6c75183521470813bf85342a95e536c35f221b83"}
 ],gallery:[{url:"https://d3drm168xorg4j.cloudfront.net/assets/_article/Sv%C3%B8mmehallen-2.jpg",bytes:52238,sha256:"6d0cd4d13d6ed23124b25750a49427c24e92258725dfabbad1e7d70b2cc09276"},{url:"https://d3drm168xorg4j.cloudfront.net/assets/_article/Sv%C3%B8mmehallen.jpg",bytes:59621,sha256:"9781370a29ed5a276b6d1b8bb6c8cf9acb99b9da6b3537e072e0034aa23c0fc1"}],
 guidance:{divingTower:{url:valerPhoto,text:"Kommunen og fylkeskommunen dokumenterer det nyåpnede 25 m-bassenget med hev- og senkbar bunn og ordinære lave startblokker. Bilder fra flere vinkler viser ikke fast hevet stupetårn i det dokumenterte svømmeanlegget. Gjelder ikke løyve til stuping. Ny kontroll senest 30. juni 2027."}}},
 {sectionId:"no-revetal-svommehall",website:revetal,directory:revetal,destination:["Revetal svømmehall","Tønsberg kommune","3905","Revetal svømmehall","Kåpeveien 24, 3174 Revetal","indoor",false],location:[59.3737474,10.2676714],pool:["Svømmebasseng",16.7],checkedAt,validTo,
 witnesses:[{url:revetal,checkedAt:"2027-01-02T09:56:11.276Z",digest:"4188e29113cb245321e08d334fa04bc26e95ae90a350bb815bcdf89319e34ff3"},{url:"https://www.tonsberg.kommune.no/aktuelt/apner-revetal-svommehall-onsdag.45969.aspx",checkedAt:"2027-01-02T09:56:11.314Z",digest:"8863df9051df9f5ed757ecd2eb0ef897e7f100a4fe68a2c36f3b4db75e365c50"}],gallery:[{url:"https://www.tonsberg.kommune.no/handlers/bv.ashx/i8fe21628-3777-4865-abc3-8f40165ccc3e/w1200/q6796/k49e232b2cdb8/svommebasseng-revetal.jpg",bytes:48887,sha256:"864b4178ce3abf308b359ec42d5eaaeb61b9d3ae371ecc9a419dfa25c00de5ac"}],
 guidance:{divingTower:{url:revetal,text:"Kommunen dokumenterer ett eksisterende basseng på Revetal, 16,7 m. Foto av bassengrommet viser vanlige badestiger og lavt tak, ikke fast hevet stupetårn. Gjelder ikke reglene for stuping eller andre kommunale haller. Ny kontroll senest 30. juni 2027."}}}
);
const unknown=v=>v===undefined||same(v,{available:null});
function exact(s,r){return same(s.location,r.location)&&s.poolCount==null&&(s.pools?.length===0&&["no-dalen-svommehall","no-skjetten-svommehall"].includes(r.sectionId)||s.pools?.length===1&&s.pools[0].name===r.pool[0]&&s.pools[0].length===r.pool[1]);}
export function applyLillestromTowers151(market,f,s,entry,time){
 const r=lillestromTowers151.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||f.directory!==r.directory||entry.facility.directory!==r.directory||!exact(s,r)||!exact(entry.section,r))return false;
 let changed=false;
 for(const [field,g] of Object.entries(r.guidance)){
  if(!unknown(s.amenities[field])||!unknown(entry.section.amenities[field]))continue;
  s.amenities[field]={available:false,source:{url:g.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:g.text};changed=true;
 }
 return changed;
}
