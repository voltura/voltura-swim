import {load} from "cheerio";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

export const klausturWallet="https://klausturkort.is/";
export const klausturPublicTicket="https://klausturkort.is/yfirlit?code=ESUND";
const venue="Íþróttamiðstöðin Kirkjubæjarklaustri er við Kirkjubæjarskóla á Síðu.";
const label="Stakur miði í sund",price="2.000 kr.",guest="Halda áfram án auðkenningar",code="STAKURMIDISUND";
export const klausturTicketReview={
  sectionId:"is-sundlaugin-kirkjubaejarklaustri",
  destination:["Sundlaugin Kirkjubæjarklaustri","","8509","Sundlaugin Kirkjubæjarklaustri","Klausturvegi 4, 880 Kirkjubæjarklaustri","indoor",false],
  website:"https://www.klaustur.is/is/ibuar/heilsa-og-fristundir/ithrottamidstodin-kirkjubaejarklaustri",
  url:klausturPublicTicket,checkedAt:"2027-01-01T04:34:30.552Z",until:"2027-02-01T00:00:00Z",
  digest:"54599ca1a91163aab7f20aaeb6fae2c17803cc5b56f6c4d536289c5db8cf6e6e",klausturWalletTicket:true,
  proofs:[venue,"Sundkort",label+" – Verð "+price,guest],
  previous:{url:"https://www.klaustur.is/static/files/Ymislegt/ska_200126_gjaldskra-.pdf",title:"Gjaldskrá Íþróttamiðstöðvarinnar 2026",
    checkedAt:"2026-12-11T13:19:08.578Z",scope:"Stakur aðgangur í sundlaug",
    prices:["Fullorðnir 2.000 ISK","5–15 ára 390 ISK","Eldri borgarar og öryrkjar 590 ISK"],
    terms:["Stakur miði í sund og tækjasal saman kostar 3.250 ISK."]},
  offer:{title:"Rafræn miðasala Skaftárhrepps",scope:"Stakur sundmiði í opinberri rafrænni sölu",
    prices:["Stakur miði í sund 2.000 ISK"],
    terms:["Verðið er birt í rafrænni sölu fyrir einn almennan sundmiða; sérstök aldurs- og afsláttarkjör 2027 eru ekki staðfest hér."]}
};
const norm=x=>x.replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],template";
const styled=n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test(n.attr("style")??"");
const visible=($,el)=>el.length===1&&!el.closest(hidden).length&&![el,...el.parents().toArray().map(n=>$(n))].some(styled);
function owner($,title){
  const footer=$("footer");
  return $("title").length===1&&$("title").text().trim()===title&&!$("meta[http-equiv=refresh i]").length&&
    visible($,footer)&&norm(footer.text()).includes("SKAFTÁRHREPPUR")&&norm(footer.text()).includes("880 Kirkjubæjarklaustur");
}
export function checkKlausturWalletIdentity(html){
  const $=load(html),h=$("h2").filter((_,e)=>norm($(e).text())==="Sundkort"),group=h.closest(".webApplication");
  const link=group.find("a[href]").filter((_,e)=>{try{return new URL($(e).attr("href"),klausturWallet).href===klausturPublicTicket;}catch{return false;}});
  if(!owner($,"Forsíða - Skaftárhreppur")||!visible($,h)||!visible($,group)||!visible($,link)||
    !group.find("p").toArray().some(p=>visible($,$(p))&&norm($(p).text()).includes(venue))||
    norm(link.text())!=="Áfram")throw Error("Changed municipal swimming ticket venue");
  return true;
}
export function parseKlausturPublicTicket(html){
  const $=load(html),h=$("h1"),card=$("."+code),heading=card.find("h2"),p=card.find("p.price");
  const desc=card.find("p.text-center").filter((_,e)=>norm($(e).text())===label);
  const a=card.find("a[href]").filter((_,e)=>norm($(e).text())===guest);
  let u;try{u=new URL(a.attr("href"),klausturWallet);}catch{}
  // Only inspect the published unauthenticated purchase option. Never
  // follow it: the route is a booking checkout, not a source read.
  if(!owner($,"Yfirlit - Skaftárhreppur")||!visible($,h)||norm(h.text())!=="Sundkort"||
    !visible($,card)||!visible($,heading)||norm(heading.text())!==label||!visible($,desc)||
    !visible($,p)||norm(p.text())!=="Verð "+price||!visible($,a)||!u||
    u.origin!=="https://klausturkort.is"||u.pathname!=="/yfirlit/kaupa"||u.searchParams.get("code")!==code||
    u.searchParams.get("type")!=="ESUND"||u.searchParams.get("wa")!=="1")
    throw Error("The current ordinary public swim ticket or displayed rate changed");
  return new TextEncoder().encode(JSON.stringify([klausturPublicTicket,"Skaftárhreppur","Sundkort",venue,code,label,price,guest]));
}
async function readHtml(url,fetchImpl){
  const r=await fetchSourceResponse(url,{headers:{accept:"text/html"},signal:AbortSignal.timeout(10000)},fetchImpl);
  if(r.status!==200||r.url!==url||r.headers.has("refresh")||!/^text\/html\b/iu.test(r.headers.get("content-type")??"")){
    await r.body?.cancel();throw Error("Unverified municipal ticket response");
  }
  return readSourceResponse(r,"text");
}
export async function readKlausturPublicTicket(url,fetchImpl){
  if(url!==klausturPublicTicket)throw Error("Unreviewed municipal ticket route");
  checkKlausturWalletIdentity(await readHtml(klausturWallet,fetchImpl));
  return parseKlausturPublicTicket(await readHtml(url,fetchImpl));
}

// A second municipality links its independently named live ticket menu.
// Do not carry over the old age brackets/concessions or infer a new annual
// tariff from the card display. The official online adult single entry is
// the only amount asserted here.
export const dalvikWallet="https://kort.dalvikurbyggd.is/";
export const dalvikPublicTicket="https://kort.dalvikurbyggd.is/yfirlit?code=ESUND";
const dalvikName="Íþróttamiðstöð - Sundlaug",dalvikVenue="Íþróttamiðstöð- sundlaug var tekin í notkun haust 1994.";
const dalvikLabel="Fullorðnir stakt skipti - sund",dalvikPrice="1.400 kr.",dalvikCode="1_STK_FULL_SUND";
const dalvikWebsite="https://www.dalvikurbyggd.is/thjonusta/fjolskyldan/ithrottir-og-tomstundir/ithrottamannvirki/throttamidstod-sundlaug-dalvikur";
export const dalvikWalletTicketReview={
  sectionId:"is-sundlaug-dalvikur",destination:["Sundlaug Dalvíkur","","6400","Sundlaug Dalvíkur","Svarfaðarbraut 34, 620 Dalvík","outdoor",false],
  website:dalvikWebsite,url:dalvikPublicTicket,checkedAt:"2027-01-01T04:36:53.401Z",until:"2027-02-01T00:00:00Z",
  digest:"5b930fce8878b37c532c492566b710dc2ac8c08c2bb34b7dcdb5ac8c4d725352",dalvikWalletTicket:true,
  proofs:[dalvikVenue,dalvikLabel+" – Verð "+dalvikPrice,guest],
  previous:{url:dalvikWebsite,checkedAt:"2026-12-11T11:56:00.575Z",title:"Gjaldskrá sundlaugar Dalvíkur 2026",scope:"Stakur aðgangur í sundlaug",
    prices:["Fullorðnir 1.400 ISK","Börn 6–18 ára 500 ISK","Örorku- og ellilífeyrisþegar 500 ISK","Leiga á sundfötum eða handklæði 1.000 ISK"],
    terms:["Börn undir 18 ára með þjónustukort sveitarfélagsins fá frítt í sund."]},
  offer:{title:"Rafræn miðasala Dalvíkurbyggðar",scope:"Stakur sundmiði fullorðinna í opinberri rafrænni sölu",
    prices:["Fullorðnir 1.400 ISK"],
    terms:["Verðið er birt í rafrænni sölu fyrir einn fullorðinn sundgest. Önnur aldurs- og afsláttarkjör 2027 eru ekki staðfest hér."]}
};
function dalvikOwner($,title){
  const footer=$("footer"),t=norm(footer.text());
  return $("title").length===1&&$("title").text().trim()===title&&!$("meta[http-equiv=refresh i]").length&&
    visible($,footer)&&t.includes("DALVÍKURBYGGÐ")&&t.includes("620 Dalvíkurbyggð")&&t.includes("620598-2089");
}
export function checkDalvikWalletIdentity(html){
  const $=load(html),h=$("h2").filter((_,e)=>norm($(e).text())===dalvikName),group=h.closest(".webApplication");
  const link=group.find("a[href]").filter((_,e)=>{try{return new URL($(e).attr("href"),dalvikWallet).href===dalvikPublicTicket;}catch{return false;}});
  if(!dalvikOwner($,"Forsíða - Dalvíkurbyggð")||!visible($,h)||!visible($,group)||!visible($,link)||
    !group.find("p").toArray().some(p=>visible($,$(p))&&norm($(p).text()).includes(dalvikVenue))||
    norm(link.text())!=="Áfram")throw Error("Changed Dalvík municipal swimming ticket venue");
  return true;
}
export function parseDalvikPublicTicket(html){
  const $=load(html),h=$("h1"),card=$("."+dalvikCode),heading=card.find("h2"),p=card.find("p.price");
  const a=card.find("a[href]").filter((_,e)=>norm($(e).text())===guest);
  let u;try{u=new URL(a.attr("href"),dalvikWallet);}catch{}
  if(!dalvikOwner($,"Yfirlit - Dalvíkurbyggð")||!visible($,h)||norm(h.text())!==dalvikName||
    !visible($,card)||!visible($,heading)||norm(heading.text())!==dalvikLabel||
    !visible($,p)||norm(p.text())!=="Verð "+dalvikPrice||!visible($,a)||!u||
    u.origin!=="https://kort.dalvikurbyggd.is"||u.pathname!=="/yfirlit/kaupa"||u.searchParams.get("code")!==dalvikCode||
    u.searchParams.get("type")!=="ESUND"||u.searchParams.get("wa")!=="1")
    throw Error("The current Dalvík adult public swim ticket or displayed rate changed");
  return new TextEncoder().encode(JSON.stringify([dalvikPublicTicket,"Dalvíkurbyggð",dalvikName,dalvikVenue,dalvikCode,dalvikLabel,dalvikPrice,guest]));
}
export async function readDalvikPublicTicket(url,fetchImpl){
  if(url!==dalvikPublicTicket)throw Error("Unreviewed Dalvík municipal ticket route");
  checkDalvikWalletIdentity(await readHtml(dalvikWallet,fetchImpl));
  return parseDalvikPublicTicket(await readHtml(url,fetchImpl));
}
