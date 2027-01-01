import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const rules = new Map([
  ["landskrona-tillfalliga-simhall", {
    website:"https://www.landskrona.se/uppleva-och-gora/idrott-motion-och-friluftsliv/badhus-och-friluftsbad/tillfallig-simhall-2/",
    url:"https://www.landskronasimsallskap.nu/simskola/",
    canonical:"https://landskronasimsallskap.nu/simskola/", title:"Simskola | Landskrona Simsällskap",
    heading:"Simskola", name:"25-metersbassäng", kind:"lap", length:25,
    // Swim school's stated target except summer. The exact summer transition
    // is unpublished, so use only the demonstrably current winter term.
    season: stamp => stamp.slice(0,10)>="2027-01-01"&&stamp.slice(0,10)<="2027-03-31",
    field:"temperatureApproximate",
    proof:"All verksamhet sker i den tillfälliga simhallen (gamla ishallen) i Landskrona, bassängen är uppvärmd till 28 grader, med undantag för sommaren.",
    value:28,
  }],
  ["selma-city-spa-stockholm", {
    website:"https://stockholm.selmacityspa.se/dagspa",
    url:"https://stockholm.selmacityspa.se/faq",
    canonical:"https://stockholm.selmacityspa.se/faq",title:"FAQ | Selma City Spa Stockholm",
    name:"Uppvärmd takpool",kind:"leisure",length:11,
    // The operator announces closure from 1 February for renovation.
    // Do not assume either the range or pool survives renovation unchanged.
    season: stamp=>stamp.slice(0,10)>="2027-01-01"&&stamp.slice(0,10)<="2027-01-31",
    field:"temperatureRangeApproximate",
    proof:"Hur varm är poolen? Poolen är uppvärmd året om. Sommartid, ca. 28-35 grader. Vintertid 35-38 grader. Hur stor och djup är poolen? 4x11 m och 1.40 djup.",
    extra:"Selma City Spa stänger för renovering den 1 februari 2027 och öppnar igen 15 maj 2027.",
    value:[35,38],
  }],
]);
export function currentSeasonWaterEvidence(html,id){
  const r=rules.get(id);
  if(!r)throw new Error("Unreviewed source");
  const a=nordicPageFingerprint(html,r.url);
  if(a.canonical!==r.canonical||a.title!==r.title||r.heading&&
    a.headings.filter(h=>h===r.heading).length!==1||
    a.text.split(r.proof).length!==2||r.extra&&!a.text.includes(r.extra))
    throw new Error("Missing exact current-term pool evidence");
  return r.value;
}

export async function collectSwedishCurrentSeasonWater(facility,previous,stamp,fetchOfficial,trySource){
  const r=rules.get(facility.id);
  if(!r||facility.sections.length!==1)return facility;
  const s=facility.sections[0];
  if(s.id!==facility.id||s.website!==r.website)return facility;
  const match=p=>p.name===r.name&&p.kind===r.kind&&p.length===r.length&&(p.quantity??1)===1;
  if(s.pools?.length!==1||!match(s.pools[0]))return facility;
  const target=s.pools[0];
  const owns=p=>p?.temperatureSource?.url===r.url&&Number.isFinite(Date.parse(p.temperatureSource.checkedAt));
  const usable=p=>owns(p)&&r.season(p.temperatureSource.checkedAt)&&Date.parse(p.temperatureSource.checkedAt)<=Date.parse(stamp)&&
    JSON.stringify(p[r.field])===JSON.stringify(r.value);
  // Keep independent values or separately documented minimums.
  if(target.temperatureSource&&!owns(target)||target.temperatureMinimumSource||
    !target.temperatureSource&&(target.temperature!==undefined||target.temperatureApproximate!==undefined||target.temperatureRangeApproximate!==undefined))
    return facility;
  const old=previous?.id===s.id&&previous.website===s.website?previous.pools?.find(match):undefined;
  const copy={...target};
  if(r.season(stamp)){
    const live=await trySource(r.url,async()=>currentSeasonWaterEvidence(await fetchOfficial(r.url),facility.id));
    const prior=usable(target)?target:usable(old)?old:undefined;
    const source=live!==undefined?{url:r.url,checkedAt:stamp}:prior?.temperatureSource;
    if(source){
      delete copy.temperature;
      delete copy.temperatureApproximate;
      delete copy.temperatureRangeApproximate;
      copy[r.field]=live??prior[r.field];
      copy.temperatureSource=source;
      return {...facility,sections:[{...s,pools:[copy]}]};
    }
  }
  if(!owns(target))return facility;
  // A retired term's source must not present stale summer or post-renovation water.
  delete copy.temperature;
  delete copy.temperatureApproximate;
  delete copy.temperatureRangeApproximate;
  delete copy.temperatureSource;
  return {...facility,sections:[{...s,pools:[copy]}]};
}
