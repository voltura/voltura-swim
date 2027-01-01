import { isDeepStrictEqual } from "node:util";

// Complete, individually verified current municipal basin inventories.
// These are finite observations of the absence of a separate warm
// whirlpool/bubble tub, not inferences from a cool temperature alone,
// and do not rule out ordinary massage jets or future changes.
const until = "2027-06-30T22:00:00Z";
const validTo = "2027-06-30";
const rows = [
  // Anleggsregisteret public map search "Tananger svømmehall",
  // 2027-01-01T12:16:12.631Z: active exact ID24425 (one indoor
  // training/competition pool; only other matching entry outdoor changing).
  // SOLA KOMMUNE owner/drifter, Sola, 58.937507, 5.599686,
  // length25; registry width rounded 8m vs operator 8.5m.
  // https://backoffice.anleggsregisteret.no/map-search
  {sectionId:"no-tananger-svommehall",
    destination:["Tananger svømmehall","Sola kommune","1124","Tananger svømmehall","Skoletunet 1","indoor",false],
    url:"https://www.sola.kommune.no/kultur-fritid-og-idrett/idrettsanlegg-og-lokaler/svommehaller/tananger-svommehall/",
    checkedAt:"2027-01-01T12:20:01.397Z",digest:"c51d7f1e74457079668546eb174cb9b7af79272e79d4415389bf241a1a822560",
    basin:["Hovedbasseng",25,28.5],
    proof:"Fasiliteter Bassengstørrelse: 25 x 8,5 meter med 4 baner. Dybde: 0,9 meter på det grunneste og 3,4 meter på det dypeste. Temperaturen: 28,5 grader. Stupebrett: 1 meter 2 badstuer, en for damer og en for herrer",
    guidance:"Sola kommune beskriver ett 25 × 8,5 m svømmebasseng (28,5 °C) og to badstuer. Det nasjonale Anleggsregisteret bekrefter dette eksisterende svømmebassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes, eller om anlegget senere endres; ny kontroll senest 30. juni 2027."},
  // Anleggsregisteret public map search "Finnøy",
  // 2027-01-01T12:17:17.680Z active ID9394, sole named Finnøy
  // svømmebasseng, indoor teaching pool, STAVANGER KOMMUNE owner/drifter,
  // 59.174533, 5.871736, registry length12m rounded vs owner12.5m, width10.
  // https://backoffice.anleggsregisteret.no/map-search
  {sectionId:"no-finnoy-svommebasseng",
    destination:["Finnøy svømmebasseng","Stavanger kommune","1103","Finnøy svømmebasseng","Hagabakken 1, 4160 Finnøy","indoor",false],
    url:"https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/finnoy-sentralskule-svommebasseng/",
    checkedAt:"2027-01-01T12:20:01.630Z",digest:"e9986a35cb7a2aa78689df7fef1f69a937a3bcc6b2187cd45a4a2c0a75ef2e4f",
    basin:["Hovedbasseng",12.5,28],
    proof:"Fasiliteter 12,5 X 10 meters basseng med dybde på 0,9-1,5 meter Temperatur 28 grader 2 garderober med felles badstue og 1 HC garderobe Rullestol til basseng og bassengheis",
    guidance:"Stavanger kommune beskriver ett 12,5 × 10 m svømmebasseng (28 °C), garderober og felles badstue ved Finnøy sentralskule. Anleggsregisteret bekrefter det eksisterende opplæringsbassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},
  // Completed commissioned architect describes entire hall as a single
  // 12.5x25m basin and adjacent containers for toilets/reception/changing/
  // technical rooms. 2027-01-01T12:18:04.575Z
  // https://nunoarkitektur.no/prosjekter/bad/t%C3%B8yen-midlertidig-bad
  // SHA256 51e5e9893f495266aed300a9b34db4616f5b78dc780fcc0a9ae65906f8a5293e.
  // Oslo comparative existing-anlage table 2023 likewise exact Økern one
  // 25m six-lane basin (2024 assessed condition); current owner corroborates.
  // https://www.oslo.kommune.no/get-file/1122656/3c643686920a04b1d511fca5aaa16f191c43d95016505073a9a76535e78eedc4
  {sectionId:"no-okern-bad",
    destination:["Økern bad","Oslo kommune","0301","Økern bad","Økern Torgvei 2","indoor",false],
    url:"https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/okern-bad/",
    checkedAt:"2027-01-01T12:20:01.690Z",digest:"607b62cff420e9bbc6ac9828dc9bcf4c9734eb26c563e63efe5884bf6f896a2c",
    basin:["25-metersbasseng",25,28],
    proof:"Basseng og fasiliteter 25-metersbasseng Lengde: 25 meter Dybde: 1,10-1,60 meter Temperatur: 28 grader Garderober Garderober med skap (ta med egen hengelås) Familiegarderobe som kan benyttes av HC-brukere Tilpasset personer med funksjonsnedsettelser HC-heis/bassengheis",
    guidance:"Oslo kommune beskriver ett 25 m svømmebasseng (28 °C) ved Økern bad. Arkitektens ferdigstilte anleggsbeskrivelse bekrefter det ene bassenget og garderobene ved siden av. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes, eller om et eventuelt flyttet eller ombygget anlegg; ny kontroll senest 30. juni 2027."},
  // Active sole national registry pool 3399, Bjerkvik svømmehall, Narvik,
  // Narvik kommune owner/drifter, 68.552695,17.554088, length25.
  // Public registered name search 2027-01-01T12:22:46.322Z.
  {sectionId:"no-bjerkvik-svommehall",
    destination:["Bjerkvik svømmehall","Narvik kommune","1806","Bjerkvik svømmehall","Nattmålsveien 11, 8530 Bjerkvik","indoor",false],
    url:"https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/bjerkvik-svommehall/",
    checkedAt:"2027-01-01T12:22:53.946Z",digest:"3bbffd6c74813a26ff037c5a8b2c13eda3fb064ea0a808b76478e594b09b1e5a",
    basin:["25 m basseng",25,27.5,"temperatureApproximate"],
    proof:"Bjerkvik svømmehall, med sitt 25-meters basseng og tilknyttet badstue",
    guidance:"Narvik kommune beskriver ett 25-meters svømmebasseng (gjennomsnittlig ca. 27,5 °C) og tilknyttet badstue i Bjerkvik. Anleggsregisteret bekrefter dette eksisterende svømmebassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},
  // Active sole registry pool 41250 Nordby skole svømmehall, Ås,
  // ÅS KOMMUNE owner/drifter, 59.725908,10.763451, length25.
  // Public name search 2027-01-01T12:22:47.320Z.
  {sectionId:"no-nordby-svommehall",
    destination:["Nordby svømmehall","Ås kommune","3218","Nordby svømmehall","Emily Kirkeruds vei 6, 1407 Vinterbro","indoor",false],
    url:"https://www.as.kommune.no/tjenester/idrett-og-folkehelse/nordby-svommehall",
    checkedAt:"2027-01-01T12:22:54.025Z",digest:"7110d8c1d4e229740aa1e354a4823ac1b8a7685c8e325dde64dbd4d89d849c3d",
    basin:["Svømmebasseng",25,28,"temperatureApproximate"],
    proof:"Om svømmehallen 25 meters basseng Vanntemperatur ca 28 grader Dybde basseng: 1-2 meter Badstu",
    guidance:"Ås kommune beskriver ett 25 m svømmebasseng (ca. 28 °C) og badstue ved Nordby skole. Anleggsregisteret bekrefter det eksisterende bassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},
  // Sole active registry pool 37115 Remmen svømmehall, HALDEN KOMMUNE
  // owner/drifter, 59.1292,11.353023, length25. Public name search
  // 2027-01-01T12:22:51.739Z and current municipal complete hall facts.
  {sectionId:"no-remmen-svommehall",
    destination:["Remmen svømmehall","Halden kommune","3101","Remmen svømmehall","B.R.A. veien 4, 1781 Halden","indoor",false],
    url:"https://www.halden.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/idrettsanlegg/remmen-svommehall/",
    checkedAt:"2027-01-01T12:22:53.992Z",digest:"88742d43f81a149f5fded39ef480f208e1cfb1ef0ddd3f162682eda3087741fa",
    basin:["Svømmebasseng",25,28,"temperatureApproximate"],
    proof:"Fakta om svømmehallen Bassengets lengde er 25 meter. Dybden er 90 centimeter på det grunneste. Det grunne partiet går gradvis fra 90 centimer utover til cirka 1,60 meter. Det grunne partiet utgjør omlag 2/3 av bassengets lengde. Deretter går det bratt ned til 3 meter. På det dypeste er det 3,10 meter. Vannet i svømmehallen holder ca 28 grader.",
    guidance:"Halden kommune beskriver ett 25-meters svømmebasseng ved Remmen, med dybder fra 0,9 til 3,1 meter og ca. 28 °C. Anleggsregisteret bekrefter det eksisterende bassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},
  // Active sole registry pool 58534 Skjetten folkebad 25m basseng,
  // LILLESTRØM KOMMUNE owner/drifter, 59.960837,10.996177, length25,
  // public name search 2027-01-01T12:22:50.961Z.
  {sectionId:"no-skjetten-svommehall",
    destination:["Skjetten svømmehall","Skjetten svømmehall","3205","Skjetten svømmehall","Skjettenveien 78, 2013 Skjetten","indoor",false],
    website:"https://www.tritonlillestrom.no/folkebad",
    url:"https://www.lillestrom.kommune.no/kultur-fritid-og-friluftsliv/idrettsanlegg-og-baner/svommehaller-og-badeplasser/skjetten-folkebad/",
    checkedAt:"2027-01-01T12:22:54.039Z",digest:"7491f2040b975875be795de5c6ca2f8892ecd2ddf13f67080e68a5d5a38dcbc6",
    basin:["Hovedbasseng",25,28,"temperatureApproximate"],
    proof:"Om bassenget Vanntemperatur: Ca. 28 grader Lengde på basseng: 25 meter Dybde: Fra 1 - 2 meter Garderober: Adskilte dame- og herregarderober Badstue: Kun i svømmehallen på Skjetten",
    guidance:"Lillestrøm kommune beskriver ett 25-meters basseng (ca. 28 °C), garderober og badstue ved Skjetten folkebad, med Triton som arrangør av folkebadet. Anleggsregisteret bekrefter det eksisterende bassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},
  // Active sole registry pool 39638 Volla svømmehall 25m, LILLESTRØM
  // KOMMUNE owner/drifter, 59.958827,11.039734, length25.
  // Public name search 2027-01-01T12:22:52.261Z.
  {sectionId:"no-volla-svommehall",
    destination:["Volla svømmehall","Triton Lillestrøm svømme- og triatlonklubb","3205","Volla svømmehall","Nittedalsgata 59, 2000 Lillestrøm","indoor",false],
    url:"https://www.lillestrom.kommune.no/kultur-fritid-og-friluftsliv/idrettsanlegg-og-baner/svommehaller-og-badeplasser/volla-folkebad/",
    checkedAt:"2027-01-01T12:22:54.055Z",digest:"9220e8ef7dcc14ae19703a900bfd8b58e1304926c1f1ae63799e1a57a110833a",
    basin:["Svømmebasseng",25,28,"temperatureApproximate"],
    proof:"Om bassenget Vanntemperatur: Ca. 28 grader Lengde på basseng: 25 meter Dybde: Fra 1 - 2 meter Garderober Adskilt",
    guidance:"Lillestrøm kommune beskriver ett 25-meters basseng (ca. 28 °C) med separate garderober ved Volla, med Triton som arrangør av folkebadet. Anleggsregisteret bekrefter det eksisterende bassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},
  // Completed commissioned architect (Lille Frøen) exact new Langhusbadet
  // opened Jan2025, one steel 25x21m basin, adjacent facility rooms.
  // https://www.arklf.no/langhusbadet, 2027-01-01T12:23:28.313Z
  // SHA256 94b204f6a1db9e770b34651b9dee2bab1f13d30a56592006b01ce1f471b75e6e.
  {sectionId:"no-langhusbadet",
    destination:["Langhusbadet","Nordre Follo kommune","3207","Langhusbadet","Berghagan 6A","indoor",false],
    url:"https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/langhus-bad/",
    checkedAt:"2027-01-01T12:22:54.140Z",digest:"f1675dcd93bd75120086efa2893fc38f2b6ff36f421443ee69a5918c1d14a01d",
    basin:["Konkurransebasseng",25,28],
    proof:"Kort om svømmehallen Vanntemperaturen er 28 grader. Bassenget er på 25m x 21m (konkurransebasseng) og er inndelt i åtte baner. Tre baner har heve- og senkbar bunn.",
    guidance:"Nordre Follo kommune beskriver ett 25 × 21 m konkurransebasseng (28 °C) med tre regulerbare banebunner. Arkitektens ferdigstilte prosjektbeskrivelse bekrefter den samme bassengutformingen i anlegget som åpnet i 2025. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},
  // Active sole registry ID19290 same Knapstad school teaching pool,
  // Indre Østfold kommune owner/drifter, coords59.624996,11.023469;
  // rounded 12m vs direct municipal whole-hall rental 12.5m.
  // Public name search 2027-01-01T12:22:46.763Z. Current public municipal
  // rental unit1815 tenant4822 Tomterveien15/17 exposes one complete
  // 10x12.5m hall, approx28°C, two changing rooms, rents entire hall,
  // and current municipal Folkebad site explicitly links same provider.
  {sectionId:"no-knapstad-svommehall",
    destination:["Knapstad svømmehall","Indre Østfold kommune","3118","Knapstad svømmehall","Tomterveien 15, 1823 Knapstad","indoor",false],
    website:"https://www.io.kommune.no/tjenester/kultur-idrett-og-fritid/kultur-og-fritidsaktiviteter/svommehaller-og-bad/folkebadet-pa-knapstad/",
    url:"https://www.io.kommune.no/tjenester/kultur-idrett-og-fritid/se-ledige-lokaler/",
    knapstadBookup:true,
    checkedAt:"2027-01-01T12:25:20.036Z",digest:"9f0d1858e926e2141bc5ef1e2e0432c1ac879b0d5bff1a01ad2b149ea6af9400",
    basin:["Svømmebasseng",12.5,28,"temperatureApproximate","teaching"],
    proof:"Svømmehall 10 x 12,5 meter · Vannet i svømmehallen holder ca 28 grader.",
    guidance:"Indre Østfold kommunes utleieopplysninger beskriver hele svømmehallen på Knapstad skole: ett 12,5 × 10 m basseng (ca. 28 °C) og to garderober. Anleggsregisteret bekrefter det eksisterende opplæringsbassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes eller om plasser er tilgjengelige; ny kontroll senest 30. juni 2027."},

  // Sole active registry ID28146 Riska svømmehall, Sandnes municipality
  // owner/drifter, 58.926902220162994,5.845017314022698, length25.
  // Public name search 2027-01-01T12:28:10.511Z. Current municipal
  // complete own facility facts independently confirm the existing
  // separate secondary 28°C source; preserve that source and geometry.
  {sectionId:"no-riska-svommehall",
    destination:["Riska svømmehall","Sandnes kommune","1108","Riska svømmehall","Nøtteskjellveien 9, 4310 Hommersåk","indoor",false],
    website:"https://svom.no/svommehall/hommersak",
    url:"https://www.sandnes.kommune.no/artikkel/riska-svoemmehall",
    checkedAt:"2027-01-01T12:28:37.930Z",digest:"eea2f2b817ab46ca5ebbde54af6d387cfced116a584397179b84dcc8aaf54642",
    basin:["25 m basseng",25,28,"temperature","lap","https://svom.no/svommehall/hommersak"],
    proof:"25 meter langt basseng 6 baner med startblokker Vanntemperatur på 28 grader 1-meters og 3-meters sviktbrett, fem meter tårnstup og vannsklie",
    guidance:"Sandnes kommune beskriver ett 25-meters svømmebasseng (28 °C) med stupeanlegg og vannsklie ved Riska. Anleggsregisteret bekrefter dette eksisterende svømmebassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},
  // Sole active registry ID1491 Åsnes ungdomsskole, svømmehall 25m,
  // ÅS KOMMUNE owner/drifter, 60.61212888384632,12.019085381180048.
  // Public name search 2027-01-01T12:28:11.892Z.
  {sectionId:"no-asnes-svommehall",
    destination:["Åsnes svømmehall","Åsnes kommune","3418","Åsnes svømmehall","Skolevegen 11, 2270 Flisa","indoor",false],
    url:"https://www.asnes.kommune.no/tjenester/kultur-idrett-og-fritid/asnes-svommehall/",
    checkedAt:"2027-01-01T12:28:37.897Z",digest:"abab0002fec89f1654fe81e456ee0a22e568b65826dca78eeaa5327642e0ce5b",
    basin:["25 m basseng",25,28,"temperatureApproximate",null],
    proof:"Åsnes svømmehall har 25 meters basseng. Vanntemperatur er ca. 28 grader Celsius. Besøksadresse: Åsnes ungdomsskole, Skolevegen 11, Flisa.",
    guidance:"Åsnes kommune beskriver ett 25-meters basseng (ca. 28 °C) ved Åsnes ungdomsskole. Anleggsregisteret bekrefter dette eksisterende svømmebassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},
  // Sole active registry ID19788 Hetlandshallen basseng, STAVANGER KOMMUNE
  // owner/drifter, 58.936774,5.732879, length25.
  // Public name search 2027-01-01T12:29:10.500Z.
  {sectionId:"no-hetlandshallen",
    destination:["Hetlandshallen","Stavanger kommune","1103","Hetlandshallen","Skolevollen 15, 4017, Stavanger, Norge","indoor",false],
    url:"https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/hetlandshallen/",
    checkedAt:"2027-01-01T12:28:37.817Z",digest:"1f267f26b6818f3b097aa512b8f35c96a3722d55492b40ed40004cbe58cff9fb",
    basin:["Hovedbasseng",25,28],
    proof:"Fasiliteter 25 m basseng med stupebrett, temperatur 28 grader. Bassenget har en dybde på 0.9 til 3,2 meter. Ingen barnebasseng, men grunner på 90 cm som kan brukes av barn. Badstue.",
    guidance:"Stavanger kommune beskriver ett 25 m basseng (28 °C) med stupebrett og badstue. Den grunne delen er en del av hovedbassenget. Anleggsregisteret bekrefter dette eksisterende svømmebassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},
  // Sole active registry ID53858 Kvernevik Svømmehall, STAVANGER KOMMUNE
  // owner/drifter, 58.966736,5.606666, length25.
  // Public name search 2027-01-01T12:29:11.405Z.
  {sectionId:"no-kvernevik-svommehall",
    destination:["Kvernevik svømmehall","Stavanger kommune","1103","Kvernevik svømmehall","Traneveien 14, 4048 Hafrsfjord","indoor",false],
    url:"https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/kvernevik-svommehall/",
    checkedAt:"2027-01-01T12:28:37.914Z",digest:"6718e6f3faa66a8edb752168724158d554a8a4293778cc3b3fc7c957be5ba5b1",
    basin:["Hovedbasseng",25,28],
    proof:"Fasiliteter 25 m basseng med stupebrett, temperatur 28 grader Bassengdybde på 0,9 til 3,6 meter. Ingen barnebasseng, men grunner på 90 cm som kan brukes av barn Badstue",
    guidance:"Stavanger kommune beskriver ett 25 m basseng (28 °C) med stupebrett og badstue. Den grunne delen er en del av hovedbassenget. Anleggsregisteret bekrefter dette eksisterende svømmebassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},
  // Sole active registry ID50821 Hundvåg Svømmehall, STAVANGER KOMMUNE
  // owner/drifter, 58.995418,5.725185, length25.
  // Public name search 2027-01-01T12:29:11.580Z.
  {sectionId:"no-hundvag-svommehall",
    destination:["Hundvåg Svømmehall","Stavanger kommune","1103","Hundvåg Svømmehall","Austbøgeilen 35, 4085 Hundvåg","indoor",false],
    url:"https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/hundvag-svommehall/",
    checkedAt:"2027-01-01T12:28:37.887Z",digest:"95000e6407ea8f7eee2881a2e8ddbfb9553213e95d99a83ff28eb5a8b50405fd",
    basin:["Hovedbasseng",25,28],
    proof:"Fasiliteter 25 m basseng, temperatur 28 grader Badstue Ingen barnebasseng, men grunner på 90 cm som kan brukes av barn",
    guidance:"Stavanger kommune beskriver ett 25 m basseng (28 °C) og badstue, med grunne deler i samme basseng. Anleggsregisteret bekrefter dette eksisterende svømmebassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},
  // Sole active registry ID33578 Dysjaland svømmehall, SOLA KOMMUNE
  // owner/drifter, 58.841258,5.599873, length25; width12 rounded vs12.5.
  // Public name search 2027-01-01T12:29:15.633Z.
  {sectionId:"no-dysjaland-svommehall",
    destination:["Dysjaland svømmehall","Sola kommune","1124","Dysjaland svømmehall","Tjeltavegen 3, 4054 Tjelta","indoor",false],
    url:"https://www.sola.kommune.no/kultur-fritid-og-idrett/idrettsanlegg-og-lokaler/svommehaller/dysjalandshallen/",
    checkedAt:"2027-01-01T12:28:37.868Z",digest:"421e2f9079802d4966ca1b76500c3e4f58b2257ab01ad2a29743d63978f14e94",
    basin:["Svømmebasseng",25,28.5,"temperature",null],
    proof:"Fasiliteter Bassengstørrelse: 25 x 12,5 meter. Dybde: 1 meter på det grunneste og 4,2 meter på det dypeste. Temperatur: 28,5 grader. Stupetårn: 7,5 m fast, 5 m fast, 2,7 m fast, 3 m svikt, 1 m svikt Stupebrett: 2 x 1 meter Idrettshall med kunststoffdekke.",
    guidance:"Sola kommune beskriver ett 25 × 12,5 m svømmebasseng (28,5 °C) med stupeutstyr ved Dysjalandshallen. Anleggsregisteret bekrefter dette eksisterende svømmebassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},

  // Sole active registry ID36250 Bryne symjehall, TIME KOMMUNE
  // owner/drifter, 58.733584,5.643137, length25.
  // Public name search 2027-01-01T12:29:15.105Z.
  {sectionId:"no-bryne-svommehall",
    destination:["Bryne svømmehall","Time kommune","1121","Bryne svømmehall","Sveinsvollsvegen 5, 4340 Bryne, Norge","indoor",false],
    url:"https://www.time.kommune.no/tenester/kultur/symjehallar/bryne-symjehall/",
    checkedAt:"2027-01-01T12:30:52.443Z",digest:"d0ca396b0f614bad2a7077d86aacab592ba4bbeccb7e2d16bfc7f15ed7b2da6e",
    basin:["Hovedbasseng",25,27],
    proof:"Bryne symjehall finn du i bygget til Bryne ungdomsskule. Bassenget er på 25 meter, er 2,7 meter djupt og har fem banar. Temperaturen i vatnet ligg på 27 grader.",
    guidance:"Time kommune oppgir eitt 25 m basseng (27 °C) med fem banar i Bryne symjehall ved ungdomsskulen. Anleggsregisteret stadfestar dette eksisterande bassenget. Eige varmt boblebad eller boblekar er ikkje ein del av det dokumenterte anlegget. Dette seier ikkje om vanlege massasjedyser finst; ny kontroll seinast 30. juni 2027."},
  // Municipal actual handover of completed Fjellhamar Arena explicitly
  // states exactly two basins (competition eight lanes and movable-bottom
  // teaching). 2027-01-01T12:30:51.871Z
  // https://www.lorenskog.kommune.no/fjellhamar-nabo/fjellhamar-arena-er-overtatt-av-kommunen.145098.aspx
  // SHA256 6c05c9d6edd56754ef9d37ce0cd46041af327ee3e07668070150b38a6feced5c.
  // Current municipal inventory and independent FAQ temperatures agree.
  {sectionId:"no-fjellhamar",
    destination:["Fjellhamar","Lørenskog kommune","3222","Fjellhamar","Marcus Thranes vei 96, 1472 Fjellhamar","indoor",false],
    website:"https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/fjellhamar-arena-svommehall/",
    url:"https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/fjellhamar-arena-svommehall/fasiliteter-pa-fjellhamar-arena/",
    checkedAt:"2027-01-01T12:30:52.058Z",digest:"23fdfecec922401811cacd1d9beac9903795a3ad54fc08d91624de3eff13f35a",
    basins:[
      ["Konkurransebasseng",25,27,"temperature","lap","https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/fjellhamar-arena-svommehall/ofte-stilte-sporsmal/"],
      ["Opplæringsbasseng",12,29,"temperature","teaching","https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/fjellhamar-arena-svommehall/ofte-stilte-sporsmal/"]
    ],
    proof:"Konkurransebassenget er 25 x 21 meter. Det er 2 meter på det dypeste og 1,3 meter på det grunneste. Det er 8 baner i bassenget. Temperaturen i vannet er 27 grader. Opplæringsbassenget er 12 x 8,5 meter. Det er et hev/senk basseng som gjør at bunnen kan heves og senkes fra 0-1,6 meter. Temperaturen i vannet er 29 grader.",
    guidance:"Lørenskog kommune dokumenterer to bassenger i det ferdigstilte Fjellhamar arena: konkurransebassenget på 25 × 21 m (27 °C) og opplæringsbassenget på 12 × 8,5 m (29 °C). Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes, eller om anlegget senere endres; ny kontroll senest 30. juni 2027."},
  // Completed renovation supplier Steelpool explicitly delivers THREE
  // steel-renovated basins for Sarpsborg kommune in 2021: main, teaching,
  // child. 2027-01-01T12:30:37.788Z https://public.steelpool.se/projects/1/
  // SHA256 292b7afd8e4eb83011eabbc8a06403471481c0135fc95558dfa046f36626c936.
  // Current owner explicitly states all three at 27°C. Registry only lists
  // main pool, so it is NOT used as proof of the complete inventory.
  {sectionId:"no-sarpsborg-svommehall",
    destination:["Sarpsborg svømmehall","Sarpsborg svømmehall","3105","Sarpsborg svømmehall","Dronningens gate 53, 1723 Sarpsborg","indoor",false],
    url:"https://www.sarpsborg.com/kultur-og-fritid/sarpsborg-svommehall/",
    checkedAt:"2027-01-01T12:30:52.219Z",digest:"cc7e08ae3d68b119d6be457e38d660df0e388ad2ad46400ce12ec82eff1070c5",
    basins:[
      ["Hovedbasseng",25,27],["Opplæringsbasseng",9,27,"temperature","teaching"],["Plaskebasseng",4,27,"temperature","leisure"]
    ],
    proof:"Svømmehallen har tre basseng. Hovedbassenget er på 12x25 meter med største dybde på 3,5 meter. I tillegg er det et plaskebasseng med dybde på 0,3 meter, et opplæringsbasseng med dybde på 0,7 meter. Alle de tre bassengene har vanntemperatur på 27 grader.",
    guidance:"Sarpsborg kommune dokumenterer tre bassenger i svømmehallen: hovedbasseng, opplæringsbasseng og plaskebasseng, alle med oppgitt temperatur 27 °C. Leverandøren av den ferdigstilte rehabiliteringen i 2021 bekrefter de tre bassengene. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},

  // Sole active registry 67899 Grevlingen skole og kultursenter -
  // svømmebasseng, VESTBY KOMMUNE owner/drifter, 59.516898,10.701685,
  // length25,width12, current public search 2027-01-01T12:34:57.791Z.
  {sectionId:"no-grevlingen-svommehall",
    destination:["Grevlingen svømmehall ","Vestby kommune","3216","Grevlingen svømmehall ","Sonsveien 53, 1555 Son","indoor",false],
    url:"https://www.vestby.kommune.no/tjenester/kultur-og-idrett/svommehall",
    checkedAt:"2027-01-01T12:35:04.567Z",digest:"783955a7a941d7ce4cbd4f76569013099a9ced9f40f26e170779f530f7f00074",
    basin:["Svømmebasseng",25,28,"temperature",null],
    proof:"Svømmehallen er en del av idrettsanlegget ved Grevlingen skole og kultursenter i Son, og brukes av skoler, leietakere og til bemannet folkebad som er åpent for alle. Bassenget er 25 x 12 meter. Temperaturen på badevannet i Grevlingen svømmehall er 28 grader.",
    guidance:"Vestby kommune beskriver ett 25 × 12 m basseng (28 °C) ved Grevlingen skole og kultursenter. Anleggsregisteret bekrefter dette eksisterende svømmebassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},
  // Sole active registry 4130 Grimstad svømmehall, GRIMSTAD KOMMUNE
  // owner/drifter, 58.345495,8.591714, length25 (registry rounded width10).
  // Public name search 2027-01-01T12:34:56.788Z; owner separately identifies
  // its warm pool at another location, Berge gård senter.
  {sectionId:"no-grimstad-svommehall",
    destination:["Grimstad svømmehall","Grimstad kommune","4202","Grimstad svømmehall","Levermyrveien 34, 4878 Grimstad","indoor",false],
    url:"https://www.grimstad.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall/",
    checkedAt:"2027-01-01T12:35:04.492Z",digest:"fa899d3ac243e175f38ad4be7aee7986e815e4fc7dbd5219fba66ca4821b0b83",
    basin:["Svømmebasseng",25,28],
    proof:"Bassenget i Grimstad svømmehall måler 25 x 10,5 meter. Temperaturen i bassenget er tilpasset for svømming og er 28 grader.",
    guidance:"Grimstad kommune beskriver ett 25 × 10,5 m basseng (28 °C) i svømmehallen ved Levermyrveien. Anleggsregisteret bekrefter dette eksisterende bassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Opplysningen gjelder ikke det separate varmtvannsbassenget ved Berge gård senter, og sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},
  // Sole active registry 24806 Horten Svømmehall, HORTEN KOMMUNE
  // owner/drifter, 59.414348,10.478646, length25 (width12 rounded).
  // Public name search 2027-01-01T12:34:57.722Z.
  {sectionId:"no-horten-svommehall",
    destination:["Horten svømmehall","Horten kommune","3901","Horten svømmehall","Skolegata 9, 3182 Horten","indoor",false],
    url:"https://www.horten.kommune.no/kultur-idrett-og-fritid/idrett-og-friluftsliv/horten-svommehall/",
    checkedAt:"2027-01-01T12:35:04.514Z",digest:"816c5becf764c07ac5104d3a24674a1919fadcc897cb52db3fcf34971815c757",
    basin:["Svømmebasseng",25,28.5],
    proof:"Horten svømmehall kan tilby et basseng på 25 x 12,5 meter for trening, mosjon og lek, stupefasiliteter (1, 3 og 5 m), vannsklie og badstue. Temperaturen i bassenget er 28,5 grader.",
    guidance:"Horten kommune beskriver ett 25 × 12,5 m basseng (28,5 °C), stupeutstyr, vannsklie og badstue. Anleggsregisteret bekrefter dette eksisterende bassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},
  // Sole active registry 28747 Kjenn folkebad, LØRENSKOG KOMMUNE
  // owner/drifter, 59.930401,10.958097, length25; historic/coarse width13
  // differs from current operator width12, so no geometry is adopted.
  // Public name search 2027-01-01T12:35:02.427Z.
  {sectionId:"no-kjenn-folkebad",
    destination:["Kjenn folkebad","Lørenskog kommune","3222","Kjenn folkebad","Hasselveien 4, 1470 Lørenskog","indoor",true],
    website:"https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/kjenn-folkebad/",
    url:"https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/kjenn-folkebad/fasiliteter/",
    checkedAt:"2027-01-01T12:35:04.527Z",digest:"6e796f17119974d6f89e12333b14c3bf523b783073647b0cf7365243ab7b5d34",
    basin:["Svømmebasseng",25,28],
    proof:"Bassenget er 25 x 12 meter. Det er 3,2 meter på det dypeste og 0,85 meter på det grunneste. Temperaturen i vannet er 28 grader. Badstuer Vi har også to badstuer. En i damegarderoben og en i herregarderoben.",
    guidance:"Lørenskog kommune beskriver ett 25 m basseng (28 °C), to badstuer og kiosk ved Kjenn folkebad. Anleggsregisteret bekrefter dette eksisterende bassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes og endrer ikke krav om å bestille tid; ny kontroll senest 30. juni 2027."},
  // Sole active registry 38316 Libadet, NITTEDAL KOMMUNE owner/drifter,
  // 60.007647,10.925659, length25; registry rounded width12.
  // Public name search 2027-01-01T12:35:03.377Z; named owner page
  // distinguishes this one basin from Elvetangenbadet's two basins.
  {sectionId:"no-libadet",
    destination:["Libadet","Nittedal kommune","3232","Libadet","Birkelundveien 68A, 1481 Hagan","indoor",false],
    url:"https://www.nittedal.kommune.no/artikkel/folkebadet",
    checkedAt:"2027-01-01T12:35:04.548Z",digest:"985da4ca7738af02567bd2d52f78ed20bfc2bacd46d7ec03848015088c95ec06",
    basin:["Hovedbasseng",25,28],
    proof:"Velkommen til Libadet Libadet brukes fast som skolebad på dagtid og leies ut til lag og foreninger på kveldstid og i helger. Badet har dessuten et åpent publikumstilbud i form av folkebad. Bassenget er 25 x 12,5 m og holder en temperatur på 28°C. Hallen ligger ved Li skole.",
    guidance:"Nittedal kommune beskriver ett 25 × 12,5 m basseng (28 °C) ved Libadet på Li skole. Anleggsregisteret bekrefter dette eksisterende bassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Opplysningen gjelder ikke Elvetangenbadet, og sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},
  // Sole active registry ID26176 Årdalshallen Øvre Årdal svømmehall,
  // ÅRDAL KOMMUNE owner/drifter, 61.308548,7.805836, length25.
  // Public name search 2027-01-01T12:35:02.018Z.
  {sectionId:"no-ardalshallen",
    destination:["Årdalshallen svømmebasseng","Årdal kommune","4643","Årdalshallen svømmebasseng","Jotunvegen 13","indoor",false],
    url:"https://www.ardal.kommune.no/tenester/kultur-idrett-og-fritid/idrett/idrett-og-fritid/idrettsanlegg/basseng/ardalshallen/",
    checkedAt:"2027-01-01T12:35:04.476Z",digest:"263d84f1854e3f68bdb762d06727e6fde51242a7463ca839d08b559f1c3867ca",
    basin:["25 m basseng",25,[25,27]],
    proof:"Oppvarma 25-meters innandørs symjebasseng Vasstemperatur 25-27 grader Stupebrett 1 meter, Stupetårn 3 og 5 meter Dame- og herregarderobar med eigne dusjanlegg Badstover",
    guidance:"Årdal kommune oppgir eitt oppvarma 25 m innandørs symjebasseng med varierande vasstemperatur 25–27 °C, stupeutstyr, garderobar og badstover. Anleggsregisteret stadfestar dette eksisterande bassenget. Eige varmt boblebad eller boblekar er ikkje ein del av det dokumenterte anlegget. Dette seier ikkje om vanlege massasjedyser finst; ny kontroll seinast 30. juni 2027."},

  // Sandefjord current sole municipal pool plus delegated operator Stokke IL
  // (2027-01-01T12:51:28.406Z digest dd82985f7765b286ff12fd2f4cdb4b8acfcdf648f0573dbd2d4b64f31a7010f9).
  // Anleggsregisteret active sole named Bokemoa skole svømmebasseng ID16185,
  // Sandefjord kommune owner/drifter, 59.221208,10.289163, length12 coarse
  // vs owner 12.5m, width8, verified public search 12:40:49.310Z. No course inference.
  {sectionId:"no-bokemoa-svommehall",
    destination:["Bokemoa svømmehall","Stokke IL","3907","Bokemoa svømmehall","Frydenbergveien 14, 3160 Stokke","indoor",false],
    website:"https://stokkeil.no/bokemoa-svommehall",
    url:"https://www.sandefjord.kommune.no/kultur-idrett-fritid/idrett-og-idrettsanlegg/idrettshaller-og-idrettsanlegg/svommehaller/bokemoa-svommebasseng.1066.aspx",
    checkedAt:"2027-01-01T12:51:28.406Z",digest:"29b29a513109c2c43e47d0a3cea47bbc414e566529556539ab930f2800b14ad6",
    basin:["Svømmebasseng",12.5,[26,28],"temperatureRangeApproximate","teaching"],
    proof:"Om svømmebassenget Svømmebassenget er 12,5 meter. Vanntemperatur: 27 grader C (+/- 1 grad).",
    guidance:"Sandefjord kommune beskriver ett 12,5 m basseng (27 °C ± 1) og én badstue; Stokke IL bekrefter dette eksisterende bassenget, og Anleggsregisteret bekrefter det kommunale opplæringsbassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},
  // Existing named native accordion projection verified again 12:51:27.826Z;
  // no new generic article request for this shared municipality URL.
  // Active public registry sole exact Vestfossen Folkebad ID37758 owner/drifter
  // Øvre Eiker kommune, 59.730212,9.869184, length17 rounded vs owner16.5;
  // 12:38:37.888Z. Existing exact 16.5m named basin is retained.
  {sectionId:"no-vestfossen-folkebad",
    destination:["Vestfossen folkebad","Øvre Eiker kommune","3314","Vestfossen folkebad","Skolegata, 3320 Vestfossen","indoor",false],
    url:"https://ovre-eiker.kommune.no/tjenester/kultur-og-fritid/idrett-og-aktivitet/svommehaller/",
    checkedAt:"2027-01-01T12:51:27.826Z",ovreEikerDigest:"dccdb2a503f75e86f687f8b6efecc948112a382da1986169c459d7071ee80296",
    basin:["Folkebadbasseng",16.5,28,"temperature","leisure"],
    proof:"Basseng på 16,5 meter",
    guidance:"Øvre Eiker kommune beskriver ett 16,5 m folkebadbasseng (28 °C) og badstue i Vestfossen. Anleggsregisteret bekrefter dette eksisterende bassenget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes; ny kontroll senest 30. juni 2027."},

];
export const norwegianCoolPoolReviews=rows.map(({basin,basins,proof,guidance,...row})=>({
  ...row,website:row.website??row.url,until,norwegianCoolPoolValidTo:validTo,
  amenities:{hotTub:proof},absent:["hotTub"],amenityGuidance:{hotTub:guidance},
  ...(basin&&{coolBasin:basin}),...(basins&&{coolBasins:basins}),
}));

// No other negative amenity may use this special finite proof. Preserve
// the original timestamp from the paired authoritative observations,
// which cannot be renewed solely from an unchanged primary article.
export function recordNorwegianCoolPoolAbsence(section,review,source) {
  const pin=norwegianCoolPoolReviews.find(r=>r.sectionId===section.id);
  if(!pin||!isDeepStrictEqual(review,pin)||section.environment!=="indoor"||
      section.website!==pin.website||section.address!==pin.destination[4]||
      section.name!==pin.destination[3]||Boolean(section.reservationOnly)!==pin.destination[6]||
      source.url!==pin.url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||
      !(Date.parse(source.checkedAt)<Date.parse(until)))return false;
  const basins=pin.coolBasins??[pin.coolBasin];
  if(section.pools?.length!==basins.length)return false;
  for(const [name,length,temp,field="temperature",kind="lap",temperatureUrl=pin.url] of basins){
  const matching=section.pools.filter(p=>p.name===name);if(matching.length!==1)return false;
  const pool=matching[0];
  const exactField=field==="temperature"
    ? pool.temperatureApproximate===undefined&&(Array.isArray(temp)?isDeepStrictEqual(pool.temperature,temp):pool.temperature===temp||isDeepStrictEqual(pool.temperature,[temp,temp]))
    : field==="temperatureApproximate"
    ? pool.temperature===undefined&&pool.temperatureApproximate===temp
    : pin.sectionId==="no-bokemoa-svommehall"&&field==="temperatureRangeApproximate"&&
      pool.temperature===undefined&&pool.temperatureApproximate===undefined&&isDeepStrictEqual(pool.temperatureRangeApproximate,temp);
  if(pool.name!==name||pool.length!==length||pool.kind!==(kind??undefined)||(pool.quantity??1)!==1||
      pool.swimLength!==undefined||(field!=="temperatureRangeApproximate"&&pool.temperatureRangeApproximate!==undefined)||pool.temperatureMinimum!==undefined||!exactField||
      pool.temperatureSource?.url!==temperatureUrl||!Number.isFinite(Date.parse(pool.temperatureSource?.checkedAt))||
      Date.parse(pool.temperatureSource.checkedAt)>Date.parse(source.checkedAt))return false;
  }
  const prior=section.amenities.hotTub;
  if(prior?.available!=null||prior?.source||prior?.validTo||prior?.guidance)return false;
  section.amenities.hotTub={available:false,source:{url:pin.url,checkedAt:pin.checkedAt},
    validTo, guidance:pin.amenityGuidance.hotTub};
  return true;
}
