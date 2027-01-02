import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const moena="https://www.moena.dk/svommehal",akranes="https://www.akranes.is/thjonusta/fristund/sundlaugar",la="https://www.labanchina.dk/sauna",events="https://www.labanchina.dk/events-and-facilities";
const moenaPool=[["25 m bassin","lap",25]],akranesPool=[["25 m útilaug","lap",25]];
const photo=(url,sha256,scope)=>({url,sha256,scope});
export const bounded163=[
 {market:"dk",sectionId:"dk-moens-svoemmehal",website:moena,url:moena,directory:"https://svomning.dk/haller/",location:[54.9963061,12.282767],
  destination:["Møns Svømmehal","Moena Mønshallerne","390","Møns Svømmehal","Platanvej 40, 4780 Stege","indoor",false],
  checkedAt:"2027-01-02T15:07:14.820Z",digest:"51aff08bddeb9e1c954ae5254e1426a62a4f4d505e057ac5b9e7e3d7b42c73eb",validTo:"2027-05-31",
  sources:[moena],shapes:[moenaPool,[...moenaPool,["Børnebassin","leisure",null]]],other:[{url:"https://www.visitdenmark.dk/danmark/explore/moens-svoemmehal-gdk860051",checkedAt:"2027-01-02T15:08:21.742Z",digest:"a8839da591553af4951b1e38d2d9d7b7d410e1fe935033e3d61665d9d112b3c2"}],
  gallery:[
   photo("https://images.squarespace-cdn.com/content/v1/56cae0e2e707eb01debfab32/1624611204582-UW01XO097LCC71Q4N64P/Farvet+lys+sv%C3%B8mmehal4.jpg","d59f05e694cd83d4ce5ff0e7282d5108c2a01819e09a86fb7682010d4665f5d8","Whole hall from child-pool end, both long deck edges and far wall."),
   photo("https://images.squarespace-cdn.com/content/v1/56cae0e2e707eb01debfab32/1629804534279-6W9PIJ9I8CQRMG73LCYM/Wibitbanen+oppefra+i+m%C3%B8rke.jpg","3b3719dd045b7bebf381473a6a964ff1843417dd0f4026a4464b1b0b3ab7233f","Opposite end, view from above across the 25m pool."),
   photo("https://images.squarespace-cdn.com/content/v1/56cae0e2e707eb01debfab32/1464077458378-0RQ2MBRPTDNLNT3P833F/klatrevaeg1_thumb.jpg","17b33cb202c5e40f23ef762a99c0f3c3f853cc04eacb0e1acd3cd1cddbdbe756","Separate four-metre climbing wall, not a fixed platform.")],
  fields:{divingTower:{available:false,priorSource:moena,guidance:"Møns Svømmehal angiver 1- og 3-meter vipper samt en særskilt 4-meter klatrevæg. Operatørens fotos fra modsatte ender viser den afgrænsede nuværende svømmehal uden et fast hævet udspringstårn. Vipperne er ikke et udspringstårn. Gælder før den planlagte renovering fra ultimo juni 2027; spørg hallen om drift og udspringsregler."}}},
 {market:"is",sectionId:"is-jadarsbakkalaug",website:akranes,url:akranes,directory:"https://laug.is/allar",location:[64.3185562,-22.0590234],
  destination:["Jaðarsbakkalaug","","3000","Jaðarsbakkalaug","Jaðarsbökkum, 300 Akranesi","outdoor",false],
  checkedAt:"2027-01-02T15:07:15.426Z",digest:"6997f4feb84767d4418711787b4797f907b778cafe1d725e23918eb07b467bc6",validTo:"2027-06-30",
  sources:[akranes,"https://akranes.is/thjonusta/fristund/sundlaugar","https://laug.is/laug/jadarsbakkalaug"],shapes:[akranesPool],other:[
   {url:"https://www.basalt.is/projects/jadarsbakkalaug-bathing-area",checkedAt:"2027-01-02T15:07:15.531Z",digest:"020cd581bd393f491a49f36b83a4345f2b229397542327f2bbefb738c2a01d35",completed:2017},
   {url:"https://www.akranes.is/thatttaka/frettasafn/jadarsbakkalaug-lokud-thessa-vikuna",checkedAt:"2027-01-02T15:08:21.687Z",digest:"d4faf4a98c8a37344e592574ebd074a1a350f55545aead539768113159a865b7",published:"2026-08"}],
  gallery:[
   photo("https://www.akranes.is/static/files/_blob/cftjv0blxjrwp21q131xw8.jpg","c901a55ecce2f3f5fe79aa58c4edff9694146856a50dd73bf09243943603a3a3","Municipal elevated whole visible bathing footprint and opposing main basin ends."),
   photo("https://framerusercontent.com/images/sJo01KLvmQ3ak046bikDrj3UZE.jpg","9c0cff3b11c9ce4dade4f67b0616bbf10f7c49ed5f3a14e6a56ff69468ca6801","Architect overhead view of completed 2017 bathing area; low decks and poolside reclining loungers."),
   photo("https://framerusercontent.com/images/FjeHk6hn2BYLlmR8jICFvWkE.jpg","187d637f1d6f681595a1fb1f3f6c4dea479cea62e084167eba28f760c88aa65b","Architect close view across pool to reclining dry-deck loungers.")],
  fields:{divingTower:{available:false,guidance:"Loftmynd Akraneskaupstaðar og myndir arkitektsins af fullgerðri baðaðstöðu frá 2017 sýna alla laugarbakka 25 m útilaugarinnar, heitu pottana, vaðlaug og rennibraut án fasts upphækkaðs stökkpalls. Viðhaldslýsing sveitarfélags 2026 fjallar um klefa og hreinsun útisvæðis. Þetta er ekki staðfesting á leyfi til stökkva eða köfunar."},relaxArea:{available:true,guidance:"Akraneskaupstaður lýsir Jaðarsbakkalaug sem sundlaug til sólbaðs. Myndir arkitektsins af fullgerðri baðaðstöðu sýna sólbekki á sundlaugarbakkanum. Þetta er útiaðstaða til hvíldar, ekki innanhúss hvíldarherbergi; framboð bekkja og notkun fer eftir árstíð og veðri."}}},
 {market:"dk",sectionId:"dk-la-banchina",website:la,url:events,directory:la,location:[55.689272,12.610966],
  destination:["La Banchina Sauna","La Banchina","101","La Banchina Sauna","Refshalevej 141, 1432 København K","mixed",false],
  checkedAt:"2027-01-02T15:07:15.238Z",digest:"8f49a6278b874abab3d77bca648492debe5b29f54251697672798e796559d9d5",validTo:"2027-06-30",sources:[la],shapes:[[]],other:[
   {url:la,checkedAt:"2027-01-02T15:07:15.086Z",digest:"a1754c9946bf95b363f1daea75df0355c04c833b9d39fddf06b09a3466c19442"},
   {url:"https://www.labanchina.dk/summerandwinter",checkedAt:"2027-01-02T15:08:21.727Z",digest:"139b4444c6797d7956de97e010062d92c40169a8b6be6e26c6a31298d462875f"},
   {url:"https://www.kk.dk/sites/default/files/2026-06/Badevandsprofil%20for%20La%20Banchina%20Badezone%202026%20_0.pdf",checkedAt:"2027-01-02T15:08:21.618Z",digest:"6f1d69788c67928c6511595ad0872838719f80edf33a147529470692938428b4",bytes:230606}],
  gallery:[
   photo("https://images.squarespace-cdn.com/content/v1/68065b7c37d2232655404b73/e63799fa-b825-47d9-94bb-45b23a6b5674/DSC08201-2.jpg","efb8e951841d58aa94761b03eafc2a9f37d71423957866d93593eb3b200fe369","Small fixed sauna cabin with benches and stove."),
   photo("https://images.squarespace-cdn.com/content/v1/68065b7c37d2232655404b73/e767395d-cb19-49d2-b447-3612a2887142/DSC09366.jpg","9f19d7583e429346e18bfb871c77f5128a19ee3d1c46208569bdfb55385f910a","Bathing guests seated directly on broad wooden steps bordering the water."),
   photo("https://images.squarespace-cdn.com/content/v1/68065b7c37d2232655404b73/b59242e6-7191-4618-8454-d990e8ca1c8f/DSC09874.jpg","14b8c96abc941e7dc00b52bfb9d7669f5bba3533cce2f4ac72ed94438f11274d","Separate waterfront dock with multiple visitors reclining away from café tables.")],
  fields:{gym:{available:false,guidance:"Operatørens afgrænsede faciliteter er den lille tørsauna til højst otte personer, den offentlige havnebadezone og kajakker. Saunaen har egen bænkplads og et lille forrum til omklædning, ikke et udstyret motionscenter. Dette gælder La Banchina, ikke andre faciliteter på Refshaleøen."},relaxArea:{available:true,guidance:"La Banchinas egne billeder og sæsonbeskrivelse dokumenterer træbrygger med sidde- og opholdstrin ved den offentlige badezone. Det er et udendørs opholdsområde ved vandet, ikke en indendørs relaxafdeling. Adgang og ophold afhænger af sæson, vejr og lokale baderegler."}}}
].map(r=>({...r,verifiedAt:"2027-01-02T15:10:00Z"}));
const shape=s=>s.pools?.map(p=>[p.name,p.kind??null,p.length??null]);
function pin(s,r){return same(s.location,r.location)&&s.poolCount===undefined&&r.sources.includes(s.sources?.facts?.url)&&r.shapes.some(x=>same(shape(s),x));}
function unknown(a,p){return a===undefined||same(a,{available:null})||Boolean(p&&a?.available===null&&a.source?.url===p&&Object.keys(a).every(k=>["available","source"].includes(k)));}
export function applyBounded163(market,f,s,entry,time){
 const r=bounded163.find(x=>x.sectionId===s.id&&x.market===market),at=Date.parse(time);
 if(!r||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse(r.validTo+"T22:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s,r)||!pin(entry.section,r))return false;
 let changed=false;
 for(const [field,rule] of Object.entries(r.fields))if(unknown(s.amenities[field],rule.priorSource)&&unknown(entry.section.amenities[field],rule.priorSource)){s.amenities[field]={available:rule.available,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:rule.guidance};changed=true;}
 return changed;
}
