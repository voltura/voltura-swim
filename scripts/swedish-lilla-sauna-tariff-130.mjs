// Exact current public owner price section; observed 2027-01-02T00:19:37.394Z.
// The visible heading "Priser" shares the owner section with one visible
// about:srcdoc table. The observed normalized document digest was
// 21608705651a615dcfb0cc8516eca3e75ceb32c8dc0cd9df1af773e98bde7210.
// No embedded HTML, hidden payload, pricing API, account or cart is read.
export const lillaTariffUrl="https://lillasauna.se/bastu-stockholm";
export const lillaTariffFormat="lillaRenderedHire130";
export const lillaTariffTitle="Lilla Sauna – privat bastu";
export const lillaTariffHeading="Hela bastun – 2 eller 3 timmar";
const title="Vedeldad bastu och kallbad på Södermalm | Lilla Sauna";
const checkedAt="2027-01-02T00:19:37.394Z";
const sectionId="lilla-sauna-sodermalm";
const phrase="Priserna gäller per bastu, inte per person.";
const terms=["Priser per bastu, inte per person. Privat bastu för 4–6 personer. Förbokning krävs; kontrollera aktuellt pris och ledig tid för vald bokning."];
const labels=["Mån–tors, 2 timmar","Mån–tors, 3 timmar","Fre–sön, 2 timmar","Fre–sön, 3 timmar"];
const normal=x=>typeof x==="string"?x.normalize("NFC").replace(/\s+/gu," ").trim():"";
const reject=()=>{throw Error("Changed exact visible Lilla Sauna private-hire tariff");};
const money=x=>{
 const n=normal(x);
 if(!/^(?:[1-9]\d{0,4}|[1-9]\d{0,2}(?: \d{3}){1,2}) kr$/u.test(n))reject();
 const amount=Number(n.replace(/[^0-9]/gu,""));
 if(!Number.isSafeInteger(amount)||amount>100000)reject();
 return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/gu," ")+" kr";
};
export function isLillaTariffRule(facility,section,rule){
 return facility===sectionId&&section===sectionId&&rule?.venue===sectionId&&rule.format===lillaTariffFormat&&
  rule.url===lillaTariffUrl&&rule.title===lillaTariffTitle&&rule.heading===lillaTariffHeading&&
  rule.requiredPriceRows===4&&rule.requiredTermRows===1;
}
export function parseLillaTariffVisible(data){
 if(data?.url!==lillaTariffUrl||data.title!==title||data.heading!=="Priser"||
    data.headingBound!==true||data.identity!==true||data.tableCount!==1||
    !Array.isArray(data.rows)||data.rows.length!==3||
    !data.rows.every(row=>Array.isArray(row)&&row.length===3&&row.every(v=>typeof v==="string"&&v.length<=100))||
    typeof data.text!=="string"||Buffer.byteLength(data.text)>2000)reject();
 const rows=data.rows.map(r=>r.map(normal));
 if(JSON.stringify(rows[0])!==JSON.stringify(["","2 timmar","3 timmar"])||
    rows[1][0]!=="Vardagar Mån–tors"||rows[2][0]!=="Helger Fre–sön")reject();
 const raw=[rows[1][1],rows[1][2],rows[2][1],rows[2][2]];
 const expected=[phrase,"2 timmar","3 timmar","Vardagar Mån–tors",...raw.slice(0,2),"Helger Fre–sön",...raw.slice(2)].join(" ");
 if(normal(data.text)!==expected)reject();
 const prices=raw.map((amount,i)=>labels[i]+": "+money(amount));
 return {prices,terms:[...terms]};
}
const authoredPrices=["Mån–tors, 2 timmar: 680 kr","Mån–tors, 3 timmar: 870 kr","Fre–sön, 2 timmar: 850 kr","Fre–sön, 3 timmar: 1 150 kr"];
const receipt=(at,prices)=>({title:lillaTariffTitle,url:lillaTariffUrl,scope:lillaTariffHeading,checkedAt:at,prices:[...prices],terms:[...terms]});
// Retain only this precise, complete, still-fresh prior receipt without
// renewing its timestamp. After 23 hours read the public visible source
// once in the normal collector host queue, never repeatedly each run.
export function cachedLillaTariff(facility,section,rule,matching,stamp){
 if(!isLillaTariffRule(facility,section,rule)||!Array.isArray(matching))return undefined;
 const now=Date.parse(stamp),initial=Date.parse(checkedAt);
 if(!Number.isFinite(now)||now<initial)return undefined;
 if(matching.length===0)return now-initial<23*3600000?receipt(checkedAt,authoredPrices):undefined;
 if(matching.length!==1)return undefined;
 const p=matching[0],at=Date.parse(p?.checkedAt);
 if(!Number.isFinite(at)||at<initial||at>now||now-at>=23*3600000||p.title!==lillaTariffTitle||
    p.url!==lillaTariffUrl||p.scope!==lillaTariffHeading||JSON.stringify(p.terms)!==JSON.stringify(terms)||
    !Array.isArray(p.prices)||p.prices.length!==4)return undefined;
 try{
  if(!p.prices.every((price,i)=>typeof price==="string"&&price.startsWith(labels[i]+": ")&&
      price===labels[i]+": "+money(price.slice(labels[i].length+2))))return undefined;
 }catch{return undefined;}
 return p;
}
// Bound normal public page loading to this named owner page and its exact
// public script/style sources. No cross-origin iframe navigation, account,
// cart, POST, hidden document or raw capture. The price table is authored
// in a visible srcdoc iframe; verify heading binding and visible table only.
export async function readLillaTariffVisible(url){
 if(url!==lillaTariffUrl)reject();
 const {chromium}=await import("playwright"),browser=await chromium.launch({headless:true,timeout:15000});
 try{
  const p=await browser.newPage({locale:"sv-SE",timezoneId:"Europe/Stockholm",serviceWorkers:"block"});
  const origin=new URL(url).origin,assets=new Set([origin,"https://cdn.zyrosite.com","https://booking.agendo.io"]);
  let requests=0,limit=false;
  await p.route("**/*",route=>{
   const r=route.request(),u=new URL(r.url());
   if(r.method()!=="GET"||u.protocol!=="https:"||u.username||u.password||u.port||r.redirectedFrom())return route.abort();
   if(r.isNavigationRequest()){
    if(r.frame()!==p.mainFrame()||u.href!==url)return route.abort();
   }else if(!assets.has(u.origin)||!["script","stylesheet","xhr","fetch"].includes(r.resourceType())||
     (["xhr","fetch"].includes(r.resourceType())&&u.origin!==origin))return route.abort();
   if(++requests>60){limit=true;return route.abort();}
   return route.continue();
  });
  const response=await p.goto(url,{waitUntil:"domcontentloaded",timeout:18000});
  if(response?.status()!==200||response.url()!==url||response.request().redirectedFrom()||p.url()!==url||
      !/^text\/html\b/iu.test(response.headers()["content-type"]??"")||limit)reject();
  const heading=p.getByRole("heading",{name:"Priser",exact:true});
  await heading.waitFor({state:"visible",timeout:5000});
  if(await heading.count()!==1||await p.title()!==title)reject();
  await heading.scrollIntoViewIfNeeded({timeout:4000});
  await p.waitForLoadState("networkidle",{timeout:6000}).catch(()=>{});
  const owner=normal(await p.locator("body").innerText({timeout:4000}));
  if(Buffer.byteLength(owner)>30000||!owner.includes("Privat bastu för 4—6 pers")||
     !owner.includes("Söder Mälarstrand 24, 118 25 Stockholm"))reject();
  const found=[];
  for(const fr of p.frames()){
   if(fr===p.mainFrame()||fr.url()!=="about:srcdoc")continue;
   const element=await fr.frameElement();
   if(!await element.isVisible())continue;
   const headingBound=await element.evaluate(e=>{
    const section=e.closest("section");
    const hs=[...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter(h=>h.innerText.trim()==="Priser"&&h.getClientRects().length);
    return !!section&&hs.length===1&&hs[0].closest("section")===section;
   });
   if(!headingBound)continue;
   const data=await fr.evaluate(()=>{
    const visible=e=>!!e.getClientRects().length&&![e,...function*(x){while(x.parentElement){x=x.parentElement;yield x;}}(e)].some(n=>{
     const s=getComputedStyle(n);
     return n.matches("[hidden],[inert],[aria-hidden=true i],s,strike,del,template")||s.visibility!=="visible"||s.display==="none"||Number(s.opacity)===0||s.textDecorationLine.includes("line-through");
    });
    const tables=[...document.querySelectorAll("table")].filter(visible);
    return {text:document.body.innerText,tableCount:tables.length,rows:tables.flatMap(t=>[...t.rows].filter(visible).map(r=>[...r.cells].filter(visible).map(c=>c.innerText)))};
   });
   if(Buffer.byteLength(data.text)>2000)reject();
   if(data.text.includes(phrase))found.push({url,title,heading:"Priser",...data,headingBound:true,identity:true});
  }
  if(found.length!==1||p.url()!==url||limit)reject();
  parseLillaTariffVisible(found[0]);return found[0];
 }finally{await browser.close();}
}
