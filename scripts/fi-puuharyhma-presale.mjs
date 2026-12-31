import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
const url="https://tickets.puuhamaa.fi/";
const operatorUrl="https://www.puuhamaa.fi/hinnasto-ja-aukioloajat/hinnasto/";
const productsUrl=url+"api/products";
const checkedAt="2026-12-31T16:14:00Z";
const productRules=[
  {id:"10230432039836",name:"Kesän '27 pääsylippu",amount:"37500",end:"2027-08-14T12:00:00.000+02:00",phrase:"Liput ovat voimassa koko Puuhamaan kesäkauden 2027.",extra:"0-2-vuotiaat veloituksetta."},
  {id:"10230432039839",name:"Puuhamaan kesäkausikortti 2027",amount:"115000",end:"2027-08-01T23:59:00.000+02:00",phrase:"Puuhamaan kesäkausarilla pääset Puuhamaalle rajoituksetta kesäkauden 2027 ajan (kesä-elokuu).",extra:"Kausikortti on henkilökohtainen."},
  {id:"10230432039840",name:"Puuharyhmän kesäkausikortti '27",amount:"145000",end:"2027-08-01T23:59:00.000+02:00",phrase:"Kesäkausarilla pääset Puuhamaahan, Serenaan, Visulahteen ja Tropiclandiaan rajoituksetta kesäkauden 2027 ajan.",extra:"Puuhamaan verkkokaupasta ostetun kausikortin 1. käynti on tehtävä Puuhamaahan."},
];
function active(period,end,at){
  return period?.start==="2026-12-27T00:00:00.000+01:00"&&period.end===end&&
    period.sale_possible===true&&period.type==="STANDARD"&&period.sales_channel_code==="PUU_TSFR"&&
    Date.parse(at)>=Date.parse(period.start)&&Date.parse(at)+86400000<Date.parse(period.end);
}
export function puuharyhmaProof(text,at){
  if(typeof text!=="string"||text.length>100000)return false;
  const data=JSON.parse(text);
  if(!Array.isArray(data?.products)||data.products.length>12)return false;
  return productRules.every(rule=>{
    const candidates=data.products.filter(p=>p?.id===rule.id&&p.in_storefront===true&&p.state==="RUNNING");
    if(candidates.length!==1)return false;
    const [p]=candidates;
    if(p.name?.fi!==rule.name||typeof p.description?.fi!=="string"||
      !active(p.sale_periods,rule.end,at)||!Array.isArray(p.prices)||p.prices.length!==1)return false;
    const desc=load(p.description.fi).text().replace(/\s+/gu," ").trim();
    return desc.includes(rule.phrase)&&desc.includes(rule.extra)&&p.prices[0].amount===rule.amount&&
      p.prices[0].min_qty==="1"&&active(p.prices[0].sale_periods,rule.end,at)&&
      (rule.id!=="10230432039840"||desc.includes("Kausikortti on henkilökohtainen."));
  });
}
async function read({url:requested,html,checkedAt:at,ordinaryDownload,canStartSource,readPage,fetchImpl}){
  if(requested!==url||!ordinaryDownload||typeof readPage!=="function"||typeof fetchImpl!=="function"||
      !canStartSource()||html.length>200000)throw Error("Unexpected Puuhamaa public store");
  const shell=load(html);
  if(shell("title").text()!=="Puuhamaa"||shell('meta[http-equiv="refresh" i]').length)throw Error("Puuhamaa store identity changed");
  const $=load(await readPage(operatorUrl));
  if($("title").text()!=="Hinnasto - Puuhamaa"||!$('a[href="https://tickets.puuhamaa.fi/?lang=fi"]').length||!canStartSource())
    throw Error("Puuhamaa operator store link changed");
  const text=await fetchNordicSource(productsUrl,{retries:0,timeoutMs:8000,fetchImpl:async(target,options)=>{
    if(target!==productsUrl)throw Error("Unexpected Puuhamaa product endpoint");
    const r=await fetchImpl(target,options);
    if(r.url===productsUrl&&!r.redirected&&r.status===200&&!r.headers.has("refresh")&&
      r.headers.get("content-type")?.split(";")[0].toLowerCase().trim()==="application/json")return r;
    await r.body?.cancel();throw Error("Unexpected Puuhamaa catalogue response");
  }});
  if(!puuharyhmaProof(text,at))throw Error("Puuharyhma admission offers changed");
  return {at,verified:true};
}
const groupOffer={title:"Puuharyhmän 4 puiston kesäkausikortti 2027",scope:"Verkkokaupan ennakkomyynti, kesäkausi 2027",
  prices:["Henkilökohtainen kesäkausikortti 145 €"],
  terms:["Rajoittamattomat käynnit Puuhamaahan, Serenaan, Visulahteen ja Tropiclandiaan kesäkauden 2027 aikana niiden aukioloaikoina.",
    "Puuhamaan kaupasta ostetun kortin ensimmäinen käynti Puuhamaahan; kasvokuva tarvitaan. Kyseessä kesäkauden kortti, ei talvikauden pääsylippu."]};
const puuhaOffers=[
  {title:"Puuhamaan kesän 2027 päivälippu",scope:"Verkkokaupan ennakkomyynti, kesäkausi 2027",prices:["Päivälippu 37,50 €","0–2-vuotiaat veloituksetta"],terms:["Voimassa kesäkauden 2027 aikana puiston aukioloaikoina."]},
  {title:"Puuhamaan kesäkausikortti 2027",scope:"Verkkokaupan ennakkomyynti, kesäkausi 2027",prices:["Henkilökohtainen kausikortti 115 €"],terms:["Rajoittamaton pääsy kesäkaudella (kesä–elokuu), puiston aukioloaikoina. Kasvokuva tarvitaan."]},
  groupOffer,
];

const venues=[
  {
    "section": "fi-puuhamaan-vesipuisto",
    "owner": "Puuhamaan vesipuisto",
    "operator": "Puuharyhmä Oyj",
    "code": "165",
    "name": "Puuhamaan vesipuisto",
    "website": "https://www.puuhamaa.fi/",
    "address": "Vähikkäläntie 11, 12400 Tervakoski",
    "environment": "outdoor",
    "through": "2027-06-11",
    "supplementalAdmission": {
      "url": "https://www.puuhamaa.fi/en/prices-and-opening-hours/prices/",
      "offers": [
        {
          "title": "Hinnasto",
          "prices": [
            "Päivälippu 37,50 €",
            "0–2-vuotiaat maksutta",
            "FunTour (Puuhamaa + Serena) 54,50 €",
            "Puuhamaan kausikortti 115,00 €",
            "4 puiston kausikortti 142,50 €"
          ],
          "terms": [
            "Päivälippu sisältää vesipuiston; erillistä uintilippua ei ole."
          ]
        }
      ]
    }
  },
  {
    "section": "fi-visulahden-vesipuisto",
    "owner": "Visulahden vesipuisto",
    "operator": "Puuharyhmä Oyj",
    "code": "491",
    "name": "Visulahden vesipuisto",
    "website": "https://www.visulahti.fi/",
    "address": "Visulahdentie 1, 50180 Mikkeli",
    "environment": "outdoor",
    "through": "2027-06-06",
    "supplementalAdmission": {
      "url": "https://www.visulahti.fi/en/attractions-en/amusement-park-prices/",
      "offers": [
        {
          "title": "Hinnasto",
          "prices": [
            "All Inclusive -päivälippu 33 €",
            "0–2-vuotiaat maksutta",
            "Seniorilippu 24 €",
            "Iltalippu (1.–31.7. klo 15–) 26 €",
            "Visulahden kausikortti 109 €",
            "Puuharyhmän 4 puiston kausikortti 145 €"
          ],
          "terms": [
            "Päivälippu sisältää Dinosauria-vesipuiston, HyperDinon ja Vahakabinetin; erillistä uintilippua ei ole.",
            "Kausikorttien voimassaolotieto sivulla viittaa vielä kesään 2025 — tarkista 2027 hinnat."
          ]
        }
      ]
    }
  },
  {
    "section": "fi-vesipuisto-serena",
    "owner": "Vesipuisto Serena",
    "operator": "",
    "code": "049",
    "name": "Vesipuisto Serena",
    "website": "https://www.serena.fi/",
    "address": "Tornimäentie 10, 02970 Espoo",
    "environment": "mixed",
    "through": "2027-07-31",
    "supplementalAdmission": {
      "url": "https://serena.fi/vesipuisto/hinnat/",
      "offers": [
        {
          "title": "Vesipuiston hinnat",
          "prices": [
            "Päivälippu 39 € (0–3-vuotiaat ilmaiseksi; sama hinta iästä riippumatta)",
            "Iltalippu klo 16 alkaen 34 € (vain paikan päältä)",
            "Perhelippu 4 henkilöä 142 €, 5 henkilöä 177,50 €",
            "2 päivän lippu 55 €"
          ],
          "terms": [
            "Perhelippu on 1–2 aikuiselle ja 4–17-vuotiaille lapsille.",
            "Kahden päivän lippu koskee peräkkäisiä päiviä.",
            "Alle 10-vuotiaat ja uimataidottomat lapset tarvitsevat aikuisen mukaan."
          ]
        }
      ]
    }
  },
  {
    "section": "fi-tropiclandia",
    "owner": "Tropiclandia",
    "operator": "",
    "code": "905",
    "name": "Tropiclandia",
    "website": "https://www.tropiclandia.fi/",
    "address": "Kesäpolku 1, 65170 Vaasa",
    "environment": "indoor",
    "through": "2027-07-31",
    "supplementalAdmission": {
      "url": "https://www.tropiclandia.fi/en/prices-opening-hours/prices/",
      "offers": [
        {
          "title": "Prices",
          "prices": [
            "Aikuiset 21 €",
            "Lapset 4–12 v. 16,50 €",
            "Perhelippu (2+2) 64 €",
            "Opiskelijat 17 €",
            "Seniorit 17 €",
            "Lapset 0–3 v. maksutta",
            "Arkipäivän erikoishinta (ei arkipyhinä) 14,50 €",
            "Aamu-uinti ma–pe 8–11, arkipyhinä 8–10: 8,75 €"
          ],
          "terms": [
            "Vesijumppa klo 9: 8,75 €. Sarjaliput voimassa syys–toukokuussa: aikuiset 10x 170 €, lapset 4–12 v. 10x 145 €.",
            "Alle 10-vuotiaat uimataidottomat vain 18 vuotta täyttäneen seurassa."
          ]
        }
      ]
    }
  }
];
export const puuharyhmaPresaleTickets=venues.map(v=>({...v,url,checkedAt,read,verify(p,at){return p?.at===at&&p.verified===true;},offers:v.section==="fi-puuhamaan-vesipuisto"?puuhaOffers:[groupOffer]}));
