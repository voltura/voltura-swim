import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
const url="https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/ulkoliikunta/uimarannat-ja-talviuintipaikat/";
const api="https://api.lipas.fi/v1/sports-places/513949";
const checkedAt="2026-12-31T15:49:00Z";
const oldAdmission=[{url,checkedAt:"2026-12-12T22:50:00.000Z",title:"Koivusaaren maauimala",prices:[],terms:["Kaupungin ylläpitämä yleinen uimaranta, sisäänpääsy maksuton (LIPAS freeUse). Ei uinninvalvontaa."]}];
export function koivusaariCityProof(html){
  const p=nordicPageFingerprint(html,url);
  const scopes=[...p.text.matchAll(/Koivusaari Sijainti:.+?(?= Pienet yleiset uimarannat)/gu)];
  return p.canonical===url&&p.title==="Uimarannat ja talviuintipaikat - Kouvolan kaupunki"&&p.headings.includes("Uimarannat ja talviuintipaikat")&&
    p.text.includes("Yleiset uimarannat (EU-uimarannat)")&&p.text.indexOf("Yleiset uimarannat (EU-uimarannat)")<p.text.indexOf("Koivusaari Sijainti:")&&scopes.length===1&&
    scopes[0][0].includes("Koivusaari Sijainti: Suolasenkoskentie, Kouvola Koivusaaren maauimala kartalla Vesistö / kaupunginosa: maauimala, Myllykoski")&&
    scopes[0][0].includes("Uinninvalvonta: Ei")&&!/€|maksullinen|hinta|suljettu/iu.test(scopes[0][0]);
}
export function koivusaariLipasProof(p){
  return p?.sportsPlaceId===513949&&p.name==="Myllykosken Koivusaaren maauimala, Koivusaari uimaranta"&&p.type?.typeCode===3210&&
    p.freeUse===true&&p.owner==="Kunta"&&p.admin==="Kunta / liikuntatoimi"&&p.www===url&&
    p.location?.city?.cityCode===286&&p.location.city.name==="Kouvola"&&p.location.postalCode==="46800"&&p.location.postalOffice==="Myllykoski";
}
async function read({url:requested,html,checkedAt:at,ordinaryDownload,canStartSource,fetchImpl}){
  if(requested!==url||!ordinaryDownload||Date.parse(at)<Date.parse(checkedAt)||!canStartSource()||!koivusaariCityProof(html))
    throw Error("Unexpected Koivusaari public beach");
  const r=await fetchSourceResponse(api,{signal:AbortSignal.timeout(6000)},(u,init)=>{
    if(u.href!==api)throw Error("Unexpected Koivusaari registry redirect");
    return fetchImpl(u.href,init);
  });
  if(r.status!==200||r.url!==api||r.headers.get("content-type")?.split(";")[0].trim()!=="application/json"){
    await r.body?.cancel();throw Error("Unexpected Koivusaari registry response");
  }
  const record=JSON.parse(await readSourceResponse(r,"text"));
  return {at,city:true,record};
}
export const koivusaariFreeTicket={
  section:"fi-koivusaaren-maauimala-kouvola",owner:"Koivusaaren maauimala",operator:"Kouvolan kaupunki",code:"286",name:"Koivusaaren maauimala",
  website:url,address:"Suolasenkoskentie 18, 46800 Myllykoski",environment:"outdoor",
  url,checkedAt,read,verify(p,at){return p?.at===at&&p.city===true&&koivusaariLipasProof(p.record);},
  initialAdmission:oldAdmission,offers:[],
  updated:[{title:"Koivusaaren yleinen uimaranta",prices:["Maksuton"],terms:["Kouvolan kaupungin yleinen kesäkauden uimapaikka. LIPAS-liikuntapaikkarekisterissä käyttö on merkitty maksuttomaksi (freeUse). Ei uinninvalvontaa.",
    "Tarkista kesäkauden aukiolo ja vedenlaatu kaupungin sivulta."]}],
};
