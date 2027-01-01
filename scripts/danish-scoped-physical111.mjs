import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
const checkedAt="2027-01-01T17:51:00Z",validTo="2027-06-30",until="2027-06-30T22:00:00Z";
const kaiOwner="https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/kai";
const kaiArchitect="https://archeyes.com/kai-water-culture-house-copenhagen-kengo-kuma/";
const kaiInstaller="https://angeleye.tech/en/en-papiroen-copenhagen/";
const kaiPlanPrefix="https://i0.wp.com/archeyes.com/wp-content/uploads/2026/12/kai-water-culture-house-kengo-kuma-";
const kaiPhotos=[
 {url:kaiPlanPrefix+"ground-floor-plan.png?quality=90&ssl=1",mime:"image/jpeg",bytes:128130,digest:"cc1261709b285d7328c0d9beae416a37d1bf4adb471af2d7ae0d317e0b8873f7",alt:"Ground floor plan of KAI Water Culture House by Kengo Kuma & Associates showing the 25-metre pool, exercise pool and play pools",anchor:true},
 {url:kaiPlanPrefix+"first-floor-wellness-plan.png?quality=90&ssl=1",mime:"image/jpeg",bytes:168765,digest:"1bd7f1f74d1f3227a7fd9661e158827a98e55ac4ba02a0bacb17abd2246ca9f6",alt:"First floor plan of KAI Water Culture House by Kengo Kuma & Associates showing the wellness floor, Valley Pool and onsen",anchor:true},
 {url:"https://svoemkbh.kk.dk/sites/default/files/styles/4_3_696px_fallback/public/2026-11/Bassinoversigt_4x3_reduceret_margen_halv_oploesning.png?itok=A1SFFnp8",mime:"image/png",bytes:92734,digest:"84c4bd8648819a02f25dc1b6015db90da8d5dfbb679d28393bd700bc5fec2721"},
];
const oereOwner="https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/oerestad-svoemmehal";
const oereOpened="https://svoemkbh.kk.dk/nyheder/oerestad-svoemmehal-aabner";
const oereInstaller="https://angeleye.tech/us/us-arena-skole-og-fritid-copenhagen/";
const oerePhotos=[
 {url:"https://angeleye.tech/wp-content/uploads/2026/11/15-12-2026-AngelEye-LinkedIn_FB-1200x627-px-1-1024x535.png",mime:"image/png",bytes:517200,digest:"5ff52107ed51d3e158dfe54ff89a320ba445fd34608cb9997243130ca84677d0"},
 {url:"https://angeleye.tech/wp-content/uploads/2026/11/LinkedIn_FB-1200x627-px-1-1024x535.png",mime:"image/png",bytes:818387,digest:"1fbadc2c6f42557b0e96c6fb15edf32a836c7e0ae7886ad5682095e897d77950"},
];
const stevOwner="https://www.stevns.dk/oplev-stevns/fritid-and-foreningsliv/stevnsbadet";
const stevArchitect="https://aart.dk/projekter/stevnsbadet";
const stevDmo="https://www.sydsjaellandmoen.dk/stevnsbadet-gdk1058627";
const stevPhotos=[
 {url:"https://files.guidedanmark.org/files/444/212593_stevns_badet_02.jpg",mime:"image/jpeg",bytes:193930,digest:"ad35951b902fd0e01c9b862a3ff4a85d51a2dae7e17c6f5973b78828c799bb0d",alt:"Stevnsbadet"},
 {url:"https://files.guidedanmark.org/files/444/286117_Stevnsbadet-11.jpg",mime:"image/jpeg",bytes:179142,digest:"432b312d28bd557168df6dde252d9affff8d8025023ad3ec754fcfe225013774",alt:"Stevnsbadet"},
 {url:"https://files.guidedanmark.org/files/444/212594_stevns_badet_04.jpg",mime:"image/jpeg",bytes:186347,digest:"46b8715cff55dc59e2c1e5005c4dd4403e2c7f414469f7b64d95d8bbe94a53ca",alt:"Stevnsbadet"},
 {url:"https://cdn.stevns.dk/stevnskommune/Media/638114429187321097/stevnsbadet_2.jpg?crop=0%2c0%2c3801%2c2852&width=960",mime:"image/webp",bytes:213794,digest:"a4150967f8d378fbcda063ea01099925ba584dfde4fed2352a2222ca5ab3dbdc"},
];
const tingOwner="https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/tingbjerg";
const tingContractor="https://ceas.dk/reference/tingbjerg-svoemmehal/";
const tingAudit="https://godadgang.dk/faktaark/tingbjerg-svoemmehal-8893/data";
const tingSite="https://svoemkbh.kk.dk/swimming-facilities/swimming-centres/tingbjerg";
const tingPhotos=[
 {url:"https://svoemkbh.kk.dk/sites/default/files/styles/hero_desktop_fallback/public/2026-11/Detaljeret%20indend%C3%B8rs%20sv%C3%B8mmehal%20med%20pool.png?itok=U7mleoDX",mime:"image/png",bytes:1565654,digest:"85b22cf03d6623cb7ad99a87f08f6aeb8fec5ef3cce7f771c7af31c3859d0813"},
 {url:"https://svoemkbh.kk.dk/sites/default/files/styles/4_3_696px_fallback/public/2026-11/Moderne%20indend%C3%B8rs%20sv%C3%B8mmehal%20med%20reflekterende%20bassin.png?itok=cnIiJLCi",mime:"image/png",bytes:725458,digest:"498e4a5b8fc6681eae16f5d2b169c395e51989a7256e89135f6176d2c24a8eac"},
];
const emOwner="https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/emdrup-bad";
const emAudit="https://godadgang.dk/faktaark/emdrup-bad-8709/data";
const emGallery="https://godadgang.dk/faktaark/emdrup-bad-8709";
const frankOwner="https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/frankrigsgade";
const frankAudit="https://godadgang.dk/faktaark/frankrigsgade-svoemmehal-13929/data";
const emPhotos=[
 {url:"https://godadgang.dk/pictures/regs/94171_thumb.jpg",mime:"image/jpeg",bytes:66656,digest:"030a10edf305bed9639bb3a2dd14b2243e61a52722fefed74a9aad5c29fe8c70",alt:"Emdrup Bad"},
 {url:"https://godadgang.dk/pictures/regs/94168_thumb.JPG",mime:"image/jpeg",bytes:67749,digest:"196e33ff52b3fb743e7759d19b020b141c4e964a28c8cbdc311cbf8ad008445c",alt:"Emdrup Bad"},
 {url:"https://svoemkbh.kk.dk/sites/default/files/styles/hero_desktop_fallback/public/2026-08/Billede-27.jpg?itok=Jhs1y4U_",mime:"image/jpeg",bytes:167110,digest:"4208b6fc78ef96b37d989f9bf7f1b9ef9a3c383a4d1ce248d29130a71e4761f0"},
];
export const scopedPhysical111Tuples={
 em:["fcbfdd07a496c44013d738a30d2d364535db3a57003764333356116ffd5073ff","4e8eb4ac4a5e816189f57893206b58314be8da524001651ad3ffaad4f440f48f",...emPhotos.map(p=>p.digest)],
 frank:["9eb1f18cda47c2cd63375edde4f291fed7382fae09d61bef22e4f77352d07071","e24dfe05cd75c86c1ed6cdd7ff4c7ac22175d83faa83140d7092382a0193b103"],
 ting:["9c93c802d3fcc2ae47a8459b06d9780ce70bdf7285d8165f0e94e24307537ef0","c2da30f7e25a2d0ebd8ca812e2774646053714c3dbbe781e9769628cbe3703da","314d2aa91bdc097d1b72b645db42a60289eafed310e45dc82ca3a4fd53018a71",...tingPhotos.map(p=>p.digest)],
 kai:["cd336a9cb9f96be4de23abec9a29cba6195d2ef3a256f104b75af4d82fc253ef","3922bc32a5f80c9770b46bd2c8d19ad34a11058566f06e08056b5535f74291e1","35328792efda94de579ab8365e4acc9d4d867d089d80a7d3a02af19247391f7f","3cce79ef8a24d6c3d72e00a1bece20603c2eab3b72973204d37ff7d8fd6f6007",...kaiPhotos.map(p=>p.digest)],
 oere:["c1da93edf07a7e3896c64f658844a9f5b25c7a1e231fecdb8e154e7a00c368e0","3e331c64bd26bff07c83a93d4bb93191cc11d8d2673cbe7efc4ae8aea55a1fed","6345920bff7f79aaa9ab04b36583efbb74e6a53904c5695b2d206254bad6ce6e",...oerePhotos.map(p=>p.digest)],
 stev:["fb3c29a9eda80f91b81ccae9eae034701cff9685d85cfda8a5cce2f8cc663987","dfdf1a14ccb3f036c6c23fcba5d99ca5c76b0a82a6ad2aae180209ff272b5dcd","b93e0e8be8f1fce8ba4ce1730637fb9f3742fea6d622d9d68944f903aad017e5",...stevPhotos.map(p=>p.digest)],
};
const kaiFacility="dk-kai-vandkulturhuset-papiroeen";
const kaiBase={facilityId:kaiFacility,sourceGroup:"kai",url:kaiPhotos[0].url};
const kaiDestination=(name,environment,reservationOnly)=>["KAI Vandkulturhuset på Papirøen","Københavns Kommune","101",name,"Papirøen 47, 1436 København K",environment,reservationOnly];
const kaiTowerProof="De færdige, arkitektleverede etageplaner og kommunens aktuelle bassinoversigt dokumenterer ingen fast udspringsplatform ved KAIs ti bassiner.";
const rows=[
 {sectionId:"dk-emdrup-bad",website:emOwner,
  destination:["Emdrup Bad","Københavns Kommune","101","Emdrup Bad","Bredelandsvej 20, 2100 København Ø","indoor",false],
  sourceGroup:"em",url:emPhotos[0].url,poolNames:["Motionsbassin","Undervisningsbassin"],reviewedAt:"2027-01-01T18:01:00Z",
  absent:["hotTub"],
  amenities:{hotTub:"Kommunens aktuelle bassinoversigt dokumenterer 25 m bassin ved 26,5 °C og undervisningsbassinet ved 28 °C. Den detaljerede gennemgang af svømmehallens indretning og billeder af legebassinet med mammutbruser bekræfter de to bassiner."},
  amenityGuidance:{hotTub:"Emdrup Bads to dokumenterede bassiner har ikke et særskilt varmt boblebad. Kommunen oplyser fortsat om mammutbruser og boblezone; disse er ikke et særskilt varmt boblebad."}},
 {sectionId:"dk-frankrigsgade",website:"https://svoemkbh.kk.dk/swimming-facilities/swimming-centres/frankrigsgade",
  destination:["Frankrigsgade Svømmehal","Københavns Kommune","101","Frankrigsgade Svømmehal","Frankrigsgade 35, 2300 København S","indoor",false],
  sourceGroup:"frank",url:frankAudit,poolNames:["Motionsbassin","Undervisningsbassin"],reviewedAt:"2027-01-01T18:01:00Z",
  absent:["hotTub"],
  amenities:{hotTub:"Kommunens aktuelle bassinoversigt og den detaljerede adgangsregistrering fra september 2026 dokumenterer to bassiner, og kommunen placerer boblezone og massagestråler i undervisningsbassinet."},
  amenityGuidance:{hotTub:"De to dokumenterede bassiner i Frankrigsgade Svømmehal omfatter motion ved ca. 26,5 °C og undervisning ved ca. 27,5 °C, ikke et særskilt varmt boblebad. Undervisningsbassinet har fortsat ifølge kommunen boblezone og massagestråler."}},
 {sectionId:"dk-tingbjerg",website:tingSite,
  destination:["Tingbjerg Svømmehal","Københavns Kommune","101","Tingbjerg Svømmehal","Skolesiden 2, 2700 Brønshøj","indoor",false],
  sourceGroup:"ting",url:tingPhotos[0].url,poolNames:["Motionsbassin"],reviewedAt:"2027-01-01T17:58:00Z",
  absent:["hotTub","divingTower"],
  amenities:{hotTub:"Kommunens aktuelle bassinoversigt dokumenterer ét 25 m bassin ved 26,5 °C; den gennemgåede renovering, adgangsregistrering og modstående fotos dokumenterer samme bassinhal.",divingTower:"Kommunens aktuelle oversigt angiver en 1 m vippe, og modstående billeder viser det dokumenterede bassins fulde hal med en fleksibel vippe og uden fast udspringsplatform."},
  amenityGuidance:{hotTub:"Tingbjergs dokumenterede svømmehal har ét 25 m bassin ved ca. 26,5 °C, ingen særskilt varm boblebadfacilitet i hallen. Dette siger ikke noget om dyser eller andre dele af skolen.",divingTower:"Ved det dokumenterede 25 m bassin er der en 1 m fleksibel vippe, ikke en fast udspringsplatform. Startskamler er ikke udspringstårne. Ingen garanti for vippens drift eller regler for spring."}},
 {...kaiBase,sectionId:kaiFacility,website:"https://kai.kk.dk/vand/bassiner-i-stueetagen",
  destination:kaiDestination("Motion og læring","indoor",false),poolNames:["Motionsbassin","Læringsbassin"],
  absent:["hotTub","divingTower"],
  amenities:{hotTub:"Kommunens aktuelle komplette bassinoversigt og færdige bassinplan viser to almindelige bassiner: motion 27 °C og læring 29 °C.",divingTower:kaiTowerProof},
  amenityGuidance:{hotTub:"I KAIs almindelige motions- og læringsområde er der ikke et særskilt varmt boblebad. De øvrige bassiner kræver særlige billetter. Dette omfatter ikke havnebadet, varmtvandstillægget eller wellness.",divingTower:"Ingen fast udspringsplatform ved de to dokumenterede almindelige bassiner. Dette er ikke et udsagn om tilladelse til at springe fra bassinkanten eller om havnebadet."}},
 {...kaiBase,sectionId:kaiFacility+"-varmtvand",website:"https://kai.kk.dk/vand/opvarmede-udendoersbassiner",
  destination:kaiDestination("Opvarmede bassiner","mixed",false),poolNames:["Kaskadebassin","Dalbassin","Onsen-bad"],
  absent:["divingTower"],amenities:{divingTower:kaiTowerProof},
  amenityGuidance:{divingTower:"Ingen fast udspringsplatform i det dokumenterede kaskade-/legebassinområde eller ved Dalbassinet og Onsen. Springregler og drift af bassinerne skal stadig følges; havnebadet er ikke omfattet."}},
 {...kaiBase,sectionId:kaiFacility+"-wellness",website:"https://kai.kk.dk/vand/kai-wellness",
  destination:kaiDestination("KAI Wellness","indoor",true),poolNames:["Terapibassin","Ildbassin","Isbassin"],
  absent:["divingTower"],amenities:{divingTower:kaiTowerProof},
  amenityGuidance:{divingTower:"Ingen fast udspringsplatform ved de dokumenterede indendørs wellnessbassiner eller de øvrige dokumenterede KAI-bassiner, som wellnessbilletten giver adgang til. Ikke en vurdering af havnebadet eller af regler for spring."}},
 {sectionId:"dk-oerestad-svoemmehal",website:oereOwner,
  destination:["Ørestad Svømmehal","Københavns Kommune","101","Ørestad Svømmehal","Hannemanns Allé 30A, 2300 København","indoor",false],
  sourceGroup:"oere",url:oerePhotos[0].url,poolNames:["Motionsbassin","Undervisningsbassin","Soppebassin","Varmtvandsbassin"],
  absent:["hotTub"],amenities:{hotTub:"Kommunen dokumenterer fire bassiner i den nye svømmehal; det særskilte varmtvandsbassin er et 6,15 × 8,4 m bassin ved 33,9 °C. Den færdige bassintekniske leverandør dokumenterer det samme varmtvandsrum."},
  amenityGuidance:{hotTub:"De fire dokumenterede bassiner i Ørestad Svømmehal omfatter motion, undervisning, soppebassin og et varmtvandsbassin med tillægsbillet, men intet særskilt varmt boblebad. Det udelukker ikke dyser i bassinet eller andre faciliteter uden for svømmehallen."}},
 {sectionId:"dk-stevnsbadet",website:stevOwner,
  destination:["Stevnsbadet","Stevns Kommune","336","Stevnsbadet","Parkvej 2, 4660 Store Heddinge","indoor",false],
  sourceGroup:"stev",url:stevPhotos[0].url,poolNames:["25 m bassin","Soppebassin","Børnebassin","Varmtvandsbassin","Varmvandsbassinet"],
  absent:["hotTub","divingTower"],
  amenities:{hotTub:"Kommunen og den aktuelle destinationsside dokumenterer fire bassiner. Den færdige arkitektbeskrivelse bekræfter et særskilt varmtvandsbassin, og aktuelle fotos dokumenterer dets indretning.",divingTower:"Arkitekten beskriver 1 og 3 m vipper; det aktuelle destinationsfoto viser fleksible springbrætter ved begge højder, ikke en fast udspringsplatform."},
  amenityGuidance:{hotTub:"Stevnsbadets dokumenterede fire bassiner omfatter ikke et særskilt varmt boblebad. Varmtvandsbassinet har fortsat ifølge kommunen boblebænk, massagedyser og modstrømsbølger.",divingTower:"Ved det dokumenterede 25 m bassin er der 1 m og 3 m fleksible vipper, ikke en fast udspringsplatform. Ingen garanti for adgang eller drift af vipperne og ingen generel regel om spring fra kanten."}},
];
export const danishScopedPhysical111Reviews=rows.map(r=>({...r,checkedAt:r.reviewedAt??checkedAt,digest:hash(JSON.stringify(scopedPhysical111Tuples[r.sourceGroup])),danishScopedPhysical111ValidTo:validTo,until}));

const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
const isVisible=(q,e)=>!q(e).closest(hidden).length&&!q(e).parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test(q(n).attr("style")??""));
const photoBinding=(html,pageUrl,photo)=>{
 const q=load(html);
 if(q("base,meta[http-equiv=refresh i]").length)throw Error("Changed exact physical source document");
 const images=q("img[src]").filter((_,e)=>{
  const a=q(e),raw=photo.anchor?a.parent("a").attr("href"):a.attr("src");
  return raw&&new URL(raw,pageUrl).href===photo.url&&(!photo.alt||a.attr("alt")===photo.alt)&&isVisible(q,e);
 });
 if(images.length!==1)throw Error("Changed exact physical photo or plan binding");
};
const sectionText=(p,a,z,digest)=>{
 const i=p.text.indexOf(a),j=p.text.indexOf(z,i);
 if(i<0||j<=i||p.text.lastIndexOf(a)!==i||hash(p.text.slice(i,j+z.length))!==digest)
  throw Error("Changed precise physical or ticket scope");
 return digest;
};
const exactPage=(html,url,digest,proofs)=>{
 const p=nordicPageFingerprint(html,url);
 if(p.digest!==digest||proofs.some(t=>!p.text.includes(t)))throw Error("Changed independent completed scope");
 return digest;
};
const getPage=(url,fetchImpl)=>fetchNordicSource(url,{fetchImpl,retries:0});
async function checkedImage(photo,fetchImpl){
 const r=await fetchSourceResponse(photo.url,{headers:{accept:photo.mime},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.url!==photo.url||r.redirected||r.headers.has("refresh")||
  (r.headers.get("content-type")??"").split(";")[0].trim().toLowerCase()!==photo.mime){
  await r.body?.cancel();throw Error("Unverified exact physical image");
 }
 const b=await readSourceResponse(r,"bytes");
 if(b.length!==photo.bytes||hash(b)!==photo.digest)throw Error("Changed exact physical image");
 return photo.digest;
}
export async function readKaiPhysical111(url,fetchImpl=fetch){
 if(url!==kaiPhotos[0].url)throw Error("Wrong KAI review source");
 const owner=await getPage(kaiOwner,fetchImpl),p=nordicPageFingerprint(owner,kaiOwner),tuple=scopedPhysical111Tuples.kai;
 if(!p.text.includes("Papirøen 47")||!p.text.includes("10 bassiner"))throw Error("Changed KAI facility identity");
 const d=[
  sectionText(p,"Bassiner og faciliteter","Ovenstående mål og temperatur er vejledende.",tuple[0]),
  sectionText(p,"Svømmehalsbilletter giver adgang","Du skal være mindst 15 år for at benytte wellness",tuple[1]),
 ];
 const arch=await getPage(kaiArchitect,fetchImpl);
 d.push(exactPage(arch,kaiArchitect,tuple[2],["opened 5 December 2026","Kengo Kuma & Associates shared the plans, sections and elevations below for publication on ArchEyes."]));
 d.push(exactPage(await getPage(kaiInstaller,fetchImpl),kaiInstaller,tuple[3],["the venue features ten pools for swimming, play and wellness"]));
 for(const photo of kaiPhotos){
  photoBinding(photo.anchor?arch:owner,photo.anchor?kaiArchitect:kaiOwner,photo);
  d.push(await checkedImage(photo,fetchImpl));
 }
 return Buffer.from(JSON.stringify(d));
}
export async function readOerePhysical111(url,fetchImpl=fetch){
 if(url!==oerePhotos[0].url)throw Error("Wrong Ørestad review source");
 const tuple=scopedPhysical111Tuples.oere,p=nordicPageFingerprint(await getPage(oereOwner,fetchImpl),oereOwner);
 if(!p.text.includes("Hannemanns Allé 40")||!p.text.includes("Arena Skole"))throw Error("Changed Ørestad pool identity");
 const d=[sectionText(p,"Bassiner Bassin Mål Dybde Temp.","Find vej",tuple[0])];
 d.push(exactPage(await getPage(oereOpened,fetchImpl),oereOpened,tuple[1],["25m bassin, undervisningsbassin, soppebassin og varmtvandsbassin"]));
 const install=await getPage(oereInstaller,fetchImpl);
 d.push(exactPage(install,oereInstaller,tuple[2],["Three pools, a 25-metre swimming pool, a teaching pool and a warm-water pool"]));
 for(const photo of oerePhotos){
  photoBinding(install,oereInstaller,photo);d.push(await checkedImage(photo,fetchImpl));
 }
 return Buffer.from(JSON.stringify(d));
}
export async function readStevPhysical111(url,fetchImpl=fetch){
 if(url!==stevPhotos[0].url)throw Error("Wrong Stevnsbadet review source");
 const owner=await getPage(stevOwner,fetchImpl),p=nordicPageFingerprint(owner,stevOwner),tuple=scopedPhysical111Tuples.stev;
 const d=[sectionText(p,"Stevnsbadets 4 bassiner","Værd at vide om Stevnsbadet",tuple[0])];
 d.push(exactPage(await getPage(stevArchitect,fetchImpl),stevArchitect,tuple[1],["100 kvm varmtvandsbassin","3- og 1-meters vippe"]));
 const dmo=await getPage(stevDmo,fetchImpl),dp=nordicPageFingerprint(dmo,stevDmo);
 d.push(sectionText(dp,"Stevnsbadet i Store Heddinge er Stevns","Åbningstiderne",tuple[2]));
 for(const [i,photo] of stevPhotos.entries()){
  photoBinding(i===3?owner:dmo,i===3?stevOwner:stevDmo,photo);d.push(await checkedImage(photo,fetchImpl));
 }
 return Buffer.from(JSON.stringify(d));
}
export async function readTingPhysical111(url,fetchImpl=fetch){
 if(url!==tingPhotos[0].url)throw Error("Wrong Tingbjerg review source");
 const owner=await getPage(tingOwner,fetchImpl),p=nordicPageFingerprint(owner,tingOwner),tuple=scopedPhysical111Tuples.ting;
 if(!p.text.includes("Skolesiden 2"))throw Error("Changed Tingbjerg identity");
 const d=[sectionText(p,"Bassin Bassin Mål M² Dybde °C","Det sker",tuple[0])];
 d.push(exactPage(await getPage(tingContractor,fetchImpl),tingContractor,tuple[1],["I 2016 blev 25-meter-bassinet i Tingbjerg Svømmehal renoveret"]));
 const a=nordicPageFingerprint(await getPage(tingAudit,fetchImpl),tingAudit);
 if(!a.text.includes("Opdateret: 23-02-2022 (Version 1)"))throw Error("Changed physical audit");
 d.push(sectionText(a,"Svømmehallen benyttes til skolesvømning","Parkering og frem til indgang",tuple[2]));
 for(const photo of tingPhotos){photoBinding(owner,tingOwner,photo);d.push(await checkedImage(photo,fetchImpl));}
 return Buffer.from(JSON.stringify(d));
}
export async function readEmPhysical111(url,fetchImpl=fetch){
 if(url!==emPhotos[0].url)throw Error("Wrong Emdrup review source");
 const owner=await getPage(emOwner,fetchImpl),p=nordicPageFingerprint(owner,emOwner),tuple=scopedPhysical111Tuples.em;
 if(!p.text.includes("Bredelandsvej 20"))throw Error("Changed Emdrup identity");
 const d=[sectionText(p,"Bassiner Bassin Mål M² Dybde °C","Det sker",tuple[0])];
 const a=nordicPageFingerprint(await getPage(emAudit,fetchImpl),emAudit);
 if(!a.text.includes("Opdateret: 18-04-2023 (Version 1)"))throw Error("Changed Emdrup audit");
 d.push(sectionText(a,"Emdrup Bad er opført i et plan.","Parkering ved Emdrup Bad",tuple[1]));
 const gallery=await getPage(emGallery,fetchImpl);
 for(const [i,photo] of emPhotos.entries()){
  photoBinding(i===2?owner:gallery,i===2?emOwner:emGallery,photo);d.push(await checkedImage(photo,fetchImpl));
 }
 return Buffer.from(JSON.stringify(d));
}
export async function readFrankPhysical111(url,fetchImpl=fetch){
 if(url!==frankAudit)throw Error("Wrong Frankrigsgade review source");
 const tuple=scopedPhysical111Tuples.frank,p=nordicPageFingerprint(await getPage(frankOwner,fetchImpl),frankOwner);
 if(!p.text.includes("Frankrigsgade 35"))throw Error("Changed Frankrigsgade identity");
 const d=[sectionText(p,"Bassiner Bassin Mål M² Dybde °C","Det sker",tuple[0])];
 const a=nordicPageFingerprint(await getPage(frankAudit,fetchImpl),frankAudit);
 if(!a.text.includes("Opdateret: 14-09-2026 (Version 1)"))throw Error("Changed Frankrigsgade audit");
 d.push(sectionText(a,"Frankrigsgade Svømmehal har indrettet","Parkering",tuple[1]));
 return Buffer.from(JSON.stringify(d));
}
export const danishScopedPhysical111Readers=new Map([
 [emPhotos[0].url,readEmPhysical111],[frankAudit,readFrankPhysical111],[tingPhotos[0].url,readTingPhysical111],[kaiPhotos[0].url,readKaiPhysical111],[oerePhotos[0].url,readOerePhysical111],[stevPhotos[0].url,readStevPhysical111],
]);
export function recordDanishScopedPhysical111(section,review,source){
 const r=danishScopedPhysical111Reviews.find(x=>x.sectionId===section.id);
 if(!r||!isDeepStrictEqual(r,review)||source.url!==r.url||
  section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||
  section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||
  !(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 let changed=false;
 for(const key of r.absent){
  const current=section.amenities[key];
  // The earlier exact Tingbjerg board-only review deliberately left this
  // field unknown. The newly verified whole-hall evidence resolves that
  // particular uncertainty; all other sourced unknowns remain protected.
  const tingPrior=r.sourceGroup==="ting"&&key==="divingTower"&&isDeepStrictEqual(current,
    {available:null,source:{url:tingSite,checkedAt:"2026-12-30T04:21:33.671Z"}});
  if(!tingPrior&&(current?.source||current?.available!=null))continue;
  section.amenities[key]={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishScopedPhysical111ValidTo,guidance:r.amenityGuidance[key]};
  changed=true;
 }
 return changed;
}
