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
  ["38036","Øyatun skule, symjehall","Kvinnherad","KVINNHERAD KOMMUNE","59.793305, 5.704491",undefined,{type:"Opplæringsbasseng (inne)",length:17,width:10,built:"1990",rebuilt:"1990"}],
  ["36290","Tingvoll barne-og ungdomsskole - svømmebasseng","Tingvoll","TINGVOLL KOMMUNE","62.914643, 8.197605",undefined,{type:"Opplæringsbasseng (inne)",length:17,width:8,built:"1971",rebuilt:"2000"}],
  ["8865","Eide ungdomsskole - opplæringsbasseng","Hustadvika","HUSTADVIKA KOMMUNE","62.919022, 7.44772",undefined,{type:"Opplæringsbasseng (inne)",length:12,width:10,built:"1970",rebuilt:"2001"}],
  ["7751","Kirkelund skole - svømmebasseng","Skiptvet","SKIPTVET KOMMUNE","59.47063, 11.171058",undefined,{type:"Opplæringsbasseng (inne)",length:12,width:10,built:"1975",rebuilt:"2002"}],
  ["38506","Lenangen svømmehall","Lyngen","LYNGEN KOMMUNE IVGU SUOHKAN YYKEÄN KUNTA","69.81253, 20.024025",undefined,{type:"Opplæringsbasseng (inne)",length:12,width:8,built:"1977",rebuilt:null,end:"Kartkoordinater"}],
  ["15131","Oltedal skole - svømmebassemg","Gjesdal","GJESDAL KOMMUNE","58.826295, 6.034908",undefined,{type:"Opplæringsbasseng (inne)",length:12,width:10,built:"1981",rebuilt:"2012"}],
  ["35483","Stordal skule, opplæringsbasseng","Fjord","FJORD KOMMUNE","62.38220016507614, 7.008174595629382",undefined,{type:"Opplæringsbasseng (inne)",length:12,width:8,built:"1970",rebuilt:"2024"}],
  ["31689","Velledalen symjehall opplæringsbasseng","Sykkylven","SYKKYLVEN KOMMUNE","62.291429, 6.646298",undefined,{type:"Opplæringsbasseng (inne)",length:12,width:8,built:"1980",rebuilt:null}],
  ["24797","Elvetun svømmebasseng","Dyrøy","DYRØY KOMMUNE","69.088095, 17.698103",undefined,{type:"Opplæringsbasseng (inne)",length:12,width:8,built:"1969"}],
];
export function registeredPoolProjection(pin, name, text){
  const [id,expectedName,municipality,owner,coordinates,drifter=owner,nominal]=pin;
  if(name!==expectedName||typeof text!=="string"||text.length>5000)throw Error("Changed registered swimming venue identity");
  const lines=text.split("\n").map(x=>x.trim()).filter(Boolean);
  for(const [key,value] of [["Anleggsnummer",id],["Kommune",municipality],["Anleggskategori","Svømme- og stupeanlegg"],["Anleggstype",nominal?.type??"Trenings-/konkurransebasseng (inne)"],["Eier",owner],["Drifter",drifter],["Kartkoordinater",coordinates],["Status","Eksisterende"]]){
    if(lines.filter(x=>x===key).length!==1||lines[lines.indexOf(key)+1]!==value)throw Error("Changed registered swimming venue: "+key);
  }
  const i=lines.indexOf("Mål"),end=lines.indexOf(nominal?.end??"Tilskudd",i+1);
  if(nominal){
    const values=lines.slice(i+1,end);
    if(i<0||end<=i||values.filter(x=>x.startsWith("Lengde:")).length!==1||values.filter(x=>x.startsWith("Bredde:")).length!==1||
      !values.includes("Lengde: "+nominal.length+" m")||!values.includes("Bredde: "+nominal.width+" m"))throw Error("Changed registered nominal pool dimensions");
    for(const [key,value] of [["Byggeår",nominal.built],["Siste ombygging",nominal.rebuilt]]){
      if(value===undefined&&id==="24797"){if(lines.includes(key))throw Error("Changed registered pool construction: "+key);continue;}
      if(value===null?lines.includes(key):lines.filter(x=>x===key).length!==1||lines[lines.indexOf(key)+1]!==value)throw Error("Changed registered pool construction: "+key);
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
// Exact Elvetun school and December 2026 municipal exercise announcement
// identify the same sole school teaching pool; registered whole-metre
// values are not new physical measurements, and no depth is inferred from
// the register's roof-height field. Native registry row observed Jan2 00:42.
export const elvetunRegisteredNominal130={
  sectionId:"no-elvetun-svommebasseng",
  website:"https://www.dyroy.kommune.no/nyhetsarkiv/nyheter-forsiden/2026-11-30-bassengtrening",
  url:norwegianRegistryUrl,registryId:"24797",checkedAt:"2027-01-02T00:42:00Z",
  digest:"f6ff8d1e7c7af67d469bb35c951cae113b493edb6f3b35d6ed97f5de3af75ca2",
  destination:["Elvetun svømmebasseng","Dyrøy kommune","5528","Elvetun svømmebasseng","Fossmoveien 1, 9311 Brøstadbotn","indoor",false],
  registryNominal129:true,inventory:["Basseng"],unmeasuredPrior:[{name:"Basseng",kind:"leisure"}],
  pools:[{name:"Opplæringsbasseng",kind:"teaching",add:true,measuredLength:12,width:8,proof:"Anleggsregisteret – anleggsnr. 24797; Lengde: 12 m; Bredde: 8 m"}],
  visitLinkTitle:"Anleggsregisteret – søk på anleggsnr. 24797",
  visitProof:"Offentlig eiers register, anleggsnr. 24797",
  nominalNote:"Anleggsregisteret oppgir registrerte mål på 12 × 8 m for Elvetun skoles opplæringsbasseng (anleggsnr. 24797). Målene er registrert i hele meter, ikke en ny kontrollmåling. Dybde, banetall og vanntemperatur er ikke oppgitt."
};
export function recordRegisteredNominal129(section,review,source,rechecked){
  const r=[...norwegianRegisteredNominal129,elvetunRegisteredNominal130].find(r=>r.sectionId===section.id);
  if(!r||!isDeepStrictEqual(r,review)||section.website!==r.website||section.name!==r.destination[3]||
    section.address!==r.destination[4]||section.environment!=="indoor"||section.reservationOnly||section.poolCount!==undefined||
    source.url!==r.url||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt)))return false;
  const pool={name:r.pools[0].name,kind:"teaching",length:r.pools[0].measuredLength,width:r.pools[0].width};
  const prior=section.sources?.poolMeasurements;
  if(!Array.isArray(section.pools)||!(isDeepStrictEqual(section.pools,r.unmeasuredPrior??[])&&!prior||rechecked&&isDeepStrictEqual(section.pools,[pool])&&
    prior?.url===source.url&&Date.parse(prior.checkedAt)>=Date.parse(r.checkedAt)&&Date.parse(prior.checkedAt)<=Date.parse(source.checkedAt)))return false;
  section.pools=[pool];section.sources.poolMeasurements={...source};
  section.visit??={notes:[],links:[]};
  if(!section.visit.notes.includes(r.nominalNote))section.visit.notes.push(r.nominalNote);
  if(!section.visit.links.some(l=>l.url===r.url))section.visit.links.push({title:r.visitLinkTitle,url:r.url});
  return true;
}

// Two distinct current ordinary municipal teaching pools. The source is
// the same official registry's visible active rows. Øyatun's current
// school identity and exact school address (native 00:39:15.079Z,
// ebe01e17011b86d9916c41569e555d187627bddfabd2464860f56304be4d83e4)
// and current municipal bath season (00:38:49.501Z,
// 5e5855ddf13fa15dde5889a51b80e113a25f852c4011920d5d2b0a8dde51c212)
// corroborate the exact registry row on parcel 4617-192/105 (both civic
// and registered pins, Kartverket public point lookup 00:38:48–49Z).
// Tingvoll current municipality explicitly locates its public pool
// in the school at Skolevegen 28 (native 00:38:49.624Z,
// f022f1bf2ea0225af0170217bfeb048fd4ad25bac4000c8c65586faeb66a17ad).
// Both official civic and registry coordinates are on exact parcel
// 1560-51/1/5 (Kartverket public point lookup 00:39:14–20Z).
// The current closure/status and all hours/temperature facts are
// independent and untouched. No precise measurement or roof-height claim.
const oyatunOwner="https://www.kvinnherad.kommune.no/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/symjehallar";
const oyatunSafety="https://www.kvinnherad.kommune.no/download/18.790e625d194d84c07a2153/1739189700392/Reglar_og_rutinar_i_symjebassenga_2024.pdf";
const existingNominalRows=[
 {id:"no-oyatun-svommehall",name:"Øyatun svømmehall",operator:"Kvinnherad kommune",code:"4617",address:"Steinavegen 5",website:oyatunOwner,
  pin:"38036",length:17,width:10,checkedAt:"2027-01-02T00:38:28.953Z",digest:"e924efe72514a64578fa5102eda25eb9d64790659dc268b92ace3b579786fed4",
  priorPool:[{name:"Opplæringsbasseng",kind:"teaching"}],priorReceipt:{url:oyatunSafety,checkedAt:"2027-01-01T17:33:20.837Z"},
  location:[59.7932564,5.7044347]},
 {id:"no-tingvoll-svommehall",name:"Tingvoll svømmehall",operator:"Tingvoll Røde Kors",code:"1560",address:"Skolevegen 28, Tingvoll",
  website:"https://www.tingvoll.kommune.no/tjenester/natur-kultur-og-fritid/idrettshaller-og-svommehall/tingvoll-svommehall/",
  pin:"36290",length:17,width:8,checkedAt:"2027-01-02T00:38:29.110Z",digest:"a0fc1c6767c9413acf2af5a61b15a201b4cb38b2b6db56f3c375e4f80c350f00",
  priorPool:[],priorReceipt:undefined,location:undefined,civicPoint:[62.914508091083384,8.1975043801285]},
 // Eide current public programme names Eide ungdomsskole and Myravegen35
 // (native 00:43:51.744Z c1ced3c07cf07a180fc681da3196008ad4b4159c71574020fa14be196cd98bfa).
 // The civic point and registered pool are on parcel1579-164/131.
 {id:"no-eide-svommehall",name:"Eide svømmehall",operator:"Eide Helselag",code:"1579",address:"Myravegen 35, 6490 Eide",
  website:"https://hustadvika.kommune.no/tjenester/kultur-og-fritid/idrettsanlegg/svommehaller/eide-svommehall/",
  pin:"8865",length:12,width:10,checkedAt:"2027-01-02T00:43:21.346Z",digest:"e0991fc3df7133ee29146d940b387c26d04dacbfc65026955a6154667f97473c",
  priorPool:[],priorReceipt:undefined,location:undefined,civicPoint:[62.919062207737646,7.446258437533651]},
 // Skiptvet current public folkebad address native00:43:51.578Z
 // 0102072b529e697b6586b68a8c6f665772d35b8367186449bad5beafa3b65cd6;
 // same Kirkelund school named swimming hall and address in current school
 // page native00:44:23.068Z 4995a61130aab5253500486fa7ad258b41de3c9de5ccd0ffa8bf5b7e664a3d12.
 // Both civic and registered pins on exact parcel3116-56/1/4.
 {id:"no-skiptvet-folkebad",name:"Skiptvet folkebad",operator:"Skiptvet kommune",code:"3116",address:"Sundåsveien 9, 1816 Skiptvet",
  website:"https://www.skiptvet.kommune.no/tjenester/kultur-fritid-og-folkehelse/folkebadet",
  pin:"7751",length:12,width:10,checkedAt:"2027-01-02T00:43:21.399Z",digest:"a2fd032e55a70b17227cf92aaeb39daa20b20d4b5c152997936a14da276d5d34",
  priorPool:[],priorReceipt:undefined,location:[59.47101696286118,11.171176248512097]},
 // Lyngen current public Lenangen separate hall programme native
 // 00:43:51.669Z 5a54d7b7d9296fa44b55026551c952037745c4a605bc46a686c3f8bddf82027a;
 // current school address Erikaksla31 and existing pool native
 // 00:43:51.548Z 641b2a60926840b3218703ac26ac884a038097f7f8f7a8bf66540c28f4f4f263.
 // Civic and registered pins on exact parcel5536-112/156. No remodel
 // or subsidy row is displayed; no building chronology inference.
 {id:"no-lenangen-svommehall",name:"Lenangen svømmehall",operator:"Lyngen kommune",code:"5536",address:undefined,
  website:"https://www.lyngen.kommune.no/tjenester/kultur-og-fritid/svommehaller",
  pin:"38506",length:12,width:8,checkedAt:"2027-01-02T00:43:21.448Z",digest:"e7252226edbf5cece9bca063789c604307969463689d11714ea1d4c4f3679de0",
  priorPool:[],priorReceipt:undefined,location:undefined,civicPoint:[69.81292509068132,20.025004883937637]}
];
export const norwegianRegisteredNominal130=existingNominalRows.map(r=>({
 sectionId:r.id,website:r.website,url:norwegianRegistryUrl,registryId:r.pin,checkedAt:r.checkedAt,digest:r.digest,
 destination:[r.name,r.operator,r.code,r.name,r.address??null,"indoor",false],registryNominal130:true,inventory:[],
 pools:[{name:"Opplæringsbasseng",kind:"teaching",add:true,measuredLength:r.length,width:r.width,proof:"Anleggsregisteret – anleggsnr. "+r.pin+"; Lengde: "+r.length+" m; Bredde: "+r.width+" m"}],
 nominalNote:"Anleggsregisteret oppgir registrerte mål på "+r.length+" × "+r.width+" m for skulen sitt opplæringsbasseng (anleggsnr. "+r.pin+"). Måla er registrerte i heile meter, ikkje ein ny kontrollmåling. Djupn, banetal og vasstemperatur er ikkje oppgitt i registeret. Dette er ikkje stadfesting av dagens opning.",
 visitLinkTitle:"Anleggsregisteret – søk på anleggsnr. "+r.pin,visitProof:"Offentleg register, anleggsnr. "+r.pin
}));
export function recordRegisteredNominal130(section,review,source,rechecked){
 const r=existingNominalRows.find(x=>x.id===section.id),rule=norwegianRegisteredNominal130.find(x=>x.sectionId===section.id);
 if(!r||!rule||!isDeepStrictEqual(rule,review)||section.website!==r.website||section.name!==r.name||section.address!==r.address||
   section.environment!=="indoor"||section.reservationOnly||section.poolCount!==undefined||
   (r.location!==undefined&&!isDeepStrictEqual(section.location,r.location))||
   (r.civicPoint&&section.location!==undefined&&!isDeepStrictEqual(section.location,r.civicPoint))||
   source.url!==rule.url||!(Date.parse(source.checkedAt)>=Date.parse(rule.checkedAt)))return false;
 const pool={name:"Opplæringsbasseng",kind:"teaching",length:r.length,width:r.width},prior=section.sources?.poolMeasurements;
 const blank=isDeepStrictEqual(section.pools,r.priorPool)&&isDeepStrictEqual(prior,r.priorReceipt);
 const same=rechecked&&isDeepStrictEqual(section.pools,[pool])&&prior?.url===source.url&&
   Date.parse(prior.checkedAt)>=Date.parse(rule.checkedAt)&&Date.parse(prior.checkedAt)<=Date.parse(source.checkedAt);
 if(!blank&&!same)return false;
 section.pools=[pool];section.sources.poolMeasurements={...source};
 section.visit??={notes:[],links:[]};if(!section.visit.notes.includes(rule.nominalNote))section.visit.notes.push(rule.nominalNote);
 if(!section.visit.links.some(x=>x.url===rule.url))section.visit.links.push({title:rule.visitLinkTitle,url:rule.url});
 if(r.priorReceipt&&!section.visit.links.some(x=>x.url===r.priorReceipt.url))section.visit.links.push({title:"Kommunens reglement for dei fire eksisterande skulebassenga",url:r.priorReceipt.url});
 return true;
}

// Current Oltedal municipal school pool: native 2027-01-02T00:49:46.694Z
// https://www.gjesdal.kommune.no/aktuelt/status-algard-svommehall.534530.aspx
// b323d98e3dfb48bb32e7df009362406cccd3ae8c4ccae9cc5e5ffdffff40ad8b.
// Same school address from municipal organiser, native 00:49:47.180Z:
// https://gjesdal.friskus.com/events/dd0f3ea5-2b74-4320-903e-6411771a67aa
// 2503ad06122921e0ccc5dc10777fed3c6ef9a497e8f505fb7aebf9922f5b0f1c.
// Both civic and register points on Kartverket parcel 1122-13/35, checked
// 00:49:46.101Z. No current opening or programme inference.
// Velledalen current own pool page, native 00:49:46.581Z:
// 7accd7c5eee23febff27049310d63bd489a536b0dcc742f897a9413ab4e7bec4.
// Both points on Kartverket parcel 1528-26/31 checked 00:49:46.102Z.
const thermalNominalRows=[
 {id:"no-oltedal-svommehall",name:"Oltedal svømmehall",operator:"Gjesdal kommune",code:"1122",address:"Bygdaveien 56, 4333 Oltedal",
  website:"https://www.gjesdal.kommune.no/aktuelt/algard-svommehall-pusses-opp.533783.aspx",
  pin:"15131",length:12,width:10,checkedAt:"2027-01-02T00:49:17.480Z",digest:"939d59cb4f7c2176f36bfaaf7d5f7e4106685f3d59d6970ae0beb29ffe4c39e8",
  poolName:"Svømmebasseng",thermal:{temperature:[28,28]},priorReceipt:{url:"https://gjesdal.friskus.com/events/ca792295-3d3c-4151-a18f-0218811a57bf",checkedAt:"2026-12-10T21:46:19.214Z"},
  location:[58.82645345414391,6.034775607867379]},
 {id:"no-velledalen-symjehall",name:"Velledalen Symjehall",operator:"Driftsstyret Velledalen Symjehall",code:"1528",address:"Vallavegen 243, 6220 Straumgjerde",
  website:"https://symjehall.satli.net/index.html",
  pin:"31689",length:12,width:8,checkedAt:"2027-01-02T00:49:17.678Z",digest:"72460b992f7661f551903af6a04a46ee7378aa29a27a9b74cfafc5b6d263555b",
  poolName:"Symjebasseng",thermal:{temperatureRangeApproximate:[28,32]},priorReceipt:{url:"https://symjehall.satli.net/index.html",checkedAt:"2026-12-31T23:49:40.881Z"},
  location:[62.291492947374394,6.646217695234489]},
 // Stordal's current school identity and civic address (Stordalsvegen 669)
 // https://www.fjord.kommune.no/tenester/barnehage-og-skule/skule/skular-i-kommunen/stordal-skule/kontakt-oss/
 // native 01:06:28.869Z 5caa76267c7ce2a410c035a50f544e2942502a002dacb6879bd2a038aae18085.
 // Current operator's separate school rental page names the same pool,
 // native 01:06:29.125Z 4d7a44178d7a9725e926210ceabd8a2212543028a6d485d664d050d1dab35f2b.
 // Kartverket current civic and registry points both on exact combined
 // parcel 1578-129/6,130/5,130/9, native 01:06:42.665/.932Z.
 {id:"no-stordal-skule-symjebasseng",name:"Stordal skule symjebasseng",operator:"Fjord kommune",code:"1578",address:"Stordal skule, 6250 Stordal",
  website:"https://www.fjord.kommune.no/sjolvbetening/betalingssatsar/barnehage-og-skule/stordal-skule-leigeprisar.64991.aspx",
  pin:"35483",length:12,width:8,checkedAt:"2027-01-02T01:05:29.874Z",digest:"32fd996d7d6f96146c4d21bd74b908644801d307968d2fb3cb8e875d8535b33e",
  poolName:"Symjebasseng",unmeasured:{kind:"leisure"},civicPoint:[62.382263374043944,7.0078674566183885]}

];
export const norwegianRegisteredNominal131=thermalNominalRows.map(r=>({
 sectionId:r.id,website:r.website,url:norwegianRegistryUrl,registryId:r.pin,checkedAt:r.checkedAt,digest:r.digest,
 destination:[r.name,r.operator,r.code,r.name,r.address,"indoor",false],registryNominal131:true,inventory:[r.poolName],
 pools:[{name:r.poolName,measuredLength:r.length,width:r.width,proof:"Anleggsregisteret – anleggsnr. "+r.pin+"; Lengde: "+r.length+" m; Bredde: "+r.width+" m"}],
 nominalNote:"Anleggsregisteret oppgir registrerte mål på "+r.length+" × "+r.width+" m for bassenget (anleggsnr. "+r.pin+"). Måla er registrerte i heile meter, ikkje ein ny kontrollmåling. Djupn, banetal og vasstemperatur er ikkje oppgitt i registeret. "+(r.priorReceipt?"Tidlegare temperaturkjelde er uendra. ":"")+"Dette er ikkje stadfesting av dagens opning.",
 visitLinkTitle:"Anleggsregisteret – søk på anleggsnr. "+r.pin,visitProof:"Offentleg register, anleggsnr. "+r.pin
}));
export function registeredThermalPrior131(id){
 const r=thermalNominalRows.find(x=>x.id===id);
 return r?{pools:[r.priorReceipt?{name:r.poolName,...structuredClone(r.thermal),temperatureSource:{...r.priorReceipt}}:{name:r.poolName,...structuredClone(r.unmeasured)}],poolMeasurements:r.priorReceipt?{...r.priorReceipt}:undefined}:undefined;
}
export function recordRegisteredNominal131(section,review,source,rechecked){
 const r=thermalNominalRows.find(x=>x.id===section.id),rule=norwegianRegisteredNominal131.find(x=>x.sectionId===section.id);
 if(!r||!rule||!isDeepStrictEqual(rule,review)||section.website!==r.website||section.name!==r.name||section.address!==r.address||
  section.environment!=="indoor"||section.reservationOnly||section.poolCount!==undefined||(r.location!==undefined&&!isDeepStrictEqual(section.location,r.location))||(r.civicPoint&&section.location!==undefined&&!isDeepStrictEqual(section.location,r.civicPoint))||
  source.url!==rule.url||!(Date.parse(source.checkedAt)>=Date.parse(rule.checkedAt)))return false;
 const prior=registeredThermalPrior131(r.id),observed=section.pools?.[0]?.temperatureSource,receipt=section.sources?.poolMeasurements;
 if(r.priorReceipt){
  if(observed?.url!==r.priorReceipt.url||!(Date.parse(observed.checkedAt)>=Date.parse(r.priorReceipt.checkedAt))||
   !(Date.parse(observed.checkedAt)<=Date.parse(source.checkedAt)))return false;
  prior.pools[0].temperatureSource={...observed};
 }else if(observed)return false;
 const pool={...prior.pools[0],length:r.length,width:r.width};
 const blank=isDeepStrictEqual(section.pools,prior.pools)&&isDeepStrictEqual(receipt,observed);
 const same=rechecked&&isDeepStrictEqual(section.pools,[pool])&&receipt?.url===source.url&&
  Date.parse(receipt.checkedAt)>=Date.parse(rule.checkedAt)&&Date.parse(receipt.checkedAt)<=Date.parse(source.checkedAt);
 if(!blank&&!same)return false;
 section.pools=[pool];section.sources.poolMeasurements={...source};
 section.visit??={notes:[],links:[]};if(!section.visit.notes.includes(rule.nominalNote))section.visit.notes.push(rule.nominalNote);
 if(!section.visit.links.some(x=>x.url===rule.url))section.visit.links.push({title:rule.visitLinkTitle,url:rule.url});
 if(r.priorReceipt&&!section.visit.links.some(x=>x.url===r.priorReceipt.url))section.visit.links.push({title:"Tidlegare kjelde for vasstemperatur",url:r.priorReceipt.url});
 return true;
}
