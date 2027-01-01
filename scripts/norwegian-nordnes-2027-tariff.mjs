import {load} from "cheerio";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

const plan="https://pub.framsikt.net/2027/bergen/bm-2027-kortversjon__hop27-20";
export const nordnes2027TariffUrl=plan+"#/generic/summary/feesmanagemant?scrollTo=t-89";
export const nordnesAdoptionUrl="https://www.bergen.kommune.no/hvaskjer/samfunn/bybudsjett-2027-og-okonomisk-handlingsplan-pa-plass";
const title=["Kortversjon av Handlings- og økonomiplan 2027-2030","Budsjett 2027","Oppdatert tallgrunnlag etter Bystyrets vedtak"];
const adoption="Kortversjonen er nå oppdatert med byrådets innstilling, tilleggsinnstilling, budsjettavtalen og bystyrets vedtak.";
const heading="Bybudsjett 2027 og økonomisk handlingsplan på plass";
const columns=["Gebyr","Enhet","Sats 2026","Sats 2027","Endring i kr","Endring i %","Merknad"];
export const nordnes2027TariffTables=[
  {section:"t-89",label:"Nordnes sjøbad (vintersesong)",table:"feemangementcitylevel-197--1",
    rows:[
      ["Enkeltbillett","","95","105","10","11%","Barn 0-3 år gratis"],
      ["Sesongkort (januar- april)","","1 100","1 200","100","9%",""],
      ["Sesongkort (oktober til desember)","","950","1 000","50","5%",""],
    ]},
  {section:"t-86",label:"Nordnes sjøbad (sommersesong)",table:"feemangementcitylevel-174--1",
    rows:[
      ["Enkeltbillett barn (f.o.m 4 år t.o.m 12 år)","Pris pr. billett","45","50","5","11%",""],
      ["Enkeltbillett ungdom (f.o.m 13 år t.o.m 19 år) / honnør","Pris pr. billett","65","70","5","8%",""],
      ["Enkeltbillett voksne","Pris pr. billett","130","140","10","8%",""],
      ["Familiebillett ( 2 v + 2 barn)","Pris pr. familiebillett","300","320","20","7%",""],
      ["Klippekort barn (12 klipp)","Pris pr. klippekort","405","500","95","23%",""],
      ["Klippekort ungdom / honnør (12 klipp)","Pris pr. klippekort","585","700","115","20%",""],
      ["Klippekort voksne (12 klipp)","Pris pr. klippekort","1 170","1 400","230","20%",""],
      ["Sesongkort barn","Pris pr. sesong","585","600","15","3%",""],
      ["Sesongkort ungdom / honnør","Pris pr. sesong","845","880","35","4%",""],
      ["Sesongkort voksne","Pris pr. sesong","1 690","1 750","60","4%",""],
    ]},
];
const normal=value=>value.normalize("NFC").replace(/\s+/gu," ").trim();
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hidden=($,n)=>$(n).closest("[hidden],[inert],[aria-hidden=true i],s,strike,del,template").length||
  [n,...$(n).parents().toArray()].some(x=>/(?:display\s*:\s*none|visibility\s*:\s*hidden|line-through)/iu.test($(x).attr("style")??""));
const fail=()=>{throw Error("Nordnes final adopted summer/winter tariff changed");};

// The December 18 official news explicitly links the edition updated after
// the council's December 16 adopted decision. Only the two named Nordnes
// tariff tables are projected. Its own operator ticket page was still
// marked 2026; these figures are the adopted rates, not today's opening.
export function nordnes2027TariffProjection(municipal,planTitle,chapter,tables){
  const $=load(municipal),main=$("main"),h=main.find("h1");
  const link=main.find("a[href]").filter((_,n)=>$(n).attr("href")===plan+"#/"&&normal($(n).text())==="Kortversjonen av Handlings- og økonomiplan 2027-2030");
  if(main.length!==1||h.length!==1||hidden($,h[0])||normal(h.text())!==heading||link.length!==1||hidden($,link[0])||
    !normal(main.text()).includes("Bystyret har 16. desember vedtatt budsjett for Bergen kommune i 2027")||
    !normal(main.text()).includes(adoption)||$("base,meta[http-equiv=refresh i]").length)fail();
  return nordnesFinalEditionProjection(planTitle,chapter,tables);
}

// The municipal adoption announcement was independently verified at the
// reviewed observation. Its CDN intermittently delivers an empty client
// wrapper. The linked municipal publisher edition explicitly identifies
// itself as updated after the council decision; revalidation pins that
// edition, both exact named sections and every normalized tariff cell.
export function nordnesFinalEditionProjection(planTitle,chapter,tables){
  const c=load(chapter);
  if(!same([planTitle?.documentTitle1,planTitle?.documentTitle2,planTitle?.documentTitle3],title)||
    c("base,meta[http-equiv=refresh i]").length||!Array.isArray(tables)||tables.length!==2)fail();
  const values=nordnes2027TariffTables.map((t,index)=>{
    const section=c("section").filter((_,n)=>c(n).attr("tooltiptext")===t.label);
    const ref=section.find("div[type=table][dataid]"),table=tables[index];
    if(section.length!==1||section.attr("id")!==t.section||hidden(c,section[0])||
      section.find("[role=heading]").filter((_,n)=>normal(c(n).text())===t.label).length!==1||
      ref.length!==1||hidden(c,ref[0])||ref.attr("dataid")!=="/summary/feesmanagemant/"+t.table||
      table?.caption!=="Gebyrliste"||table?.tableName!==t.table||table?.type!=="table"||
      !same(table?.column?.map(x=>[x.title,x.field]),columns.map((x,i)=>[x,"column"+i]))||
      !Array.isArray(table?.data)||table.data.length!==t.rows.length)fail();
    const rows=table.data.map(row=>columns.map((_,i)=>{
      const cell=row?.["column"+i];if(typeof cell!=="string"||cell.length>2000)fail();
      const p=load(cell,null,false),span=p.root().children("span");
      if(span.length!==1||p.root().children().length!==1||span.children().length||hidden(p,span[0])||
        Object.keys(span[0].attribs).some(k=>k!=="class")||!/^content2 (?:left|right)$/u.test(span.attr("class")??""))fail();
      return normal(span.text());
    }));
    if(!same(rows,t.rows))fail();
    return [t.section,t.label,t.table,columns,rows];
  });
  return Buffer.from(JSON.stringify([nordnes2027TariffUrl,nordnesAdoptionUrl,heading,adoption,title,values]));
}
export async function readNordnes2027Tariff(url,fetchImpl=globalThis.fetch){
  if(url!==nordnes2027TariffUrl)fail();
  const targets=[plan+"/content/data/title.json",plan+"/content/html/summary/feesmanagemant/content.html",
    ...nordnes2027TariffTables.map(t=>plan+"/content/data/summary/feesmanagemant/"+t.table+".json")];
  const values=await Promise.all(targets.map(async(u,i)=>{
    const json=i!==1;
    const headers={accept:json?"application/json":"text/html"};
    const r=await fetchSourceResponse(u,{redirect:"error",headers,signal:AbortSignal.timeout(12000)},fetchImpl);
    if(r.status!==200||r.url!==u||r.redirected||r.headers.has("refresh")||
      !(json?/^application\/json\b/iu:/^text\/html\b/iu).test(r.headers.get("content-type")??"")){
      await r.body?.cancel();fail();
    }
    const text=await readSourceResponse(r,"text");
    return json?JSON.parse(text):text;
  }));
  return nordnesFinalEditionProjection(values[0],values[1],values.slice(2));
}
