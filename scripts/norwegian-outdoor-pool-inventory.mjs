import { isDeepStrictEqual } from "node:util";

// Complete outdoor bath inventories independently confirmed by the current
// operators and completed facility documentation. Ordinary warm pools and
// sea entry are not separate warm whirlpools. These finite observations
// do not claim that common massage jets are absent or water is always open.
const validTo="2027-06-30", until="2027-06-30T22:00:00Z";
const rows=[
  // Current municipal complete outdoor venue describes ordinary main
  // and child splash pool, showers, slide, kiosk. Native18:27:20.342Z
  // https://www.fjord.kommune.no/tenester/kultur-idrett-og-fritid/tafjord-friluftsbad/
  // digest95b9529c6fde82c8d6beb56dbd469e220d803c3b10fc15a0d25b43c9d1ca8e86.
  // Regional DMO independently details both actual ordinary pools.
  // Active national #24220 only registers the 25m outdoor main and
  // coarse width conflicts; do not treat it as full inventory or infer
  // geometry. Existing main 27–31 nominal / child unknown preserved.
  {sectionId:"no-tafjord-friluftsbad",website:"https://www.fjord.kommune.no/tenester/kultur-idrett-og-fritid/tafjord-friluftsbad/",
   destination:["Tafjord friluftsbad","Fjord kommune","1578","Tafjord friluftsbad","Fv92 1440","outdoor",false],
   url:"https://www.fjordnorway.com/no/se-og-gjore/tafjord-friluftsbad",
   checkedAt:"2027-01-01T18:27:20.649Z",digest:"9d4966c0ff054187f4c522b40a0d8fa6bd60955ca71d5f9e5ce74a29b7765d56",
   proof:"I tillegg finst eige plaskebasseng, 8 x 8 meter, med djupne på mellom 0,3-0,5 meter for mindre ungar",
   guidance:"Tafjord friluftsbad har eit ordinært oppvarma 25-meters symjebasseng og eige plaskebasseng for mindre ungar. Kommunens komplette anleggsbeskriving og Fjord Norway stadfestar dei same to. Eige varmt boblekar eller boblebasseng er ikkje del av det dokumenterte friluftsbadet. Dette seier ikkje om vanlege massasjedyser finst eller om dagens temperatur, opning eller framtidig sesong. Ny kontroll før sommarsesongen, seinast 31. mai 2027."},

  // Current Oslo municipal public sea bathing area 18:13:18.217Z
  // digest850eb097c44855f4c5b34ed3c387a21f7bdefab59d5f03fbd30b1939e27b278f
  // names beach, outdoor showers, toilet, diving tower and the open
  // 50m/8 lane bath platform. Exact completed architect documents whole
  // outdoor floating site and historic child/access pool and open water
  // basin. Its current child-pool configuration is unconfirmed; do not
  // add it or transfer nearby independently operated sauna services.
  {sectionId:"no-sorenga-sjobad",website:"https://www.oslo.kommune.no/natur-kultur-og-fritid/tur-og-friluftsliv/badeplasser/sorenga-sjobad",
   destination:["Sørenga sjøbad","Oslo kommune","0301","Sørenga sjøbad","Sørengkaia, Oslo","outdoor",false],
   url:"https://www.lpo.no/prosjekter/sorenga-sjobad",
   checkedAt:"2027-01-01T18:13:18.640Z",digest:"374e8a6de97400845bdccb8d84717ce42a55a3a863e8f22fd1895bac4658c943",
   proof:"Det er etablert et konkurransebasseng, barne- og handicapbasseng i tillegg til vannbassenget mellom strand og flyter.",
   guidance:"Sørenga sjøbad er et offentlig utendørs sjøbad med åpent 50-metersbasseng, strand og rekreasjonsområde. Kommunens aktuelle beskrivelse og arkitektens ferdigstilte anlegg dokumenterer ikke noe separat oppvarmet boblekar eller boblebasseng i dette sjøbadet. Dagens utforming av det historiske barne-/tilrettelagte bassenget er ikke bekreftet. Dette gjelder ikke andre badstue- eller badetilbud i havneområdet, og sier ikke om dagens temperatur eller drift. Ny kontroll senest 30. juni 2027."},

  // Current owner 2027-01-01T14:23:57.336Z (normalized article
  // b8b6aa94bf663bace7d3a61b0e6225fca9076075a14f9bb7c5ac9ebd7815ab69)
  // https://nordnessjobad.no/om-nordnes-sjobad/ independently confirms
  // this one outdoor 25m saltwater pool, sea access, changing and saunas.
  {sectionId:"no-nordnes-sjobad",website:"https://nordnessjobad.no/",
   destination:["Nordnes sjøbad","Nordnes sjøbad","4601","Nordnes sjøbad","Nordnesparken 30, 5005 Bergen","outdoor",false],
   url:"https://www.bergen.kommune.no/hvaskjer/tema/badevann-og-parker/badeplasser/bergenhus/nordnes-sjobad",
   checkedAt:"2027-01-01T14:23:59.413Z",digest:"d2dc5c9afb91bcb77a75edd65aba78dccd602b40906a61de1537f624597d34c1",
   proof:"Dette er et utendørs oppvarmet 25-meters saltvannsbasseng som holder deilige 30 grader, og du kan ta en frisk dukkert i sjøen.",
   guidance:"Nordnes sjøbad og Bergen kommune beskriver ett oppvarmet utendørs 25-meters saltvannsbasseng, sjøbad og badstuer. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes, eller om anlegget senere endres; ny kontroll senest 30. juni 2027."},
  // Current municipal complete Fasiliteter reviewed 14:23:59.668Z
  // https://www.stavanger.kommune.no/gamlingen/ digest
  // c6fb080cb3e835c8e86f3f0951e5093d9b829cabb2901eae0bcffb34ea9e3468:
  // 25m main27–28, child32–33, plask32–33, three sauna, trim, etc.
  // This exact completed published reference confirms all three basins
  // and is already a source for the separately verified outdoor rest area.
  // Do not substitute the changed current operator article digest for
  // the existing independent admission or visitor-rule digest.
  {sectionId:"no-gamlingen",website:"https://www.stavanger.kommune.no/gamlingen/",
   destination:["Gamlingen","Stavanger kommune","1103","Gamlingen","Mosvangen 18, 4021 Stavanger","outdoor",false],
   url:"https://www.godeidrettsanlegg.no/forbildeanlegg/nye-gamlingen",checkedAt:"2027-01-01T14:23:59.803Z",
   digest:"eed50630e462ddc55a55d5594d639bbfb96f9cc1bd12ea41a3bd6ca593228be5",
   proof:"et 15,5 x 25-meters basseng med 2 meters dybde, et organisk utformet barnebasseng med 60 cm dybde, og et plaskebasseng med 30 cm dybde.",
   guidance:"Stavanger kommune beskriver hovedbasseng, barnebasseng og plaskebasseng ved Gamlingen. Det ferdigstilte anleggets fagbeskrivelse bekrefter disse tre ordinære utebassengene. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Barne- og plaskebassengene er fortsatt egne oppvarmede bassenger; dette sier ikke om vanlige massasjedyser finnes. Ny kontroll senest 30. juni 2027."}
];
export const norwegianOutdoorPoolReviews=rows.map(({proof,guidance,...row})=>({
  ...row,until:row.sectionId==="no-tafjord-friluftsbad"?"2027-05-31T22:00:00Z":until,
  norwegianOutdoorPoolValidTo:row.sectionId==="no-tafjord-friluftsbad"?"2027-05-31":validTo,absent:["hotTub"],
  amenities:{hotTub:proof},amenityGuidance:{hotTub:guidance}
}));

export function recordNorwegianOutdoorPoolAbsence(section,review,source,evaluatedAt=source.checkedAt){
  const pin=norwegianOutdoorPoolReviews.find(r=>r.sectionId===section.id);
  if(!pin||!isDeepStrictEqual(pin,review)||section.environment!=="outdoor"||
    section.website!==pin.website||section.name!==pin.destination[3]||section.address!==pin.destination[4]||
    Boolean(section.reservationOnly)!==pin.destination[6]||section.poolCount!==undefined||
    source.url!==pin.url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(pin.until)))return false;
  const pools=section.pools;
  if(!Array.isArray(pools))return false;
  const validPool=(pool,name,kind,length)=>pool.name===name&&pool.kind===kind&&pool.length===length&&
    (pool.quantity??1)===1&&pool.swimLength===undefined&&pool.temperatureMinimum===undefined&&pool.temperatureRangeApproximate===undefined;
  const validStamp=(pool,url)=>pool.temperatureSource?.url===url&&
    Number.isFinite(Date.parse(pool.temperatureSource.checkedAt))&&Date.parse(pool.temperatureSource.checkedAt)<=Date.parse(pin.checkedAt);
  if(pin.sectionId==="no-nordnes-sjobad"){
    if(pools.length!==1||!validPool(pools[0],"25 m basseng","lap",25)||pools[0].temperature!==undefined||
      pools[0].temperatureApproximate!==30||!validStamp(pools[0],"https://nordnessjobad.no/om-nordnes-sjobad/"))return false;
  }else if(pin.sectionId==="no-tafjord-friluftsbad"){
    const main=pools[0],receipt=main?.temperatureSource;
    if(pools.length!==2||section.sources?.poolMeasurements!==undefined||
      !isDeepStrictEqual(main,{name:"25 m basseng",kind:"lap",length:25,temperature:[27,31],temperatureSource:receipt})||
      !isDeepStrictEqual(pools[1],{name:"Barnebasseng",kind:"leisure",length:8})||
      receipt?.url!==pin.website||!Number.isFinite(Date.parse(receipt.checkedAt))||
      Date.parse(receipt.checkedAt)>Date.parse(evaluatedAt)||!(Date.parse(evaluatedAt)<Date.parse(pin.until)))return false;
  }else if(pin.sectionId==="no-sorenga-sjobad"){
    const pool=pools[0],receipt=pool?.lanesSource;
    if(pools.length!==1||!isDeepStrictEqual(pool,{name:"50 m basseng",length:50,kind:"lap",lanes:8,lanesSource:receipt})||
      receipt?.url!==pin.website||!Number.isFinite(Date.parse(receipt.checkedAt))||
      Date.parse(receipt.checkedAt)>Date.parse(evaluatedAt)||!(Date.parse(evaluatedAt)<Date.parse(until)))return false;
  }else if(pin.sectionId==="no-gamlingen"){
    if(pools.length!==3)return false;
    const expected=[["Hovedbasseng","lap",25,[27,28]],["Barnebasseng","leisure",undefined,[32,33]],["Plaskebasseng","leisure",undefined,[32,33]]];
    for(const [name,kind,length,temp] of expected){
      const same=pools.filter(p=>p.name===name);
      if(same.length!==1||!validPool(same[0],name,kind,length)||!isDeepStrictEqual(same[0].temperature,temp)||
        same[0].temperatureApproximate!==undefined||!validStamp(same[0],pin.website))return false;
    }
  }else return false;
  const prior=section.amenities.hotTub;
  if(prior?.available!=null||prior?.source||prior?.validTo||prior?.guidance)return false;
  section.amenities.hotTub={available:false,source:{url:pin.url,checkedAt:pin.checkedAt},
    validTo:pin.norwegianOutdoorPoolValidTo,guidance:pin.amenityGuidance.hotTub};
  return true;
}
