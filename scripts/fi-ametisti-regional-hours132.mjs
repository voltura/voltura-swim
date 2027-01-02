import {isDeepStrictEqual} from "node:util";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {spaPage} from "./fi-spa-additions.mjs";
import {finnishPreviousProgramme} from "./finnish-year-end-hours.mjs";
import {dateIn,hoursEntry} from "./finnish-pool-hours-shared.mjs";

export const ametistiId="fi-ametistikylpyla";
export const ametistiOwner="https://www.laplandhotels.com/fi/hotellit-ja-kohteet/luosto/lapland-hotels-luostotunturi/kylpyla";
export const ametistiRegionalUrl="https://www.luosto.fi/fi/ametistikylpyla";
const title="Ametistikylpylä | Luosto.fi", first="2027-01-02", through="2027-01-31";
// Native Visit Pyhä-Luosto event page, named organiser Lapland Hotels
// Luostotunturi Ametistikylpylä, 2027-01-02T01:26:15.593Z, raw SHA256
// 3dd086163da116f9bef4d242be8a2280acc1876e3ff69753c5d28cae0e976b90.
// Independent current regional day-trip source https://www.pyha.fi/fi/paivaretki-bussilla-luostolle
// SHA dbf5ebb28eb500871f10745b3883731526fe8158cea5d0cc6698aa354601890c
// 2027-01-02T01:26:17.233Z confirms 10–21 spa, not merely hotel guests.
// Owner hotel page returned 429; this is a distinct organiser's public
// event listing, not a bypass, and no owner proof is re-stamped.
export const ametistiRegionalFingerprint="0fd086a0326f29d525d828399705cbd0c9db12f1900556c84d95b7e9786f40cd";
const previous="0602eea29cb0dd8ce8e71005be1fb75502634e46347e78a7c65c39465eeb764d";
const exceptions=["2026-12-31","2027-01-01","2027-01-06"].map(from=>({from,to:from,kind:"swim",unconfirmed:true}));
const notes=["Kylpylään on päiväkävijöiden lippuja klo 10–15 ja klo 15–21. Viimeistä sisäänpääsyaikaa ei ole julkaistu.",
  "Visit Pyhä-Luoston tapahtumatiedoissa järjestäjä Lapland Hotels Luostotunturi Ametistikylpylä ilmoittaa päivittäisen aukiolon 1.6.2026–30.3.2027. Tämä tarkistus koskee tavallista kylpyläaikaa tammikuun loppuun; pyhäpäivien poikkeukset ja viimeinen sisäänpääsy vahvistamatta."];
const project=source=>({hours:[{...hoursEntry("Kylpylä","swim",Array.from({length:7},()=>[{start:600,end:1260}]),first,through,source),notes}],exceptions:structuredClone(exceptions)});
const identity=s=>s.id===ametistiId&&s.name==="Ametistikylpylä"&&s.website===ametistiOwner&&s.environment==="indoor"&&s.address==="Luostontie 1, 99555 Luosto"&&
  isDeepStrictEqual(s.location,[67.1573276638508,26.9148106027163])&&s.sources?.facts?.url==="https://api.lipas.fi/v1/sports-places/508109"&&
  !s.closure&&!s.holidays?.length&&!s.sources?.specialHours&&!s.reservationOnly&&!s.memberSwimming&&!s.nonPublicAccess;
const synced=(s,url)=>s.sources?.hours?.url===url&&Number.isFinite(Date.parse(s.sources.hours.checkedAt))&&s.hours?.length===1&&
  s.hours.every(h=>h.source?.url===url&&h.source.checkedAt===s.sources.hours.checkedAt);
const priorOwner=s=>identity(s)&&synced(s,ametistiOwner)&&!s.sources.hoursSupplement&&finnishPreviousProgramme(s)===previous;
export const isAmetistiRegionalProgramme=s=>identity(s)&&synced(s,ametistiRegionalUrl)&&s.sources.hoursSupplement?.url===ametistiOwner&&
  Number.isFinite(Date.parse(s.sources.hoursSupplement.checkedAt))&&Date.parse(s.sources.hoursSupplement.checkedAt)<=Date.parse(s.sources.hours.checkedAt)&&
  finnishPreviousProgramme(s)===finnishPreviousProgramme(project(s.sources.hours));

export function ametistiRegionalHours(expected=ametistiRegionalFingerprint){
  return {id:ametistiId,url:ametistiRegionalUrl,title,through,reviewedFrom:first,
    matches(f,s){return f.id===ametistiId&&f.name==="Ametistikylpylä"&&f.operator===""&&f.municipalityCode==="758"&&f.sections.length===1&&!f.upcoming&&
      (priorOwner(s)||isAmetistiRegionalProgramme(s));},
    parse(html,source,facilityId){
      const day=dateIn(source);
      if(facilityId!==ametistiId||source.url!==ametistiRegionalUrl||day<first||day>through)throw Error("Wrong Ametisti regional programme scope");
      const fp=nordicPageFingerprint(html,ametistiRegionalUrl);
      if(fp.title!==title||fp.digest!==expected)throw Error("Ametisti regional event edition needs review");
      const {body}=spaPage(html,ametistiRegionalUrl,title);
      const exact=[/Lapland Hotels Luostotunturin ametistikylpylä on vieraiden käytössä päivittäin klo 10-21\./u,
        /Päivämäärät 01\.06\.2026-30\.03\.2027 Aika 10:00-21:00 Järjestäjä Lapland Hotels Luostotunturi Ametistikylpylä Paikka Lapland Hotels Luostontunturi Osoite Luppokeino 1 99555 Luosto Suomi/u,
        /Ametistikylpyläkäynnin hinnat klo 15-21: Aikuiset 18 € Lapset 4-12 v\. 11 € Perhelippu 48 € Happy hour-hinta klo 10-15: Aikuiset 15 € Lapset 4-12 v\. 9 € Perhelippu 41 €/u];
      if(exact.some(re=>[...body.matchAll(new RegExp(re,"gu"))].length!==1)||/suljettu|poikkeus/iu.test(body))throw Error("Changed Ametisti regional hours or visitor tariff");
      return project(source);
    },
    ownsPrevious(s,result,now){
      if(!(priorOwner(s)||isAmetistiRegionalProgramme(s))||Date.parse(s.sources.hours.checkedAt)>+new Date(now)||
        finnishPreviousProgramme(result)!==finnishPreviousProgramme(project(result.hours[0].source)))return false;
      // Retain original independent owner timestamp without pretending the
      // blocked primary page was refreshed; subsequent reviews retain it.
      result.hoursSupplement=structuredClone(s.sources.hoursSupplement??s.sources.hours);
      return true;
    },
  };
}
