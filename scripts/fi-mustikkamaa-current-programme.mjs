import {load} from "cheerio";
import {saunaHours,saunaDocument} from "./fi-sauna-hours.mjs";
import {finnishTicketArticle} from "./fi-ticket-articles.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
export const mustikkamaa={
  id:"fi-laguuni-mustikkamaa-talviuintipaikka",name:"Laguuni Mustikkamaa – talviuintipaikka",code:"091",environment:"outdoor",
  operator:"Laguuni",address:"Mustikkamaantie 8, 00570 Helsinki",point:[60.18275024941293,24.993462914475533],
  facts:"https://api.lipas.fi/v2/sports-sites/610647",website:"https://laguuniin.fi/mustikkamaa/",
  url:"https://laguuniin.fi/yhteystiedot-aukioloajat/",proof:"78ef5e05bdae5d9e3b0c70e84dae9dc6bb28ba1f4a6c2e65c56dfefadbffb2c3",
  supplement:{url:"https://laguuniin.fi/talviuinti-avanto/",proof:"996c02547b06f5ea13b6e70344791368414f25ab523fa549ef286c159f920106"},
  prior:"f6a4580133e485c2308cbfaeb9e476f2b2857e8675a476cffc5ca63296a08895",through:"2027-04-11",
  sessions:[
    {label:"Mustikkamaan talviuinti kausikortilla",times:Array(7).fill("6-21/seasonPass").join(" "),waterOpen:true,
      notes:["Talviuinti ja pukuhuoneet itsenäisesti joka päivä klo 6–21 talviuinnin kausikortilla. Julkaistu talvikausi 11.10.2026–11.4.2027. Tämän kohteen talviuintituote ei sisällä Keilaniemen saunoja."]},
    {label:"Mustikkamaan talviuinnin kertakäynti",times:"? ? ? ? ? ? ?",waterOpen:true,
      notes:["Kauden aloitustiedotteessa mainitaan talviuinnin kertakäynnit. Nykyisessä verkkokaupan tuotelistassa kertakäyntiä ei ole näkyvissä; varmista saatavuus, hinta ja aika Laguunilta."]},
  ],
  normal:["2026-12-31","2027-01-01","2027-01-06","2027-03-26","2027-03-27","2027-03-28","2027-03-29"],
};
const blog="https://laguuniin.fi/talvikausi-2026-2027-laguunilla-on-alkanut/";
export const mustikkamaaShop="https://shop.laguuniin.fi/fi_FI/talvi/talviuinnin-kausikortit-ja-kertakaynnit";
export const mustikkamaaShopData="https://shop.laguuniin.fi/api/laguuni/fi_FI/linkedcontent/534.json";
const productRows=data=>data?.categories?.flatMap(c=>c.products??[])??[];
function verifySeasonProducts(products,items,message="Mustikkamaa season-card offer needs review"){
  for(const [id,name,canonical,price,scope] of items){
    const hits=products.filter(row=>row.product?.id===id);
    const row=hits[0],p=row?.product;
    if(hits.length!==1||p.name!==name||p.canonical!==canonical||p.price!==price||p.currency!=="EUR"||
      row.deleted!=="0"||row.archived!=="0"||!row.enable_catalog?.split(";").includes("fi_FI")||
      p.hide_pricing!=="0"||p.hide_price_in_lists!=="0"||p.multiple_prices!=="0"||!scope.test(load(p.description??"").text()))
      throw Error(message);
  }
}
export function verifyMustikkamaaShop(data,checkedAt){
  const products=productRows(data);
  const items=[
    ["465","Talviuinnin kausikortti 26/27 - Mustikkamaa","talviuinnin-kausikortti-mustikkamaa","99",/Itsenäinen pääsy Mustikkamaan Laguunin talviuntipaikalle ja kevyesti lämmitettyihin pukuhuoneisiin/u],
    ["466","Talviuinnin kausikortti 26/27 - Keilis & Mustikkamaa","talviuinnin-kausikortti-keilis-mustikkamaa","120",/sekä Keilaniemen että Mustikkaman Laguunin talviuintipaikoille ja pukuhuoneisiin/u],
  ];
  verifySeasonProducts(products,items);
  if(products.some(row=>/kertakäynti talviuintiin/i.test(row.product?.name??"")))throw Error("Mustikkamaa public single ticket catalogue changed");
  return {title:"Talviuintikausi 11.10.2026–11.4.2027",
    prices:["Mustikkamaan kausikortti 99 €","Keilaniemi ja Mustikkamaa yhdistelmäkausikortti 120 €"],
    terms:["Kausikortilla itsenäinen pääsy Mustikkamaan talviuintiin ja lämmitettyihin pukutiloihin. Kertakäyntejä mainitaan tiedotteessa, mutta nykyisestä verkkokauppalistasta ei ole vahvistettu kertalipun saatavuutta eikä hintaa."],url:mustikkamaaShop,checkedAt};
}
export function verifyKeilisShop(data){
  verifySeasonProducts(productRows(data),[
    ["464","Talviuinnin kausikortti 26/27 - Keilis ","talviuinnin-kausikortti-keilis","109",/Nauti itsenäisestä pääsystä keilaniemen Laguunin talviuintipaikalle ja kevyesti lämmitettyihin pukuhuoneisiin/u],
    ["466","Talviuinnin kausikortti 26/27 - Keilis & Mustikkamaa","talviuinnin-kausikortti-keilis-mustikkamaa","120",/sekä Keilaniemen että Mustikkaman Laguunin talviuintipaikoille ja pukuhuoneisiin/u],
  ],"Keilaniemi season-card offer needs review");
  return true;
}
export function mustikkamaaCurrentPool(proofs={}){
  const spec={...mustikkamaa,proof:proofs.main??mustikkamaa.proof,supplement:{...mustikkamaa.supplement,proof:proofs.winter??mustikkamaa.supplement.proof}};
  const base=saunaHours(spec);
  return {...base,reviewedFrom:"2026-12-31",sharedOrdinaryUrls:[spec.url,spec.supplement.url],
    matches(f,s){return base.matches(f,s)&&f.operator===mustikkamaa.operator&&s.address===mustikkamaa.address&&
      s.sources?.facts?.url===mustikkamaa.facts&&s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-mustikkamaa.point[i])<0.000001);},
    async readPages({fetchImpl=fetch,canStartSource,priorPage,readSharedPage}){
      const read=async u=>{const cache=await priorPage?.(u);if(typeof cache==="string")return cache;if(!canStartSource())throw Error("Mustikkamaa check deferred");
        return readSharedPage&&[spec.url,spec.supplement.url].includes(u)?readSharedPage(u):fetchNordicSource(u,{fetchImpl});};
      const h=await read(spec.url),winter=await read(spec.supplement.url),venue=await read(spec.website),announcement=await read(blog);
      return [h,{winter,venue,announcement}];
    },
    parse(html,source,id,extra){
      if(saunaDocument(extra?.venue??"").digest!==(proofs.venue??"ed366b9d16b3173000984f5e6c45aaa61c11655a1fbf356ac68deac8dda4b082")||
         saunaDocument(extra?.announcement??"").digest!==(proofs.blog??"ffd69b122a65fd7c573352a0f0e9aaddb3df693cf59ffe343958e557046e91a7"))
        throw Error("Mustikkamaa venue or seasonal access announcement needs review");
      return base.parse(html,source,id,extra.winter);
    },
  };
}

// Current public season-card catalogue independently verified 2027-01-01.
// This restores the exact historical Mustikkamaa receipt; the Keilaniemi
// product and public hours remain independent.
const mustikkamaaPriceProofAt="2027-01-01T12:36:38.896Z";
const mustikkamaaPriceProofDigest="97faec833eb117fb832e0f89b19db35b2a7409d4b5cbd50cbc68d64976477cb0";
const mustikkamaaWinterProofDigest="b620e9de1dbf55c9a3355bab4a508f228ef9c996ffe9227438ec0dd4445f148d";
export const mustikkamaaCurrentTicket={
  section:mustikkamaa.id,owner:mustikkamaa.name,operator:mustikkamaa.operator,code:mustikkamaa.code,
  name:mustikkamaa.name,website:mustikkamaa.website,address:mustikkamaa.address,environment:mustikkamaa.environment,
  url:mustikkamaaShop,checkedAt:mustikkamaaPriceProofAt,through:mustikkamaa.through,
  offers:[{title:"Talviuintikausi 11.10.2026–11.4.2027",prices:["Mustikkamaan kausikortti 99 €","Keilaniemi ja Mustikkamaa yhdistelmäkausikortti 120 €"],
    terms:["Kausikortilla itsenäinen pääsy Mustikkamaan talviuintiin ja lämmitettyihin pukutiloihin. Kertakäyntejä mainitaan tiedotteessa, mutta nykyisestä verkkokauppalistasta ei ole vahvistettu kertalipun saatavuutta eikä hintaa."]}],
  async read({url,html,readPage,canStartSource}){
    if(url!==mustikkamaaShop||typeof html!=="string"||!canStartSource())throw Error("Unconfirmed Mustikkamaa shop");
    const shop=finnishTicketArticle(html,url);
    const winter=finnishTicketArticle(await readPage(mustikkamaa.supplement.url),mustikkamaa.supplement.url);
    if(!canStartSource())throw Error("Mustikkamaa shop check deferred");
    return {shop,winter,data:JSON.parse(await readPage(mustikkamaaShopData))};
  },
  verify({shop,winter,data},checkedAt){
    if(shop?.digest!==mustikkamaaPriceProofDigest||winter?.digest!==mustikkamaaWinterProofDigest||
       !winter.text.includes("Keilaniemessä klo 6–22 ja Mustikkamaalla klo 6–21"))return false;
    const {title,prices,terms}=verifyMustikkamaaShop(data,checkedAt);
    const expected=mustikkamaaCurrentTicket.offers[0];
    return title===expected.title&&JSON.stringify(prices)===JSON.stringify(expected.prices)&&JSON.stringify(terms)===JSON.stringify(expected.terms);
  },
};
