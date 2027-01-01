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
  // Complete municipal existing basin inventory as of 1 Jan 2026,
  // p7. Current municipal specific Østersund page and separately
  // delegated Fet club confirm this same hall with one swimming basin,
  // and own current exact geometry remains the 16 2/3m pool. Do not
  // resolve existing inconsistent nominal temperature.
  {sectionId:"no-ostersund-svommehall",website:"https://www.lillestrom.kommune.no/kultur-fritid-og-friluftsliv/idrettsanlegg-og-baner/svommehaller-og-badeplasser/ostersund-svommehall/",
    destination:["Østersund svømmehall","Fet Svømmeklubb","3205","Østersund svømmehall","Kirkeveien 97, 1900 Fetsund","indoor",false],
    url:"https://www.lillestrom.kommune.no/contentassets/a0f9de2ea18c4c1bb94a16961763c07f/tiltaksplan---svommeanlegg-i-lillestrom-kommune-2025---2041.pdf",pdfPage:7,
    checkedAt:"2027-01-01T16:59:36.854Z",digest:"6c1571f8e93ff148320e96e4694fd2f2fa4098d2aaaf479644a17c1f92e4e07b",
    proof:"Østersund Barneskole Fet 16,7 x 11 1,3 – 2,5 187",
    basinSource:"https://www.fetsk.no/folkebad/",basins:[["Svømmebasseng","lap",16+2/3,undefined,"unknown"]],
    guidance:"Lillestrøm kommunes komplette oversikt over eksisterende svømmeanlegg i 2026 og den aktuelle driftsbeskrivelsen fra Fet Svømmeklubb identifiserer ett ordinært svømmebasseng ved Østersund skole. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Kommunens og klubbens temperaturer er ulike, og dagens temperatur, drift og vanlige massasjedyser er ikke bekreftet. Ny kontroll senest 30. juni 2027."},
  // Current complete municipal site inventory (existing exact accordion
  // handler) and Dec 16 2026 national sports association post-opening
  // full Loesmoen venue report identify the same two ordinary basins.
  {sectionId:"no-hokksund-svommehall",website:"https://ovre-eiker.kommune.no/tjenester/kultur-og-fritid/idrett-og-aktivitet/svommehaller/",
    destination:["Nye Hokksund svømmehall","Øvre Eiker kommune","3314","Nye Hokksund svømmehall","Loesmoen, Hokksund","indoor",false],
    url:"https://www.idrettsforbundet.no/idrettskrets/viken/nyheter/2026/blir-loesmoen-idrettspark-arets-idrettsanlegg/",checkedAt:"2027-01-01T16:54:46.744Z",digest:"3c7844b1c0e62f2b3a2d6db8abb19bbb23aa70942907b254952d8b93230e860d",
    proof:"I svømmehallen har hovedbassenget seks baner på 25 meter og brukes til svømmeundervisning, trening og konkurranser. Det varme rehabiliteringsbassenget har hev- og senkbar bunn, slik at dybden kan tilpasses blant annet vanntilvenning og rehabilitering.",
    basinSource:"https://ovre-eiker.kommune.no/tjenester/kultur-og-fritid/idrett-og-aktivitet/svommehaller/",
    basins:[["Konkurransebasseng","lap",25,[27,27]],["Opplæringsbasseng","teaching",undefined,[32,32]]],
    guidance:"Nye Hokksund svømmehall er dokumentert med ett konkurransebasseng og ett separat varmt opplærings-/rehabiliteringsbasseng med hev- og senkbar bunn. Kommunen og idrettsforbundets desember 2026 beskrivelse av det ferdige anlegget bekrefter dette. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes, eller om dagens drift og temperatur. Ny kontroll senest 30. juni 2027."},
  // Current owner explicitly no warmwater pool; current official regional
  // thorough hall inventory and exact club identify small/large basins.
  // Main temperature remains independent recent federation source.
  {sectionId:"no-elverum-svommehall",website:"https://www.elverum.kommune.no/vare-tjenester/kultur-idrett-og-fritid/svommehallen/",
    destination:["Elverum svømmehall","Elverum kommune","3420","Elverum svømmehall","Eivind Torps veg 6, 2408 Elverum","indoor",false],
    url:"https://www.elverum.kommune.no/vare-tjenester/kultur-idrett-og-fritid/svommehallen/",checkedAt:"2027-01-01T16:55:16.441Z",digest:"8d630defcd7c2f57c42356bb9b62464825b81fd294ab9013ee00b6a924d87c92",
    proof:"Det gjelder også babyer, men vær obs på at vi har ikke varmtvannsbasseng.",
    basinSource:"https://en.visitostnorge.no/listing/elverum-sv%C3%B8mmehall/295203306/",
    basins:[["Svømmebasseng",undefined,25,27,"temperatureApproximate"],["Barnebasseng","leisure",undefined,undefined,"unknown"]],
    guidance:"Elverum kommune opplyser uttrykkelig at svømmehallen ikke har varmtvannsbasseng. Den regionale besøksoversikten og svømmeklubben identifiserer et ordinært hovedbasseng og et separat barnebasseng. Eget varmt boblebasseng eller boblekar er ikke dokumentert i dette anlegget. Barnedelen beholdes, uten antakelser om temperatur, dyser eller dagens drift. Ny kontroll senest 30. juni 2027."},
  // Completed municipal survey, pp10 and18, and independent general
  // contractor's whole built inventory distinguish two ordinary basins.
  // Native current same hall public listing verified 16:44:34Z; the
  // municipality lists Rong therapy pool separately. Keep both unknown
  // nominal temperatures and original municipal measurements.
  {sectionId:"no-hjeltefjorden-arena-svommehall",website:"https://www.oygarden.kommune.no/tjenester/kultur-idrett-og-fritid/fritid/offentleg-bading/",
    destination:["Hjeltefjorden Arena svømmehall","Øygarden kommune","4626","Hjeltefjorden Arena svømmehall","Ternholmvegen 61","indoor",false],
    url:"https://www.ulveseth.no/prosjekter/hjeltefjorden-arena-symjehall/",checkedAt:"2027-01-01T16:44:34.349Z",digest:"250878fa6993d91f83d89a6c818fc1226b5c486fce848cb91f7cd0f5dc7fbbd5",
    proof:"Bygget er på ca 2000 kvm og inneholder et barnebasseng og et hovedbasseng som er inntil 3,6 meter dypt med hev/senke bunn på deler av bassenget.",
    basinSource:"https://www.oygarden.kommune.no/_f/p1/i3a7338b4-c9bf-46c5-ba03-14ba490aa6cb/behovsanalyse-idrettsanlegg-i-oygarden.pdf",
    basins:[["Hovudbasseng",undefined,25,undefined,"unknown"],["Barnebasseng","leisure",undefined,undefined,"unknown"]],
    guidance:"Den ferdige Hjeltefjorden Arena symjehall har eit hovudbasseng og eit separat barnebasseng, stadfesta av kommunen og entreprenøren. Eige varmt boblebasseng eller boblekar er ikkje del av dette dokumenterte anlegget. Rong terapibasseng er eit anna tilbod. Dette seier ikkje om vanlege massasjedyser finst eller om temperatur og drift no. Ny kontroll seinast 30. juni 2027."},
  // Molde's August 2026 complete named folkebad inventory, same school
  // and ordinary warm basin. Current active registry ID14194 at
  // 15:36:41Z (MOLDE KOMMUNE owner/drifter), 62.777949,8.073759,
  // rounded 12m vs owner's exact 12.5. The old catalogue has exact
  // temperature provenance but no separate poolMeasurements stamp.
  {sectionId:"no-nesset-folkebad",website:"https://www.molde.kommune.no/kultur-idrett-og-fritid/fritid/svommehall-eidsvag/",
    destination:["Nesset folkebad","Molde kommune","1506","Nesset folkebad","Holtavegen 31, 6460 Eidsvåg","indoor",false],
    url:"https://www.molde.kommune.no/kultur-idrett-og-fritid/fritid/svommehall-eidsvag/",
    checkedAt:"2027-01-01T15:36:42.084Z",digest:"500002ff010957cc70ee6cd36c489c35dddeac61caa95240023cc59163af8d0a",
    proof:"Nesset folkebad har 12,5 meter innendørs basseng. Temperatur i vannet er ca. 28–29 grader. Garderober med dusj og badstue.",
    basinSource:"https://www.molde.kommune.no/kultur-idrett-og-fritid/fritid/svommehall-eidsvag/",
    basins:[["Basseng",undefined,12.5,[28,29]]],
    guidance:"Molde kommune beskriver ett 12,5-metersbasseng på Nesset folkebad, med oppgitt ca. 28–29 °C og garderober, dusj og badstue. Det nasjonale Anleggsregisteret bekrefter dette eksisterende svømmebassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes, eller om dagens vanntemperatur og drift; ny kontroll senest 30. juni 2027."},
  // The actual installed supplier and a municipal 2021 completed site
  // visit explicitly record one physical basin, subdivided with a movable
  // wall. Current municipality confirms warmer lanes 8–9, and the active
  // registry ID78500 at 15:36:41Z confirms the exact sole facility
  // (PORSGRUNN KOMMUNE owner/drifter), 59.13900319200813,9.669687713909934.
  // Preserve the independently published width25, not the supplier25.5.
  // https://www.uppsala.se/contentassets/5f367861e018405a985f25a1f9816778/26.-ny-simidrottsanlaggning-i-granby-samt-utredningsuppdrag-avseende-genomforande-utifran-framtida-behov-av-ytterligare-badanlaggningar.pdf#page=73
  {sectionId:"no-kjolnesbadet",website:"https://www.porsgrunn.kommune.no/kultur-idrett-fritid-og-frivillighet/idrett/svoemmehall/",
    destination:["Kjølnesbadet","Porsgrunn kommune","4001","Kjølnesbadet","Kjølnes Ring 60","indoor",false],
    url:"https://pooltech.no/porsgrunn-svommehall/",
    checkedAt:"2027-01-01T15:36:42.922Z",digest:"60e232e893dd39bc7ed8d66bea4425e19676a240fd4d2e06148604fc3569d65c",
    proof:"Anlegget har et 25×25,5 meteres basseng fra Myrtha Pool, med 2 stk hev/senk gulv fra Variopool på henholdsvis 2 og 4 baner.",
    basinSource:"https://www.visittelemark.no/produkter/kjolnesbadet",
    basins:[["Hovedbasseng","lap",25,[28,28]]],
    guidance:"Kjølnesbadet har ett fysisk basseng med hev-/senkegulv og bevegelig skillevegg for en varmere opplæringssone. Leverandøren dokumenterer det ferdige anlegget, og kommunen oppgir varmere vann i bane 8 og 9 til enkelte tider. Eget varmt boblebasseng eller boblekar er ikke en del av anlegget. Den varmere sonen beholdes. Dette sier ikke om vanlige massasjedyser finnes eller om temperaturen og funksjonene er tilgjengelige nå. Ny kontroll senest 30. juni 2027."},
  // Current municipal inventory and individually matched active public
  // national pool registry records, each with a single ordinary basin.
  // Ås's June 2024 municipal facility survey identifies the same one
  // warm pool; current registry ID6228 (15:32:25Z), owner/drifter ÅS
  // KOMMUNE, 59.669975,10.798768, coarse 13m vs owner's exact 12.5m.
  {sectionId:"no-as-svommehall",website:"https://www.as.kommune.no/tjenester/idrett-og-folkehelse/as-svommehall",
    destination:["Ås svømmehall","Ås kommune","3218","Ås svømmehall","Langbakken 45, 1434 Ås","indoor",false],
    url:"https://www.as.kommune.no/tjenester/idrett-og-folkehelse/as-svommehall",
    checkedAt:"2027-01-01T15:32:53.932Z",digest:"73ea59e9a200fa60105b5b926069ef0ab36c93d693d09b0d047595d23bf8905a",
    proof:"Om svømmehallen 12,5 meters basseng Varmtvannsbad med vanntemperatur på 32 grader Badstu Dybde basseng: 1 - 1,5 meter HC heis i basseng og HC garderober Max 25 personer i bassenget samtidig",
    basinSource:"https://www.as.kommune.no/tjenester/idrett-og-folkehelse/as-svommehall",
    basins:[["Varmtvannsbasseng","teaching",12.5,[32,32]]],
    guidance:"Ås kommune beskriver ett ordinært varmtvannsbasseng på 12,5 meter ved Ås ungdomsskole (oppgitt 32 °C). Kommunens anleggsoversikt og det nasjonale Anleggsregisteret bekrefter dette eksisterende bassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Det vanlige varmtvannsbassenget beholdes; dette sier ikke om vanlige massasjedyser finnes. Ny kontroll senest 30. juni 2027."},
  // Revetal's public and school municipal descriptions explicitly refer
  // to the same sole basin (different temperatures by use). Registry
  // ID37640 15:32:25Z, TØNSBERG KOMMUNE owner/drifter, 59.37413,
  // 10.267614, coarse 17m vs owner's 16.7m.
  {sectionId:"no-revetal-svommehall",website:"https://www.tonsberg.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall/revetal-svommehall/",
    destination:["Revetal svømmehall","Tønsberg kommune","3905","Revetal svømmehall","Kåpeveien 24, 3174 Revetal","indoor",false],
    url:"https://www.tonsberg.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall/revetal-svommehall/",
    checkedAt:"2027-01-01T15:32:54.108Z",digest:"d4484c1d92763ebe2ee6c5ef0a6a36f1c17d2cc467c9e38e42b27111a9b13d1c",
    proof:"Svømmehallen har ett basseng på 16,7 meter. Dybden er 95 cm på det grunneste og 3,1 m på det dypeste. Bassenget holder temperatur på mellom 32-33 grader.",
    basinSource:"https://www.tonsberg.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall/revetal-svommehall/",
    basins:[["Svømmebasseng",undefined,16.7,[32,33]]],
    guidance:"Tønsberg kommune beskriver uttrykkelig ett ordinært basseng på 16,7 meter, også bekreftet i det nasjonale Anleggsregisteret. Det er ikke dokumentert et eget varmt boblebasseng eller boblekar i svømmehallen. Publikumsbassengets oppgitte temperatur er 32–33 °C, mens skolesiden oppgir en annen temperatur; dette fastslår ikke temperaturen til enhver tid eller om vanlige massasjedyser finnes. Ny kontroll senest 30. juni 2027."},
  // Sivdammen's current municipal page and 2026 reopening refer to the
  // sole rehabilitated health pool. Registry ID55712 15:32:27Z,
  // TIME KOMMUNE owner/drifter, 58.736669,5.654904, coarse 12m vs 12.5.
  {sectionId:"no-sivdammen-helsebasseng",website:"https://www.time.kommune.no/tenester/kultur/symjehallar/sivdammen-helsebasseng/",
    destination:["Sivdammen helsebasseng","Time kommune","1121","Sivdammen helsebasseng","Røyrvika 10, 4340 Bryne, Norge","indoor",false],
    url:"https://www.time.kommune.no/tenester/kultur/symjehallar/sivdammen-helsebasseng/",
    checkedAt:"2027-01-01T15:32:54.580Z",digest:"d2fdaa73777fc166f3d8116edde2147bcb1fc382495b8e23ac0cd73243d60c7f",
    proof:"Sivdammen helsebasseng finn du i kjellaren i Sivdamsenteret på Bryne. Bassenget er 12,5 meter, 1,8 meter djupt og temperaturen i vatnet er 34 grader.",
    basinSource:"https://www.time.kommune.no/tenester/kultur/symjehallar/sivdammen-helsebasseng/",
    basins:[["Helsebasseng",undefined,12.5,[34,34]]],
    guidance:"Time kommune beskriv eitt 12,5-meters helsebasseng i kjellaren på Sivdamsenteret, oppgitt 34 °C og rehabilitert før gjenopning i 2026. Det nasjonale Anleggsregisteret stadfestar dette eksisterande bassenget. Eige varmt boblebasseng eller boblekar er ikkje ein del av det dokumenterte bassengtilbodet. Dette seier ikkje om vanlege massasjedyser finst eller om dagens temperatur og drift. Ny kontroll seinast 30. juni 2027."},
  // Smøla's exact rental page identifies Bakkamyra as the same Dyrnes
  // Vestsmøla samfunnshus; state inspector's 2014 description confirms
  // one 12m pool. Active registry ID23752 15:32:27Z, SMØLA KOMMUNE
  // owner/drifter, 63.422898,7.850299, length12.
  {sectionId:"no-smola-svommehall",website:"https://www.smola.kommune.no/tjenester/kultur-natur-og-fritid/idrett/idrettsanlegg/svommehallen-informasjon-og-apningstider/",
    destination:["Smøla svømmehall","Smøla kommune","1573","Smøla svømmehall","Vestsideveien 2565, 6570 Smøla","indoor",false],
    url:"https://www.smola.kommune.no/tjenester/kultur-natur-og-fritid/idrett/idrettsanlegg/svommehallen-informasjon-og-apningstider/",
    checkedAt:"2027-01-01T15:32:54.797Z",digest:"f3e94989377d399075dda25d875d251b8400db402f750433d3d4da31a7d931a7",
    proof:"Temperaturen i bassenget holder konstant 29,5 grader. Bassenget er 12 meter langt og 1 m og 40 cm på den dypeste delen.",
    basinSource:"https://www.smola.kommune.no/tjenester/kultur-natur-og-fritid/idrett/idrettsanlegg/svommehallen-informasjon-og-apningstider/",
    basins:[["Svømmebasseng",undefined,12,[29.5,29.5]]],
    guidance:"Smøla kommune beskriver ett ordinært 12-metersbasseng på Dyrnes i Vestsmøla samfunnshus, også kalt Bakkamyra, med oppgitt temperatur 29,5 °C. Det nasjonale Anleggsregisteret bekrefter dette eksisterende bassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget, hverken ved publikumstid eller avtalt leie. Dette sier ikke om vanlige massasjedyser finnes eller om dagens åpning og temperatur. Ny kontroll senest 30. juni 2027."},
  // Rennesøy's dedicated facilities listing and exact sole active school
  // pool registry ID37516 15:32:25Z, STAVANGER KOMMUNE owner/drifter,
  // 59.105501,5.699075, coarse12m are consistent. The generic rules
  // referring to child pools and Gamlingen/Stavanger strength rooms
  // appear verbatim on other city pool pages, including Finnøy; do not
  // import those unrelated facilities into this exact inventory.
  {sectionId:"no-rennesoyhallen",website:"https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/rennesoysvommehall/",
    destination:["Rennesøyhallen","Stavanger kommune","1103","Rennesøyhallen","Håvasteinveien 105","indoor",false],
    url:"https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/rennesoysvommehall/",
    checkedAt:"2027-01-01T15:32:54.402Z",digest:"5be73d70f46cd75757b3a502de9d6998010ccf4f8061dd62e6ef1f160b5986f7",
    proof:"Fasiliteter 12,5 X 10 meters basseng med dybde på 0,9-1,7 meter Temperatur 28-32 grader 2 garderober og 1 HC garderobe Bassengheis",
    basinSource:"https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/rennesoysvommehall/",
    basins:[["Hovedbasseng","leisure",12.5,[28,32]]],
    guidance:"Stavanger kommune beskriver ett ordinært 12,5 × 10 m basseng på Rennesøyhallen med oppgitt temperatur 28–32 °C, bekreftet av det nasjonale Anleggsregisteret. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Kommunens generelle regler om barnebasseng gjelder flere haller og dokumenterer ikke et ekstra basseng på Rennesøy. Dette sier ikke om vanlige massasjedyser eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},
  // Sel's current complete municipal inventory names a single ordinary
  // pool at each separately addressed hall, independently corroborated
  // by the municipality's 2015 public facility description and current
  // public national Anleggsregisteret records. Native January 1 lookup
  // 15:29:21Z Otta ID14612 existing, owner/drifter SEL KOMMUNE,
  // coordinates 61.775448, 9.541087; 25 x 10m. Heidal ID48091
  // 15:29:22Z existing, owner/drifter SEL KOMMUNE, 61.741898, 9.307321;
  // 12m coarse registry length, owner exact 12.5m retained.
  // https://backoffice.anleggsregisteret.no/map-search
  {sectionId:"no-otta-svommehall",website:"https://www.sel.kommune.no/tjenester/kultur-og-fritid/svommehaller/",
    destination:["Otta svømmehall","Sel kommune","3437","Otta svømmehall","Skansen 5A, 2670 Otta","indoor",false],
    url:"https://www.sel.kommune.no/tjenester/kultur-og-fritid/svommehaller/",
    checkedAt:"2027-01-01T15:29:53.084Z",digest:"06fa4f9d2743f84e82227eefe2880c3cfa25ad9074e49a87c6263990f95653b7",
    proof:"Otta svømmehall er et 25 meters basseng. Dybde fra 0.9 meter til 1,8 meter. Temperaturen er 30 grader hele uken. Otta svømmehall har badstuer.",
    basinSource:"https://www.sel.kommune.no/tjenester/kultur-og-fritid/svommehaller/",
    basins:[["25 m basseng","lap",25,30]],
    guidance:"Sel kommune beskriver ett 25-meters ordinært svømmebasseng med publisert vanntemperatur 30 °C og badstuer på Otta. Det nasjonale Anleggsregisteret bekrefter dette eksisterende svømmebassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes, eller om bassengtemperaturen faktisk er 30 °C til enhver tid; ny kontroll senest 30. juni 2027."},
  {sectionId:"no-heidal-svommehall",website:"https://www.sel.kommune.no/tjenester/kultur-og-fritid/svommehaller/",
    destination:["Heidal svømmehall","Sel kommune","3437","Heidal svømmehall","Heidalsvegen 1589, 2676 Heidal","indoor",false],
    url:"https://www.sel.kommune.no/tjenester/kultur-og-fritid/svommehaller/",
    checkedAt:"2027-01-01T15:29:53.084Z",digest:"06fa4f9d2743f84e82227eefe2880c3cfa25ad9074e49a87c6263990f95653b7",
    proof:"Heidal svømmehall har et 12,5 meters basseng. Dybde fra 90 cm til 155 cm. Temperaturen er 33 grader hele uken.",
    basinSource:"https://www.sel.kommune.no/tjenester/kultur-og-fritid/svommehaller/",
    basins:[["12.5 m basseng","lap",12.5,33]],
    guidance:"Sel kommune beskriver ett ordinært 12,5-metersbasseng i Heidal med publisert vanntemperatur 33 °C. Det nasjonale Anleggsregisteret bekrefter det eksisterende opplæringsbassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette utelukker ikke vanlige massasjedyser eller temperaturvariasjon. Det ordinære varme bassenget beholdes; kontroller sesongens drift med kommunen. Ny kontroll senest 30. juni 2027."},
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
  // Exact current Kolvereid owner pool page independently enumerates the
  // same two basins (14:55:22.469Z digest06a60742280f6cc5dd148a12b3daae3b16a7bbe6e0efc17aecf75dbc5f3c8718).
  // Completed supplier documents exactly two separate completed steel
  // projects (lap and movable-floor) at named arena, adjacent street10:
  // https://www.berndorf-baederbau.com/en/referenzen/2209
  // 14:55:49.080Z digest1590b4aaf27780f72ccb49619ce6c1a8d48455617fe32969078ffc89068685e7.
  // Current exact public address12 remains the owner identity, not supplier
  // address. Preserve both unknown temperatures and existing lane proof.
  {sectionId:"no-naeroysund-arena-svommehall",
    website:"https://www.naroysund.kommune.no/tjenester/kultur-og-fritid/idrett-og-idrettsbygg/svommehaller/naroysund-arena-kolvereid-svommehall/",
    destination:["Nærøysund Arena Svømmehall","Nærøysund kommune","5060","Nærøysund Arena Svømmehall","Sentrumsgata 12","indoor",false],
    url:"https://www.naroysund.kommune.no/tjenester/kultur-og-fritid/idrett-og-idrettsbygg/idrettshaller/naroysund-arena/",
    checkedAt:"2027-01-01T14:55:48.639Z",digest:"2114d18088aa6c012e7f5af9d5369b5eec8b6993d56fbcd1a5deb3465b86d154",
    proof:"Lengst vest i bygget ligger svømmehallen med to basseng. Ett 25-meters basseng med seks svømmebaner og stupetårn på den dype delen av bassenget. Det er også et 12,5-meters varmtvannsbasseng med hev- og senkbar bunn og rullestolrampe.",
    basins:[["Hovedbasseng","lap",25,undefined,"unknown"],["Varmtvanns- og opplæringsbasseng","teaching",12.5,undefined,"unknown"]],
    guidance:"Nærøysund kommune beskriver to ordinære bassenger i svømmehallen på Kolvereid: 25-meters treningsbasseng og 12,5-meters varmtvanns- og opplæringsbasseng. Bassengleverandøren dokumenterer de samme to bassengene i ferdigstilt anlegg. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; de eksakte vanntemperaturene er ikke bekreftet. Ny kontroll senest 30. juni 2027."},
  // Current municipality exact public Smia complete two physical pools.
  // Delegated club post-opening November2025 actual public facility
  // inventory independently names exactly lap and therapy (plus sauna),
  // https://leksvikil.no/svomming/folkebad-hostvinter-2025
  // native14:55:39.013Z digestbf8c285ef975f5191c7b16a5297a083a11562a444bdb034aeab09d49297233c5.
  // Current owner confirms same two after 2019 completion; no scope change
  // from 2026 seasonal closure. Retain normal therapy32 and lap27–28.
  {sectionId:"no-smia-svommehall",
    website:"https://www.indrefosen.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommehaller/",
    destination:["Smia svømmehall","Indre Fosen kommune","5054","Smia svømmehall","Hallveien 24, 7120 Leksvik","indoor",false],
    url:"https://www.indrefosen.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommehaller/",
    checkedAt:"2027-01-01T14:55:58.873Z",digest:"d3cb0ae0920ea4281cd701718d519369d5b7948d4d3414beb074ef3f9846c827",
    proof:"Her finner du et 25 meters svømmebasseng og et 12,5 meters terapibasseng. 25 meters-bassenget inneholder et meterhøyt sviktbrett og et tre meter høyt stupetårn. Temperaturen i 25 meters-bassenget ligger mellom 27 og 28 grader. Terapibassenget har 32 grader ved vanlig bruk.",
    basinSource:"https://www.indrefosen.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommehaller/",
    basins:[["25 m basseng","lap",25,[27,28]],["12.5 m basseng","teaching",12.5,32]],
    guidance:"Indre Fosen kommune beskriver to ordinære bassenger i Smia: et 25-meters svømmebasseng og et 12,5-meters terapibasseng. Leksvik ILs egne besøkendeopplysninger beskriver samme to bassenger. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes eller om terapibassenget er i drift ved besøk. Ny kontroll senest 30. juni 2027."},
  // Municipal November19 current complete two steel basins and regional
  // tourism likewise (14:59:34.177Z digest75d1a916832c5f00d6340865cad35836fb4e43af21208e7e559faeedfa97d8bb).
  // Independent post-opening timber project report explicitly confirms
  // public bathing consisting of two pools:
  // https://www.tenktre.no/a/skyskraperen-i-brumunddal
  // native14:59:33.207Z digestd4dbb482fb46c744cdd6d2c72ed69c8d80b5741db0c2d894c33f940da8b663e5.
  // Hotel/apartments and dry gym are distinct uses, no transferred facts.
  {sectionId:"no-mjosbadet",
    website:"https://www.ringsaker.kommune.no/tjenester/kultur-natur-og-fritid/idrett-og-friluftsliv/svommebasseng/mjosbadet-i-brumunddal",
    destination:["Mjøsbadet","Ringsaker kommune","3411","Mjøsbadet","Tårnvegen 57, 2380 Brumunddal","indoor",false],
    url:"https://www.ringsaker.kommune.no/tjenester/kultur-natur-og-fritid/idrett-og-friluftsliv/svommebasseng/mjosbadet-i-brumunddal",
    checkedAt:"2027-01-01T14:59:32.526Z",digest:"15da72dfced10e1551cd532fa0f45ddd2b55e5d3ffba2d6067d16e82e56900b9",
    proof:"Mjøsbadet består av to svømmebasseng som begge er etablert i stål. Hovedbasseng/konkurransebasseng: 18 x 25 meter Dybde: 130 cm - 200 cm Temperatur: 27-28 °C. Kapasitet: 90 personer pr. time Terapibasseng: 12 x 25 meter Dybde: 80 cm - 160 cm Temperatur: 33-34 °C. Kapasitet: 69 personer pr. time",
    basinSource:"https://www.ringsaker.kommune.no/tjenester/kultur-natur-og-fritid/idrett-og-friluftsliv/svommebasseng/mjosbadet-i-brumunddal",
    basins:[["Konkurransebasseng","lap",25,[27,28]],["Terapibasseng","teaching",25,[33,34]]],
    guidance:"Ringsaker kommune beskriver to ordinære stålbassenger i Mjøsbadet, et 25-meters konkurransebasseng og et 25-meters terapibasseng. Det offentlige badeanlegget er også uavhengig beskrevet med to bassenger etter åpningen. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte kommunale anlegget. Dette sier ikke om vanlige massasjedyser finnes, eller om hotelltilbud i Mjøstårnet; ny kontroll senest 30. juni 2027."},
  // Current operator exact full public swimming areas, lap, teaching and
  // separate diving pool (15:06:40.545Z a52dde9290e754a6039369ce869220df1f0d73fa06b303e1b67f15cd772244fe).
  // Independently completed whole-building case study names three
  // conventional steel pools, wet and dry public rooms, not a bubble bath.
  // Teaching temperature remains unknown because independent older regional
  // tourism and newer operator values conflict; do not resolve from this.
  {sectionId:"no-vossabadet",website:"https://vossabadet.no/",
    destination:["Vossabadet","Vossabadet og Voss Idrettshall KF","4621","Vossabadet","Idrottsvegen 14, 5700 Voss","indoor",false],
    url:"https://www.godeidrettsanlegg.no/forbildeanlegg/vossabadet",
    checkedAt:"2027-01-01T15:06:40.696Z",digest:"3e7fe222c06c9da606717a6b04c6d64e94bee7731844ac7a5c79a969580bb54b",
    proof:"Det er stålbasseng i alle dei tre bassenga, og bassenget for opplæring har hev-/senk-botn med djupn frå 0-1600mm.",
    basinSource:"https://vossabadet.no/fasiliteter/",
    basins:[["25-meters basseng","lap",25,[28,28]],["Opplæringsbasseng","teaching",undefined,undefined,"unknown"],["Stupebasseng","diving",undefined,[28,28]]],
    guidance:"Vossabadet oppgir tre ordinære basseng: 25-metersbasseng, opplæringsbasseng og eige stupebasseng. Den ferdigstilte hallen er uavhengig dokumentert med dei same tre bassenga. Eige varmt boblebasseng eller boblekar er ikkje ein del av det dokumenterte anlegget. Dette seier ikkje om vanlege massasjedyser finst; vanntemperaturen i opplæringsbassenget er ikkje avklart. Ny kontroll seinast 30. juni 2027."},
];
export const norwegianOrdinaryPoolReviews=rows.map(({proof,guidance,...row})=>({
  ...row,until,norwegianOrdinaryPoolValidTo:validTo,absent:["hotTub"],
  amenities:{hotTub:proof},amenityGuidance:{hotTub:guidance}
}));
export function recordNorwegianOrdinaryPoolAbsence(section,review,source){
  const pin=norwegianOrdinaryPoolReviews.find(r=>r.sectionId===section.id);
  // The exact Kolvereid owner names two ordinary basins in its current
  // inventory, but historical records only attach lane provenance; no
  // poolMeasurements or nominal temperatures have been established.
  const naroysund=pin?.sectionId==="no-naeroysund-arena-svommehall";
  const measurements=section.sources?.poolMeasurements;
  const nesset=pin?.sectionId==="no-nesset-folkebad";
  const hokksund=pin?.sectionId==="no-hokksund-svommehall";
  const elverum=pin?.sectionId==="no-elverum-svommehall";
  const hokksundLap=section.pools?.[0],hokksundFacts=section.sources?.facts;
  const nessetTemp=section.pools?.[0]?.temperatureSource;
  const naroysundLane=section.pools?.find(p=>p.name==="Hovedbasseng")?.lanesSource;
  const measurementWitness=naroysund
    ? measurements===undefined&&naroysundLane?.url===pin.website&&
      naroysundLane.checkedAt==="2026-12-07T22:48:28.115Z"&&
      section.pools.find(p=>p.name==="Hovedbasseng")?.lanes===6
    : nesset ? measurements===undefined&&section.pools?.length===1&&
      isDeepStrictEqual(nessetTemp,{url:pin.basinSource,checkedAt:"2026-12-07T23:49:15.803Z"})
    : hokksund ? measurements===undefined&&hokksundLap?.lanes===6&&
      isDeepStrictEqual(hokksundLap.lanesSource,{url:pin.basinSource,checkedAt:"2026-12-07T22:48:28.115Z"})&&
      hokksundFacts?.url===pin.basinSource&&Number.isFinite(Date.parse(hokksundFacts.checkedAt))&&
      section.pools.every(pool=>isDeepStrictEqual(pool.temperatureSource,hokksundFacts))
    : measurements?.url===pin?.basinSource&&Number.isFinite(Date.parse(measurements?.checkedAt))&&
      Date.parse(measurements.checkedAt)<=Date.parse(elverum?"2027-01-01T16:55:16.848Z":pin.checkedAt);
  if(!pin||!isDeepStrictEqual(pin,review)||section.environment!=="indoor"||
    section.website!==pin.website||section.name!==pin.destination[3]||section.address!==pin.destination[4]||
    Boolean(section.reservationOnly)!==pin.destination[6]||section.poolCount!==pin.count||
    !measurementWitness||
    source.url!==pin.url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(until)))return false;
  const pools=section.pools;
  if(!Array.isArray(pools)||pools.length!==pin.basins.length)return false;
  for(const [name,kind,length,temp,field="temperature"] of pin.basins){
    const same=pools.filter(p=>p.name===name);
    if(same.length!==1)return false;
    const pool=same[0];
    if(pin.sectionId==="no-kjolnesbadet"&&(pool.width!==25||pool.lanes!==10||
      pool.lanesSource?.url!==pin.basinSource||!Number.isFinite(Date.parse(pool.lanesSource.checkedAt))||
      Date.parse(pool.lanesSource.checkedAt)>Date.parse(pin.checkedAt)))return false;
    if(pool.kind!==kind||pool.length!==length||(pool.quantity??1)!==1||pool.swimLength!==undefined||
      ["temperature","temperatureApproximate","temperatureRangeApproximate","temperatureMinimum"].some(k=>k!==field&&pool[k]!==undefined))return false;
    // The independently described third Austrått basin is explicitly
    // conventional moveable-floor teaching; its temperature is unknown.
    // Kolvereid's exact complete two named conventional basins have no
    // stated nominal temperature either. Allow only these exact missing
    // observations, never a generic unknown-temperature exception.
    if(field==="unknown"){
      const austrattUnknown=pin.sectionId==="no-austratt-svommehall"&&name==="Hev og senk-basseng";
      const naroysundUnknown=naroysund&&["Hovedbasseng","Varmtvanns- og opplæringsbasseng"].includes(name);
      const vossUnknown=pin.sectionId==="no-vossabadet"&&name==="Opplæringsbasseng";
      const hjeltefjordUnknown=pin.sectionId==="no-hjeltefjorden-arena-svommehall"&&["Hovudbasseng","Barnebasseng"].includes(name);
      const elverumUnknown=elverum&&name==="Barnebasseng";
      const ostersundUnknown=pin.sectionId==="no-ostersund-svommehall"&&name==="Svømmebasseng"&&isDeepStrictEqual(pool.depth,[1.3,2.5]);
      if((!austrattUnknown&&!naroysundUnknown&&!vossUnknown&&!hjeltefjordUnknown&&!elverumUnknown&&!ostersundUnknown)||pool.temperatureSource!==undefined)return false;
    }else if(elverum&&name==="Svømmebasseng"){
      if(pool.width!==12.5||!isDeepStrictEqual(pool[field],temp)||
        pool.temperatureSource?.url!=="https://www.medley.no/dokumenter/innbydelser/2026/Desember/20261205ElverumSvOmmingJulesvOm2026I.pdf"||
        !(Date.parse(pool.temperatureSource.checkedAt)>=Date.parse("2027-01-01T13:36:49.717Z"))||
        !(Date.parse(pool.temperatureSource.checkedAt)<=Date.parse(pin.checkedAt)))return false;
    }else if(!isDeepStrictEqual(pool[field],temp)||pool.temperatureSource?.url!==pin.basinSource||
      !Number.isFinite(Date.parse(pool.temperatureSource.checkedAt))||
      Date.parse(pool.temperatureSource.checkedAt)>Date.parse(pin.checkedAt))return false;
  }
  const prior=section.amenities.hotTub;
  if(prior?.available!=null||prior?.source||prior?.validTo||prior?.guidance)return false;
  section.amenities.hotTub={available:false,source:{url:pin.url,checkedAt:pin.checkedAt},
    validTo,guidance:pin.amenityGuidance.hotTub};return true;
}
