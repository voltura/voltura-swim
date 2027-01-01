import {createHash} from "node:crypto";
import {load} from "cheerio";

const url="https://kivitasku.com/yleisosauna/";
const ids=["420963f","47e4e8c","fdd52ef","375a759","60cbe63","69d2a77"];
const scopeDigest="20c4433733169f4d891d5f81b7267d028a5554d5290b5d83226320a33c838029";
const norm=text=>text.normalize("NFC").replace(/\s+/gu," ").trim();
const title="Yleisösauna Muuramessa – aito savusaunaelämys Haikusaunassa";
const hidden=(node,$)=>node.closest("[hidden],[inert],[aria-hidden=true i],s,del,strike").length||
  node.parents("[style]").addBack("[style]").toArray().some(el=>/(?:display\s*:\s*none|visibility\s*:\s*hidden|line-through)/iu.test($(el).attr("style")??""));

// The exact published tariff and season are stable on the operator page,
// independently corroborated by the organiser's Jan 2, Feb 6 and May 1
// events on the regional calendar. The next-session announcement rotates;
// continue to require its quoted ordinary price to agree. Do not copy
// the payment-account widget into any fixture or data.
export function haikusauna2027Price(html){
  const $=load(html),canonical=$("head link[rel~=canonical i]");
  if(canonical.length!==1||canonical.attr("href")!==url||
    $("head title").length!==1||norm($("head title").text())!==title+" - Kivitasku"||
    $("body.page-id-4293").length!==1||$("h1.page-title").length!==1||norm($("h1.page-title").text())!==title||
    $("head base[href],head meta[http-equiv=refresh i]").length)return false;
  const nodes=ids.map(id=>$('[data-id="'+id+'"]'));
  if(nodes.some(node=>node.length!==1||hidden(node,$)||
    node.parent().get(0)!==nodes[0].parent().get(0)))return false;
  const positions=nodes.map(node=>node.index());
  if(positions.some((n,i)=>i>0&&n<=positions[i-1]))return false;
  const values=ids.map((id,i)=>[id,norm(nodes[i].text())]);
  if(createHash("sha256").update(JSON.stringify(values)).digest("hex")!==scopeDigest)return false;
  const next=$('[data-id="4287f97"]');
  if(next.length!==1||next.parent().get(0)!==nodes[0].parent().get(0)||hidden(next,$))return false;
  const quotes=norm(next.text()).match(/SAUNAMAKSU\s*\d+(?:[,.]\d+)?\s*€|Sauna fee\s*\d+(?:[,.]\d+)?\s*€/gu);
  return values[2][1]==="Saunamaksu 20€ / henkilö Lapset alle 12 vuotta: 9€ Alle 4-vuotiaat maksutta"&&
    values[3][1]==="Maksutavat tilisiirto, käteinen ja mobilepay."&&
    ["Yleisösaunavuorot talvella ja keväällä 2027","Tammikuu la 2.1","Helmikuu la 6.2","Maaliskuu la 6.3","Huhtikuu la 3.4","Toukokuu Vappusauna la 1.5"].every(t=>values[4][1].includes(t))&&
    quotes?.length===2&&quotes[0]==="SAUNAMAKSU 20€"&&quotes[1]==="Sauna fee 20 €";
}

export const haikusauna2027Ticket={
  section:"fi-haikusauna-muurame",owner:"Haikusauna",operator:"Kivitasku Muurame ky",code:"500",
  name:"Haikusauna",website:"https://kivitasku.com/haikusauna/yleisosauna/",
  address:"Kivitaskuntie 48, 40950 Muurame",environment:"mixed",
  previousUrl:"https://kivitasku.com/haikusauna/yleisosauna/",
  url,checkedAt:"2027-01-01T00:16:44.121Z",from:"2027-01-01",through:"2027-05-01",
  verify:haikusauna2027Price,
  offers:[{title:"Saunamaksu",prices:["18 €/henkilö","Alle 12-vuotiaat 9 €","Alle 4-vuotiaat maksutta"],terms:["Yleisövuoro kerran kuussa; tarkista päivä operaattorin sivulta."]}],
  updated:[{title:"Yleisösaunan hinnat, talvi ja kevät 2027",scope:"Kuukauden ensimmäisen lauantain avoin sekavuoro",prices:[
    "20 € / henkilö","Lapset alle 12 vuotta 9 €","Alle 4-vuotiaat maksutta",
  ],terms:[
    "Yleisövuorot 2.1., 6.2., 6.3., 3.4. ja 1.5.2027 klo 17–21; tarkista mahdolliset muutokset järjestäjältä.",
    "Uimapuku pakollinen sekavuorossa, oma pyyhe mukaan. Ennakkovarausta ei tarvita, paikat saapumisjärjestyksessä.",
    "Maksutavat tilisiirto, käteinen ja MobilePay. Avanto tammi–helmikuussa, maaliskuussa vain sään salliessa.",
  ]}],
};
