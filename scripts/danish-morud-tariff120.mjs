import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";

export const morudTariffUrl="https://www.friluftsbad.dk/priser";
const title="Priser | Morud Friluftsbad";
const address="Idrætsvej 9, 5462 Morud";
const rows=[
 ["Beskrivelse","Pris"],
 ["Børn under 1 år","Gratis"],
 ["Enkeltbillet tilskuer","25 kr."],
 ["Motionssvømning (uden billet eller sæsonkort). Mandag og Torsdag. Kl. 18.30 - 19.00.","25 kr."],
 ["Enkeltbillet børn u/ 14 år","45 kr."],
 ["Enkeltbillet voksne","45 kr."],
 ["Sæsonkort børn u/ 14 år","450 kr."],
 ["Sæsonkort voksne","550 kr."],
 ["Familiesæsonkort 2 voksne og 1 barn u/ 14 år fra samme husstand (ekstra barn under 14 år koster 225)","1.300 kr."],
];
const norm=t=>t.normalize("NFC").replace(/\s+/gu," ").trim();
const reject=()=>{throw Error("Changed exact visible Morud public tariff");};
export function morudTariffEvidence(url,data){
 if(url!==morudTariffUrl||data?.title!==title||data.heading!=="Priser"||data.headingCount!==1||
  data.tableCount!==1||data.identity!==true||!Array.isArray(data.rows)||data.rows.length!==rows.length||
  !data.rows.every((r,i)=>r?.visible===true&&Array.isArray(r.cells)&&r.cells.length===2&&r.cells.every(c=>typeof c==="string"&&c.length<=180)&&isDeepStrictEqual(r.cells.map(norm),rows[i])))reject();
 return Buffer.from(JSON.stringify({url,title,address,rows}));
}
export const morudTariffDigest=createHash("sha256").update(JSON.stringify({url:morudTariffUrl,title,address,rows})).digest("hex");
// The public operator page renders an actual Google Charts table. A normal
// visible page is the only evidence: no embedded chart payload, account,
// form interaction, session token, network API or cart is inspected.
export async function readMorudTariff(url,fetchImpl=globalThis.fetch){
 if(url!==morudTariffUrl||fetchImpl!==globalThis.fetch)reject();
 const {chromium}=await import("playwright"),browser=await chromium.launch({headless:true,timeout:15000});
 try{
  const p=await browser.newPage({locale:"da-DK",timezoneId:"Europe/Copenhagen",serviceWorkers:"block"});
  let requests=0,failed=false;
  await p.route("**/*",route=>{
   const r=route.request(),u=new URL(r.url());
   if(u.protocol!=="https:"||u.username||u.password||r.redirectedFrom()||r.method()!=="GET")return route.abort();
   const navigate=r.isNavigationRequest()&&r.frame()===p.mainFrame()&&u.href===url;
   const asset=!r.isNavigationRequest()&&!u.search&&
    ((u.origin==="https://www.friluftsbad.dk"&&/^\/assets\/[a-f0-9]{32}\.(?:js|css)$/u.test(u.pathname))||
     (u.origin==="https://www.gstatic.com"&&/^\/charts\/51\/(?:loader\.js|(?:js|css)\/[a-zA-Z0-9_/.]+\.(?:js|css))$/u.test(u.pathname)))&&["script","stylesheet"].includes(r.resourceType());
   if(!(navigate||asset)||++requests>24)return route.abort();
   return route.continue();
  });
  p.on("response",r=>{if(r.status()>=400&&["document","script","stylesheet"].includes(r.request().resourceType()))failed=true;});
  const response=await p.goto(url,{waitUntil:"domcontentloaded",timeout:12000});
  if(response?.status()!==200||p.url()!==url||response.request().redirectedFrom()||!/text\/html/i.test(response.headers()["content-type"]??""))reject();
  await p.getByText("Enkeltbillet voksne",{exact:true}).waitFor({state:"visible",timeout:8000});
  const data=await p.evaluate(({address})=>{
   const visible=n=>!!n?.getClientRects().length&&![n,...function*(x){while(x.parentElement){x=x.parentElement;yield x;}}(n)].some(x=>{
    const s=getComputedStyle(x);return x.matches("[hidden],[inert],[aria-hidden=true i],s,strike,del,template")||s.visibility!=="visible"||s.display==="none"||Number(s.opacity)===0||s.textDecorationLine.includes("line-through");
   });
   const headings=[...document.querySelectorAll("h1,h2,h3")].filter(n=>visible(n)&&n.innerText.trim()==="Priser");
   const tables=[...document.querySelectorAll("table.google-visualization-table-table")].filter(visible);
   const other=[...document.querySelectorAll("table:not(.google-visualization-table-table)")].filter(visible);
   return {title:document.title,heading:headings[0]?.innerText.trim(),headingCount:headings.length,tableCount:tables.length,
    identity:other.length===1&&other[0].innerText.includes("Morud Friluftsbad")&&other[0].innerText.includes(address),
    rows:[...(tables[0]?.rows??[])].map(r=>({visible:visible(r)&&[...r.cells].every(visible),cells:[...r.cells].map(c=>c.innerText)}))};
  },{address});
  if(failed||p.url()!==url)reject();
  return morudTariffEvidence(url,data);
 }finally{await browser.close();}
}
