import {solabadetWhirlpoolRow129,recordSolabadetWhirlpool129} from "./norwegian-solabadet-panels129.mjs";
import {isDeepStrictEqual} from "node:util";
import {kvinnheradAbsenceRows,isKvinnheradNamedPool} from "./norwegian-kvinnherad-pool-inventory.mjs";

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
  ...kvinnheradAbsenceRows,
  solabadetWhirlpoolRow129,
  // Current municipal public pool inventory (native23:50:42.958Z
  // 61fb128ccc3ac342f1fe29220f2c76ce99684fd3aaf292d381097fa1ada740e3)
  // identifies precisely the same two public pools, nominal 28/32°C.
  // Local built-history documentation of the complete Idrettens Hus site
  // independently identifies those pools and the integrated slide/tower.
  // Do not change any geometry from historical dimensions.
  {sectionId:"no-narvik-svommehall",website:"https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/narvik-svommehall/",
    destination:["Narvik svømmehall","Narvik kommune","1806","Narvik svømmehall","Brugata 8, 8517 Narvik","indoor",false],
    url:"https://www.ofotingen.no/16087/katalog/idrettens-hus",checkedAt:"2027-01-01T23:50:42.667Z",digest:"849039ead36e43c247d583caf23ab2f81a085325886f88544273ab3a2514b5f6",
    proof:"Svømmehallen har hovedbassen (25 × 12,5 m) og barnebasseng/ opplæringsbasseng (12,5 m × 5,5 m).",
    basinSource:"https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/narvik-svommehall/",
    basins:[["25 m basseng","lap",25,[28,28]],["Barnebasseng","teaching",undefined,[32,32]]],
    guidance:"Kommunen og den uavhengige anleggsbeskrivelsen av Idrettens Hus beskriver to ordinære basseng: 25-meters hovedbasseng og eget barne-/opplæringsbasseng. Eget varmt boblekar eller boblebasseng er ikke en del av det dokumenterte ordinære anlegget. Stupetårn og sklie er dokumenterte attraksjoner, ikke et boblekar. Dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},
  // The current operator explicitly inventories the swimming pool,
  // integrated massage station and separate children's pool with
  // bubble bench/current channel, plus sauna, steam, solarium and gym.
  // Native23:35:29.976Z 44c133f45b90f30977cf9023c0c93dfa7d5542782e7cd3ca877f7091f8c2bd17.
  // Independent current municipal exact same named inventory:
  // https://alesund.kommune.no/kultur-idrett-og-fritid/idrett-friluftsliv-og-fysisk-aktivitet/svommehallar/
  // native23:36:04.913Z 6d3518ee678f56226c173807bb81d71766992e19676d964eab9549489e786661.
  // Regional DMO independently identifies the same public offering.
  // No nominal temperatures have been established for either basin.
  {sectionId:"no-hap-i-havet",website:"https://finnoybryggehotell.no/hap-i-havet/",
    destination:["Håp i Havet – bad og velvære","Finnøy Bryggehotell","1508","Håp i Havet – bad og velvære","Finnøyvegen 209, 6296 Harøy","indoor",false],
    url:"https://bo.visitmr.com/artikler/femten-friske-i-host-2",checkedAt:"2027-01-01T23:35:30.634Z",digest:"96abcbed50b61aeb9e998e93c34a37f200dcea676596bf1902c0eb3f5a0f4a2e",
    proof:"Håp i Havet har fantastisk utsikt mot havgapet, med svømmebasseng, barnebasseng, boblebenk og vannstrøm.",
    basinSource:"https://finnoybryggehotell.no/hap-i-havet/",
    basins:[["Svømmebasseng","leisure",12.5,undefined,"unknown"],["Barnebasseng","leisure",undefined,undefined,"unknown"]],
    guidance:"Operatøren, kommunen og regional reiselivsinformasjon beskriver svømmebasseng og eget barnebasseng i Håp i Havet. Boblebenk og strømkanal i barnebassenget samt massasjestasjon er dokumentert; eget varmt boblekar eller boblebasseng er ikke en del av det beskrevne ordinære badeanlegget. Dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},
  // Independent current hotel partner confirms the three ordinary
  // conventional pools at Hardangerbadet (native23:20:11.389Z
  // 08d5bccf5499d6bf7051cdc18a53c00aa3411c33ebabb3857eb826604999dcf0).
  // Current owner bath article identifies the same three (native
  // 23:20:06.869Z b7734ae40283e9d67d80f49232b5f333d14e04f1dd0e468a3f10520ef4571848).
  // Preserve the operator's current nominal temperatures and dimensions;
  // the hotel partner's older values are not independent replacements.
  {sectionId:"no-hardangerbadet",website:"https://www.hardangerbadet.no/",
    destination:["Hardangerbadet","Hardangerbadet","4622","Hardangerbadet","Hardangerfjordvegen 615, 5610 Øystese","indoor",false],
    url:"https://www.hardangerbadet.no/om-hardangerbadet/hardangerbadet-eigedom/",
    checkedAt:"2027-01-01T23:20:06.968Z",digest:"1a2c4e7d557df2ddde32baafb18afe90f8ab38c2a624308dd77de97e8519e059",
    proof:"Symjeanlegget, med 25 metersbasseng, familiebasseng og terapibasseng, er kjerna i anlegget.",
    basinSource:"https://www.hardangerbadet.no/ta-deg-eit-hardangerbad/",
    basins:[["Treningsbasseng","lap",25,28],["Familiebasseng","leisure",undefined,29],["Terapi- og opplæringsbasseng","teaching",12.5,33,"temperatureApproximate"]],
    guidance:"Hardangerbadet og eigedomsselskapet beskriver tre ordinære basseng: treningsbasseng, familiebasseng og terapi- og opplæringsbasseng. Det tilknyttede hotellet bekrefter dette. Eget varmt boblekar eller boblebasseng er ikke en del av det dokumenterte ordinære anlegget. Plaskekulp, motstrømskanal og sklieutløp er egne attraksjoner, ikke et dokumentert boblekar. Dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},
  // The actual ordinary municipal pool inventory retains the same two
  // named 25m and 12.5m basins, with active public hours corroborated
  // January 1. Two independent whole-built-project inventories:
  // native23:21:25.681Z 46bcaa71f0e9543df8243fc68464f1c0785694a8c30ff5fac8d70790c210a6b9
  // https://www.godeidrettsanlegg.no/forbildeanlegg/holmen-svommehall
  // and native23:21:25.913Z b7149eca13435bcdb3eb87a5b764f8b70cc902b3fa4daa8cf0b78e59286f3c19
  // https://www.futurebuilt.no/forbildeprosjekter/holmen-svoemmehall.
  // Engineering consultant independently explicitly confirms two pools.
  {sectionId:"no-holmen-svommehall",website:"https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/",
    destination:["Holmen svømmehall","Asker kommune","3203","Holmen svømmehall","Devikveien 6, 1394 Nesbru","indoor",false],
    url:"https://opvc.no/holmen-svommehall/",checkedAt:"2027-01-01T23:21:26.251Z",digest:"46b84c4ec10b32739bc4cca546fc23cb8e6116cdf010e878c905b6f647df5ece",
    proof:"Holmen svømmehall er et moderne svømmeanlegg med to bassenger",
    basinSource:"https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/fakta-om-holmen-svommehall/",
    basins:[["Hovedbasseng","lap",25,[27.5,27.5]],["Varmtvannsbasseng","leisure",12.5,34,"temperatureApproximate"]],
    guidance:"Asker kommune og de komplette ferdigstilte anleggsbeskrivelsene dokumenterer to ordinære basseng i Holmen svømmehall: 25-meters hovedbasseng og eget 12,5-meters varmtvannsbasseng. Eget varmt boblekar eller boblebasseng er ikke en del av det dokumenterte ordinære anlegget. Dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},
  // Ordinary public waterpark exact full owner attraction inventory,
  // native23:17:22.216Z 50d2da2e5189b1b98ac0aadfdba1a7a09cdf7584b287e249ed28e646386a5e00:
  // 25m/30°C and child34°C with integrated massage shower/fountain.
  // Regional DMO independently names precisely two ordinary basins.
  // Municipality's completed Feb2026 separate 34°C therapy rental
  // (native23:17:23.716Z 1fbb60708177c7e6b3a19c91c9afb9482dc44b43c5264ecbffe7f96e447983ba)
  // is not included in the ordinary public waterpark.
  {sectionId:"no-tysvaertunet-badeanlegg",website:"https://www.tysvertunet.kulturhus.no/bad",
    destination:["Tysværtunet Badeanlegg","Tysværtunet Badeanlegg","1146","Tysværtunet Badeanlegg","Aksdalsvegen 157, 5570 Aksdal","indoor",true],
    // The DMO URL is already reserved for the exact three-document
    // accessibility projection. Keep that route independent; use the
    // current owner's complete physical offering as the ordinary proof.
    // Independent DMO native23:17:22.694Z
    // 467c6f78acb09a249867e1227a0fe4d6a33f34f4dae7cc8e9bb6d3f7ef1199f1
    // explicitly identifies two ordinary public bodies.
    url:"https://www.tysvertunet.kulturhus.no/om-vare-tilbud",
    checkedAt:"2027-01-01T23:17:22.216Z",digest:"50d2da2e5189b1b98ac0aadfdba1a7a09cdf7584b287e249ed28e646386a5e00",
    proof:"25 meter basseng - 30 grader Barnebasseng med strandsone - 34 grader",
    basinSource:"https://www.tysvertunet.kulturhus.no/om-vare-tilbud",
    basins:[["Hovedbasseng","lap",25,[30,30]],["Barnebasseng","leisure",undefined,[34,34]]],
    guidance:"Operatøren og regional reiselivsinformasjon beskriver to ordinære basseng i Tysværtunet Badeanlegg: 25-metersbasseng og eget barnebasseng med massasjedusj/vannfontene. Eget varmt boblekar eller boblebasseng er ikke del av det dokumenterte ordinære badeanlegget. Det separat utleide terapibassenget i kulturhuset er ikke inkludert i denne vurderingen. Dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},
  // The actual hospital explicitly identifies exactly two physical basins;
  // the smaller therapy basin is for patients. The public operator's own
  // current Friskus listing independently specifies the 25m / 27°C
  // public basin (22:41:04.574Z digest
  // 664f5c15ce21e09a05d527c43087641ab8c8a4279aee57091ac5d95fd3e97c7d).
  // Municipal public pool page native22:41:03.182Z edd9b207… corroborates
  // the singular public pool, address and existing practical entry scope.
  {sectionId:"no-nesodden-folkebad",website:"https://nesodden.friskus.com/events/2a14f6c6-f27c-466a-8043-37bf2d5416e4",
    destination:["Nesodden folkebad","Nesodden kommune","3212","Nesodden folkebad","Bjørnemyrveien 11, 1453 Bjørnemyr","indoor",false],
    url:"https://www.sunnaas.no/avdelinger/klinikk/avdeling-for-poliklinikk-inntak-og-ambulant-tjeneste/poliklinikk-nesodden/",
    checkedAt:"2027-01-01T22:41:02.632Z",digest:"97fec565cb6b41814c5d7fa244d6b4b8b77ec97dbf72348d3658fa32eafc3a4b",
    proof:"Sykehuset har to basseng, store basseng (25 meter) og lille basseng (terapibasseng).",
    basinSource:"https://nesodden.friskus.com/events/2a14f6c6-f27c-466a-8043-37bf2d5416e4",
    basins:[["Svømmebasseng","lap",25,[27,27]]],
    guidance:"Nesodden folkebad oppgir ett ordinært offentlig 25-metersbasseng med publisert vanntemperatur 27 °C. Sunnaas sykehus oppgir to basseng totalt; det separate lille terapibassenget er for pasienter. Eget varmt boblekar eller boblebasseng er ikke en del av det dokumenterte ordinære folkebadet. Dette sier ikke om vanlige massasjedyser eller behandlingsutstyr finnes, eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},

  // Current municipal whole Stavanger pool inventory native
  // 19:07:54.953Z 3ee3ab281ff5ae2d71ace830e7fd5c07d272a6bc50d72d2d9c57d9004f630938
  // and 2026 completed whole-building rehab case both enumerate the
  // same main 25m, child and small plaskebasseng, dry rooms separately.
  // Leave the already measured child, infants and warm water intact.
  {sectionId:"no-stavanger-svommehall",website:"https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/stavanger-svommehall2/",
    destination:["Stavanger svømmehall","Stavanger kommune","1103","Stavanger svømmehall","Lars Hertervigs gate 4, 4005 Stavanger","indoor",false],
    url:"https://www.godeidrettsanlegg.no/forbildeanlegg/stavanger-svommehall",
    checkedAt:"2027-01-01T19:07:55.217Z",digest:"6c1db8a55205bb3fb7104159777c92566b000560c0334ae1aef0a59b69df060d",
    proof:"Barnebasseng med dybde fra 80 cm –1 meter, med temperatur på 32-34 grader. Små plaskebasseng. Badstuer.",
    basinSource:"https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/stavanger-svommehall2/",
    basins:[["Hovedbasseng","lap",25,[28,28]],["Barnebasseng","leisure",undefined,[32,34]],["Plaskebasseng","leisure",undefined,undefined,"unknown"]],
    guidance:"Stavanger kommune og den ferdig rehabiliterte hallen beskriver et ordinært 25-metersbasseng, barnebasseng, små plaskebasseng og badstuer. Eget varmt boblekar eller boblebasseng utover disse er ikke del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift av bassengene. Ny kontroll senest 30. juni 2027."},
  // Current 2026 engineering whole-building case prepared with owner
  // corroboration. The independent main contractor's 2024 in-use
  // completed scope native19:08:49.250Z 32fd47ae7206edb4281e8c6ac8f58a51d596b81b7ec96b67da872686e5439301
  // https://espelandas.no/forste-svommetak-tatt-pa-lagard/ confirms
  // two conventional pools; current regional public DMO exact same pair
  // native19:08:49.593Z 53791d9548b5f628f8c368db76c6c5a22b4c5c20ed4c39efa9cf144db0a640f7
  // and operator municipal current19:08:49.731Z exact named facility.
  {sectionId:"no-fjord-line-hallen",website:"https://www.eigersund.kommune.no/organisasjon/tekniske-tjenester/svommehaller",
    destination:["Fjord Line-hallen","Eigersund kommune","1101","Fjord Line-hallen","Sjukehusveien 26, 4373 Egersund","indoor",false],
    url:"https://www.godeidrettsanlegg.no/forbildeanlegg/fjordline-hallen",
    checkedAt:"2027-01-01T19:08:49.731Z",digest:"000eb06fcbd45f1686b2a7ad1a86e1a18dc0d55eb5a690e98744d816fa2c1bea",
    proof:"Konkurransebasseng 25 × 21 meter med 8 baner Opplæringsbasseng 12,5 × 9,5 meter med hev- og senkbar bunn",
    basinSource:"https://www.godeidrettsanlegg.no/forbildeanlegg/fjordline-hallen",
    basins:[["Konkurransebasseng","lap",25,undefined,"unknown"],["Opplæringsbasseng","teaching",12.5,undefined,"unknown"]],
    guidance:"Fjord Line-hallen har et 25-meters konkurransebasseng og et separat opplæringsbasseng med hev- og senkbar bunn. Hovedentreprenørens ferdigstilte anlegg, den fullstendige anleggsbeskrivelsen og dagens reiselivsopplysninger bekrefter dette. Eget varmt boblekar eller boblebasseng er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},
  // Current municipality ordinary public Stinta single 25m and sauna
  // explicitly distinct from Bjorbekktunet warm rehabilitation and local
  // rentals: native current 18:58:59.484Z c0f232452c7755f3c0d2bc4efcf289ce679ccffd1bd6262114fd2cf773d186a0,
  // entire municipal listing 18:58:59.621Z 7f3296fd9a235ed6ae9db7de78731c9c689da8781b5a9a47d309ff5277498faa.
  // Independent current whole-building account confirms ordinary 25m
  // pool beside sports hall, no inference from planned future folkebad.
  {sectionId:"no-stinta-svommehall",website:"https://www.arendal.kommune.no/tjenester/kultur-og-fritid/idrettsanlegg/svommehaller-og-basseng/stinta-svommehall/",
    destination:["Stinta svømmehall","Arendal kommune","4203","Stinta svømmehall","Stinteveien 4, 4836 Arendal","indoor",false],
    url:"https://www.idrettsarena.no/9-fylke/aust-agder/145-stintahallen-arendal.html",
    checkedAt:"2027-01-01T18:59:00.203Z",digest:"40fdb2de3e5be42c7e18667b7c6af0fa1e91af22b87660007d548d7816fe5e9c",
    proof:"I dag består Stintahallen av en vanlig idrettshall og en svømmehall med 25-metersbasseng.",
    basins:[["25 m basseng","lap",25,undefined,"unknown"]],
    exactSinglePool:{name:"25 m basseng",length:25,kind:"lap"},
    guidance:"Arendal kommune beskriver Stinta som ett ordinært offentlig 25-metersbasseng med badstue, adskilt fra Bjorbekktunet varmtvannsbasseng og andre basseng. En uavhengig beskrivelse av hele eksisterende Stintahallen bekrefter dette. Eget varmt boblekar eller boblebasseng er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes eller om dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},
  // Current municipal Undarheim exact named seasonal pool 18:59:34.844Z
  // 5e5855ddf13fa15dde5889a51b80e113a25f852c4011920d5d2b0a8dde51c212,
  // 2026 opening news distinguishes it from other municipal pools
  // 18:59:35.590Z fd4f7c2f250711f3ecc7623f664ee35d4efdf2d29d4e1faffe47447e48bd68cf.
  // Independent resident club current 25m / 6 lanes and already active
  // registry #44581 exact sole existing school pool; do not transfer the
  // nearby Husnes warm therapy facility or newly built school.
  {sectionId:"no-undarheim-svommehall",website:"https://www.kvinnherad.kommune.no/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/symjehallar",
    destination:["Undarheim symjehall","Kvinnherad kommune","4617","Undarheim symjehall","Røsslandsvegen 5, 5460 Husnes","indoor",false],
    url:"https://il-trio.no/idrettsgreiner/svomming/",checkedAt:"2027-01-01T18:59:35.590Z",
    digest:"e519059b75085a98cc813966c13f0120f3d38319659223de892d2a38e6575dbf",
    proof:"Symjinga går føre seg i bassenget ved Undarheim skule på Husnes (25 m / 6 banar).",
    basinSource:"https://backoffice.anleggsregisteret.no/map-search",
    basins:[["Treningsbasseng","lap",25,undefined,"unknown"]],
    exactSinglePool:{name:"Treningsbasseng",length:25,kind:"lap"},
    until:"2027-05-30T22:00:00Z",validTo:"2027-05-30",
    guidance:"Kvinnherad kommune og den lokale symjeklubben oppgir eitt ordinært basseng ved Undarheim skule, stadfesta som 25-metersbasseng i Anleggsregisteret. Varmebassenget på Husnes er eit anna anlegg. Eige varmt boblekar eller boblebasseng er ikkje del av det dokumenterte ordinære bassenget. Dette seier ikkje om vanlege massasjedyser finst eller dagens temperatur og drift. Ny kontroll seinast 30. mai 2027."},
  // Existing exhaustive municipal asset plan p26 names one municipal
  // swim hall, exact Rakkestad 12.5m ordinary teaching basin. Its
  // independently measured geometry review already owns the source.
  // Active public sole exact Rakkestad bad #27582 teaching existing,
  // RAKKESTAD KOMMUNE owner/drifter,59.425396,11.352098, coarse12×8,
  // native18:46:57.368Z. Current public operator one-basin weekly
  // heating pattern verified native, not a second warm pool or constant.
  {sectionId:"no-rakkestad-folkebad",website:"https://www.rakkestad.kommune.no/kommunen-var/kultur-og-fritidstilbud/badet",
    destination:["Rakkestad folkebad","Rakkestad kommune","3120","Rakkestad folkebad","Skoleveien 12, 1890 Rakkestad","indoor",false],
    url:"https://www.rakkestad.kommune.no/kommunen-var/kultur-og-fritidstilbud/badet",
    checkedAt:"2027-01-01T18:47:33.969Z",digest:"6c22e5c5cf98b7991b1e05fb5f29f011585e1c31cb88ae651e0915fe150bb67a",
    proof:"Temperaturen i vannet på onsdager er 34 grader, ca 32 grader på torsdager. De andre dagene er temperaturen ca 28 grader.",
    basinSource:"https://www.rakkestad.kommune.no/download/18.a771114197625840062655a/1750157386227/Plan%2Bfor%2Bidrett%2Bog%2Bfysisk%2Baktivtet%2B2019%2B-%2B2023.pdf",
    basins:[["Svømmebasseng","teaching",12.5,[28,34],"temperatureRangeApproximate"]],
    guidance:"Rakkestad kommune beskriver ett ordinært 12,5-metersbasseng og ulik vanntemperatur etter ukedag (fra ca. 28 til 34 °C). Kommunens anleggsoversikt og det aktive Anleggsregisteret bekrefter dette eksisterende bassenget. Eget varmt boblekar eller boblebasseng er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},

  // Sole active exact Snåsa samfunnshus school teaching basin #16011,
  // SNÅSA KOMMUNE owner/drifter,64.247133,12.363723, coarse17×8,
  // native18:39:16.339Z. Current municipal public venue and complete
  // rental scope confirm the 16.6m/4 lanes exactly; no current nominal
  // published, retain the independently owned measurement and lanes.
  {sectionId:"no-snasa-svommebasseng",website:"https://www.snasa.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng/",
    destination:["Snåsa svømmebasseng","Snåsa kommune","5041","Snåsa svømmebasseng","Ella Holm Bulls veg 4, 7760 Snåsa","indoor",false],
    url:"https://www.snasa.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng/",
    checkedAt:"2027-01-01T18:41:48.191Z",digest:"38795ecd04a3fee5c7eafd4fe279f349b947992889445665efcda1d78ae63599",
    proof:"Bassenget er 16,6 m. langt og har 4 baner.",
    basinSource:"https://www.snasa.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng/",
    basins:[["Svømmebasseng","lap",16.6,undefined,"unknown"]],
    exactSinglePool:{name:"Svømmebasseng",length:16.6,kind:"lap",lanes:4},
    guidance:"Snåsa kommune beskriver ett ordinært 16,6-metersbasseng med fire baner ved Snåsa skole/samfunnshus. Kommunens utleieopplysninger og Anleggsregisteret bekrefter dette eksisterende bassenget. Eget varmt boblekar eller boblebasseng er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},
  // Rørvik exact current owner Jan2026 completed flood-repair confirms
  // the same two reused installed pools, native18:41:48.650Z digest
  // c8ef85e4b5d7a4491cb095f7e9a08e85e771ed391c2ea13847e39eb5e93ae5e0
  // https://www.naroysund.kommune.no/nyheter/endelig-er-bassenget-tatt-i-bruk-igjen.28670.aspx.
  // Current public hall identity native18:41:48.967Z digest
  // 0bff6733b3b69bacc88ef19b7587bad2a8d4dde78a02a33f5330b73d057d8d6d.
  // Independently authored technical specification (p6, native
  // 1,052,815 bytes) explicitly documents two EXISTING reused basins,
  // not proposal-only installations. No reliance on failed registry.
  {sectionId:"no-rorvikhallen",website:"https://www.naroysund.kommune.no/tjenester/kultur-og-fritid/idrett-og-idrettsbygg/svommehaller/rorvik-svommehall/",
    destination:["Rørvikhallen","Nærøysund kommune","5060","Rørvikhallen","Ingebrigt Østnes gate 25, 7900 Rørvik","indoor",false],
    url:"https://www.mercell.com/m/file/GetFile.ashx?id=249631343&version=0",checkedAt:"2027-01-01T18:41:23.176Z",
    digest:"2ca515d6559687e8370c6a73cf902aedf210cf9d6910879e9fe06703c5442854",pdfPage:6,
    proof:"Svømmeanlegget inneholder i dag 1 stk. 25-metersbasseng og 1 stk. varmebasseng. Eksisterende bassenger gjenbrukes.",
    basinSource:"https://www.naroysund.kommune.no/tjenester/kultur-og-fritid/idrett-og-idrettsbygg/svommehaller/rorvik-svommehall/",
    basins:[["Hovedbasseng","lap",25,undefined,"unknown"],["Varmtvannsbasseng","leisure",undefined,undefined,"unknown"]],
    guidance:"Rørvikhallen har eit ordinært 25-metersbasseng og eit separat varmebasseng. Den tekniske beskrivinga dokumenterer gjenbruk av eksisterande to basseng, og kommunens gjenopning i januar 2026 stadfestar at dei to er rehabiliterte. Eige varmt boblekar eller boblebasseng utover desse er ikkje del av det dokumenterte anlegget. Dette seier ikkje om vanlege massasjedyser finst eller dagens temperatur, tilgang og drift. Ny kontroll seinast 30. juni 2027."},
  // Bergen public named Stemmemyren whole district pool current one25,
  // exact native current source18:44:28.002Z. Current district asset
  // plan baseline 2017–27 and updated 2023–27 identify this conventional
  // pool. Exact active #35555 BERGEN KOMMUNE owner/drifter,
  // 60.426619,5.306606, native18:42:33.612Z. Existing exact 1–2m
  // depth source preserved, no guessed nominal or neighbouring transfer.
  {sectionId:"no-stemmemyren-svommehall",website:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
    destination:["Stemmemyren svømmehall","Bergen kommune","4601","Stemmemyren svømmehall","Øyjordsveien 2, 5038 Bergen","indoor",false],
    url:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
    checkedAt:"2027-01-01T18:44:28.002Z",digest:"f08b37276acd334078a63959a3327ee87721a01cb7ac5e213eaeddba04c63cc0",
    proof:"Bassenglengde: 25 meter Bassengdybde : 100-200 cm",
    basinSource:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
    basins:[["Hovedbasseng","lap",25,undefined,"unknown"]],
    exactSinglePool:{name:"Hovedbasseng",kind:"lap",length:25,depth:[1,2]},
    guidance:"Bergen kommune beskriver ett ordinært 25-metersbasseng i Stemmemyren svømmehall; kommunal anleggsoversikt og det aktive Anleggsregisteret bekrefter dette eksisterende bassenget. Eget varmt boblekar eller boblebasseng er ikke en del av det dokumenterte Stemmemyren-anlegget. Dette gjelder ikke andre svømmehaller og sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},

  // Whole current Sunndal municipal hall explicitly contains two pools
  // (native18:32:53.539Z digest06d09d1b85de38729ad9b9fea4d10bb665f7046909f09790802d3e00d13881b7).
  // Independent regional destination page confirms the main and warm
  // basins. Preserve both lanes and all nominal provenance as published.
  {sectionId:"no-sunndal-svommehall",website:"https://www.sunndal.kommune.no/toppmeny/apningstider/sunndal-svommehall/",
    destination:["Sunndal svømmehall","Sunndal kommune","1563","Sunndal svømmehall",null,"indoor",false],
    url:"https://www.fjordnorway.com/no/se-og-gjore/sunndal-svommehall",checkedAt:"2027-01-01T18:32:53.883Z",
    digest:"8246d5a098c47955588e266fd16e0ffed188aa3c40e09a83de131f45dc59d243",
    proof:"Svømmehallen har to basseng; et stort hovedbasseng med sklie og et varmtvannsbasseng, badstu og kioskutsalg.",
    basinSource:"https://www.sunndal.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall-idrett-og-fritid/sunndal-svommehall/",
    basins:[["Hovedbassenget","lap",25,[28,28]],["Varmtvannsbassenget","leisure",12.5,[34,34]]],
    guidance:"Sunndal kommune beskriver to ordinære basseng: hovedbasseng med sklie og varmtvannsbasseng. Fjord Norway bekrefter dette samme anlegget. Eget varmt boblekar eller boblebasseng utover disse er ikke del av det dokumenterte anlegget. Det varme bassenget beholdes; dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},
  // Exact current Stord public owner + complete whole-hall rental
  // description native18:32:54.273Z digestc9520cbfeec9272456b16b825a668506787edadd0c8109e8f6f7ffbc722971d3,
  // rental native18:32:54.640Z digest507a5839c7b6a7d8bbc1229df58479aedf949f39afecd80e5c4e3cb96b0b5380.
  // Independent regional English description confirms both ordinary
  // existing pools. Do not transfer a future proposed new hotel bath.
  {sectionId:"no-stord-svommehall",website:"https://stord.kulturhus.no/symjehallen",
    destination:["Stord Svømmehall","Stord Svømmehall","4614","Stord Svømmehall","Hamnegata 1, 5411 Stord","indoor",false],
    url:"https://www.fjordnorway.com/en/see-and-do/swimmingpool---stord-culture-centre",
    checkedAt:"2027-01-01T18:33:05.191Z",digest:"93151240e2756ea0fb1640ff6e59fc8923b404ce87be32d7261547c78d9a6d75",
    proof:"There is also a separate children’s pool, 7 × 3.7 metres, with extra warm water (32°C).",
    basinSource:"https://stord.kulturhus.no/symjehallen",
    basins:[["25 m basseng",undefined,25,[28,28]],["Barnebasseng","leisure",undefined,[32,32]]],
    guidance:"Stord kulturhus beskriver eit ordinært 25-meters symjebasseng og eit oppvarma barnebasseng, også stadfesta av heile utleigeoversikta og Fjord Norway. Eige varmt boblekar eller boblebasseng utover desse er ikkje del av det dokumenterte anlegget. Dette gjeld det eksisterande kulturhuset, ikkje eit framtidig bad, og seier ikkje om vanlege massasjedyser finst eller dagens temperatur og drift. Ny kontroll seinast 30. juni 2027."},
  // Exact current Tynset municipal public season and regional Visit Røros
  // site both name sole 10×12.5 ordinary hall. Active #40989 existing
  // teaching, TYNSET KOMMUNE owner/drifter,62.271976,10.774962,
  // native18:33:46.185Z, coarse12×10; retain owner precision.
  // DMO native18:32:56.784Z digest17ba68a48f45e24f38d42528e394c3819f300fb9a46e117e73b8b2b90f4bba96.
  {sectionId:"no-tynset-svommehall",website:"https://www.tynset.kommune.no/tjenester/kultur-fritid-og-turistinformasjon/idrett-og-mosjon/svommehallen/",
    destination:["Tynset svømmehall","Tynset kommune","3427","Tynset svømmehall","Ramm Østgaards gate 6, 2500 Tynset","indoor",false],
    url:"https://www.tynset.kommune.no/tjenester/kultur-fritid-og-turistinformasjon/idrett-og-mosjon/svommehallen/",
    checkedAt:"2027-01-01T18:32:55.420Z",digest:"9eed35164f43f9527ffb2fdfa7db3d831a0d00102c60a9087bd66c79fcb242ec",
    proof:"Tynset svømmehall: 10x12,5 m",
    basinSource:"https://www.tynset.kommune.no/tjenester/kultur-fritid-og-turistinformasjon/idrett-og-mosjon/svommehallen/",
    basins:[["Svømmebasseng",undefined,12.5,undefined,"unknown"]],
    exactSinglePool:{name:"Svømmebasseng",length:12.5,width:10},
    guidance:"Tynset kommune og regional reiselivsbeskrivelse oppgir ett ordinært 10 × 12,5 m svømmebasseng på Tynset; Anleggsregisteret bekrefter det eksisterende opplæringsbassenget. Eget varmt boblekar eller boblebasseng er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},
  // Current adopted 2026–29 municipal complete facility inventory p18
  // exact 25×10.5 competition basin completed, independently recorded
  // five lanes. Active national sole exact #66579 ordinary competition
  // SØR-AURDAL KOMMUNE owner/drifter,60.823933,9.550520,
  // native18:33:49.199Z, coarse10 width; retain 10.5 owner precision.
  {sectionId:"no-sor-aurdal-folkebad",website:"https://www.sor-aurdal.kommune.no/tjenester/kultur-idrett-og-fritid/sor-aurdal-folkebad-svommehallen/",
    destination:["Sør-Aurdal folkebad","Bagn Røde Kors","3449","Sør-Aurdal folkebad","Tingvollbakkin 15, Bagn","indoor",false],
    url:"https://www.sor-aurdal.kommune.no/tjenester/kultur-idrett-og-fritid/sor-aurdal-folkebad-svommehallen/",
    checkedAt:"2027-01-01T18:34:21.893Z",digest:"51e1a62e4fff4573bd515a1ca7f1b4d9fa0a6d092138fc022a31b4e0341f01b4",
    proof:"Ordinær badetid er 1 time inkludert badstue. Bassenget har maksimal kapasitet på 40 personer av gangen.",
    basinSource:"https://www.sor-aurdal.kommune.no/_f/p1/ieaa305bc-18a7-4de9-943e-2e9e15d8c13e/kommunal-plan-for-idrett-fysisk-aktivitet-og-friluftsliv-i-sak-2026-2029-vedtatt-131125-ks-071-25.pdf",
    basins:[["Svømmebasseng","lap",25,undefined,"unknown"]],
    exactSinglePool:{name:"Svømmebasseng",length:25,kind:"lap",width:10.5,lanes:5},
    guidance:"Sør-Aurdal kommune dokumenterer eitt ordinært 25 × 10,5 m treningsbasseng i den ferdigstilte Sør-Aurdalshallen; dagens folkebad beskriv bassenget og badstua, og Anleggsregisteret stadfestar det eksisterande bassenget. Eige varmt boblekar eller boblebasseng er ikkje del av det dokumenterte anlegget. Dette seier ikkje om vanlege massasjedyser finst eller dagens temperatur, tilgang og drift. Ny kontroll seinast 30. juni 2027."},

  // Active public Anleggsregisteret exact Ågotnes school #4865 owner
  // and drifter ØYGARDEN KOMMUNE, 60.406863,4.995663, existing
  // competition25/coarse12, native18:17:05.593Z. Current club public
  // operation native18:18:06.603Z digestc3428ad6529112642c6f67f7a00c9671f903e1db121db1c1458e2ae6780bf352
  // and current municipality 18:18:14.477Z digest82e940ac42766b92b56116c3d027644c6e2f6bc353dd79f247a7e5f92755a9fe
  // identify the same ordinary school pool, separate from other baths.
  // Complete municipal pool inventory is already the independent
  // measurement source. Preserve actual unknown nominal and width.
  {sectionId:"no-agotnes",website:"https://www.bvsk.no/publikumssvomming/",
    destination:["Ågotnes","Ågotnes","4626","Ågotnes","Hamramyra 10, 5363 Ågotnes","indoor",false],
    url:"https://pooltech.no/agotnes-svommehall/",
    checkedAt:"2027-01-01T18:18:06.018Z",digest:"850493550bede77bfdaeb2c281d7cdaf8d9c8caa246c3c50d62aaf660e98eac7",
    proof:"Anlegget har et eldre 25×12,5 meteres flis basseng som ble renovert ved bruk av Renovaction» teknologien fra Myrtha Pool.",
    basinSource:"https://www.oygarden.kommune.no/_f/p1/i3a7338b4-c9bf-46c5-ba03-14ba490aa6cb/behovsanalyse-idrettsanlegg-i-oygarden.pdf",
    basins:[["Symjebasseng",undefined,25,undefined,"unknown"]],
    exactSinglePool:{name:"Symjebasseng",length:25},
    guidance:"Ågotnes skule har eitt ordinært 25-meters symjebasseng. Kommunens anleggsoversikt, den ferdige rehabiliteringa og det aktive Anleggsregisteret dokumenterer dette; BVSK stadfestar dagens same folkebad. Eige varmt boblekar eller boblebasseng er ikkje del av det dokumenterte anlegget. Dette gjeld ikkje dei andre kommunale bassenga, og seier ikkje noko om vanlege massasjedyser eller dagens temperatur og drift. Ny kontroll seinast 30. juni 2027."},
  // Exact current Rauma municipal whole hall contains one conventional
  // pool. Sole active registry #13406 Åndalsnes svømmehall opplæringsbasseng
  // RAUMA KOMMUNE owner/drifter, 62.563877,7.688411, coarse12×8,
  // verified native18:17:09.258Z. Owner precision12.5 preserved;
  // older exact venue seed/actual address genuinely unstated.
  {sectionId:"no-andalsnes-svommehall",website:"https://www.rauma.kommune.no/tjenester/kultur-fritid-og-friluftsliv/fritid-idrett-og-friluftsliv/idrett/svommehall/",
    destination:["Åndalsnes svømmehall","Rauma kommune","1539","Åndalsnes svømmehall",null,"indoor",false],
    url:"https://www.rauma.kommune.no/tjenester/kultur-fritid-og-friluftsliv/fritid-idrett-og-friluftsliv/idrett/svommehall/",
    checkedAt:"2027-01-01T18:18:06.902Z",digest:"642fd8e277f5e20c7b70a727d926b1ca029cd4bf6b6856e6383ca0433d9270c4",
    proof:"Anlegget inneholder ett svømmebasseng på 12,5 x 8 meter",
    basinSource:"https://www.rauma.kommune.no/tjenester/kultur-fritid-og-friluftsliv/fritid-idrett-og-friluftsliv/idrett/svommehall/",
    basins:[["12,5 m basseng","lap",12.5,undefined,"unknown"]],
    exactSinglePool:{name:"12,5 m basseng",kind:"lap",length:12.5},
    guidance:"Rauma kommune beskriver ett ordinært 12,5 × 8 m svømmebasseng i Åndalsnes svømmehall. Anleggsregisteret bekrefter dette eksisterende bassenget. Eget varmt boblekar eller boblebasseng er ikke en del av det dokumenterte anlegget. Dette gjelder selve svømmehallen og sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},
  // Hamarøy municipality explicitly has two pools in distinct places:
  // Drag and Innhavet. The sole exact registered Drag hall #8730 is
  // existing public competition25, HÁBMERA SUOHKAN - HAMARØY KOMMUNE
  // owner/drifter, 68.040809,16.081156, native18:21:11.468Z.
  {sectionId:"no-drag-svommebasseng",website:"https://www.hamaroy.kommune.no/tjenester/barn-unge-og-familie/svommebasseng",
    destination:["Drag svømmebasseng","Hábmer kommune","1875","Drag svømmebasseng","Drag","indoor",false],
    url:"https://www.hamaroy.kommune.no/tjenester/barn-unge-og-familie/svommebasseng",
    checkedAt:"2027-01-01T18:21:40.373Z",digest:"92675ef14ce597c95d0d420a45044855de2db7254ad56037b75fbf530376c004",
    proof:"Det er to svømmebassenger i Hamarøy: på Innhavet og Drag.",
    basinSource:"https://www.hamaroy.kommune.no/tjenester/barn-unge-og-familie/svommebasseng",
    basins:[["Svømmebasseng",undefined,25,undefined,"unknown"]],
    exactSinglePool:{name:"Svømmebasseng",length:25},
    guidance:"Hábmer kommune beskriver ett ordinært 25-metersbasseng på Drag og et separat basseng på Innhavet. Anleggsregisteret bekrefter det eksisterende Drag-bassenget. Eget varmt boblekar eller boblebasseng er ikke en del av det dokumenterte Drag-anlegget. Dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur, adgang og drift. Innhavet vurderes separat. Ny kontroll senest 30. juni 2027."},
  // Whole municipal Bykle samfunnshus room inventory p6 already used
  // for exact basin geometry and sauna. Native same PDF reverified
  // 18:25:34.078Z, 1,873,080 bytes, identical digest. Active exact sole
  // Bykle symjehall #16328, BYKLE KOMMUNE owner/drifter, 59.356229,
  // 7.358493, training coarse12×8, native18:21:27.692Z; retain exact
  // municipal 12.5×8. Current owner published public season programme.
  {sectionId:"no-bykle-samfunnshus-symjehall",website:"https://bykle.friskus.com/events/54d6bded-d2ac-4f73-b6c5-de7e23529513",
    destination:["Bykle samfunnshus symjehall","Bykle kommune","4222","Bykle samfunnshus symjehall","Sarvsvegen 18, 4754 Bykle","indoor",false],
    url:"https://img5.custompublish.com/getfile.php/4752999.2245.kzjnjp7s7z7l7a/Lokaler%2Bi%2BBykle%2Bsamfunnshus%2B-%2Binfo%2Bog%2Bbilder.pdf",
    checkedAt:"2027-01-01T18:25:34.078Z",digest:"a02eb166b027a12ab94d0b03e9a8cd52c4460d8f76c5c18fd887ab00031f40e4",pdfPage:6,
    proof:"Basseng på 12,5 x 8 meter",
    basinSource:"https://img5.custompublish.com/getfile.php/4752999.2245.kzjnjp7s7z7l7a/Lokaler%2Bi%2BBykle%2Bsamfunnshus%2B-%2Binfo%2Bog%2Bbilder.pdf",
    basins:[["Symjebasseng",undefined,12.5,undefined,"unknown"]],
    exactSinglePool:{name:"Symjebasseng",length:12.5,width:8},
    guidance:"Bykle kommune si romoversikt dokumenterer eitt ordinært 12,5 × 8 m symjebasseng og ei badstoge i samfunnshuset. Anleggsregisteret stadfestar dette eksisterande bassenget. Eige varmt boblekar eller boblebasseng er ikkje del av det dokumenterte anlegget. Dette seier ikkje om badstoga eller dagens symjing er tilgjengeleg, eller om vanlege massasjedyser finst. Ny kontroll seinast 30. juni 2027."},
  // Complete renewed ordinary old-school 25m hall. December2026 current
  // municipal booking distinguishes the separate Skarnes health-centre
  // therapy basin (native18:27:20.115Z digestda9f5c63763dacf8aac19a24bcebab8d92b6ab279c917e4b6acce59168cfe631).
  // Exact existing registry #33811 SØR-ODAL KOMMUNE owner/drifter,
  // 60.257776,11.673004, conventional25/coarse12, native18:26:55.930Z.
  // Preserve current exact 12.5 width and depth from municipal booking.
  {sectionId:"no-sor-odal-svommehall",website:"https://www.sor-odal.kommune.no/kultur-idrett-fritid/idrett-og-aktivitetstilbud/svommehallen/",
    destination:["Sør-Odal svømmehall","Sør-Odal kommune","3415","Sør-Odal svømmehall","Skolevegen 8, 2100 Skarnes","indoor",false],
    url:"https://www.sor-odal.kommune.no/kultur-idrett-fritid/idrett-og-aktivitetstilbud/svommehallen/",
    checkedAt:"2027-01-01T18:27:19.737Z",digest:"ba6a60e710d24f942d7e70c717deafb899c9e43ea3d26d8769a73b359aa5875f",
    proof:"Sør-Odal svømmehall ligger ved gamle Sør-Odal ungdomsskole og består av et basseng på 25 meter.",
    basinSource:"https://booking.sor-odal.kommune.no/objektinformation.aspx?objekt=20",
    basins:[["Svømmebasseng",undefined,25,undefined,"unknown"]],
    exactSinglePool:{name:"Svømmebasseng",length:25,width:12.5,depth:[0.9,2.35]},
    guidance:"Sør-Odal kommune beskriver ett ordinært 25-metersbasseng ved den gamle ungdomsskolen, gjenåpnet i 2025. Anleggsregisteret bekrefter dette. Eget varmt boblekar eller boblebasseng er ikke en del av det dokumenterte svømmeanlegget. Terapibassenget i Skarnes helsesenter er et separat tilbud. Dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},

  // Fredrikstad's current exact indoor owner page reconfirmed
  // 18:04:47.363Z digest067a88d9e388627b4e20a01f0a56dc72903e8e269a517a84dec35876146d02d2.
  // Its general and detailed nominal temperatures disagree; keep the
  // existing detailed records and disclose the discrepancy, not an
  // instantaneous reading. The specialist's completed indoor build has
  // exactly two conventional pools; outdoor works remain out of scope.
  {sectionId:"no-kongstenbadet",website:"https://www.fredrikstad.kommune.no/tjenester/idrett-aktivitet-og-friluftsliv/svoemmehaller/kongstenbadet-svoemmehall/",
    destination:["Kongstenbadet svømmehall","Fredrikstad kommune","3107","Kongstenbadet svømmehall","Torsnesveien 12, 1630 Fredrikstad","indoor",false],
    url:"https://enviroprocess.com/nb/reference/kongstenbadet",
    checkedAt:"2027-01-01T18:04:49.039Z",digest:"f6f32ee2f948f8985c69c2308b2b1a4a686ab3cf78084b7f98a3228fc298b9f4",
    proof:"Innendørsbassenget er nybygd med et svømmebasseng i stål og et barnebasseng i stål.",
    basinSource:"https://www.fredrikstad.kommune.no/tjenester/idrett-aktivitet-og-friluftsliv/svoemmehaller/kongstenbadet-svoemmehall/",
    basins:[["25 m basseng","lap",25,[28,28]],["Barne- og plaskebasseng","leisure",10,[34,34]]],
    guidance:"Innendørsanlegget har ordinært svømmebasseng og barne-/plaskebasseng, dokumentert av kommunen og den ferdige bassenginstallasjonen. Eget varmt boblekar eller boblebasseng er ikke dokumentert som del av innendørsanlegget. Kommunens generelle temperaturer (27 og 30–32 °C) avviker fra detaljverdiene (28 og 34 °C); avklar dagens temperatur og drift. Ingen påstand om utendørsanlegget eller vanlige massasjedyser. Ny kontroll senest 30. juni 2027."},
  // Current full owner four-pool inventory post renovation. Completed
  // specialist rehabilitation native 18:07:30.464Z
  // https://www.schwimmbadnord.com/no/prosjekt/rana-kommune-2
  // digest021add8438d9926be9405b873a458fe2c2d3dd7f5578ba0b1507fa466f863970
  // confirms three renovated pools and explicit therapy massage jets.
  // Independent current Visit Helgeland all four, 18:07:32.210Z
  // https://visithelgeland.com/en/product/moheia-bad-en/
  // digest04f87a8fff86325fc5d6e86504a03004bed8a5b4ced7c3532028a8c301eb1646.
  {sectionId:"no-moheia-bad",website:"https://www.rana.kommune.no/vare-tjenester/kultur-park-og-fritid/moheia-bad-og-fritidspark/moheia-bad/",
    destination:["Moheia bad","Rana kommune","1833","Moheia bad","Øvre Idrettsvei 4, Mo i Rana","indoor",false],
    url:"https://www.rana.kommune.no/vare-tjenester/kultur-park-og-fritid/moheia-bad-og-fritidspark/moheia-bad/",
    checkedAt:"2027-01-01T18:07:30.066Z",digest:"3dce9570f18d964d49266ffda2e51a972d17d3b1085c23f753271b5c2cff1666",
    proof:"totalt fire basseng og flere tilbud for ulike aldre og behov.",
    basinSource:"https://www.rana.kommune.no/vare-tjenester/kultur-park-og-fritid/moheia-bad-og-fritidspark/moheia-bad/",
    basins:[["Hovedbasseng","lap",25,27,"temperatureApproximate"],["Undervisningsbasseng","teaching",undefined,undefined,"unknown"],["Varmebasseng","leisure",undefined,[33,33]],["Plaskebasseng","leisure",undefined,undefined,"unknown"]],
    guidance:"Moheia bad har fire ordinære basseng: hovedbasseng, undervisningsbasseng, 33 °C varmebasseng og plaskebasseng. Kommunen, den ferdige rehabiliteringen og aktuell regional omtale dokumenterer dette. Eget varmt boblekar eller boblebasseng utover disse er ikke del av det dokumenterte anlegget. Installatøren beskriver massasjedyser i terapibassenget; dette er ikke et separat boblekar. Dagens temperatur og drift er ikke bekreftet. Ny kontroll senest 30. juni 2027."},

  // Current Fýri exact public pool / business pages and independent
  // completed developer project identify ordinary indoor and outdoor
  // pools; SkiStar's current public conference offer explicitly confirms
  // exactly two swimming pools (17:55:05.331Z digest dc17dc666586d34bb56271d1d4cf5367902e2fa5fadbeec191d40c9469ef09b7).
  // Current operator pool page native 17:55:02.532Z digest
  // 2afe2b2b91bfaf9e1659b5d4063cd4fac305023a72bf20836ecf463990970f8f.
  {sectionId:"no-fyri-pool-club",website:"https://fyrinorway.com/pool-club/",
    destination:["Fýri Pool Club","Fýri Resort","3326","Fýri Pool Club","Totteskogen 55, 3560 Hemsedal","mixed",true],
    url:"https://abinvest.no/en/projects/fyri-resort-of-hemsedal",
    checkedAt:"2027-01-01T17:55:03.865Z",digest:"5b7f6979f2880e5cb870d1c073ba20f701a975f3df695079d07ec8646a745688",
    proof:"The resort features conference facilities for up to 460 people, a fitness centre, and the Pool Club with both indoor and outdoor pools.",
    basinSource:"https://fyrinorway.com/pool-club/",
    basins:[["Innebasseng","leisure",undefined,[35,35]],["Utebasseng","leisure",undefined,[35,35]]],
    guidance:"Fýri Pool Club har to ordinære oppvarmede bassenger, ett inne og ett ute, med publisert vanntemperatur 35 °C. Dette samsvarer med utviklerens ferdigstilte anlegg og SkiStars aktuelle beskrivelse. Eget varmt boblekar eller boblebasseng utover disse bassengene er ikke del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},
  // Current complete municipal facility menu explicitly names main,
  // child and therapy, and each has a distinct owner physical page.
  // Regional Visit Telemark native current 17:57:45.098Z digest
  // f67dad906cadb4c43b1def4b5405826b9def82d6370cd2bd88edbc8c193a3096
  // independently identifies the same three ordinary pools. No use of
  // incomplete national registry or unavailable alternate tourism pages.
  {sectionId:"no-frolandia-bad",website:"https://www.froland.kommune.no/frolandia/",
    destination:["Frolandia bad","Froland kommune","4214","Frolandia bad","Jomåsveien 33, 4820 Froland","indoor",false],
    url:"https://www.froland.kommune.no/frolandia/bad/fasiliteter/",
    checkedAt:"2027-01-01T17:55:33.750Z",digest:"ee57d91a61cc1b99ececd95cad8fde8e595b65674685fc0d5d957207f87e0be4",
    proof:"Kafé Badebutikk Barnebasseng Idrettsbasseng Terapibasseng Vannsklie Stupetårn",
    basinSource:"https://www.froland.kommune.no/frolandia/bad/fasiliteter/",
    basins:[["Idrettsbasseng","lap",25,27,"temperatureMinimum"],["Terapibasseng","leisure",undefined,[34,35]],["Barnebasseng","leisure",undefined,[32,34]]],
    guidance:"Frolandia beskriver tre ordinære basseng: idrettsbasseng, varmt terapibasseng og barnebasseng. Den aktuelle regionale reiselivsbeskrivelsen bekrefter de samme tre. Eget varmt boblekar eller boblebasseng utover disse er ikke en del av det dokumenterte anlegget. De to varme bassengene beholdes; dette sier ikke om vanlige massasjedyser finnes eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},
  // Current landlord Furusetbyen exact complete public premises, and
  // MOVA independently confirms the same two public pools/sauna in
  // its linked member offer. City venue identity is unchanged; preserve
  // existing public pool and separate gym access and both temperatures.
  {sectionId:"no-furuset-bad",website:"https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/furuset-bad/",
    destination:["Furuset bad","Oslo kommune","0301","Furuset bad","Trygve Lies plass 1","indoor",false],
    url:"https://www.furusetbyen.no/livet-pa-furuset/",checkedAt:"2027-01-01T17:21:21.906Z",digest:"04a48574cab92730becfdd7d59ab495a2ece4e8d5778d6b26ba13be400ec89ea",
    proof:"Furuset Bad består av et hovedbasseng på 25 m og et barnebasseng på 10 m.",
    basinSource:"https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/furuset-bad/",
    basins:[["Hovedbasseng","lap",25,28],["Barnebasseng","leisure",10,28]],
    guidance:"Furuset bad består av et ordinært 25-meters hovedbasseng og et 10-meters barnebasseng. Eiendomseierens komplette lokaleside og MOVAs aktuelle medlemsbeskrivelse bekrefter dette. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte svømmeanlegget. Dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift. MOVA-tilbudet forblir separat. Ny kontroll senest 30. juni 2027."},
  // Current Oslo operator complete inventory (native) and full 2024
  // municipal existing facilities census, p144. Independently completed
  // whole 2017 bath-building scope recounted by building owner
  // https://kommunikasjon.ntb.no/pressemelding/16215381/romsas-bad-har-fatt-bevegelig-stalbasseng?publisherId=12550484
  // native17:22:01.478Z digest6e747ff40ced5c77c6a0cacb5df3e398e190ae577facf59f0489c2cf01bf5353.
  // Current building child length4, not old 3×3; preserve temperature
  // and lane-source exactly, no operation or current measurement claim.
  {sectionId:"no-romsas-bad",website:"https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/romsas-bad/",
    destination:["Romsås bad","Oslo kommune","0301","Romsås bad","Romsås Senter 1, 0970 OSLO","indoor",false],
    url:"https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/romsas-bad/",checkedAt:"2027-01-01T17:22:35.535Z",digest:"6bf7424ac54f6e56d48b460842a5440241a38b692858f732fbb1357a4a5972c9",
    proof:"Plaskebasseng Lengde: 4 meter Bredde: 3 meter Dybde: 0,50 meter Temperatur: 33 grader",
    basinSource:"https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/romsas-bad/",
    basins:[["Hovedbasseng","lap",25,32],["Plaskebasseng","leisure",4,33]],
    guidance:"Romsås bad har et ordinært 25-meters hovedbasseng med hev-/senkebunn og et separat plaskebasseng. Kommunens aktuelle badside og fullstendige anleggsoversikt, samt byggeierens ferdigstilte rehabilitering, dokumenterer de samme to bassengene. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},
  // Current complete Tasta facility inventory plus independently named
  // active national pool registry 24743 (competition) and 24745 (warm
  // teaching), native 17:16:53Z, Stavanger municipality owner/drifter.
  // Historical completed rehabilitation and later rebuild document the
  // same two separate structures; do not treat generic city child rules
  // as a third basin. Restricted warm therapy remains separate.
  {sectionId:"no-tastahallen",website:"https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/tastahallen/",
    destination:["Tastahallen","Stavanger kommune","1103","Tastahallen","Fredtunveien 10","indoor",false],
    url:"https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/tastahallen/",checkedAt:"2027-01-01T17:19:26.240Z",digest:"c1aadd3ed0e3a3457c2e76ff673f3a982f2659784ff555ddce0705e882263357",
    proof:"25-meters basseng, temperatur 28 grader Ingen barnebasseng, men grunner på 90 cm som kan brukes av barn Tilpasset bevegelseshemmede",
    basinSource:"https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/tastahallen/",
    basins:[["Hovedbasseng","lap",25,[28,28]],["Varmtvannsbasseng (begrenset adgang)","leisure",undefined,33,"temperatureApproximate"]],
    guidance:"Stavanger kommune beskriver ett ordinært 25-metersbasseng og et separat varmtvannsbasseng med begrenset adgang på Tastahallen. Det nasjonale Anleggsregisteret bekrefter de to eksisterende bassengene. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Dette gir ikke vanlig adgang til varmtvannsbassenget og sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},
  // Four exactly matched active school pools in current national
  // Anleggsregisteret public UI (17:06:31–43Z, Senja kommune owner/drifter).
  // Municipal sector plan 2023–26 p11 enumerates sole pools in each
  // village, and the current June/season owner page confirms each local
  // delegated public bath separately. Keep nominal temperatures unknown.
  {sectionId:"no-senjahopen-svommehall",website:"https://www.senja.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng-og-apningstid/",
    destination:["Senjahopen svømmehall","UIL Havørn","5530","Senjahopen svømmehall","Skoleveien 12, 9386 Senjahopen","indoor",false],
    url:"https://www.senja.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng-og-apningstid/",checkedAt:"2027-01-01T17:07:01.128Z",digest:"11cb0764ec035b918acd060efdecf935afbf03c6d87365f7225f60a161512f8e",
    proof:"Svømmebassenget i Senjahopen driftes av UIL Havørn.",
    basinSource:"https://www.senja.kommune.no/_f/p1/ib3d01d46-c500-4ca7-82e4-7080529d97c9/sektorplan-idrett-kultur-og-frivillighet-2023-2026.pdf",
    basins:[["Svømmebasseng",undefined,12.5,undefined,"unknown"]],
    guidance:"Senja kommunes komplette bassengoversikt og det eksisterende registrerte skoleanlegget (Anleggsregisteret 24801) dokumenterer ett ordinært 12,5-metersbasseng i Senjahopen. Kommunen oppgir lokal drift ved UIL Havørn. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte svømmeanlegget. Dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},
  {sectionId:"no-husoy-svommebasseng",website:"https://www.senja.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng-og-apningstid/",
    destination:["Husøy svømmebasseng","Husøy IL","5530","Husøy svømmebasseng","Skolebakken 24, 9389 Husøy i Senja","indoor",false],
    url:"https://www.senja.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng-og-apningstid/",checkedAt:"2027-01-01T17:07:01.128Z",digest:"11cb0764ec035b918acd060efdecf935afbf03c6d87365f7225f60a161512f8e",
    proof:"Svømmebassenget på Husøy driftes av Husøy IL.",
    basinSource:"https://www.senja.kommune.no/_f/p1/ib3d01d46-c500-4ca7-82e4-7080529d97c9/sektorplan-idrett-kultur-og-frivillighet-2023-2026.pdf",
    basins:[["Svømmebasseng",undefined,12.5,undefined,"unknown"]],
    guidance:"Senja kommunes komplette bassengoversikt og det eksisterende registrerte skoleanlegget (Anleggsregisteret 43474) dokumenterer ett ordinært 12,5-metersbasseng på Husøy. Kommunen oppgir lokal drift ved Husøy IL. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte svømmeanlegget. Dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},
  {sectionId:"no-vangsvik-svommebasseng",website:"https://www.senja.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng-og-apningstid/",
    destination:["Vangsvik svømmebasseng","Vangsvik IL","5530","Vangsvik svømmebasseng","Vikstrandveien 3, 9304 Vangsvik","indoor",false],
    url:"https://www.senja.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng-og-apningstid/",checkedAt:"2027-01-01T17:07:01.128Z",digest:"11cb0764ec035b918acd060efdecf935afbf03c6d87365f7225f60a161512f8e",
    proof:"Svømmebassenget i Vangsvik driftes av Vangsvik IL.",
    basinSource:"https://www.senja.kommune.no/_f/p1/ib3d01d46-c500-4ca7-82e4-7080529d97c9/sektorplan-idrett-kultur-og-frivillighet-2023-2026.pdf",
    basins:[["Svømmebasseng",undefined,12.5,undefined,"unknown"]],
    guidance:"Senja kommunes komplette bassengoversikt og det eksisterende registrerte anlegget ved Vikstranda skole (Anleggsregisteret 39621) dokumenterer ett ordinært 12,5-metersbasseng i Vangsvik. Kommunen oppgir lokal drift ved Vangsvik IL. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte svømmeanlegget. Dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},
  {sectionId:"no-gibostad-svommebasseng",website:"https://www.senja.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng-og-apningstid/",
    destination:["Gibostad svømmebasseng","Gibostad IF","5530","Gibostad svømmebasseng","Lysnesveien 28, 9372 Gibostad","indoor",false],
    url:"https://www.senja.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng-og-apningstid/",checkedAt:"2027-01-01T17:07:01.128Z",digest:"11cb0764ec035b918acd060efdecf935afbf03c6d87365f7225f60a161512f8e",
    proof:"Gibostad Svømmebassenget driftes av Gibostad IF.",
    basinSource:"https://www.senja.kommune.no/_f/p1/ib3d01d46-c500-4ca7-82e4-7080529d97c9/sektorplan-idrett-kultur-og-frivillighet-2023-2026.pdf",
    basins:[["Svømmebasseng",undefined,12.5,undefined,"unknown"]],
    guidance:"Senja kommunes komplette bassengoversikt og det eksisterende registrerte skoleanlegget (Anleggsregisteret 31115) dokumenterer ett ordinært 12,5-metersbasseng på Gibostad. Kommunen oppgir lokal drift ved Gibostad IF. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte svømmeanlegget. Dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},
  // Whole completed standalone building delivered July2022. Current
  // Bergen public listing names these same two conventional basins;
  // municipal architecture account independently identifies both.
  {sectionId:"no-ortun",website:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
    destination:["Ortun svømmehall","Bergen kommune","4601","Ortun svømmehall","Torgny Segerstedts vei 14, 5143 Fyllingsdalen","indoor",false],
    url:"https://www.ulveseth.no/prosjekter/ortun-badeanlegg/",checkedAt:"2027-01-01T17:05:50.163Z",digest:"5ee0ad9c3d25ce10f7217ad1d067b99acd2a8ccccb28dc500e43191d77cb41ff",
    proof:"Det nye anlegget består av et treningsbasseng på 25x12,5 meter og et opplærings- og terapibasseng på 16,75 x 10,6 meter.",
    basinSource:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
    basins:[["Treningsbasseng","lap",25,[27,27]],["Opplæringsbasseng","teaching",16.75,30,"temperatureMinimum"]],
    guidance:"Ortun svømmehall har to ordinære bassenger: treningsbasseng og eget varmt opplærings-/terapibasseng, dokumentert av kommunen og entreprenøren for det ferdige anlegget. Eget varmt boblebasseng eller boblekar er ikke en del av det dokumenterte anlegget. Det varme bassenget beholdes. Dette sier ikke om vanlige massasjedyser finnes, eller dagens drift og temperatur. Ny kontroll senest 30. juni 2027."},
  // Complete school aquatic wing, completed 2020 general contractor/
  // architect and installed Pooltech one main swimming basin, current
  // Vaksdal public operation at named same school. Owner precise
  // existing 8.5 width retained (supplier has inconsistent 8.5 vs 10).
  {sectionId:"no-dalebadet",website:"https://www.vaksdal.kommune.no/artikkel/dalebadet-paa-dale-skule",
    destination:["Dalebadet","Vaksdal kommune","4628","Dalebadet","Dalseidvegen 7, 5722 Dalekvam","indoor",false],
    url:"https://pooltech.no/dale-svommehall/",checkedAt:"2027-01-01T17:13:03.945Z",digest:"8a6138444aac44b56c86edba6725f480e66e1580a3349e89967962a6dce78666",
    proof:"Bassenget er 25×8,5 meter samt en rampe for enkel adgang til bassenget i tillegg.",
    basinSource:"https://pooltech.no/dale-svommehall/",basins:[["Svømmebasseng","lap",25,undefined,"unknown"]],
    guidance:"Dalebadet ved Dale skule har eitt ordinært 25-meters treningsbasseng, dokumentert i det ferdige skulebygget av arkitekt, entreprenør og bassengleverandør. Kommunen stadfestar at det same bassenget er i bruk. Eige varmt boblebasseng eller boblekar er ikkje ein del av det dokumenterte anlegget. Dette seier ikkje om vanlege massasjedyser finst eller om dagens temperatur og drift. Ny kontroll seinast 30. juni 2027."},
  // Current municipal complete two-pool inventory and independent
  // completed architect and current named club's same two steel basins.
  {sectionId:"no-elvetangenbadet",website:"https://www.nittedal.kommune.no/artikkel/folkebadet",
    destination:["Elvetangenbadet","Nittedal kommune","3232","Elvetangenbadet","Sloraveien 9, 1488 Hakadal","indoor",false],
    url:"https://www.arklf.no/elvetangen",checkedAt:"2027-01-01T17:13:43.303Z",digest:"d3cd350726dd75408506ce58b49e3dfafbe86a970e9f918cac3ea0042880b6de",
    proof:"Svømmehallen har to stålbasseng: et opplæringsbasseng med hev-/senk-bunn og et treningsbasseng (12,5 × 25 m) med dybde tilpasset undervannsrugby.",
    basinSource:"https://www.nittedal.kommune.no/artikkel/folkebadet",basins:[["Treningsbasseng","lap",25,undefined,"unknown"],["Opplæringsbasseng","teaching",12.5,undefined,"unknown"]],
    guidance:"Nittedal kommune oppgir to bassenger på Elvetangenbadet, et treningsbasseng og et eget opplæringsbasseng med hev-/senk-funksjon; arkitekten og svømmeklubben dokumenterer de samme to. Det er ikke et eget varmt boblebasseng eller boblekar i det dokumenterte anlegget. Dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og åpning. Ny kontroll senest 30. juni 2027."},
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
export const norwegianOrdinaryPoolReviews=rows.map(({proof,guidance,until:rowUntil=until,validTo:rowValidTo=validTo,...row})=>({
  ...row,until:rowUntil,norwegianOrdinaryPoolValidTo:rowValidTo,absent:["hotTub"],
  amenities:{hotTub:proof},amenityGuidance:{hotTub:guidance}
}));
export function recordNorwegianOrdinaryPoolAbsence(section,review,source,evaluatedAt=source.checkedAt){
  const pin=norwegianOrdinaryPoolReviews.find(r=>r.sectionId===section.id);
  if(pin?.sectionId==="no-solabadet")return isDeepStrictEqual(pin,review)&&recordSolabadetWhirlpool129(section,pin,source,evaluatedAt);
  // The exact Kolvereid owner names two ordinary basins in its current
  // inventory, but historical records only attach lane provenance; no
  // poolMeasurements or nominal temperatures have been established.
  const naroysund=pin?.sectionId==="no-naeroysund-arena-svommehall";
  const measurements=section.sources?.poolMeasurements;
  const nesset=pin?.sectionId==="no-nesset-folkebad";
  const hokksund=pin?.sectionId==="no-hokksund-svommehall";
  const elverum=pin?.sectionId==="no-elverum-svommehall";
  // A normal Fet SK geometry refresh independently reconfirmed the
  // unchanged Østersund measured pool after this complete municipal
  // layout attestation. Accept only that exact conventional shape and
  // same owner receipt through the actual evaluation clock. The absence
  // keeps its original proof date; no other review's provenance changes.
  const ostersund=pin?.sectionId==="no-ostersund-svommehall";
  const fyri=pin?.sectionId==="no-fyri-pool-club";
  const frolandia=pin?.sectionId==="no-frolandia-bad";
  const kongsten=pin?.sectionId==="no-kongstenbadet";
  const moheia=pin?.sectionId==="no-moheia-bad";
  const exactSingle=["no-agotnes","no-andalsnes-svommehall","no-drag-svommebasseng","no-bykle-samfunnshus-symjehall","no-sor-odal-svommehall","no-tynset-svommehall","no-sor-aurdal-folkebad","no-snasa-svommebasseng","no-stemmemyren-svommehall"].includes(pin?.sectionId);
  const stavanger=pin?.sectionId==="no-stavanger-svommehall";
  const fjordline=pin?.sectionId==="no-fjord-line-hallen";
  const stinta=pin?.sectionId==="no-stinta-svommehall";
  const undarheim=pin?.sectionId==="no-undarheim-svommehall";
  const rorvik=pin?.sectionId==="no-rorvikhallen";
  const rakkestad=pin?.sectionId==="no-rakkestad-folkebad";
  const sunndal=pin?.sectionId==="no-sunndal-svommehall";
  const stord=pin?.sectionId==="no-stord-svommehall";
  const nesodden=pin?.sectionId==="no-nesodden-folkebad";
  const tysvaer=pin?.sectionId==="no-tysvaertunet-badeanlegg";
  const hardanger=pin?.sectionId==="no-hardangerbadet";
  const holmen=pin?.sectionId==="no-holmen-svommehall";
  const hap=pin?.sectionId==="no-hap-i-havet";
  const narvik=pin?.sectionId==="no-narvik-svommehall";
  const currentReceipt=narvik||hap||hardanger||holmen||tysvaer||nesodden||fyri||frolandia||kongsten||moheia||exactSingle||sunndal||stord||rakkestad||undarheim||stavanger||fjordline;
  const validReceipt=(receipt,url)=>receipt?.url===url&&Number.isFinite(Date.parse(receipt.checkedAt))&&
    Date.parse(receipt.checkedAt)<=Date.parse(evaluatedAt);
  const hokksundLap=section.pools?.[0],hokksundFacts=section.sources?.facts;
  const nessetTemp=section.pools?.[0]?.temperatureSource;
  const naroysundLane=section.pools?.find(p=>p.name==="Hovedbasseng")?.lanesSource;
  const measurementWitness=tysvaer ? measurements===undefined&&section.pools?.length===2&&section.pools.every(pool=>validReceipt(pool.temperatureSource,pin.basinSource))&&Date.parse(evaluatedAt)<Date.parse(pin.until)
    : naroysund
    ? measurements===undefined&&naroysundLane?.url===pin.website&&
      naroysundLane.checkedAt==="2026-12-07T22:48:28.115Z"&&
      section.pools.find(p=>p.name==="Hovedbasseng")?.lanes===6
    : nesset ? measurements===undefined&&section.pools?.length===1&&
      isDeepStrictEqual(nessetTemp,{url:pin.basinSource,checkedAt:"2026-12-07T23:49:15.803Z"})
    : hokksund ? measurements===undefined&&hokksundLap?.lanes===6&&
      isDeepStrictEqual(hokksundLap.lanesSource,{url:pin.basinSource,checkedAt:"2026-12-07T22:48:28.115Z"})&&
      hokksundFacts?.url===pin.basinSource&&Number.isFinite(Date.parse(hokksundFacts.checkedAt))&&
      section.pools.every(pool=>isDeepStrictEqual(pool.temperatureSource,hokksundFacts))
    : stinta ? measurements===undefined&&Date.parse(evaluatedAt)<Date.parse(pin.until)&&
      isDeepStrictEqual(section.pools,[pin.exactSinglePool])
    : rorvik ? measurements===undefined&&Date.parse(evaluatedAt)<Date.parse(until)&&
      isDeepStrictEqual(section.pools,[{name:"Hovedbasseng",kind:"lap",length:25},{name:"Varmtvannsbasseng",kind:"leisure"}])
    : ostersund ? measurements?.url===pin.basinSource&&
      Number.isFinite(Date.parse(measurements.checkedAt))&&
      Date.parse(measurements.checkedAt)<=Date.parse(evaluatedAt)&&Date.parse(evaluatedAt)<Date.parse(until)&&
      isDeepStrictEqual(section.pools,[{name:"Svømmebasseng",kind:"lap",length:16+2/3,depth:[1.3,2.5]}])
    : measurements?.url===pin?.basinSource&&Number.isFinite(Date.parse(measurements?.checkedAt))&&
      Date.parse(measurements.checkedAt)<=Date.parse(currentReceipt?evaluatedAt:elverum?"2027-01-01T16:55:16.848Z":pin.checkedAt)&&
      (!currentReceipt||Date.parse(evaluatedAt)<Date.parse(pin.until));
  if(!pin||!isDeepStrictEqual(pin,review)||section.environment!==(fyri?"mixed":"indoor")||
    section.website!==pin.website||section.name!==pin.destination[3]||
    (["no-andalsnes-svommehall","no-sunndal-svommehall"].includes(pin.sectionId)?(section.address??null)!==pin.destination[4]:section.address!==pin.destination[4])||
    Boolean(section.reservationOnly)!==pin.destination[6]||section.poolCount!==pin.count||
    !measurementWitness||
    source.url!==pin.url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(pin.until)))return false;
  const pools=section.pools;
  if(!Array.isArray(pools)||pools.length!==pin.basins.length)return false;
  for(const [name,kind,length,temp,field="temperature"] of pin.basins){
    const same=pools.filter(p=>p.name===name);
    if(same.length!==1)return false;
    const pool=same[0];
    if(pin.sectionId==="no-kjolnesbadet"&&(pool.width!==25||pool.lanes!==10||
      pool.lanesSource?.url!==pin.basinSource||!Number.isFinite(Date.parse(pool.lanesSource.checkedAt))||
      Date.parse(pool.lanesSource.checkedAt)>Date.parse(pin.checkedAt)))return false;
    if(["no-furuset-bad","no-romsas-bad"].includes(pin.sectionId)&&name==="Hovedbasseng"&&
      (pool.lanes!==(pin.sectionId==="no-furuset-bad"?5:4)||
      !isDeepStrictEqual(pool.lanesSource,{url:"https://www.oslo.kommune.no/get-file/1122656/3c643686920a04b1d511fca5aaa16f191c43d95016505073a9a76535e78eedc4#page=144",checkedAt:"2026-12-07T22:48:28.115Z"})))return false;
    if(pin.sectionId==="no-dalebadet"&&(pool.width!==8.5||!isDeepStrictEqual(pool.depth,[0.9,1.6])))return false;
    if(pin.sectionId==="no-elvetangenbadet"&&pool.width!==(name==="Treningsbasseng"?12.5:9.5))return false;
    if(pool.kind!==kind||pool.length!==length||(pool.quantity??1)!==1||pool.swimLength!==undefined||
      ["temperature","temperatureApproximate","temperatureRangeApproximate","temperatureMinimum"].some(k=>k!==field&&pool[k]!==undefined))return false;
    // The independently described third Austrått basin is explicitly
    // conventional moveable-floor teaching; its temperature is unknown.
    // Kolvereid's exact complete two named conventional basins have no
    // stated nominal temperature either. Allow only these exact missing
    // observations, never a generic unknown-temperature exception.
    if(stavanger){
      if(name==="Plaskebasseng"){
        if(field!=="unknown"||!isDeepStrictEqual(pool,{name,kind}))return false;
      }else if(!isDeepStrictEqual(pool,{name,kind,...(length!==undefined?{length}:{}),temperature:temp,temperatureSource:pool.temperatureSource})||
        !validReceipt(pool.temperatureSource,pin.basinSource))return false;
    }else if(fjordline){
      const shape={name,kind,length,width:name==="Konkurransebasseng"?21:9.5,
        ...(name==="Konkurransebasseng"?{lanes:8,lanesSource:pool.lanesSource}:{})};
      if(field!=="unknown"||!isDeepStrictEqual(pool,shape)||
        name==="Konkurransebasseng"&&!validReceipt(pool.lanesSource,pin.basinSource))return false;
    }else if(hap){
      const shape=name==="Svømmebasseng"?{name,kind,length,width:8.5}:{name,kind};
      if(field!=="unknown"||!isDeepStrictEqual(pool,shape))return false;
    }else if(hardanger||holmen){
      const lap=name===(hardanger?"Treningsbasseng":"Hovedbasseng");
      const exact={name,kind,...(length!==undefined?{length}:{}),[field]:temp,temperatureSource:pool.temperatureSource,
        ...(lap?{lanes:hardanger?6:8,lanesSource:pool.lanesSource}:{})};
      if(!isDeepStrictEqual(pool,exact)||!validReceipt(pool.temperatureSource,pin.basinSource)||
        (lap&&!validReceipt(pool.lanesSource,pin.basinSource)))return false;
    }else if(nesodden||tysvaer||narvik){
      if(!isDeepStrictEqual(pool,{name,kind,...(length!==undefined?{length}:{}),temperature:temp,temperatureSource:pool.temperatureSource})||!validReceipt(pool.temperatureSource,pin.basinSource))return false;
    }else if(stinta||undarheim){
      if(field!=="unknown"||!isDeepStrictEqual(pool,pin.exactSinglePool))return false;
    }else if(exactSingle){
      // These five exact currently verified sole conventional pools have
      // no independent nominal temperature record. Do not invent one,
      // admit additional basin geometry, or broaden any other rule.
      if(field!=="unknown")return false;
      if(pin.sectionId==="no-sor-aurdal-folkebad"){
        if(!isDeepStrictEqual(pool,{...pin.exactSinglePool,lanesSource:pool.lanesSource})||
          !validReceipt(pool.lanesSource,"https://www.sor-aurdal.kommune.no/tjenester/kultur-idrett-og-fritid/kulturplan-for-sor-aurdal-kommune/"))return false;
      }else if(pin.sectionId==="no-snasa-svommebasseng"){
        if(!isDeepStrictEqual(pool,{...pin.exactSinglePool,lanesSource:pool.lanesSource})||
          !validReceipt(pool.lanesSource,pin.basinSource))return false;
      }else if(!isDeepStrictEqual(pool,pin.exactSinglePool))return false;
    }else if(rakkestad){
      // Retain weekly variable temperature and exact prior owner geometry.
      if(field!=="temperatureRangeApproximate"||
        !isDeepStrictEqual(pool,{name,kind,length,temperatureRangeApproximate:temp,temperatureSource:pool.temperatureSource})||
        !validReceipt(pool.temperatureSource,pin.website))return false;
    }else if(rorvik){
      // Exact already named complete two ordinary pools have no numeric
      // source receipts. Current technical and completed owner evidence
      // supports the absence independently, not new geometry or temperatures.
      if(field!=="unknown")return false;
    }else if(sunndal||stord){
      const shape={name,...(kind!==undefined?{kind}:{}),...(length!==undefined?{length}:{}),
        temperature:temp,temperatureSource:pool.temperatureSource,
        ...(sunndal?{lanes:6,lanesSource:pool.lanesSource}:{})};
      if(!isDeepStrictEqual(pool,shape)||!validReceipt(pool.temperatureSource,pin.basinSource)||
        (sunndal&&!validReceipt(pool.lanesSource,pin.basinSource)))return false;
    }else if(kongsten||moheia){
      // These two named inventories are already measured by independent
      // sources. Require every exact shape and source URI, accepting only
      // receipt renewal from the same source through the evaluation clock.
      if(moheia&&field==="unknown"){
        if(!isDeepStrictEqual(pool,{name,kind}))return false;
      }else if(moheia&&name==="Hovedbasseng"){
        const lanesUrl="https://www.medley.no/dokumenter/innbydelser/2026/November/20261121RanaSKHavmannCupI.pdf";
        const tempUrl="https://www.medley.no/dokumenter/innbydelser/2026/Februar/20260221RanaSKSbhOpenI.pdf";
        if(!isDeepStrictEqual(pool,{name,kind,length,lanes:6,lanesSource:pool.lanesSource,
          temperatureApproximate:temp,temperatureSource:pool.temperatureSource})||
          !validReceipt(pool.lanesSource,lanesUrl)||!validReceipt(pool.temperatureSource,tempUrl))return false;
      }else{
        const exact={name,kind,...(length!==undefined?{length}:{}),temperature:temp,temperatureSource:pool.temperatureSource,
          ...(kongsten&&name==="25 m basseng"?{lanes:6,lanesSource:pool.lanesSource}:{})};
        if(!isDeepStrictEqual(pool,exact)||!validReceipt(pool.temperatureSource,pin.basinSource)||
          (kongsten&&name==="25 m basseng"&&!validReceipt(pool.lanesSource,pin.basinSource)))return false;
      }
    }else if(field==="unknown"){
      const austrattUnknown=pin.sectionId==="no-austratt-svommehall"&&name==="Hev og senk-basseng";
      const naroysundUnknown=naroysund&&["Hovedbasseng","Varmtvanns- og opplæringsbasseng"].includes(name);
      const vossUnknown=pin.sectionId==="no-vossabadet"&&name==="Opplæringsbasseng";
      const hjeltefjordUnknown=pin.sectionId==="no-hjeltefjorden-arena-svommehall"&&["Hovudbasseng","Barnebasseng"].includes(name);
      const elverumUnknown=elverum&&name==="Barnebasseng";
      const ostersundUnknown=pin.sectionId==="no-ostersund-svommehall"&&name==="Svømmebasseng"&&isDeepStrictEqual(pool.depth,[1.3,2.5]);
      const senjaUnknown=["no-senjahopen-svommehall","no-husoy-svommebasseng","no-vangsvik-svommebasseng","no-gibostad-svommebasseng"].includes(pin.sectionId)&&name==="Svømmebasseng";
      const kvinnheradUnknown=isKvinnheradNamedPool(pin.sectionId)&&name==="Opplæringsbasseng"&&isDeepStrictEqual(pool,{name:"Opplæringsbasseng",kind:"teaching"});
      const daleUnknown=pin.sectionId==="no-dalebadet"&&name==="Svømmebasseng";
      const elvetangenUnknown=pin.sectionId==="no-elvetangenbadet"&&["Treningsbasseng","Opplæringsbasseng"].includes(name);
      if((!austrattUnknown&&!naroysundUnknown&&!vossUnknown&&!hjeltefjordUnknown&&!elverumUnknown&&!ostersundUnknown&&!senjaUnknown&&!daleUnknown&&!elvetangenUnknown&&!kvinnheradUnknown)||pool.temperatureSource!==undefined||((senjaUnknown||daleUnknown||elvetangenUnknown)&&pool.temperatureMinimumSource!==undefined))return false;
    }else if(frolandia||fyri){
      const subpage=fyri?pin.basinSource:pin.basinSource+({Idrettsbasseng:"idrettsbasseng/",Terapibasseng:"terapibasseng/",Barnebasseng:"barnebasseng/"}[name]);
      const main=field==="temperatureMinimum";
      const own=main?pool.temperatureMinimumSource:pool.temperatureSource;
      const valid=receipt=>receipt?.url===subpage&&Number.isFinite(Date.parse(receipt.checkedAt))&&
        Date.parse(receipt.checkedAt)<=Date.parse(evaluatedAt);
      // Exact independent same-source renewals are accepted without
      // replacing or restamping their measurements. New geometry, a
      // different named pool or a different receipt needs review.
      const exact=main?{name,kind,length,temperatureMinimum:temp,temperatureMinimumSource:own,lanes:6,lanesSource:pool.lanesSource}:
        {name,kind,temperature:temp,temperatureSource:own};
      if(!isDeepStrictEqual(pool,exact)||!valid(own)||(main&&!valid(pool.lanesSource)))return false;
    }else if(elverum&&name==="Svømmebasseng"){
      if(pool.width!==12.5||!isDeepStrictEqual(pool[field],temp)||
        pool.temperatureSource?.url!=="https://www.medley.no/dokumenter/innbydelser/2026/Desember/20261205ElverumSvOmmingJulesvOm2026I.pdf"||
        !(Date.parse(pool.temperatureSource.checkedAt)>=Date.parse("2027-01-01T13:36:49.717Z"))||
        !(Date.parse(pool.temperatureSource.checkedAt)<=Date.parse(pin.checkedAt)))return false;
    }else if(pin.sectionId==="no-tastahallen"&&name==="Varmtvannsbasseng (begrenset adgang)"){
      if(pool.restricted!==true||field!=="temperatureApproximate"||!isDeepStrictEqual(pool[field],temp)||
        pool.temperatureSource?.url!=="https://www.stavanger.kommune.no/helse-og-omsorg/helsehuset-stavanger/apent-tilbud-i-varmtvannsbasseng/"||
        !(Date.parse(pool.temperatureSource.checkedAt)>=Date.parse("2027-01-01T12:51:27.843Z"))||
        !(Date.parse(pool.temperatureSource.checkedAt)<=Date.parse(pin.checkedAt)))return false;
    }else if(pin.sectionId==="no-ortun"&&name==="Opplæringsbasseng"){
      if(field!=="temperatureMinimum"||pool.temperatureSource!==undefined||!isDeepStrictEqual(pool[field],temp)||
        pool.temperatureMinimumSource?.url!==pin.basinSource||!Number.isFinite(Date.parse(pool.temperatureMinimumSource.checkedAt))||
        Date.parse(pool.temperatureMinimumSource.checkedAt)>Date.parse(pin.checkedAt))return false;
    }else if(!isDeepStrictEqual(pool[field],temp)||pool.temperatureSource?.url!==pin.basinSource||
      !Number.isFinite(Date.parse(pool.temperatureSource.checkedAt))||
      Date.parse(pool.temperatureSource.checkedAt)>Date.parse(pin.checkedAt))return false;
  }
  const prior=section.amenities.hotTub;
  if(prior?.available!=null||prior?.source||prior?.validTo||prior?.guidance)return false;
  section.amenities.hotTub={available:false,source:{url:pin.url,checkedAt:pin.checkedAt},
    validTo:pin.norwegianOrdinaryPoolValidTo,guidance:pin.amenityGuidance.hotTub};return true;
}
