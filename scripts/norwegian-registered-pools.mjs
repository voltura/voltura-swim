import {isDeepStrictEqual} from "node:util";
import {createHash} from "node:crypto";

// Public government registry UI. Its exported integer widths, small-pool
// lengths and some roof heights are coarse. Legacy rows use only the verified
// 25 m training lengths. The two exact additional Ullensvang teaching rows
// retain explicitly labelled registered whole-metre dimensions, never depth
// from roof height or any lane, temperature or public access inference.
export const norwegianRegistryUrl="https://backoffice.anleggsregisteret.no/map-search";
export const norwegianRegistryPins=[
  ["29681","Kragerø svømmehall","Kragerø","KRAGERØ KOMMUNE","58.867768, 9.408428"],
  ["2082","Stryn symjehall, treningsbasseng","Stryn","STRYN KOMMUNE","61.904785, 6.718404"],
  ["44581","Undarheim skule, Husnes symjebasseng","Kvinnherad","KVINNHERAD KOMMUNE","59.85247, 5.744896"],
  ["51814","Sørlandsbadet 25m basseng","Lyngdal","SØRLANDSBADET IKS","58.122416, 7.05287","SØRLANDSBADET AS"],
  ["14374","Odda folkebad 25m basseng","Ullensvang","ULLENSVANG KOMMUNE","60.065729, 6.546111"],
  ["7584","Jondal skule symjebasseng","Ullensvang","ULLENSVANG KOMMUNE","60.278669, 6.253522",undefined,{type:"Opplæringsbasseng (inne)",length:17,width:10,built:"1983",rebuilt:"2023"}],
  ["7530","Kinsarvik skule symjebasseng","Ullensvang","ULLENSVANG KOMMUNE","60.373648, 6.718777",undefined,{type:"Opplæringsbasseng (inne)",length:12,width:8,built:"1971",rebuilt:"2011"}],
];
export function registeredPoolProjection(pin, name, text){
  const [id,expectedName,municipality,owner,coordinates,drifter=owner,nominal]=pin;
  if(name!==expectedName||typeof text!=="string"||text.length>5000)throw Error("Changed registered swimming venue identity");
  const lines=text.split("\n").map(x=>x.trim()).filter(Boolean);
  for(const [key,value] of [["Anleggsnummer",id],["Kommune",municipality],["Anleggskategori","Svømme- og stupeanlegg"],["Anleggstype",nominal?.type??"Trenings-/konkurransebasseng (inne)"],["Eier",owner],["Drifter",drifter],["Kartkoordinater",coordinates],["Status","Eksisterende"]]){
    if(lines.filter(x=>x===key).length!==1||lines[lines.indexOf(key)+1]!==value)throw Error("Changed registered swimming venue: "+key);
  }
  const i=lines.indexOf("Mål"),end=lines.indexOf("Tilskudd",i+1);
  if(nominal){
    const values=lines.slice(i+1,end);
    if(i<0||end<=i||values.filter(x=>x.startsWith("Lengde:")).length!==1||values.filter(x=>x.startsWith("Bredde:")).length!==1||
      !values.includes("Lengde: "+nominal.length+" m")||!values.includes("Bredde: "+nominal.width+" m"))throw Error("Changed registered nominal pool dimensions");
    for(const [key,value] of [["Byggeår",nominal.built],["Siste ombygging",nominal.rebuilt]]){
      if(lines.filter(x=>x===key).length!==1||lines[lines.indexOf(key)+1]!==value)throw Error("Changed registered pool construction: "+key);
    }
    return {id,name,municipality,owner,coordinates,type:nominal.type,status:"Eksisterende",length:nominal.length,width:nominal.width,built:nominal.built,rebuilt:nominal.rebuilt};
  }
  if(i<0||end<=i||lines.slice(i+1,end).filter(x=>x.startsWith("Lengde:")).length!==1||!lines.slice(i+1,end).includes("Lengde: 25 m"))throw Error("Changed registered swimming pool length");
  return {id,name,municipality,owner,coordinates,...(drifter!==owner?{drifter}:{}),type:"Trenings-/konkurransebasseng (inne)",status:"Eksisterende",length:25};
}
export function registeredPoolDigest(bytes,id){
  const rows=JSON.parse(new TextDecoder().decode(bytes));
  if(!Array.isArray(rows)||rows.length>norwegianRegistryPins.length)throw Error("Invalid registry projection");
  const matching=rows.filter(r=>r.id===id);
  if(matching.length!==1)throw Error("Missing registered pool row");
  return createHash("sha256").update(JSON.stringify(matching[0])).digest("hex");
}
async function readRegisteredPool(browser,pin){
  const [id,name]=pin,p=await browser.newPage({locale:"nb-NO",timezoneId:"Europe/Oslo",serviceWorkers:"block"});
  try{
    // Permit only the public registry application and its same-origin UI
    // calls. Maps/images are unnecessary; no external trackers or credentials.
    await p.route("**/*",route=>{
      const req=route.request(),u=new URL(req.url());
      const allowed=u.origin===new URL(norwegianRegistryUrl).origin&&["document","script","stylesheet","xhr","fetch"].includes(req.resourceType());
      return allowed&&["GET","POST"].includes(req.method())?route.continue():route.abort();
    });
    const response=await p.goto(norwegianRegistryUrl,{waitUntil:"domcontentloaded",timeout:15000});
    if(response?.status()!==200||response.url()!==norwegianRegistryUrl||response.request().redirectedFrom()||p.url()!==norwegianRegistryUrl)throw Error("Registry public page unavailable");
    const search=p.locator("vaadin-text-field").filter({hasText:"Anleggsnavn eller nummer"}).locator("input");
    await search.fill(id,{timeout:10000});
    await p.getByRole("button",{name:"Søk",exact:true}).click();
    await p.getByText("Liste",{exact:true}).click();
    const result=p.getByText(name,{exact:true});
    await result.waitFor({timeout:10000});
    if(await result.count()!==1)throw Error("Ambiguous registry result");
    await result.click();
    const key=p.getByText("Anleggsnummer",{exact:true});
    await key.waitFor({timeout:10000});
    if(await key.count()!==1)throw Error("Ambiguous registry detail");
    const text=await key.evaluate(node=>node.parentElement.parentElement.innerText);
    if(p.url()!==norwegianRegistryUrl)throw Error("Unexpected registry navigation");
    return registeredPoolProjection(pin,name,text);
  }finally{await p.close();}
}
export async function readNorwegianRegistry(url, _fetch, launch){
  if(url!==norwegianRegistryUrl)throw Error("Unknown registry source");
  if(_fetch&&_fetch!==globalThis.fetch&&!launch)throw Error("Registry live browser proof unavailable");
  const start=launch??(async options=>(await import("playwright")).chromium.launch(options));
  const browser=await start({headless:true,timeout:15000});
  try{
    // One browser and one shared source download per weekly slot. A changed
    // named row is omitted; its digest fails independently of other rows.
    const rows=await Promise.allSettled(norwegianRegistryPins.map(pin=>readRegisteredPool(browser,pin)));
    return new TextEncoder().encode(JSON.stringify(rows.filter(r=>r.status==="fulfilled").map(r=>r.value)));
  }finally{await browser.close();}
}

// National registry observations via the ordinary public search UI, which
// is directly linked from the Government's NLOD2.0 data catalogue.
// Jondal completed school/pool refurbishment corroborated by H2 and
// Røynstrand's own named project pages:
// https://h2hardanger.no/jondal-skule-byggetrinn-4-2/ native
// 2027-01-02T00:08:52.991Z 03b2b06907419ff71df53fea253d9294bb29b3d2c4f736d0ac6ffdb7892023a2
// https://roynstrand.no/prosjekter/jondal-kommune native00:08:51.865Z
// 8cc904c923b3736a1fda62f90a681157d1564bd1dd9cf4a411322f2fdb0eefc5.
// Kinsarvik school's current owner confirms its teaching pool (same school):
// https://ullensvang.kommune.no/tenester/oppvekst-og-utdanning/skule/vare-skular/kinsarvik-skule/om-kinsarvik-skule/
// native00:08:52.057Z 9e617d7e0a72389508a4d078f8e5f987ef0443a8d6a267eb98bfab5198a493e3.
// Whole-metre registered dimensions are labelled as such, not presented
// as independent or contemporary measurements; no roof-height inference.
const ullensvang="https://ullensvang.kommune.no/tenester/kultur-idrett-og-fritid/folkebading/";
const nominalRows=[
  {id:"no-jondal-symjehall",name:"Jondal symjehall",address:"Vik 7, 5627 Jondal",pin:"7584",length:17,width:10,checkedAt:"2027-01-02T00:09:38.803Z",digest:"3c1c8cc345452ca83e342ef30bd72eb8331b8858cd96a5df58e723a66635a6d1"},
  {id:"no-kinsarvik-folkebading",name:"Kinsarvik folkebading",address:"Sandvikevegen 16, 5780 Kinsarvik",pin:"7530",length:12,width:8,checkedAt:"2027-01-02T00:09:38.777Z",digest:"2123c806b1f2896ae0d5a87fdf5d54e26e4c6a9f4b23c3c8563d16b43a6787e7"}
];
export const norwegianRegisteredNominal129=nominalRows.map(r=>({
  sectionId:r.id,website:ullensvang,url:norwegianRegistryUrl,registryId:r.pin,checkedAt:r.checkedAt,digest:r.digest,
  destination:[r.name,"Ullensvang kommune","4618",r.name,r.address,"indoor",false],registryNominal129:true,inventory:[],
  pools:[{name:"Opplæringsbasseng",kind:"teaching",add:true,measuredLength:r.length,width:r.width,proof:"Anleggsregisteret – anleggsnr. "+r.pin+"; Lengde: "+r.length+" m; Bredde: "+r.width+" m"}],
  visitLinkTitle:"Anleggsregisteret – søk på anleggsnr. "+r.pin,
  visitProof:"Offentleg register, anleggsnr. "+r.pin,
  nominalNote:"Anleggsregisteret oppgir registrerte mål på "+r.length+" × "+r.width+" m for skulen sitt opplæringsbasseng (anleggsnr. "+r.pin+"). Måla er registrerte i heile meter, ikkje ein ny kontrollmåling. Djupn, banetal og vasstemperatur er ikkje oppgitt i registeret."
}));
export function recordRegisteredNominal129(section,review,source,rechecked){
  const r=norwegianRegisteredNominal129.find(r=>r.sectionId===section.id);
  if(!r||!isDeepStrictEqual(r,review)||section.website!==r.website||section.name!==r.destination[3]||
    section.address!==r.destination[4]||section.environment!=="indoor"||section.reservationOnly||section.poolCount!==undefined||
    source.url!==r.url||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt)))return false;
  const pool={name:r.pools[0].name,kind:"teaching",length:r.pools[0].measuredLength,width:r.pools[0].width};
  const prior=section.sources?.poolMeasurements;
  if(!Array.isArray(section.pools)||!(section.pools.length===0&&!prior||rechecked&&isDeepStrictEqual(section.pools,[pool])&&
    prior?.url===source.url&&Date.parse(prior.checkedAt)>=Date.parse(r.checkedAt)&&Date.parse(prior.checkedAt)<=Date.parse(source.checkedAt)))return false;
  section.pools=[pool];section.sources.poolMeasurements={...source};
  section.visit??={notes:[],links:[]};
  if(!section.visit.notes.includes(r.nominalNote))section.visit.notes.push(r.nominalNote);
  if(!section.visit.links.some(l=>l.url===r.url))section.visit.links.push({title:r.visitLinkTitle,url:r.url});
  return true;
}
