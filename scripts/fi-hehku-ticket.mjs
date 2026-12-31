import { createHash } from "node:crypto";
import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

const website = "https://visitoulu.fi/saunat-ja-saunalautat-oulussa/";
const operator = "https://bastusauna.fi/";
const content = "https://bkbckyvegkysqwqwdnll.supabase.co/rest/v1/site_content";
const checkedAt = "2026-12-31T15:20:00.000Z";
const venueProof = "4fd10090ce5ab4ab0eaea7aff6c367874eac355aae5a5cedadedd6aee699dea5";
const publicProof = "e83e42f38a0f4ef047db995e39b3905470d326d3be879811312023a36255d68d";
const seriesProof = "c71efde7a6e0071a0748c2e9aaf494f28d2ee68abfc2f5b5814db4e0dcd2154a";
const hash = text => createHash("sha256").update(text.replace(/\s+/gu," ").trim()).digest("hex");

// Only the named public content table requested by the operator's frontend
// and its same-origin application assets. Do not fetch any booking, review,
// analytics, login, cart or customer data. Browser-managed public frontend
// headers are never copied to the repository or to any output.
export function hehkuPriceRequest(request) {
  const url = new URL(request.url());
  if (request.method() !== "GET" || request.redirectedFrom() || url.protocol !== "https:" || url.port || url.username || url.password) return false;
  if (request.isNavigationRequest()) return url.href === operator;
  if (url.origin === new URL(operator).origin) return !url.search &&
    ((request.resourceType() === "script" && /^\/assets\/[A-Za-z0-9_-]+\.js$/u.test(url.pathname)) ||
    (request.resourceType() === "stylesheet" && /^\/assets\/[A-Za-z0-9_-]+\.css$/u.test(url.pathname)));
  return ["fetch","xhr"].includes(request.resourceType()) && url.origin + url.pathname === content &&
    [...url.searchParams.keys()].length === 1 && url.searchParams.get("select") === "key,fi,en,sv";
}

async function render() {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ timeout: 8000 });
  const deadline = setTimeout(()=>browser.close().catch(()=>{}),14000);
  try {
    const page = await browser.newPage({ serviceWorkers:"block",acceptDownloads:false,locale:"fi-FI",timezoneId:"Europe/Helsinki" });
    page.setDefaultTimeout(6000);
    let requests=0,bytes=0,liveContent=false,heroText;
    await page.context().routeWebSocket("**/*",socket=>socket.close());
    await page.context().route("**/*",async route=>{
      try {
        const request=route.request();
        if(request.frame()!==page.mainFrame()||!hehkuPriceRequest(request)||++requests>45)return await route.abort();
        const response=await route.fetch({maxRedirects:0,timeout:6000});
        try {
          if(response.status()!==200||response.url()!==request.url()||response.headers().refresh!==undefined||
              Number(response.headers()["content-length"])>2500000)return await route.abort();
          bytes+=(await response.body()).length;
          if(bytes>9000000)return await route.abort();
          if(new URL(request.url()).origin+new URL(request.url()).pathname===content&&
              /^application\/json\b/iu.test(response.headers()["content-type"]??"")){
            const rows=await response.json();
            // The currently published content override is the hero only.
            // If new override keys appear, fail until their meaning is reviewed.
            if(!Array.isArray(rows)||rows.length!==1||rows[0].key!=="hero.desc"||
                typeof rows[0].fi!=="string"||!rows[0].fi.trim()||rows[0].fi.length>2000)return await route.abort();
            heroText=rows[0].fi;liveContent=true;
          }
          await route.fulfill({response});
        }finally{await response.dispose();}
      }catch{await route.abort().catch(()=>{});}
    });
    const response=await page.goto(operator,{waitUntil:"domcontentloaded",timeout:10000});
    if(response?.status()!==200||response.url()!==operator||!/^text\/html\b/iu.test(response.headers()["content-type"]??""))throw Error("Unexpected Hehku homepage");
    const prices=page.locator("section#hinnoittelu:visible");
    await prices.waitFor();
    await page.waitForFunction(()=>document.querySelector("#hinnoittelu")?.innerText.includes("Sarjakortti"));
    // The app can show bundled fallback copy before its public content GET
    // succeeds. Require the current live response, not a local fallback.
    if(!liveContent)await page.waitForResponse(r=>new URL(r.url()).origin+new URL(r.url()).pathname===content&&r.status()===200);
    if(!liveContent||!heroText)throw Error("Hehku live content changed");
    await page.getByText(heroText,{exact:true}).waitFor({state:"visible"});
    const publicHeading=prices.getByRole("heading",{name:"Saunavuoro",exact:true});
    const seriesHeading=prices.getByRole("heading",{name:"Sarjakortti",exact:true});
    if(!liveContent||page.url()!==operator||await page.title()!=="Saunalautta Oulu · Kelluva sauna Torinrannassa"||
        (await page.locator("h1").innerText()).replace(/\s+/gu," ").trim()!=="OULUN hehkuvin kaupunkisauna"||
        await publicHeading.count()!==1||await seriesHeading.count()!==1||requests>45||bytes>9000000)throw Error("Hehku price view changed");
    const card=async heading=>heading.evaluate(el=>({text:el.parentElement.innerText,headings:el.parentElement.querySelectorAll("h1,h2,h3,h4").length}));
    const a=await card(publicHeading),b=await card(seriesHeading);
    if(a.headings!==1||b.headings!==1)throw Error("Hehku price cards changed");
    return {public:hash(a.text),series:hash(b.text)};
  }finally{clearTimeout(deadline);await browser.close();}
}

async function read({url,html,checkedAt:checked,ordinaryDownload,canStartSource,fetchImpl}) {
  if(url!==website||!ordinaryDownload||fetchImpl!==globalThis.fetch||!(Date.parse(checked)>=Date.parse(checkedAt))||!canStartSource())throw Error("Unexpected Hehku admission request");
  const source=nordicPageFingerprint(html,website);
  const matches=[...source.text.matchAll(/Bastu Sauna Kesällä 2026 Torinrantaan kellui Oulun uusin saunalautta Hehku\..+?(?= Lainesauna)/gu)];
  if(source.canonical!==website||source.title!=="Sauno kuin paikallinen – Oulun yleiset saunat ja saunalautat - Visit Oulu"||
      matches.length!==1||hash(matches[0][0])!==venueProof||load(html)('a[href="http://bastusauna.fi"]').length!==1||!canStartSource())throw Error("Hehku operator identity changed");
  return {checkedAt:checked,venue:venueProof,...await render()};
}

export const hehkuTicket = {
  section:"fi-oulun-saunalautta-hehku",owner:"Oulun Saunalautta Hehku",operator:"",code:"564",name:"Oulun Saunalautta Hehku",website,
  address:"Torinranta, 90100 Oulu",environment:"indoor",url:website,checkedAt,read,initialAdmission:[],initialAdmissionMayBeAbsent:true,offers:[],
  verify(p,checked){return p?.checkedAt===checked&&p.venue===venueProof&&p.public===publicProof&&p.series===seriesProof;},
  updated:[{title:"Yleinen saunavuoro (1,5 h)",prices:["19,90 € / henkilö"],terms:["Varaa ja maksa verkossa, sisäänpääsy PIN-koodilla. Suihkutilat käytössä."]},
    {title:"Sarjakortti",prices:["10 yleistä saunavuoroa 169 € (16,90 €/kerta)"],terms:["Voimassa 6 kuukautta. Käynnit näkyvät Varaukseni-sivulla; kirjautuminen puhelinnumerolla."]}],
};
