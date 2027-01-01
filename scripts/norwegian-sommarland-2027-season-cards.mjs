import {load} from "cheerio";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

export const sommarland2027CardsUrl="https://www.sommarland.no/kjop-billetter/sesongkort";
const title="Bø Sommarland Sesongkort | Platinum, Junior eller andre typer sesongkort";
const tableRows=[
  ["Sesongkort 2027","Platinum","Junior (80-140 cm)"],
  ["Ordinær pris 2027","1499,-","1399,-"],
  ["Gyldig","Alle ordinære åpningsdager","Alle ordinære åpningsdager"],
];
const eligibility="Honnør er for deg som enten er over 60 år, eller som innehar et honnørkort. Funksjonsnedsatt er for deg deg med gyldig ledsagerbevis. Ledsager (over 18 år) har fri inngang, og behøver ikke egen billett.";
const personal="Alle sesongkort hos Bø Sommarland er personlige. Det vil si at ett kort tilhører kun en person og kan kun brukes av denne personen. Ved mistanke om mislighold vil vi be om kvittering på kjøp og i noen tilfeller legitimasjon.";
const ages="Husk parkens aldersgrense; Barn under 14 år må være i følge med en voksen person over 18 år.";
const normal=s=>s.normalize("NFC").replace(/\u200b/gu,"").replace(/\s+/gu," ").trim();
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hidden="script,style,noscript,template,[hidden],[inert],[aria-hidden=true i],s,strike,del";
const fail=()=>{throw Error("Changed Bø Sommarland exact 2027 season-card tariff");};

// Independent explicitly 2027 published ordinary season cards. The
// operator's daily tariff is explicitly 2026; the temporary Christmas
// campaign is intentionally not accepted as a current standard price.
export function sommarland2027CardsProjection(html){
  const $=load(html);
  if($("base,meta[http-equiv=refresh i]").length||$("head link[rel=canonical]").length!==1||
    $("head link[rel=canonical]").attr("href")!==sommarland2027CardsUrl||
    $("head title").length!==1||normal($("head title").text())!==title)fail();
  $(hidden).remove();
  $("[style]").filter((_,n)=>/display\s*:\s*none|visibility\s*:\s*hidden|line-through/iu.test($(n).attr("style")??"")).remove();
  if($("h1").length!==1||normal($("h1").text())!=="Sesongkort")fail();
  const byHeading=(name)=>$("h2").filter((_,n)=>normal($(n).text())===name);
  const cardHeading=byHeading("Andre sesongkort 2027"),card=cardHeading.closest(".block-card");
  const priceHeading=byHeading("Pris Honnør og Funksjonsnedsatt"),price=priceHeading.closest(".cc46").children(".price-list");
  if(cardHeading.length!==1||card.length!==1||priceHeading.length!==1||price.length!==1||
    price.closest(".block-card").get(0)!==card.get(0)||normal(price.text())!=="799,-"||
    card.find("h2").toArray().map(n=>normal($(n).text())).join("|")!=="Andre sesongkort 2027|Honnør og funksjonsnedsatt|Pris Honnør og Funksjonsnedsatt"||
    !card.find("p").toArray().some(n=>normal($(n).text())===eligibility)||
    !card.find("li").toArray().some(n=>normal($(n).text())==="Begge kortene har samme fordeler som Platinum sesongkort."))fail();
  const rows=t=>$(t).find("tr").toArray().map(row=>$(row).children("th,td").toArray().map(c=>normal($(c).text())));
  const tables=$("table").filter((_,n)=>rows(n).some(row=>row[0]==="Ordinær pris 2027"));
  if(tables.length!==1||!same(rows(tables[0]).slice(0,3),tableRows)||
    rows(tables[0]).filter(row=>row[0]==="Ordinær pris 2027").length!==1||
    byHeading("Platinum sesongkort 2027").length!==1||byHeading("Junior sesongkort 2027").length!==1||
    !$("p").toArray().some(n=>normal($(n).text())===personal)||
    !$("p").toArray().some(n=>normal($(n).text())===ages))fail();
  return Buffer.from(JSON.stringify([sommarland2027CardsUrl,title,tableRows,eligibility,"799,-",personal,ages]));
}
export async function readSommarland2027Cards(url,fetchImpl=globalThis.fetch){
  if(url!==sommarland2027CardsUrl)fail();
  const r=await fetchSourceResponse(url,{headers:{accept:"text/html"},redirect:"error",signal:AbortSignal.timeout(12000)},fetchImpl);
  if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||!/^text\/html\b/iu.test(r.headers.get("content-type")??"")){
    await r.body?.cancel();fail();
  }
  return sommarland2027CardsProjection(await readSourceResponse(r,"text"));
}
