import {isDeepStrictEqual} from "node:util";

// Complete ordinary basin inventories after independently documented
// completed construction. This separate rule does not broaden the existing
// cool-pool-only rule: each named site and every conventional basin
// is independently pinned. Warm teaching and therapy basins stay warm;
// the observation excludes only a separate warm whirlpool.
const validTo="2027-06-30",until="2027-06-30T22:00:00Z";
const baerum="https://www.baerum.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommehaller/svommehallene/barum-idrettspark-svommehall/";
const holmlia="https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/holmlia-bad/";
const bomlo="https://www.bomlo.kommune.no/tenester/kultur-idrett-og-frivilligheit/symjehallar-og-basseng/bomlo-symjehall/";
const skjak="https://www.skjaak.kommune.no/kultur-idrett-og-fritid/idrett/svommehall/";
const boler="https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/boler-bad/";
const hitra="https://www.hitrahallen.com/svommehall/";
const austevoll="https://www.austevollbadet.no/";
const austratt="https://www.sandnes.kommune.no/artikkel/austraatt-svoemmehall";
const rows=[
  // Current exact public owner page (native 200, visible primary heading
  // and inventory, corroborated public browser) states "Svømmehallen er
  // utstyrt med to basseng ... 50m x 25m ... 12.5 x 9.5m".
  // 14:28:46Z. Its duplicate head titles are not accepted by the existing
  // generic article reader; the newly reviewed completed NUNO reference
  // names the same two basins, and NCC's published completed handover
  // confirms them both, 14:29:21.678Z digest124d679e...
  {sectionId:"no-baerum-idrettspark-svommehall",website:baerum,
    destination:["Bærum idrettspark svømmehall","Bærum kommune","3201","Bærum idrettspark svømmehall","Hauger skolevei 36","indoor",false],
    url:"https://nunoarkitektur.no/prosjekter/bad/rud-sv%C3%B8mmehall",checkedAt:"2027-01-01T14:29:21.678Z",
    digest:"9742e3eabe079e8f9c97fd09b6eefc69ea0a66f7c9be0e8305dd93169901d403",
    proof:"Annlegget består av svømmebassenget på 50 m og et mindre opplæringsbasseng.",
    basinSource:baerum,count:2,
    basins:[["Treningsbasseng","lap",50,[27,28]],["Opplæringsbasseng","teaching",12.5,[32,34]]],
    guidance:"Bærum kommune oppgir to bassenger i svømmehallen på Rud: 50 m treningsbasseng og 12,5 m opplæringsbasseng. Den ferdigstilte svømmehallen dokumenteres med de samme to bassengene av arkitekt og entreprenør. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},
  // Current Oslo municipal native complete Basseng og fasiliteter
  // 14:28:04.393Z a5ebbd8f... exact 25m and plask2.15, both28.
  // Its own 2020 public press release after the completed refurbishment
  // independently confirms new steel and plask pools, as does contractor.
  // Keep old independent operator pool source and scheduling intact.
  {sectionId:"no-holmlia-bad",website:holmlia,
    destination:["Holmlia bad","Oslo kommune","0301","Holmlia bad","Holmlia senter vei 34, 1255 Oslo","indoor",false],
    url:"https://handverkskompaniet.no/referanseprosjekter-2/holmlia-bad-2019/",checkedAt:"2027-01-01T14:28:04.393Z",
    digest:"aa4f9ee72cfe65e8e63e89d4076c8da95cbe50e2c689d025bb1b5ba1a366ed0c",
    proof:"Badet har fått nytt stålbad, plaskebasseng for de minste, ny belysning, HC garderobe, totalrehabilitering av garderobeanleggene",
    basinSource:holmlia,
    basins:[["Hovedbasseng","lap",25,[28,28]],["Plaskebasseng","leisure",2.15,28]],
    guidance:"Oslo kommune beskriver et 25-meters hovedbasseng og et plaskebasseng ved Holmlia bad. Den ferdigstilte rehabiliteringen dokumenterer de samme to bassengene. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},
  // Current municipal inventory and official region destination repeat
  // the two ordinary named basins; the completed 2018 municipal annual
  // report (page91) explicitly says two: 25m and12.5m; the 2025 school
  // inventory independently identifies both. The supplier's inconsistent
  // main width is not used. Preserve current owner precision15.5m and 32C.
  // https://www.bomlo.kommune.no/_f/p1/i8234bf90-8adb-414d-bf23-39eb63892c90/moteinnkalling-til-mote-i-ku-bomlo-kommune-09052019.pdf
  // https://opplevbomlo.no/opplevingar/bomlo-symjehall 14:29:21.314Z digest9f2d7617...
  {sectionId:"no-bomlo-symjehall",website:bomlo,
    destination:["Bømlo symjehall","Bømlo kommune","4613","Bømlo symjehall","Idrettsvegen 89, 5430 Bremnes","indoor",false],
    url:bomlo+"fasilitetar-i-symjehallen/",checkedAt:"2027-01-01T14:29:21.483Z",
    digest:"4f76fe62efd40147fb7e2afced41eb830108036d3bc54b59d2d62ae5bc42d492",
    proof:"Konkurransebassenget Opplæringsbassenget Badebutikk/kiosk Møterom Tribuner",
    basinSource:bomlo+"fasilitetar-i-symjehallen/",
    basins:[["Konkurransebasseng","lap",25,[28,28]],["Opplæringsbasseng","teaching",12.5,[32,32]]],
    guidance:"Bømlo kommune oppgir konkurransebasseng (25 m) og opplæringsbasseng (12,5 m); den kommunale årsmeldinga for opningsåret dokumenterer nettopp to basseng, og den aktuelle reisemålssida stadfestar dei same to. Eige varmt boblebasseng eller boblekar er ikkje ein del av det dokumenterte anlegget. Dette seier ikkje om vanlege massasjedyser finst; ny kontroll seinast 30. juni 2027."},
  // Native current municipal page 14:28:00.526Z a140d106...
  // explicitly says two pools and sauna. Full 2025 completed works
  // independently identify original25m + new12.5m teaching/therapy.
  {sectionId:"no-skjak-svommehall",website:skjak,
    destination:["Skjåk svømmehall","Skjåk kommune","3433","Skjåk svømmehall","Ålmenningsvegen 4, 2690 Skjåk","indoor",false],
    url:"https://www.nordplan.no/prosjekter/skjakhallen-svomme-og-idrettsanlegg/",checkedAt:"2027-01-01T14:29:21.759Z",
    digest:"12843cf46e046c5219d8b03371e0fa34698720a1f4c1ec5e0421557f155e2234",
    proof:"Det er òg bygd eit tilbygg med 12,5 meter opplæringsbasseng med hev-/senk-funksjon, som også fungerer som terapibasseng tilpassa rullestolbrukarar.",
    basinSource:skjak,
    basins:[["Hovudbasseng","lap",25,[27,28],"temperatureRangeApproximate"],["Varmtvassbasseng","teaching",12.5,33,"temperatureApproximate"]],
    guidance:"Skjåk kommune oppgir to basseng og badstove etter renoveringa i 2025. Den ferdigstilte rehabiliteringa dokumenterer det opphavlege 25-metersbassenget og det nye 12,5-meters opplærings-/terapibassenget. Eige varmt boblebasseng eller boblekar er ikkje ein del av det dokumenterte anlegget. Dette seier ikkje om vanlege massasjedyser finst; ny kontroll seinast 30. juni 2027."},
  // Current Oslo municipal native complete Basseng og fasiliteter
  // 14:28:46.743Z digest3b5bcf77..., exact sole 25m warm32, sauna
  // and changing, temporary maintenance to Jan3 separately retained.
  // Completed total renovation by commissioned architect states new
  // single steel pool, retained building plan, new changing/technical
  // rooms. Official 2024 comparative city inventory corroborates
  // exact one 25m six-lane basin.
  {sectionId:"no-boler-bad",website:boler,
    destination:["Bøler bad","Oslo kommune","0301","Bøler bad","Bølerlia 3D,\u00a00691\u00a0OSLO","indoor",false],
    url:"https://enerhaugen.com/pf/bolerbad/",checkedAt:"2027-01-01T14:28:46.743Z",
    digest:"03487098e5ac645e71c9f4533683ce7d55b2221e99f90ac3ce48d3e530863a0b",
    proof:"Nytt klimaskall Innsetting av nytt stålbasseng Ny romløsning for publikumsgarderober",
    basinSource:boler,basins:[["25-metersbasseng","lap",25,32]],
    guidance:"Oslo kommune beskriver ett 25-meters varmt svømmebasseng ved Bøler bad, og den ferdigstilte totalrehabiliteringen dokumenterer det nye stålbassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes, eller om anlegget er åpent nå; ny kontroll senest 30. juni 2027."},
  // Current native operator says "Vi tilbyr tre ulike bassenger".
  // Its current whole-facility profile describes main, therapy and
  // plask pool; independent local hotel destination gives the exact
  // same three named ordinary basins (14:28:47.527Z digest19a90623...),
  // https://www.dolmsundet.no/opplevelser/svmmehall. Do not copy its
  // older price or infer availability. Preserve existing therapy32.
  {sectionId:"no-hitrahallen-svommebasseng",website:hitra,
    destination:["Hitrahallen svømmehall","Hitrahallen","5056","Hitrahallen svømmehall","Fv714 1350, 7240 Hitra","indoor",false],
    url:hitra,checkedAt:"2027-01-01T14:28:47.527Z",
    digest:"76263537628a0d8c02f2c330f2c7ba2d4b7927576d17cde96253b6489583efed",
    proof:"Vi tilbyr tre ulike bassenger: Hovedbassenget – Perfekt for svømmetrening.",
    basinSource:hitra,basins:[["16.6 m basseng","lap",16.6,28],["4 m basseng","teaching",4,32],["Terapibadet","teaching",10,32]],
    guidance:"Hitrahallen oppgir tre bassenger: hovedbasseng, terapibad og plaskebasseng; det lokale reisemålstilbudet beskriver de samme tre ordinære bassengene. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},
  // Current December municipal official unit profile explicitly two
  // pools, with same published temperatures as the separate operator.
  // Technical engineering contractor public completed reference
  // independently describes the same two ordinary named basins
  // (14:35:01.898Z digest 9ce2d09abf7004f5ccaf319739c09b58704724f40458b43eecf38df3736c641f)
  // https://protek.omega365.com/bygg/prosjekter/austevoll-symjehall
  {sectionId:"no-austevollbadet",website:austevoll,
    destination:["Austevollbadet","Austevollbadet","4625","Austevollbadet","Prestanesvegen 51, 5392 Storebø","indoor",false],
    url:"https://www.austevoll.kommune.no/artikkel/austevollbadet-enhetsside",checkedAt:"2027-01-01T14:35:01.898Z",
    digest:"aa26c7e66188c965164d3a4c1a80cf4bd386eff8a65670d153b853b0947ca02b",
    proof:"Austevollbadet har to basseng Eitt 25 meter basseng med 6 banar og 28 grader. I terapibassenget er det 32 grader",
    basinSource:austevoll,basins:[["25 m basseng","lap",25,28],["Terapibasseng","leisure",undefined,[32,32]]],
    guidance:"Austevoll kommune oppgir to basseng, eit 25-meters treningsbasseng og eit terapibasseng. Den ferdigstilte svømmehallen er dokumentert med dei same to bassenga av prosjekterande ingeniør. Eige varmt boblebasseng eller boblekar er ikkje ein del av det dokumenterte anlegget. Dette seier ikkje om vanlege massasjedyser finst; ny kontroll seinast 30. juni 2027."},
  // Current owner official December21 updated full hall page explicitly
  // states three ordinary basins: 25m, hev/senk, therapy.
  // https://sandnes.kommune.no/artikkel/austraatt-svoemmehall
  // native14:35:04.678Z digest926b5ee6...
  // Completed commissioned technical project identifies exactly three
  // and whole building. Preserve the unknown nominal temperature and
  // geometry of the moveable-floor teaching basin; no new temp assertion.
  {sectionId:"no-austratt-svommehall",website:"https://austratt.actorsmartbook.no/",
    destination:["Austrått svømmehall","Sandnes kommune","1108","Austrått svømmehall","Kjervastadveien 2, 4325 Sandnes, Norge","indoor",false],
    url:"https://www.protan.no/referanseprosjekter-tak/austratt-svommehall/",checkedAt:"2027-01-01T14:35:04.987Z",
    digest:"eccadf2193b1240bd8874bebebcbeb7e7a4bee6728bade479614709c22d8eaeb",
    proof:"Svømmehallen rommer konkuransebasseng med internasjonale mål, terapi- og treningsbasseng, samt tilhørende garderober, badstuer og fellesareal.",
    basinSource:austratt,basins:[["25 m basseng","lap",25,[27.5,27.5]],["Hev og senk-basseng","teaching",undefined,undefined,"unknown"],["Terapibasseng","leisure",undefined,[34,34]]],
    guidance:"Sandnes kommune beskriver tre ordinære bassenger i Austrått svømmehall: 25-metersbasseng, hev- og senkbasseng og terapibasseng. Den ferdigstilte hallen er uavhengig dokumentert med de samme tre bassengene. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; temperatur i hev-/senkbassenget er ikke bekreftet. Ny kontroll senest 30. juni 2027."},
];
export const norwegianOrdinaryPoolReviews=rows.map(({proof,guidance,...row})=>({
  ...row,until,norwegianOrdinaryPoolValidTo:validTo,absent:["hotTub"],
  amenities:{hotTub:proof},amenityGuidance:{hotTub:guidance}
}));
export function recordNorwegianOrdinaryPoolAbsence(section,review,source){
  const pin=norwegianOrdinaryPoolReviews.find(r=>r.sectionId===section.id);
  if(!pin||!isDeepStrictEqual(pin,review)||section.environment!=="indoor"||
    section.website!==pin.website||section.name!==pin.destination[3]||section.address!==pin.destination[4]||
    Boolean(section.reservationOnly)!==pin.destination[6]||section.poolCount!==pin.count||
    section.sources?.poolMeasurements?.url!==pin.basinSource||
    !Number.isFinite(Date.parse(section.sources.poolMeasurements.checkedAt))||
    Date.parse(section.sources.poolMeasurements.checkedAt)>Date.parse(pin.checkedAt)||
    source.url!==pin.url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(until)))return false;
  const pools=section.pools;
  if(!Array.isArray(pools)||pools.length!==pin.basins.length)return false;
  for(const [name,kind,length,temp,field="temperature"] of pin.basins){
    const same=pools.filter(p=>p.name===name);
    if(same.length!==1)return false;
    const pool=same[0];
    if(pool.kind!==kind||pool.length!==length||(pool.quantity??1)!==1||pool.swimLength!==undefined||
      ["temperature","temperatureApproximate","temperatureRangeApproximate","temperatureMinimum"].some(k=>k!==field&&pool[k]!==undefined))return false;
    // The independently described third Austrått basin is explicitly
    // conventional moveable-floor teaching; its temperature is unknown.
    // Allow this one exact absent measurement only, never a generic
    // exception for a missing or unverified temperature.
    if(field==="unknown"){
      if(pin.sectionId!=="no-austratt-svommehall"||name!=="Hev og senk-basseng"||pool.temperatureSource!==undefined)return false;
    }else if(!isDeepStrictEqual(pool[field],temp)||pool.temperatureSource?.url!==pin.basinSource||
      !Number.isFinite(Date.parse(pool.temperatureSource.checkedAt))||
      Date.parse(pool.temperatureSource.checkedAt)>Date.parse(pin.checkedAt))return false;
  }
  const prior=section.amenities.hotTub;
  if(prior?.available!=null||prior?.source||prior?.validTo||prior?.guidance)return false;
  section.amenities.hotTub={available:false,source:{url:pin.url,checkedAt:pin.checkedAt},
    validTo,guidance:pin.amenityGuidance.hotTub};return true;
}
