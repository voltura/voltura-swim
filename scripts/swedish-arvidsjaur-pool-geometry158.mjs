import {load} from "cheerio";
import {createHash} from "node:crypto";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
// Archived municipal tourism brochure 'Sommar i Arvidsjaur 2015',
// attribution printed "Produktion Arvidsjaurs Turistbyrå 2013", local
// summer 2015 edition. Reviewed complete reproduction via hosted web reader
// 2027-01-02; native mirror returns HTTP403. The two named entries explicitly
// state 16 m bassäng. Do not copy seasonal opening, pricing, or infer width.
// Regional DMO current photo links and association-operated Glommersträsk
// current pool page were checked directly. The two nominal 16m pool lengths
// are consistent with mapped rectangular perimeters and currently published
// photographs. OSM is corroboration, NOT source of the nominal length.
// No raw historical or current source, or image bytes, are checked in.
const archive="https://abcdocz.com/doc/4298741/sommar-i-arvidsjaur-2015";
const dmo="https://www.visitarvidsjaur.se/se-g%C3%B6ra",operator="https://glommersbygden.se/glif/";
const currentDigest="ac149ebafd16722cf636de3be524c5146e82218e479f0b1d570aab2f766f89e0";
const checkedAt="2027-01-02T13:13:09.000Z",validTo="2027-12-31";
const cfg={
 "abborrtrask-utebad":{
 name:"Abborrträsk utebad",operator:"Bygdeföreningen Abborrträsk",website:dmo,address:"Pitevägen, mitt emot Affär’n",
 location:[65.449093,19.38472],child:"Lilla utomhusbassängen",proof:"Två pooler, studsmatta, minigolf och andra leksaker.",
 photo:"https://static.wixstatic.com/media/decb35_769f222859564a8eb6c559795e622c4e~mv2.jpg",photoBytes:190393,photoDigest:"2d56ede10f6cff7dc106551a50ed889c9640326a645188e8584e28f87231a4a7",
 ways:[[224236068,"9f96c49d5a03ef78347c9869f1098d4ac59e57de2d5fa20b5f125e48aa61ba91"],[224236069,"29c4cb5fa2f0f7dea17e21f0a2a4050f1f0e744a51622f862ec26b1b37c7ba26"]],
 },
 "glommerstrask-utebad":{
 name:"Glommersträsk utebad",operator:"Glommersträsk-Lappträsk IF",website:operator,address:"Storgatan",
 location:[65.261764,19.640736],child:"Barnbassängen",proof:"I Glommersträsk finns två pooler - en för både stora och små.",
 photo:"https://glommersbygden.se/wp-content/uploads/2023/08/179910_278780902217491_2110502963_n.jpeg",photoBytes:112011,photoDigest:"26f45dd08cad295657e3859acc9723ed363c1b17bee30025f0cca46ea2d71655",
 ways:[[554723762,"7309ad901840ba5baa64eb1a03583d9db3383c52de4b903606691846b2d4dcc5"],[554723763,"3ccaba202c92c8782a4088bbf4641cac14ebf7229dd4ef90ae36361aa1bdafc4"]],
 }
};
const note="Stora bassängen anges som 16 meter i Arvidsjaurs turistbyrås sommarbroschyr (2015 års utgåva). Nu publicerade badbilder och kartlagd bassängform är förenliga med måttet; ingen aktuell kontrollmätning har publicerats.";
const archiveLink={title:"Turistbyråns badbeskrivning, sommarbroschyr 2015 (arkivkopia)",url:archive};
const norm=x=>String(x??"").normalize("NFC").replace(/\s+/gu," ").trim();
const hidden='[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike,[style*="display:none" i],[style*="display: none" i]';
// Wix marks off-screen gallery cards aria-hidden until scrolled; accept only
// the exact rendered gallery card with visible class and display:block.
const renderedWixCard=($,n,c)=>{
 const panel=n.closest('[role="tabpanel"]'),control=$('#tab-comp-ltip1jky[role="tab"]'),target=$('#comp-ltip1jky');
 if(panel.length!==1||control.length!==1||target.length!==1||norm(control.text())!=="Bad"||control.attr("aria-controls")!=="comp-ltip1jky"||control.closest(hidden).length||
    panel.attr("aria-labelledby")!=="tab-comp-ltip1jky"||target.closest('[role="tabpanel"]')[0]!==panel[0]||n.closest("#comp-ltip1jky").length!==1)return false;
 return n.add(n.parents()).toArray().every(e=>{
  const x=$(e);if(!x.is(hidden))return true;
  if(x.is("[hidden],[inert],[disabled],template,s,del,strike,[style*=\"display:none\" i],[style*=\"display: none\" i]")||x.attr("aria-hidden")!=="true")return false;
  return e===panel[0]&&control.attr("aria-selected")==="false"&&x.hasClass("Tabscomponent1176390459__tabPanelWrapper")||
    e===c[0]&&x.hasClass("visible")&&x.hasClass("gallery-item-container")&&/display\s*:\s*block/iu.test(x.attr("style")??"");
 });
};

const same=(a,b)=>a?.title===b.title&&a?.url===b.url;
const mapUrl=c=>"https://api.openstreetmap.org/api/0.6/map?bbox="+[c.location[1]-.001,c.location[0]-.0005,c.location[1]+.001,c.location[0]+.0005].join(",");
const mapLink=id=>({title:"Bassängens kartlagda form (OpenStreetMap, som stöd för historiskt mått)",url:"https://www.openstreetmap.org/way/"+id});
const currentLink={title:"Visit Arvidsjaurs nuvarande badbeskrivningar",url:dmo};
export function verifyArvidsjaurGeometryCurrent158(id,dmoHtml,operatorHtml){
 const c=Object.hasOwn(cfg,id)?cfg[id]:undefined;if(!c)throw Error("Unknown Arvidsjaur pool");
 const a=nordicPageFingerprint(dmoHtml,dmo),$=load(dmoHtml);
 const title=$(".info-element-title").filter((_,e)=>norm($(e).text())===c.name);
 const card=title.closest(".gallery-item-container"),p=card.find(".info-element-text");
 if(a.title!=="Se & Göra | Visit Arvidsjaur"||a.canonical?.toLowerCase()!==dmo.toLowerCase()||title.length!==1||card.length!==1||p.length!==1||
    !norm(p.text()).includes(c.proof)||!renderedWixCard($,title,card)||!card.hasClass("visible"))throw Error("Changed exact current Arvidsjaur pool card");
 if(id==="abborrtrask-utebad"){
  const img=card.find("img");if(img.length!==1||!img.attr("src")?.startsWith(c.photo+"/")||!renderedWixCard($,img,card))throw Error("Changed exact Abborrträsk pool photo");
 }else{
  const b=nordicPageFingerprint(operatorHtml,operator),o=load(operatorHtml),img=o("img").filter((_,e)=>o(e).attr("src")===c.photo);
  if(b.title!=="GLIF - Glommersträsk | Glommersbygden"||b.canonical!==operator||img.length!==1||img.closest(hidden).length||
     !b.text.includes("Glommersträsk utebad är ett obemannat bad där badande barn är förälders ansvar.")||!b.text.includes("GLIF tar inte någon avgift för badningen"))throw Error("Changed exact Glommersträsk association pool");
 }
 // Current normalized DMO digest recorded at review; its unrelated cards may change.
 return true;
}
export function verifyArvidsjaurOsm158(id,index,xml){
 const c=Object.hasOwn(cfg,id)?cfg[id]:undefined,expected=c?.ways?.[index];if(!expected||typeof xml!=="string"||xml.length>2_000_000)throw Error("Unknown pool footprint");
 const [number,digest]=expected,$=load(xml,{xml:true}),way=$('osm > way[id="'+number+'"]');
 const tag=way.children('tag[k="leisure"]');
 if($("osm").length!==1||way.length!==1||tag.length!==1||tag.attr("v")!=="swimming_pool")throw Error("Changed pool map object");
 const refs=way.children("nd[ref]").toArray().map(e=>$(e).attr("ref"));
 if(refs.length!==5||new Set(refs).size!==4||refs[0]!==refs[4]||refs.some(x=>!/^\d+$/.test(x)))throw Error("Changed pool shape identity");
 const points=refs.map(ref=>{const n=$('osm > node[id="'+ref+'"]');if(n.length!==1)return undefined;return [Number(n.attr("lat")),Number(n.attr("lon"))];});
 if(points.some(p=>!p||!p.every(Number.isFinite)||Math.abs(p[0]-c.location[0])>.001||Math.abs(p[1]-c.location[1])>.001)||
    createHash("sha256").update(JSON.stringify({id:number,points})).digest("hex")!==digest)throw Error("Changed exact corroborating pool perimeter");
 return true;
}
export function verifyArvidsjaurPhoto158(id,b){
 const c=Object.hasOwn(cfg,id)?cfg[id]:undefined;
 if(!c||!(b instanceof Uint8Array)||b.length!==c.photoBytes||b[0]!==255||b[1]!==216||
    createHash("sha256").update(b).digest("hex")!==c.photoDigest)throw Error("Changed current published pool photograph");
 return true;
}
const matches=(f,s,c)=>f?.id===s?.id&&f.name===c.name&&f.operator===c.operator&&f.municipalityCode==="2505"&&f.sections?.length===1&&s.name===c.name&&s.address===c.address&&s.website===c.website&&s.environment==="outdoor"&&JSON.stringify(s.location)===JSON.stringify(c.location)&&
 s.pools?.length===2&&s.pools[0].name==="Stora utomhusbassängen"&&s.pools[1].name===c.child&&s.pools.every(p=>p.kind==="leisure"&&(p.quantity??1)===1);
const own=s=>s?.sources?.poolMeasurements?.url===archive&&Number.isFinite(Date.parse(s.sources.poolMeasurements.checkedAt))&&Date.parse(s.sources.poolMeasurements.checkedAt)>=Date.parse(checkedAt)&&s.pools?.[0]?.length===16&&s.pools[0].swimLength===undefined&&s.pools[0].width===undefined&&s.pools[0].depth===undefined;
const measured=s=>s&&(!own(s)&&(s.sources?.poolMeasurements||s.pools?.some(p=>["length","swimLength","width","depth"].some(k=>p[k]!==undefined))));
export function arvidsjaurGeometryRoute158(f,s,today){const c=Object.hasOwn(cfg,f?.id)?cfg[f.id]:undefined;return c&&matches(f,s,c)&&today<=validTo?archive:undefined;}
export async function refreshArvidsjaurGeometry158(facilities,previous,fetchOfficial,trySource,stamp,today){
 const now=Date.parse(stamp);if(!Number.isFinite(now)||now<Date.parse(checkedAt))return false;
 let changed=false;
 for(const [id,c]of Object.entries(cfg)){
  const f=facilities.find(f=>f.id===id),s=f?.sections?.[0];if(!s?.sources||!matches(f,s,c))continue;
  const candidate=previous?.get(id),old=matches(f,candidate,c)?candidate:undefined;
  const links=[archiveLink,currentLink,mapLink(c.ways[0][0])];
  const remove=()=>{if(!own(s))return;delete s.pools[0].length;delete s.sources.poolMeasurements;if(s.visit){s.visit.notes=s.visit.notes.filter(n=>n!==note);s.visit.links=s.visit.links.filter(l=>!links.some(k=>same(l,k)));}changed=true;};
  if(today>validTo){remove();continue;}
  if(measured(s)||measured(old)||[s,old].filter(own).some(x=>Date.parse(x.sources.poolMeasurements.checkedAt)>now))continue;
  const at=[s,old].filter(own).map(x=>x.sources.poolMeasurements.checkedAt).sort().at(-1);
  let verified=at;
  if(!at||now-Date.parse(at)>=7*86400000){
   let mismatch=false;
   const result=await trySource(dmo,async()=>{
    const [page,op,photo,map]=await Promise.all([fetchOfficial(dmo),id==="glommerstrask-utebad"?fetchOfficial(operator):Promise.resolve(""),fetchOfficial(c.photo,"bytes"),fetchOfficial(mapUrl(c))]);
    try{
     verifyArvidsjaurGeometryCurrent158(id,page,op);verifyArvidsjaurPhoto158(id,photo);
     c.ways.forEach((_,i)=>verifyArvidsjaurOsm158(id,i,map));
     return true;
    }catch{mismatch=true;throw Error("Changed exact current corroborating pool footprint");}
   });
   if(mismatch){remove();continue;}
   if(result===true)verified=stamp;
   else if(!at||now-Date.parse(at)>30*86400000){remove();continue;}
  }
  s.pools[0].length=16;s.sources.poolMeasurements={url:archive,checkedAt:verified};
  const v=s.visit??={notes:[],links:[]};if(!v.notes.includes(note))v.notes.push(note);
  for(const l of links)if(!v.links.some(x=>x.url===l.url))v.links.push({...l});
  changed=true;
 }
 return changed;
}
// Normalized DMO review hash is kept as a small audit receipt; no parser
// dependency on unrelated cards.
export const arvidsjaurGeometryReceipt158={archive,currentDigest,checkedAt,validTo};
