import {createHash} from "node:crypto";
import {load} from "cheerio";

export const holmestrandTourismUrl="https://visitvestfold.com/no/aktivitet/holmestrand-svommehall";
const canonical=holmestrandTourismUrl+"/",name="Holmestrand svømmehall";
const title=name+" - Visit Vestfold",address="Vesthøyveien 7A";
const norm=s=>s.normalize("NFC").replace(/\s+/gu," ").trim();
const hidden=e=>e.is("[hidden],[inert],[aria-hidden=true i],s,del,strike")||/display\s*:\s*none|visibility\s*:\s*hidden|line-through/iu.test(e.attr("style")??"");
export function holmestrandTourismFingerprint(html,url){
  if(url!==holmestrandTourismUrl||typeof html!=="string"||html.length>2_000_000)throw Error("Wrong Holmestrand tourism source");
  const $=load(html),titles=$("title"),canonicals=$("link[rel=canonical]"),main=$("main");
  if(titles.length!==1||norm(titles.text())!==title||canonicals.length!==1||
    canonicals.attr("href")!==canonical||main.length!==1||$("base,meta[http-equiv=refresh i]").length)throw Error("Changed Holmestrand article identity");
  const hero=main.find(".single-location > .location-hero > .hero-section > .text-content > .inner");
  const heading=hero.children("h1"),paragraph=hero.children("p");
  const visible=node=>node.length===1&&!hidden(node)&&!node.parents().toArray().some(e=>hidden($(e)));
  if(!visible(hero)||!visible(heading)||!visible(paragraph)||norm(heading.text())!==name)throw Error("Changed or hidden Holmestrand article");
  const records=[];
  for(const node of $('script[type="application/ld+json"]').toArray()){
    const data=JSON.parse($(node).text());
    for(const entry of data["@graph"]??[data])if(entry["@type"]==="TouristAttraction"&&entry.name===name)records.push(entry);
  }
  if(records.length!==1)throw Error("Ambiguous Holmestrand destination metadata");
  const r=records[0],a=r.address,proof=norm(paragraph.text());
  if(r.url!==canonical||a?.streetAddress!==address||a?.postalCode!=="3080"||a?.addressLocality!=="Holmestrand"||a?.addressCountry!=="NO"||
    norm(r.description??"")!==proof||paragraph.find("[hidden],[inert],[aria-hidden=true i],s,del,strike").length||
    paragraph.find("[style]").toArray().some(e=>hidden($(e))))throw Error("Changed Holmestrand destination or description");
  return {canonical,title,headings:[name],text:proof,
    digest:createHash("sha256").update(JSON.stringify([url,canonical,title,name,address,proof])).digest("hex")};
}
