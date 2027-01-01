import {createHash} from "node:crypto";
import {load} from "cheerio";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {readSourceResponse,sourceChecks} from "./source-response.mjs";

// The city explicitly says its existing paid outdoor pool Bellahøj uses
// the ordinary swimming-hall/outdoor rates. The adopted tariff decision
// preserves that scheme with ordinary annual indexing. The outdoor
// operator itself links the same ticket system and 2027 price announcement.
// Do not extrapolate green-time or other passes to the outdoor pool.
export const bellahoejOutdoorTariffUrl="https://svoemkbh.kk.dk/nyheder/nye-priser-i-2027?language=da";
const outdoor="https://svoemkbh.kk.dk/swimming-facilities/open-air-pools/bellahoej";
const approved="https://www.kk.dk/dagsordener-og-referater/Borgerrepr%C3%A6sentationen/m%C3%B8de-20082026/referat/punkt-17";
const committee="https://www.kk.dk/dagsordener-og-referater/Kultur-%2C%20Fritids-%20og%20Borgerserviceudvalget/m%C3%B8de-24042026/referat/punkt-2";
const annex="https://www.kk.dk/sites/default/files/agenda/d9bbf4ae-980d-41e4-b3c3-338cb7b0715a/c14d1416-2d51-43a4-939b-3bfbb81a391a-bilag-2_0.pdf";
const ticket="https://computicket.dk/kbhswc";
const annexDigest="5332f73bba93992c0be6f4d0a742ac6bef117b9cdbc5abc6f4f76edf1afbbaf6";
const annualProofs=["Voksen – Enkeltbillet 58 60","Barn (7-14 år) – Enkeltbillet (2) 31 32","Alle børn under 7 år har gratis adgang."];
const approvedProofs=["Der er ingen ændringer i taksterne fra 2026 til 2027 for biblioteker, svømmehaller og kulturinstitutioner.",
 "Borgerrepræsentationens beslutning i mødet den 20. august 2026 Indstillingen blev godkendt uden afstemning."];
const committeeProof="På kommunens andet friluftsbad Bellahøj Friluftsbad er der også egenbetaling, og dette bad er ikke muligt at gøre gratis, da det deler indgang med Bellahøj Svømmestadion.";
const title="Bellahøj Friluftsbad",address="Bellahøjvej 1-3 • 2700 Brønshøj • Indgang via: Bellahøj Svømmestadion";
const season="Billetter Sæson: 1. juni til 31. august Køb billet online";
const norm=s=>s.normalize("NFC").replace(/\s+/gu," ").trim();
const hidden=e=>e.is("[hidden],[inert],[disabled],[aria-hidden=true i],s,del,strike,template")||
 /display\s*:\s*none|visibility\s*:\s*(?:collapse|hidden)|line-through/iu.test(e.attr("style")??"");
export function projectBellahoejOutdoorIdentity(html){
 if(typeof html!=="string"||html.length>2_000_000)throw Error("Wrong Bellahøj outdoor document");
 const $=load(html),titles=$("head > title"),canon=$("head link[rel=canonical]"),heading=$("h1.page-title");
 $("svg").remove();
 const card=$("a.cta-box__link").filter((_,e)=>norm($(e).text())===season);
 const visible=n=>n.length===1&&!hidden(n)&&!n.parents().toArray().some(e=>hidden($(e)))&&
   !n.find("[hidden],[inert],[disabled],[aria-hidden=true i],s,del,strike,template").length&&
   !n.find("[style]").toArray().some(e=>hidden($(e)));
 const hero=$(".hero-box__wrapper").filter((_,e)=>norm($(e).text())===title+" "+address);
 const news=$("article.node--type-news").filter((_,e)=>norm($(e).find("h3.node-title").text())==="Nye priser i 2027");
 const headline=$("h2").filter((_,e)=>norm($(e).text())==="Lukket for i år - på gensyn sommeren 2027");
 if(titles.length!==1||norm(titles.text())!==title+" | SvømKBH"||canon.length!==1||canon.attr("href")!==outdoor||
  $("base,meta[http-equiv=refresh i]").length||!visible(heading)||norm(heading.text())!==title||!visible(hero)||hero.find('a[href="/svoemmeanlaeg/svoemmehaller/bellahoej-svoemmestadion"]').length!==1||
  !visible(card)||card.attr("href")!==ticket||!visible(news)||news.find("a[href]").length!==2||news.find('a[href="/nyheder/nye-priser-i-2027"]').length!==2||
  !visible(headline))throw Error("Bellahøj outdoor tariff scope changed");
 return {title,address,season,ticket,headline:"Lukket for i år - på gensyn sommeren 2027",news:"Nye priser i 2027"};
}
async function strictRead(url,kind,fetchImpl){
 const target=new URL(url);
 const response=await fetchImpl(target,{headers:{accept:kind},redirect:"error",signal:AbortSignal.timeout(14000)});
 sourceChecks.publish({key:target.origin+target.pathname,status:response.status,ok:response.ok});
 if(response.status!==200||response.url!==url||response.redirected||response.headers.has("refresh")||
  (response.headers.get("content-type")??"").split(";")[0].trim().toLowerCase()!==kind){
  await response.body?.cancel();throw Error("Unverified Bellahøj public source");
 }
 return readSourceResponse(response,kind==="application/pdf"?"bytes":"html");
}
const reviewDigest=(text,url)=>reviewedArticleFingerprint(text,url);
export async function readBellahoejOutdoorTariff(url,fetchImpl=fetch){
 if(url!==bellahoejOutdoorTariffUrl)throw Error("Wrong Bellahøj tariff source");
 const price=reviewDigest(await strictRead(url,"text/html",fetchImpl),url);
 if(price.digest!=="2756ba3f39098efc889e9905597af9d8688330cf4e26881bc2c52ee7b497c1de"||
    !annualProofs.every(p=>price.text.includes(p)))throw Error("Changed Bellahøj ordinary tariff");
 const vote=reviewDigest(await strictRead(approved,"text/html",fetchImpl),approved);
 if(vote.digest!=="68ffbdbbc687d403ab0b47a20a6498e10a5b6fa1285da5b37ff571a48cf7277b"||
    !approvedProofs.every(p=>vote.text.includes(p)))throw Error("Changed Copenhagen tariff adoption");
 const policy=reviewDigest(await strictRead(committee,"text/html",fetchImpl),committee);
 if(policy.digest!=="71df600d9a3b3cd88668d450d7cedda787305bfdb633148c396fcb2a04c15b34"||
    !policy.text.includes(committeeProof))throw Error("Changed Bellahøj payment context");
 // Annex page 1 explicitly names both outdoor pools and specifies the
 // same tariffs and benefits as the other swimming halls and outdoor pool.
 const bytes=await strictRead(annex,"application/pdf",fetchImpl);
 if(createHash("sha256").update(bytes).digest("hex")!==annexDigest)throw Error("Changed Bellahøj tariff scope annex");
 const venue=projectBellahoejOutdoorIdentity(await strictRead(outdoor,"text/html",fetchImpl));
 return Buffer.from(JSON.stringify({venue,annualProofs,approvedProofs,committeeProof,annexDigest}));
}
