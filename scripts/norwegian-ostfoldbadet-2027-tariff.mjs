import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

export const ostfoldbadet2027TariffUrl="https://ostfoldbadet.no/info/priser/";
const title="Våre priser | Rimelig inngang til badeland | Østfoldbadet";
const year="Priser 2027";
export const ostfoldbadet2027Rows=[
  [
    ["","Hverdag","Helg/ferie","10 klipp","25 klipp","52 klipp"],
    ["Voksen","221","256","1 989","4 696","8 044"],
    ["Ungdom/ honnør","188","211","1 692","3 995","6 843"],
    ["Barn (2-12 år)","170","195","1 530","3 613","6 188"],
    ["Familie (2 voksne+ 2 barn)","754","856","","",""],
  ],
  [
    ["","BAD (Mnd.pris)","BAD (Årspris)"],
    ["Voksen","683","7 365"],
    ["Ungdom/ honnør","601","6 474"],
    ["Familie","1 660","15 879"],
    ["Barn (2-12 år)","526","5 670"],
  ],
];
const terms=["Ordinære klippekort har 2 års varighet fra kjøpsdato","Årskort er personlig og kan ikke lånes ut til andre","KONTANT – gjelder i et år fra kjøpsdatoen"];
const normal=s=>s.normalize("NFC").replace(/\s+/gu," ").trim();
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hidden=($,n)=>$(n).closest("[hidden],[inert],[disabled],[aria-hidden=true i],s,strike,del,template").length||
  [n,...$(n).parents().toArray()].some(x=>/(?:display\s*:\s*none|visibility\s*:\s*hidden|line-through)/iu.test($(x).attr("style")??""));
const fail=()=>{throw Error("Changed Østfoldbadet exact 2027 tariff");};

// The operator explicitly labels the tariff's applicable year in the
// footer price link. Verify that label before projecting the public rows,
// rather than re-dating the otherwise identical 2026 table.
export function ostfoldbadet2027TariffProjection(html){
  const $=load(html),a=nordicPageFingerprint(html,ostfoldbadet2027TariffUrl);
  const links=$('footer a[href="https://ostfoldbadet.no/info/priser"]'),tables=$("table");
  if(a.canonical!==ostfoldbadet2027TariffUrl||a.title!==title||links.length!==1||hidden($,links[0])||normal(links.text())!==year||
    $("base,meta[http-equiv=refresh i]").length||tables.length!==2||!terms.every(t=>a.text.split(t).length===2))fail();
  const actual=tables.toArray().map((table,index)=>{
    const t=$(table);
    if(hidden($,table)||t.find("thead").length!==1||t.find("thead tr").length!==1||t.find("tbody").length!==1||t.find("tbody tr").length!==4)fail();
    const rows=t.find("tr").toArray().map(tr=>$(tr).children("th,td").toArray().map(n=>{
      const c=$(n);if(hidden($,n)||c.find("[hidden],[inert],[aria-hidden=true i],s,strike,del,template").length||
        c.find("[style]").toArray().some(x=>hidden($,x))||c.attr("colspan")||c.attr("rowspan"))fail();
      return normal(c.text());
    }));
    if(!same(rows,ostfoldbadet2027Rows[index]))fail();
    return rows;
  });
  return Buffer.from(JSON.stringify([ostfoldbadet2027TariffUrl,title,year,actual,terms]));
}
export async function readOstfoldbadet2027Tariff(url,fetchImpl=globalThis.fetch){
  if(url!==ostfoldbadet2027TariffUrl)fail();
  const r=await fetchSourceResponse(url,{headers:{accept:"text/html"},redirect:"error",signal:AbortSignal.timeout(10000)},fetchImpl);
  if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||!/^text\/html\b/iu.test(r.headers.get("content-type")??"")){
    await r.body?.cancel();fail();
  }
  return ostfoldbadet2027TariffProjection(await readSourceResponse(r,"text"));
}
