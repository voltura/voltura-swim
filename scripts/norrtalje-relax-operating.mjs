import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

const id="norrtalje-badhus", name="Norrtälje badhus";
const landingUrl="https://www.norrtalje.se/info/kultur-och-fritid/bad/badhus/norrtalje-badhus/";
const newsUrl="https://www.norrtalje.se/nyheterna/2026-12/varmbassangen-i-relaxavdelningen-stangd-tills-vidare/";
const title="Norrtälje badhus: Varmbassängen i relaxavdelningen stängd tills vidare";
const from="2026-12-30";
const notice={from,ongoing:true,url:newsUrl,text:"Kommunen meddelade den 30 december 2026 att varmbassängen i relaxavdelningen är stängd tills vidare på grund av tekniska problem. Ingen återöppning har meddelats i det beskedet."};
const norm=text=>text.normalize("NFC").replace(/\s+/gu," ").trim();
const matches=(facility,section)=>facility.id===id&&facility.name===name&&facility.operator==="Norrtälje kommun"&&
  facility.municipalityCode==="0188"&&facility.sections.length===1&&section.id===id&&section.name===name&&
  section.website===landingUrl&&section.address==="Idrottsbacken 11"&&section.environment==="indoor";
function visible(html){
  const $=load(html);
  if($("meta[http-equiv=refresh i]").length)throw Error("Norrtälje operation page redirected");
  $("script,style,noscript,template,nav,footer,svg,s,del,strike,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_,node)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test(node.attribs.style)).remove();
  return $;
}
export function parseNorrtaljeWarmPoolNotice(landing,article){
  const $=visible(landing);
  const links=$("main a[href]").filter((_,node)=>norm($(node).text())===title);
  let link;
  try { link=new URL(links.attr("href")??"",landingUrl).href; } catch { /* Missing or changed link. */ }
  if($("title").length!==1||norm($("title").text())!=="Norrtälje badhus - Kultur & fritid | Norrtälje kommun"||
      $("main h1").length!==1||norm($("main h1").text())!=="Välkommen till Norrtälje badhus"||
      links.length!==1||link!==newsUrl)throw Error("Norrtälje active warm-pool notice needs review");
  // A new reopening headline needs review even if the old article is still linked.
  if($("main a[href]").toArray().some(node=>/varm(?:bassäng|pool).*öppn(?:ar|at|ade)(?:\s|[.!?]|$)/iu.test(norm($(node).text()))))
    throw Error("Norrtälje warm-pool reopening needs review");
  const p=nordicPageFingerprint(article,newsUrl),n=visible(article);
  if(p.digest!=="23dd21ef28191091c88109421d2f676522cbd58883905267c7601616e5ada64f"||
      p.title!==title||n("main h1").length!==1||norm(n("main h1").text())!==title||
      !p.text.includes("30 december 2026 Varmbassängen i relaxavdelningen är stängd på grund av tekniska problem.")||
      !p.text.includes("Det finns i nuläget ingen prognos för när bassängen kan öppna igen."))
    throw Error("Norrtälje warm-pool closure article changed");
  return { ...notice };
}
const own=n=>n?.url===newsUrl&&n.from===from&&n.text===notice.text&&n.ongoing===true&&!n.to;
export async function collectNorrtaljeWarmPoolNotice(facility,prior,today,fetchOfficial,trySource){
  const [section]=facility?.sections??[];
  if(!section||!matches(facility,section)||today<from)return;
  // Do not change separately reviewed pool details, public hours or the
  // whole facility's hot-tub/relax filters; the family area has another spa pool.
  if([...(section.notices??[]),...(prior?.notices??[])].some(n=>n.url===newsUrl&&!own(n)))return;
  const previous=section.notices?.find(own)??prior?.notices?.find(own);
  const current=await trySource(newsUrl,async()=>{
    const landing=await fetchOfficial(landingUrl);
    const $=visible(landing);
    const linked=$("main a[href]").filter((_,node)=>norm($(node).text())===title);
    if(linked.length!==1||new URL(linked.attr("href")??"",landingUrl).href!==newsUrl)
      throw Error("Norrtälje warm-pool notice no longer advertised; review reopening status");
    return parseNorrtaljeWarmPoolNotice(landing,await fetchOfficial(newsUrl));
  });
  // An absent or changed article does not prove a reopening. Retain the
  // explicitly dated last-known notice, without renewing any other proof.
  section.notices=[...(section.notices??[]).filter(n=>!own(n)),...((current??previous)?[current??previous]:[])];
}
