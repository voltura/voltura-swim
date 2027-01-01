import {isDeepStrictEqual} from "node:util";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const at="2027-01-01T09:14:38.009Z";
const website="https://vitoren.com/";
const url="https://www.pulahda.fi/paikka/sauna-vitoren-parainen/";

// Both independent Finnish listings explicitly state no charge for using
// this exact sauna. The site's self-service public scope is corroborated by
// its named maintainer. The latter says visitors are free to go there; do
// not misrepresent that statement as an official admission tariff or free
// transport. Each source must still match on renewal.
export const vitorenWitnesses=[
  {url,title:"Sauna Vitören, Parainen – yleinen sauna | Pulahda",digest:"a51974f26c2a2f6084d8cce644a2fb405ab8734c2cb191f1f8d0c3c9ed9c6b89",
    phrases:["Saari on Nåtön kylän yhteisomistuksessa, ja sauna on avoinna kaikille vuorokauden ympäri ilman maksua.","Lähde: Sauna Vitören (vitoren.com, Folkbastu)"]},
  {url:website,title:"Sauna Vitören",digest:"abfa9cacdef927ef07197806eb8e108ace748b457363ddacbb9fdc9dd068efaf",
    phrases:["A sauna that is open for everyone in the archipelago to use.","the sauna heater can only withstand fresh water","Folkbastu runs this webbpage and support Sauna Vitören."]},
  {url:"https://folkbastu.se/en/about-us",title:"About us | Folkbastu - bastubad för alla mitt i Stockholm",digest:"44227ea24a76caaf580d91ba05308207b94ecbc183d3868fe3209dbd5c975cab",
    phrases:["Sauna Vitören - 2018","As a degree project in architecture, August built, financed","If you want to visit Vitören, it is free for anyone to get there - just bring wood and water!"]},
  {url:"https://saunahaaste.fi/saunat/sauna-vitoren",title:"Sauna Vitören, Parainen – sauna, aukiolo ja hinnat · Saunahaaste",digest:"e4d588556c57567a6d51ba60954508245e80f957f212411adc5c12e9adb2b40c",
    phrases:["Sauna on ilmainen ja avoinna ympäri vuorokauden veneellä saapuville.","Liput Vapaa pääsy Osoite Vitören, Parainen"]},
];
export function vitorenDocument(html,witness,expected=witness.digest){
  if(typeof html!=="string"||html.length>3_000_000)throw Error("Missing Vitören witness");
  const article=nordicPageFingerprint(html,witness.url);
  if(article.canonical!==witness.url||article.title!==witness.title||article.digest!==expected||
      !witness.phrases.every(p=>article.text.includes(p)))throw Error("Vitören public or no-fee evidence changed");
  return article.digest;
}
const old={url:website,checkedAt:"2026-12-12T06:20:00.000Z",title:"Sauna Vitören",prices:[],
  terms:["Sauna on avoinna ja käytettävissä kaikille saaristossa; maksua ei mainita sivulla — maksuttomuutta ei ole vahvistettu."]};
const offer={title:"Sauna Vitören – julkaistu käyttömaksu",scope:"Omatoiminen saunominen, ei venematka eikä tarvikkeet",
  prices:["Maksuton saunominen (0 €)"],
  terms:["Pulahda ja Saunahaaste ilmoittavat sauna Vitörenin käytön maksuttomaksi; kohteen oma sivu kertoo saunan olevan kaikille avoin. Folkbastu on sivuston ylläpitäjä, eikä ylläpitäjä ilmoita erillistä hinnastoa.",
    "Saarelle tarvitaan oma venekyyti. Tuo polttopuita ja makeaa löylyvettä. Tarkista paikalliset olosuhteet, rajoitukset ja mahdolliset maksumuutokset ennen käyntiä."]};
export const vitorenFreeTicket={
  section:"fi-sauna-vitoren-parainen",name:"Sauna Vitören",owner:"Sauna Vitören",operator:"",code:"445",environment:"indoor",
  website,address:"Vitören, Nåtö, Parainen",url,checkedAt:at,
  matchesExactSection(section){return isDeepStrictEqual(section.location,[60.30717,21.1182])&&
    section.sources?.facts?.url===website&&!section.closure&&!section.nonPublicAccess&&!section.reservationOnly&&!section.memberSwimming;},
  initialAdmission:[old],offers:[offer],updated:[offer],
  async read({url:requested,html,checkedAt,ordinaryDownload,readPage,canStartSource}){
    if(requested!==url||!ordinaryDownload||typeof readPage!=="function"||Date.parse(checkedAt)<Date.parse(at))
      throw Error("Unexpected Vitören review destination or date");
    const digests=[vitorenDocument(html,vitorenWitnesses[0])];
    for(const witness of vitorenWitnesses.slice(1)){
      if(!canStartSource())throw Error("Vitören review stopped at deadline");
      digests.push(vitorenDocument(await readPage(witness.url),witness));
    }
    return {checkedAt,digests};
  },
  verify(proof,checkedAt){return proof?.checkedAt===checkedAt&&isDeepStrictEqual(proof.digests,vitorenWitnesses.map(w=>w.digest));},
};
const seedOld={...old,checkedAt:"2026-12-12T20:45:00.000Z",
  terms:["Sauna on avoinna ja käytettävissä kaikille saaristossa; maksua ei mainita operaattorin sivulla — maksuttomuutta ei ole vahvistettu.",
    "Saunan rakentajan (Folkbastu) sivu kertoo vierailun olevan maksuton, kun tuo omat puut ja veden — toissijainen lähde, tarkista paikan päällä."]};
export const vitorenFreeTickets=[
  {...vitorenFreeTicket,matchesExactSection(section){return vitorenFreeTicket.matchesExactSection(section)&&!isDeepStrictEqual(section.admission,[seedOld]);}},
  {...vitorenFreeTicket,initialAdmission:[seedOld],matchesExactSection(section){return vitorenFreeTicket.matchesExactSection(section)&&isDeepStrictEqual(section.admission,[seedOld]);}},
];
