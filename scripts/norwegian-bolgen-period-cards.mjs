import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

export const bolgenPeriodCardsUrl="https://bolgenbad.no/medlemsabonnement/";
const shop="https://bolgenbad.goactivebooking.com/buy-subscription?";
const api="https://bolgenbad.brpsystems.com/brponline/api/ver3/";
const owner={id:1,name:"Bølgen Bad & Aktivitetssenter",companyNameForInvoice:"Frogn Kommune",location:"NO"};
const senior="Honnør: fra dato du fyller 67 år, personer med norsk uføretrygd, blinde og døvblinde (krever legitimasjon, samt dokumentasjon)";
const adult="Voksen: fra og med dato du fyller 20 år til og med 66 år";
const oneYear="- Gyldig i ett år fra kjøpsdato - Ubegrenset tilgang til badet i hele åpningstiden ";
const thirty="- Gyldig i 30 dager fra kjøpsdato - Ubegrenset tilgang i badet i hele åpningstiden ";
export const bolgenPeriodSpecs=[
  {id:44,title:"Årskort",link:"Kjøp årskort HER",products:[
    [137,"'Årskort bad HONNØR","Årskort i badet, HONNØR "+oneYear+senior,411000,true],
    [142,"'Årskort bad VOKSEN","Årskort i badet med, VOKSEN "+oneYear+adult,488000,true],
  ]},
  {id:43,title:"Månedskort",link:"Kjøp 30-dagers kort HER",products:[
    [2931,"'30-dagerskort bad HONNØR","30-dagers kort i badet, HONNØR "+thirty+senior,74000,false],
    [2929,"'30-dagerskort bad VOKSEN","30-dagers kort i badet, VOKSEN "+thirty+adult,77000,false],
  ]},
  {id:54,title:"7-dagers kort",link:"Kjøp 7-dagers kort HER",products:[
    [2951,"'7-dagerskort bad U/S/V/H","7-dagers kort i badet, UNGDOM, STUDENT, VOKSEN OG HONNØR - Gyldig i 7 dager fra kjøpsdato - Ubegrenset tilgang i badet i hele åpningstiden For alle fra og med 15 år.",39000,true],
  ]},
];
export const bolgenPeriodCategoryUrl=id=>api+"webcategories/"+id+"?allowMultipleCompaniesAndBusinessUnits=true";
export const bolgenPeriodProductsUrl=id=>api+"products/subscriptions?businessUnit=1&webCategory="+id;
const normal=s=>s.normalize("NFC").replace(/\s+/gu," ").trim();
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],s,strike,del,template,script,noscript";
const fail=()=>{throw Error("Changed Bølgen exact public period-card catalogue");};
const terms=[
  "Disse produktene kan kjøpes hhv. til badeanlegget, til treningssenteret eller en kombinasjon av disse (både bad og trening), med eller uten gruppetimer.",
  "Periodekort er gyldige fra den dagen det kjøpes og for den tidsperioden det er kjøpt for.",
  "Periodekort er personlige og kan ikke deles med andre.",
  "Kortene er ikke refunderbare.",
];

// The operator links three exact anonymous GoActive categories; each is
// publicly rendered before any checkout by GET products/subscriptions.
// Only the named adult/senior bath-only products are priced. Young age
// bands differ between website and catalogue and are not generalized.
export function bolgenPeriodCardProjection(html,categories,inventories){
  const $=load(html),a=nordicPageFingerprint(html,bolgenPeriodCardsUrl);
  if(a.canonical!==bolgenPeriodCardsUrl||a.title!=="Medlemsabonnement | Bølgen bad & aktivitetssenter"||
    !same(a.headings,["Bli medlem!","Velg medlemsabonnement LES all info før du klikker på ønsket abonnement"])||
    $("base,meta[http-equiv=refresh i]").length||!terms.every(t=>a.text.includes(t))||
    !Array.isArray(categories)||categories.length!==3||!Array.isArray(inventories)||inventories.length!==3)fail();
  const values=bolgenPeriodSpecs.map((group,i)=>{
    const target=shop+"web-category="+group.id+"&facility=1";
    const links=$("a[href]").filter((_,n)=>$(n).attr("href")===target&&normal($(n).text())===group.link);
    const category=categories[i],inventory=inventories[i];
    if(links.length!==1||links.closest(hidden).length||links.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test($(n).attr("style")??""))||
      category?.id!==group.id||category.name!==group.title||category.type!=="PRODUCT"||
      !Array.isArray(inventory)||!inventory.length||inventory.length>50)fail();
    const products=group.products.map(([id,name,proof,amount,member])=>{
      const matches=inventory.filter(v=>v?.id===id||v?.name===name),v=matches[0];
      if(matches.length!==1||v.id!==id||v.name!==name||v.allowedToOrder!==true||v.debitMethod!=="MANUAL_DEBIT"||
        v.givesMembership!==member||v.userType!=="SINGLE_USER"||
        v.businessUnits?.length!==1||!Object.entries(owner).every(([k,val])=>v.businessUnits[0]?.[k]===val)||
        v.priceWithInterval?.interval!==null||v.priceWithInterval?.price?.amount!==amount||v.priceWithInterval?.price?.currency!=="NOK"||
        v.applicableCustomerTypes?.length!==1||v.applicableCustomerTypes[0].customerType?.id!==1||v.applicableCustomerTypes[0].customerType?.name!=="Ordinær"||
        v.applicableCustomerTypes[0].price?.amount!==amount||v.applicableCustomerTypes[0].price?.currency!=="NOK"||
        typeof v.description!=="string"||v.description.length>2000)fail();
      const p=load(v.description);
      if(p(hidden).length||p("[style]").toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test(p(n).attr("style")??""))||normal(p("body").text())!==proof)fail();
      return [id,name,proof,amount,member];
    });
    return [group.id,group.title,target,products];
  });
  return Buffer.from(JSON.stringify([bolgenPeriodCardsUrl,owner,terms,values]));
}
export async function readBolgenPeriodCards(url,fetchImpl=globalThis.fetch){
  if(url!==bolgenPeriodCardsUrl)fail();
  const targets=[url,...bolgenPeriodSpecs.map(g=>bolgenPeriodCategoryUrl(g.id)),...bolgenPeriodSpecs.map(g=>bolgenPeriodProductsUrl(g.id))];
  const values=await Promise.all(targets.map(async(u,i)=>{
    const r=await fetchSourceResponse(u,{headers:{accept:i?"application/json":"text/html"},redirect:"error",signal:AbortSignal.timeout(12000)},fetchImpl);
    if(r.status!==200||r.url!==u||r.redirected||r.headers.has("refresh")||
      !(i?/^application\/json\b/iu:/^text\/html\b/iu).test(r.headers.get("content-type")??"")){
      await r.body?.cancel();fail();
    }
    const text=await readSourceResponse(r,"text");
    return i?JSON.parse(text):text;
  }));
  return bolgenPeriodCardProjection(values[0],values.slice(1,4),values.slice(4));
}
