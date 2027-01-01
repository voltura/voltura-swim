import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
// The municipality rotates its weekly swim schedules independently of
// the visible single-ticket tariff. Reviewed 1 Jan 2027, three exact
// existing hall identities only. No alternate page, hidden content or
// partial amount matching; the complete single-price block and named
// exception to the free local-child scheme must be identical.
const rows={
  "no-gamlingen":{
    url:"https://www.stavanger.kommune.no/gamlingen/",name:"Gamlingen",
    digest:"1f6335f132031bd4cd1a6caa2e939c6bccd02bbe464fef8fb821b32ca3a94484",observed:"2027-01-01T20:49:28.508Z"
  },
  "no-kvernevik-svommehall":{
    url:"https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/kvernevik-svommehall/",name:"Kvernevik svømmehall",
    digest:"e10a9adb55d81fdcdee10928757b48176b76748025a5536c81aceb0a979f0d1f",observed:"2027-01-01T20:49:28.751Z"
  },
  "no-stavanger-svommehall":{
    url:"https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/stavanger-svommehall2/",name:"Stavanger svømmehall",
    digest:"e666267ff5c9ef7d17c919ad3c1be01212b23d7af35437e97592178c9295019b",observed:"2027-01-01T20:49:28.971Z"
  }
};
export const stavangerSingleTariff121="Priser Alle barn opp til 16 år, bosatt i Stavanger kommune har gratis inngang, sammen med en voksen ledsager i alle haller bortsett fra Gamlingen og Stavanger svømmehall. Enkeltbillett Gratis adgang for barn under fire år Ledsager med gyldig ledsagerbevis, gratis adgang Barn, 4-16 år, 50 kroner Voksen, fra fylte 17 år, 100 kroner Student/honnør (67 år+), 55 kroner Klippekort 10 klipp (gyldig i to år)";
export function matchesStavangerTariff121(rule,html,checkedAt){
  const row=rows[rule.sectionId];
  if(!row||rule.url!==row.url||rule.digest!==row.digest||rule.destination?.[1]!=="Stavanger kommune"||
      rule.destination?.[2]!=="1103"||rule.destination?.[0]!==row.name||rule.destination?.[3]!==row.name||
      rule.offer?.title!=="Priser"||rule.offer?.scope!=="Enkeltbillett"||
      !(Date.parse(checkedAt)>=Date.parse(row.observed)))return false;
  const p=nordicPageFingerprint(html,row.url);
  // Current municipal template has no canonical link; do not accept a
  // contradictory future canonical or an alternative property identity.
  if(p.canonical!==""||p.title!==row.name+" | Stavanger kommune"||p.headings.length!==1||p.headings[0]!==row.name)return false;
  return p.text.split(stavangerSingleTariff121).length===2&&p.text.split("Enkeltbillett").length===2;
}
