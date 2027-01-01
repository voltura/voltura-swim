import {createHash} from "node:crypto";

// Public government registry UI. Its exported integer widths, small-pool
// lengths and some roof heights are coarse; these rules use only the verified
// 25 m training pools and do not infer width, depth, lanes or public access.
export const norwegianRegistryUrl="https://backoffice.anleggsregisteret.no/map-search";
export const norwegianRegistryPins=[
  ["29681","Kragerø svømmehall","Kragerø","KRAGERØ KOMMUNE","58.867768, 9.408428"],
  ["2082","Stryn symjehall, treningsbasseng","Stryn","STRYN KOMMUNE","61.904785, 6.718404"],
  ["44581","Undarheim skule, Husnes symjebasseng","Kvinnherad","KVINNHERAD KOMMUNE","59.85247, 5.744896"],
  ["51814","Sørlandsbadet 25m basseng","Lyngdal","SØRLANDSBADET IKS","58.122416, 7.05287","SØRLANDSBADET AS"],
  ["14374","Odda folkebad 25m basseng","Ullensvang","ULLENSVANG KOMMUNE","60.065729, 6.546111"],
];
export function registeredPoolProjection(pin, name, text){
  const [id,expectedName,municipality,owner,coordinates,drifter=owner]=pin;
  if(name!==expectedName||typeof text!=="string"||text.length>5000)throw Error("Changed registered swimming venue identity");
  const lines=text.split("\n").map(x=>x.trim()).filter(Boolean);
  for(const [key,value] of [["Anleggsnummer",id],["Kommune",municipality],["Anleggskategori","Svømme- og stupeanlegg"],["Anleggstype","Trenings-/konkurransebasseng (inne)"],["Eier",owner],["Drifter",drifter],["Kartkoordinater",coordinates],["Status","Eksisterende"]]){
    if(lines.filter(x=>x===key).length!==1||lines[lines.indexOf(key)+1]!==value)throw Error("Changed registered swimming venue: "+key);
  }
  const i=lines.indexOf("Mål"),end=lines.indexOf("Tilskudd",i+1);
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
