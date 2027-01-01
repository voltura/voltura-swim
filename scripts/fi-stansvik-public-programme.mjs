import {createHash} from "node:crypto";
import {load} from "cheerio";
import {saunaHours,saunaDocument} from "./fi-sauna-hours.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";

const url="https://stansvikinkartano.fi/rantasauna/talvikausi";
const modulePath="/assets/index-CPe5nsIA.js";
const moduleUrl="https://stansvikinkartano.fi"+modulePath;
const reviewedDigest="7367f1cda810bbff356fc9bf5f43eced2f4959b51be66e8b20fd73b7f8de0784";
export const stansvikIdentity={
  id:"fi-stansvikin-kartanon-rantasauna-helsinki",name:"Stansvikin kartanon rantasauna",code:"091",
  address:"Stansvikintie 1, 00590 Helsinki",point:[60.16284,25.028986],
  facts:"https://api.hel.fi/servicemap/v2/unit/79508/",
};
export const stansvikProofMarkers=[
  'path:"/rantasauna/talvikausi",element:i.jsx(Le,{children:i.jsx(cD,{})})',
  'r=hYe(e)',
  'hYe=e=>[[e("Ma","Mon"),"6–21","15–21"],[e("Ti","Tue"),"6–21","17–21"],[e("Ke","Wed"),"6–21","15–21"],[e("To","Thu"),"6–21","17–21"],[e("Pe","Fri"),"6–21","15–21"],[e("La","Sat"),"6–21","13–21"],[e("Su","Sun"),"6–21","13–21"]]',
  "Kausi 1.10.2026–2.5.2027",
  "Pukuhuoneet ja suihkut ovat käytettävissä päivittäin klo 6–21.",
  "Yksi yleinen saunavuoro avannolla, 1,5 h.",
  "Uudenvuodenaaton sauna 31.12. klo 9–21",
  "Uudenvuodenaaton liput myydään erillisessä lippukaupassamme.",
  "Kausikorttilaiset pääsevät sisään omalla koodillaan. Kertakävijöille suosittelemme lipun ostamista etukäteen verkosta",
];
// A deliberately generated public programme description, never an HTML or
// script capture. The actual operator's module is read as inert text only.
const projection="<title>Stansvikin talvikausi</title><main>Verified winter public sauna and changing-room programme</main>";
const spec={...stansvikIdentity,environment:"mixed",url,bookablePublic:true,
  through:"2027-05-02",prior:"f6a4580133e485c2308cbfaeb9e476f2b2857e8675a476cffc5ca63296a08895",
  proof:saunaDocument(projection).digest,
  sessions:[
    {label:"Yleinen rantasaunavuoro ja avanto",times:"15-21 17-21 15-21 17-21 15-21 13-21 13-21",
      waterOpen:true,notes:["Talvikausi 1.10.2026–2.5.2027. Yleisövuoro 1,5 h. Kausikorttilaiset omalla koodilla; kertakävijälle suositellaan ennakkolippua verkosta ovikoodin saamiseksi. Tarkista vapaa paikka. Yksityisvaraukset voivat muuttaa yleisiä vuoroja."]},
    {label:"Pukutilat ja suihkut (käyttöoikeudella)",times:"6-21 6-21 6-21 6-21 6-21 6-21 6-21",
      notes:["Pukuhuoneet ja suihkut päivittäin klo 6–21 käyttöoikeuden hankkineille. Ei itsenäinen kaikille avoin uintiaika."]},
  ],
  normal:["2026-12-31"],
  sessionChanges:{"2026-12-31":{"Yleinen rantasaunavuoro ja avanto":"9-21/reserved"}},
};
function matchesShell(html){
  const $=load(html),scripts=$("script[type=module]");
  return $("head title").length===1&&$("head title").text().trim()==="Stansvikin kartano – Historiallinen kartanomiljöö Helsingissä"&&
    $("#root").length===1&&!$("#root").text().trim()&&scripts.length===1&&scripts.attr("src")===modulePath&&
    !$("meta[http-equiv=refresh i],base").length;
}
export function stansvikCurrentPool(bundleDigest=reviewedDigest){
  const base=saunaHours(spec);
  return {...base,extraUrl:moduleUrl,
    matches(f,s){return base.matches(f,s)&&f.operator==="Stansvikin kartano"&&s.address===stansvikIdentity.address&&
      s.sources?.facts?.url===stansvikIdentity.facts&&s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-stansvikIdentity.point[i])<0.000001);},
    async readPages({fetchImpl,priorPage,canStartSource}){
      const read=async address=>{const cached=await priorPage?.(address);if(typeof cached==="string")return cached;if(!canStartSource())throw Error("Stansvik public programme deferred");return fetchNordicSource(address,{fetchImpl});};
      const html=await read(url);
      if(!matchesShell(html))throw Error("Stansvik public page route bundle changed");
      return [html,await read(moduleUrl)];
    },
    parse(html,source,key,bundle){
      if(!matchesShell(html)||typeof bundle!=="string"||
        createHash("sha256").update(bundle).digest("hex")!==bundleDigest||
        !stansvikProofMarkers.every(marker=>bundle.includes(marker)))throw Error("Stansvik public programme needs review");
      return base.parse(projection,source,key);
    },
  };
}

// The public static price cards were visible on desktop, phone and tablet
// in both languages on 1 January. A normal render with XHR/fetch disabled
// also showed the same cards, so they are bound to this exact public bundle,
// not an ephemeral booking quote or a dynamic availability result.
export function stansvikWinterTicket(bundleDigest=reviewedDigest) {
  const route=stansvikCurrentPool(bundleDigest);
  const checkedAt="2027-01-01T12:00:21.389Z";
  const old=[{title:"Yleinen saunavuoro ja avanto (1,5 h)",prices:["Kertalippu 15 €"],
    terms:["Poikkeustapahtumien liput voivat olla erikseen."]}];
  return {
    section:stansvikIdentity.id,owner:stansvikIdentity.name,operator:"Stansvikin kartano",
    code:stansvikIdentity.code,name:stansvikIdentity.name,website:url,address:stansvikIdentity.address,
    environment:"mixed",url,checkedAt,through:"2027-05-02",
    offers:old,
    updated:[
      {title:"Yleinen saunavuoro ja avanto (1,5 h)",scope:"Talvikausi 1.10.2026–2.5.2027",
        prices:["Kertalippu 15 €"],terms:["Yleinen 1,5 h saunavuoro ja avanto. Uimapuku pakollinen; henkilökohtainen ovikoodi.",
          "Poikkeustapahtumien liput voivat olla erikseen. Vapaa aika on tarkistettava erikseen."]},
      {title:"Saunallinen talvikausikortti",scope:"1.10.2026–2.5.2027",prices:["299 €"],
        terms:["Rajaton pääsy yleisille vuoroille koko talven; pukuhuone, lämmin suihku, sauna, juomavesi ja WC.",
          "Henkilökohtainen käyttöoikeus; yksityisvaraukset voivat muuttaa yleisövuoroja."]},
      {title:"Yksityinen sauna",scope:"Erikseen varattava 3 h",prices:["Alkaen 250 € / 3 h"],
        terms:["Valitse aika kalenterista ja maksa verkossa. Ei yleisen saunavuoron kertalippu."]},
    ],
    matchesExactSection(section) {
      return section.sources?.facts?.url===stansvikIdentity.facts&&section.location?.length===2&&
        section.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-stansvikIdentity.point[i])<0.000001);
    },
    async read({url:address,html,checkedAt:observed,canStartSource,readPage}){
      if(address!==url||typeof html!=="string"||typeof readPage!=="function"||
          Date.parse(observed)<Date.parse(checkedAt)||!canStartSource())throw Error("Stansvik tariff read deferred");
      // Reuse the already reviewed, exact public programme reader and
      // shared source download; no alternate URL or booking writes.
      const pages=await route.readPages({priorPage:async target=>target===url?html:
        target===route.extraUrl?await readPage(target):undefined,canStartSource});
      if(!canStartSource())throw Error("Stansvik tariff review deadline reached");
      route.parse(pages[0],{url,checkedAt:observed},route.id,pages[1]);
      return {url,checkedAt:observed,digest:createHash("sha256").update(pages[1]).digest("hex")};
    },
    verify(receipt,observed){
      return receipt?.url===url&&receipt.checkedAt===observed&&Date.parse(observed)>=Date.parse(checkedAt)&&
        receipt.digest===bundleDigest;
    },
  };
}
