import {createHash} from "node:crypto";
import {load} from "cheerio";
import {finnishTicketArticle} from "./fi-ticket-articles.mjs";

const website="https://www.vaaramaa.com/";
const url="https://holvi.com/shop/arajarvenmaja/";
const ownerDigest="4183cbb0f36dafa56299f32e38868845edb2e15ae2749521c64bf2604ca85a64";
const ownerCopy="HINNASTO kaudelle 3.1.-31.3.2027: Avantokausikortti sisältää 26 saunakertaa! Avantokausikortti 125€/henkilö, eli alle 5€/kerta Akaan kaupungin työntekijöille 75€/henkilö Eläkeläisille 75€/henkilö Kertalippu 8€/henkilö Kertalippu koko perheelle 12€/perhe Yksityinen saunavuoro itse lämmittäen 50€/2h Osta avantouinnin kausikortti tästä!";
const ids=["0a42f7b98e51818376f636ea19ec2e73","ff3272cf854f174da6931d6c7c955275","0d6e262696b48d6bad6a7eda31c7ee09",
 "8daeb76481d8c233dcf07a64c54c3ab9","5b1e62416c62133eff11945490cc1fe5","31a6be81c8beb4cd57d27e18f79c0088","f1edb0f2045fb1e0dc0329ba470403d6"];
const shopDigest="db8b941e552be8060ef3f007c75894d2095883b1dded4e829e74abaed19552c6";
const norm=value=>value.normalize("NFC").replace(/\s+/gu," ").trim();
const obscured=(el,$)=>el.closest("[hidden],[inert],[aria-hidden=true i],[aria-disabled=true i],s,del,strike,template").length||
 el.parents("[style]").addBack("[style]").toArray().some(n=>/(?:display\s*:\s*none|visibility\s*:\s*hidden|line-through)/iu.test($(n).attr("style")??""));

// The product descriptions still contain the old word "syyskauden", but the
// selected 2027 spring dates/26 admissions and explicit owner announcement
// agree. Check both publishers, not an isolated mention or gift-card price.
export function arajarviSpringProof(shop,owner){
 const $=load(shop);
 if($("head title").length!==1||norm($("head title").text())!=="Arajärven Maja"||
    $("h1").length!==1||norm($("h1").text())!=="Arajärven Maja"||obscured($("h1"),$)||
    $("head base[href],meta[http-equiv=refresh i]").length)return false;
 const values=[];
 for(const id of ids){
  const card=$('a[href="/shop/arajarvenmaja/product/'+id+'/"]');
  if(card.length!==1||!card.is(".product-tile__link")||!card.parent().is("article")||
    obscured(card,$)||card.find("[hidden],[inert],[aria-hidden=true i],s,del,strike").length||
    /(?:sold-out|unavailable|out-of-stock)/iu.test(card.parent().attr("class")??""))return false;
  values.push([id,norm(card.text())]);
 }
 if(createHash("sha256").update(JSON.stringify(values)).digest("hex")!==shopDigest)return false;
 const proof=finnishTicketArticle(owner,website),p=load(owner);
 const link=p('a[href="'+url+'"]').filter((i,n)=>norm(p(n).text())==="Osta avantouinnin kausikortti tästä!");
 return proof.canonical===website&&proof.title==="Vaara & Maa | Nolla Cabins Akaa"&&proof.digest===ownerDigest&&
  proof.text.includes(ownerCopy)&&link.length===1&&!obscured(link,p);
}
const ordinary={title:"Kertamaksut",prices:["Kertalippu 8 €/henkilö","Kertalippu koko perheelle 12 €/perhe"],
 terms:["Alasauna avoinna itselämmitysperiaatteella ke ja su klo 14–20.","Maksu verkkokaupassa tai MobilePayllä."]};
const oldSeason={title:"Hinnasto kaudelle 7.10.–30.12.2026",prices:["Kertalippu 8 €/henkilö","Kertalippu koko perheelle 12 €/perhe","Avantokausikortti (25 saunakertaa) 125 €/henkilö","Avantokausikortti eläkeläisille 75 €/henkilö"],terms:["Hinnasto kaudelle 7.10.–30.12.2026; tarkista hinnat ennen vuotta 2027.","Alasauna avoinna itselämmitysperiaatteella ke ja su klo 14–20.","Maksu verkkokaupassa tai MobilePayllä."]};
export const arajarvi2027SpringPass={
 section:"fi-arajarven-sauna-akaa",owner:"Arajärven sauna",operator:"Vaara & Maa",code:"020",
 name:"Arajärven sauna",website,address:null,environment:"indoor",url,checkedAt:"2027-01-01T01:03:43.902Z",
 from:"2027-01-03",through:"2027-03-31",
 supplementalAdmission:{url:website,offers:[ordinary]},
 alternateSupplementalAdmissions:[{url:website,offers:[oldSeason]}],
 offers:[
  {title:"Avantokauden sarjakortit 3.1.–31.3.2027",scope:"26 saunakertaa Arajärven Majan avantosaunassa",
   prices:["Kausikortti 125 €/henkilö","Akaan kaupungin työntekijät 75 €/henkilö","Eläkeläiset 75 €/henkilö","Henkilökohtaisen kulkulätkän pantti 25 €"],
   terms:["Käyttö keskiviikkoisin ja sunnuntaisin klo 14–20. Pantillinen kulkulätkä on henkilökohtainen.",
    "Avantouimarit lämmittävät puusaunan ja kantavat pesuveden järvestä itse. Kertalippu erillinen."]},
  {title:"Yksityinen saunavuoro",scope:"Erikseen tilattava yksityinen itse lämmitettävä sauna",
   prices:["50 € / 2 tuntia"],terms:["Asiakas lämmittää saunan ja kantaa pesuveden järvestä. Ei yleisövuoron kertalippu."]},
 ],
 async read({url:address,html,readPage,canStartSource}){
  if(address!==url||typeof html!=="string"||!canStartSource())throw Error("Arajärvi spring source unavailable");
  return {shop:html,owner:await readPage(website)};
 },
 verify({shop,owner}){return typeof shop==="string"&&typeof owner==="string"&&arajarviSpringProof(shop,owner);},
};
