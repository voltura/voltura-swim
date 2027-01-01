import {load} from "cheerio";
import {sourceChecks,readSourceResponse} from "./source-response.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";

const origin="https://appsmiley.gold.extension.gopublic.dk";
const registry="https://www.findsmiley.dk/app";
const clubUrl="https://sttsvoem.dk/page/mistet-adgangsbaand";
const licenseUrl="https://frederikshavn.dk/politik-og-indflydelse/raad-og-naevn/bevillingsnaevn/liste-over-alkoholbevillinger";
const branch="Restauranter, kantiner, takeaway, værtshuse m.fl.";
const cafes=new Map([
  [registry+"/575609",{id:575609,name:"Cafe Vestbad",address:"Nykær 26",postcode:"2605",city:"Brøndby"}],
  [registry+"/645374",{id:645374,name:"Østervrå hallens Cafeteria",address:"Bredgade 6",postcode:"9750",city:"Østervrå",license:true}],
  [registry+"/714803",{id:714803,name:"Taastrup Svømmehal",address:"Parkvej 78",postcode:"2630",city:"Taastrup",club:true}],
  [registry+"/1358786",{id:1358786,name:"Valbyhallen Cafe og catering",address:"Julius Andersens Vej 1A",postcode:"2450",city:"København SV",corroboration:[
    {url:"https://bistro-vh.dk/",digest:"bef8ecdb93363b12a3a76b8b99723109fc49b3e489f367138595315616d9d447",proofs:[
      "Velkommen til Bistroen i Valby Hallen. Vi tilbyder en sund og varieret menu med gode smagsoplevelser",
      "Vi tilbyder en sund og varieret menu med gode smagsoplevelser, serveret i hyggelige og afslappede omgivelser.",
      "Åbningstider Mandag Tirsdag Onsdag Torsdag Fredag Lørdag Søndag",
      "Se vores rapport hos Fødevarestyrelsen https://www.findsmiley.dk/1358786"]},
  ]}],
  [registry+"/1406770",{id:1406770,name:"Ajax Københavns Cafeteria",address:"Enghavevej 90",postcode:"2450",city:"København SV",corroboration:[
    {url:"https://kulturogfritidv.kk.dk/husene-i-kultur-og-fritid-v/bavnehoej-idraetsanlaeg/om-os/banebooking/baneoversigt",digest:"fcac381ea9e21140ab1bfd66021cf19663e3d975394dbc04c56e571a8e8c1617",proofs:[
      "A = Bavnehøj Hallen B = Bavnehøj Friluftsbad",
      "Hovedindgangen til Bavnehøj Idrætsanlæg og Friluftsbad finder du på Enghavevej 90. Fra hovedindgangen kommer du direkte ind i foyeren"]},
    {url:"https://lykkeliga.dk/event/jul-paa-vesterbro-koebenhavn-2027/",digest:"b58d857a8ef89ec3a554f86e30a91d618f9103bafd4ea7ee97b29d0b7b3b51fb",proofs:[
      "Og Bavnehøj Hallens cafeteria står klar med en dejlig julemenu til de julesultne",
      "19 december, 2026Klokken: 10:00 - 14:30Sted: Bavnehøj HallenAdresse: Enghavevej 90, København Arrangeret af: Ajax Happy Kidz"]},
  ]}],
]);
export const danishFoodCafeUrls=[...cafes.keys()];

const plain=value=>value.replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
function visibly(e,$){
  return !e.closest(hidden).length&&!e.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:collapse|hidden)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test($(n).attr("style")??""));
}

// The public registry uses a documented, browser-visible module identifier.
// Read this selector from its own public page; never persist its configuration,
// API parameters, inspection findings, personal data or raw HTML/JSON.
export function readFoodRegistryModule(html){
  const $=load(html);
  const el=$("div.module.extension[data-config]");
  const frame=el.find("iframe[title][src]");
  if($("head title").length!==1||plain($("head title").text())!=="Find Smiley | app"||
      $("head link[rel=canonical]").length!==1||$("head link[rel=canonical]").attr("href")!==registry||
      $("base,head meta[http-equiv=refresh i]").length||el.length!==1||frame.length!==1||
      !visibly(el,$)||!visibly(frame,$))throw Error("Food registry module changed");
  let conf,api,iframe;
  try {conf=JSON.parse(el.attr("data-config"));api=new URL(conf.url);iframe=new URL(frame.attr("src"));}
  catch{throw Error("Food registry module changed");}
  if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/iu.test(conf.title)||
      el.attr("id")!=="gb_"+conf.title||frame.attr("title")!==conf.title||
      api.href!==origin+"/"||iframe.origin!==origin||iframe.pathname!=="/"||iframe.username||iframe.password||iframe.hash||
      [...iframe.searchParams.keys()].join()!=="config")throw Error("Food registry module changed");
  return conf.title;
}

export function projectCafeRegistration(url,record){
  const c=cafes.get(url);
  const date=record?.kontroller?.[0]?.kontroldato;
  const validDate=typeof date==="string"&&/^\d{2}-\d{2}-\d{4}$/u.test(date)&&
    (()=>{const [day,month,year]=date.split("-");const iso=year+"-"+month+"-"+day;
      const parsed=new Date(iso);return Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===iso;})();
  if(!c||record?.idnummer!==c.id||record.virksomhed!==c.name||record.adresse!==c.address||
      record.postnummer!==c.postcode||record.by!==c.city||record.branche!==branch||
      record.virksomhedstype!=="Detail"||!validDate)
    throw Error("Registered food service identity changed");
  return {authority:"Fødevarestyrelsen",name:c.name,address:c.address,postcode:c.postcode,city:c.city,branch,latestInspection:date};
}

// For Østervrå the current municipality's licensed restaurant list
// independently names this cafeteria at the sports-and-pool address.
export function verifyCafeLicense(html){
  const $=load(html);
  const title=$("h2").filter((_,h)=>plain($(h).text())==="Alkoholbevillinger i postnummer 9750 Østervrå");
  const item=title.closest(".js-accordion-item");
  const panel=item.find(".js-accordion-body");
  const control=item.find("button.js-accordion-header").filter((_,h)=>plain($(h).text())==="9750 Østervrå");
  const row=panel.find("tr").filter((_,r)=>{
    const cells=$(r).children("th,td").map((_,n)=>plain($(n).text())).get();
    return cells.length===4&&cells[1]==="Østervrå Idrætsforening Cafeteria"&&cells[2]==="Bredgade 6";
  });
  if(title.length!==1||item.length!==1||panel.length!==1||control.length!==1||
      row.length!==1||!visibly(title,$)||!visibly(control,$)||!visibly(row,$)||
      !title.closest(".js-accordion-body").is(panel)||!control.closest(".js-accordion-item").is(item))
    throw Error("Østervrå cafeteria license changed");
  return "Østervrå Idrætsforening Cafeteria · Bredgade 6 · 9750";
}

async function strictRead(url,format,kind,fetchImpl){
  try{
    // Exact allowlisted URLs only, no redirect, and no monitored body path.
    // The browser module configuration can include third-party identifiers;
    // only the query-free path and transport outcome may reach monitoring.
    const target=new URL(url);
    const r=await fetchImpl(target,{headers:{accept:kind},redirect:"error",signal:AbortSignal.timeout(12000)});
    sourceChecks.publish({key:target.origin+target.pathname,status:r.status,ok:r.ok});
    if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||
        (r.headers.get("content-type")??"").split(";")[0].trim().toLowerCase()!==kind){
      await r.body?.cancel();throw Error("Unexpected registry response");
    }
    return await readSourceResponse(r,format);
  }catch{throw Error("Public food registry proof unavailable");}
}

export async function readDanishFoodCafe(url,fetchImpl=fetch){
  const c=cafes.get(url);
  if(!c)throw Error("Wrong registered cafe");
  const module=readFoodRegistryModule(await strictRead(url,"html","text/html",fetchImpl));
  const source=new URL("/api/v1/virksomhedskontroller/"+c.id,origin);
  source.searchParams.set("module_id",module);
  const projection=projectCafeRegistration(url,await strictRead(source.href,"json","application/json",fetchImpl));
  if(c.license)projection.municipalLicense=verifyCafeLicense(await strictRead(licenseUrl,"html","text/html",fetchImpl));
  if(c.club){
    const fingerprint=reviewedArticleFingerprint(await strictRead(clubUrl,"html","text/html",fetchImpl),clubUrl);
    const witness="Herefter fremviser du kvitteringen i svømmehallens Cafe så udleverer svømmehallens personale et nyt.";
    if(fingerprint.digest!=="0269dd3ac6f8d7288a3088b794a5f95ae8979cd92c18324510f5fd4d71016389"||
        !fingerprint.text.includes(witness))throw Error("Taastrup staff cafe proof changed");
    projection.clubCafe=witness;
  }
  if(c.corroboration){
    projection.corroboration=[];
    for(const witness of c.corroboration){
      const fingerprint=reviewedArticleFingerprint(await strictRead(witness.url,"html","text/html",fetchImpl),witness.url);
      if(fingerprint.digest!==witness.digest||!witness.proofs.every(proof=>fingerprint.text.includes(proof)))
        throw Error("Registered cafe corroboration changed");
      projection.corroboration.push({url:witness.url,proofs:witness.proofs});
    }
  }
  return Buffer.from(JSON.stringify(projection));
}

// The older municipal concession announcement identifies which guests the
// cafe serves; the restaurant's own current site independently confirms the
// operation remains at Hollænderhallen. Require both exact current editions
// instead of allowing an old announcement alone to refresh availability.
export const dragoerCafeUrl="https://www.dragoer.dk/nyheder/2025/ny-forpagter-klar-til-hollaenderhallens-koekken-og-cafe";
const estadioUrl="https://pizzaria-estadio.dk/";
export async function readDragoerCafe(url,fetchImpl=fetch){
  if(url!==dragoerCafeUrl)throw Error("Wrong municipal cafe");
  const municipality=reviewedArticleFingerprint(await strictRead(url,"html","text/html",fetchImpl),url);
  const restaurant=reviewedArticleFingerprint(await strictRead(estadioUrl,"html","text/html",fetchImpl),estadioUrl);
  const guests="der fremover står for mad og drikke i både Hollænderhallen og Dragør Svømmehal.";
  const address="AddressePizzaria Estadio Halvejen 3 2791 Dragør Denmark";
  if(municipality.digest!=="7d4a6360db034f37bd4b76c4364d57a91f696fd672f772dd46f1262f5ef68899"||
      !municipality.text.includes(guests)||restaurant.digest!=="8639dd77cd2f84c74e2c198a9100daa85c835640eedd82d5bcec626bf10f97e0"||
      !restaurant.text.includes(address)||!restaurant.text.includes("Hollænderhallen i Dragør.")||!restaurant.text.includes("Bestil Pizza"))
    throw Error("Dragør café proof changed");
  return Buffer.from(JSON.stringify({guests,restaurant:address}));
}
