import {isDeepStrictEqual} from "node:util";

const owner="https://askoyhallene.no/arenaer/askoy-arena/";
const primary={url:owner,checkedAt:"2027-01-02T00:24:06.942Z",digest:"7eae13259ba8a0f1a4c351779e39f64414e3e610713c946789904a594f397195"};
const municipal={url:"https://askoy.kommune.no/aktuelt/gratis-svomming-hver-mandag-i-askoy-arena",checkedAt:"2027-01-02T00:24:05.679Z",digest:"b3d8a856b9dac4b3ae148210bcc7d8854d1dcc069f7ec2e632c79201f26c6f6b"};
const association={url:"https://psykiatrialliansen.no/nyhet.php?id=275&lang=1",checkedAt:"2027-01-02T00:24:05.293Z",digest:"ba2a955896417ce4dac0e8e07e160a837cfa21580804cc6f090873fb90fd18da"};
// Completed project handover 11 March 2026, trade report with direct total
// contractor and architect testimony. Do not copy the earlier design
// dimensions (12 × 8.5) or project-era thermal value.
const built={url:"https://byggeprosjekter.bygg.no/2026-vestland/myrane-idrettshall-og-svommeanlegg/2931505",checkedAt:"2027-01-02T00:24:51.369Z",digest:"25c394579415f6c09ae37e9d89999dc6871543249aa43f68b4b387b01bc620dc"};
const faq={url:"https://askoyhallene.no/faq/",checkedAt:"2027-01-02T00:24:05.355Z",digest:"2925571d1d51f876289b1780e640f4152e81d9b7bbf6d3adcd61af4ccf9987da"};
export const askoyArenaEvidence130={primary,municipal,association,built,faq};
const src=r=>({url:r.url,checkedAt:r.checkedAt});
const end="2027-06-30";
const priorPools=[{name:"25 m basseng",kind:"lap",length:25},{name:"Opplæringsbasseng",kind:"teaching",length:12.5}];
const priorSource={url:owner,checkedAt:"2027-01-01T22:55:04.409Z"};
const additions={
 hotTub:{available:false,source:src(municipal),validTo:end,guidance:"Kommunen og den organiserte svømmearrangøren beskriver begge de to ordinære bassengene i Askøy Arena: 25 m treningsbasseng og varmt opplæringsbasseng. Ikke eget offentlig boblebad dokumentert i denne komplette bassengoversikten; integrerte dyser eller utstyr omtales ikke."},
 cafe:{available:true,source:src(primary),validTo:end,guidance:"Kiosk i arenaens fellesareal ved resepsjon og lobby. Dette er ikke dokumentasjon på en egen kafé ved bassengkanten, bemanning eller bestemte åpningstider."},
 accessible:{available:true,source:src(built),validTo:end,guidance:"Den ferdige arenaen er dokumentert med tilkomst til opplærings-/terapibassenget for bevegelseshemmede. Type hjelpemiddel, selvstendig overføring, aktuell tilgjengelighet og eventuell tilkomst til treningsbassenget er ikke stadfestet; avklar med anlegget."}
};
const note="Prosjektrapporten etter overlevering i mars 2026 dokumenterer seks baner i treningsbassenget, maksimal dybde 3,8 m (også oppgitt av operatøren), og et opplæringsbasseng på 12,5 × 9,7 m. Rapporten oppgir bare klargjøring for stupetårn, ikke at et tårn er installert.";
const links=[{title:"Dokumentert ferdig svømmeanlegg (2026)",url:built.url},{title:"Operatørens spørsmål og svar",url:faq.url},{title:"Psykiatrialliansens svømmetilbud",url:association.url}];
export function applyAskoyArenaEvidence130(f,at= built.checkedAt){
 const s=f?.sections?.[0];
 if(f?.id!=="no-askoy-arena"||f.name!=="Askøy Arena"||f.operator!=="Askøyhallene KF"||
  f.municipality!=="Askøy"||f.municipalityCode!=="4627"||f.directory!=="https://askoyhallene.no/kontakt/"||
  f.sections.length!==1||s.id!==f.id||s.name!==f.name||s.website!==owner||
  s.address!=="Søre Myrane 12, 5300 Kleppestø"||s.environment!=="indoor"||
  s.reservationOnly!==undefined||s.nonPublicAccess!==undefined||
  !isDeepStrictEqual(s.location,[60.415561245378164,5.221345952287781])||
  Date.parse(at)<Date.parse(built.checkedAt)||at.slice(0,10)>end)return false;
 let changed=false;
 if(isDeepStrictEqual(s.pools,priorPools)&&isDeepStrictEqual(s.sources.poolMeasurements,priorSource)){
  s.pools=[{...s.pools[0],lanes:6,lanesSource:src(built),depthMaximum:3.8},{...s.pools[1],width:9.7}];
  // The original owner length receipt remains in facts and the existing
  // website link; the new collective measurement receipt is the as-built report.
  s.sources.poolMeasurements=src(built);changed=true;
 }
 for(const [key,value] of Object.entries(additions)){
  if(s.amenities[key]?.available!==null||s.amenities[key]?.source)continue;
  if(key==="hotTub"&&(s.pools.length!==2||!priorPools.every((p,i)=>s.pools[i]?.name===p.name&&s.pools[i]?.length===p.length&&s.pools[i]?.kind===p.kind)))continue;
  s.amenities[key]=structuredClone(value);changed=true;
 }
 if(changed){
  s.visit??={notes:[],links:[]};if(!s.visit.notes.includes(note))s.visit.notes.push(note);
  for(const link of links)if(!s.visit.links.some(x=>x.url===link.url))s.visit.links.push({...link});
 }
 return changed;
}
