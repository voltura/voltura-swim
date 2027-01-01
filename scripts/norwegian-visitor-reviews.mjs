import {norwegianScoped118Reviews} from "./norwegian-scoped-physical118.mjs";
import {norwegianPublicGym117Reviews} from "./norwegian-public-gym-117.mjs";
import {norwegianOperationalNotices111,norwegianOperationalNotices113} from "./norwegian-2027-operational-notices.mjs";
import {norwegianStandaloneSaunaReviews} from "./norwegian-standalone-sauna-inventory.mjs";
import {norwegianOrdinaryPoolReviews} from "./norwegian-ordinary-pool-inventory.mjs";
import {norwegianOutdoorPoolReviews} from "./norwegian-outdoor-pool-inventory.mjs";
import {norwegianCoolPoolReviews} from "./norwegian-cool-pool-inventory.mjs";
import {solabadetAccessUrl,solabadetRampDigest} from "./norwegian-solabadet-access.mjs";
import {lustrabadetAccessUrl,lustrabadetAccessProof} from "./norwegian-lustrabadet-access.mjs";
import {tysvertunetAccessUrl,tysvertunetAccessProof} from "./norwegian-tysvertunet-access.mjs";
import {bagnGymUrl,bagnClassesUrl,bagnGymProof,bagnClassesProof} from "./norwegian-sor-aurdal-visitor-source.mjs";
import {fordeSaunaTariffUrl} from "./norwegian-framsikt-tariff-source.mjs";
import {rjukanAccessUrl,rjukanAccessProof} from "./norwegian-rjukan-access.mjs";
// Visible operator statements reviewed for this section, independent of opening hours.
export const norwegianVisitorReviews = [
  ...norwegianScoped118Reviews,
  ...norwegianPublicGym117Reviews,
  // Current operator entire aquatic/service offer (native 19:13:31.407Z
  // 228109f61d32dee750f495f40f27b99cba5a3ad4f43c32d664bfc30a6a3f4343)
  // and completed architect full constructed scope separately enumerate
  // offices, assembly and meeting rooms; independently current ordinary
  // gyms SATS Industrivegen21 and Fresh Fitness Trondheimsvegen85 exact
  // current distinct addresses. No claim equipment cannot be present.
  {sectionId:"no-jessheimbadet",website:"https://www.jessheimbadet.no/",
    destination:["Jessheimbadet","Jessheimbadet","3209","Jessheimbadet","Kanalvegen 100, 2069 Jessheim","indoor",false],
    url:"https://vindveggen.no/prosjekter/jessheimbadet",checkedAt:"2027-01-01T19:13:34.557Z",digest:"ba907bacfb3107e345b1def3c4e017da58d3c2bd3c3be5ea47fa00eca659bcb4",
    publicGymValidTo:"2027-06-30",until:"2027-06-30T22:00:00Z",absent:["gym"],
    amenities:{gym:"I tillegg til funksjoner knyttet til svømmehallen har bygget kontorplasser, forsamlingslokale og møterom."},
    amenityGuidance:{gym:"Jessheimbadet har ikke et eget ordinært offentlig tørrtreningssenter for individuelle badegjester. Den ferdigstilte svømmehallen og operatørens tilbud omfatter basseng, vannaktiviteter og kafé; øvrige lokaler er blant annet kontorer og møterom. SATS Industrivegen 21 og Fresh Fitness Trondheimsvegen 85 har egne treningssentre. Dette sier ikke om fysisk utstyr i private rom eller andre idrettsanlegg. Ny kontroll senest 30. juni 2027."}},
  // Owner exact complete public bath scope and separate public gym's
  // current own studio/addresses: bath at Rådhusvegen 7B
  // 19:15:29.529Z 5b18c709f982eecbf4dd86feabe53b199e5477aacc44970e2fa229badfeb2e9b,
  // Luster Trening at Øyagata 16 native19:15:29.761Z
  // 3d24a87c3b21e6af33fd025b4c6cfc431812139c894c2f0a6e1c81c99a25a032,
  // independent municipality describes the Friskhuset's nearest
  // neighbour as Lustrabadet. Preserve its separate studio and water
  // exercise, no claim of physical equipment absence.
  {sectionId:"no-lustrabadet",website:"https://www.lustrabadet.no/",
    destination:["Lustrabadet","Lustrabadet","4644","Lustrabadet","Rådhusvegen 7B, 6868 Gaupne","indoor",false],
    url:"https://www.lustrabadet.no/fasilitetar",checkedAt:"2027-01-01T19:15:45.669Z",digest:"844aa95bd5d6b70cc9a20e23c6882a78f70ef88cd3870601481654d632d7d84d",
    publicGymValidTo:"2027-06-30",until:"2027-06-30T22:00:00Z",absent:["gym"],
    amenities:{gym:"Fasilitetar Velværebasseng Etter ei lang økt med aktivitet er det godt å slappe av litt."},
    amenityGuidance:{gym:"Lustrabadet sitt ordinære badeanlegg tilbyr basseng, vassaktivitetar, velvære, badstover, kafé og badebutikk, ikkje eige ordinært offentleg tørrtreningssenter. Luster Trening i Øyagata 16 er eit separat treningssenter ved Friskhuset, ikkje ein del av badet på Rådhusvegen 7B. Dette seier ikkje om fysisk utstyr i private rom eller andre treningstilbod. Ny kontroll seinast 30. juni 2027."}},

  ...norwegianOperationalNotices111,
  ...norwegianOperationalNotices113,
  // Ortun is a separate completed aquatic building, not the adjacent
  // school's gym facilities. Current SATS Oasen's public gym has separate
  // location Folke Bernadottes Vei 52 (native 17:12:33.521Z
  // https://www.sats.no/treningssenter/bergen/oasen e1375490fe29b2737eb45cae3ddfef2eb260f92d6e7ff3dfaee009c46794becf).
  {sectionId:"no-ortun",website:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
    destination:["Ortun svømmehall","Bergen kommune","4601","Ortun svømmehall","Torgny Segerstedts vei 14, 5143 Fyllingsdalen","indoor",false],
    url:"https://www.ulveseth.no/prosjekter/ortun-badeanlegg/",checkedAt:"2027-01-01T17:05:50.163Z",digest:"5ee0ad9c3d25ce10f7217ad1d067b99acd2a8ccccb28dc500e43191d77cb41ff",
    publicGymValidTo:"2027-06-30",until:"2027-06-30T22:00:00Z",absent:["gym"],
    amenities:{gym:"Anlegget har videre to sett med garderober, vaktrom, møterom, badstuer, lagerrom, personalsoner og et stort teknisk rom i kjeller."},
    amenityGuidance:{gym:"Den separate svømmehallbygningen ved Ortun har bassenger, garderober, personal-/møterom og badstuer, men ikke et dokumentert eget ordinært tørrtreningssenter. Skolens øvrige fasiliteter og SATS Oasen (Folke Bernadottes Vei 52) er separate tilbud. Dette gjelder badeanlegget, ikke alle aktiviteter eller treningsutstyr ved skolen. Ny kontroll senest 30. juni 2027."}},
  // Current owner describes the complete standalone bathhouse; its 2017
  // building history separately identifies the greenhouse yoga venue.
  // Independent firsthand visit to the completed new sauna/shower/
  // changing house and greenhouse (native 16:51:37.445Z
  // https://bygdekvinnelaget.no/bygdegrunder-i-glamping-og-yoga
  // c5a5f793095bb9c22060f4d4b9448185662e0818d17225801356a28c89cad7c9).
  {sectionId:"no-meretes-garden-badehus",website:"https://meretesgarden.no/meditasjon-yoga-spa/",
    destination:["Meretes Garden · Gullåna badehus","Meretes Garden","1578","Meretes Garden · Gullåna badehus","Døvingssida 10, 6210 Valldal","indoor",true],
    url:"https://meretesgarden.no/om/",checkedAt:"2027-01-01T16:51:37.972Z",digest:"428f8c7b801a49b548e61dabdb79ceabcf131a534f11ea2297d6883a912934a3",
    publicGymValidTo:"2027-06-30",until:"2027-06-30T22:00:00Z",absent:["gym"],
    amenities:{gym:"Badehuset Stod ferdig i 2017 og rommar bad, garderobe, toalett og sauna."},
    amenityGuidance:{gym:"Gullåna badehus har bad, garderobe, sauna, behandlingsrom og avslappingsrom, ikkje eit eige ordinært treningssenter. Yoga i det separate glasdrivhuset er eit anna tilbod. Dette gjeld det bestilte badehuset, ikkje alle aktivitetane på garden. Ny kontroll seinast 30. juni 2027."}},
  // Pers Hotell's complete activity offer places its partner dry gym
  // five minutes away; Tibia independently confirms Furuvegen 5, distinct
  // from the operator's complete Tropicana pool premises at Dalevegen 1.
  {sectionId:"no-tropicana-badeland",website:"https://pers.no/tropicana-badeland/",
    destination:["Tropicana Badeland","Tropicana Badeland","3324","Tropicana Badeland","Dalevegen 1, 3550 Gol","indoor",false],
    url:"https://pers.no/aktiviteter/",checkedAt:"2027-01-01T16:06:10.608Z",digest:"ce5b33c105c413bcee91e5a8d53b3d2ae8032900b684d5cfdbc00c580536c6a0",
    publicGymValidTo:"2027-06-30",until:"2027-06-30T22:00:00Z",absent:["gym"],
    amenities:{gym:"Pers Hotell ligger 5 minutters gange fra Tibia Trening som tilbyr en stor apparatsal, dansesal, spinningsal, powercross-sal og frivektsområde."},
    amenityGuidance:{gym:"Tropicana Badeland har ikke et dokumentert eget ordinært tørrtreningssenter i badeanlegget. Pers Hotell oppgir separat treningspartner Tibia Trening, Furuvegen 5, fem minutters gange fra hotellet; hotellets gjester kan hente adgangsbrikke i resepsjonen. Avklar vilkår og betaling; dette er ikke tilgang med vanlig badebillett og sier ikke at alt treningsutstyr er fraværende. Ny kontroll senest 30. juni 2027."}},
  // The combined spa/hotel destination has a separate hotel-guest gym.
  // Regional Visit Greater Oslo independently confirms the hotel access.
  {sectionId:"no-the-well",website:"https://thewell.no/en/spa/your-spa-visit/prices-and-opening-hours/",
    destination:["The Well","The Well","3207","The Well","Kongeveien 65, 1412 Sofiemyr","mixed",false],
    url:"https://thewell.no/en/hotel/your-hotel-stay/",checkedAt:"2027-01-01T16:04:18.044Z",digest:"179342f1b88f477b107e47d874862c819af398ee83a35daf678e0b0ccd94c55f",
    amenities:{gym:"Both the gym and meditation room at The Well are located on the 2nd floor."},
    amenityGuidance:{gym:"The Wells hotell har treningsrom i andre etasje for hotellgjester. Dette gjelder hotellopphold, ikke bekreftet tilgang for ordinære dagspagjester; avklar vilkårene med hotellet."}},
  // Bøseter is a separately catalogued sibling section with its own gym.
  // The operator's FAQ confirms spa and pool/training products are distinct.
  {sectionId:"no-norefjell-velvaere-spa",website:"https://www.norefjellskiogspa.no/apningstider/",
    destination:["Norefjell Velvære Spa","Norefjell Ski & Spa","3318","Norefjell Velvære Spa","Bøseterveien 155, 3536 Noresund","indoor",true],
    url:"https://www.norefjellskiogspa.no/aktiviteter/badogtrening/",checkedAt:"2027-01-01T16:04:18.388Z",digest:"f66b96a066d90ca1af4cafa13a6e98cb3a811f7f4c915a5c5a52d63fa6542442",
    publicGymValidTo:"2027-06-30",until:"2027-06-30T22:00:00Z",absent:["gym"],
    amenities:{gym:"Bøseter Bad & Trening er ikke en del av vårt spa."},
    amenityGuidance:{gym:"Gymmet hører til Bøseter Bad & Trening i hotellet, et separat tilbud som ikke er en del av Velvære Spa. Vanlig bestilt spainngang gir ikke bekreftet gymadgang. Dette sier ikke at hotellet mangler et treningsrom; avklar separat adgang og ny kontroll senest 30. juni 2027."}},
  // The actual club identifies its current basement training centre at
  // Åstveithallen. Bergen's public municipal sports inventory separately
  // names the strength room, and the club contact address matches the hall.
  {sectionId:"no-astveit-svommehall",website:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
    destination:["Åstveit svømmehall","Bergen kommune","4601","Åstveit svømmehall","Tertnesveien 31, 5113 Bergen","indoor",false],
    url:"https://www.aavk.no/om-oss/om-asane-vektlofterklubb",checkedAt:"2027-01-01T15:59:54.231Z",digest:"b5a3a041dc6a7c10e409540a3f7ebb6d420188e3a6c827388fce6e2fb502993a",
    amenities:{gym:"Klubblokalet - treningssenteret ligger i kjelleren til Åstveithallen på Tertnes i Åsane."},
    amenityGuidance:{gym:"Åsane Vektløfterklubb har eit treningssenter for vektløfting og styrketrening i kjellaren til Åstveithallen. Klubben er open for alle, med nedre aldersgrense 14 år (yngre må kontakte klubben), og betalt medlemskap krevst for trening. Dette er eit separat klubbtilbod, ikkje inkludert i vanleg badebillett; kontroller tilgang og vilkår hos klubben."}},
  // Current comprehensive municipal pool inventory and local destination
  // description agree. Separate ordinary public dry gyms are Spinnvill
  // Industrigata 2 (https://www.spinnvilltrening.no/vare-sentere-/kvinesdal)
  // and Instinct Austerdalsvegen 9 (https://www.instinct.fit/kvinesdal).
  {sectionId:"no-kvinabadet",website:"https://kvinabadet.no/",destination:["Kvinabadet","Kvinabadet","4227","Kvinabadet","Gullestadveien 6, 4480 Kvinesdal","indoor",false],
    url:"https://kvinabadet.no/informasjon/innhold-i-badet/",checkedAt:"2027-01-01T15:27:06.266Z",digest:"a0e0682f95fbaf11954efc1cfeb3078fca6d3b91e941b1f7ea847bb47bc5036a",
    publicGymValidTo:"2027-06-30",until:"2027-06-30T22:00:00Z",absent:["gym"],
    amenities:{gym:"Idrettsbasseng Skal du svømme og trene, så er idrettsbassenget plassen."},
    amenityGuidance:{gym:"Kvinabadets ordinære besøkstilbud omfatter bassenger, vanntrening, velvære og kafé, ikke et eget offentlig tørrtreningssenter. Spinnvill (Industrigata 2) og Instinct (Austerdalsvegen 9) er separate treningssentre. Dette sier ikke at alt treningsutstyr eller organiserte tørraktiviteter er fraværende. Ny kontroll senest 30. juni 2027."}},
  // Completed 2020 public shared approach for the linked sports and
  // swim buildings. Current municipality names exactly this public pool
  // at Ternholmvegen 61; the 2021 municipal report confirms the indoor
  // hall and grounds finished, and NLA's completed project corroborates
  // the designed gradients, material contrasts and orientability.
  {sectionId:"no-hjeltefjorden-arena-svommehall",website:"https://www.oygarden.kommune.no/tjenester/kultur-idrett-og-fritid/fritid/offentleg-bading/",destination:["Hjeltefjorden Arena svømmehall","Øygarden kommune","4626","Hjeltefjorden Arena svømmehall","Ternholmvegen 61","indoor",false],
    url:"https://www.asplanviak.no/prosjekter/hjeltefjorden-arena/",checkedAt:"2027-01-01T15:25:39.169Z",digest:"555e4412ddc5c2c8968c94602f94e1d0d9914eb2879a865e7b15156f600ad234",
    amenities:{accessible:"Fra parkeringen i sør ledes besøkende opp mot byggene på en slak asfaltert gangveg.",relaxArea:"I området mellom tjernet og atkomstveien, er det lagt til rette for aktivisering og opphold."},
    amenityGuidance:{accessible:"Det ferdigstilte felles uteanlegget har en slak asfaltert gangvei fra parkeringen i sør opp til idretts- og svømmehallbygningene. Utformingen legger vekt på stigning, kontraster og orientering. Dette gjelder utvendig adkomst, ikke bekreftet trinnfri dørpassasje, garderobe, bassengheis eller vanninngang.",
      relaxArea:"Hjeltefjorden Arena har et felles utendørs rekreasjons- og oppholdsområde mellom anlegget og tjernet, med opparbeidede og naturlige sittekanter og plass til å sitte ved vannet på fine dager. Det gjelder felles uteområdet ved svømme- og idrettshallen, ikke en egen innendørs relaxavdeling eller garanti om møbler, adgang eller åpning."}},
  // Current January programme and complete ordinary visitor inventory.
  // Voss's completed building is independently documented at
  // https://www.godeidrettsanlegg.no/forbildeanlegg/vossabadet; the separate
  // commercial dry gym is at Vossabygg 19 (https://www.mova.no/treningssenter/voss/vossabygg).
  {sectionId:"no-vossabadet",website:"https://vossabadet.no/",destination:["Vossabadet","Vossabadet og Voss Idrettshall KF","4621","Vossabadet","Idrottsvegen 14, 5700 Voss","indoor",false],
    url:"https://vossabadet.no/aktivitetar/babysymjing/",checkedAt:"2027-01-01T15:22:15.883Z",digest:"2b07ab59152da68055323b4d1331a2aa4a66bb35c7dee42275e2f50ba2d9b74c",
    courseValidTo:"2027-01-31",until:"2027-01-31T23:00:00Z",
    amenities:{babysim:"Vossababy 1 og Vossababy 2 oppstart 19. jan 2027"},
    amenityGuidance:{babysim:"Vossabadet har eigne påmeldingskurs for babyar. Dei publiserte Vossababy 1 (3–8 månader) og Vossababy 2 (8–15 månader) har planlagd oppstart 19. januar 2027. Sjekk aktuell gruppe, pris, oppstart og plass hos arrangøren; ikkje vanleg drop-in. Ny kontroll seinast 31. januar."}},
  {sectionId:"no-vossabadet",website:"https://vossabadet.no/",destination:["Vossabadet","Vossabadet og Voss Idrettshall KF","4621","Vossabadet","Idrottsvegen 14, 5700 Voss","indoor",false],
    url:"https://vossabadet.no/aktivitetar/",checkedAt:"2027-01-01T15:22:15.297Z",digest:"d464e1efb0b4fe6fed707d870281c34724b4cd2a4be112612163241a7854ea5c",
    publicGymValidTo:"2027-06-30",until:"2027-06-30T22:00:00Z",absent:["gym"],
    amenities:{gym:"Enten du ynskjer å lære deg å symje, delta på ein Aquagym time eller vil delta på babysymjing med minsten, er Vossabadet staden for deg."},
    amenityGuidance:{gym:"Den ordinære bassengverksemda og den ferdigstilte hallen ved Idrottsvegen 14 har symje-, stupe- og vassaktivitetar, ikkje eit eige ordinært offentleg tørrtreningssenter. MOVA Vossabygg (Vossabygg 19) er eit separat treningssenter. Dette utelukkar ikkje anna organisert trening eller fysisk utstyr i private rom; Aquagym er eit eige vasstilbod. Ny kontroll seinast 30. juni 2027."}},
  // Actual completed 2025 Lofoten new hall, current owner and operator.
  // The municipal opening confirms the finished facility and Asplan Viak
  // confirms the separate diving and wellness areas; the operator's 2025
  // opening inventory names the tower, not merely a springboard.
  {sectionId:"no-leknes-svommehall",website:"https://www.vestvagoy.kommune.no/samfunn-og-fritid/fritid-frivillighet/svommehall-lofoten-arena/",destination:["Lofoten Arena svømmehall","Vestvågøy kommune","1860","Lofoten Arena svømmehall","Idrettsgata 56, 8370 Leknes","indoor",false],
    url:"https://www.lofotenarena.com/nyheter/blog-post-title-four-tf8my",checkedAt:"2027-01-01T15:22:16.036Z",digest:"a6b49b88a3f0c5eb326a9d18d5ad538267e06fa481dc673a0a6eea090ff4ed14",
    amenities:{divingTower:"tyrkisk Badstu, stupetårn, vannsklie, klubbrom."},
    amenityGuidance:{divingTower:"I det nye badeanlegget som åpnet i oktober 2025 er det dokumentert stupetårn. Dagens tilgjengelighet, høyder og regler for bruk er ikke bekreftet; følg badevaktenes anvisninger."}},
  {sectionId:"no-leknes-svommehall",website:"https://www.vestvagoy.kommune.no/samfunn-og-fritid/fritid-frivillighet/svommehall-lofoten-arena/",destination:["Lofoten Arena svømmehall","Vestvågøy kommune","1860","Lofoten Arena svømmehall","Idrettsgata 56, 8370 Leknes","indoor",false],
    url:"https://www.asplanviak.no/prosjekter/lofoten-arena/",checkedAt:"2027-01-01T15:19:53.910Z",digest:"f6b705225707fb98c9506493f0d9b7c2f0d59e930131834f30280f8f6c8d30aa",
    amenities:{relaxArea:"Svømmehallen inneholder konkurransebasseng, opplæringsbasseng, barnebasseng, stupeanlegg og velvære avdeling, og skal både være et folkebad og et idrettsanlegg."},
    amenityGuidance:{relaxArea:"Den ferdigstilte svømmehallen har en egen velværeavdeling, og dagens operatør beskriver jacuzzi og kuldekulp i anlegget. Dette gjelder velværeområdet, ikke en garanti om separate tørre liggeplasser, adgang til alle fasiliteter eller dagens drift."}},
  // Fron's current independent municipal listing and the operator's full
  // premises inventory agree. The separately operated Flatmoen membership
  // gym is https://sfil.no/klubben/treningsrom, with business premises
  // Prestmovegen 10 (https://data.brreg.no/enhetsregisteret/api/underenheter/918155287).
  {sectionId:"no-fron-badeland",website:"https://fronbadeland.no/",destination:["Fron Badeland","Fron Badeland","3438","Fron Badeland","Glasmestermoen 10, 2647 Sør-Fron","indoor",false],
    url:"https://fronbadeland.no/om-oss/",checkedAt:"2027-01-01T15:22:14.516Z",digest:"896ce8d1536bdd64cffb44475e8242aa0632992793933026b7758fc539fac252",
    publicGymValidTo:"2027-06-30",until:"2027-06-30T22:00:00Z",absent:["gym"],
    amenities:{gym:"Steambad, sauna, isdusj, boblebasseng for inntil 8 personer, solplass med dusj og sosial sone mellom bassengene med 4–5 sittegrupper."},
    amenityGuidance:{gym:"Fron Badeland på Glasmestermoen 10 tilbyr vannaktiviteter, velvære og Hydrohex, ikke et eget ordinært offentlig tørrtreningssenter som del av badebesøket. Sør-Fron IL har et separat medlemsbasert treningsrom på Flatmoen, Prestmovegen 10. Dette sier ikke at alt treningsutstyr eller organiserte tørraktiviteter er fraværende. Ny kontroll senest 30. juni 2027."}},
  ...norwegianOrdinaryPoolReviews,
  ...norwegianStandaloneSaunaReviews,
  ...norwegianOutdoorPoolReviews,
  // Same-building, separately purchased current membership. The municipal
  // bath page independently names Elvetangen's operational public hall
  // (native 2027-01-01T14:46:27.992Z, digest 985da4ca7738af0...).
  {sectionId:"no-elvetangenbadet",website:"https://www.nittedal.kommune.no/artikkel/folkebadet",
    destination:["Elvetangenbadet","Nittedal kommune","3232","Elvetangenbadet","Sloraveien 9, 1488 Hakadal","indoor",false],
    url:"https://hakadal-il.no/gym/om-hil-gym",checkedAt:"2027-01-01T14:48:47.376Z",
    digest:"132bbdeefab000e7eecb9e7ebbdaa30bb5868165dde9331aafbd8677a20afb98",
    amenities:{gym:"HIL Gym er en selvbetjent Gym for medlemmer av Hakadal IL. Her finner du et område for egentrening innen kondisjon og styrke & cross-fit. Gymmen ligger sammen med den nye flerbrukshallen, svømmehallen og HIL sine lokaler på Elvetangen"},
    amenityGuidance:{gym:"Hakadal IL driver et separat selvbetjent treningsrom på 200 m² i samme bygg på Elvetangen, med kondisjons- og styrkeutstyr for medlemmer. Sjekk medlemskap, adgangsbrikke og eventuelle reserverte tider; ordinær badebillett bekrefter ikke adgang til gymmen."}},
  // Named pool club currently sells the combined fastbruker membership.
  // Its current membership schedule independently rechecked
  // https://www.lsvk.no/fastbruker/fastbrukertider-2/ at 14:47:43.411Z,
  // digest 1bc3e98a9f5e7e3dfa193c86e9eb40be9a0a1b6bc5ae273492e3bc66a729569c.
  {sectionId:"no-lambertseter-bad",website:"https://www.lsvk.no/publikumsbading-2/",
    destination:["Lambertseter bad","Lambertseter Svømmeklubb","0301","Lambertseter bad","Langbølgen 24,\u00a01155 Oslo","indoor",false],
    url:"https://www.lsvk.no/fastbruker/bli-medlem-2/",checkedAt:"2027-01-01T14:48:46.881Z",
    digest:"0cff40d715536a0a717de8413108e8b881235f1a85e163882eb57e907cf1d80e",
    amenities:{gym:"Som fastbruker på Lambertseter Bad har du fri tilgang til både svømmebasseng og styrkerom innenfor de tilgjengelige fastbrukertidene."},
    amenityGuidance:{gym:"Lambertseter Svømmeklubb tilbyr separat fastbrukermedlemskap fra 18 år med tilgang til basseng og styrkerom innenfor oppgitte medlemstider. Ordinær badebillett omfatter ikke dokumentert tilgang til styrkerom; sjekk vilkår og aktuelle tider hos klubben."}},
  // Current full public water park inventory, confirmed by its completed
  // whole-site contractor reference (private apartments/parking separate):
  // https://www.veidekke.no/prosjekter/alesund-bybad/ checked 14:44:34.219Z
  // digest ec3c219fb0fb483a5317038e36f7ba4afc2af655b433269725703323a84e5023.
  // Delta's own current page distinguishes aquatic classes at Bybadet
  // https://www.deltaaktivt.no/bassengtrening/ checked14:50:24.343Z
  // digest1c378f4dedb509feb9578e924db5fe645e209727dde03e1929cd398e0244d3f5.
  // Its current membership/address footer separately identifies Nedre
  // Klokkersundvegen 2, corroborated by public Brønnøysund underunit911662981.
  // Bybadet current contact page independently names Parkgata 11B,
  // checked14:50:24.243Z digest9998696d5b702fda457ab39ea0da50591b56dc99c35d1ac1174e57f072baf84d.
  {sectionId:"no-bybadet",website:"https://bybadet.no/",
    destination:["Bybadet","Bybadet","1508","Bybadet","Parkgata 11B, 6003 Ålesund","indoor",false],
    url:"https://bybadet.no/om-bybadet",checkedAt:"2027-01-01T14:50:24.122Z",
    digest:"4b973e837dd88ea451c28d2357412d206e1d917df02d1ca1512b9e32f7b83d71",
    publicGymValidTo:"2027-06-30",until:"2027-06-30T22:00:00Z",absent:["gym"],
    amenities:{gym:"Vi har sklier og stupetårn for de som vil leke og utfordre seg litt, og vi har velværeaktiviteter, terapibad og treningsbasseng for voksne og eldre som vil trene eller bare kose seg. Bybadet cafe og sydentemperatur vil gjøre at du kan være her lenge. Badebutikken ligger i resepsjonen, hvor du kan kjøpe badetøy og treningsutstyr."},
    amenityGuidance:{gym:"Bybadet i Parkgata 11B har ikke eget ordinært offentlig treningssenter utenfor vannet i det dokumenterte badeanlegget. Delta Aktivt tilbyr egne organiserte vanntimer her, men treningssenteret for egentrening ligger separat i Nedre Klokkersundvegen 2. Avklar medlemskap og kursadgang hos Delta. Opplysningen gjelder ordinær adgang, ikke eventuelle andre utstyrsrom; ny kontroll senest 30. juni 2027."}},
  // Whole municipal public venue now includes the youth club upstairs.
  // Official group-rental scope (not an ordinary personal membership),
  // https://www.naroysund.kommune.no/tjenester/kultur-og-fritid/idrett-og-idrettsbygg/leie-av-idrettsanlegg/
  // 14:53:13.427Z digest8ecf32abd8862f3362110c733f0dca10d3dd60c17a2ff07c67862793185520a8.
  // Municipal decision announced conversion of the former strength room
  // (14:53:13.766Z e7492acdb92e37a199e8d22373e8975a7113f33fb38e4dd563cb4f77d532311f),
  // and Jan2026 municipal article verifies actual youth-club operation
  // (14:53:13.970Z be607885d1f4930a74ada1ce6e8a9d7a52af9d755a047f60f5e9403383aa1fc8).
  // Do not infer the equipment is removed; the shared group-rental tariff
  // still mentions both arenas. Separate current ordinary dry public gym
  // https://sentrumcampus.no/sporsmal-svar/ at Sentrumsgata 6 confirmed
  // 14:53:17.424Z digest5abe81a45f23741398f0832fed00a7d2a282146772b21fa164f006e510e9fb82.
  {sectionId:"no-naeroysund-arena-svommehall",
    website:"https://www.naroysund.kommune.no/tjenester/kultur-og-fritid/idrett-og-idrettsbygg/svommehaller/naroysund-arena-kolvereid-svommehall/",
    destination:["Nærøysund Arena Svømmehall","Nærøysund kommune","5060","Nærøysund Arena Svømmehall","Sentrumsgata 12","indoor",false],
    url:"https://www.naroysund.kommune.no/tjenester/kultur-og-fritid/idrett-og-idrettsbygg/idrettshaller/naroysund-arena/",
    checkedAt:"2027-01-01T14:53:13.217Z",digest:"2114d18088aa6c012e7f5af9d5369b5eec8b6993d56fbcd1a5deb3465b86d154",
    publicGymValidTo:"2027-06-30",until:"2027-06-30T22:00:00Z",absent:["gym"],
    amenities:{gym:"I etasjen over garderobene finnes det flere rom som kan benyttes til ulike formål. Det er et klubbrom, to møterom/sosiale rom samt tilholdssted for Kolvereid ungdomssklubb. Her er det også anretningskjøkken."},
    amenityGuidance:{gym:"Nærøysund Arena har ikke et dokumentert ordinært offentlig treningssenter for individuelle badegjester. Kommunen oppgir egen leie av styrkerom til lag og foreninger ved arenaene; ungdomsklubben holder til i Nærøysund Arena. Dette avklarer ikke om eget styrketreningsutstyr eller organiserte tilbud finnes. Sentrum Campus er et separat treningssenter i Sentrumsgata 6 med eget medlemskap/drop-in. Ny kontroll senest 30. juni 2027."}},
  // Kongsbadet's current municipal visitor inventory explicitly lists
  // public bathing facilities incl. solarium, kiosk and aquatic classes.
  // The formerly co-located commercial gym's own announced move to
  // Kongssenteret Jan2024 (not a current shared facility):
  // https://www.kongsvingertreningssenter.no/nyhetsbrev/en-spennende-framtid-vi-flytter-til-nye-romslige-og-moderne-lokaler
  // 15:01:19.281Z digestc15f66df232155f92b520e68de9be34ee46ec12bab4651b8e730f1146cab1db8.
  // Operator current Sept2026 expansion (15:01:19.434Z aa9603ec...)
  // and explicit address Otto Wengs veg7 https://www.kongsvingertreningssenter.no/kontakt-oss
  // 15:01:19.313Z digest174e5ac87e0eb27b2263d729b4fbcce87eeb40f222314206c601a37196ab5f4a;
  // independently landlord https://kongssenteret.no/butikk/kongsvinger-treningssenter
  // 15:01:19.611Z digest7b427aee1ad8841990c87ac396a311aceeb0bdeb14e41f2b294d38022576c358.
  // No assertion about repurposed room, equipment or private group use.
  {sectionId:"no-kongsbadet",website:"https://www.kongsvinger.kommune.no/kultur-idrett-fritid/kongsbadet-svommehall/",
    destination:["Kongsbadet","Kongsvinger kommune","3401","Kongsbadet","Markensvegen 4, 2212 Kongsvinger, Norge","indoor",false],
    url:"https://www.kongsvinger.kommune.no/kultur-idrett-fritid/kongsbadet-svommehall/",
    checkedAt:"2027-01-01T15:01:19.125Z",digest:"2ef5cb44c0dcd35b780674694d849b00b2b3c83432e673a1b56f4854a7646b99",
    publicGymValidTo:"2027-06-30",until:"2027-06-30T22:00:00Z",absent:["gym"],
    amenities:{gym:"Kongssbadet kan også friste med: Stort svømmebasseng på 25 meter Stupetårn i tre høyder Terapibasseng Lekebasseng Babybasseng Boblebad Vannsklie 45m Badstuer Solarium Svømmekurs Kiosk/Kafé"},
    amenityGuidance:{gym:"Kongsbadet har ikke eget ordinært offentlig treningssenter i det nåværende dokumenterte badetilbudet. Kongsvinger Treningssenter flyttet til Kongssenteret Vest og oppgir nå Otto Wengs veg 7 som adresse. Det er et separat tilbud med egne vilkår; opplysningen gjelder ordinær adgang, ikke eventuelle styrkerom eller gruppetilbud i svømmehallbygget. Ny kontroll senest 30. juni 2027."}},
  // Exact current culture house lists complete room rental options,
  // divided multi-use school/group exercise/dance rooms, not ordinary
  // public self-use gym. Public property current same address
  // https://oppdalkulturhus.no/kontakt-oss checked15:06:23.957Z 4e7b77d2f8d65917ec18bafc81477c90c0e471c9dc4d37443be46064467263d2.
  // Regional whole building description corroborates current operation.
  // Independent gym current address https://oppdaltreningssenter.no/kontakt
  // 15:06:24.177Z digest1013b049aff6390836e96c748a81ccf060d18c1da693ffe1749bd46f9969efe8,
  // its current own page explicitly gives separate pool discount for members,
  // https://oppdaltreningssenter.no/ 15:06:24.299Z 78c6b6b3b968df6ed4bbaf9c97dd4b999c30685d333736bd643256a4e3daddb1.
  {sectionId:"no-oppdal-kulturhus-badeanlegg",website:"https://oppdalkulturhus.no/badeanlegget",
    destination:["Oppdal kulturhus badeanlegg","Oppdal kommune","5021","Oppdal kulturhus badeanlegg","Inge Krokanns veg 2, 7340 Oppdal","indoor",false],
    url:"https://oppdalkulturhus.no/utleie",checkedAt:"2027-01-01T15:06:39.801Z",digest:"b2e24c3e335219c27c372f0c8a4553f06b0737d966002ad60c63857a82a9a37b",
    publicGymValidTo:"2027-06-30",until:"2027-06-30T22:00:00Z",absent:["gym"],
    amenities:{gym:"Salen skal benyttes av skoler til fysisk aktivitet i skoletiden. I helg og på ettermiddag og kveld er salene ledig for utleie. Kan leies til trening og trimgrupper, dans, musikkøving, møter / konferanser, utstillinger og selskaper."},
    amenityGuidance:{gym:"Oppdal kulturhus har ikke eget ordinært offentlig treningssenter for individuelle badegjester. Hel- og delhaller kan benyttes til skole, gruppetrening, trim og utleie, med egne vilkår. Oppdal Treningssenter i Russervegen 5 er et separat tilbud, og oppgir egen rabatt på svømmehall for sine medlemmer. Dette er ikke dokumentasjon på at gymutstyr eller organiserte treningstilbud ikke finnes; ny kontroll senest 30. juni 2027."}},
  // Current operator explicitly names three seasonal outdoor warm tubs
  // at Bøverstranda; current park overview also independently confirms
  // the attraction. No particular temperature or opening guaranteed.
  {sectionId:"no-bo-sommerland",website:"https://www.sommarland.no/",
    destination:["Bø Sommarland","Bø Sommarland","4020","Bø Sommarland","Bø Sommarland, Steintjønnvegen, Bø, Norge","outdoor",false],
    url:"https://www.sommarland.no/opplevelser/attraksjoner/boblebad",checkedAt:"2027-01-01T14:23:57.083Z",
    digest:"ba0b7e2ee9600af640f2d31d50cfad0c2250507ce5224380fac996908a7eaa31",
    amenities:{hotTub:"På Bøverstranda har vi tre boblebad med plass til 6 personer per stykk. Her kan du slappe av i de varmende boblene."},
    amenityGuidance:{hotTub:"Bø Sommarland oppgir tre boblebad ved Bøverstranda, seks personer per kar. Anlegget er sesongåpent utendørs; dagens åpning, adgang, temperatur og drift av boblebadene er ikke bekreftet."}},
  // The actual club timetable explicitly defines HH as Haraldshallen and
  // lists coached youth and adult swimming; the municipal current venue
  // confirms club rentals at this exact pool. The age examples are the
  // 2026 edition, not confirmation of current group ages/schedule.
  {sectionId:"no-haraldshallen-svommehall",
    website:"https://www.haugesund.kommune.no/kultur-og-fritid/fritid/svommehall/",
    destination:["Haraldshallen svømmehall","Haugesund kommune","1106","Haraldshallen svømmehall","Hanne Hauglands veg 8, 5519 Haugesund","indoor",false],
    url:"https://htri.idrettenonline.no/p/73715/treningstider",checkedAt:"2027-01-01T13:31:30.510Z",
    digest:"1e9563a53c4f863cec0f8aaae2741be0392c91e712fe1a810b0c9bf615ee09d3",
    courseValidTo:"2027-01-31",until:"2027-01-31T23:00:00Z",
    amenities:{classes:"HH: Haraldshallen Mandag * 18:00-19:00 Svømming HH (U og B) § 19.00-20.00 Svømming HH"},
    amenityGuidance:{classes:"Haugesund Triatlonklubb publiserer organiserte svømmetreninger med trener i Haraldshallen for barn/ungdom og voksne. Kontakt klubben for inneværende sesongs grupper, tidspunkt og tilgjengelighet; ikke ordinær drop-in."}},

  // Current municipal complex inventory explicitly reserves indoor halls
  // to schools/organized clubs, with pool and outdoor training stations
  // the public exceptions. Current club allocations name the adjoining
  // strength room; municipality's June 2024 Bæringen (p12) explicitly
  // named this same strength room in its organized-only inventory.
  // Current allocation independently checked 2027-01-01T13:24:08.643Z,
  // https://www.baerum.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/idrett-idrettsanlegg-og-treningstider2/treningstid-i-idrettshaller/
  // exact normalized digest 5130fdc8b66413e8b8ac823c32f2a522974a17861a9c9164627a36fa65344245.
  {sectionId:"no-baerum-idrettspark-svommehall",
    website:"https://www.baerum.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommehaller/svommehallene/barum-idrettspark-svommehall/",
    destination:["Bærum idrettspark svømmehall","Bærum kommune","3201","Bærum idrettspark svømmehall","Hauger skolevei 36","indoor",false],
    url:"https://www.baerum.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/idrett-idrettsanlegg-og-treningstider2/idrettsanlegg/barum-idrettspark/",
    checkedAt:"2027-01-01T13:24:08.570Z",digest:"0de36d55bf16352a486ed6ecad17c6b1b47d94e1e697753424199f8e98d6d680",
    publicGymValidTo:"2027-03-31",until:"2027-03-31T22:00:00Z",
    absent:["gym"],
    amenities:{gym:"Innendørshallene er forbehold skolebruk og organisert trening gjennom idrettslag, kretser og forbund."},
    amenityGuidance:{gym:"Styrkerommet ved idrettshallen er til skolebruk og organisert klubbtrening, ikke et ordinært offentlig treningssenter for badegjester. Utetreningsparken er separat og åpen for publikum når den ikke er reservert."}},

  ...norwegianCoolPoolReviews,
  // Current separately operated gym explicitly sells membership with
  // access to swimming pool and sauna at the named Gulsethallen.
  // Municipal 2025 place report names the same hall's SKY Fitness gym
  // and public pool, current MYO FAQ confirms rebrand; municipal pool
  // page verifies Gulsethallen basseng independently. No swim-ticket
  // gym or ordinary sauna hours/inclusion implied.
  // https://www.skien.kommune.no/media/xpsfg2ws/2025-sluttrapport-sosiaokulturell-stedsanalyse-1-compressed.pdf
  // https://myotrening.no/ofte-stilte-sporsmal/ (2027-01-01T13:06:34.789Z)
  {sectionId:"no-gulset-svommehall",website:"https://skienfritidspark.no/aktiviteter/haller-og-utleie/kommunale-haller",
    destination:["Gulset svømmehall","Gulset svømmehall","4003","Gulset svømmehall","Gulsetringen 165, 3727 Skien, Norge","indoor",false],
    url:"https://myotrening.no/senter/gulsethallen/",checkedAt:"2027-01-01T13:06:34.966Z",
    digest:"0578004853ee8c8ef9f6ab2fea7a98a090ef322e3d1cb4e5fdaeba9cc5323441",
    amenities:{gym:"MYO Trening Gulsethallen er et moderne treningssenter",sauna:"Medlemmer på Myo Gulsethallen får gratis tilgang til svømmehall og badstue."},
    amenityGuidance:{gym:"MYO Trening Gulsethallen driver eget treningssenter i samme hall under eget medlemskap eller separat drop-in. Avklar treningssenterets vilkår direkte; vanlig badebillett gir ikke bekreftet adgang til treningssenteret.",sauna:"MYO Trening Gulsethallen oppgir tilgang til svømmehall og badstue for sine medlemmer. Badstue er dermed dokumentert i det navngitte anlegget. Ordinær badstueadgang, driftstid og eventuell inkludering ved kjøp av vanlig badebillett er ikke bekreftet."}},
  // Openable public Svømming panel, named separate Fræna row. Its
  // current standing autumn/spring programme is separate from folkebad.
  // Eide has its own existing evidence; never propagate to that hall.
  {sectionId:"no-elnesvagen-svommehall",website:"https://hustadvika.kommune.no/tjenester/kultur-og-fritid/idrettsanlegg/svommehaller/elnesvagen-svommehall/",
    destination:["Elnesvågen svømmehall","Hustadvika kommune","1579","Elnesvågen svømmehall","Bøen 18","indoor",false],
    url:"https://hustadvika.kommune.no/tjenester/kultur-og-fritid/tur-og-friluftsliv/aktiv-pa-dagtid/",
    checkedAt:"2027-01-01T13:03:02.710Z",digest:"2a0fd6de93b43621bc327a54bdb032d4d01a354d57451a8bce0bd6dbf0038aec",
    physicalReviewValidTo:"2027-03-19",until:"2027-03-19T23:00:00Z",
    amenities:{sauna:"Svømmehallen v/Fræna ungdomsskole Her kan du bare bade, delta på vanngym eller svømme lengder dersom du ønsker det. Vannet er ekstra oppvarmet og det er badstue."},
    amenityGuidance:{sauna:"Hustadvika kommunes Aktiv på Dagtid omtaler badstue ved Fræna ungdomsskole, Elnesvågen, i sitt særskilte organiserte svømmetilbud. Avklar deltakelse og tilgjengelighet med arrangøren; ordinær badstueåpning eller adgang er ikke bekreftet. Ny kontroll senest 19. mars 2027 før påske, ikke en angitt sluttdato."}},
  // Municipal hall listing explicitly distinguishes the one Rørvik hall
  // from Kolvereid. Rørvik current named warm-water basin, and the 2026
  // reopening confirm the same facility; NRF's standing group names
  // the town separately. Confirm exact venue with organizer; no new
  // term dates, fees, open public swimming or individual admission.
  {sectionId:"no-rorvikhallen",website:"https://www.naroysund.kommune.no/tjenester/kultur-og-fritid/idrett-og-idrettsbygg/svommehaller/rorvik-svommehall/",
    destination:["Rørvikhallen","Nærøysund kommune","5060","Rørvikhallen","Ingebrigt Østnes gate 25, 7900 Rørvik","indoor",false],
    url:"https://www.revmatiker.no/ditt-lokallag/trondelag-nord/naeroy-og-vikna-revmatikerforening/",
    checkedAt:"2027-01-01T12:55:13.057Z",digest:"8519bbab79aed847ad8a335da4c2d83a16416801ed352c068cc5c64c5dc6d72b",
    courseValidTo:"2027-01-31",until:"2027-01-31T23:00:00Z",
    amenities:{classes:"Vi har varmtvannstrening 5 dager i uka. Tirsdag og torsdag kl 15.30 på Kolvereid og Søndag og tirsdag kl 19 og fredag kl 15.15 på Rørvik"},
    amenityGuidance:{classes:"Nærøy og Vikna Revmatikerforening oppgir organisert varmtvannstrening for sine medlemmer i Rørvik, adskilt fra gruppene på Kolvereid. Nærøysund kommune oppgir Rørvikhallen som badet i Rørvik med eget varmtvannsbasseng. Arrangøren oppgir tettstedet; avklar nøyaktig sted, aktuell sesong og adgang med arrangøren før oppmøte. Ikke ordinær publikumsbading. Ny kontroll senest 31. januar 2027, ikke en oppgitt sesongslutt."}},
  // Current 2026–27 independent organizer named hall and exact address;
  // municipal 2022 public report corroborates installed saunas and the
  // current municipal venue remains operating. No ordinary opening claim.
  {sectionId:"no-lier-svommehall",website:"https://www.lier.kommune.no/kultur-og-fritid/lierhallen/",
    destination:["Lier svømmehall","Lier kommune","3312","Lier svømmehall","Jensvollveien 44, 3400 Lier, Norge","indoor",false],
    url:"https://www.naturist.no/event/naturistbading-i-lier/2027-04-10/",
    checkedAt:"2027-01-01T12:56:09.621Z",digest:"08364c0faf226f3b393ade37b917c577288ce5df44c8d0edf63b1c4cc7ca1e69",
    physicalReviewValidTo:"2027-04-10",until:"2027-04-10T22:00:00Z",
    amenities:{sauna:"2 badstuer for de som vil ha påfyll av varme"},
    amenityGuidance:{sauna:"Arrangørens 2026–2027-program for Lier svømmehall beskriver to badstuer ved 25-metersbassenget under egne organiserte badelørdager. Lier kommune har tidligere bekreftet badstuene ved samme svømmehall. Ordinære badstuetider eller tilgang på vanlig badebillett er ikke bekreftet. Ny kontroll senest 10. april 2027."}},
  // Current municipal facility inventory explicitly lists integrated
  // bubble seating in the warm activity pool, distinct from the separate
  // therapy and baby pools; the already reviewed basin inventory agrees.
  {sectionId:"no-nes-svommehall",website:"https://www.nes.kommune.no/tjenester/kultur-og-aktivitet/nes-svommehall/",
    destination:["Nes svømmehall","Nes kommune","3228","Nes svømmehall","Kjuushagen 9, 2150 Årnes","indoor",false],
    url:"https://www.nes.kommune.no/tjenester/kultur-og-aktivitet/nes-svommehall/tilbud/fasiliteter-i-nes-svommehall/",checkedAt:"2027-01-01T12:05:07.119Z",
    digest:"d7c88465685a0d4e481ad79ecf4407b1bc40144db2d14497874b682318c75b7e",
    amenities:{hotTub:"Aktivitets basseng: Klatrevegg, Boblebenk, 1,2 meter dypt. 32-34C"},
    amenityGuidance:{hotTub:"Nes kommune oppgir en integrert boblebenk i det varme aktivitetsbassenget, ikke et frittstående boblekar. Opplysningen gjelder ikke terapibassenget eller babybassenget. Avklar aktuell drift og bruk av funksjonen med badet."}},
  // Clarify the nominal temperature without retiming the old visitor
  // guidance or changing the independently recorded facility closure.
  {sectionId:"no-ballangen-svommehall",website:"https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/ballangen-svommehall/",
    destination:["Ballangen svømmehall","Narvik kommune","1806","Ballangen svømmehall","Ørnåsveien 37","indoor",false],
    url:"https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/ballangen-svommehall/",checkedAt:"2027-01-01T12:01:49.898Z",
    digest:"78ae8d0e6c6cfd3b1a40c759d07a98524c6a2037807730d07057781b491399d3",
    supplementalVisit:{prior:{url:"https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/ballangen-svommehall/",checkedAt:"2026-12-10T23:10:00.000Z"},
      priorNotes:["I tillegg fellesbad siste laurdag i månaden. Sjå kommunen for unntak.","Kommunen oppgir vannet til 31 °C, uten å angi et bestemt basseng.","Treningssenteret I Godt Driv ligger i samme flerbrukshall, men drives separat. Trening og drop-in betales hos treningssenteret."],
      proof:"STENGT: Ballangen svømmehall er stengt inntil videre (les pressemelding fra 15.12.26)",
      note:"31 °C er kommunens oppgitte normale bassengtemperatur, ikke en aktuell måling. Svømmehallen er stengt inntil videre; ingen gjenåpningsdato er meldt."}},
  // Current park operator identifies the dedicated sun-lounger and
  // parasol rest area in Te Tonga; its separate rental page confirms
  // that available free loungers are first-come, first-served.
  {sectionId:"no-bo-sommerland",website:"https://www.sommarland.no/",
    destination:["Bø Sommarland","Bø Sommarland","4020","Bø Sommarland","Bø Sommarland, Steintjønnvegen, Bø, Norge","outdoor",false],
    url:"https://www.sommarland.no/hva-du-kan-gjore/omrader-i-parken/te-tonga",checkedAt:"2027-01-01T11:58:18.149Z",
    digest:"fad13428561f964ac9d2380e18a6160d06c4816cbe4c35fd3ba3381172870b61",
    amenities:{relaxArea:"I Te Tonga kan du låne solsenger og parasoller helt gratis. Området er også utstyrt med VIP-Cabanas til leie."},
    amenityGuidance:{relaxArea:"I det sesongåpne uteområdet Te Tonga oppgir Bø Sommarland gratis utlån av solsenger og parasoller etter tilgjengelighet. VIP-cabanaer er et separat leietilbud. Dette er ikke et innendørs velværeområde; ingen garanti for nåværende åpning, møbler eller ledig plass."}},
  // Separate municipal outdoor-basin page explicitly supplies sun
  // loungers/chairs/tables in the summer area. The regional DMO
  // independently identifies the sun loungers; its contrary nominal
  // water temperature is not adopted here.
  {sectionId:"no-hoyangerbadet",website:"https://www.hoyanger.kommune.no/hoyangerbadet/",
    destination:["Høyangerbadet","Høyanger kommune","4638","Høyangerbadet","Hjetland 4, 6993 Høyanger","mixed",false],
    url:"https://www.hoyanger.kommune.no/hoyangerbadet/fasilitetar/utebasseng.27793.aspx",checkedAt:"2027-01-01T11:56:26.960Z",
    digest:"12fb53babd58cc06496c0ec38625eb8eafecc6db79444b5a607deec87716bff1",
    amenities:{relaxArea:"Her finst solsenger og ein del stolar og bord ein kan nytte."},
    amenityGuidance:{relaxArea:"Kommunen oppgir solsenger, stolar og bord i uteområdet. Utebassenget er sesongope om sommaren; kommunen annonserer opning, så sjekk aktuell sesong og tilgjenge. Innandørs kvilesone og møblering den enkelte dagen er ikkje stadfesta."}},
  // Høyanger's municipal facility inventory explicitly names the
  // integrated bubble seating in the separate warm therapy basin.
  // Regional Visit Sognefjord also names the Boblekanten relaxation
  // feature. Do not infer a separate tub or today’s operation.
  {sectionId:"no-hoyangerbadet",
    destination:["Høyangerbadet","Høyanger kommune","4638","Høyangerbadet","Hjetland 4, 6993 Høyanger","mixed",false],
    url:"https://www.hoyanger.kommune.no/hoyangerbadet/",checkedAt:"2027-01-01T11:56:09.414Z",
    digest:"9bd45049f3c3a37e714a53b7427c0c1cab767925e71197112ad8558a7b0e8fc1",
    amenities:{hotTub:"Terapibasseng Her kan ein slappe av i 34 grader.Her er rullestolrampe og sittebenk med bobler."},
    amenityGuidance:{hotTub:"Høyangerbadet oppgir ein integrert sittebenk med bobler i det varme terapibassenget. Dette er ikkje eit dokumentert frittståande boblekar; avklar aktuell drift og bruk av funksjonen med badet."}},
  // Current owner describes its seasonal outdoor leisure space with
  // sun loungers and green areas; the direct pool-area description also
  // identifies parasols and seating at the same facility.
  {sectionId:"no-jorekstad-fritidsbad",website:"https://jorekstad.no/",
    destination:["Jorekstad Fritidsbad","Jorekstad Fritidsbad","3405","Jorekstad Fritidsbad","Jørstadmoveien 690, 2625 Fåberg","indoor",false],
    url:"https://jorekstad.no/om-jorekstad/",checkedAt:"2027-01-01T11:55:26.236Z",
    digest:"c541b4956d90f5f0ebed253521d8ad25f1276989d59a27e18937c360dfa71464",
    amenities:{relaxArea:"spesielt i sommerhalvåret når uteområdet med solsenger og grøntområder også er åpent."},
    amenityGuidance:{relaxArea:"Jorekstad beskriver et eget uteområde med solsenger og grøntområder ved sommeråpent bad. Utendørs og sesongavhengig; dagens åpning, møbler og servering må avklares, ingen innendørs hvileavdeling bekreftet."}},
  // Saudahallen's operator explicitly identifies multiple bubble and
  // massage functions in the distinct warm year-round outdoor leisure
  // basin, also corroborated by the regional destination organisation.
  // No standalone tub or specific operating/access condition implied.
  {sectionId:"no-saudahallen",website:"https://saudahallen.no/",
    destination:["Saudahallen","Saudahallen","1135","Saudahallen","Skulegata 23, 4200 Sauda","indoor",false],
    url:"https://saudahallen.no/utebad-innebad/",checkedAt:"2027-01-01T11:51:04.639Z",
    digest:"3d1771571606c5af093aaf1d15344fc3adef58af77031971f91cf079f78a393d",
    amenities:{hotTub:"Ei trapp leder ned i helårs bassenget som er 1.2m dypt og inneholder både massasjedyser og bobler i forskjellige varianter."},
    amenityGuidance:{hotTub:"Saudahallen oppgir flere boblefunksjoner og massasjedyser i det separate helårsbassenget ute. Det er en integrert funksjon i utebassenget, ikke et dokumentert frittstående boblekar. Sjekk aktuell funksjon, adgang og driftsinformasjon."}},
  // Commissioned landscape architects describe the completed outdoor
  // sun terraces. The current visitor page confirms own loungers may
  // be brought; venue-provided loungers are explicitly unavailable.
  {sectionId:"no-toyenbadet",website:"https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/toyenbadet/",
    destination:["Tøyenbadet","Oslo kommune","0301","Tøyenbadet","Helgesens gate 90, 0563 Oslo","indoor",false],
    url:"https://landskapsarkitektur.no/prosjekter/nye-toyenbadet",checkedAt:"2027-01-01T11:51:46.423Z",
    digest:"1eaab32f8320a97c01d23fa3198d1c8f3a8924e9e8758f94f1413eebabe22d70",
    amenities:{relaxArea:"Skråningen ned til badeplatået er utformet som gresskledde solterrasser."},
    amenityGuidance:{relaxArea:"Ferdigstilt uteområde har gresskledde solterrasser. Oslo kommune oppga 1. januar 2027 at badet ikke har solsenger til utlån, men at du kan ta med din egen. Sesongavhengig uteområde; dette er ikke innendørs velværeavdeling, og dagens adgang og værforhold må avklares."}},
  // Current Badelandet operator expressly designates Stranda for
  // family relaxation; its 2026 historical article corroborates the
  // completed sandy beach with sun loungers. Outdoor seasonal rest
  // only, no current opening, furniture, lifeguard or ticket guarantee.
  {sectionId:"no-badelandet-i-dyreparken",
    destination:["Badelandet i Dyreparken","Badelandet i Dyreparken","4204","Badelandet i Dyreparken","Badelandet, Kardemomme By, Kristiansand, Norge","mixed",false],
    url:"https://www.dyreparken.no/badelandet/",checkedAt:"2027-01-01T11:40:34.266Z",
    digest:"6ecd79ff5b4a8700fd0b035a81b9fb5fcc651cb489dc8d0b7f18ad77a949d8fa",
    amenities:{relaxArea:"Stranda er et perfekt sted for hele familien som vil slappe av noen timer ved Grashavets bredd."},
    amenityGuidance:{relaxArea:"Badelandet oppgir Stranda som et eget sted for familieavslapning ved Grashavet. Dette gjelder det sesongavhengige uteområdet, ikke en innendørs velværeavdeling. Sjekk aktuell åpning og kjøp nødvendig inngang; møblering og badevaktforhold er ikke bekreftet."}},
  // Current Asker municipal facts page explicitly identifies the
  // roof recreation area; FutureBuilt confirmed the completed grassy
  // roof in the 2017 opening report. No indoor rest/spa, furniture, or
  // current weather/access hours are implied.
  {sectionId:"no-holmen-svommehall",website:"https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/",
    destination:["Holmen svømmehall","Asker kommune","3203","Holmen svømmehall","Devikveien 6, 1394 Nesbru","indoor",false],
    url:"https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/fakta-om-holmen-svommehall/",checkedAt:"2027-01-01T11:38:44.658Z",
    digest:"9cce48c5d3d9baa0571bcb33906f50836f0763549887124e9f837b840a9f1e96",
    amenities:{relaxArea:"Svømmehallen er utformet slik at du ta i bruk deler av taket som et rekreasjonsområde."},
    amenityGuidance:{relaxArea:"Asker kommune oppgir rekreasjonsområde på deler av taket. Dette er et utendørs takområde, ikke en dokumentert innendørs velværeavdeling. Dagens adgang, møblering og værforhold må avklares."}},
  // The national sports-facility completed case from NTNU partners
  // documents the actual Gamlingen outdoor recreation area and sheltered
  // seating zone. The current municipality still operates the same venue.
  // This is a physical outdoor rest area, not proof of working grills.
  {sectionId:"no-gamlingen",website:"https://www.stavanger.kommune.no/gamlingen/",
    destination:["Gamlingen","Stavanger kommune","1103","Gamlingen","Mosvangen 18, 4021 Stavanger","outdoor",false],
    url:"https://www.godeidrettsanlegg.no/forbildeanlegg/nye-gamlingen",checkedAt:"2027-01-01T11:37:07.422Z",
    digest:"eed50630e462ddc55a55d5594d639bbfb96f9cc1bd12ea41a3bd6ca593228be5",
    amenities:{relaxArea:"I den vestre delen av tomten er det tilrettelagt for et utendørs grillområde med sitteplasser under tak."},
    amenityGuidance:{relaxArea:"Det ferdigstilte anlegget har utendørs oppholdsarealer lagt til rette for sol og et eget skjermet uteområde med overdekkede sitteplasser. Dagens møblering og bruk av grill er ikke bekreftet; dette er ikke en innendørs velværeavdeling."}},
  // Hav Eiendom's own completed Sørenga development identifies the
  // large sea-bath floating structure expressly for sunbathing, bathing
  // and diving. The Oslo architecture award documents fixed loungers,
  // but no assurance of today's particular furniture or weather.
  // Current municipal same-site identity and independent 2026 OsloS
  // publication corroborate the recreational deck/lawn.
  {sectionId:"no-sorenga-sjobad",website:"https://www.oslo.kommune.no/natur-kultur-og-fritid/tur-og-friluftsliv/badeplasser/sorenga-sjobad",
    destination:["Sørenga sjøbad","Oslo kommune","0301","Sørenga sjøbad","Sørengkaia, Oslo","outdoor",false],
    url:"https://haveiendom.no/portefolje/sorenga/",checkedAt:"2027-01-01T11:35:16.347Z",
    digest:"942009a747f9e2d4999f0bfc2d523911c552d675ed679086012a640deb445474",
    amenities:{relaxArea:"Sjøbadet på Sørenga kunne dermed anlegges med både strand og en stor flyter for soling, bading og stuping"},
    amenityGuidance:{relaxArea:"Utendørs oppholds- og solingsområde på den store flytende bryggen ved sjøbadet, dokumentert av utbygger. Ikke innendørs velværeavdeling, og dagens møblering og værforhold er ikke bekreftet."}},
  // Leksvik IL (the municipality's linked folkebad operator) explicitly
  // documented the physical sauna in its published autumn/winter 2025
  // venue description. The 2026 closure was a seasonal cost saving;
  // the current municipality still identifies the same two basins,
  // same public swim organiser and Sunday service. No present sauna
  // heating or access schedule is asserted. Require a fresh review by
  // March 31, not an actual service end date.
  {sectionId:"no-smia-svommehall",website:"https://www.indrefosen.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommehaller/",
    destination:["Smia svømmehall","Indre Fosen kommune","5054","Smia svømmehall","Hallveien 24, 7120 Leksvik","indoor",false],
    url:"https://leksvikil.no/svomming/folkebad-hostvinter-2025",checkedAt:"2027-01-01T11:29:03.621Z",
    digest:"bf8c285ef975f5191c7b16a5297a083a11562a444bdb034aeab09d49297233c5",
    physicalReviewValidTo:"2027-03-31",until:"2027-03-31T22:00:00Z",
    amenities:{sauna:"Vi har treningsbasseng på 25 meter, 3-meters stupetårn, stupebrett, terapibad på 12,5 meter med regulerbar dybde og badstue som kan benyttes."},
    amenityGuidance:{sauna:"Leksvik IL dokumenterte badstue ved folkebadet i Smia høsten/vinteren 2025. Den samme svømmehallen og arrangøren er fortsatt oppgitt av kommunen. Spør arrangøren om aktuell tilgang; ny vurdering senest 31. mars 2027, ikke en stengingsdato."}},
  // Current municipal volunteer centre and separate public pool share
  // Sivdamsenteret (Røyrvika 10); dated municipal contact page confirms
  // continued café/meal service December 2026. Mattilsynet's public
  // exact site record additionally corroborates on-premises food service.
  // Café is independent access/purchase, not part of the swim ticket.
  {sectionId:"no-sivdammen-helsebasseng",
    website:"https://www.time.kommune.no/tenester/kultur/symjehallar/sivdammen-helsebasseng/",
    destination:["Sivdammen helsebasseng","Time kommune","1121","Sivdammen helsebasseng","Røyrvika 10, 4340 Bryne, Norge","indoor",false],
    url:"https://www.time.kommune.no/tenester/kultur/time-frivilligsenter/",
    checkedAt:"2027-01-01T11:20:15.774Z",digest:"957db773828d1bda10672eb47397bc51274081d9abb21e63a4bfde0afc8b09c6",
    amenities:{cafe:"Kafeen er open for alle. Her kan du nyta eit godt måltid i eit triveleg miljø."},
    amenityGuidance:{cafe:"Time frivilligsenter har offentleg kafé i same Sivdamsenteret, via hovudinngangen til høgre. Separat kjøp og opningstider; sjekk kaféens tider før besøk, ikkje garantert under familiebading."}},
  // The actual club/operator separates competition catering from the
  // ongoing volunteer staffing of its public weekend swimming cafeteria.
  // Its current public calendar independently confirms the same facility:
  // https://www.lsvk.no/publikumsbading-2/ checked 2027-01-01T09:57:00.000Z,
  // exact digest 7c20b3efc3ab58b32c9481fca62b9c33af32ea7efba759b06f64a015a853d9c1.
  {sectionId:"no-lambertseter-bad",website:"https://www.lsvk.no/publikumsbading-2/",
    destination:["Lambertseter bad","Lambertseter Svømmeklubb","0301","Lambertseter bad","Langbølgen 24, 1155 Oslo","indoor",false],
    url:"https://www.lsvk.no/om-klubben/konkurranse/dugnad-konkurranseavdelingen/",
    checkedAt:"2027-01-01T09:57:00.000Z",digest:"de9a760094e44329254871c62089fbf9a3e309b93ac9291ab5a618e5168a316b",
    amenities:{cafe:"Kafeteria drives på dugnad i helgene"},
    amenityGuidance:{cafe:"Lambertseter Svømmeklubb oppgir at kafeteriaen drives på dugnad i forbindelse med publikumsbading i helgene. Åpningstid, meny og faktisk bemanning den enkelte dagen er ikke bekreftet; sjekk med klubben."},
    visitLinkTitle:"Lambertseter – kafeteria under helgens publikumsbading",
    visitProof:"Dette driftsansvaret medfører alle foreldre i konkurranseavdelingen må påregne noe dugnadsinnsats i forbindelse publikumsbading i helgene, ca en gang pr. halvår."},
  // The completed venue photograph shows an in-water ramp with paired
  // rails; city opening notice confirms the same public facility.
  {sectionId:"no-solabadet",website:"https://www.sola.kommune.no/kultur-fritid-og-idrett/idrettsanlegg-og-lokaler/svommehaller/solabadet/",
    destination:["Solabadet","Sola kommune","1124","Solabadet","Kornbergvegen 24, 4055 Sola","indoor",false],
    url:solabadetAccessUrl,checkedAt:"2027-01-01T09:02:00.000Z",
    digest:solabadetRampDigest,solabadetRamp:true,
    amenities:{accessible:"Ferdigstilt Solabadet: dokumentasjonsfoto viser en nedadgående rampe med håndløpere på begge sider ut i ett basseng."},
    amenityGuidance:{accessible:"Dokumentasjonsfoto av ferdigstilt Solabadet viser rampe med håndløpere på begge sider ned i ett av bassengene. Ikke bekreftet for alle bassengene; bassengheis, rullestolutstyr og selvstendig forflytning er ikke dokumentert. Avklar aktuell bruk og hjelp med Solabadet før besøk."}},

  // The hotel operator describes actual adaptations specific to Tropicana,
  // corroborated by Visit Gol's dedicated accessibility directory.
  {sectionId:"no-tropicana-badeland",website:"https://pers.no/tropicana-badeland/",
    destination:["Tropicana Badeland","Tropicana Badeland","3324","Tropicana Badeland","Dalevegen 1, 3550 Gol","indoor",false],
    url:"https://pers.no/praktisk-info/bevegelseshemmede/",checkedAt:"2027-01-01T08:59:00.000Z",
    digest:"a6b74dc4e3013dfa98c66306fe0e8722b77747861e250c89b7078fa574f7a1e9",
    amenities:{accessible:"Tropicana er tilgjengelig fra Palmehagen og ut i bølgebassenget. Eget bad med dusj/wc samt baderullestol for bruk i bølgebassenget."},
    amenityGuidance:{accessible:"Pers Hotell oppgir tilrettelagt adkomst fra Palmehagen mot bølgebassenget, eget bad med dusj/WC og baderullestol til bruk i bølgebassenget. Visit Gol oppgir egen tilrettelagt garderobe og WC. Bassengheis og selvstendig forflytning ned i vannet er ikke bekreftet; avklar behov med badelandet."}},

  // The regional authority describes actual family/wheelchair adaptations
  // in both multi-use changing rooms. The operator confirms the same two
  // multi-use shower rooms and current venue phone/address directly.
  {sectionId:"no-lustrabadet",website:"https://www.lustrabadet.no/",
    destination:["Lustrabadet","Lustrabadet","4644","Lustrabadet","Rådhusvegen 7B, 6868 Gaupne","indoor",false],
    url:lustrabadetAccessUrl,checkedAt:"2027-01-01T08:51:00.000Z",
    lustrabadetAccess:true,digest:"856f3ba85ac6509f5c94885b9abed802528cf3a900f3dfff4aef6720302f0f11",
    amenities:{accessible:lustrabadetAccessProof},
    amenityGuidance:{accessible:"To fleirbruksgarderobar er tilpassa rullestolbrukarar og familiar. Reiselivsopplysningane oppgir stellebord med polstring, hev/senk og sidegrind i begge, samt dusjstol og rullestol. Lustrabadet stadfestar at dei to garderobane har dusjar. Heis eller rampe ned i sjølve bassenga er ikkje stadfesta; avklar behov for hjelp med Lustrabadet."}},

  // Destination Haugesund & Haugalandet's exact listed bathing facility
  // has an adapted changing room. Confirm current operator venue and access
  // independently; do not infer a hoist, ramp or unrestricted pool access.
  {sectionId:"no-tysvaertunet-badeanlegg",website:"https://www.tysvertunet.kulturhus.no/bad",
    destination:["Tysværtunet Badeanlegg","Tysværtunet Badeanlegg","1146","Tysværtunet Badeanlegg","Aksdalsvegen 157, 5570 Aksdal","indoor",true],
    url:tysvertunetAccessUrl,checkedAt:"2027-01-01T08:47:00.000Z",
    tysvertunetAccess:true,digest:"cf712f4873d9b457d2df5326488a0da4d825c9802ef827f443eb16460baa5a7c",
    amenities:{accessible:tysvertunetAccessProof},
    amenityGuidance:{accessible:"Den regionale reiselivsinformasjonen oppgir egen tilrettelagt garderobe i Tysværtunet Badeanlegg. Kulturhuset oppgir rullestoladgang til lokalene; bassengheis, rampe ned i vannet og andre individuelle behov er ikke bekreftet. Avklar med badeanlegget før besøk."}},


  // Scope is a physical in-water accessibility ramp (not general building
  // access), installed and reported by the pool supplier for this school.
  {sectionId:"no-eidebakken-svommehall",website:"https://www.lyngen.kommune.no/tjenester/kultur-og-fritid/svommehaller",
    destination:["Eidebakken svømmehall","Lyngen kommune","5536","Eidebakken svømmehall",null,"indoor",false],
    url:"https://public.steelpool.se/projects/1/",checkedAt:"2027-01-01T06:52:36.351Z",
    digest:"292b7afd8e4eb83011eabbc8a06403471481c0135fc95558dfa046f36626c936",
    amenities:{accessible:"Typ av bassäng: Simtränings- och terapibassäng Mått: 12,5 x 8,5 x 1,1–2,1 m Tillbehör: Banmarkeringar, startpallar, undervattensbelysning samt ramp för bättre tillgänglighet med dubbla ledstänger på varje sida. Plats: Eidebakken, Norge Byggår: 2017 Kund: Lyngen kommune"},
    amenityGuidance:{accessible:"Bassengleverandøren oppgir at det nye bassenget ved Eidebakken skole i 2017 fikk rampe for enklere adkomst til vannet med doble håndlister på begge sider. Kontakt svømmehallen om behov for assistanse, dagens adgangsforhold og egnethet for egen rullestol."}},

  // Lillesand's public municipal rental link directly identifies BookUp
  // row 4312, and the active hall description names the 3 m tower
  // separately from the 1 m springboard. The national procurement record
  // https://doffin.no/notices/2023-635255 explicitly specifies a fixed
  // platform, and the municipality's completed acquisition is confirmed
  // on page 33 of its 2026 audit (not a planned-only construction):
  // https://www.sk-revisjon.no/wp-content/uploads/2026/01/Forvaltningsrevisjonsrapport-offentlige-anskaffelser-Lillesand-kommune.pdf
  // Current tower proof is the exact public facility listing, not the
  // historical procurement alone.
  {sectionId:"no-lillesand-svommehall",website:"https://www.lillesand.kommune.no/svommehall.html",
    destination:["Lillesand svømmehall","Lillesand kommune","4215","Lillesand svømmehall","Prestholt 30, 4790 Lillesand","indoor",false],
    url:"https://www.lillesand.kommune.no/IdrettsanleggLeieOgTreningspriser.html",
    checkedAt:"2027-01-01T06:23:27.239Z",digest:"1968a2b2969728955f3dac2eb4a1aba1c9c6b4659d5fcfdd01cc8c3b39aceadc",
    lillesandBookup:true,amenities:{divingTower:"3 meter stupetårn. 1 meter sviktbrett."},
    amenityGuidance:{divingTower:"Kommunens anleggsbeskrivelse oppgir 3 m stupetårn og separat 1 m sviktbrett. Det nye 3 m tårnet har fast plattform ifølge anskaffelsen, og kommunerevisjonen bekrefter innkjøpet. Avklar når tårnet er åpent ved folkebad."},
    visitProof:"3 meter stupetårn.",visitLinkTitle:"Lillesand kommune – anleggsbeskrivelse av stupetårn i BookUp"},

  // Same Muritunet property, independent separate public fitness operation;
  // the named gym and café are not purported add-ons to ordinary pool tickets.
  {sectionId:"no-muritunet-svommebasseng",website:"https://www.muritunet.no/offentleg-bading",
    destination:["Muritunet symjebasseng","Muritunet","1578","Muritunet symjebasseng","Muri, 6210 Valldal","indoor",false],
    url:"https://muritunet.no/fritidstilbodet",checkedAt:"2027-01-01T05:37:32.207Z",
    digest:"a7422279510dc09db814d483f3e38166f9d3a1b44d838b8f2c36a56c555b413f",
    amenities:{gym:"Treningssenteret Fjordtrim Fjordtrim har eiga heimeside og opplysningar om aktivitetane finn du her: www.fjordtrim.no"},
    amenityGuidance:{gym:"Fjordtrim treningssenter ved Muritunet har apparat- og styrketrening. Det er eit eige medlemstilbod med moglegheit for drop-in og separat betaling; avklar adgang med resepsjonen. Vanleg badebillett inkluderer ikkje dokumentert tilgang til treningssenteret."}},
   {sectionId:"no-muritunet-svommebasseng",website:"https://www.muritunet.no/offentleg-bading",
    destination:["Muritunet symjebasseng","Muritunet","1578","Muritunet symjebasseng","Muri, 6210 Valldal","indoor",false],
    url:"https://www.muritunet.no/lupinen-kafe",checkedAt:"2027-01-01T05:38:17.975Z",
    digest:"e52a5431a63a340e32b7c8ff2615a3a3b1f8cdc8d56a2a5e875c01980d91a1ca",
    amenities:{cafe:"Lupinen kafe Julestenging 2026: Lupinen kafe held stengt frå tirsdag den 22.desember 2026 til og med onsdag den 6.januar 2027."},
    amenityGuidance:{cafe:"Lupinen kafé ved Muritunet har eigne opningstider, ikkje nødvendigvis samanfallande med symjebassenget. Operatøren oppgir julestenging til og med 6. januar 2027; sjekk kaféens opningstider før besøket."}},
  // Operator explicitly lists sun loungers by the outdoor pool, independently
  // corroborated by Visit Sauda's dedicated outdoor sunbathing area.
  {sectionId:"no-saudahallen",website:"https://saudahallen.no/",
    destination:["Saudahallen","Saudahallen","1135","Saudahallen","Skulegata 23, 4200 Sauda","indoor",false],
    url:"https://saudahallen.no/utebad-innebad/",checkedAt:"2027-01-01T05:34:07.675Z",
    digest:"3d1771571606c5af093aaf1d15344fc3adef58af77031971f91cf079f78a393d",
    amenities:{relaxArea:"Ved utebadet har vi kiosk, og vi har benker og solsenger du kan bruke."},
    amenityGuidance:{relaxArea:"Saudahallen oppgir solsenger ved utebadet. Det fullstendige uteområdet er sesongåpent mellom påske og høstferien; kun helårsbassenget er bekreftet åpent om vinteren. Ingen egen innendørs hvilesone er bekreftet."}},
  // The actual club now lists Hokksund's new hall as its home, but the
  // separate Vestfossen adult Masters session remains specifically listed.
  {sectionId:"no-vestfossen-folkebad",website:"https://ovre-eiker.kommune.no/tjenester/kultur-og-fritid/idrett-og-aktivitet/svommehaller/",
    destination:["Vestfossen folkebad","Øvre Eiker kommune","3314","Vestfossen folkebad","Skolegata, 3320 Vestfossen","indoor",false],
    url:"https://www.oesk.no/svommeklubben/treningspartier/treningstider",
    checkedAt:"2027-01-01T05:23:47.795Z",digest:"53bf329ae3bb3c21e63e634baf9ea3b6b39e8673659e84914519bd2616b85421",
    amenities:{classes:"MASTER: Mandag: 20:00 - 21:30 Hokksund Tirsdag: 19:30 - 21.30 Vestfossen"},
    amenityGuidance:{classes:"Øvre Eiker Svømmeklubb oppgir en egen Masters-trening i Vestfossen folkebad på tirsdager. Klubbtilbud med særskilt medlemskap og treningstid; sjekk nivå, plass og påmelding hos klubben. De øvrige kursene og treningsgruppene er ikke bekreftet for Vestfossen."}},
  // The event organiser also publishes the identical venue, days, and
  // instructor-led water exercise programme on its own current site.
  {sectionId:"no-djupet-aukra-kulturhus",website:"https://www.aukra.kommune.no/tenester/kultur-fritid-og-frivilligheit/fritid/svommebasseng/",
    destination:["Djupet – Aukra kulturhus","Aukra kommune","1547","Djupet – Aukra kulturhus","Aukraringen 3, 6480 Aukra","indoor",false],
    url:"https://aukrakulturhus.no/bassenget",checkedAt:"2027-01-01T05:26:23.846Z",digest:"c54e9dec620341545e839deba2fca6b2bc7f12d80a306bf61e5feb5c55f504da",
    amenities:{classes:"Aukra Revmatikerforening - Trening i varmt vann med instruktør Måndagar kl. 18.00–19.30 i bassenget i Aukra kulturhus"},
    amenityGuidance:{classes:"Aukra Revmatikerforening tilbyr instruktørleid bassengtrening i Aukra kulturhus måndagar og tysdagar, også for ikkje-medlemmer. Særskilt påmelding og avgift, med maks 20 per gruppe. Sjekk aktuelle økter og ledig plass med arrangøren."}},
  // The current Smia operator identifies Leksvik IL's own information as
  // the source for this local swim group. The club publishes its standing
  // school-age and adult training, separate from ordinary folkebad.
  {sectionId:"no-smia-svommehall",website:"https://www.indrefosen.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommehaller/",
    destination:["Smia svømmehall","Indre Fosen kommune","5054","Smia svømmehall","Hallveien 24, 7120 Leksvik","indoor",false],
    url:"https://leksvikil.no/svomming/svommetrening",checkedAt:"2027-01-01T05:26:24.933Z",digest:"4eae4a22170992eaf403942e95384a2c780e13e1c1520c407e4e6d58e2b73a1d",
    amenities:{classes:"TRENINGSTIDER Mandag: Kl. 16.30-17.30: 1.trinn Kl. 17.30-18.30: 2.-3.trinn"},
    amenityGuidance:{classes:"Leksvik IL har organiserte svømmetreningsgrupper for skolebarn og voksne i Smia. Eget klubbmedlemskap og treningsavgift; aktuelle tider og endringer oppgis av klubben i Spond. Ikke ordinær publikumsbading."}},
  // Current municipal physiotherapy programmes have their own separate
  // eligibility/admission; the named school address is the exact public pool.
  {sectionId:"no-tingvoll-svommehall",website:"https://www.tingvoll.kommune.no/tjenester/natur-kultur-og-fritid/idrettshaller-og-svommehall/tingvoll-svommehall/",
    destination:["Tingvoll svømmehall","Tingvoll Røde Kors","1560","Tingvoll svømmehall","Skolevegen 28, Tingvoll","indoor",false],
    url:"https://www.tingvoll.kommune.no/tjenester/helse-og-omsorg/familie-barn-ungdom-og-forebygging/fysio-og-ergoterapi-hjelpemidler/treningsgrupper/",
    checkedAt:"2027-01-01T05:20:25.738Z",digest:"f3688b84221d61602db7568b40c68be2656e986f0a2f04ec8327d1c7ff7a42d1",
    amenities:{classes:"Bassenggrupper: Voksengrupper fredager 14:45, barnegruppe fredager 14:00. Sted: Tingvoll barne- og ungdomsskole. Skolevegen 28"},
    amenityGuidance:{classes:"Tingvoll kommunes fysioterapitjeneste tilbyr egne bassenggrupper for voksne og barn i svømmehallen på Tingvoll barne- og ungdomsskole. Sesongavhengig og særskilt deltakelse; avklar oppstart, egenandel og adgang med fysioterapitjenesten. Dette er ikke ordinær publikumsbading."}},
  // Exact club venue in the published 2026–27 training schedule. The
  // January revalidation cutoff is not a claimed end to the actual season.
  {sectionId:"no-hetlandshallen",website:"https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/hetlandshallen/",
    destination:["Hetlandshallen","Stavanger kommune","1103","Hetlandshallen","Skolevollen 15, 4017, Stavanger, Norge","indoor",false],
    url:"https://www.frisinn.no/treningogkonkurranse",checkedAt:"2027-01-01T05:21:45.614Z",digest:"9cd11dd93ee74eaaa45781a15ef56054af7e23db32a6b3739d9b6b4970259943",
    courseValidTo:"2027-01-31",until:"2027-01-31T23:00:00Z",
    amenities:{classes:"Treningstider for Frisinn sesongen 2026-2027 Mandag Tirsdag Onsdag Torsdag Fredag Lørdag Søndag Tastahallen Hetland Hundvåg Hetland Hundvåg Hetland Hetland A1"},
    amenityGuidance:{classes:"Frisinns treningsplan for sesongen 2026–2027 oppgir organiserte svømmetreninger i Hetlandshallen. Det kreves klubbtilknytning og gruppetildeling. Avklar aktuelle tider, nivå og opptak med klubben; ikke ordinær publikumsbading."}},
  // The actual club identifies the culture-house basin for its recruited
  // training groups. The separate beginners' swimming school is in Myro.
  {sectionId:"no-stord-svommehall",website:"https://stord.kulturhus.no/symjehallen",
    destination:["Stord Svømmehall","Stord Svømmehall","4614","Stord Svømmehall","Hamnegata 1, 5411 Stord","indoor",false],
    url:"https://stordsvomming.no/om-stord-symjing/",checkedAt:"2027-01-01T05:21:45.514Z",digest:"83cd0499515646a5e37a2e0c92f74672378fdc54bb3ada74138aaac95b675a0b",
    amenities:{classes:"Me er ein god gjeng med små og store symjarar, inndelt i rekruttparti, aspirantparti og satsing. Me trenar i bassenget i Kulturhuset."},
    amenityGuidance:{classes:"Stord IL Symjegruppa har organiserte treningsgrupper i Kulturhuset for rekrutter, aspiranter og satsing. Barn bør kunne svømme ca. 25 m før opptak. Klubbens nybegynnersvømmeskole er et annet sted, rehabiliteringsbassenget i Myro; avklar gruppetildeling og tider med klubben."}},
  // The current public volunteer-centre activity names the same hall for
  // adult club sessions, with a coach approximately monthly.
  {sectionId:"no-fyresdal-symjehall",website:"https://www.fyresdal.kommune.no/tenester/kultur-idrett-og-fritid/symjehall",
    destination:["Fyresdal Symjehall","Fyresdal kommune","4032","Fyresdal Symjehall","Klokkarhamaren 6, 3870 Fyresdal","indoor",false],
    url:"https://fyresdal.frivilligsentral.no/aktivitet?symje-trening-for-vaksne&Id=14327",
    checkedAt:"2027-01-01T05:17:17.290Z",digest:"79bcfe18307ec5e8d900b3e4f2bcac7c89fbb50e4af88226e8606bb03667ffbc",
    amenities:{classes:"Det blir lagt opp til enkle treningsopplegg som du utfører på eige initiativ, med instruksjon av trenar ca. ein gong pr. månad."},
    amenityGuidance:{classes:"Fyresdal IL tilbyr organisert symjetrening for vaksne i Fyresdal symjehall, med eigentrening etter opplegg og instruksjon av trenar om lag ein gong per månad. Du må vere medlem og kunne symje. Sjekk aktuell sesong og tider hos arrangøren."}},
  // Hamarøy municipality lists named club training groups, including the
  // children's swim, under the exact Drag basin rather than Innhavet.
  {sectionId:"no-drag-svommebasseng",website:"https://www.hamaroy.kommune.no/tjenester/barn-unge-og-familie/svommebasseng",
    destination:["Drag svømmebasseng","Hábmer kommune","1875","Drag svømmebasseng","Drag","indoor",false],
    url:"https://www.hamaroy.kommune.no/tjenester/barn-unge-og-familie/svommebasseng",
    checkedAt:"2027-01-01T05:16:48.259Z",digest:"92675ef14ce597c95d0d420a45044855de2db7254ad56037b75fbf530376c004",
    amenities:{classes:"kl. 17:00: Barnesvøm, Drag svømmeklubb"},
    amenityGuidance:{classes:"Hábmer kommune oppgir faste organiserte svømmegrupper og barnesvømming med Drag svømmeklubb i Drag svømmebasseng. Basseng er stengt i skoleferiene; avklar medlemskap, alder, aktuell treningstid og gruppetildeling med klubben. Ikke ordinær publikumsbading."}},
  // The operator's January–April 2027 calendar names guided Hatha Yoga
  // specifically in the spa. May has no yoga listing; never extend the
  // published term to the independently accessed Bøseter pool and gym.
  {sectionId:"no-norefjell-velvaere-spa",website:"https://www.norefjellskiogspa.no/apningstider/",
    destination:["Norefjell Velvære Spa","Norefjell Ski & Spa","3318","Norefjell Velvære Spa","Bøseterveien 155, 3536 Noresund","indoor",true],
    url:"https://www.norefjellskiogspa.no/eventkalender/",checkedAt:"2027-01-01T05:09:04.278Z",
    digest:"a95cf163e8eb8cbf632a292830115faec15cbb235b4cdefb39b51c56736102da",
    courseValidTo:"2027-04-30",until:"2027-04-30T22:00:00Z",
    amenities:{classes:"2027 JANUAR Lørdager Hatha Yoga i spa hver lørdag morgen kl 7 – Book her"},
    amenityGuidance:{classes:"Operatørens kalender for januar–april 2027 oppgir guidet Hatha Yoga på lørdager i Velvære Spa. Egen bestilling; avklar ledig plass og adgangsvilkår. Tilbudet gjelder ikke Bøseter Bad & Trening."}},
  // Bagn IL runs a membership gym with regular reservable training
  // times in Sør-Aurdalshallen; not just a private room rental.
  {sectionId:"no-sor-aurdal-folkebad",website:"https://www.sor-aurdal.kommune.no/tjenester/kultur-idrett-og-fritid/sor-aurdal-folkebad-svommehallen/",
    destination:["Sør-Aurdal folkebad","Bagn Røde Kors","3449","Sør-Aurdal folkebad","Tingvollbakkin 15, Bagn","indoor",false],
    url:bagnGymUrl,checkedAt:"2027-01-01T05:07:22.705Z",digest:"2fb09d06bb1ef2a0178c4b3009f658b8b74fc7f9578f9e01a4064d006dae351a",
    amenities:{gym:bagnGymProof},
    amenityGuidance:{gym:"Bagn IL driver eget treningsrom med frivekter, apparater og tredemøller i Sør-Aurdalshallen, inngang D ved Fossvangbakkin 15. Eget årsmedlemskap og forhåndsreservasjon kreves; ingen drop-in eller adgang på vanlig badebillett."}},
  // The municipal health service's named public accordion contains its
  // standing water-exercise group in the exact same swimming hall.
  {sectionId:"no-sor-aurdal-folkebad",website:"https://www.sor-aurdal.kommune.no/tjenester/kultur-idrett-og-fritid/sor-aurdal-folkebad-svommehallen/",
    destination:["Sør-Aurdal folkebad","Bagn Røde Kors","3449","Sør-Aurdal folkebad","Tingvollbakkin 15, Bagn","indoor",false],
    url:bagnClassesUrl,checkedAt:"2027-01-01T05:07:23.074Z",digest:"33a986aaa302bfb78910f432cb412e535a20ba0778364a4c283810f2e21c702e",
    amenities:{classes:bagnClassesProof},
    amenityGuidance:{classes:"Frisklivssentralen i Sør-Aurdal tilbyr organisert bassengtrening for personer som er trygge og selvstendige i vann i svømmehallen i Sør-Aurdalshallen, inngang Dalagata. Avklar aktuell treningstid, deltakelse og påmelding med Frisklivssentralen; dette er ikke del av vanlig badebillett."}},
  // The exact hotel bath/gym unit offers recurring group sessions, with
  // explicit hotel-guest and club-member booking and capacity terms.
  {sectionId:"no-vestkantbadet",website:"https://www.sommerrohouse.com/vestkantbadet/bath-wellness/",
    destination:["Vestkantbadet","Sommerro","0301","Vestkantbadet","Sommerrogata 1, 0255 Oslo","indoor",false],
    url:"https://www.sommerrohouse.com/vestkantbadet/gruppetimer/",checkedAt:"2027-01-01T05:05:35.562Z",
    digest:"213f9e71bdcab11aeb0e34d4c7d39b67faf6db9ece1c6f1044759a2d494db73f",
    amenities:{classes:"Hotellgjester og medlemmer av Vestkantbadet er hjertelig velkomne til å teste våre gruppetimer."},
    amenityGuidance:{classes:"Vestkantbadet Gym tilbyr egne gruppetimer for hotellgjester og medlemmer av Vestkantbadet. Påmelding hos operatøren eller drop-in hvis plass; dette er ikke et garantert tilbud med ordinær badebillett."}},
  // The gym operator names the exact culture house and its equipped
  // strength room; the bath operates in the same Tysværtunet complex.
  {sectionId:"no-tysvaertunet-badeanlegg",website:"https://www.tysvertunet.kulturhus.no/bad",
    destination:["Tysværtunet Badeanlegg","Tysværtunet Badeanlegg","1146","Tysværtunet Badeanlegg","Aksdalsvegen 157, 5570 Aksdal","indoor",true],
    url:"https://tysvervk.no/nyheter/",checkedAt:"2027-01-01T04:41:57.370Z",
    digest:"868bb7b9df7cc7ba2e35260064f22ef7d7f8abf067a4cdd5d50cda38a86c8219",
    amenities:{gym:"Vi disponerer et flott treningslokale i Tysværtunet kulturhus, her finner du tredemøller, ergometersykler, diverse apparater, manualer og vekter."},
    amenityGuidance:{gym:"Tysvær vektløfterklubb har treningsrom med apparater og frivekter i samme kulturhus som badeanlegget. Separat klubbmedlemskap og nøkkelbrikke kreves; vanlig badebillett inkluderer ikke gymadgang."}},
  // The local club's current standing programme lists January and
  // September course rounds; its 2026 annual report confirms that
  // displaced Lom courses did not continue after Skjåk reopened.
  {sectionId:"no-skjak-svommehall",website:"https://www.skjaak.kommune.no/kultur-idrett-og-fritid/idrett/svommehall/",
    destination:["Skjåk svømmehall","Skjåk kommune","3433","Skjåk svømmehall","Ålmenningsvegen 4, 2690 Skjåk","indoor",false],
    url:"https://skjakil.no/symjegruppa/",checkedAt:"2027-01-01T04:39:37.766Z",
    digest:"84602c81af134f19685a3aa87d2b8986f6f5f041753b26469a480d073351555c",
    amenities:{classes:"Våre kurs startar i januar og i september og går over 8 kurskveldar."},
    amenityGuidance:{classes:"Skjåk IL tilbyr organiserte svømmekurs i ordinære januar- og septemberrunder. Påmelding hos arrangøren via Trygg i vann; medlemskap kreves. Sjekk aktuell kursdato, nivå og ledig plass; dette er ikke del av vanlig badebillett."}},
  // The national diving federation's current directory carries Husøy IL's
  // own standing aquatic programme; Senja municipality names the same club
  // as operator of the village's single public school pool.
  {sectionId:"no-husoy-svommebasseng",website:"https://www.senja.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng-og-apningstid/",
    destination:["Husøy svømmebasseng","Husøy IL","5530","Husøy svømmebasseng","Skolebakken 24, 9389 Husøy i Senja","indoor",false],
    url:"https://ndf.no/klubb/klubboversikt/troms-og-finnmark/",checkedAt:"2027-01-01T04:32:15.788Z",
    digest:"6c912a408949f9348890d710eef906a3832ada3f922b5112e9d830da0059dffe",
    amenities:{classes:"Vi har idrettsskole en gang i uka med forskjellige aktiviteter, og ukentlig svømmetrening, vanntrim og familiesvømming."},
    amenityGuidance:{classes:"Husøy IL oppgir ukentlig svømmetrening og organisert vanntrim i sin presentasjon hos Norges Dykkeforbund. Kommunen oppgir klubben som drifter av Husøy svømmebasseng. Avklar aktuell sesong, tider og adgang med klubben; ingen konkret kursdato er bekreftet."}},
  // NTNU's facility profile was supplied by Orkland municipality and the
  // bath operator. It identifies a separate whirlpool, not ordinary
  // wellness-pool bubble benches; the municipal site confirms boblebad.
  {sectionId:"no-orklandbadet",website:"https://www.orklandbadet.no/",
    destination:["Orklandbadet","Orklandbadet","5059","Orklandbadet","Tverradkomsten 61, 7300 Orkanger","indoor",false],
    url:"https://www.godeidrettsanlegg.no/forbildeanlegg/orklandbadet",checkedAt:"2027-01-01T04:25:07.040Z",
    digest:"6f53b1b5476c82d191000e78b31ce30552ea1bbd4870926ca3807ec1710a20ed",
    amenities:{hotTub:"Boblebad med plass til 8-10 personer, med bobler og massasjedyser i sete og rygg."},
    amenityGuidance:{hotTub:"Gode idrettsanlegg oppgir et eget boblebad for 8–10 personer, adskilt fra velværebassenget med boblebenker. Sjekk aktuell tilgang med Orklandbadet."}},
  // Bruce is the public pass provider for the exact same wellness area;
  // the current bath operator independently lists two warm plunge pools.
  {sectionId:"no-roa-bad",website:"https://www.roabadet.no/",
    destination:["Røabadet","Røabadet","0301","Røabadet","Tore Hals Mejdells vei 18, 0751 Oslo, Norge","indoor",false],
    url:"https://www.brucestudios.com/nb/studio/roabadet-velvaere-8990",checkedAt:"2027-01-01T04:25:07.142Z",
    digest:"cd09ddff31ac443edf4f610c4bf64ae0b360ff3fcd6253a437de417d37869027",
    amenities:{hotTub:"slappe av i to jacuzzi og finne roen langs en komfortabel bassengkant."},
    amenityGuidance:{hotTub:"Bruce beskriver to jacuzzi i Røabadets velværeavdeling, adskilt fra terapibassenget. Egen velværeadgang kreves; vanlig badelandbillett inkluderer ikke velvære."}},
  // SATS's operator-transition notice confirms that the public gym and
  // independent bath share the same changing rooms, not a joint membership.
  {sectionId:"no-roa-bad",website:"https://www.roabadet.no/",
    destination:["Røabadet","Røabadet","0301","Røabadet","Tore Hals Mejdells vei 18, 0751 Oslo, Norge","indoor",false],
    url:"https://www.sats.no/artikler/sats-roa-bad-faq",checkedAt:"2027-01-01T04:25:07.363Z",
    digest:"312a099a897b52db5248a430f46c0948ccd88cc3b825ad50ce980a0b8fbcca37",
    amenities:{gym:"treningssenteret og badeanlegget fortsatt deler garderobe."},
    amenityGuidance:{gym:"SATS Røa og Røabadet er separate virksomheter på samme adresse og deler garderobe. Treningssenteret krever separat medlemskap eller adgang; badebillett inkluderer ikke SATS-trening."}},
  // Municipal hall listing plus IL Jotun's 2026 strength-club report
  // (same facility, treadmills and exercise bikes in the strength room).
  {sectionId:"no-ardalshallen",website:"https://www.ardal.kommune.no/tenester/kultur-idrett-og-fritid/idrett/idrett-og-fritid/idrettsanlegg/basseng/ardalshallen/",
    destination:["Årdalshallen svømmebasseng","Årdal kommune","4643","Årdalshallen svømmebasseng","Jotunvegen 13","indoor",false],
    url:"https://www.ardal.kommune.no/tenester/kultur-idrett-og-fritid/idrett/idrett-og-fritid/idrettsanlegg/idrettshallar/ardalshallen/",checkedAt:"2027-01-01T04:09:45.937Z",
    digest:"3565e02ced5053238f8db967b393e3dbc67a86674f567c772dbe24b684f26787",
    amenities:{gym:"Møterom med kjøkken Klatrevegg Buldrevegg Styrkerom"},
    amenityGuidance:{gym:"Årdal kommune oppgir styrkerom i Årdalshallen; IL Jotun bruker det som treningssenter. Adgang må avklares separat med klubben eller kommunen, ikke som del av vanlig badebillett."}},
  // Current fitness operator, with the same registered address and the
  // national Antidoping Norge facility directory naming Haraldshallen.
  {sectionId:"no-haraldshallen-svommehall",website:"https://www.haugesund.kommune.no/kultur-og-fritid/fritid/svommehall/",
    destination:["Haraldshallen svømmehall","Haugesund kommune","1106","Haraldshallen svømmehall","Hanne Hauglands veg 8, 5519 Haugesund","indoor",false],
    url:"https://www.mova.no/treningssenter/haugesund",checkedAt:"2027-01-01T04:08:14.568Z",
    digest:"384691451f26a3c9c8a6c3c007448b7810efea6c4c2f4a8e0d60aed62d190332",
    amenities:{gym:"Komplett treningssenter i Haugesund med eget svømmebasseng, spinningsal og et bredt gruppetilbud."},
    amenityGuidance:{gym:"MOVA Haugesund ligger ved Haraldshallen, Hanne Hauglands veg 8. Treningssenteret har separat medlemskap med eget trenings- og badetilbud; kommunens gratis publikumsbading omfatter ikke gymadgang."}},
  {sectionId:"no-randaberghallen",website:"https://randaberghallen.no/",
    destination:["Randaberghallen","Randaberghallen","1127","Randaberghallen","Torvmyrveien 13, 4096 Randaberg","indoor",false],
    url:"https://randaberghallen.no/trimrom/",checkedAt:"2027-01-01T04:05:51.051Z",
    digest:"324c71ec5ab70f742ce49845cc4cf8cd8a60247591e9875e0006c8d8fed637b1",
    amenities:{gym:"Trimrommet inneholder ulike styrketreningsapparater, tredemøller og ergometersykler."},
    amenityGuidance:{gym:"Trimrommet har aldersgrense 16 år, separat halvårskort eller kombinert svømmehall- og trimromskort. Ingen garderobe/dusj for trimrombrukere. Bekreft åpningstider med hallen."}},
  // Co-located, separately operated gyms with confirmed joint customer
  // offers; ordinary swim admission alone does not include gym access.
  {sectionId:"no-moldebadet",website:"https://www.moldebadet.no/",
    destination:["Moldebadet","Moldebadet","1506","Moldebadet","Gideonvegen 1, 6412 Molde","indoor",false],
    url:"https://bris-trening.no/medlemskap",checkedAt:"2027-01-01T04:03:36.790Z",
    digest:"a95e16be420f8bfc6a2ccc256601aca1befa8f49f254779ac84f462ca6a23539",
    amenities:{gym:"Vi er samlokalisert med Moldebadet, og har skreddersydd et eget medlemskap som inkluderer både egentrening, gruppetrening og bading."},
    amenityGuidance:{gym:"BRIS Trening ligger i samme bygg som Moldebadet og tilbyr eget kombinasjonsmedlemskap med apparatsal, gruppetimer og bading. Gym er separat og er ikke inkludert i vanlig badebillett."}},
  {sectionId:"no-pirbadet",website:"https://www.pirbadet.no/",
    destination:["Pirbadet","Pirbadet","5001","Pirbadet","Havnegata 12, 7010 Trondheim","indoor",false],
    url:"https://www.pirbadet.no/info-om-pirbadet",checkedAt:"2027-01-01T04:04:08.506Z",
    digest:"86473aaf918aa04387f2833c37693140f44aefcb471ce7c97500e0c84ec62672",
    amenities:{gym:"Pirbadet er samlokalisert med Impulse Treningssenter AS og Pirbadet Fysioterapi."},
    amenityGuidance:{gym:"Impulse Treningssenter ligger i samme anlegg som Pirbadet, Havnegata 12. Det er et separat treningssenter med egne priser og medlemsvilkår; ordinær badebillett gir ikke automatisk gymadgang."}},
  // Local experience organizer advertises the same named resort spa, with
  // explicit physical whirlpool proof; independently corroborated by the
  // Norwegian tourism bureau and hotel. No specific basin location promised.
  {sectionId:"no-kragero-resort-spa",website:"https://www.krageroresort.no/en/spa-2/",
    destination:["Kragerø Resort Spa","Kragerø Resort","4014","Kragerø Resort Spa","Stabbestadveien 1, 3788 Stabbestad","indoor",false],
    url:"https://www.krageroevent.no/spa-velv%C3%A6re",checkedAt:"2027-01-01T04:02:29.541Z",
    digest:"647bf3917b1a88fa3bbfb198efdc12e0240e48b5635130e6bc0699e348b50261",
    amenities:{hotTub:"Her kan du nyte alt fra badstue med en rå utsikt, stim bad, ute og inn bassenger og boblebad."},
    amenityGuidance:{hotTub:"Kragerø Event beskriver boblebad i spaavdelingen på Kragerø Resort. Dagspa har separat inngang; sjekk åpning og tilgjengelighet hos resorten."}},
  // The same hotel advertises recurring, independently bookable group
  // Yogalates sessions in its second-floor studio, not aquatic classes.
  {sectionId:"no-hotel-norge-pool-spa",website:"https://www.scandichotels.com/en/hotels/hotel-norge-by-scandic/the-pool-spa",
    destination:["Hotel Norge The Pool & Spa","Hotel Norge by Scandic","4601","Hotel Norge The Pool & Spa","Nedre Ole Bulls plass 4, 5012 Bergen","indoor",false],
    url:"https://www.scandichotels.com/en/hotels/hotel-norge-by-scandic/gym",checkedAt:"2027-01-01T03:32:51.716Z",
    digest:"66e79c4cae601344602b3413a530b350216405d4c801f8545e35e9ec1dcc3f28",
    amenities:{classes:"The Breakfast Yogalates is available almost every Saturday"},
    amenityGuidance:{classes:"Hotellet tilbyr Breakfast Yogalates i studio i 2. etasje nesten hver lørdag, også for eksterne gjester. Det er separat bestilling og betaling; dette er ikke vanntrening eller inkludert i spaadgangen."}},

  // Named sauna ticket under the Førdehuset pool's own online
  // admission chapter, in the current adopted municipal tariff.
  {sectionId:"no-fordehuset-svommehall",website:"https://fordehuset.no/symjehallen",
    destination:["Førdehuset svømmehall","Førdehuset svømmehall","4647","Førdehuset svømmehall","Angedalsvegen 5","indoor",false],
    url:fordeSaunaTariffUrl,checkedAt:"2027-01-01T03:09:23.726Z",until:"2027-12-30T23:00:00Z",
    framsiktTariff:true,digest:"b18bb896fff68ff247cf37737558db52085cf59068775d9145d9d82019ae9b06",
    amenities:{sauna:"Badstue Vaksen Alle"},amenityGuidance:{sauna:"Kommunens vedtatte gebyrliste for 2027 har egen badstubillett under Førdehusets svømmehall. Avklar aktuelle åpningstider og om badstubillett kreves separat ved ditt besøk."}},
  {sectionId:"no-rjukanbadet",website:"https://rjukanbadet.no/",
    destination:["Rjukanbadet","Rjukanbadet","4026","Rjukanbadet","Svaddevegen 6, 3660 Rjukan","mixed",false],
    url:rjukanAccessUrl,checkedAt:"2027-01-01T03:07:49.788Z",
    rjukanAccess:true,digest:"c94b6f59dd0aaf757957a66815f2bf7a296b2fc9e837b8799708a21e19bdce55",
    amenities:{accessible:rjukanAccessProof},amenityGuidance:{accessible:"Operatøren oppgir stolheis til velvære-, ute- og idrettsbassenget og tilrettelagt garderobe med toalettheis, stellebord og utlån av rullestol. Avklar hjelpemidlenes aktuelle tilgjengelighet før besøk."}},
  // Local official destination listing identifies the bath's physical
  // sauna independently of the municipal opening programme.
  {sectionId:"no-froya-svommehall",website:"https://www.froya.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/froyahallene/svommehall/",
    destination:["Frøya svømmehall","Frøya kommune","5014","Frøya svømmehall","Rådhusgata 15, 7260 Sistranda","indoor",false],
    url:"https://visitfroya.no/opplevelser/sv%C3%B8mmehallen",checkedAt:"2027-01-01T03:00:49.238Z",
    digest:"9c94886d08d7a8d77c7ac70774909f4d7b6eb94876b7d193415065a3e569af7c",
    amenities:{sauna:"Her finner du et moderne badeanlegg med 25-meters basseng, barnebasseng og badstue."},
    amenityGuidance:{sauna:"Visitfrøya oppgir badstue i svømmehallen. Avklar om badstuen er i drift og tilgjengelig under ditt besøk; terapibadet har en separat stengningsmelding."}},
  {sectionId:"no-vardo-svommehall",website:"https://www.vardo.kommune.no/tjenester/kultur-idrett-og-fritid/idrettsanlegg/svommehall",
    destination:["Vardø svømmehall","Vardø kommune","5634","Vardø svømmehall","Kirkegata 4, 9950 Vardø","indoor",false],
    url:"https://www.vardo.kommune.no/snarveier/apningstider",
    checkedAt:"2027-01-01T02:39:24.185Z",digest:"26bd725218696c6dbde4225f8cf737a1fea5f7acd3c1c093e1e2223ffe979d87",
    amenities:{babysim:"Helsebad og babytilbud Offentlig bad"},
    amenityGuidance:{babysim:"Kommunen oppgir egne babytilbud i svømmehallen. Avklar gjeldende tider, alder og adgang hos kommunen; instruktørkurs er ikke bekreftet."}},

  // Independent completed-project and operator/club sources. Actual
  // access remains distinct from ordinary bathing tickets.
  {sectionId:"no-ortun",website:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
    destination:["Ortun svømmehall","Bergen kommune","4601","Ortun svømmehall","Torgny Segerstedts vei 14, 5143 Fyllingsdalen","indoor",false],
    url:"https://www.ulveseth.no/prosjekter/ortun-badeanlegg/",
    checkedAt:"2027-01-01T02:10:39.540Z",digest:"5ee0ad9c3d25ce10f7217ad1d067b99acd2a8ccccb28dc500e43191d77cb41ff",
    amenities:{sauna:"Anlegget har videre to sett med garderober, vaktrom, møterom, badstuer"},
    amenityGuidance:{sauna:"Entreprenørens ferdig anleggsbeskrivelse dokumenterer badstuer. Avklar om badstuene er i drift og tilgjengelige i din badeøkt med kommunen."}},
  {sectionId:"no-sarpsborg-svommehall",website:"https://www.sarpsborg.com/kultur-og-fritid/sarpsborg-svommehall/",
    destination:["Sarpsborg svømmehall","Sarpsborg svømmehall","3105","Sarpsborg svømmehall","Dronningens gate 53, 1723 Sarpsborg","indoor",false],
    url:"https://sarpsborg.com/kultur-og-fritid/idrettsanlegg/",checkedAt:"2027-01-01T02:10:41.252Z",
    digest:"b6ba0c25968117bd5ea440ad99b05b80b931cc820ab99f013be682d2989c64c5",
    amenities:{gym:"Den består av en svømmehall, en storhall til idrett, et mindre trimrom og kafeteria.",cafe:"Den består av en svømmehall, en storhall til idrett, et mindre trimrom og kafeteria."},
    amenityGuidance:{gym:"Kommunen oppgir et mindre trimrom i Sarpsborghallen, samme kompleks som svømmehallen. Avklar adgang separat; ordinær badebillett gir ikke bekreftet tilgang.",cafe:"Kommunens anleggsoversikt oppgir kafeteria i Sarpsborghallen. Avklar egne åpningstider; servering inne i selve svømmehallen er ikke bekreftet."}},
  // Senja Idrettsråd identifies the Folkebadet in the school building:
  // https://senja-idrettsrad.idrettenonline.no/next/p/77869/haller-og-storre-idrettsanlegg-
  {sectionId:"no-finnsnes-folkebad",website:"https://www.senja.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng-og-apningstid/",
    destination:["Folkebadet Finnsnes","Senja kommune","5530","Folkebadet Finnsnes","Øvre Hamna 48, 9300 Finnsnes","indoor",false],
    url:"https://www.finnsnes-sk.no/",checkedAt:"2027-01-01T02:11:42.958Z",digest:"88c80178a2fb942849c2e8074ce1fa76276f6b5a4c5b342730d9521e2d1c8a3d",
    amenities:{classes:"Klubbens aktiviteter foregår i svømmebassenget ved Finnsnes ungdomsskole."},
    amenityGuidance:{classes:"Finnsnes Svømmeklubb tilbyr svømmeskole, voksenopplæring og konkurransepartier i Folkebadet ved ungdomsskolen. Kontakt klubben om nivå og påmelding; ikke ordinær publikumsbading."}},
  {sectionId:"no-kjenn-folkebad",website:"https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/kjenn-folkebad/",
    destination:["Kjenn folkebad","Lørenskog kommune","3222","Kjenn folkebad","Hasselveien 4, 1470 Lørenskog","indoor",true],
    url:"https://lrk.no/vannpolo",checkedAt:"2027-01-01T02:13:08.507Z",digest:"a961324298ae904e7fb665c26685990e4ceca798a68c61ae508a65a1ecf1abf8",
    amenities:{classes:"Treningstider Mandag Kjenn folkebad 18:00–20:00"},
    amenityGuidance:{classes:"LRK arrangerer organisert vannpolotrening ved Kjenn folkebad. Kontakt klubben om alder, medlemskap og deltakelse. Dette er ikke folkebadets egne svømmekurs."}},
  // The current municipal December 2026 Nordby page also states it
  // is used for organised training outside ordinary public swimming.
  {sectionId:"no-nordby-svommehall",website:"https://www.as.kommune.no/tjenester/idrett-og-folkehelse/nordby-svommehall",
    destination:["Nordby svømmehall","Ås kommune","3218","Nordby svømmehall","Emily Kirkeruds vei 6, 1407 Vinterbro","indoor",false],
    url:"https://svomming.no/nyheter/dedikerte-as-svommere-soker-trener/",checkedAt:"2027-01-01T02:10:39.918Z",digest:"c1afd8f7060beecc37b2f277e41b13a065c93452654a0b523560fc4e364c743d",
    amenities:{classes:"Gode treningsforhold hvor hovedarbeidssted vil være Nordby Svømmehall"},
    amenityGuidance:{classes:"Norges Svømmeforbund oppgir Nordby som hovedtreningssted for Ås ILs svømmegruppe. Kommunen oppgir organisert trening utenom folkebadet. Avklar nåværende kurs, nivå og påmelding med klubben; varmtvannstreningen foregår i Ås, ikke Nordby."}},
  // The campus gym is in the complex with a shared entrance to
  // Voldabadet, not an ordinary bath ticket benefit.
  {sectionId:"no-voldabadet",website:"https://www.volda.kommune.no/voldabadet/aktuelt/opningstider-2026.202677.aspx",
    destination:["Voldabadet","Volda kommune","1577","Voldabadet","Joplassvegen 1, 6103 Volda","indoor",false],
    url:"https://www.godeidrettsanlegg.no/forbildeanlegg/volda-campus-sparebank-1-arena",checkedAt:"2027-01-01T02:14:36.066Z",digest:"75983fcaee691d95076f36f53854e71ba8f54d4f4e5a58677ac80da6bce636c8",
    amenities:{gym:"garderobar, styrkerom, spinningrom, klatrehall"},
    amenityGuidance:{gym:"Eige styrkerom og spinningrom i Volda Campus Arena, med felles inngang til Voldabadet. Avklar tilgang med arenaen; det er ikkje bekrefta at vanleg badebillett inkluderer treningsromma."}},
  // The actual equipment installer records the completed delivery at this
  // named modern facility, not merely a tender or an advertised product.
  { sectionId:"no-austevollbadet",website:"https://www.austevollbadet.no/",
    destination:["Austevollbadet","Austevollbadet","4625","Austevollbadet","Prestanesvegen 51, 5392 Storebø","indoor",false],
    url:"https://www.klubben.no/tips/referanser/sv%C3%B8mmeanlegg/austevollbadet",
    checkedAt:"2027-01-01T00:52:38.952Z",digest:"869ad4c1b0a1ec58a9fb2a075e7ce2cc46cd50627695531a3732fb9894103d03",
    amenities:{accessible:"Billettsystemet, adgangssystemet, garderobene, bassengheisen og leiderne – alt gikk som smurt."},
    amenityGuidance:{accessible:"Utstyrsleverandøren Klubben AS dokumenterer ferdig installert bassengheis ved Austevollbadet. Avklar om heisen er tilgjengeleg og eventuelt assistansebehov med badet før besøket."} },

  // Independent gym operators and hotel guest services, pinned to the
  // named bathing property. Gym membership/overnight access is separate
  // from ordinary bath or day-spa admission.
  { sectionId:"no-aquarama",website:"https://aquarama.no/badeland",
    destination:["Aquarama","Aquarama","4204","Aquarama","Tangen 8, 4608 Kristiansand","indoor",false],
    url:"https://www.sats.no/treningssenter/kristiansand/aquarama",
    checkedAt:"2027-01-01T00:38:53.780Z",digest:"8de1e57db8114eaa63f0532322dda44cc97178b0f4556caa5953b782cac65295",
    amenities:{gym:"SATS Aquarama – et stort og innholdsrikt senter med formidabel utsikt, Performance-område og et unikt uteområde."},
    amenityGuidance:{gym:"SATS Aquarama ligger i samme bygg på Tangen 8. Treningssenteret har eget medlemskap; ordinær badebillett bekrefter ikke adgang til SATS."}},
  { sectionId:"no-fyri-pool-club",website:"https://fyrinorway.com/pool-club/",
    destination:["Fýri Pool Club","Fýri Resort","3326","Fýri Pool Club","Totteskogen 55, 3560 Hemsedal","mixed",true],
    url:"https://fyriresort.com/whats-on/",
    checkedAt:"2027-01-01T00:38:42.609Z",digest:"bb723ed327a40f6e41a2a6d2d022ce031e53d07b243de37868e794d62c385ac7",
    amenities:{gym:"As an overnight guest, you have free access to the hotel gym."},
    amenityGuidance:{gym:"Hotellets treningsrom er tilgjengelig for overnattingsgjester. Egen adgang med Pool Club-dagspass er ikke bekreftet; avklar vilkårene med hotellet."}},
  { sectionId:"no-sola-strand-spa",website:"https://www.solastrandhotel.no/sola-strand-spa",
    destination:["Sola Strand Spa","Sola Strand Hotel","1124","Sola Strand Spa","Axel Lunds veg 27, 4055 Sola","indoor",false],
    url:"https://www.solastrandhotel.no/guide",
    checkedAt:"2027-01-01T00:38:51.813Z",digest:"19a06b0c7232a2b53f281b3c8f2c3eda7791defc7e3e2db31a6f220a5367e185",
    amenities:{gym:"TRENINGSROM Alle våre gjester har tilgang til treningsrommet. Dette finner du i første etasje i spa-bygget."},
    amenityGuidance:{gym:"Hotellets gjesteguide oppgir treningsrom i første etasje i spa-bygget. Avklar om adgang følger med din bestilling; dagspaadgang alene er ikke bekreftet."}},
  // These OPPKOK saunas are at specifically named hotel/camping
  // properties. Their own hosts document separately operated refreshments.
  // Never claim food inside the sauna or availability with the booking.
  { sectionId:"no-oppkok-molde-fjordhotell",website:"https://www.oppkokbadstue.no/badstuer/molde-fjordhotell",
    destination:["OPPKOK Molde fjordhotell","OPPKOK","1506","OPPKOK Molde fjordhotell",null,"indoor",true],
    url:"https://moldefjordhotell.no/tilbud_og_pakker/badstue-molde/",
    checkedAt:"2027-01-01T00:42:13.650Z",digest:"18416271fa3a3d7919e42cbdf3446133129377ab66272383dd3c6b529cab2a1c",
    amenities:{cafe:"Gjør besøket komplett med overnatting på Molde Fjordhotell eller et godt måltid i Restaurant Hav."},
    amenityGuidance:{cafe:"Restaurant Hav på Molde Fjordhotell ved badstua. Separat servering og åpningstider; matservering i badstua er ikke bekreftet."}},
  { sectionId:"no-oppkok-valldal",website:"https://valldalfjordhotell.no/tilbud_og_pakker/oppkok-badstue/",
    destination:["OPPKOK Valldal","OPPKOK","1578","OPPKOK Valldal","Valldal Fjordhotell, 6210 Valldal","indoor",true],
    url:"https://valldalfjordhotell.no/",
    checkedAt:"2027-01-01T00:42:13.719Z",digest:"74c2a555c288919aaf2f18e918f4f513423c99abf707a13637fe870aa1937a7e",
    amenities:{cafe:"Hotellet byr på komfortable rom med egne terrasser, en restaurant med lokale råvarer og hyggelige uteområder med bålpanne. Nede ved elva kan du slappe av i OPPKOK badstue"},
    amenityGuidance:{cafe:"Restaurant Heilag Olav ligger på hotellet ved badstua. Sommermeny; ellers middag for hotellgjester og på forespørsel. Servering er separat fra badstuebestillingen."}},
  { sectionId:"no-oppkok-sagafjord",website:"https://www.oppkokbadstue.no/badstuer/sagafjord",
    destination:["OPPKOK Sagafjord","OPPKOK","1520","OPPKOK Sagafjord",null,"indoor",true],
    url:"https://sagafjordhotel.no/",
    checkedAt:"2027-01-01T00:42:13.787Z",digest:"b78da4906070764dc9aa64c43e67dc08932dea0fbfc2bd1a0a00d8922ddb9029",
    amenities:{cafe:"Restaurant Sagafjord Gjestehavn Bar Oppkok Badstue"},
    amenityGuidance:{cafe:"Sagafjord Hotel har restaurant og bar ved gjestehavnen hvor badstua ligger. Avklar serveringstider og eventuell reservasjon med hotellet."}},
  { sectionId:"no-oppkok-kviltorp-camping",website:"https://www.oppkokbadstue.no/badstuer/kviltorp-camping",
    destination:["OPPKOK Kviltorp camping","OPPKOK","1506","OPPKOK Kviltorp camping",null,"indoor",true],
    url:"https://www.kviltorpcamping.no/camping",
    checkedAt:"2027-01-01T00:42:13.801Z",digest:"09d0ec3c5007b2bec2c3c6ac51bf5c3fcfb668bc8e34cf4464b1762182232bef",
    amenities:{cafe:"MIX Kviltorp – Nakken Kiosk Spiseri, gatekjøkken, milkbar og bakevarer."},
    amenityGuidance:{cafe:"MIX Kviltorp/Nakken Kiosk på campingplassen tilbyr mat og drikke. Avklar egne åpningstider; mat er ikke inkludert i badstuebestillingen."}},
  // Hotel and its exact dining venues, with separate access conditions.
  // Mattilsynet's 2026 open inspection register corroborated Britannia and
  // Café Norge at the stated property. No inspection outcome is reproduced.
  { sectionId:"no-britannia-spa",website:"https://britannia.no/en/spa/spa",
    destination:["Britannia Spa","Britannia Hotel","5001","Britannia Spa","Dronningens gate 5, 7011 Trondheim","indoor",false],
    url:"https://britannia.no/en/exclusive-packages/stay-with-dinner",
    checkedAt:"2027-01-01T00:44:04.948Z",digest:"8fa3c292cc263139cb3580bd36ab3ab683ef4ca277c18cdc31cc740e46d326de",
    amenities:{cafe:"Includes dinner in one of our restaurants, accommodation with Norway’s best hotel breakfast, and entry to Britannia Spa & Fitness."},
    amenityGuidance:{cafe:"Britannia tilbyr måltider i hotellets restauranter, også i oppholdspakker med spa. Avklar bordreservasjon; måltid er ikke inkludert i vanlig spa-inngang."}},
  { sectionId:"no-hotel-norge-pool-spa",website:"https://www.scandichotels.com/en/hotels/hotel-norge-by-scandic/the-pool-spa",
    destination:["Hotel Norge The Pool & Spa","Hotel Norge by Scandic","4601","Hotel Norge The Pool & Spa","Nedre Ole Bulls plass 4, 5012 Bergen","indoor",false],
    url:"https://www.bergensentrum.no/bedrift/cafe-norge/",
    checkedAt:"2027-01-01T00:44:20.959Z",digest:"a7867d36cdddd6cd05ae6bf65ce29fb93344064015289d03da8f21749e59f7f1",
    amenities:{cafe:"I første etasje ved Hotel Norge ligger Café Norge!"},
    amenityGuidance:{cafe:"Café Norge ligger i første etasje på Hotel Norge. Servering og eventuell bordreservasjon er separat fra Viva Spas adgang."}},
  { sectionId:"no-norefjell-boseter-bad-trening",facilityId:"no-norefjell-velvaere-spa",website:"https://www.norefjellskiogspa.no/aktiviteter/badogtrening/",
    destination:["Norefjell Velvære Spa","Norefjell Ski & Spa","3318","Bøseter Bad & Trening","Bøseterveien 155, 3536 Noresund","indoor",false],
    url:"https://www.norefjellskiogspa.no/pakke/vinterspa/",
    checkedAt:"2027-01-01T00:46:40.254Z",digest:"a2aa1859334e5bc23f7ab92f1630773a8850f06e97399e7672387355aaf2aca2",
    amenities:{cafe:"Middagen serveres i Non, hvor du kan velge mellom en 2-retters og en 3-retters fra Øyeblikkets Meny."},
    amenityGuidance:{cafe:"Restaurant Non på hotellet tilbyr måltider, også i oppholdspakker med Bøseter Bad & Trening. Ingen servering inne i Bøseter-bassenget er bekreftet; avklar separat."}},
  { sectionId:"no-roros-hotell-badeanlegg",website:"https://www.roroshotellene.no/roroshotell/basseng",
    destination:["Røros Hotell badeanlegg","Røros Hotell AS","5025","Røros Hotell badeanlegg","An-Magritt-veien 120, 7374 Røros","indoor",false],
    url:"https://www.roroshotellene.no/roroshotell/om-hotellet",
    checkedAt:"2027-01-01T00:46:40.490Z",digest:"2e401541415d9f598282b851735d30629a086d0c3b3a782a59a3d24271197a24",
    amenities:{cafe:"Røros Hotell, det største hotellet i Røros-regionen, tilbyr 160 komfortable rom, bar, restaurant, samt badeanlegg med innendørs og utendørs basseng og lekeland for barna.",gym:"Vi har et velutstyrt treningsrom, utendørs lekeplass, stor parkeringsplass med ladestasjoner for elbil og moderne konferansefasiliteter."},
    amenityGuidance:{cafe:"Lobbybaren og Bergrosa på hotellet serverer mat. Servering er separat fra badeanlegget.",gym:"Hotellets treningsrom ligger ved badeanlegget og er tilgjengelig for hotellgjester. Adgang med vanlig badebillett er ikke bekreftet."}},
  // Federation technical organizers describe the installed access routes
  // at named current public pools. The evidence is poolside/garderobe only,
  // not proof of a water-entry lift, universal access or the meet schedule.
  { sectionId:"no-karmoyhallen",website:"https://www.karmoy.kommune.no/innbygger/kultur-og-fritid/karmoyhallen/",
    destination:["Karmøyhallen","Karmøy kommune","1149","Karmøyhallen","Eidsbakkane 13, 4250 Kopervik","indoor",false],
    url:"https://www.medley.no/dokumenter/innbydelser/2026/April/20260410KarmOySK_HaugesundSKZeekitLAMOVest2-Rogaland2026I.pdf",
    checkedAt:"2027-01-01T00:10:29.362Z",digest:"4b122c3969408f35fd457c7fed48b8411e01c0c2124620d2833c1132734334d6",pdfPage:5,
    amenities:{accessible:"Det er trapper ved hvert hjørne av bassenget, men også tilkomst for rullestolbrukere rundt hele bassengområdet."},
    amenityGuidance:{accessible:"Stevnearrangøren oppgir rullestoltilkomst rundt bassengområdet og tilrettelagte garderober. Hjelpemiddel for å komme ned i vannet er ikke bekreftet; avklar med kommunen før besøk."} },
  { sectionId:"no-fjellhamar",website:"https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/fjellhamar-arena-svommehall/",
    destination:["Fjellhamar","Lørenskog kommune","3222","Fjellhamar","Marcus Thranes vei 96, 1472 Fjellhamar","indoor",false],
    url:"https://www.medley.no/dokumenter/innbydelser/2025/Mars/20250314LOrenskog_RAlingenZeekitLAMOOstI.pdf",
    checkedAt:"2027-01-01T00:10:29.404Z",digest:"948b7f537410e52c09ffaf2af8e69a4a873f608d6a52db91753d0c20854b3140",pdfPage:2,
    amenities:{accessible:"Det er trapp ved hvert hjørne av bassenget. Det er tilkomst for rullestolbrukere rundt bassenget."},
    amenityGuidance:{accessible:"Stevnearrangøren oppgir heis opp til svømmehallen og rullestoltilkomst rundt bassenget. Hjelpemiddel for å komme ned i vannet er ikke bekreftet; avklar med kommunen før besøk."} },
  { sectionId:"no-horten-svommehall",website:"https://www.horten.kommune.no/kultur-idrett-og-fritid/idrett-og-friluftsliv/horten-svommehall/",
    destination:["Horten svømmehall","Horten kommune","3901","Horten svømmehall","Skolegata 9, 3182 Horten","indoor",false],
    url:"https://www.medley.no/dokumenter/innbydelser/2026/April/20260410HortenSKZeekitLAMOSOr2026I.pdf",
    checkedAt:"2027-01-01T00:11:01.940Z",digest:"c573c2b834e033c788b01d82a1e87d54f7f75bceea7f72f3abba7283bbaa8e87",pdfPage:4,
    amenities:{accessible:"Det er tilkomst for rullestolbrukere rundt bassenget til garderober ved heis."},
    amenityGuidance:{accessible:"Stevnearrangøren oppgir rullestoltilkomst rundt bassenget til garderobene ved heis. Hjelpemiddel for å komme ned i vannet er ikke bekreftet; avklar med kommunen før besøk."} },
  // Exact equipment announced after Valle's renovation, separate from the
  // already recorded timetable and adult/child public visitor restrictions.
  { sectionId:"no-valle-kultursenter-symjehall",website:"https://www.valle.kommune.no/tenester/kultur-og-fritid/fritidsbading-og-badstova/",
    destination:["Valle kultursenter symjehall","Valle kommune","4221","Valle kultursenter symjehall","Harstadvegen 67, 4747 Valle","indoor",false],
    url:"https://www.valle.kommune.no/aktuelt/hypermoderne-teknologi-i-valle-kultursenter.7987.aspx",
    checkedAt:"2026-12-31T23:49:40.763Z",digest:"3bbd76a3795385fd77a9ac5f04e4b0c2215d12145ffbce94d29db2dcf3422269",
    amenities:{accessible:"Til bassenget er det også kjøpt inn bassengheis for rørslehemma, den kan lyfte 150 kg og er oppladbar."},
    amenityGuidance:{accessible:"Kommunen oppgir bassengheis for rørslehemma (maks 150 kg). Avklar aktuelle assistansebehov med kommunen før besøket."} },
  { sectionId:"no-bykle-samfunnshus-symjehall",website:"https://bykle.friskus.com/events/54d6bded-d2ac-4f73-b6c5-de7e23529513",
    destination:["Bykle samfunnshus symjehall","Bykle kommune","4222","Bykle samfunnshus symjehall","Sarvsvegen 18, 4754 Bykle","indoor",false],
    url:"https://img5.custompublish.com/getfile.php/4752999.2245.kzjnjp7s7z7l7a/Lokaler%2Bi%2BBykle%2Bsamfunnshus%2B-%2Binfo%2Bog%2Bbilder.pdf",
    checkedAt:"2026-12-31T23:50:18.318Z",digest:"a02eb166b027a12ab94d0b03e9a8cd52c4460d8f76c5c18fd887ab00031f40e4",pdfPage:6,
    amenities:{sauna:"BASSENG OG BADSTOGE"},
    amenityGuidance:{sauna:"Kommunens romoversikt oppgir badstove i bassengdelen. Stadfest om badstova er open under den aktuelle folkebadinga."} },
  { sectionId:"no-bykle-samfunnshus-symjehall",website:"https://bykle.friskus.com/events/54d6bded-d2ac-4f73-b6c5-de7e23529513",
    destination:["Bykle samfunnshus symjehall","Bykle kommune","4222","Bykle samfunnshus symjehall","Sarvsvegen 18, 4754 Bykle","indoor",false],
    url:"https://img5.custompublish.com/getfile.php/4752999.2245.kzjnjp7s7z7l7a/Lokaler%2Bi%2BBykle%2Bsamfunnshus%2B-%2Binfo%2Bog%2Bbilder.pdf",
    checkedAt:"2026-12-31T23:50:18.318Z",digest:"a02eb166b027a12ab94d0b03e9a8cd52c4460d8f76c5c18fd887ab00031f40e4",pdfPage:5,
    amenities:{gym:"Treningsrom for drop in trening utanom faste aktivitetar."},
    amenityGuidance:{gym:"Separat trimrom i samfunnshuset, utanom faste aktivitetar. Avklar adgangsavtale og gjeldande aldersgrenser med kultur og fritid; ikkje del av bassengbilletten."} },
  // Existing Stavanger tariff articles independently document visitor
  // equipment and payment. Append narrow guidance without changing the
  // positive filter, existing price, or the other note's source receipt.
  { sectionId:"no-rennesoyhallen",
    destination:["Rennesøyhallen","Stavanger kommune","1103","Rennesøyhallen","Håvasteinveien 105","indoor",false],
    url:"https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/rennesoysvommehall/",
    checkedAt:"2026-12-31T20:51:08.651Z",digest:"5be73d70f46cd75757b3a502de9d6998010ccf4f8061dd62e6ef1f160b5986f7",
    supplementalVisit:{proof:"12,5 X 10 meters basseng med dybde på 0,9-1,7 meter Temperatur 28-32 grader 2 garderober og 1 HC garderobe Bassengheis Skapene låses med nøkkel som du får låne for et depositum på 10 kr",
      note:"Basseng på 12,5 × 10 m, dybde 0,9–1,7 m. Tilrettelagt garderobe og bassengheis. Betal med kontanter eller Vipps. Garderobenøkkel lånes mot 10 kr i depositum."} },
  // The shared operator programme covers exactly the six named halls;
  // Rennesøy had an independent family-swim note that must stay intact.
  { sectionId:"no-rennesoyhallen",
    website:"https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/rennesoysvommehall/",
    destination:["Rennesøyhallen","Stavanger kommune","1103","Rennesøyhallen","Håvasteinveien 105","indoor",false],
    url:"https://www.stavanger.kommune.no/gratissvomming",
    checkedAt:"2026-12-31T20:51:08.154Z",digest:"7ddd310181cc44100578a378b2deb3ad66fb19b6927148c247ec718de1817434",
    visitLinkTitle:"Gratis svømming for barn som bor i Stavanger",
    visitProof:"Når hallene er åpne kan alle barn opp til og med 16 år, som er bosatt i Stavanger bruke Tastahallen, Hetlandshallen, Kvernevik og Hundvåg svømmehall, Rennesøyhallen og Finnøy svømmebasseng gratis.",
    supplementalVisit:{proof:"Ordningen gir gratis adgang til barnet og én voksen, som følger barnet i svømmehallene. Tilbudet følger skoleruten, men er i tillegg åpent i skolenes høst- og vinterferie.",
      note:"Når hallen er åpen, kommer barn til og med 16 år som bor i Stavanger og én voksen som følger barnet, gratis inn i skoleåret og i høst- og vinterferien."} },

  // Visit Kragerø's accessibility guide and the operator's destination
  // listing name a pool ramp. The current resort site asks visitors with
  // individual needs to contact staff: retain that limit, no assurance of
  // access to every basin, and no implication of a hoist.
  { sectionId:"no-kragero-resort-spa",website:"https://www.krageroresort.no/en/spa-2/",
    destination:["Kragerø Resort Spa","Kragerø Resort","4014","Kragerø Resort Spa","Stabbestadveien 1, 3788 Stabbestad","indoor",false],
    url:"https://www.visittelemark.info/kragero/transport-og-informasjon/kragero-og-baerekraft/behov-for-ekstra-tilrettelegging",
    checkedAt:"2026-12-31T19:05:16.342Z",digest:"e29fd9d202cae671e36da35e59fcbeb2452433e21d511a759531a6fa9fdf2adf",
    amenities:{accessible:"SPA-avdelingen er godt tilrettelagt med HC-toalett og bassengrampe."},
    amenityGuidance:{accessible:"Visit Kragerø opplyser om bassengrampe og tilrettelagt toalett i spaavdelinga. Tilgang til kvart enkelt basseng og eventuell bassengheis er ikkje stadfesta. Ta kontakt med hotellet før besøket ved behov for tilrettelegging."},
    visitLinkTitle:"Visit Kragerø – tilrettelegging",visitProof:"SPA-avdelingen er godt tilrettelagt med HC-toalett og bassengrampe."},
  // Bergen municipality explicitly distinguishes basin access and changing facilities.
  {"sectionId":"no-ortun","destination":["Ortun svømmehall","Bergen kommune","4601","Ortun svømmehall","Torgny Segerstedts vei 14, 5143 Fyllingsdalen","indoor",false],"url":"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller","checkedAt":"2026-12-31T18:44:27.471Z","digest":"f08b37276acd334078a63959a3327ee87721a01cb7ac5e213eaeddba04c63cc0","amenities":{"accessible":"Rampe ned i opplæringsbassenget. Hev og senk bunn i begge bassengene. Hallen har egen garderobe for forflytningshemmede."},"previousAvailable":{"accessible":{"available":true,"source":{"url":"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller","checkedAt":"2026-12-07T18:50:06.463Z"}}},"amenityGuidance":{"accessible":"Rampe i opplæringsbassenget, ikke bekreftet i treningsbassenget. Heis fra parkeringsplass, hev- og senkbar bunn i begge basseng og egen tilrettelagt garderobe. Avklar behov for hjelp med hallen."}},
  {"sectionId":"no-stemmemyren-svommehall","destination":["Stemmemyren svømmehall","Bergen kommune","4601","Stemmemyren svømmehall","Øyjordsveien 2, 5038 Bergen","indoor",false],"url":"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller","checkedAt":"2026-12-31T18:44:27.471Z","digest":"f08b37276acd334078a63959a3327ee87721a01cb7ac5e213eaeddba04c63cc0","amenities":{"accessible":"Ring 53035690 lørdag og søndag for å få åpnet bom inn til anlegget. Stolheis ned i bassenget. Tilgang til tribunen for forflytningshemmede. Hallen har ikke egen garderobe for forflytningshemmede."},"previousAvailable":{"accessible":{"available":true,"source":{"url":"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller","checkedAt":"2026-12-07T18:50:06.463Z"}}},"amenityGuidance":{"accessible":"Stolheis ned i bassenget og tilgang til tribunen. Ingen egen tilrettelagt garderobe. Ring 53035690 lørdag og søndag for å åpne parkeringsbommen; avklar behov for hjelp."}},
  {"sectionId":"no-slatthaughallen","destination":["Slåtthaughallen","Bergen kommune","4601","Slåtthaughallen","Slåtthaugvegen 142, 5222 Nesttun","indoor",false],"url":"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller","checkedAt":"2026-12-31T18:44:27.471Z","digest":"f08b37276acd334078a63959a3327ee87721a01cb7ac5e213eaeddba04c63cc0","amenities":{"accessible":"Automatisk døråpner hoveddør. Stolheis ned i bassenget. Tilgang til tribunen for forflytningshemmede. Hallen har ikke egen garderobe for forflytningshemmede."},"previousAvailable":{"accessible":{"available":true,"source":{"url":"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller","checkedAt":"2026-12-07T18:50:06.463Z"}}},"amenityGuidance":{"accessible":"Stolheis ned i bassenget, automatisk hoveddør og tilgang til tribunen. Ingen egen tilrettelagt garderobe. Avklar behov for hjelp med hallen."}},
  { sectionId:"no-kippermoen-idrettssenter",website:"https://www.fritidivefsn.no/aktivitet/svommehall/",
    destination:["Kippermoen folkebad","Vefsn kommune","1824","Kippermoen folkebad","Kippermovegen 30, 8661 Mosjøen","indoor",false],
    url:"https://kippermoen.no/artikler/alle-kan-leie-treningsrom-p%C3%A5-kippermoen",checkedAt:"2026-12-31T18:07:05.951Z",
    digest:"375a08ef44373fb6f2230bab6ed119d59ce954e632f42305ae7dc8b7d9f8a0f0",
    visitLinkTitle:"Leie av treningsrom – Kippermoen",
    visitProof:"Vi driver ikke ordinært treningssenter på Kippermoen, men både private og bedrifter kan leie alle våre treningsrom til ønskede aktiviteter.",
    note:"Kippermoen har styrkerom som privatpersoner og bedrifter kan leie etter avtale. Det er ikke et ordinært treningssenter; avklar leie og vilkår hos idrettssenteret."},
  { sectionId:"no-kulturbadet-sandnessjoen",website:"https://www.kulturbadet.no/basseng",
    destination:["Kulturbadet Sandnessjøen","Kulturbadet","1820","Kulturbadet Sandnessjøen","Torolv Kveldulvsons gate 10, 8800 Sandnessjøen","indoor",false],
    url:"https://www.kulturbadet.no/kiosk",checkedAt:"2026-12-31T18:06:30Z",digest:"d9146d7ef43c10e9d7d979f22fed6c018a33d8b55972c82ae0924818d0b21cf7",
    amenities:{cafe:"Vi har et godt utvalg av enkle matretter, og til kaffen er det alltid noe søtt og godt å bite i."},
    amenityGuidance:{cafe:"Kiosk i andre etasje, med enkle matretter og kaffe. Følger åpningstidene til basseng og kino."}},
  // Regional destination listings led to these exact operator pages,
  // with independent current proof rather than tourism timetable guesses.
  { sectionId:"no-sunndal-svommehall",website:"https://www.sunndal.kommune.no/toppmeny/apningstider/sunndal-svommehall/",
    destination:["Sunndal svømmehall","Sunndal kommune","1563","Sunndal svømmehall",null,"indoor",false],
    url:"https://www.sunndal.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall-idrett-og-fritid/sunndal-svommehall/",
    checkedAt:"2026-12-31T16:49:51.612Z",digest:"06d09d1b85de38729ad9b9fea4d10bb665f7046909f09790802d3e00d13881b7",
    amenities:{cafe:"Kiosksalg",accessible:"Tilpasset bevegelseshemmede Kiosksalg"},
    visitLinkTitle:"Kommunens fasiliteter, adgangsregler og parkering",
    visitProof:"Barn må være 10 år og svømmedyktige for å kunne bade alene. Hvis barna er under 10 år og/eller ikke er svømmedyktige må foreldre være med i bassenget.",
    note:"Barn må være minst 10 år og svømmedyktige for å bade alene. Hvis barnet er yngre eller ikke svømmedyktig må foreldre være med i bassenget. Kommunen oppgir tilrettelegging for bevegelseshemmede og egen parkering ved HC-inngangen; bassengheis er ikke spesifisert. Kiosksalg, stellebord og babystoler i garderoben." },
  { sectionId:"no-saudahallen",website:"https://saudahallen.no/",
    destination:["Saudahallen","Saudahallen","1135","Saudahallen","Skulegata 23, 4200 Sauda","indoor",false],
    url:"https://saudahallen.no/utebad-innebad/",
    checkedAt:"2026-12-31T16:49:51.444Z",digest:"3d1771571606c5af093aaf1d15344fc3adef58af77031971f91cf079f78a393d",
    amenities:{divingTower:"Svømmehallen vår har blant annet 25 meters basseng, hoppetårn og sklie."} },
  // NSF's dated public course rows identify the exact two pools. Tasta
  // varmtvann is the separately used warm basin at Tastahallen, confirmed
  // by Stavanger SK's venue guide and the municipal facility page.
  { sectionId:"no-sofiemyrhallen",
    website:"https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/Sofiemyr-svommehall/",
    destination:["Sofiemyrhallen","Nordre Follo kommune","3207","Sofiemyrhallen","Holbergs vei 39, 1412 Sofiemyr","indoor",false],
    url:"https://tryggivann.no/finnkursklubb.aspx?arr=22&kurstype=10",
    checkedAt:"2026-12-31T16:45:57.057Z",digest:"a187ed39fb91529a80b52da0d166d2ebeaafe5e3331399b22ebe488ed66c1b7f",until:"2027-06-20T22:00:00Z",courseValidTo:"2027-06-20",
    amenities:{babysim:"217022 | Babysvømming, søndag kl. 08.30 | Sofiemyrhallen | 10.01.2027 - 20.06.2027 | Kolbotn IL"},
    visitLinkTitle:"Babysvømming våren 2027 – Kolbotn IL, sjekk påmelding",visitProof:"217038 | Babysvømming, mandag kl. 14.00 | Sofiemyrhallen | 04.01.2027 - 14.06.2027 | Kolbotn IL" },
  { sectionId:"no-tastahallen",
    website:"https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/tastahallen/",
    destination:["Tastahallen","Stavanger kommune","1103","Tastahallen","Fredtunveien 10","indoor",false],
    url:"https://tryggivann.no/finnkursklubb.aspx?arr=178&kurstype=10",
    checkedAt:"2026-12-31T16:45:57.516Z",digest:"2b65d07e7934548b3330b5f463a9937f39c6c3a543183df9c8738f144e835d2a",until:"2027-03-20T23:00:00Z",courseValidTo:"2027-03-20",
    amenities:{babysim:"212812 | Babysvømming til 12 mnd | Tasta varmtvann | 09.01.2027 - 20.03.2027 | Stavanger Vannpoloklubb"},
    visitLinkTitle:"Babysvømming våren 2027 i varmtvannsbassenget – Stavanger Vannpoloklubb, sjekk påmelding",
    visitProof:"212812 | Babysvømming til 12 mnd | Tasta varmtvann | 09.01.2027 - 20.03.2027 | Stavanger Vannpoloklubb" },
  { sectionId:"no-sivdammen-helsebasseng",
    destination:["Sivdammen helsebasseng","Time kommune","1121","Sivdammen helsebasseng","Røyrvika 10, 4340 Bryne, Norge","indoor",false],
    url:"https://www.time.kommune.no/tenester/kultur/symjehallar/sivdammen-helsebasseng/",checkedAt:"2026-12-31T16:33:48.644Z",digest:"d2fdaa73777fc166f3d8116edde2147bcb1fc382495b8e23ac0cd73243d60c7f",
    visitProof:"Grunna låg kapasitet i bassenget er det ikkje mogleg å bada meir enn ein time. Ny badeøkt startar kvar heile time.",
    note:"Maks éin time i bassenget. Ny badeøkt startar kvar heile time. Betal med kort i døra eller kjøp billett på førehand. Billettar til familiebading onsdag, laurdag og sundag vert lagde ut måndag kl. 12 for éi veke om gongen. Andre badetimar vert lagde ut for kvart halvår; sjekk aktuelle tider og ledig kapasitet før besøk." },
  { sectionId:"no-austevollbadet",website:"https://www.austevollbadet.no/",
    destination:["Austevollbadet","Austevollbadet","4625","Austevollbadet","Prestanesvegen 51, 5392 Storebø","indoor",false],
    url:"https://www.austevollbadet.no/badereglar",checkedAt:"2026-12-31T16:33:02.797Z",digest:"054948d2bc2991305b3d6bf346d16c3d9bd3d2a3d8f533f688165b6c0f4fb44b",
    visitLinkTitle:"Badereglar og tryggleik",visitProof:"Du må vera 12 år og symjedyktig for å bade aleine i Austevollbadet.",
    note:"Du må vere minst 12 år og symjedyktig for å bade åleine. Born under 12 år må ha med ein symjedyktig person over 18 år; ein slik vaksen kan ha med maks tre born under 12 år eller tre personar som ikkje kan symje. I hovudbassenget kan ingen ikkje-symjedyktige vere åleine. Bleieborn må bruke badebleie med tett lag utanpå. Fotografering er forbode i dusj-, garderobe- og bassengområda. Sjå badereglane for WiBit og andre aktivitetar." },
  // The operator redesigned its public page. Its earlier price/time details
  // are no longer displayed; keep the prior source, but flag the uncertainty.
  ...[undefined,{url:"https://www.tritonlillestrom.no/folkebad",checkedAt:"2026-12-11T15:46:36.177Z"}].map(prior=>({
    sectionId:"no-skjetten-svommehall",website:"https://www.tritonlillestrom.no/folkebad",
    destination:["Skjetten svømmehall","Skjetten svømmehall","3205","Skjetten svømmehall","Skjettenveien 78, 2013 Skjetten","indoor",false],
    url:"https://www.tritonlillestrom.no/folkebad/",checkedAt:"2026-12-31T16:21:12.752Z",digest:"8e13626899a802e446c9108a57c3c11458c96bc74f51a4db509d46a913fe5059",
    visitLinkTitle:"Triton – sjekk aktuell tid og pris",visitProof:"Se Triton Folkebad på Facebook for beskjeder, eller ring 63 84 40 40 for å sjekke tid, sted og pris før du drar.",
    supplementalVisit:{prior,proof:"Se Triton Folkebad på Facebook for beskjeder, eller ring 63 84 40 40 for å sjekke tid, sted og pris før du drar.",note:"Tritons nye folkebadside oppgir ikke lenger konkret tidspunkt eller pris for Skjetten. Tidligere publiserte opplysninger for jul/nyttår er ikke bekreftet på nytt. Ring 63 84 40 40 eller se operatørens oppdateringer før besøk."}
  })),
  // The actual gym operator publishes the exact pool-building address
  // and a distinct membership. The original building architect confirms
  // fitness facilities on its second floor (se-arkitektur.no/prosjekter/sunnmorsbadet).
  { sectionId:"no-sunnmorsbadet-fosnavag-as",website:"https://www.sunnmorsbadet.no/",
    destination:["Sunnmørsbadet Fosnavåg","Sunnmørsbadet Fosnavåg","1515","Sunnmørsbadet Fosnavåg","Lisjebøvegen 10B, 6091 Fosnavåg","indoor",false],
    url:"https://sporty.no/treningssenter/sporty-bergsoy",
    checkedAt:"2026-12-31T15:10:30.620Z",digest:"8bfd4627f92dc863b25f9bd4f955dd62ef1d333d5dacbc19f1f8a4eaa619f17d",
    amenities:{gym:"Sporty Bergsøy Lisjebøvegen 10B, 6091 Fosnavåg"},
    visitLinkTitle:"Separat treningssenter – Sporty Bergsøy",visitProof:"Sporty Bergsøy Lisjebøvegen 10B, 6091 Fosnavåg",
    supplementalVisit:{prior:{url:"https://www.sunnmorsbadet.no/fasilitetar",checkedAt:"2026-12-12T10:55:57.700Z"},
      priorNotes:["Barnelagunen er 40 cm djup. Stupeanlegget har høgdene 1, 3 og 5 m."],
      proof:"Se åpningstider Bli medlem",note:"Treningssenteret Sporty Bergsøy har separat adgang i samme bygning. Medlemskap og trening avtales med Sporty."} },
  { sectionId:"no-oppdal-kulturhus-badeanlegg",
    website:"https://oppdalkulturhus.no/badeanlegget",
    destination:["Oppdal kulturhus badeanlegg","Oppdal kommune","5021","Oppdal kulturhus badeanlegg","Inge Krokanns veg 2, 7340 Oppdal","indoor",false],
    url:"https://oppdalkulturhus.no/kurstilbud",
    checkedAt:"2026-12-31T14:11:26.959Z",digest:"7dd2fb5176aeb7e706a41897b69f4b2954c7b6e07bb3f76a268c23182786671a",
    amenities:{classes:"SVØMMEKURS FOR BARN FRA 1. KLASSE Kurset går over 10 ganger. Pris kr. 1.820,-. Kr. 400 i søskenmoderasjon. Kurset går på tirsdager mellom kl. 16:00 - 17:00. Det er max 15 deltakere pr. kurs. Nytt kurs starter opp tirsdag 2. mars 2027."},
    visitLinkTitle:"Svømmekurs fra 1. klasse – Oppdal kulturhus",
    visitProof:"Nytt kurs starter opp tirsdag 2. mars 2027. Påmelding til dette kurset er nå åpent." },
  // NLS Romerike names the exact facilities and their course offerings
  // separately from the municipal public access. No future enrolment date or
  // advertised availability is inferred from this current venue directory.
  {
    sectionId:"no-bjorkebadet",
    website:"https://www.bjorkebadet.no/",
    destination:["Bjørkebadet","Aurskog-Høland kommune","3226","Bjørkebadet","Bassengveien 2, 1940 Bjørkelangen","indoor",false],
    url:"https://www.nls-romerike.no/svommehaller/",
    checkedAt:"2026-12-31T13:56:25.780Z",digest:"7493c969ee3812955c4849417d8770c9c24aa8344f494cd7f062b43653d2400c",
    amenities:{classes:"Kurs som holdes her Baby og småbarnsvømming Svømming og livredningsopplæring 5 – 7 år Livredning for de med spesielle behov",babysim:"Vi holder baby- og småbarnssvømming her. Bjørkebadet Rådhusveien 1, 1940 Bjørkelangen"},
    visitLinkTitle:"Kurs og babysvømming – kontakt NLS Romerike for datoer",visitProof:"Vi holder baby- og småbarnssvømming her." },
  {
    sectionId:"no-jessheimbadet",
    website:"https://www.jessheimbadet.no/",
    destination:["Jessheimbadet","Jessheimbadet","3209","Jessheimbadet","Aktivitetsveien 11, 2050 Jessheim","indoor",false],
    url:"https://www.nls-romerike.no/svommehaller/",
    checkedAt:"2026-12-31T13:56:25.780Z",digest:"7493c969ee3812955c4849417d8770c9c24aa8344f494cd7f062b43653d2400c",
    amenities:{babysim:"Jessheimbadet Kanalvegen 100, 2069 Jessheim Lengde 12,5 x 9,6m Temperatur 32°-34°C BAsseng Opplæring Dybde 90-160, hev og senk Regler Badehette er obligatorisk for alle Skyll deg grundig før du går i bassenget Ingen bruk av badeanlegget utover kurset Kurs som holdes her Baby og småbarnsvømming"},
    visitLinkTitle:"Babysvømming i opplæringsbassenget – NLS Romerike",visitProof:"Vi har kun kurs i opplæringsbassenget fra høsten 2026 Jessheimbadet Kanalvegen 100, 2069 Jessheim" },
  // GIF's current parent information separately names these exact course
  // venues and warns that the offer varies per pool. Do not imply current
  // course vacancy, public admission, or a particular scheduled lesson.
  ...[
    ["no-libadet",["Libadet","Nittedal kommune","3232","Libadet","Birkelundveien 68A, 1481 Hagan","indoor",false]],
    ["no-elvetangenbadet",["Elvetangenbadet","Nittedal kommune","3232","Elvetangenbadet","Sloraveien 9, 1488 Hakadal","indoor",false]],
  ].map(([sectionId,destination])=>({
    sectionId,destination,
    website:"https://www.nittedal.kommune.no/artikkel/folkebadet",
    url:"https://www.gif-svomming.no/kursinfo",
    checkedAt:"2026-12-31T13:53:33.425Z",digest:"24eb24d9606b2d35e5d59539e9fbab9785c0276cb81b2036215aabc80da5ad2f",
    amenities:{classes:"Svømmekurs tilbys i Libadet, Rotnes og Hakadalsbadet (Elvetangen). Tilbudet varierer per svømmehall."},
    visitLinkTitle:"Svømmekurs – GIF Svømming (tilbudet varierer per bad)",
    visitProof:"Det er lurt å sjekke om det neste kurset tilbys på et sted som passer best for dere."
  })),
  { sectionId:"no-lillesand-svommehall",
    website:"https://www.lillesand.kommune.no/svommehall.html",
    destination:["Lillesand svømmehall","Lillesand kommune","4215","Lillesand svømmehall","Prestholt 30, 4790 Lillesand","indoor",false],
    url:"https://tryggivann.no/finnkursklubb.aspx?arr=180&kurstype=-1",
    checkedAt:"2026-12-31T13:50:39.939Z",digest:"50c445c59dcd4e61feff0e593311f706811ebc58bfb26cee5b55fb63780a824c",until:"2027-04-12T22:00:00Z",courseValidTo:"2027-04-12",
    amenities:{classes:"214653 | Sjøløve | Møglestuhallen Lillesand | 04.01.2027 - 12.04.2027 | Lillesand IL"},
    visitLinkTitle:"Svømmekurs i Møglestuhallen – Lillesand IL",visitProof:"214663 | Hvalmerket | Møglestuhallen Lillesand | 04.01.2027 - 12.04.2027 | Lillesand IL" },
  { sectionId:"no-ostersund-svommehall",
    website:"https://www.lillestrom.kommune.no/kultur-fritid-og-friluftsliv/idrettsanlegg-og-baner/svommehaller-og-badeplasser/ostersund-svommehall/",
    destination:["Østersund svømmehall","Fet Svømmeklubb","3205","Østersund svømmehall","Kirkeveien 97, 1900 Fetsund","indoor",false],
    url:"https://tryggivann.no/finnkursklubb.aspx?arr=100&kurstype=-1",
    checkedAt:"2026-12-31T13:50:40.896Z",digest:"c226f093039b6282203416278efb8f139c0b85904f899df9fce5d5a1fe23cbf8",until:"2027-05-24T22:00:00Z",courseValidTo:"2027-05-24",
    amenities:{classes:"212924 | Hval - mandag 18:30 - Østersund | Østersund skole | 11.01.2027 - 24.05.2027 | Fet SK"},
    visitLinkTitle:"Svømmekurs på Østersund – Fet Svømmeklubb",visitProof:"212925 | Skilpadde - mandag 18:30 - Østersund | Østersund skole | 11.01.2027 - 24.05.2027 | Fet SK" },
  // NLS Vestfold currently lists individual future courses in public named tabs.
  // Revetal's course provider uses the adjacent school address. Municipality
  // describes the same Revetalhallen pool beside that school; the public
  // swimming entrance retains its separately verified Kåpeveien 24 address.
  {
    sectionId:"no-revetal-svommehall",
    website:"https://www.tonsberg.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall/revetal-svommehall/",
    destination:["Revetal svømmehall","Tønsberg kommune","3905","Revetal svømmehall","Kåpeveien 24, 3174 Revetal","indoor",false],
    url:"https://www.svommeopplaering.no/svommeopplaering-kurs/svommeopplaering-kurs-fra-6-aar/",
    checkedAt:"2026-12-31T13:45:40.136Z",digest:"89a2615b46473c96dd84a8933f1f5b695adbaec01d9aba0913a682a4847171c0",
    amenities:{classes:"Revetal Re svømmehall Skoleveien 3, 3174 Revetal Kursdag: Onsdag Oppstart nye grupper: 6. JANUAR – 2. JUNI 2027"},
    visitLinkTitle:"Svømmeopplæring på Revetal – NLS Vestfold",
    visitProof:"Oppstart nye grupper: 6. JANUAR – 2. JUNI 2027 NB! Deltagerne født før og i 2020" },
  {
    sectionId:"no-revetal-svommehall",
    website:"https://www.tonsberg.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall/revetal-svommehall/",
    destination:["Revetal svømmehall","Tønsberg kommune","3905","Revetal svømmehall","Kåpeveien 24, 3174 Revetal","indoor",false],
    url:"https://www.svommeopplaering.no/babysvomming/babysvom-8-uker-3-ar/",
    checkedAt:"2026-12-31T13:45:40.287Z",digest:"3e53fa8f686047f4513e31d929b1b1d9f1d12d9e21e443dc4f18ffdaa864674b",
    amenities:{babysim:"Nybegynnere alder fra 8 uker til +-6 mnd"},
    visitLinkTitle:"Babysvømming på Revetal – NLS Vestfold",visitProof:"NY KURS FRA 4. Januar – 15. Mars 2027" },
  {
    sectionId:"no-brunla-svommehall",
    website:"https://www.larvik.kommune.no/kultur-idrett-og-frivillighet/idrettsanlegg-og-svoemmehaller/gratis-svoemmetilbud-paa-brunla-og-hedrum/",
    destination:["Brunla svømmehall","Larvik kommune","3909","Brunla svømmehall","Vardeveien 34, 3292 Stavern","indoor",false],
    url:"https://www.svommeopplaering.no/svommeopplaering-kurs/svommeopplaering-kurs-fra-6-aar/",
    checkedAt:"2026-12-31T13:45:40.136Z",digest:"89a2615b46473c96dd84a8933f1f5b695adbaec01d9aba0913a682a4847171c0",
    amenities:{classes:"OPPSTART NYE GRUPPE, NYE/LITT ØVET FRA 7. Januar 2027"},
    visitLinkTitle:"Svømmeopplæring på Brunla – NLS Vestfold",
    visitProof:"Svømmeopplæring med foreldrene i vannet 5 – åringer" },
  { sectionId:"no-valle-kultursenter-symjehall",
    destination:["Valle kultursenter symjehall","Valle kommune","4221","Valle kultursenter symjehall","Harstadvegen 67, 4747 Valle","indoor",false],
    url:"https://www.valle.kommune.no/tenester/kultur-og-fritid/fritidsbading-og-badstova/",checkedAt:"2026-12-31T13:31:20.595Z",
    digest:"1001e7b00a16fc33dbe689e013ee4739b41a1457ab47af8d07cd4e27ce8f1724",
    amenities:{sauna:"Opningstider, basseng og badstove"},
    note:"Kommunens ordinære fritidsbading frå veke 41 er tysdag: familiar 16–18, frå 8. klasse til og med vidaregåande 18–19, vaksne 19–21. Badstova: familiar 16–18, ungdom 18–19, menn 19–20, kvinner 20–21. Barn under 12 år må vere saman med ansvarleg person minst 16 år, og eldre barn må vere symjedyktige. Maks 25 samtidig; ved kø 30 minutt basseng / 20 minutt badstove. Oppstart etter jul er ikkje stadfesta.",
    visitProof:"Fom. veke 41 skal fritidsbading vere på TYSDAGAR." },
  { sectionId:"no-froya-svommehall",
    destination:["Frøya svømmehall","Frøya kommune","5014","Frøya svømmehall","Rådhusgata 15, 7260 Sistranda","indoor",false],
    url:"https://www.froya.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/froyahallene/svommehall/",checkedAt:"2026-12-31T13:32:41.442Z",
    digest:"a5d4df8a9fcb606b14a276d042f8958f34f9cd76bb3a675bef334f5abbb70bcb",
    note:"Kommunen oppgir gratis inngang fra 1. januar 2026 i offentlig åpningstid. Gratisbilletter kan bestilles på Frøya Arena eller i kulturhusets resepsjon. Hovedbassenget er i drift, terapibadet er stengt på ubestemt tid. Kommunen og billettsiden publiserer forskjellige sluttider torsdag i partallsuker; bekreft tidspunkt og tilgjengelighet i arrangementskalenderen før besøk.",
    visitProof:"Terapi badet er for tiden stengt på ubestemt tid, men hoved bassenget er åpent." },
  { sectionId:"no-vangsvik-svommebasseng",
    destination:["Vangsvik svømmebasseng","Vangsvik IL","5530","Vangsvik svømmebasseng","Vikstrandveien 3, 9304 Vangsvik","indoor",false],
    url:"https://www.senja.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng-og-apningstid/",
    checkedAt:"2026-12-31T13:26:24.153Z",digest:"11cb0764ec035b918acd060efdecf935afbf03c6d87365f7225f60a161512f8e",
    note:"Senja kommune oppgir svømmetilbudet ved Vikstranda skole for innbyggerne, med Vangsvik IL som arrangør. Se arrangørens lenke for oppdatert adgang, åpningstider, ferieavvik og priser før besøk. Kommunens publiserte ordinære familiebading er mandager kl. 17.30–18.15 og 18.15–19.00. Oppstart etter jul er ikke bekreftet.",
    visitProof:"Familiesvømming mandager i to puljer, kl. 1730-1815 og kl. 1815-1900." },
  { sectionId:"no-sagene-folkebad",
    destination:["Sagene Folkebad","Oslo Badstuforening","0301","Sagene Folkebad","Sandakerveien 3, 0473 Oslo","indoor",false],
    url:"https://oslobadstuforening.no/sagene-folkebad/",
    checkedAt:"2026-12-31T13:20:57.908Z",digest:"d8af42302c1b0351aeaf14f784c9ec95a1c5cfb04d0ee5344cdf218e98d50470",
    amenities:{sauna:"Her er det to gode badstuer med plass til totalt 42 personer",cafe:"Vi serverer kaffe og te"},
    note:"Svømmebassenget er tilgjengelig under utvalgte badstuøkter. Sjekk at den valgte økten inkluderer basseng. Bestill på forhånd for å sikre plass. Familiebading på lørdager; barn som trenger bleie, kan ikke bruke bassenget, og det finnes ikke eget barnebasseng. Torsdag er nakendag; badetøy kan ikke brukes. Første søndagsøkt er for kvinner/hen. Mobilfri sone.",
    visitProof:"Av hygieniske årsaker kan barn som til daglig trenger bleie (bleiebadebukse), IKKE bruke bassenget." },
  { sectionId:"no-voldabadet",
    website:"https://www.volda.kommune.no/voldabadet/aktuelt/opningstider-2026.202677.aspx",
    destination:["Voldabadet","Volda kommune","1577","Voldabadet","Joplassvegen 1, 6103 Volda","indoor",false],
    url:"https://www.volda.kommune.no/voldabadet/i-voldabadet/innhald-i-anlegget/",
    checkedAt:"2026-12-31T13:13:24.555Z",digest:"685eae02c900793e8d1652a9e073ac7f45c2aa06750f663265f8bfb0a7aa868c",
    visitLinkTitle:"Bassengmål og 16-årsgrense for badstue og jacuzzi",
    visitProof:"Stor felles badstu inne i anlegget: Aldersgrense 16 år." },
  { sectionId:"no-ostersund-svommehall",website:"https://www.lillestrom.kommune.no/kultur-fritid-og-friluftsliv/idrettsanlegg-og-baner/svommehaller-og-badeplasser/ostersund-svommehall/",destination:["Østersund svømmehall","Fet Svømmeklubb","3205","Østersund svømmehall","Kirkeveien 97, 1900 Fetsund","indoor",false],
    url:"https://www.fetsk.no/folkebad/",checkedAt:"2026-12-31T12:11:43.077Z",digest:"27c136a730a74743c377050307789e93d29fd3f177eb7cfdc89ad778747b822b",
    amenities:{sauna:"Det er adskilte dame- og herregarderober, med egen badstue i begge."},
    note:"Basseng på 16⅔ meter. Egen badstue i begge garderober. Barn under 10 år eller barn som ikkje er symjedyktige må ha med ein vaksen/symjedyktig person i bassenget. Badehette er påbode. Vanntemperaturen er oppgitt ulikt av kommunen og operatøren og er ikkje bekrefta.",
    visitProof:"Barn under 10 år, og/eller barn som ikke er svømmedyktige, må ha med seg en voksen/svømmedyktig person i bassenget" },

  { sectionId:"no-dalebadet",destination:["Dalebadet","Vaksdal kommune","4628","Dalebadet","Dalseidvegen 7, 5722 Dalekvam","indoor",false],
    url:"https://www.vaksdal.kommune.no/artikkel/dalebadet-paa-dale-skule",checkedAt:"2026-12-31T12:08:53.673Z",digest:"9800d62dcebf78dcbd2f26ca48bc4c93c898e2e28ccbc1d8f8d256db876e198a",
    note:"Barn under 12 år må vere saman med ein symjedyktig vaksen som passar aktivt på dei, maksimalt tre barn eller personar som ikkje kan symje per vaksen. Symjedyktige barn over 12 år kan bade åleine. Badetida er 45 minutt i vatnet og 15 minutt til garderobe. Har du ledsagarbevis, får ledsagar gratis inngang.",
    visitProof:"Barn under 12 år: Må ha følge av ein symjedyktig vaksen som passar aktivt på dei." },
  { sectionId:"no-dalebadet",destination:["Dalebadet","Vaksdal kommune","4628","Dalebadet","Dalseidvegen 7, 5722 Dalekvam","indoor",false],
    website:"https://www.vaksdal.kommune.no/artikkel/dalebadet-paa-dale-skule",
    url:"https://pooltech.no/dale-svommehall/",checkedAt:"2026-12-31T12:09:29.994Z",digest:"8a6138444aac44b56c86edba6725f480e66e1580a3349e89967962a6dce78666",
    amenities:{accessible:"Bassenget er 25×8,5 meter samt en rampe for enkel adgang til bassenget i tillegg."},
    visitLinkTitle:"Bassengmål og rampe (bassengleverandør)",visitProof:"Bassenget er 25×8,5 meter samt en rampe for enkel adgang til bassenget i tillegg." },

  { sectionId:"no-skjak-svommehall",destination:["Skjåk svømmehall","Skjåk kommune","3433","Skjåk svømmehall","Ålmenningsvegen 4, 2690 Skjåk","indoor",false],
    url:"https://www.skjaak.kommune.no/kultur-idrett-og-fritid/idrett/svommehall/",checkedAt:"2026-12-31T12:06:12.610Z",digest:"a140d106a654f548cfa9ca037bba9b470c9f547ffb7418539676ba65a05d4f02",
    amenities:{sauna:"Du finn badstua i samme del som hovudbassenget.",accessible:"Fungerer som terapibasseng tilpassa rullestolbrukarar."},
    note:"Barn under 10 år skal vere under tilsyn av ansvarleg vaksen. Varmtvassbassenget har hev- og senkbotn og er tilpassa rullestolbrukarar; henvend deg i resepsjonen for HC-garderobe. Etter kl. 20 er hovudbassenget berre for banesymjing og trening; dette gjeld ikkje varmtvassbassenget. Eiga hengelås er naudsynt dersom du vil låse garderobeskapet.",
    visitProof:"Barn under 10 år skal vere under tilsyn av ansvarleg vaksen." },

  { sectionId:"no-melkarn-svommehall",website:"https://www.batsfjord.kommune.no/alle-tjenester/kultur-idrett-og-fritid/basseng",destination:["Melkarn svømmehall","Båtsfjord kommune","5632","Melkarn svømmehall","Skolegata 62, 9990 Båtsfjord","indoor",false],
    url:"https://www.batsfjord.kommune.no/alle-tjenester/kultur-idrett-og-fritid/basseng",checkedAt:"2026-12-31T11:55:32.624Z",digest:"8dd2f95d1123c9f8c5d0bf665c24e0e591c475d4507087eaba8e47b8a11521fb",
    amenities:{sauna:"Dette er et 25 meters basseng med boblebad, barnebasseng og sauna.",hotTub:"Dette er et 25 meters basseng med boblebad, barnebasseng og sauna."} },
  { sectionId:"no-melkarn-svommehall",website:"https://www.batsfjord.kommune.no/alle-tjenester/kultur-idrett-og-fritid/basseng",destination:["Melkarn svømmehall","Båtsfjord kommune","5632","Melkarn svømmehall","Skolegata 62, 9990 Båtsfjord","indoor",false],
    url:"https://www.batsfjord.kommune.no/alle-tjenester/kultur-idrett-og-fritid/basseng/reglement-for-melkarn-svommehall---rules-for-using-the-pool.",checkedAt:"2026-12-31T11:55:41.885Z",digest:"d742e05e18faaec1acea6435aa7356fc7898cd1c43e57792f869fe3d27cae390",
    note:"Badetid inkludert av- og påkledning er to timer. Alle må bruke badehette. Stuping skjer på anviste plasser. Mat er ikke tillatt i svømmehallen.",
    visitProof:"Badetid, inkludert av og påkledning, er 2 timer." },
  { sectionId:"no-melkarn-svommehall",website:"https://www.batsfjord.kommune.no/alle-tjenester/kultur-idrett-og-fritid/basseng",destination:["Melkarn svømmehall","Båtsfjord kommune","5632","Melkarn svømmehall","Skolegata 62, 9990 Båtsfjord","indoor",false],
    url:"https://www.batsfjord.kommune.no/alle-tjenester/kultur-idrett-og-fritid/basseng/hva-koster-det-a-ga-i-basseng",checkedAt:"2026-12-31T11:55:41.785Z",digest:"4a0cbab9bf5e6eb089db8eecc50dbbbe428cf8381232d80961f089e5ea250580",
    visitLinkTitle:"Billettinformasjon (priser datert januar 2026)",visitProof:"Prisene fastsettes av kommunestyret og blir justert etter budsjettmøtene i desember hvert år." },

  { sectionId:"no-lundbadet",destination:["Lundbadet","Lund kommune","1112","Lundbadet","Nygårdsveien 6, 4460 Moi","indoor",false],
    url:"https://www.lund.kommune.no/lundbadet-ny.608607.no.html",checkedAt:"2026-12-31T11:53:28.564Z",digest:"4ff6a68017f573e00ac5771ead65177a972d71128546d1580bf3a7abcd91d485",
    amenities:{sauna:"Barn under 12 år har ikke adgang i badstua.",hotTub:"egen badekulp (38 °C)",gym:"Drop-in: 120kr.Betales i resepsjonen."},
    note:"Barn under 12 år må ha følge med voksen (18+). Barn som ikke er svømmedyktige må ha en voksen med seg i vannet. Badstua har 12-årsgrense; 12–16 år må ha med en voksen. Treningssalen Perlå har egne betalte treningstilbud. Terapibassengtemperaturen er oppgitt ulikt av kommunen og nettbutikken, så temperatur er ikke bekreftet. Kommunens takster gjelder 2026; 2027-priser er ikke bekreftet.",
    visitProof:"Barn som ikke er svømmedyktige må va en voksen (18+) med seg i vannet." },

  { sectionId:"no-bomlo-symjehall",website:"https://www.bomlo.kommune.no/tenester/kultur-idrett-og-frivilligheit/symjehallar-og-basseng/bomlo-symjehall/",destination:["Bømlo symjehall","Bømlo kommune","4613","Bømlo symjehall","Idrettsvegen 89, 5430 Bremnes","indoor",false],
    url:"https://www.bomlo.kommune.no/tenester/kultur-idrett-og-frivilligheit/symjehallar-og-basseng/bomlo-symjehall/fasilitetar-i-symjehallen/",checkedAt:"2026-12-31T11:50:14.524Z",digest:"4f76fe62efd40147fb7e2afced41eb830108036d3bc54b59d2d62ae5bc42d492",
    amenities:{divingTower:"hoppetårn på 3 og 5 m",accessible:"Det er rampe med rekkverk ned til den grunne delen av bassenget.",cafe:"I kiosken har me utsalg av mineralvatn, is, kaffi og nudlar."},
    visitLinkTitle:"Fasilitetar i symjehallen",visitProof:"Det er rampe med rekkverk ned til den grunne delen av bassenget." },
  { sectionId:"no-bomlo-symjehall",website:"https://www.bomlo.kommune.no/tenester/kultur-idrett-og-frivilligheit/symjehallar-og-basseng/bomlo-symjehall/",destination:["Bømlo symjehall","Bømlo kommune","4613","Bømlo symjehall","Idrettsvegen 89, 5430 Bremnes","indoor",false],
    url:"https://www.bomlo.kommune.no/tenester/kultur-idrett-og-frivilligheit/symjehallar-og-basseng/bomlo-symjehall/reglar-for-bruk-av-symjehallen/",checkedAt:"2026-12-31T11:49:49.380Z",digest:"6aa4992f82251ea8ad37223915e9f4c47de335330008e849e04c64a69a92cb95",
    amenities:{sauna:"Det er ikkje lov å nyta alkohol i symjehall, garderobe eller badstu"},
    note:"Barn under 12 år må ha med vaksen over 18 år (maks tre barn per vaksen); under 10 år skal den vaksne bade saman med barnet. Frå 10 år kan ein bade åleine med våtkort. Opplæringsbassenget har rampe med rekkverk ned i vatnet. Badebleie er påbode og inkludert i billetten for dei som treng bleie. Fotoforbod. Publisert prislista gjeld 2026; 2027-prisar er ikkje bekrefta.",
    visitProof:"Ein må vera fylt 12 år for å gå åleine i symjehallen." },
  { sectionId:"no-bomlo-symjehall",website:"https://www.bomlo.kommune.no/tenester/kultur-idrett-og-frivilligheit/symjehallar-og-basseng/bomlo-symjehall/",destination:["Bømlo symjehall","Bømlo kommune","4613","Bømlo symjehall","Idrettsvegen 89, 5430 Bremnes","indoor",false],
    url:"https://www.bomlo.kommune.no/tenester/kultur-idrett-og-frivilligheit/symjehallar-og-basseng/bomlo-symjehall/opningstider-i-symjehallen/",checkedAt:"2026-12-31T11:49:48.943Z",digest:"b2835a2ac563602661ae85e487ad65a18edc4c18fff8009ee02b8fdcfb6c8651",
    amenities:{classes:"Morgonsymjing, aqua gym og seniorsymjing utgår i skuleferiar"},
    visitLinkTitle:"Opningstider og aktivitetar",visitProof:"Morgonsymjing, aqua gym og seniorsymjing utgår i skuleferiar" },

  { sectionId:"no-lillesand-svommehall",destination:["Lillesand svømmehall","Lillesand kommune","4215","Lillesand svømmehall","Prestholt 30, 4790 Lillesand","indoor",false],
    url:"https://www.lillesand.kommune.no/svommehall.html",checkedAt:"2026-12-31T11:47:50.491Z",digest:"703993f0c64670eefaf2567afbeb209f9d02d14759de71c70f4b54bff857a9c8",
    amenities:{sauna:"Kjøp av billett gir adgang til basseng og badstu i 1 time."},
    note:"Barn som fyller 12 år og er svømmedyktige kan bade alene uten foresatte. Billetten gir adgang til basseng og badstue i én time. Barn 0–2 år gratis; barnebillett 3–15 år, voksenbillett fra 16 år. Kommunen lenker til prislisten for 2026; beløpene for 2027 er ikke bekreftet.",
    visitProof:"Barn som fyller 12 år og er svømmedyktige kan bade alene uten følge av foresatte." },

  { sectionId:"no-borkenes-svommehall",destination:["Borkenes svømmehall","Kvæfjord kommune","5510","Borkenes svømmehall","Husbyveien 3, 9475 Borkenes","indoor",false],
    url:"https://www.kvafjord.kommune.no/tjenester/kultur-og-fritid/borkenes-svommehall",checkedAt:"2026-12-31T11:46:08.492Z",digest:"a28ef375c0c8e9b1fefd2afa963b1d662192a0b53265939dd447d83b427227e4",
    amenities:{sauna:"Sesongkort dusj/badstu"},
    note:"Barn under skolealder bader gratis i følge med foresatt. Enkeltbilletten gjelder inntil to timer. Det tilbys også eget sesongkort for dusj og badstue; egne badstuetider er ikke oppgitt.",
    visitProof:"Barn under skolealder i følge med foresatt 0,-" },

  { sectionId:"no-oppdal-kulturhus-badeanlegg",website:"https://oppdalkulturhus.no/badeanlegget",destination:["Oppdal kulturhus badeanlegg","Oppdal kommune","5021","Oppdal kulturhus badeanlegg","Inge Krokanns veg 2, 7340 Oppdal","indoor",false],
    url:"https://oppdalkulturhus.no/innhold",checkedAt:"2026-12-31T11:43:30.952Z",digest:"0ada2bbccf039cfd76e087849960c5e6f41d8b6408723f1115b170d845942368",
    amenities:{sauna:"Badstu med utsikt over velværeavdelingen.",hotTub:"Boblebad (36 grader).",cafe:"Kafe-avdeling hvor du kan kjøpe kalde og varme retter."},
    note:"Barn som ikke kan svømme må være i følge med badende voksen over 18 år. Anlegget har en 40 m vannsklie, klatrevegg og låsbare skap (10 kr eller pollett). Anlegget beskrives som tilpasset funksjonshemmede; type adkomst ned i vannet er ikke oppgitt. Fotografering er ikke tillatt.",
    visitProof:"Er det barn som ikke kan svømme må de være i følge med badende voksen over 18 år." },
  { sectionId:"no-oppdal-kulturhus-badeanlegg",website:"https://oppdalkulturhus.no/badeanlegget",destination:["Oppdal kulturhus badeanlegg","Oppdal kommune","5021","Oppdal kulturhus badeanlegg","Inge Krokanns veg 2, 7340 Oppdal","indoor",false],
    url:"https://oppdalkulturhus.no/apningstider-i-badet",checkedAt:"2026-12-31T11:45:00.413Z",digest:"23a9454e71506425295355a2b8d5ef129396c2f25109e2c3c61fb259a041cf03",
    amenities:{babysim:"Torsdag kl. 15:00 - 16:00 seniorbad/babybad"},
    visitLinkTitle:"Åpningstider og babybad",visitProof:"Torsdag kl. 15:00 - 16:00 seniorbad/babybad" },

  { sectionId:"no-snasa-svommebasseng",destination:["Snåsa svømmebasseng","Snåsa kommune","5041","Snåsa svømmebasseng","Ella Holm Bulls veg 4, 7760 Snåsa","indoor",false],
    url:"https://www.snasa.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng/",checkedAt:"2026-12-31T11:36:04.867Z",digest:"38795ecd04a3fee5c7eafd4fe279f349b947992889445665efcda1d78ae63599",
    amenities:{sauna:"Damer hver tirsdag."},
    note:"Badstue: tirsdag damer, onsdag herrer, fredag og lørdag damer i oddetallsuker og herrer i partallsuker. Siste badesesjon tirsdag, onsdag og fredag er for alle som vil svømme eller trene. Kommunens publiserte prisliste er datert 1. januar 2025; nye priser for 2027 er ikke bekreftet.",visitProof:"Damer - oddetallsuke / Herrer - partallsuke" },
  { sectionId:"no-roros-hotell-badeanlegg",destination:["Røros Hotell badeanlegg","Røros Hotell AS","5025","Røros Hotell badeanlegg","An-Magritt-veien 120, 7374 Røros","indoor",false],
    url:"https://www.roroshotellene.no/roroshotell/basseng",checkedAt:"2026-12-31T11:31:57.053Z",digest:"185d921896c2be0c39692e83d3fbcc3f4aad44cd0c8fc85ac850cd194716b65a",
    amenities:{sauna:"27 meter langt innendørs svømmebasseng, boblebad og badstue.",hotTub:"Innebassenget holder 32 grader hele året mens boblebad inne har 36 grader.",accessible:"Våre fasiliteter innendørs er også tilrettelagt for rullestolbrukere, med rampe ned i bassenget og heis til badeanlegget."},
    note:"Innendørs badeanlegg er åpent også for dagsgjester. Det er ikke bemannet med badevakt; barn og ungdom under 16 år må ha følge av en voksen ved eller i bassenget gjennom hele besøket. Håndkle kan leies i resepsjonen. Utendørsbasseng og boblebad ute er stengt for vinteren fra 12. oktober 2026; åpningsdato i 2027 er ikke oppgitt.",visitProof:"Nei, badeanlegget er ikke bemannet med badevakt. Barn og ungdom under 16 år må ha følge av en voksen som er til stede ved eller i bassenget gjennom hele besøket." },
  { sectionId:"no-eid-melhus-svommehall",destination:["Eid svømmehall","Melhus kommune","5028","Eid svømmehall","Hølondvegen 1920, 7212 Korsvegen","indoor",false],
    url:"https://www.melhus.kommune.no/tjenester/kultur-og-fritidsaktiviteter/haller-og-samfunnshus/svommehaller/eid-svommehall",checkedAt:"2026-12-31T11:29:05.596Z",digest:"23a757216e918208c9a2354591808d105ff1ec93b1fcd7f0ec71b54094473c09",
    amenities:{sauna:"Åpningstider for badstu Tirsdag: damer Onsdag: herrer"},
    note:"Badstue tirsdag for damer og onsdag for herrer. Mandag er det småbarnsparti og helsebad; tirsdag og onsdag har tre puljer, barn har ikke adgang i siste pulje. Badetiden er én time inkludert garderobe og dusj; opp av vannet 15 minutter før puljen slutter. Bruk badehette eller vask håret. Bleiebarn må bruke badebleie.",visitProof:"Badetid er én time per person, inkludert av- og påkledning, dusj, badstu og svømmehallbesøk."},
  { sectionId:"no-lundamo-svommehall",destination:["Lundamo svømmehall","Melhus kommune","5028","Lundamo svømmehall","Horghallvegen 10, 7232 Lundamo","indoor",false],
    url:"https://www.melhus.kommune.no/tjenester/kultur-og-fritidsaktiviteter/haller-og-samfunnshus/svommehaller/lundamo-svommehall",checkedAt:"2026-12-31T11:29:06.032Z",digest:"9e9d5c24c9a4cd4c522b4f3ed5314013c1d66efdcddfcdb88c811d305b6b0486",
    amenities:{sauna:"Åpningstider badstu Mandag: damer Tirsdag: damer Onsdag: herrer Torsdag: herrer"},
    note:"Badstue mandag og tirsdag for damer, onsdag og torsdag for herrer. Mandag har småbarnsparti og vanntrim for personer over 16 år. Tirsdag har to siste puljer for damer over 16 år; onsdag og torsdag er siste pulje for alle over 16 år. Badetiden er én time inkludert garderobe og dusj; opp av vannet 15 minutter før puljen slutter. Bruk badehette eller vask håret. Bleiebarn må bruke badebleie.",visitProof:"Badetid er én time per person, inkludert av- og påkledning, dusj, badstu og svømmehallbesøk."},
  { sectionId:"no-smola-svommehall",destination:["Smøla svømmehall","Smøla kommune","1573","Smøla svømmehall","Vestsideveien 2565, 6570 Smøla","indoor",false],
    url:"https://www.smola.kommune.no/tjenester/kultur-natur-og-fritid/idrett/idrettsanlegg/svommehallen-informasjon-og-apningstider/",checkedAt:"2026-12-31T11:25:15.025Z",digest:"f3e94989377d399075dda25d875d251b8400db402f750433d3d4da31a7d931a7",
    note:"Svømmehallen ligger på Dyrnes i Vestsmøla samfunnshus. Bassenget er 1,4 meter på det dypeste; minste dybde er ikke oppgitt. Offentlig bading i en-times økter; siste økt onsdag er for damer og siste økt søndag for herrer.",visitProof:"Svømmehallen ligger på Dyrnes i Vestsmøla samfunnshus." },
  { sectionId:"no-vossabadet",website:"https://vossabadet.no/",destination:["Vossabadet","Vossabadet og Voss Idrettshall KF","4621","Vossabadet","Idrottsvegen 14, 5700 Voss","indoor",false],
    url:"https://vossabadet.no/fasiliteter/",checkedAt:"2026-12-31T11:19:24.016Z",digest:"a52dde9290e754a6039369ce869220df1f0d73fa06b303e1b67f15cd772244fe",
    amenities:{sauna:"Badstua i Vossabadet er felles for alle badegjestar.",divingTower:"Me har eit eige basseng knytta til aktiviteten i stupetårnet.",accessible:"Bassenget har eigen personheis for dei som trenger assistanse."} },
  { sectionId:"no-vossabadet",website:"https://vossabadet.no/",destination:["Vossabadet","Vossabadet og Voss Idrettshall KF","4621","Vossabadet","Idrottsvegen 14, 5700 Voss","indoor",false],
    url:"https://vossabadet.no/sporsmal-og-svar/",checkedAt:"2026-12-31T11:19:25.513Z",digest:"a01eb5bfc158433d1347bc84e3e0a9d6e327d849ba9ce2c745dfde55f97ce8df",
    amenities:{cafe:"I resepsjonen har me ein kiosk med eit utval av varm mat og drikke, samt snacks, frukt og andre kioskvarer."} },
  { sectionId:"no-vossabadet",website:"https://vossabadet.no/",destination:["Vossabadet","Vossabadet og Voss Idrettshall KF","4621","Vossabadet","Idrottsvegen 14, 5700 Voss","indoor",false],
    url:"https://vossabadet.no/badereglar/",checkedAt:"2026-12-31T11:19:26.054Z",digest:"db020c2a85f56a21587d4aa7777222a7ccbc610fcb3bb6def69a778ace64dff9",
    note:"Barn fra 12 år kan bade alene hvis de er svømmedyktige; godkjent våttkort er et unntak for yngre barn. Barn under 12 år uten våttkort skal ha følge av en svømmedyktig voksen og være under oppsyn i vannet hele tiden. Maksimalt tre barn eller ikke-svømmedyktige per voksen. Hovedbassenget og stupebassenget er bare for svømmedyktige. Bleiebarn må bruke badebleie.",visitProof:"Har du våtkort, så kan du bada åleine på eige ansvar Er du 12 år og symjedyktig kan du bada åleine" },
  { sectionId:"no-bjorkebadet",website:"https://www.bjorkebadet.no/",destination:["Bjørkebadet","Aurskog-Høland kommune","3226","Bjørkebadet","Bassengveien 2, 1940 Bjørkelangen","indoor",false],
    url:"https://www.bjorkebadet.no/fasiliteter/",checkedAt:"2026-12-31T11:16:44.761Z",digest:"b260bfdd30f491ae5de43f8dfb3ca6f8bc43497e066df6d358ee262740a64399",
    amenities:{sauna:"Steambadstue 50 °C Felles for begge kjønn i velværeavdelingen Tørrbadstue ca 80 °C En i hver garderobe",hotTub:"Boblebad 38 °C For økt velvære",cafe:"Kafé Maten og drikken kan du nyte ved kafèbordene både i våt og tørr sone"} },
  { sectionId:"no-bjorkebadet",website:"https://www.bjorkebadet.no/",destination:["Bjørkebadet","Aurskog-Høland kommune","3226","Bjørkebadet","Bassengveien 2, 1940 Bjørkelangen","indoor",false],
    url:"https://www.bjorkebadet.no/fasiliteter/varmtvannsbasseng/",checkedAt:"2026-12-31T11:16:45.206Z",digest:"b0824fcfb9a825f2d8310c813db7e068cde0469a6e9cb204c23b71f67b7283b0",
    amenities:{accessible:"HC-/rullestolbrukere kan plasseres med ledsager på midten av bunnen i sittende eller liggende posisjon og forsiktig senkes ned i vann til ønsket dybde."} },
  { sectionId:"no-bjorkebadet",website:"https://www.bjorkebadet.no/",destination:["Bjørkebadet","Aurskog-Høland kommune","3226","Bjørkebadet","Bassengveien 2, 1940 Bjørkelangen","indoor",false],
    url:"https://www.bjorkebadet.no/informasjon/reglement-2/utfyllende-reglement/",checkedAt:"2026-12-31T11:17:02.655Z",digest:"f51bd21aed271d744c028b3e83cad6f509df0f004b0c135df609dc33a16dac0f",
    note:"Barn under 12 år må ha med en svømmedyktig voksen over 18 år i samme basseng; én voksen kan ha ansvar for maksimalt tre barn under 12 år. Barn som bader alene må være svømmedyktige. Stup og hopp bare på dyp del av 25-metersbassenget.",visitProof:"Barn under 12 år har kun adgang med en svømmedyktig voksen over 18 år som skal være med barnet i vannet." },
  { sectionId:"no-libadet",destination:["Libadet","Nittedal kommune","3232","Libadet","Birkelundveien 68A, 1481 Hagan","indoor",false],
    url:"https://www.nittedal.kommune.no/artikkel/folkebadet",checkedAt:"2026-12-31T11:10:30.005Z",digest:"985da4ca7738af02567bd2d52f78ed20bfc2bacd46d7ec03848015088c95ec06",
    amenities:{sauna:"Barn under 12 år som ikke er i følge med voksen har ikke adgang til badstue."},
    note:"Barn under 10 år må ha følge med voksen (18 år eller eldre); alle ikke-svømmedyktige må ha en svømmedyktig voksen i vannet. Barn under 12 år må ha følge med voksen i badstuen. Billettsalg slutter 30 minutter før man må opp av vannet. Man må være ute av svømmehallen innen 15 minutter etter oppgitt stengetid. Ingen tidsbegrensning på badeoppholdet ved kjøp av billett. Ett stupebrett på 1 meter og jetstrøm; gratis parkering.",visitProof:"Vi har stupebrett (1m høyde) og jet stream (bobler)."},
  { sectionId:"no-elvetangenbadet",destination:["Elvetangenbadet","Nittedal kommune","3232","Elvetangenbadet","Sloraveien 9, 1488 Hakadal","indoor",false],
    url:"https://www.nittedal.kommune.no/artikkel/folkebadet",checkedAt:"2026-12-31T11:10:30.005Z",digest:"985da4ca7738af02567bd2d52f78ed20bfc2bacd46d7ec03848015088c95ec06",
    amenities:{accessible:"Opplæringsbassenget er bygget med hev-/senk-funksjon og rampe. HC-garderobe er tilgjengelig.",sauna:"Barn under 12 år som ikke er i følge med voksen har ikke adgang til badstue."},
    note:"Barn under 10 år må ha følge med voksen (18 år eller eldre); alle ikke-svømmedyktige må ha en svømmedyktig voksen i vannet. Barn under 12 år må ha følge med voksen i badstuen. Billettsalg slutter 30 minutter før man må opp av vannet. Man må være ute av svømmehallen innen 15 minutter etter oppgitt stengetid. Ingen tidsbegrensning på badeoppholdet ved kjøp av billett. Opplæringsbassenget har rampe og justerbar bunn, og HC-garderobe er tilgjengelig. Vannivået settes til 50 cm ved familiebad.",visitProof:"Opplæringsbassenget er bygget med hev-/senk-funksjon og rampe. HC-garderobe er tilgjengelig."},
  { sectionId:"no-moheia-bad",
    destination:["Moheia bad","Rana kommune","1833","Moheia bad","Øvre Idrettsvei 4, Mo i Rana","indoor",false],
    url:"https://www.rana.kommune.no/vare-tjenester/kultur-park-og-fritid/moheia-bad-og-fritidspark/moheia-bad/",
    checkedAt:"2026-12-31T10:54:51.765Z",digest:"3dce9570f18d964d49266ffda2e51a972d17d3b1085c23f753271b5c2cff1666",
    amenities:{sauna:"Vanlig badstue Dampbadstue Begge ligger i bassengområdet.",divingTower:"Stupetårn (1 og 3 meter)",cafe:"Enkle retter for småsultne. Maten serveres fra resepsjon",babysim:"Babytimen/Babysvømming Mandag 09:30 - 10:30"},
    note:"Barn under 10 år eller som ikke kan svømme må ha en svømmedyktig voksen over 18 år med i vannet. Alle må opp av bassengene 45 minutter før ordinær stengetid. Babytimen er for barn fra 3 måneder til 2 år, foreldrene bader med barnet uten instruktør; oppgitt vann 34–35 °C under denne økten. Varmebassenget er normalt oppgitt til 33 °C og er et rolig område.",
    visitProof:"Foreldrene er selv i bassenget med barnet (ingen instruktør)" },
  { sectionId:"no-sandefjord-svommehall",
    destination:["Sandefjord svømmehall","Sandefjord kommune","3907","Sandefjord svømmehall","Stadionveien 15, Sandefjord","indoor",false],
    url:"https://www.sandefjord.kommune.no/kultur-idrett-fritid/idrett-og-idrettsanlegg/idrettshaller-og-idrettsanlegg/svommehaller/sandefjord-svommehall.1064.aspx",
    checkedAt:"2026-12-31T10:50:42.112Z",digest:"9b07070fbcf6511d0026bcc590eab106f9a3ab6fda7e86e436cb3c686b90f18f",
    amenities:{sauna:"Badstue i dame- og herregarderobene.",gym:"Man har tilgang til treningsrommet med vanlig inngangsbillett.",cafe:"Kafé med salg av kioskvarer og mat.",classes:"Vannaerobic med instruktør",divingTower:"Stupeavdeling med 1, 3 og 5 meter stupebrett.",babysim:"Det arrangeres ikke babysvømming i Sandefjord svømmehall."},absent:["babysim"],
    note:"Én times badetid. Barn som kommer alene må kunne svømme ca. 25 meter uten hjelpemidler og klare garderoben selv; ikke-svømmedyktige barn må ha med en person over 16 år i vannet. Stupeavdelingen har 1-, 3- og 5-meterbrett; dybden ved brettene er 4 meter. HC-garderober finnes, men bassengheis er ikke bekreftet. Ordinær vannaerobic og vannjogg uten bestilling; ingen vanngym i juleprogrammet.",
    visitProof:"Det er én times badetid. Barn som kommer alene i svømmeanlegget må være svømmedyktig" },
  { sectionId:"no-andebu-svommehall",
    destination:["Andebu svømmehall","Sandefjord kommune","3907","Andebu svømmehall","Andebu Sentrum 8, 3158 Andebu","indoor",false],
    url:"https://www.sandefjord.kommune.no/kultur-idrett-fritid/idrett-og-idrettsanlegg/idrettshaller-og-idrettsanlegg/svommehaller/andebu-svommehall.30739.aspx",
    checkedAt:"2026-12-31T10:50:29.610Z",digest:"380ec11394716d99a12b4c0f40de3485a429ff1a58349e75a021fea274cb079d",
    note:"Barn under 13 år må ha følge med voksen. Bassenget ligger ved Andebu ungdomsskole. Kommunens beskrivelser av bassenglengde og vanntemperatur spriker; nøyaktige mål og temperatur er ikke bekreftet.",
    visitProof:"Barn under 13 år må ha følge med en voksen." },
  { sectionId:"no-bokemoa-svommehall",
    destination:["Bokemoa svømmehall","Stokke IL","3907","Bokemoa svømmehall","Frydenbergveien 14, 3160 Stokke","indoor",false],
    url:"https://stokkeil.no/bokemoa-svommehall",
    checkedAt:"2026-12-31T10:49:39.518Z",digest:"dd82985f7765b286ff12fd2f4cdb4b8acfcdf648f0573dbd2d4b64f31a7010f9",
    note:"Svømmehallen har plass til 30 personer. Barn under 13 år må ha følge med voksen i de åpne øktene; fredag kl. 16–19 må barn uansett alder være i følge med voksen. Mandag og onsdag kl. 19–20 er det bare tillatt for de over 13 år. Betal med kort eller Vipps.",
    visitProof:"Svømmehallen har plass til 30 personer." },
  { sectionId:"no-bokemoa-svommehall",
    website:"https://stokkeil.no/bokemoa-svommehall",
    destination:["Bokemoa svømmehall","Stokke IL","3907","Bokemoa svømmehall","Frydenbergveien 14, 3160 Stokke","indoor",false],
    url:"https://www.sandefjord.kommune.no/kultur-idrett-fritid/idrett-og-idrettsanlegg/idrettshaller-og-idrettsanlegg/svommehaller/bokemoa-svommebasseng.1066.aspx",
    checkedAt:"2026-12-31T10:50:29.778Z",digest:"29b29a513109c2c43e47d0a3cea47bbc414e566529556539ab930f2800b14ad6",
    amenities:{sauna:"Det er én badstue som brukes annenhver gang av herrer og damer."} },
  { sectionId:"no-naeroysund-arena-svommehall",
    destination:["Nærøysund Arena Svømmehall","Nærøysund kommune","5060","Nærøysund Arena Svømmehall","Sentrumsgata 12","indoor",false],
    url:"https://www.naroysund.kommune.no/tjenester/kultur-og-fritid/idrett-og-idrettsbygg/svommehaller/naroysund-arena-kolvereid-svommehall/",
    checkedAt:"2026-12-31T10:48:03.030Z",digest:"06a60742280f6cc5dd148a12b3daae3b16a7bbe6e0efc17aecf75dbc5f3c8718",
    // The operator publishes a dedicated parent-and-baby bathing session;
    // this is not evidence of an instructed swimming course.
    amenities:{babysim:"Tirsdag Babybading 12.00-13.00"},
  },
  { sectionId:"no-klepphallen-symjehall",
    destination:["Klepphallen symjehall","Klepp kommune","1120","Klepphallen symjehall","Stasjonsvegen 26A, 4350 Kleppe","indoor",true],
    url:"https://klepp.kommune.no/artikkel/klepphallen",
    checkedAt:"2026-12-31T10:37:51.521Z",digest:"7bf8a3d1acf2b89d82de5bbe8781a00e93dae71ecefc38fd46cb426c4184c509",
    amenities:{sauna:"Det er to badstuer, ei i kvar garderobe.",divingTower:"Bassenget har eit stupeanlegg med 1 og 3 m stupebrett med svikt og 5 m stupetårn."},
    note:"Alle må bestilla billett før oppmøte og bruka badehette. Barn under 10 år eller ikkje-symjedyktige må vera under konstant tilsyn av badande vaksen over 18 år. Barnebassenget er berre for barn som ikkje kan symja med fylgje og rett billett. Stupeanlegget er ope ved familiebading; 5-meteren på førespurnad. HC-garderobe finst; tilkomst ned i bassenget er ikkje stadfesta.",
    visitProof:"Barnebasseng med vasstemperatur på 33 grader, dette er frå 50 til 80 cm djupt." },
  { sectionId:"no-rakkestad-folkebad",
    destination:["Rakkestad folkebad","Rakkestad kommune","3120","Rakkestad folkebad","Skoleveien 12, 1890 Rakkestad","indoor",false],
    url:"https://www.rakkestad.kommune.no/kommunen-var/kultur-og-fritidstilbud/badet",
    checkedAt:"2026-12-31T10:37:52.501Z",digest:"6c22e5c5cf98b7991b1e05fb5f29f011585e1c31cb88ae651e0915fe150bb67a",
    amenities:{sauna:"Aldersgrense videregående for inngang badstue"},
    note:"Vannet holder 34 °C onsdag, ca. 32 °C torsdag og ca. 28 °C de andre åpningsdagene. Barn kan komme alene i barnetiden; fredag for gutter bare 16.30–18.30. Onsdag må barn til og med 7. klasse ha følge av voksen. Aldersgrensen for barn av annet kjønn på dame-/herretider er 6 år. Prissiden viser bare 2026-satser; pris for 2027 er ikke bekreftet.",
    visitProof:"Temperaturen i vannet på onsdager er 34 grader, ca 32 grader på torsdager. De andre dagene er temperaturen ca 28 grader." },
  { sectionId:"no-ballangen-svommehall",
    website:"https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/ballangen-svommehall/",
    destination:["Ballangen svømmehall","Narvik kommune","1806","Ballangen svømmehall","Ørnåsveien 37","indoor",false],
    url:"https://www.igodtdriv.no/treningstilbud/",
    checkedAt:"2026-12-31T10:41:20.658Z",digest:"f8ae0d42119b1b177c3695fd115ab12cd0632bd2d28941dc88f6078fd673c17e",
    amenities:{gym:"Treningssenteret I september 2017 åpnet vi stolt dørene til et fullverdig treningssenter i Ballangen Flerbrukshall.Treningssenteret ligger i 2 egt, til høyre."},
  },
  { sectionId:"no-kjenn-folkebad",
    website:"https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/kjenn-folkebad/",
    destination:["Kjenn folkebad","Lørenskog kommune","3222","Kjenn folkebad","Hasselveien 4, 1470 Lørenskog","indoor",true],
    url:"https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/kjenn-folkebad/fasiliteter/",
    checkedAt:"2026-12-31T10:41:21.349Z",digest:"6e796f17119974d6f89e12333b14c3bf523b783073647b0cf7365243ab7b5d34",
    // The existing café filter includes operator-run kiosks selling food or
    // refreshments; this small kiosk is not a full restaurant.
    amenities:{cafe:"I kiosken kan du få kjøpt varm drikke og mineralvann. Vi har et lite utvalg av kioskvarer"},
  },
  { sectionId:"no-nesodden-folkebad",
    destination:["Nesodden folkebad","Nesodden kommune","3212","Nesodden folkebad","Bjørnemyrveien 11, 1453 Bjørnemyr","indoor",false],
    url:"https://nesodden.friskus.com/events/2a14f6c6-f27c-466a-8043-37bf2d5416e4",
    checkedAt:"2026-12-31T10:32:05.408Z",digest:"664f5c15ce21e09a05d527c43087641ab8c8a4279aee57091ac5d95fd3e97c7d",
    amenities:{sauna:"Badstuen er tilgjengelig og vi har utlån av badebriller."},
    note:"Bruk inngangen i bygg H, forbi helikopterplassen. Adgang gjennom sykehusbygget er kun for badegjester med funksjonsnedsettelse. Låsbare skap og utlån av badebriller. Betal i kassen ved ankomst med norsk bankkort, Vipps eller kontant; kredittkort og utenlandske kort godtas ikke.",
    visitProof:"Du må benytte inngangen i bygg H (forbi helikopterplassen). Adgang gjennom sykehusbygget er kun tillatt for funksjonshemmede badegjester." },
  { sectionId:"no-enebakk-folkebad",
    destination:["Enebakk folkebad","Enebakk kommune","3220","Enebakk folkebad","Lotterudveien 4, 1912 Kirkebygda","indoor",false],
    url:"https://www.enebakk.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-friluftsliv/idrettshaller-og-bad/folkebadet/",
    checkedAt:"2026-12-31T10:27:48.661Z",digest:"907a1877b438fd5ad70c0177d92d223595fce56a32160ff427d474148df12016",
    note:"Barn under 10 år må ha følge av voksen på kommunalt folkebad, barn til og med 14 år på lørdag. Ta med hengelås og badebleie for barn under tre år. Hopping og stuping fra kanten er forbudt. Ved stor pågang kan badetiden reduseres til én time.",
    visitProof:"Barn under 10 år må ha følge av en voksen." },
  { sectionId:"no-skiptvet-folkebad",
    destination:["Skiptvet folkebad","Skiptvet kommune","3116","Skiptvet folkebad","Sundåsveien 9, 1816 Skiptvet","indoor",false],
    url:"https://www.skiptvet.kommune.no/tjenester/kultur-fritid-og-folkehelse/folkebadet",
    checkedAt:"2026-12-31T10:27:49.430Z",digest:"0102072b529e697b6586b68a8c6f665772d35b8367186449bad5beafa3b65cd6",
    amenities:{sauna:"Tilbudet innebærer også badstue."},
    note:"Barn under 12 år må ha følge med foresatte, og barn under 2 år må bruke godkjent svømmebleie. Egne tider for kvinner, menn og rolig bading.",
    visitProof:"Barn under 12 år har bare tilgang til svømmehallen ifølge med foresatte" },
  {
    sectionId: "no-hotel-norge-pool-spa",
    destination: ["Hotel Norge The Pool & Spa","Hotel Norge by Scandic","4601","Hotel Norge The Pool & Spa","Nedre Ole Bulls plass 4, 5012 Bergen","indoor",false],
    url: "https://www.scandichotels.com/en/hotels/hotel-norge-by-scandic/the-pool-spa",
    checkedAt: "2026-12-31T09:38:00.000Z",
    digest: "c97911874450efbe4c1f4a209efe1a2ba257325fc3ff8730cb67215ab66bd05e",
    amenities: { babysim: "Lower age limit: 5 years" },
    absent: ["babysim"],
  },
  {
    sectionId: "no-riviera-pool-wellness",
    website: "https://hotelriviera.no/en/day-spa",
    destination: ["Riviera Pool & Wellness","Hotel Riviera","3103","Riviera Pool & Wellness","Bernt Ankers gate 2, 1534 Moss","mixed",true],
    url: "https://hotelriviera.no/en/terms-and-conditions",
    checkedAt: "2026-12-31T09:38:00.000Z",
    digest: "63518c5498b21372734bdd972233eed47415a94853e3ad0bccd296bcce827972",
    amenities: { babysim: "Pool & Wellness: Our spa is available for persons aged 18 and over." },
    absent: ["babysim"],
  },
  {
    sectionId: "no-sola-strand-spa",
    destination: ["Sola Strand Spa","Sola Strand Hotel","1124","Sola Strand Spa","Axel Lunds veg 27, 4055 Sola","indoor",false],
    url: "https://www.solastrandhotel.no/sola-strand-spa",
    checkedAt: "2026-12-31T09:38:00.000Z",
    digest: "6ff3b4044ba6fe06318fd59d83ac3fd5047edf661deb7a6ef08c7466e08d879e",
    // This catalogue section is the spa visit without a hotel stay. The
    // separate family-swimming exception is explicitly for overnight guests.
    amenities: { babysim: "Aldersgrense16 år. Familiebading kl. 07:00-11:00. Kun tilgjengelig for boende gjester." },
    absent: ["babysim"],
  },
  {
    sectionId: "no-kippermoen-idrettssenter",
    website: "https://www.fritidivefsn.no/aktivitet/svommehall/",
    destination: ["Kippermoen folkebad","Vefsn kommune","1824","Kippermoen folkebad","Kippermovegen 30, 8661 Mosjøen","indoor",false],
    url: "https://kippermoen.no/artikler/velkommen-til-v%C3%A5re-nyrenoverte-basseng",
    checkedAt: "2026-12-31T09:29:00.000Z",
    digest: "23ec561b4f56c8c41ec8a8d62c9738ccfd19489df7fcdd82c25cd24e29f3223d",
    amenities: {
      sauna: "Besøket kan du runde av med en avslappende stund i våre badstuer.",
      accessible: "Her er det både rullestolrampe og heis som går ned i bassenget.",
    },
  },
  {
    "sectionId": "no-vestkantbadet",
    "destination": [
      "Vestkantbadet",
      "Sommerro",
      "0301",
      "Vestkantbadet",
      "Sommerrogata 1, 0255 Oslo",
      "indoor",
      false
    ],
    "url": "https://www.sommerrohouse.com/vestkantbadet/bath-wellness/",
    "checkedAt": "2026-12-31T06:13:54.442Z",
    "digest": "24f63725004340fa5e52fa77881c2cde13dcf9c86d172eef73aebfc6ac83921a",
    "amenities": {
      "babysim": "Aldersgrensen på Vestkantbadet er 16 år."
    },
    "absent": [
      "babysim"
    ]
  },
  {
    sectionId: "no-leknes-svommehall",
    website: "https://www.vestvagoy.kommune.no/samfunn-og-fritid/fritid-frivillighet/svommehall-lofoten-arena/",
    destination: ["Lofoten Arena svømmehall","Vestvågøy kommune","1860","Lofoten Arena svømmehall","Idrettsgata 56, 8370 Leknes","indoor",false],
    url: "https://www.lofotenarena.com/om-oss",
    checkedAt: "2026-12-31T05:58:00.000Z",
    digest: "1e0cc28d193e0e2115d2949217d38c00234977383cb8f543c498fa74b1180fb0",
    amenities: { hotTub: "babybasseng, jacuzzi, kuldekulp" },
  },
  // The municipality explicitly names all four halls. This is a
  // conditional resident benefit announced for 2027, not a standard
  // zero-price ticket or a guaranteed place in the pool.
  ...[
    ["no-austratt-svommehall","https://austratt.actorsmartbook.no/","Austrått svømmehall","Kjervastadveien 2, 4325 Sandnes, Norge",["Se ledige tider til folkebad hos Sandnes kommune."]],
    ["no-forsand-svommehall","https://svom.no/svommehall/forsand-svommehall","Forsand svømmehall","Espedalsvegen 156, 4110 Forsand",["Sjekk oppdatert publikumsbading før besøket."]],
    ["no-giskehallen-svommehall","https://svom.no/svommehall/giskehallen-svommehall","Giskehallen svømmehall","Jønningheiveien 47, 4316 Sandnes",["Sjekk oppdatert publikumsbading før besøket."]],
    ["no-riska-svommehall","https://svom.no/svommehall/hommersak","Riska svømmehall","Nøtteskjellveien 9, 4310 Hommersåk",["Sjekk oppdatert publikumsbading før besøket."]],
  ].map(([sectionId,website,name,address,priorNotes])=>({
    sectionId,website,destination:[name,"Sandnes kommune","1108",name,address,"indoor",false],
    url:"https://www.sandnes.kommune.no/artikkel/gratis-svoemming-for-grunnskoleelever",
    checkedAt:"2026-12-31T15:44:15.539Z",digest:"8fe9815550b666759867ce50b8446023c128110c1d99edd516322e7249fac2e9",
    visitLinkTitle:"Svømmemillionen 2027 – vilkår og bestilling i Friskus",
    visitProof:"Fra 1. januar 2027 utvides Svømmemillionen til å gjelde alle barn og unge som er bosatt i Sandnes kommune, til og med kalenderåret de fyller 18 år. Én svømmedyktig ledsager får også gratis inngang.",
    supplementalVisit:{priorNotes,proof:"Tilbudet varer så lenge gavepotten rekker (til midlene er brukt opp).",
      note:"Fra 1. januar 2027 kan barn og unge bosatt i Sandnes, til og med kalenderåret de fyller 18 år, og én svømmedyktig ledsager få gratis inngang så lenge gavepotten varer. Reserver gavekort-billett i Friskus og aktiver ved ankomst. Ordinære åpningstider og kapasitet gjelder; reservasjon garanterer ikke plass. Se kommunens side for status."}
  })),
  // The volunteer-run Mulen café is in Forsand kulturhus, confirmed by
  // its 2026 organiser's public school holiday programme naming the same
  // swimming hall and café. The ordinary café is explicitly closed; only
  // a public recurring soup event survives. Do not set café availability.
  {sectionId:"no-forsand-svommehall",website:"https://svom.no/svommehall/forsand-svommehall",
    destination:["Forsand svømmehall","Sandnes kommune","1108","Forsand svømmehall","Espedalsvegen 156, 4110 Forsand","indoor",false],
    url:"https://forsand.frivilligsentral.no/aktivitet?Id=18423",checkedAt:"2027-01-01T11:24:25.484Z",
    digest:"797144bdd4715e46397d81a3ccc900ea954b214b5b98891157f2b6ba1bccb844",
    visitLinkTitle:"Kafé Mulen – begrenset tilbud",visitProof:"Kafeen er midlertidig stengt utenom suppeonsdag hver første onsdag i måneden",
    supplementalVisit:{proof:"Kafeen er midlertidig stengt utenom suppeonsdag hver første onsdag i måneden",
      note:"Forsand Frivilligsentral opplyste 1. januar 2027 at ordinær kafédrift i Mulen på kulturhuset er midlertidig stengt, med suppeonsdag første onsdag i måneden (helligdager utgår). Sjekk aktuell servering direkte; ikke garantert under publikumsbading."}},
  // The completed 2020 project explicitly contains saunas; the
  // municipality's present pay-and-use page also publishes sauna rules.
  { sectionId:"no-austratt-svommehall",website:"https://austratt.actorsmartbook.no/",
    destination:["Austrått svømmehall","Sandnes kommune","1108","Austrått svømmehall","Kjervastadveien 2, 4325 Sandnes, Norge","indoor",false],
    url:"https://www.protan.no/referanseprosjekter-tak/austratt-svommehall/",
    checkedAt:"2026-12-31T16:56:36.498Z",digest:"eccadf2193b1240bd8874bebebcbeb7e7a4bee6728bade479614709c22d8eaeb",
    amenities:{sauna:"Svømmehallen rommer konkuransebasseng med internasjonale mål, terapi- og treningsbasseng, samt tilhørende garderober, badstuer og fellesareal."} },
  // This is a separate, named wheelchair-adapted public programme.
  // Do not assume the same assistance at all general bathing sessions.
  { sectionId:"no-austratt-svommehall",website:"https://austratt.actorsmartbook.no/",
    destination:["Austrått svømmehall","Sandnes kommune","1108","Austrått svømmehall","Kjervastadveien 2, 4325 Sandnes, Norge","indoor",false],
    url:"https://www.sandnes.kommune.no/artikkel/Tilrettelagt-fritid",
    checkedAt:"2026-12-31T16:57:02.576Z",digest:"b746f997735a85c0a538b5e7b19999dab9700d929aa72022cc141e7e9dd4cec2",
    amenities:{accessible:"Åpent bassengtilbud er et tilbud i Austrått svømmehall for personer med ulike funksjonsnedsettelser. Tilbudet er tilrettelagt for rullestolbrukere."},
    visitLinkTitle:"Tilrettelagt bassengtilbud for rullestolbrukere – egen billett",visitProof:"Tilbudet er tilrettelagt for rullestolbrukere.",
    supplementalVisit:{proof:"Pga maks antall plasser må gratis billett bookes på linticket.no.",note:"Kommunen tilbyr en egen, rullestoltilrettelagt bassengøkt for personer med funksjonsnedsettelser. Gratisbillett må bestilles, og kapasiteten er begrenset. Sjekk kommunens tilbud for aktuell tid og tilrettelegging, også før ordinært publikumsbad."} },
  // The joint municipal activity page names Eide and Elnesvågen
  // separately. The course is a membership offer, not open drop-in.
  { sectionId:"no-eide-svommehall",website:"https://hustadvika.kommune.no/tjenester/kultur-og-fritid/idrettsanlegg/svommehaller/eide-svommehall/",
    destination:["Eide svømmehall","Eide Helselag","1579","Eide svømmehall","Myravegen 35, 6490 Eide","indoor",false],
    url:"https://hustadvika.kommune.no/tjenester/senior-i-hustadvika/hva-vil-du-fylle-tiden-din-med/trening/svomming/",
    checkedAt:"2026-12-31T15:44:15.701Z",digest:"4bf4363e616dd93579070345d67059550cf230b7f6dce76d028b9cb7fccd523b",
    amenities:{classes:"Er du medlem i Aktiv på dagtid kan du være med på svømming (frisvømming og vanngym) på fredager. Det er mulig å delta på Eide (Eide ungdomsskole) og i Elnesvågen (Fræna ungdomsskole)."},
    visitLinkTitle:"Vanngym – Aktiv på Dagtid medlemskap",visitProof:"Det er mulig å delta på Eide (Eide ungdomsskole) og i Elnesvågen (Fræna ungdomsskole)." },
  {
    sectionId: "no-austevollbadet",
    website: "https://www.austevollbadet.no/",
    destination: ["Austevollbadet","Austevollbadet","4625","Austevollbadet","Prestanesvegen 51, 5392 Storebø","indoor",false],
    digest: "2b5f38a0a0d0e8cc8b4a89d69d2eef66fa53041752c70d85c8448b211e9f139d",
    url: "https://www.austevollbadet.no/kurs-aktivitetar",
    checkedAt: "2026-12-31T01:03:00.000Z",
    amenities: {
      sauna: "I ein aufguss legger ein av våre saunamestarar iskular tilsette eteriske oljer på badstuovnen og heller vatn over.",
      classes: "Vassgym pensjonistar Tysdag 11:45-12:30 Vassgym Tysdag 18:30-19:15",
      babysim: "Baby 1 (3-8 mnd.) Babyar som ikkje har delteke på babysymjing før",
    },
    visitLinkTitle: "Babysymjing, vassgym og Aufguss – påmelding og aktivitetar",
    visitProof: "Påmelding KURS - Austevollbadet, klikk her",
  },
  {
    sectionId: "no-agotnes",
    visitProof: "Alle badegjester må benytte badehette.",
    note: "Alle som bader, må bruke badehette.",
    destination: ["Ågotnes","Ågotnes","4626","Ågotnes","Hamramyra 10, 5363 Ågotnes","indoor",false],
    digest: "c3428ad6529112642c6f67f7a00c9671f903e1db121db1c1458e2ae6780bf352",
    url: "https://www.bvsk.no/publikumssvomming/",
    checkedAt: "2026-12-30T04:22:08.586Z",
  },
  {
    sectionId: "no-ankerskogen-svommehall-og-idrettspark",
    website: "https://www.ankerskogen.no/",
    destination: ["Ankerskogen svømmehall","Ankerskogen svømmehall","3403","Ankerskogen svømmehall","Ankerskogvegen 7, 2319 Hamar","indoor",false],
    digest: "61c0a47fc949d170ebb88d9d9f2aca89caefea5a442263727ccde6f2d7209b77",
    url: "https://www.ankerskogen.no/badeland/",
    checkedAt: "2026-12-30T04:35:03.651Z",
    amenities: {
      hotTub: "eget boblebad hvor hele familien kan slappe av",
    },
  },
  {
    sectionId: "no-aquarama",
    website: "https://aquarama.no/badeland",
    destination: ["Aquarama","Aquarama","4204","Aquarama","Tangen 8, 4608 Kristiansand","indoor",false],
    digest: "017293a8abfdbcf1f3fe6e8cb040cfd7719ff70ba3c59cdc9830badf42fc1e90",
    url: "https://aquarama.no/fasilitet/velvaere",
    checkedAt: "2026-12-30T06:03:33.744Z",
    amenities: {
      hotTub: "4. stampe (Boblebad) Grader: 38",
    },
  },
  {
    sectionId: "no-aquarama",
    website: "https://aquarama.no/badeland",
    destination: ["Aquarama","Aquarama","4204","Aquarama","Tangen 8, 4608 Kristiansand","indoor",false],
    digest: "040a5c01365958b16d059c4ccb8f48f21ab4a23ef53fdb5a3ffe927b78666c97",
    url: "https://aquarama.no/nyhet/besoker-du-aquarama-med-rullestol",
    checkedAt: "2026-12-30T07:25:41.791Z",
    amenities: {
      accessible: "Aquarama er et tilgjengelig badeanlegg i Kristiansand med HC-garderobe, familiegarderobe og hjelpemidler for rullestolbrukere.",
    },
  },
  {
    sectionId: "no-ardalshallen",
    destination: ["Årdalshallen svømmebasseng","Årdal kommune","4643","Årdalshallen svømmebasseng","Jotunvegen 13","indoor",false],
    digest: "263d84f1854e3f68bdb762d06727e6fde51242a7463ca839d08b559f1c3867ca",
    url: "https://www.ardal.kommune.no/tenester/kultur-idrett-og-fritid/idrett/idrett-og-fritid/idrettsanlegg/basseng/ardalshallen/",
    checkedAt: "2026-12-30T04:22:08.603Z",
    amenities: {
      sauna: "Badstover",
    },
  },
  {
    sectionId: "no-asnes-svommehall",
    visitProof: "Husk at alle inntil fylte 10 år skal ha med seg følge i bassenget.",
    note: "Barn under 10 år må ha følge i bassenget.",
    destination: ["Åsnes svømmehall","Åsnes kommune","3418","Åsnes svømmehall","Skolevegen 11, 2270 Flisa","indoor",false],
    digest: "abab0002fec89f1654fe81e456ee0a22e568b65826dca78eeaa5327642e0ce5b",
    url: "https://www.asnes.kommune.no/tjenester/kultur-idrett-og-fritid/asnes-svommehall/",
    checkedAt: "2026-12-30T04:22:08.724Z",
  },
  {
    sectionId: "no-astveit-svommehall",
    visitProof: "Automatisk døråpner hoveddør. Tilgang til tribunen for forflytningshemmede. Hallen har ikke egen garderobe for forflytningshemmede.",
    previousVisitNote: "Barn under 12 år må ha med en voksen i svømmehallen.",
    note: "Barn under 12 år må ha med en voksen i svømmehallen. Automatisk hoveddør og tilgang til tribunen; ingen egen tilrettelagt garderobe. Adgang ned i bassenget er ikke bekreftet.",
    destination: ["Åstveit svømmehall","Bergen kommune","4601","Åstveit svømmehall","Tertnesveien 31, 5113 Bergen","indoor",false],
    digest: "f08b37276acd334078a63959a3327ee87721a01cb7ac5e213eaeddba04c63cc0",
    url: "https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
    checkedAt: "2026-12-31T18:44:27.471Z",
  },
  {
    sectionId: "no-atlanterhavsbadet",
    website: "https://www.atlanterhavsbadet.no/",
    destination: ["Atlanterhavsbadet","Atlanterhavsbadet","1505","Atlanterhavsbadet","Dalaveien 16, 6511 Kristiandsund","indoor",false],
    digest: "8d77ffd2740bec37496d93eab4e753d0d596f0724b5f5c652908912251f04393",
    url: "https://www.atlanterhavsbadet.no/om-oss/",
    checkedAt: "2026-12-30T04:35:02.363Z",
    amenities: {
      cafe: "Atlanten Cafe har servering både i tørr og våt sone",
    },
  },
  {
    sectionId: "no-atlanterhavsbadet",
    website: "https://www.atlanterhavsbadet.no/",
    destination: ["Atlanterhavsbadet","Atlanterhavsbadet","1505","Atlanterhavsbadet","Dalaveien 16, 6511 Kristiandsund","indoor",false],
    digest: "082c5be5a5ec7ab3749e5621807e3cce9a0de5fd31f6414be0faae7796e54978",
    url: "https://www.atlanterhavsbadet.no/om-oss/garderober/",
    checkedAt: "2026-12-30T06:38:38.473Z",
    amenities: {
      accessible: "Utenfor garderobene for de med spesielle behov har vi rullestoler som kan benyttes i anlegget. I tillegg har vi gått til anskaffelse av en personheis.",
    },
  },
  {
    sectionId: "no-badelandet-i-dyreparken",
    destination: ["Badelandet i Dyreparken","Badelandet i Dyreparken","4204","Badelandet i Dyreparken","Badelandet, Kardemomme By, Kristiansand, Norge","mixed",false],
    digest: "6ecd79ff5b4a8700fd0b035a81b9fb5fcc651cb489dc8d0b7f18ad77a949d8fa",
    url: "https://www.dyreparken.no/badelandet/",
    checkedAt: "2026-12-30T04:22:03.487Z",
    amenities: {
      cafe: "Ved spisestedene i Badelandet finner du et utvalg av mat og drikke",
    },
  },
  {
    sectionId: "no-badelandet-i-dyreparken",
    website: "https://www.dyreparken.no/badelandet/",
    destination: ["Badelandet i Dyreparken","Badelandet i Dyreparken","4204","Badelandet i Dyreparken","Badelandet, Kardemomme By, Kristiansand, Norge","mixed",false],
    digest: "e74889910e3492670f822689745c5c348bec8dac3d4a4f6e8c934d10937fce73",
    url: "https://www.dyreparken.no/mat-og-drikkehelg/",
    checkedAt: "2026-12-30T06:03:04.937Z",
    amenities: {
      sauna: "Kjenn kontrasten mellom et forfriskende bad og varmen i badstua i Badelandet.",
    },
  },
  {
    sectionId: "no-bakkenteigen-svommehall",
    destination: ["Bakkenteigen Svømmehall","Bakkenteigen Svømmehall","3901","Bakkenteigen Svømmehall","Raveien 201","indoor",false],
    digest: "24a4342b8d18f0f7b9f9ff2251e5f8c580f7bd2a11d4ca2a2068ab6549ea9dc5",
    url: "https://www.ssn.no/trening/vestfold/studentidrettssenteret-i-vestfold",
    checkedAt: "2026-12-30T04:22:03.620Z",
    amenities: {
      classes: "holder ulike svømmekurs man kan melde seg på.",
    },
  },
  {
    sectionId: "no-barentsbadet",
    visitProof: "I kafeen får du kjøpt varme og kalde drikker",
    note: "Kafeen selger både varm og kald drikke.",
    destination: ["Barentsbadet","Barentshallene KF","5605","Barentsbadet","Presteveien 30, 9900 Kirkenes","indoor",false],
    digest: "b9cbffc6c9d2c0423704e3f8ee0c359539d6afc3b7cb9c7f48ca902cf553dfee",
    url: "https://sor-varanger.kommune.no/tjenester/kommunale-foretak/barentshallene-kf/anlegg-og-haller/barentsbadet/",
    checkedAt: "2026-12-30T04:22:03.708Z",
  },
  {
    sectionId: "no-beitostolen-helsesportsenter",
    visitProof: "Betaling med Vipps til badevakten, eller med kort i resepsjonen ved Beitostølen Helsesportsenter (kvittering fremvises til badevakten).",
    note: "Betal med Vipps til badevakten eller med kort i resepsjonen. Vis kvitteringen til badevakten hvis du betaler i resepsjonen.",
    destination: ["Beitostølen helsesportsenter","Beitostølen helsesportsenter","3453","Beitostølen helsesportsenter","Sentervegen 4, 2953 Beitostølen","indoor",false],
    digest: "b13633508db4974fde05144724492ca481a302517ef364a5ec62df93f4081ac6",
    url: "https://www.bhss.no/utleie/offentlig-bading",
    checkedAt: "2026-12-30T04:22:03.847Z",
    amenities: {
      accessible: "tilrettelagt for personer med funksjonsnedsettelser.",
    },
  },
  {
    sectionId: "no-beitostolen-helsesportsenter",
    website: "https://www.bhss.no/utleie/offentlig-bading",
    destination: ["Beitostølen helsesportsenter","Beitostølen helsesportsenter","3453","Beitostølen helsesportsenter","Sentervegen 4, 2953 Beitostølen","indoor",false],
    digest: "a1c4c1955ed01414dffb8852f34e8b7be47cbab91ee07169f1281264bcb974fe",
    url: "https://www.bhss.no/om-senteret/praktisk-informasjon/",
    checkedAt: "2026-12-30T04:35:07.074Z",
    amenities: {
      gym: "treningsrom, ett treningsbasseng og ett terapibasseng",
    },
  },
  {
    sectionId: "no-bo-sommerland",
    website: "https://www.sommarland.no/",
    visitProof: "Alle gjester under 14 år må derfor ha med en voksen (person over 18 år).",
    note: "Gjester under 14 år må ha med en voksen over 18 år.",
    destination: ["Bø Sommarland","Bø Sommarland","4020","Bø Sommarland","Bø Sommarland, Steintjønnvegen, Bø, Norge","outdoor",false],
    digest: "5ce361bb04377f276ffb5cb9e6bf529d61a5f694bae30d913467837f1862af8f",
    url: "https://www.sommarland.no/priser-og-apningstider/priser",
    checkedAt: "2026-12-30T04:23:28.033Z",
  },
  {
    sectionId: "no-bo-sommerland",
    website: "https://www.sommarland.no/",
    destination: ["Bø Sommarland","Bø Sommarland","4020","Bø Sommarland","Bø Sommarland, Steintjønnvegen, Bø, Norge","outdoor",false],
    digest: "62aa58a5688cfea39ed66dcf038f0f7c1783fea8dd3973c984d8510056665f50",
    url: "https://www.sommarland.no/planlegg-besoket-/universell-utforming",
    checkedAt: "2026-12-30T04:35:04.241Z",
    amenities: {
      accessible: "HC-toalett og garderobe Vi har både toaletter og garderober som er tilrettelagt for mennesker med funksjonsnedsettelser.",
    },
  },
  {
    sectionId: "no-bolgen-badebyen-drobak",
    website: "https://bolgenbad.no/",
    url: "https://bolgenbad.no/bolgen-bad/",
    checkedAt: "2026-12-30T04:22:45.287Z",
    amenities: {
      relaxArea: "Badet har behagelige velværeområder",
    },
  },
  {
    sectionId: "no-brattvag-svommehall",
    destination: ["Brattvåg svømmehall","Brattvåg Svømmeklubb","1508","Brattvåg svømmehall","Dalevegen, 6270 Brattvåg","indoor",false],
    digest: "0bb11fea120078849de002e846d22a98979352c133986b94dad95d3a329c039f",
    url: "https://bra-svom.com/",
    checkedAt: "2026-12-31T03:42:00.000Z",
    withdraw: { sauna: { checkedAt: "2026-12-30T04:22:03.933Z", proof: "Som en ekstra fordel til våre medlemmer har vi også badstuer tilgjengelig" } },
  },
  {
    sectionId: "no-brattvag-svommehall",
    website: "https://bra-svom.com/",
    destination: ["Brattvåg svømmehall","Brattvåg Svømmeklubb","1508","Brattvåg svømmehall","Dalevegen, 6270 Brattvåg","indoor",false],
    url: "https://bra-svom.com/onsdag",
    checkedAt: "2026-12-31T03:42:00.000Z",
    digest: "09671e1e67fef0f6ec2fa3c5c06d216c43776aa12be1ec86ea9435c6f1bd3fb9",
    amenities: { cafe: "BSK kiosken er åpen" },
    visitLinkTitle: "Familiebading og aldersregler",
    visitProof: "Born under 12 år må ha med ein vaksen",
  },
  {
    sectionId: "no-brattvag-svommehall",
    website: "https://bra-svom.com/",
    destination: ["Brattvåg svømmehall","Brattvåg Svømmeklubb","1508","Brattvåg svømmehall","Dalevegen, 6270 Brattvåg","indoor",false],
    url: "https://bra-svom.com/fredager",
    checkedAt: "2026-12-31T03:42:00.000Z",
    digest: "e7a1323f69d3ce608ce974ee75ae94a6f882dc6f384015de9e4055e5fe575bab",
    visitLinkTitle: "Voksensvøm: 18 år, bane 1–4",
    visitProof: "Voksensvøm/sponsor (Bane 1-4) Aldersgrense 18 år",
  },
  {
    sectionId: "no-britannia-spa",
    destination: ["Britannia Spa","Britannia Hotel","5001","Britannia Spa","Dronningens gate 5, 7011 Trondheim","indoor",false],
    digest: "76afc2ad59e499fb1fd677d420853582f9f88677287f790916eb44f578eb0d34",
    url: "https://britannia.no/en/spa/spa",
    checkedAt: "2026-12-30T04:22:03.937Z",
    amenities: {
      sauna: "Reception, saunas and pool",
    },
  },
  {
    sectionId: "no-britannia-spa",
    website: "https://britannia.no/en/spa/spa",
    destination: ["Britannia Spa","Britannia Hotel","5001","Britannia Spa","Dronningens gate 5, 7011 Trondheim","indoor",false],
    digest: "a232539d45d991b371743adbb77186b359e9e5e6d9170d2c8c9782663d4054bf",
    url: "https://britannia.no/en/spa/fitness",
    checkedAt: "2026-12-30T04:35:06.157Z",
    amenities: {
      gym: "Welcome to Britannia Fitness. Our training room features carefully selected, modern equipment for both strength and conditioning",
    },
  },
  {
    sectionId: "no-britannia-spa",
    website: "https://britannia.no/en/spa/spa",
    destination: ["Britannia Spa","Britannia Hotel","5001","Britannia Spa","Dronningens gate 5, 7011 Trondheim","indoor",false],
    digest: "44e51bbd92c4df8e7a7d4a67fddbec00f7acb2d0d6efdd9e1301f5fd49caeb7d",
    url: "https://britannia.no/en/collector/britannia-spa-a-wellness-experience-in-trondheim",
    checkedAt: "2026-12-30T08:08:04.387Z",
    amenities: {
      relaxArea: "a cold plunge pool, six private treatment rooms and relaxing lounge areas.",
    },
  },
  {
    sectionId: "no-bybadet",
    website: "https://bybadet.no/",
    destination: ["Bybadet","Bybadet","1508","Bybadet","Parkgata 11B, 6003 Ålesund","indoor",false],
    digest: "1f5e1468e6f47d419e27ec54b6dd418d2dc168b6713e0e728a7fbb2cdbe9a5f5",
    url: "https://bybadet.no/tilrettelegging",
    checkedAt: "2026-12-30T04:34:24.235Z",
    amenities: {
      accessible: "Vi har to flexigarderober (HC-tilrettelagt) som er for de med funksjons- eller bevegelseshemning",
    },
  },
  {
    sectionId: "no-bybadet",
    website: "https://bybadet.no/",
    destination: ["Bybadet","Bybadet","1508","Bybadet","Parkgata 11B, 6003 Ålesund","indoor",false],
    digest: "359485a5013d47aefc8b56ca9a5a05c4243c907f64d5952bbde8b65254a54dbc",
    url: "https://bybadet.no/fasiliteter",
    checkedAt: "2026-12-30T04:34:25.957Z",
    amenities: {
      sauna: "Vi har to badstuer ute i anlegget",
    },
  },
  {
    sectionId: "no-bybadet",
    website: "https://bybadet.no/",
    visitProof: "Enkeltbilletter Kjøpes i resepsjonen eller billettautomat ved ankomst.",
    note: "Kjøp enkeltbillett i resepsjonen eller i automaten ved ankomst.",
    destination: ["Bybadet","Bybadet","1508","Bybadet","Parkgata 11B, 6003 Ålesund","indoor",false],
    digest: "08b85030aa86cb090f1fccdad5be6a389aa3bedb657106ba69c8b28b33ad6ca1",
    url: "https://bybadet.no/priser",
    checkedAt: "2026-12-30T04:55:46.728Z",
  },
  {
    sectionId: "no-dampsaga-bad-gym",
    destination: ["Dampsaga Bad & Gym","Dampsaga Bad & Gym","5006","Dampsaga Bad & Gym","Sagmesterveien 2B, 7725 Steinkjer","indoor",false],
    digest: "878015407170cb4ee1364932afcac053647b400a6c95ae9209572fcffe9ab880",
    url: "https://dampsaga-bad.no/",
    checkedAt: "2026-12-30T04:22:04.122Z",
    amenities: {
      gym: "Dampen Helse • Gym Kombimedlemskap med trening, bad og spa",
    },
  },
  {
    sectionId: "no-dampsaga-bad-gym",
    website: "https://dampsaga-bad.no/",
    destination: ["Dampsaga Bad & Gym","Dampsaga Bad & Gym","5006","Dampsaga Bad & Gym","Sagmesterveien 2B, 7725 Steinkjer","indoor",false],
    digest: "47cc7b764e9c0ebe8d8a9d1da80e83358c212919329cfda816a9b54b84406d06",
    url: "https://dampsaga-bad.no/vare-bassenger",
    checkedAt: "2026-12-30T04:35:07.585Z",
    amenities: {
      babysim: "Benyttes til svømmekurs, babysvømming og vanngymnastikk.",
    },
  },
  {
    sectionId: "no-dampsaga-bad-gym",
    website: "https://dampsaga-bad.no/",
    destination: ["Dampsaga Bad & Gym","Dampsaga Bad & Gym","5006","Dampsaga Bad & Gym","Sagmesterveien 2B, 7725 Steinkjer","indoor",false],
    digest: "b44f63ded9f3e8b435d4f5b5b7b6bb9a7eb4a86dd3e7a6396889a10ab26c0da9",
    url: "https://badelandene.no/badeland/dampsaga-bad-gym/",
    checkedAt: "2026-12-30T04:55:19.020Z",
    amenities: {
      relaxArea: "Dampsaga er et anlegg for hele familien, med bassenger, sklier, trimrom og velværeavdeling.",
    },
  },
  {
    sectionId: "no-drammensbadet",
    website: "https://drammensbadet.no/",
    absent: ["cafe"],
    destination: ["Drammensbadet","Drammensbadet","3301","Drammensbadet","Danvikgata 40, 3045 Drammen","mixed",false],
    digest: "1f52215d3924bf1aebc70a7083f529f9b7fd08a6bb0110a72081f393fad9a314",
    url: "https://drammensbadet.no/apningstider/",
    checkedAt: "2026-12-30T04:22:53.767Z",
    amenities: {
      cafe: "Kaféen er permantent stengt fra 05.01.",
    },
  },
  {
    sectionId: "no-dysjaland-svommehall",
    destination: ["Dysjaland svømmehall","Sola kommune","1124","Dysjaland svømmehall","Tjeltavegen 3, 4054 Tjelta","indoor",false],
    digest: "421e2f9079802d4966ca1b76500c3e4f58b2257ab01ad2a29743d63978f14e94",
    url: "https://www.sola.kommune.no/kultur-fritid-og-idrett/idrettsanlegg-og-lokaler/svommehaller/dysjalandshallen/",
    checkedAt: "2026-12-30T04:21:30.983Z",
    amenities: {
      sauna: "Kroppen (uten badetøy) skal vaskes med såpe og vann før du går i basseng og badstu.",
    },
  },
  {
    sectionId: "no-eid-svommehall",
    visitProof: "Svømmehallen er open i skulane sin haust- og vinterferie, men stengt i skulane sin jule- og påskeferie.",
    note: "Hallen held ope i haust- og vinterferien og er stengd i skulane sin jule- og påskeferie.",
    destination: ["Eid Svømmehall","Stad kommune","4649","Eid Svømmehall","Skulevegen 89, 6770 Nordfjordeid, Norge","indoor",false],
    digest: "5457736289179b6d37cfd2798fd87c9e53905a9291edb81f4d44acf2e9b049f9",
    url: "https://www.stad.kommune.no/tenester/kultur-idrett-og-fritid/svommehall/",
    checkedAt: "2026-12-30T04:22:04.259Z",
  },
  {
    sectionId: "no-eknes-svommehall",
    destination: ["Eknes svømmehall","Eknes svømmehall","3301","Eknes svømmehall","Gamle Riksvei 246 B, 3055 Krokstadelva","indoor",false],
    digest: "9e92ad901b96c13351f171d709861a068dce064685e91b2d4b06aab501317041",
    url: "https://drammensbadet.no/eknes-svommehall/",
    checkedAt: "2026-12-30T04:21:45.601Z",
    amenities: {
      gym: "treningssenteret har egne åpningstider",
    },
  },
  {
    sectionId: "no-elverum-svommehall",
    destination: ["Elverum svømmehall","Elverum kommune","3420","Elverum svømmehall","Eivind Torps veg 6, 2408 Elverum","indoor",false],
    digest: "8d630defcd7c2f57c42356bb9b62464825b81fd294ab9013ee00b6a924d87c92",
    url: "https://www.elverum.kommune.no/vare-tjenester/kultur-idrett-og-fritid/svommehallen/",
    checkedAt: "2026-12-30T04:22:04.454Z",
    amenities: {
      accessible: "Svømmehallen har noen få garderober som kan brukes til personer med funksjonsnedsettelse.",
    },
  },
  {
    sectionId: "no-elverum-svommehall",
    website: "https://www.elverum.kommune.no/vare-tjenester/kultur-idrett-og-fritid/svommehallen/",
    destination: ["Elverum svømmehall","Elverum kommune","3420","Elverum svømmehall","Eivind Torps veg 6, 2408 Elverum","indoor",false],
    digest: "ca45350545ea731c2d73e966fa82f38324a26177cdeb3c0a75d05943e1d3d155",
    url: "https://en.visitostnorge.no/listing/elverum-sv%C3%B8mmehall/295203306/",
    checkedAt: "2026-12-30T07:58:20.624Z",
    amenities: {
      gym: "Elverum svømmehall har et svømmebasseng på 12,5 x 25 meter med stupetårn og barnebasseng. I tillegg finnes treningsrom, badstuer",
      sauna: "I tillegg finnes treningsrom, badstuer, gratis trådløst nett",
    },
  },
  {
    sectionId: "no-farris-bad",
    website: "https://farrisbad.no/en/day-packages",
    destination: ["Farris Bad Spa","Farris Bad","3909","Farris Bad Spa","Fritzøe Brygge 2, 3264 Larvik","indoor",true],
    digest: "759f3e0d75d84c4c1a786db1aeb55fbb4d0d4ce906be51feb153d5096769bb03",
    url: "https://farrisbad.no/bassenger-bad",
    checkedAt: "2026-12-30T07:35:13.312Z",
    amenities: {
      hotTub: "Boblebad gir en beroligende massasje med varmt, boblende vann.",
    },
  },
  {
    sectionId: "no-finnoy-svommebasseng",
    website: "https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/finnoy-sentralskule-svommebasseng/",
    visitProof: "Når hallene er åpne kan alle barn opp til og med 16 år, som er bosatt i Stavanger bruke Tastahallen, Hetlandshallen, Kvernevik og Hundvåg svømmehall, Rennesøyhallen og Finnøy svømmebasseng gratis. I tillegg vil også en voksen som følger barnet i svømmehallen komme inn gratis Kvernevik svømmehall Regler for gratis svømming Ordningen gir gratis adgang til barnet og én voksen, som følger barnet i svømmehallene. Tilbudet følger skoleruten, men er i tillegg åpent i skolenes høst- og vinterferie.",
    note: "Barn til og med 16 år som bor i Stavanger, og én voksen som følger barnet, kommer gratis inn i skoleåret og i høst- og vinterferien.",
    destination: ["Finnøy svømmebasseng","Stavanger kommune","1103","Finnøy svømmebasseng","Hagabakken 1, 4160 Finnøy","indoor",false],
    digest: "7ddd310181cc44100578a378b2deb3ad66fb19b6927148c247ec718de1817434",
    url: "https://www.stavanger.kommune.no/gratissvomming",
    checkedAt: "2026-12-30T04:58:00.631Z",
  },
  { sectionId:"no-finnoy-svommebasseng",
    destination:["Finnøy svømmebasseng","Stavanger kommune","1103","Finnøy svømmebasseng","Hagabakken 1, 4160 Finnøy","indoor",false],
    url:"https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/finnoy-sentralskule-svommebasseng/",
    checkedAt:"2026-12-31T20:51:08.408Z",digest:"e9986a35cb7a2aa78689df7fef1f69a937a3bcc6b2187cd45a4a2c0a75ef2e4f",
    supplementalVisit:{prior:{url:"https://www.stavanger.kommune.no/gratissvomming",checkedAt:"2026-12-30T04:58:00.631Z"},
      priorNotes:["Barn til og med 16 år som bor i Stavanger, og én voksen som følger barnet, kommer gratis inn i skoleåret og i høst- og vinterferien."],
      proof:"12,5 X 10 meters basseng med dybde på 0,9-1,5 meter Temperatur 28 grader 2 garderober med felles badstue og 1 HC garderobe Rullestol til basseng og bassengheis",
      note:"Basseng på 12,5 × 10 m, dybde 0,9–1,5 m. Tilrettelagt garderobe, bassengrullestol og bassengheis. Betal med kontanter eller Vipps."} },
  {
    sectionId: "no-fordehuset-svommehall",
    visitProof: "Dei som har årskort/sesongkort eller klippekort kan registrere seg på nett ved å velge \"Sesongkort billett\" eller \"Klippekort billett\".",
    note: "Har du årskort, sesongkort eller klippekort, kan du registrere besøket på nett. Vel «Sesongkort billett» eller «Klippekort billett».",
    destination: ["Førdehuset svømmehall","Førdehuset svømmehall","4647","Førdehuset svømmehall","Angedalsvegen 5","indoor",false],
    digest: "de9a6bcb82545e70f577eca5a9a30367d95f7a2a215724bc239d34634e0ebffa",
    url: "https://fordehuset.no/symjehallen",
    checkedAt: "2026-12-30T04:22:04.726Z",
  },
  {
    sectionId: "no-frolandia-bad",
    website: "https://www.froland.kommune.no/frolandia/",
    destination: ["Frolandia bad","Froland kommune","4214","Frolandia bad","Jomåsveien 33, 4820 Froland","indoor",false],
    digest: "262a7424daba040169c844e39194e8a456f91c2748a85bfc92ab5259bb012fb5",
    url: "https://www.froland.kommune.no/frolandia/bad/apningstider/",
    checkedAt: "2026-12-30T04:22:12.233Z",
    amenities: {
      sauna: "Badstue åpent.",
    },
  },
  {
    sectionId: "no-fron-badeland",
    destination: ["Fron Badeland","Fron Badeland","3438","Fron Badeland","Glasmestermoen 10, 2647 Sør-Fron","indoor",false],
    digest: "9206a218b0549d48e88ad2ab331562aae6c03a1186d6826cee63a17ca93a5a1c",
    url: "https://fronbadeland.no/",
    checkedAt: "2026-12-30T04:22:04.671Z",
    amenities: {
      classes: "I perioder tilbyr vi babysvømming og bassengtrening",
    },
  },
  {
    sectionId: "no-fron-badeland",
    website: "https://fronbadeland.no/",
    destination: ["Fron Badeland","Fron Badeland","3438","Fron Badeland","Glasmestermoen 10, 2647 Sør-Fron","indoor",false],
    digest: "5362271fcc7e877dec97fb07e6bd676d69082d40406cb89ffd3014cfb3bd303a",
    url: "https://fronbadeland.no/badeanlegg/",
    checkedAt: "2026-12-30T04:34:23.718Z",
    amenities: {
      sauna: "Tørrbadstue",
      hotTub: "Nyt et varmt og godt boblebad",
      accessible: "terapibasseng med rullestolrampe",
    },
  },
  {
    sectionId: "no-fron-badeland",
    website: "https://fronbadeland.no/",
    visitProof: "Barn under 12 år må være i følge med en voksen.",
    note: "Barn under 12 år må ha med en voksen.",
    destination: ["Fron Badeland","Fron Badeland","3438","Fron Badeland","Glasmestermoen 10, 2647 Sør-Fron","indoor",false],
    digest: "f340956b853f9ef296e8fbc08598ef037536c6e0cd0c288b8b7e37b82b6dafa2",
    url: "https://fronbadeland.no/praktisk-info/",
    checkedAt: "2026-12-30T04:34:25.340Z",
  },
  {
    sectionId: "no-fyri-pool-club",
    destination: ["Fýri Pool Club","Fýri Resort","3326","Fýri Pool Club","Totteskogen 55, 3560 Hemsedal","mixed",true],
    digest: "2afe2b2b91bfaf9e1659b5d4063cd4fac305023a72bf20836ecf463990970f8f",
    url: "https://fyrinorway.com/pool-club/",
    checkedAt: "2026-12-30T04:22:04.721Z",
    amenities: {
      cafe: "Breakfast & Pool Club Ease into the day with a mountain-view breakfast at Restaurant Liv",
    },
  },
  {
    sectionId: "no-gamlingen",
    visitProof: "Alle barn under ti år skal ha en voksen svømmedyktig med seg i bassenget. Om den voksne går ut av bassenget, må barna opp av vannet frem til den voksne er tilbake i bassenget.",
    note: "Barn under 10 år må ha en svømmedyktig voksen med i bassenget. Går den voksne opp, må barna også opp.",
    destination: ["Gamlingen","Stavanger kommune","1103","Gamlingen","Mosvangen 18, 4021 Stavanger","outdoor",false],
    digest: "1f6335f132031bd4cd1a6caa2e939c6bccd02bbe464fef8fb821b32ca3a94484",
    url: "https://www.stavanger.kommune.no/gamlingen/",
    checkedAt: "2026-12-30T04:21:12.458Z",
  },
  {
    sectionId: "no-garnes",
    visitProof: "Vi starter opp med publikumsbading i Garnes svømmehall! Dette er et samarbeid mellom Bergen kommune og Arna svømme- og livredningsklubb. For å kjøpe billett må du scanne QR-koden som er tilgjengelig i svømmehallen.",
    note: "Skann QR-koden i svømmehallen for å kjøpe billett.",
    destination: ["Garnes svømmehall","Bergen kommune","4601","Garnes svømmehall","Garnesstølen 63","indoor",false],
    digest: "f08b37276acd334078a63959a3327ee87721a01cb7ac5e213eaeddba04c63cc0",
    url: "https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
    checkedAt: "2026-12-30T04:22:04.732Z",
  },
  {
    "sectionId": "no-as-svommehall",
    "destination": [
      "Ås svømmehall",
      "Ås kommune",
      "3218",
      "Ås svømmehall",
      "Langbakken 45, 1434 Ås",
      "indoor",
      false
    ],
    "url": "https://www.as.kommune.no/tjenester/idrett-og-folkehelse/as-svommehall",
    "checkedAt": "2026-12-31T10:15:00.000Z",
    "digest": "73ea59e9a200fa60105b5b926069ef0ab36c93d693d09b0d047595d23bf8905a",
    "amenities": {
      "accessible": "HC heis i basseng og HC garderober",
      "sauna": "Badstu",
      "classes": "Det er organisert varmtvannstrening i Ås svømmehall."
    }
  },
  {
    "sectionId": "no-nordby-svommehall",
    "destination": [
      "Nordby svømmehall",
      "Ås kommune",
      "3218",
      "Nordby svømmehall",
      "Emily Kirkeruds vei 6, 1407 Vinterbro",
      "indoor",
      false
    ],
    "url": "https://www.as.kommune.no/tjenester/idrett-og-folkehelse/nordby-svommehall",
    "checkedAt": "2026-12-31T10:15:00.000Z",
    "digest": "7110d8c1d4e229740aa1e354a4823ac1b8a7685c8e325dde64dbd4d89d849c3d",
    "amenities": {
      "sauna": "Dybde basseng: 1-2 meter Badstu"
    }
  },
  {
    "sectionId": "no-stampen-terapibasseng",
    "destination": [
      "Stampen terapibasseng",
      "Hå kommune",
      "1119",
      "Stampen terapibasseng",
      "Lyngvegen 14, 4365 Nærbø",
      "indoor",
      true
    ],
    "url": "https://www.ha.no/kultur-og-fritid/fritid/symjehallar/stampen-terapibasseng/",
    "checkedAt": "2026-12-31T10:15:00.000Z",
    "digest": "ab1662e49a316b3ced91f31a0b4f287a6d809a181ec384e2ba9b60b69ebecfdb",
    "amenities": {
      "sauna": "Stampen har eit terapibasseng, eit boblebad og ei badstove.",
      "hotTub": "Boblebadet held 38 grader",
      "babysim": "Babysymjing og gravidbading Ta kontakt med Aktiv fysioterapi som leiger bassengtid i Stampen."
    }
  },
  {
    sectionId:"no-haraldshallen-svommehall",
    destination:["Haraldshallen svømmehall","Haugesund kommune","1106","Haraldshallen svømmehall","Hanne Hauglands veg 8, 5519 Haugesund","indoor",false],
    url:"https://www.haugesund.kommune.no/kultur-og-fritid/fritid/svommehall/",
    checkedAt:"2026-12-31T10:10:00.000Z",
    digest:"184710d973c0694d2d952ccdfb42c4cdbaeb1f71165fcafa9e7b645c4595b3f6",
    amenities:{sauna:"Badstue (badstue i herregarderoben er ikke i drift)",divingTower:"3m stupetårn"},
  },
  {
    sectionId:"no-fjord-line-hallen",
    website:"https://www.eigersund.kommune.no/organisasjon/tekniske-tjenester/svommehaller",
    destination:["Fjord Line-hallen","Eigersund kommune","1101","Fjord Line-hallen","Sjukehusveien 26, 4373 Egersund","indoor",false],
    url:"https://www.godeidrettsanlegg.no/forbildeanlegg/fjordline-hallen",
    checkedAt:"2026-12-31T10:10:00.000Z",
    digest:"000eb06fcbd45f1686b2a7ad1a86e1a18dc0d55eb5a690e98744d816fa2c1bea",
    amenities:{accessible:"Universell utforming i hele bygget Fire garderober, HC-garderobe og instruktørgarderobe",sauna:"Badstuer"},
  },
  {
    sectionId:"no-fjord-line-hallen",
    website:"https://www.eigersund.kommune.no/organisasjon/tekniske-tjenester/svommehaller",
    destination:["Fjord Line-hallen","Eigersund kommune","1101","Fjord Line-hallen","Sjukehusveien 26, 4373 Egersund","indoor",false],
    url:"https://egersundsvommeklubb.no/svommekurs/aquagym/",
    checkedAt:"2026-12-31T10:10:00.000Z",
    digest:"9b829610e11e993fac93457a77550c2291ade3a33ccfc83ccd228734858cb323",
    amenities:{classes:"Hvor: Fjord Line hallen (Opplæringsbassenget) - Sjukehusveien 26, 4373 Egersund"},
  },
  {
    sectionId:"no-fjord-line-hallen",
    website:"https://www.eigersund.kommune.no/organisasjon/tekniske-tjenester/svommehaller",
    destination:["Fjord Line-hallen","Eigersund kommune","1101","Fjord Line-hallen","Sjukehusveien 26, 4373 Egersund","indoor",false],
    url:"https://fjordlinehallen.no/apningstider-i-fjord-line-hallen/",
    checkedAt:"2026-12-31T10:10:00.000Z",
    digest:"d4dcd89043feef1f90f5300b473ecc1502414aaa3b180756f4bb9f3955d49788",
    amenities:{babysim:"Egersund svømmeklubb har et bredt tilbud for alle – fra babyer og barn til ungdom, voksne og pensjonister."},
  },
  {
    sectionId:"no-kongsberg-svommehall",
    destination:["Kongsberg svømmehall","Kongsberg kommune","3303","Kongsberg svømmehall","Glabak 14, 3611 Kongsberg","indoor",false],
    url:"https://kongsberg.kommune.no/artikkel/idretts--og-svoemmehall",
    checkedAt:"2026-12-31T10:10:00.000Z",
    digest:"266722a55e480d59d876aa3024c99dae89389835db4b4d931732bd7a51b2d227",
    amenities:{sauna:"I tilknytning til begge garderobene er det badstuer som er tilgjengelige når det er publikumsåpent i bassenget.",classes:"Digital vanntrim Hydrohex forvandler svømmebassenget til et virtuelt vanntreningstudio:"},
  },
  {
    sectionId: "no-grevlingen-svommehall",
    destination: ["Grevlingen svømmehall ","Vestby kommune","3216","Grevlingen svømmehall ","Sonsveien 53, 1555 Son","indoor",false],
    url: "https://www.vestby.kommune.no/tjenester/kultur-og-idrett/svommehall",
    checkedAt: "2026-12-31T09:59:00.000Z",
    digest: "783955a7a941d7ce4cbd4f76569013099a9ced9f40f26e170779f530f7f00074",
    amenities: { accessible: "Det er tre merkede HC‑parkeringsplasser nær hovedinngangene. Det finnes HC‑toaletter inne i anlegget. Adkomsten til hallflatene er trinnfri, slik at det er enkelt å komme inn i både svømmehallen og flerbrukshallen." },
    visitProof: "Gratis for alle som går i 1., 2. og 3. klasse, i følge med en voksen. Voksenpersonen som følger barnet har også gratis inngang. Gratistilbudet gjelder for 1 time per åpningsdag i de vanlige åpningstidene. Barn under 10 år, må ha tilsyn av foresatte/voksne i hallen. Dersom barna ikke er godt svømmedyktige, må den voksne være i bassenget sammen med barna.",
    previousVisitNote: "En voksen må holde oppsyn med barn under 10 år. Hvis barna ikke svømmer godt, må den voksne være i bassenget sammen med dem.",
    note: "En voksen må holde oppsyn med barn under 10 år. Hvis barna ikke svømmer godt, må den voksne være i bassenget sammen med dem. Gratis folkebad i én time per åpningsdag for elever på 1.–3. trinn i Vestby og en voksen ledsager. Tre HC-parkeringsplasser, HC-toalett og trinnfri adgang til svømmehallen; adgang ned i vannet er ikke bekreftet.",
  },
  {
    // The operator's own interactive Fasiliteter map publishes this
    // changing-room tooltip to visitors. Direct public UI hover confirmed.
    sectionId:"no-grottebadet",website:"https://grottebadet.no/",
    destination:["Grottebadet","Grottebadet","5503","Grottebadet","Håkons gate 7, 9405 Harstad","indoor",false],
    url:"https://grottebadet.no/fasiliteter/",checkedAt:"2027-01-01T08:23:00.000Z",
    digest:"afc909121cde30350ad9f96eca5599a7e805f45f99fb84625e6edebde5c92655",grottebadetAccess:true,
    amenities:{accessible:"Handikapp-garderoben er utstyrt med to dusjer, stelle- og dusjbenk, krakk, håndtak i veggen samt rullestol som kan også benyttes i bassengområdet."},
    amenityGuidance:{accessible:"Tilrettelagte garderober ved både dame- og herregarderoben, med dusjer, stelle-/dusjbenk, krakk og håndtak. Rullestol kan benyttes i bassengområdet. Spør i resepsjonen om adgang; garderoben kan ikke reserveres. Heis ned i vannet er ikke bekreftet."},
    visitProof:"Handikapp-garderoben er utstyrt med to dusjer, stelle- og dusjbenk",visitLinkTitle:"Grottebadet – velg Garderober på fasilitetskartet",
  },
  {
    sectionId: "no-grottebadet",
    website: "https://grottebadet.no/",
    destination: ["Grottebadet","Grottebadet","5503","Grottebadet","Håkons gate 7, 9405 Harstad","indoor",false],
    digest: "3572d9ee01bcbc97da9f0d8d6721d67c96c2501941af2ded568dbcf193969ca0",
    url: "https://feel24.no/treningssentre/treningssenter-harstad/harstad-grottebadet",
    checkedAt: "2026-12-30T23:40:00.000Z",
    amenities: {
      gym: "Med medlemskap på Feel24 Grottebadet får du mer enn bare tilgang til et treningssenter – du får også fri adgang til svømmehallen i Grottebadet!",
    },
    visitLinkTitle: "Feel24 Grottebadet – eget medlemskap",
    visitProof: "Trening og svømming på ett og samme medlemskap",
  },
  {
    sectionId: "no-grottebadet",
    website: "https://grottebadet.no/",
    destination: ["Grottebadet","Grottebadet","5503","Grottebadet","Håkons gate 7, 9405 Harstad","indoor",false],
    digest: "01fd988d31003cf3cf233f30a31b7715bed00b5d5591e2c227ff4a80ae7919e1",
    url: "https://grottebadet.no/priser/",
    checkedAt: "2026-12-30T04:23:26.808Z",
    amenities: {
      sauna: "Badstu/dusj 86,-",
    },
  },
  {
    sectionId: "no-grottebadet",
    website: "https://grottebadet.no/",
    destination: ["Grottebadet","Grottebadet","5503","Grottebadet","Håkons gate 7, 9405 Harstad","indoor",false],
    digest: "47014da531bc86025b2c36f067f2b6adfbb6f33ac47b107f670e7dffddd55121",
    url: "https://grottebadet.no/familie-bading/mat-og-drikke/",
    checkedAt: "2026-12-30T06:03:05.331Z",
    amenities: {
      cafe: "Energigrotta (Matservering) Spis inne i bassenganlegget, eller i kafeen (resepsjonsområdet).",
    },
  },
  {
    sectionId: "no-grottebadet",
    website: "https://grottebadet.no/",
    destination: ["Grottebadet","Grottebadet","5503","Grottebadet","Håkons gate 7, 9405 Harstad","indoor",false],
    digest: "a18abda3e2cef9c37dba5a35863e9e0b52e47e4a34b3b5aa4a203a1507a0372a",
    url: "https://grottebadet.no/familie-bading/aktivitetskalender/",
    checkedAt: "2026-12-30T06:38:15.592Z",
    amenities: {
      divingTower: "Idrettsbassenget har totalt seks baner og ett stupetårn (1, 3 og 5 m).",
    },
  },
  {
    sectionId: "no-grottebadet",
    website: "https://grottebadet.no/",
    destination: ["Grottebadet","Grottebadet","5503","Grottebadet","Håkons gate 7, 9405 Harstad","indoor",false],
    digest: "d375d8dc6e8c3065094827d66929fee19e391b3b5785f998aba82172ec050389",
    url: "https://grottebadet.no/om-oss/",
    checkedAt: "2026-12-30T07:25:41.794Z",
    amenities: {
      hotTub: "Vi har stupetårn og idrettsbasseng for trening og mosjon, terapibasseng og boblebad for de som vil slappe av.",
    },
  },
  {
    sectionId: "no-hardangerbadet",
    website: "https://www.hardangerbadet.no/",
    destination: ["Hardangerbadet","Hardangerbadet","4622","Hardangerbadet","Hardangerfjordvegen 615, 5610 Øystese","indoor",false],
    digest: "83e970715f4c42799b374e955b6f9ca3167cae820c210a4ad65ae9f60e915faf",
    url: "https://www.hardangerbadet.no/om-hardangerbadet/basseng-og-treningsrom/",
    checkedAt: "2026-12-30T04:22:51.858Z",
    amenities: {
      sauna: "Felles sauna med tilgang frå bassengområdet.",
    },
  },
  {
    sectionId: "no-hardangerbadet",
    website: "https://www.hardangerbadet.no/",
    destination: ["Hardangerbadet","Hardangerbadet","4622","Hardangerbadet","Hardangerfjordvegen 615, 5610 Øystese","indoor",false],
    digest: "1a2c4e7d557df2ddde32baafb18afe90f8ab38c2a624308dd77de97e8519e059",
    url: "https://www.hardangerbadet.no/om-hardangerbadet/hardangerbadet-eigedom/",
    checkedAt: "2026-12-30T04:35:06.044Z",
    amenities: {
      cafe: "TreningssenterKafeteriaVisningssenter for laks",
    },
  },
  {
    sectionId: "no-hetlandshallen",
    website: "https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/hetlandshallen/",
    visitProof: "Når hallene er åpne kan alle barn opp til og med 16 år, som er bosatt i Stavanger bruke Tastahallen, Hetlandshallen, Kvernevik og Hundvåg svømmehall, Rennesøyhallen og Finnøy svømmebasseng gratis. I tillegg vil også en voksen som følger barnet i svømmehallen komme inn gratis Kvernevik svømmehall Regler for gratis svømming Ordningen gir gratis adgang til barnet og én voksen, som følger barnet i svømmehallene. Tilbudet følger skoleruten, men er i tillegg åpent i skolenes høst- og vinterferie.",
    note: "Barn til og med 16 år som bor i Stavanger, og én voksen som følger barnet, kommer gratis inn i skoleåret og i høst- og vinterferien.",
    destination: ["Hetlandshallen","Stavanger kommune","1103","Hetlandshallen","Skolevollen 15, 4017, Stavanger, Norge","indoor",false],
    digest: "7ddd310181cc44100578a378b2deb3ad66fb19b6927148c247ec718de1817434",
    url: "https://www.stavanger.kommune.no/gratissvomming",
    checkedAt: "2026-12-30T04:58:00.631Z",
  },
  {
    sectionId: "no-hitrahallen-svommebasseng",
    website: "https://www.hitrahallen.com/svommehall/",
    destination: ["Hitrahallen svømmehall","Hitrahallen","5056","Hitrahallen svømmehall","Fv714 1350, 7240 Hitra","indoor",false],
    digest: "10d7ac84ecb2bf1e5b39ab0d1629651a46e56a40c892d86bd8a50c894a05abfc",
    url: "https://www.hitrahallen.com/treningsstudio/",
    checkedAt: "2026-12-30T06:04:00.951Z",
    amenities: {
      gym: "Vi har både spinningsykler og tredemøller i vårt treningssenter.",
    },
  },
  {
    sectionId: "no-hjeltefjorden-arena-svommehall",
    website: "https://www.oygarden.kommune.no/tjenester/kultur-idrett-og-fritid/fritid/offentleg-bading/",
    destination: ["Hjeltefjorden Arena svømmehall","Øygarden kommune","4626","Hjeltefjorden Arena svømmehall","Ternholmvegen 61","indoor",false],
    digest: "ca9aa6215fdc93310cc9ef7913f24ed59ea65c6861ac26c6315beafec6263da9",
    pdfPage: 18,
    url: "https://www.oygarden.kommune.no/_f/p1/i3a7338b4-c9bf-46c5-ba03-14ba490aa6cb/behovsanalyse-idrettsanlegg-i-oygarden.pdf",
    checkedAt: "2026-12-30T07:58:08.705Z",
    amenities: {
      sauna: "Hjeltefjorden arena og svømmehall Rong v/Øygarden u.skule 25 m basseng stupetårn barnebasseng badstu",
      divingTower: "Hjeltefjorden arena og svømmehall Rong v/Øygarden u.skule 25 m basseng stupetårn",
    },
  },
  {
    sectionId: "no-holmen-svommehall",
    destination: ["Holmen svømmehall","Asker kommune","3203","Holmen svømmehall","Devikveien 6, 1394 Nesbru","indoor",false],
    digest: "c6fbe27755ca0576121a72ef41059f4cfa0a7d3cd0193dce7130e480a055f162",
    url: "https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/",
    checkedAt: "2026-12-30T04:21:46.084Z",
    amenities: {
      babysim: "Kurs for barn og voksne, livredning, babysvømming",
      classes: "Kurs for barn og voksne, livredning, babysvømming",
    },
  },
  {
    sectionId: "no-hundvag-svommehall",
    website: "https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/hundvag-svommehall/",
    visitProof: "Når hallene er åpne kan alle barn opp til og med 16 år, som er bosatt i Stavanger bruke Tastahallen, Hetlandshallen, Kvernevik og Hundvåg svømmehall, Rennesøyhallen og Finnøy svømmebasseng gratis. I tillegg vil også en voksen som følger barnet i svømmehallen komme inn gratis Kvernevik svømmehall Regler for gratis svømming Ordningen gir gratis adgang til barnet og én voksen, som følger barnet i svømmehallene. Tilbudet følger skoleruten, men er i tillegg åpent i skolenes høst- og vinterferie.",
    note: "Barn til og med 16 år som bor i Stavanger, og én voksen som følger barnet, kommer gratis inn i skoleåret og i høst- og vinterferien.",
    destination: ["Hundvåg Svømmehall","Stavanger kommune","1103","Hundvåg Svømmehall","Austbøgeilen 35, 4085 Hundvåg","indoor",false],
    digest: "7ddd310181cc44100578a378b2deb3ad66fb19b6927148c247ec718de1817434",
    url: "https://www.stavanger.kommune.no/gratissvomming",
    checkedAt: "2026-12-30T04:58:00.631Z",
  },
  {
    sectionId: "no-husebybadet",
    destination: ["Husebybadet","Trondheim kommune","5001","Husebybadet","Blisterhaugvegen 13, 7078 Saupstad","indoor",false],
    digest: "b3205981c749fb683984da00cd33ec7028890eca9ca0b02c5b30d3cc1e687940",
    url: "https://www.trondheim.kommune.no/tema/kultur-og-fritid/lokaler/husebybadet/",
    checkedAt: "2026-12-30T04:22:05.394Z",
    amenities: {
      babysim: "Vanngym, babysvømming og morgensvømming",
    },
  },
  {
    sectionId: "no-jessheimbadet",
    website: "https://www.jessheimbadet.no/",
    destination: ["Jessheimbadet","Jessheimbadet","3209","Jessheimbadet","Aktivitetsveien 11, 2050 Jessheim","indoor",false],
    digest: "0ae8579f5cca9af4b441eee894ff75bc7e5f04fe074152d65ae269de13cc3c0f",
    url: "https://www.jessheimbadet.no/faq/",
    checkedAt: "2026-12-30T04:34:27.812Z",
    amenities: {
      accessible: "Ja, vi har 3 stk rullestoler til utlåns. Disse kan også brukes i bassengene.",
    },
  },
  {
    sectionId: "no-jessheimbadet",
    website: "https://www.jessheimbadet.no/",
    destination: ["Jessheimbadet","Jessheimbadet","3209","Jessheimbadet","Aktivitetsveien 11, 2050 Jessheim","indoor",false],
    digest: "228109f61d32dee750f495f40f27b99cba5a3ad4f43c32d664bfc30a6a3f4343",
    url: "https://www.jessheimbadet.no/om-jessheimbadet/",
    checkedAt: "2026-12-30T04:34:31.428Z",
    amenities: {
      sauna: "2 badstuer, boblebad, kafe",
      hotTub: "2 badstuer, boblebad, kafe",
      divingTower: "stupetårn med 1,3 og 5 meter",
      cafe: "2 badstuer, boblebad, kafe",
    },
  },
  {
    sectionId: "no-jessheimbadet",
    website: "https://www.jessheimbadet.no/",
    visitProof: "Gyldig ledsagerbevis må vises ved hvert besøk. Den gratis billetten gjelder for ledsageren, ikke for personen som har ledsagerbeviset.",
    note: "Vis gyldig ledsagerbevis ved hvert besøk. Ledsageren får gratis inngang.",
    destination: ["Jessheimbadet","Jessheimbadet","3209","Jessheimbadet","Aktivitetsveien 11, 2050 Jessheim","indoor",false],
    digest: "3d17f88ec217a5b3474e981dce24d3e662a42042d0cf3e3a7022fa54991b9d9a",
    url: "https://www.jessheimbadet.no/priser/",
    checkedAt: "2026-12-30T04:58:13.982Z",
  },
  {
    sectionId: "no-jorekstad-fritidsbad",
    destination: ["Jorekstad Fritidsbad","Jorekstad Fritidsbad","3405","Jorekstad Fritidsbad","Jørstadmoveien 690, 2625 Fåberg","indoor",false],
    digest: "21e237b13e3d2b52e854f0e54f81c24ee8b6fb852f50171cbd562cb4054cb965",
    url: "https://jorekstad.no/",
    checkedAt: "2026-12-30T04:22:05.441Z",
    amenities: {
      sauna: "Badstue / dampbadstue",
    },
  },
  {
    sectionId: "no-karasjok-svommehall",
    website: "https://www.karasjok.kommune.no/aktuelt/folkebadet-er-stengt-til-hosten-2027.12799.aspx",
    destination: ["Karasjok svømmehall","Karasjok kommune","5610","Karasjok svømmehall","Skuvlaluodda 64, 9730 Karasjok","indoor",false],
    digest: "7a6f080b25e3c6fc115c7f2e31d014c7319b5e80d05ccf16f021c2648a11faf0",
    url: "https://www.karasjok.kommune.no/tjenester/sprak-kultur-idrett-og-fritid/idrett/",
    checkedAt: "2026-12-30T04:24:33.470Z",
    amenities: {
      sauna: "badstue (kun åpne under folkebad/ved leie)",
      accessible: "Løsning på et plan tilrettelagt for bevegelseshemmede med ramper, HC-parkering, HC-toaletter, HC-dusjer, dusjstoler, håndlister m.m.",
    },
  },
  // The actual course provider explicitly identifies babyswimming in
  // Kongsten's small indoor basin. Its waiting list is not a guaranteed place.
  { sectionId:"no-kongstenbadet",website:"https://www.fredrikstad.kommune.no/tjenester/idrett-aktivitet-og-friluftsliv/svoemmehaller/kongstenbadet-svoemmehall/",
    destination:["Kongstenbadet svømmehall","Fredrikstad kommune","3107","Kongstenbadet svømmehall","Torsnesveien 12, 1630 Fredrikstad","indoor",false],
    url:"https://kongstensvommerne.no/klubben/babysvomming-i-kongstenbassenget",
    checkedAt:"2026-12-31T15:33:13.758Z",digest:"1cb827a77338dacf1052feeac8a73ab05a0e7e3caa5500f82ddcd085dfdd061f",
    amenities:{babysim:"Babysvømmingen vil foregå i det lille bassenget i Kongstenbassenget."},
    visitLinkTitle:"Babysvømming – Kongstensvømmerne, sjekk påmelding",visitProof:"Les mer under påmelding. Påmelding via tryggivann." },
  // The sauna operator describes a separate quiet relaxation tower and
  // loungers, not merely the sauna itself.
  { sectionId:"no-meretes-garden-badehus",website:"https://meretesgarden.no/meditasjon-yoga-spa/",
    destination:["Meretes Garden · Gullåna badehus","Meretes Garden","1578","Meretes Garden · Gullåna badehus","Døvingssida 10, 6210 Valldal","indoor",true],
    url:"https://meretesgarden.no/sauna-for-recovery/",checkedAt:"2026-12-31T15:33:15.848Z",digest:"a4db777b8f111aa44eaf79b30d2181559790dbbbd0a662ebc312cc42f6618792",
    amenities:{relaxArea:"Mellom opphald i badstova og utanfor kan ein slappe av i eit kosleg intimt tårn"},
    visitLinkTitle:"Badstove og kvileområde – Meretes Garden",visitProof:"Mellom opphald i badstova og utanfor kan ein slappe av i eit kosleg intimt tårn" },
  {
    sectionId: "no-kongstenbadet",
    destination: ["Kongstenbadet svømmehall","Fredrikstad kommune","3107","Kongstenbadet svømmehall","Torsnesveien 12, 1630 Fredrikstad","indoor",false],
    digest: "067a88d9e388627b4e20a01f0a56dc72903e8e269a517a84dec35876146d02d2",
    url: "https://www.fredrikstad.kommune.no/tjenester/idrett-aktivitet-og-friluftsliv/svoemmehaller/kongstenbadet-svoemmehall/",
    checkedAt: "2026-12-30T04:21:46.102Z",
    amenities: {
      classes: "Plassbestilling: Aquagym og barnebasseng",
    },
  },
  {
    sectionId: "no-kragero-resort-spa",
    destination: ["Kragerø Resort Spa","Kragerø Resort","4014","Kragerø Resort Spa","Stabbestadveien 1, 3788 Stabbestad","indoor",false],
    digest: "d0ee859fe10bf57c5ad9845a17b844723d3f51e6246c24d44ca97c8a21201df3",
    url: "https://www.krageroresort.no/en/spa-2/",
    checkedAt: "2026-12-30T04:22:05.766Z",
    amenities: {
      relaxArea: "Mellom varme bad og rolige hvileområder",
    },
  },
  {
    sectionId: "no-kvernevik-svommehall",
    website: "https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/kvernevik-svommehall/",
    visitProof: "Når hallene er åpne kan alle barn opp til og med 16 år, som er bosatt i Stavanger bruke Tastahallen, Hetlandshallen, Kvernevik og Hundvåg svømmehall, Rennesøyhallen og Finnøy svømmebasseng gratis. I tillegg vil også en voksen som følger barnet i svømmehallen komme inn gratis Kvernevik svømmehall Regler for gratis svømming Ordningen gir gratis adgang til barnet og én voksen, som følger barnet i svømmehallene. Tilbudet følger skoleruten, men er i tillegg åpent i skolenes høst- og vinterferie.",
    note: "Barn til og med 16 år som bor i Stavanger, og én voksen som følger barnet, kommer gratis inn i skoleåret og i høst- og vinterferien.",
    destination: ["Kvernevik svømmehall","Stavanger kommune","1103","Kvernevik svømmehall","Traneveien 14, 4048 Hafrsfjord","indoor",false],
    digest: "7ddd310181cc44100578a378b2deb3ad66fb19b6927148c247ec718de1817434",
    url: "https://www.stavanger.kommune.no/gratissvomming",
    checkedAt: "2026-12-30T04:58:00.631Z",
  },
  {
    sectionId: "no-langhusbadet",
    destination: ["Langhusbadet","Nordre Follo kommune","3207","Langhusbadet","Berghagan 6A","indoor",false],
    digest: "f1675dcd93bd75120086efa2893fc38f2b6ff36f421443ee69a5918c1d14a01d",
    url: "https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/langhus-bad/",
    checkedAt: "2026-12-30T04:21:33.840Z",
    amenities: {
      classes: "SvømmekursSki svømmeklubb",
    },
  },
  {
    sectionId: "no-leknes-svommehall",
    website: "https://www.vestvagoy.kommune.no/samfunn-og-fritid/fritid-frivillighet/svommehall-lofoten-arena/",
    destination: ["Lofoten Arena svømmehall","Vestvågøy kommune","1860","Lofoten Arena svømmehall","Idrettsgata 56, 8370 Leknes","indoor",false],
    digest: "ba2bafa6f200113cb7e92afdc7bf7e6b9cf28df6874b5de45a7514639456448f",
    url: "https://www.lofotenarena.com/apningstider",
    checkedAt: "2026-12-30T04:58:39.897Z",
    amenities: {
      classes: "19:00-20:00 Vannaerobic.",
    },
  },
  {
    sectionId: "no-moa-svommehall",
    website: "https://moasvommehall.no/",
    destination: ["Moa svømmehall","Ålesund kommune","1508","Moa svømmehall","Moavegen 11, 6018 Ålesund","indoor",false],
    digest: "274acc8f990b662cabd09924fcd5ad0534aa067f78caeba24c5d258a1da57602",
    url: "https://moasvommehall.no/fasiliteter/",
    checkedAt: "2026-12-30T23:44:00.000Z",
    amenities: { divingTower: "Stupebasseng: 1m, 3m og 5m. I tillegg har vi sviktbrett på 1m og 3m" },
  },
  {
    sectionId: "no-moa-svommehall",
    destination: ["Moa svømmehall","Ålesund kommune","1508","Moa svømmehall","Moavegen 11, 6018 Ålesund","indoor",false],
    digest: "9d980cb1240b9048acdad2d04ec6b86ba6c2bf84736f1ba0901d7ffae9f3c821",
    url: "https://moasvommehall.no/",
    checkedAt: "2026-12-30T04:22:06.348Z",
    amenities: {
      babysim: "Babysvømming gir kos, nærhet og trygghet i vann.",
    },
  },
  {
    sectionId: "no-moa-svommehall",
    website: "https://moasvommehall.no/",
    destination: ["Moa svømmehall","Ålesund kommune","1508","Moa svømmehall","Moavegen 11, 6018 Ålesund","indoor",false],
    digest: "6d3518ee678f56226c173807bb81d71766992e19676d964eab9549489e786661",
    url: "https://alesund.kommune.no/kultur-idrett-og-fritid/idrett-friluftsliv-og-fysisk-aktivitet/svommehallar/",
    checkedAt: "2026-12-30T04:58:41.410Z",
    amenities: {
      accessible: "varmebasseng med rullestolrampe",
    },
  },
  {
    sectionId: "no-moa-svommehall",
    website: "https://moasvommehall.no/",
    visitProof: "Siden barn i 3. klasse er under 10 år må de ha med seg en voksen over 18 år som har ansvar for barna. De som er med betaler vanlig pris. En voksen kan ha med opptil 3 barn.",
    note: "I tilbudet for tredjeklassinger må en voksen over 18 år følge barna. Hver voksen kan ha med inntil tre barn og betaler vanlig pris.",
    destination: ["Moa svømmehall","Ålesund kommune","1508","Moa svømmehall","Moavegen 11, 6018 Ålesund","indoor",false],
    digest: "1213d6ddb12f55d5898e5355564fc724e25eba67c84d159b3bb51dc7b7e68003",
    url: "https://moasvommehall.no/aktiviteter/gratis-inngang-for-3-klassinger.63893.aspx",
    checkedAt: "2026-12-30T04:58:17.798Z",
  },
  {
    sectionId: "no-nannestad-svommehall",
    visitProof: "Nannestad svømmehall - stupebrett og vannsklie",
    note: "Svømmehallen har både stupebrett og vannsklie.",
    destination: ["Nannestad svømmehall","Nannestad kommune","3238","Nannestad svømmehall","Smedstuvegen 6","indoor",false],
    digest: "aa5c8a22fb1fd0a99c00c63661bb3391595c122225023918f739e97d483f05dd",
    url: "https://www.nannestad.kommune.no/tjenester/kultur-og-aktivitet/kultur-fritid-og-idrett/svommehallen/",
    checkedAt: "2026-12-30T04:22:06.454Z",
    amenities: {
      sauna: "dette gjelder også badstue.",
      divingTower: "Du er selv ansvarlig for at ingen er under stupetårnet når det er din tur.",
    },
  },
  {
    sectionId: "no-nes-svommehall",
    website: "https://www.nes.kommune.no/tjenester/kultur-og-aktivitet/nes-svommehall/",
    destination: ["Nes svømmehall","Nes kommune","3228","Nes svømmehall","Kjuushagen 9, 2150 Årnes","indoor",false],
    digest: "13a244d6608465dd120a72fa5bfc7025c0a7393ff024905a36482e85c91c6c45",
    url: "https://www.nes.kommune.no/tjenester/kultur-og-aktivitet/nes-svommehall/tilbud/kafetilbud/",
    checkedAt: "2026-12-30T04:34:30.796Z",
    amenities: {
      cafe: "Velkommen til vår kafé i Nes svømmehall",
    },
  },
  {
    sectionId: "no-nes-svommehall",
    website: "https://www.nes.kommune.no/tjenester/kultur-og-aktivitet/nes-svommehall/",
    visitProof: "Barn under 10 år må ha følge av badende voksen over 18 år. Barn kan bade alene fra de er 10 år, hvis de har gjennomført og tatt svømmeknappen.",
    note: "Barn under 10 år må ha med en badende voksen over 18 år. Fra 10 år kan barn som har tatt svømmeknappen, bade alene.",
    destination: ["Nes svømmehall","Nes kommune","3228","Nes svømmehall","Kjuushagen 9, 2150 Årnes","indoor",false],
    digest: "25c8e13684e377e6c44797a09afa86452f4b16d9470441880193a47fb2a9eee7",
    url: "https://www.nes.kommune.no/tjenester/kultur-og-aktivitet/nes-svommehall/ofte-stilte-sporsmal/",
    checkedAt: "2026-12-30T04:34:32.895Z",
    amenities: {
      sauna: "Vi har en felles badstue inne i svømmehallen.",
      accessible: "en handicap-garderobe.",
    },
  },
  {
    sectionId: "no-nes-svommehall",
    website: "https://www.nes.kommune.no/tjenester/kultur-og-aktivitet/nes-svommehall/",
    destination: ["Nes svømmehall","Nes kommune","3228","Nes svømmehall","Kjuushagen 9, 2150 Årnes","indoor",false],
    digest: "d7c88465685a0d4e481ad79ecf4407b1bc40144db2d14497874b682318c75b7e",
    url: "https://www.nes.kommune.no/tjenester/kultur-og-aktivitet/nes-svommehall/tilbud/fasiliteter-i-nes-svommehall/",
    checkedAt: "2026-12-30T04:34:34.986Z",
    amenities: {
      divingTower: "Stupetårn: 1, 3 og 5 meter",
    },
  },
  {
    sectionId: "no-nordlandsbadet",
    website: "https://bodospektrum.no/nordlandsbadet/",
    destination: ["Nordlandsbadet","Nordlandsbadet","1804","Nordlandsbadet","Plassmyrveien 11, 8008 Bodø","mixed",false],
    digest: "7e5c913a84c8bb77788b7617bfec0cc91ebb343ccea8b1e5c12b50306b019434",
    url: "https://bodospektrum.no/nordlandsbadet/basseng-og-fasiliteter/bassengoversikt/stupebassenget/",
    checkedAt: "2026-12-30T06:38:40.583Z",
    amenities: {
      divingTower: "Stupebrett og stupetårn: 1 meter, 2,5 meter og 5 meter",
    },
  },
  {
    sectionId: "no-nordlysbadet",
    website: "https://www.nordlysbadet.no/",
    destination: ["Nordlysbadet","Nordlysbadet","5601","Nordlysbadet","Markedsgata 27, 9600 Alta","indoor",false],
    digest: "52698ba868c12df6a5cdbf78290b400b700fe3b899705c7513df89cd7399dc53",
    url: "https://www.nordlysbadet.no/om-oss/",
    checkedAt: "2026-12-30T04:23:57.072Z",
    amenities: {
      relaxArea: "Velværeavdeling med badstuer",
    },
  },
  {
    sectionId: "no-nordlysbadet",
    website: "https://www.nordlysbadet.no/",
    destination: ["Nordlysbadet","Nordlysbadet","5601","Nordlysbadet","Markedsgata 27, 9600 Alta","indoor",false],
    digest: "9a107bda5753269806b9257b2cf0163156211cdec2954d6bc92d76cb0385426d",
    url: "https://www.nordlysbadet.no/sikkerhet/",
    checkedAt: "2026-12-31T01:11:00.000Z",
    amenities: { divingTower: "Kun badevertene kan åpne vannsklier og stupetårn." },
    visitLinkTitle: "Sikkerhetsregler for stupetårn og vannsklie",
    visitProof: "Kun badevertene kan åpne vannsklier og stupetårn.",
  },
  {
    sectionId: "no-nordnes-sjobad",
    website: "https://nordnessjobad.no/",
    destination: ["Nordnes sjøbad","Nordnes sjøbad","4601","Nordnes sjøbad","Nordnesparken 30, 5005 Bergen","outdoor",false],
    digest: "a9a6bce12843fb897581d5c15ca131313d1c0586925da4c04706de339859e6be",
    url: "https://www.visitbergen.com/ting-a-gjore/nordnes-sjobad-p5669873",
    checkedAt: "2026-12-30T07:32:08.363Z",
    amenities: {
      divingTower: "badstue, stupebrett og stupetårn, utetreningsområde og dusjanlegg.",
    },
  },
  // The park operator expressly offers water-aerobics group sessions;
  // the activity is not a general public bathing timetable.
  { sectionId:"no-badeparken-i-langesund",website:"https://badeparken.no/badeparken",
    destination:["Badeparken Langesund","Quality Hotel Skjærgården","4012","Badeparken Langesund","Stathelleveien 35, 3970 Langesund, Norge","mixed",false],
    url:"https://badeparken.no/",checkedAt:"2026-12-31T15:27:05.972Z",digest:"d1f8614c42e731c6a80d64e548775c4bd7a5529f201e2245541d839eda02d912",
    amenities:{classes:"tilbyr vi vannaerobic med gruppetimer på mandager kl. 14 og fredager kl. 10."},
    visitLinkTitle:"Vannaerobic – se aktiviteter og vilkår",visitProof:"tilbyr vi vannaerobic med gruppetimer på mandager kl. 14 og fredager kl. 10." },
  // The spa refreshments bar is in the 18+ Velvære Spa, not the
  // separately accessible Bøseter swimming and training section.
  { sectionId:"no-norefjell-velvaere-spa",website:"https://www.norefjellskiogspa.no/apningstider/",
    destination:["Norefjell Velvære Spa","Norefjell Ski & Spa","3318","Norefjell Velvære Spa","Bøseterveien 155, 3536 Noresund","indoor",true],
    url:"https://www.norefjellskiogspa.no/spa/",checkedAt:"2026-12-31T15:27:05.949Z",digest:"e5eeeff16c2757115842346cdb14640a73fdb9f6d3263b8effe5c817b71d6c3d",
    amenities:{cafe:"Spabar med forfriskninger"} },
  {
    sectionId: "no-norefjell-velvaere-spa",
    website: "https://www.norefjellskiogspa.no/apningstider/",
    destination: ["Norefjell Velvære Spa","Norefjell Ski & Spa","3318","Norefjell Velvære Spa","Bøseterveien 155, 3536 Noresund","indoor",true],
    digest: "e5eeeff16c2757115842346cdb14640a73fdb9f6d3263b8effe5c817b71d6c3d",
    url: "https://www.norefjellskiogspa.no/spa/",
    checkedAt: "2026-12-30T04:24:33.897Z",
    amenities: {
      relaxArea: "spaavdeling er et stilleområde",
    },
  },
  {
    sectionId: "no-oasen-svomme-og-miljosenter",
    website: "https://namsos.kommune.no/oasen-namsos/",
    visitProof: "Barn under 5.klasse skal være i følge med svømmedyktig voksen i bassenget.",
    note: "Barn som ennå ikke har begynt i 5. klasse, må ha en svømmedyktig voksen med i bassenget.",
    destination: ["Oasen svømme- og miljøsenter","Namsos kommune","5007","Oasen svømme- og miljøsenter","Jarle Hildrums veg 6, 7800 Namsos","indoor",false],
    digest: "8ae595fb576f9d2663311869fb2ed025555b27a206dfc9716737eff68bfab63b",
    url: "https://namsos.kommune.no/oasen-namsos/regler-i-oasen/",
    checkedAt: "2026-12-30T04:58:48.252Z",
    amenities: {
      gym: "Barn og unge under 16 år skal være i følge med voksen i treningsrommet.",
      accessible: "Gjester med særskilte behov kan benytte HC-garderobe.",
      divingTower: "Stupetårn Ikke lek/svøm under tårnene når de er åpne for bruk.",
    },
  },
  {
    sectionId: "no-orklandbadet",
    website: "https://www.orklandbadet.no/",
    destination: ["Orklandbadet","Orklandbadet","5059","Orklandbadet","Tverradkomsten 61, 7300 Orkanger","indoor",false],
    digest: "ecba35d8de877093c4de355e981b8f5cd444a4674d41e1d52dbb6ccfecdc81f2",
    url: "https://www.orklandbadet.no/regler/trivselsregler-orklandbadet",
    checkedAt: "2026-12-30T06:38:24.827Z",
    amenities: {
      divingTower: "Stupetårn På stupeplatåene skal kun én person gå frem til kanten av gangen.",
      relaxArea: "Velværeavdelingen er en stille sone. Vis hensyn. Badeleker er ikke tillatt i velværeavdelingen.",
    },
  },
  {
    sectionId: "no-orland-svommehall",
    visitProof: "Man er ikke garantert å ha bassenget for seg selv. Hvis det er ønskelig å ha bassenget for seg selv: Send forespørsel til",
    note: "Ved bassengbursdag i vanlig åpningstid kan andre også bruke bassenget. Spør om leie utenom åpningstiden hvis dere vil ha bassenget for dere selv.",
    destination: ["Ørland svømmehall","Ørland svømmehall","5057","Ørland svømmehall","Kirkeveien 3A","indoor",false],
    digest: "6187004ae7d8750d6c7692aa7e5e574029029bd5ec114d8eda3cea4b5326eb52",
    url: "https://www.orland.no/idrett-og-aktiviteter/svomming",
    checkedAt: "2026-12-30T04:22:08.509Z",
    amenities: {
      sauna: "Brekstad Svømmehall 27 grader i vannet 25m x 12,5m 50 m innendørs vannsklie Stupetårn (1 meter og 3 meter) 3,90 meter dypt på det dypeste Badstue på 80 grader.",
    },
  },
  {
    sectionId: "no-pirbadet",
    website: "https://www.pirbadet.no/",
    destination: ["Pirbadet","Pirbadet","5001","Pirbadet","Havnegata 12, 7010 Trondheim","indoor",false],
    digest: "45c6b0c9262621cb9e55cb379f75c1451c1223484d13ad2e9ac8b7e45c4c790e",
    url: "https://www.pirbadet.no/badeopplevelser/",
    checkedAt: "2026-12-30T04:23:11.768Z",
    amenities: {
      hotTub: "Her ligger også et boblebad.",
    },
  },
  {
    sectionId: "no-raholt-bad",
    destination: ["Råholt Bad","Eidsvoll kommune","3240","Råholt Bad","Gladbakkgutua 4, 2070 Råholt","indoor",false],
    digest: "b723b0aae6d7c75300ddf858df332b036cd8ac684fa1442c5a28191e6f1614f5",
    url: "https://www.eidsvoll.kommune.no/tjenester/Kultur-idrett-og-fritid/raholt-bad/",
    checkedAt: "2026-12-30T04:22:07.111Z",
    amenities: {
      cafe: "Velværeavdeling Atrium Kafé Badebutikk",
    },
  },
  {
    sectionId: "no-raholt-bad",
    website: "https://www.eidsvoll.kommune.no/tjenester/Kultur-idrett-og-fritid/raholt-bad/",
    destination: ["Råholt Bad","Eidsvoll kommune","3240","Råholt Bad","Gladbakkgutua 4, 2070 Råholt","indoor",false],
    digest: "a86a73c0eb2124adfb588d18b4a8c9408075703c25f745ff9548a195b20f5825",
    url: "https://www.eidsvoll.kommune.no/tjenester/Kultur-idrett-og-fritid/raholt-bad/fasiliteter-badets-innhold/",
    checkedAt: "2026-12-30T04:23:57.652Z",
    amenities: {
      hotTub: "Boblebad med temperatur 38 grader Celsius",
      divingTower: "stupebrett med svikt 5-meters stupetårn",
      sauna: "Badstue Dampbadstue Kaldkulp",
      relaxArea: "Velværeavdeling Boblebad",
      accessible: "Rullestolrampe i i velværebassenget.",
    },
  },
  {
    sectionId: "no-raholt-bad",
    website: "https://www.eidsvoll.kommune.no/tjenester/Kultur-idrett-og-fritid/raholt-bad/",
    destination: ["Råholt Bad","Eidsvoll kommune","3240","Råholt Bad","Gladbakkgutua 4, 2070 Råholt","indoor",false],
    digest: "0c34f18432383e6780e7b6ccb132f1d7be5fa011d9b30bf587bf9a510b2b6cdd",
    url: "https://www.eidsvoll.kommune.no/tjenester/Kultur-idrett-og-fritid/raholt-bad/KontraktsbetingelserogFAQ/",
    checkedAt: "2026-12-30T04:35:38.680Z",
    amenities: {
      babysim: "De gir tilbud til babyer og småbarn på torsdager",
      classes: "holder svømmekurs i stor skala",
    },
  },
  {
    sectionId: "no-randaberghallen",
    website: "https://randaberghallen.no/",
    destination: ["Randaberghallen","Randaberghallen","1127","Randaberghallen","Torvmyrveien 13, 4096 Randaberg","indoor",false],
    digest: "55c71f5a6728e17ef00cb348c5eb24d48d097c5f69c99b1c47b64570a5e022f6",
    url: "https://randaberghallen.no/publikumsbading/",
    checkedAt: "2026-12-30T04:23:56.580Z",
    amenities: {
      classes: "vi har normalt vanngymnastikk på grunn del",
    },
  },
  {
    sectionId: "no-remmen-svommehall",
    destination: ["Remmen svømmehall","Halden kommune","3101","Remmen svømmehall","B.R.A. veien 4, 1781 Halden","indoor",false],
    digest: "88742d43f81a149f5fded39ef480f208e1cfb1ef0ddd3f162682eda3087741fa",
    url: "https://www.halden.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/idrettsanlegg/remmen-svommehall/",
    checkedAt: "2026-12-30T04:22:06.940Z",
    amenities: {
      accessible: "Svømmehallen er delvis tilrettelagt for mennesker med spesielle behov.",
    },
  },
  {
    sectionId: "no-rennesoyhallen",
    destination: ["Rennesøyhallen","Stavanger kommune","1103","Rennesøyhallen","Håvasteinveien 105","indoor",false],
    digest: "5be73d70f46cd75757b3a502de9d6998010ccf4f8061dd62e6ef1f160b5986f7",
    url: "https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/rennesoysvommehall/",
    checkedAt: "2026-12-30T04:21:19.297Z",
    amenities: {
      sauna: "alle må ut av bassenget, badstu og trimrom",
    },
  },
  {
    sectionId: "no-ringeriksbadet",
    website: "https://ringeriksbadet.no/",
    absent: ["hotTub"],
    destination: ["Ringeriksbadet","Ringeriksbadet","3310","Ringeriksbadet","Furuhallveien 17A, 3512 Hønefoss","indoor",false],
    digest: "783e1580317292bc8728d6e6933e30f7335067abcaba2d0040adf1a2e6fefb11",
    url: "https://ringeriksbadet.no/fasiliteter/bassengene/",
    checkedAt: "2026-12-30T04:23:28.292Z",
    amenities: {
      hotTub: "boblebenk istedenfor tradisjonelt boblebad.",
    },
  },
  {
    sectionId: "no-ringeriksbadet",
    website: "https://ringeriksbadet.no/",
    destination: ["Ringeriksbadet","Ringeriksbadet","3310","Ringeriksbadet","Furuhallveien 17A, 3512 Hønefoss","indoor",false],
    digest: "0571a48fcc3be60e9c5dbfbd1743bb8fb6a7b7e52539b300094f09d95fd22f5f",
    url: "https://ringeriksbadet.no/fasiliteter/",
    checkedAt: "2026-12-30T04:34:36.603Z",
    amenities: {
      cafe: "vår kafé både serverer mat i resepsjonen og i svømmehallen.",
    },
  },
  {
    sectionId: "no-risenga-svommehall",
    destination: ["Risenga Svømmehall","Asker kommune","3203","Risenga Svømmehall","Brages vei 8, 1387 Asker","indoor",false],
    digest: "e2345379014e356fcb21473da0519c92a3289f4df660c9e7c88bc967516568a4",
    url: "https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/risenga-svommehall/",
    checkedAt: "2026-12-30T04:21:47.889Z",
    amenities: {
      babysim: "Kurs for barn og voksne, livredning, babysvømming",
      classes: "Kurs for barn og voksne, livredning, babysvømming",
    },
  },
  {
    sectionId: "no-risenga-svommehall",
    website: "https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/risenga-svommehall/",
    destination: ["Risenga Svømmehall","Asker kommune","3203","Risenga Svømmehall","Brages vei 8, 1387 Asker","indoor",false],
    digest: "bcfb6eab1477dc6de381884f7947838ea88fc0edc2905a04029a0dadffb2dcbe",
    url: "https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/risenga-svommehall/frokost/",
    checkedAt: "2026-12-30T04:33:22.383Z",
    amenities: {
      cafe: "Du kan få kjøpt frokosttallerken i kaféen",
    },
  },
  {
    sectionId: "no-romskog-spa",
    destination: ["Rømskog Spa","Rømskog Hotell Spa & Resort","3226","Rømskog Spa","Eikestadveien 95, 1950 Rømskog","mixed",true],
    digest: "0706539ea0d528941e776d98b611692e94378ac8dee1d78c681e902774a52fff",
    url: "https://romskogspa.no/dagspa/",
    checkedAt: "2026-12-30T04:22:07.038Z",
    amenities: {
      relaxArea: "I vår spaavdeling finner du alt fra tørrbadstue til dampbadstue, badstue på flytebrygge og vedfyrt badstue med utsikt over Vortungen.",
    },
  },
  {
    sectionId: "no-romskog-spa",
    website: "https://romskogspa.no/dagspa/",
    destination: ["Rømskog Spa","Rømskog Hotell Spa & Resort","3226","Rømskog Spa","Eikestadveien 95, 1950 Rømskog","mixed",true],
    digest: "0a2d487b0dc7fb76f616f0c33e2de3cf54123992053adec867b0539a8dbe66e7",
    url: "https://romskogspa.no/restaurant/",
    checkedAt: "2026-12-30T06:38:46.070Z",
    amenities: {
      cafe: "Lunsj kl 12–16 À la carte / Middag kl 18:00–21:00 Vårt velrenommerte kjøkken er inspirert av nærheten til lokale produsenter.",
    },
  },
  {
    sectionId: "no-roykenbadet",
    website: "https://www.roykenbadet.no/",
    destination: ["Røykenbadet","Røykenbadet","3203","Røykenbadet","Bassengveien 1, 3440 Røyken","indoor",false],
    digest: "038fab5c0e0e8652ceece8ec874127f97b757f531825f27c9e4bbfec57b8a879",
    url: "https://www.roykenbadet.no/bad",
    checkedAt: "2026-12-30T06:04:02.082Z",
    amenities: {
      sauna: "2 felles badstuer av typen Finsk tørrbadstue. En inne og en utendørs.",
      hotTub: "Utvendig velværeområde med kuldekulp, boblebad og solsenger",
      relaxArea: "Utvendig velværeområde med kuldekulp, boblebad og solsenger",
      divingTower: "Svømmehallen har et stupetårn med 3 avsatser på 1, 3 og 5 meter.",
    },
  },
  {
    sectionId: "no-skien-fritidspark",
    website: "https://skienfritidspark.no/",
    destination: ["Skien fritidspark","Skien fritidspark","4003","Skien fritidspark","Moflatvegen 38, 3733 Skien","indoor",false],
    digest: "262f2a6bc2d2721f9dc449c872b72f300f8e68ef619f11903b6186495392b016",
    url: "https://skienfritidspark.no/aktiviteter/heia-treningssenter",
    checkedAt: "2026-12-30T04:34:26.725Z",
    amenities: {
      gym: "HEIA treningssenter finner du i 2. etg - du går rett inn hovedinngangen og opp trappen på venstre hånd.",
    },
  },
  {
    sectionId: "no-skien-fritidspark",
    website: "https://skienfritidspark.no/",
    destination: ["Skien fritidspark","Skien fritidspark","4003","Skien fritidspark","Moflatvegen 38, 3733 Skien","indoor",false],
    digest: "462d6ed47d59fef5109eb7f23cb010a0dfd8dca28fe0e7692e0a6415a415204d",
    url: "https://skienfritidspark.no/aktiviteter/bad/kurs-og-trening-i-vann",
    checkedAt: "2026-12-30T04:34:28.434Z",
    amenities: {
      cafe: "betalingsmiddel i kafeen i badet",
      babysim: "BabysvømmingSmåbarnsvømmingBarnas svømmeskole",
      classes: "Barnas svømmeskole for nybegynnere og videregående",
    },
  },
  {
    sectionId: "no-skien-fritidspark",
    website: "https://skienfritidspark.no/",
    destination: ["Skien fritidspark","Skien fritidspark","4003","Skien fritidspark","Moflatvegen 38, 3733 Skien","indoor",false],
    digest: "8cf55e0e76fab7c842e6fe041908cbe81aae0979f0a211cabde82052c6b4e4b7",
    url: "https://skienfritidspark.no/aktuelt/2-for-1-pa-velvaere-hver-fredag",
    checkedAt: "2026-12-30T04:55:41.305Z",
    amenities: {
      relaxArea: "inngangsbilletten til velværeavdelingen! Her kan dere kose dere i badstuer, boblebad og temadusjer.",
    },
  },
  {
    sectionId: "no-skien-fritidspark",
    website: "https://skienfritidspark.no/",
    visitProof: "Vi har også store familiegarderober, egne HC-garderober, flere plasser med HC-parkering",
    note: "Det er egne HC-garderober og familiegarderober. Du finner flere HC-parkeringsplasser på området.",
    destination: ["Skien fritidspark","Skien fritidspark","4003","Skien fritidspark","Moflatvegen 38, 3733 Skien","indoor",false],
    digest: "993b4ea386741e23c323a126a388d10ca30ea3d4eb2ae7afd1c7de1742c9872c",
    url: "https://skienfritidspark.no/tilrettelegging/bad",
    checkedAt: "2026-12-30T06:02:41.467Z",
    amenities: {
      accessible: "I badeland har vi både HC-vennlige basseng og garderober. Terapibassenget med 34 grader i vannet har rullestolrampe",
    },
  },
  {
    sectionId: "no-skien-fritidspark",
    website: "https://skienfritidspark.no/",
    destination: ["Skien fritidspark","Skien fritidspark","4003","Skien fritidspark","Moflatvegen 38, 3733 Skien","indoor",false],
    digest: "5df78b2baa38cdc8574bbc91ce38010a6e2b117fcd785e68d83a59e95d488761",
    url: "https://skienfritidspark.no/aktiviteter/bad",
    checkedAt: "2026-12-30T07:27:14.360Z",
    amenities: {
      divingTower: "Stupebassenget er 4,5 meter dypt og har 4 høyder på stupebrett/stupetårn; 7,5 / 5 / 3 og 1-meter.",
    },
  },
  {
    sectionId: "no-smia-svommehall",
    destination: ["Smia svømmehall","Indre Fosen kommune","5054","Smia svømmehall","Hallveien 24, 7120 Leksvik","indoor",false],
    digest: "d3cb0ae0920ea4281cd701718d519369d5b7948d4d3414beb074ef3f9846c827",
    url: "https://www.indrefosen.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommehaller/",
    checkedAt: "2026-12-30T04:22:07.264Z",
    amenities: {
      accessible: "egen HC- og ledsagergarderobe. Mulighet for å låne rullestol ved behov.",
    },
  },
  {
    sectionId: "no-sofiemyrhallen",
    destination: ["Sofiemyrhallen","Nordre Follo kommune","3207","Sofiemyrhallen","Holbergs vei 39, 1412 Sofiemyr","indoor",false],
    digest: "37cd887519af17833b546116930f6aebbeee7507d5029463c10874617ab91658",
    url: "https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/Sofiemyr-svommehall/",
    checkedAt: "2026-12-30T04:21:36.093Z",
    amenities: {
      classes: "SvømmekursKolbotn IL",
    },
  },
  {
    sectionId: "no-sola-strand-spa",
    website: "https://www.solastrandhotel.no/sola-strand-spa",
    destination: ["Sola Strand Spa","Sola Strand Hotel","1124","Sola Strand Spa","Axel Lunds veg 27, 4055 Sola","indoor",false],
    digest: "c72ef93e96c390e605a6162a49ecfdd5c136b6b4c12a9ee121733ca8f91befe3",
    url: "https://www.solastrandhotel.no/behandlinger-spa",
    checkedAt: "2026-12-30T07:35:15.038Z",
    amenities: {
      cafe: "Kombiner gjerne spabesøket med et måltid i Strandbaren eller restauranten.",
    },
  },
  {
    sectionId: "no-son-spa",
    destination: ["Son Spa","Son Spa","3216","Son Spa","Hollandveien 30, 1555 Son","mixed",true],
    digest: "fea726ff54c44452b7270cdd63c2d6f017f38e3a404d16f0ea19187b8d00803d",
    url: "https://sonspa.no/en/spa-and-fitness/day-spa",
    checkedAt: "2026-12-30T04:22:07.404Z",
    amenities: {
      sauna: "access to spa, sauna raft",
      gym: "Spa, sauna raft, aufguss, and fitness facilities",
    },
  },
  {
    sectionId: "no-son-spa",
    website: "https://sonspa.no/en/spa-and-fitness/day-spa",
    visitProof: "Age limit 16 years. Day Spa",
    note: "Aldersgrensen for spaet er 16 år.",
    destination: ["Son Spa","Son Spa","3216","Son Spa","Hollandveien 30, 1555 Son","mixed",true],
    digest: "fd4f5f10c9d2323fc648840749cb52268946baabac69c5520d846152b8091b30",
    url: "https://sonspa.no/en/spa-and-fitness",
    checkedAt: "2026-12-30T04:58:18.252Z",
    amenities: {
      hotTub: "with pools, saunas, hot and cold springs, outdoor jacuzzis, and sea baths right off the pier.",
    },
  },
  {
    sectionId: "no-son-spa",
    website: "https://sonspa.no/en/spa-and-fitness/day-spa",
    destination: ["Son Spa","Son Spa","3216","Son Spa","Hollandveien 30, 1555 Son","mixed",true],
    digest: "6c3ad007ba0a99d39ffbdd1d7e95aa3054ccb26aaa0283e125f254386e68b231",
    url: "https://sonspa.no/en/restaurant",
    checkedAt: "2026-12-30T06:03:28.623Z",
    amenities: {
      cafe: "Son Spa Restaurant brings together guests, sailors, and locals who want to enjoy a good meal in beautiful surroundings.",
    },
  },
  {
    sectionId: "no-son-spa",
    website: "https://sonspa.no/en/spa-and-fitness/day-spa",
    destination: ["Son Spa","Son Spa","3216","Son Spa","Hollandveien 30, 1555 Son","mixed",true],
    digest: "5ae0e7aa6262db799fffe0322a73f289665f74dac81693f35c0dd76167c9616b",
    url: "https://sonspa.no/en/faq",
    checkedAt: "2026-12-30T06:38:13.115Z",
    amenities: {
      accessible: "In the spa on the 1st floor, it is possible to enter via an entrance at the reception. Ask the reception for help. The 2nd floor spa is reached via a lift in the common areas.",
    },
  },
  {
    sectionId: "no-son-spa",
    website: "https://sonspa.no/en/spa-and-fitness/day-spa",
    destination: ["Son Spa","Son Spa","3216","Son Spa","Hollandveien 30, 1555 Son","mixed",true],
    digest: "cd07e4be23f1d1cff4c6deaace66b9b8d0871a259530d06c4fd2085ca149a741",
    url: "https://sonspa.no/spa-oslo/spa-etikette",
    checkedAt: "2026-12-30T07:35:13.314Z",
    amenities: {
      relaxArea: "Spa- og velværeområdet med basseng og badstuer er et sted for ro, harmoni og avslapning.",
    },
  },
  {
    sectionId: "no-sor-aurdal-folkebad",
    visitProof: "Barn under 12 år må ha følge av en person over 16 år",
    note: "Barn under 12 år må ha med en ledsager over 16 år.",
    destination: ["Sør-Aurdal folkebad","Bagn Røde Kors","3449","Sør-Aurdal folkebad","Tingvollbakkin 15, Bagn","indoor",false],
    digest: "51e1a62e4fff4573bd515a1ca7f1b4d9fa0a6d092138fc022a31b4e0341f01b4",
    url: "https://www.sor-aurdal.kommune.no/tjenester/kultur-idrett-og-fritid/sor-aurdal-folkebad-svommehallen/",
    checkedAt: "2026-12-30T04:22:07.749Z",
  },
  {
    sectionId: "no-sor-odal-svommehall",
    visitProof: "Betaling med Vipps eller kontant.",
    note: "Du kan betale med Vipps eller kontanter.",
    destination: ["Sør-Odal svømmehall","Sør-Odal kommune","3415","Sør-Odal svømmehall","Skolevegen 8, 2100 Skarnes","indoor",false],
    digest: "ba6a60e710d24f942d7e70c717deafb899c9e43ea3d26d8769a73b359aa5875f",
    url: "https://www.sor-odal.kommune.no/kultur-idrett-fritid/idrett-og-aktivitetstilbud/svommehallen/",
    checkedAt: "2026-12-30T04:22:07.752Z",
  },
  {
    sectionId: "no-sorenga-sjobad",
    destination: ["Sørenga sjøbad","Oslo kommune","0301","Sørenga sjøbad","Sørengkaia, Oslo","outdoor",false],
    digest: "850eb097c44855f4c5b34ed3c387a21f7bdefab59d5f03fbd30b1939e27b278f",
    url: "https://www.oslo.kommune.no/natur-kultur-og-fritid/tur-og-friluftsliv/badeplasser/sorenga-sjobad",
    checkedAt: "2026-12-30T04:21:21.541Z",
    amenities: {
      accessible: "utedusjer, HC-toalett",
    },
  },
  {
    sectionId: "no-sortlandshallen-svommehall",
    visitProof: "Gjester må ha med egen hengelås til garderobeskap.",
    note: "Ta med egen hengelås til garderobeskapet.",
    destination: ["Sortlandshallen svømmehall","Sortland kommune","1870","Sortlandshallen svømmehall","Skolegata 5, 8400 Sortland, Norge","indoor",false],
    digest: "1c63f28ecf2516d21a206d3160c0d678fe11014bfcfd673618c97623bb487c8c",
    url: "https://www.sortland.kommune.no/tjenester/kultur-idrett-og-fritid/idrett-og-friluftsliv/svommehall/",
    checkedAt: "2026-12-30T04:22:07.423Z",
    amenities: {
      sauna: "Badstu pr time 150,-",
    },
  },
  {
    sectionId: "no-stavanger-svommehall",
    destination: ["Stavanger svømmehall","Stavanger kommune","1103","Stavanger svømmehall","Lars Hertervigs gate 4, 4005 Stavanger","indoor",false],
    digest: "e666267ff5c9ef7d17c919ad3c1be01212b23d7af35437e97592178c9295019b",
    url: "https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/stavanger-svommehall2/",
    checkedAt: "2026-12-30T04:21:21.045Z",
    amenities: {
      sauna: "Badstuer Trimrom under tribunen",
      gym: "Trimrom under tribunen",
    },
  },
  {
    sectionId: "no-stavanger-svommehall",
    website: "https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/stavanger-svommehall2/",
    destination: ["Stavanger svømmehall","Stavanger kommune","1103","Stavanger svømmehall","Lars Hertervigs gate 4, 4005 Stavanger","indoor",false],
    digest: "6c1db8a55205bb3fb7104159777c92566b000560c0334ae1aef0a59b69df060d",
    url: "https://www.godeidrettsanlegg.no/forbildeanlegg/stavanger-svommehall",
    checkedAt: "2026-12-30T07:24:20.020Z",
    amenities: {
      accessible: "Universelt utformet svømme- og garderobeanlegg",
      divingTower: "Stupebrett på en meter, og stupetårn på tre og fem meter.",
    },
  },
  {
    sectionId: "no-stemmemyren-svommehall",
    visitProof: "Barn under tolv år har kun adgang til svømmehallen sammen med en voksen.",
    note: "Barn under 12 år må ha med en voksen i svømmehallen.",
    destination: ["Stemmemyren svømmehall","Bergen kommune","4601","Stemmemyren svømmehall","Øyjordsveien 2, 5038 Bergen","indoor",false],
    digest: "f08b37276acd334078a63959a3327ee87721a01cb7ac5e213eaeddba04c63cc0",
    url: "https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
    checkedAt: "2026-12-30T04:22:04.732Z",
  },
  {
    sectionId: "no-stord-svommehall",
    visitProof: "Ein symjedyktig vaksen (over 18 år) kan maksimalt ha med seg 3 born under 10 år.",
    note: "Ein symjedyktig vaksen over 18 år kan ha med seg høgst tre born under 10 år.",
    destination: ["Stord Svømmehall","Stord Svømmehall","4614","Stord Svømmehall","Hamnegata 1, 5411 Stord","indoor",false],
    digest: "c9520cbfeec9272456b16b825a668506787edadd0c8109e8f6f7ffbc722971d3",
    url: "https://stord.kulturhus.no/symjehallen",
    checkedAt: "2026-12-30T04:22:07.493Z",
    amenities: {
      sauna: "Remember to shower after using the sauna.",
    },
  },
  {
    sectionId: "no-straume-terapibad",
    destination: ["Straume Terapibad","Øygarden kommune","4626","Straume Terapibad","Blombakkane 7","indoor",false],
    digest: "c08f4b5fa4470ebe77d97b544eb9b6712890738cddea2d52f67983eb5eec6679",
    url: "https://www.oygarden.kommune.no/tjenester/helse-omsorg-og-velferd/fysio-og-ergoterapi/terapibasseng/terapibasseng-straume/",
    checkedAt: "2026-12-30T04:21:47.321Z",
    amenities: {
      sauna: "Det er tilgang til badstue (85 grader).",
      hotTub: "er utstyrt med boblebad",
      accessible: "tilrettelagt for funksjonshemma med velutstyrt handikapgarderobe",
    },
  },
  // Lofoten Arena's linked public pool regulations explicitly mention
  // sauna use and independent visitor safety rules. Pin the exact PDF
  // target instead of following the operator's redirect at each check.
  { sectionId:"no-leknes-svommehall",website:"https://www.vestvagoy.kommune.no/samfunn-og-fritid/fritid-frivillighet/svommehall-lofoten-arena/",
    destination:["Lofoten Arena svømmehall","Vestvågøy kommune","1860","Lofoten Arena svømmehall","Idrettsgata 56, 8370 Leknes","indoor",false],
    url:"https://static1.squarespace.com/static/6875ec0bc6e0d77980dd48c8/t/69f1f7c5b7ceb121dd97803e/1777465286001/Ordensregler+for+bassenget+%281%29.pdf",
    checkedAt:"2026-12-31T15:37:50.437Z",digest:"6ed49392a7ab04cc77762481d8f3bd10726f086c625ed0eb9f5bed4113190709",pdfPage:1,
    amenities:{sauna:"Før du går i svømmehallen eller badstue skal det foretas grundig kropps- og hårvask uten badetøy."},
    visitLinkTitle:"Lofoten Arena – ordensregler",visitProof:"Barn under 10 år skal være i følge med voksne. Gjelder også barn som ikke kan svømme.",
    note:"Barn under 10 år og personer som ikke kan svømme skal ha følge med en voksen. Badende må følge badevaktenes anvisninger, og babyer må bruke tette badebukser eller badebleier." },
  // The municipality's published tariff explicitly identifies the sauna
  // as an amenity. Do not copy its annual price or infer holiday access.
  { sectionId:"no-sunndal-svommehall",website:"https://www.sunndal.kommune.no/toppmeny/apningstider/sunndal-svommehall/",
    destination:["Sunndal svømmehall","Sunndal kommune","1563","Sunndal svømmehall",null,"indoor",false],
    url:"https://www.sunndal.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall-idrett-og-fritid/sunndal-svommehall/billettpriser/",
    checkedAt:"2026-12-31T15:36:24.808Z",digest:"59b6921518842a09c09a980f206f26ed8729395111d19f290ead38b425e3863f",
    amenities:{sauna:"Dusj/badstue"} },
  // Flytsonen is the lap basin in this combined Nordlandsbadet
  // catalogue section. Its own sauna is listed separately from Velvære.
  { sectionId:"no-nordlandsbadet",website:"https://bodospektrum.no/nordlandsbadet/",
    destination:["Nordlandsbadet","Nordlandsbadet","1804","Nordlandsbadet","Plassmyrveien 11, 8008 Bodø","mixed",false],
    url:"https://bodospektrum.no/flytsonen/om-flytsonen/",checkedAt:"2026-12-31T15:38:44.092Z",digest:"6c625e2697372589f7ba632b9289e8c29584314cb9568093864055e45df40dc8",
    amenities:{sauna:"Temperatur: 26,5 gr Badstue Dame- og herregarderober"},
    visitLinkTitle:"Flytsonen – badstue og adgang",visitProof:"Temperatur: 26,5 gr Badstue Dame- og herregarderober" },
  {
    sectionId: "no-stryn-symjehall",
    destination: ["Stryn symjehall","Stryn symjehall","4651","Stryn symjehall","Tinggata 18","indoor",false],
    digest: "309d83198a934c1843e900f980ab3511246de0011b9234263e25f76d01a6bad6",
    url: "https://www.strynkulturhus.no/informasjon/om-symjehallen",
    checkedAt: "2026-12-30T04:22:07.499Z",
    amenities: {
      sauna: "stupetårn, rutsjebane, barnebasseng og sauna",
      divingTower: "stupetårn, rutsjebane, barnebasseng og sauna",
    },
  },
  {
    sectionId: "no-stryn-symjehall",
    website: "https://www.strynkulturhus.no/informasjon/om-symjehallen",
    visitProof: "Alle under 10 år og alle ikkje-symjedyktige personar skal ha med seg ein symjedyktig person over 16 år i vatnet",
    note: "Barn under 10 år og alle som ikkje kan symje, skal ha med ein symjedyktig person over 16 år i vatnet.",
    destination: ["Stryn symjehall","Stryn symjehall","4651","Stryn symjehall","Tinggata 18","indoor",false],
    digest: "d424ac1d76f76ddb985b1be5abb8ad65a3db6e9e48eb8aafe1ee627637ef56fa",
    pdfPage: 1,
    url: "https://cdn.sanity.io/files/y0a86khn/production/bc64cfe7a3d69e80e5d8cd096b4e004a6003fff8.pdf",
    checkedAt: "2026-12-30T08:05:42.704Z",
  },
  {
    sectionId: "no-surnadal-svommehall",
    visitProof: "Svømmehallen har kortautomat.",
    note: "Du kan betale med kort i automaten i symjehallen.",
    destination: ["Surnadal svømmehall","Surnadal kommune","1566","Surnadal svømmehall","Øyatrøvegen 20, 6650 Surnadal","indoor",false],
    digest: "59aaf69c24498332f5867a41635d727676b71d2c2f532d1046a2c3046ec97083",
    url: "https://www.surnadal.kommune.no/tenester/kultur-idrett-og-fritid/idrettsaktivitetar-og-anlegg/idrettsanlegg/svommehall/",
    checkedAt: "2026-12-30T04:22:07.641Z",
  },
  {
    sectionId: "no-sykkylven-svommehall",
    visitProof: "Adresse Sykkylven symjehall er lokalisert ved sidan av Sykkylven kulturhus. Kyrkjevegen 2 6230 SYKKYLVEN",
    note: "Du finn symjehallen ved sida av Sykkylven kulturhus i Kyrkjevegen 2.",
    destination: ["Sykkylven Svømmehall","Sykkylven kommune","1528","Sykkylven Svømmehall","Kyrkjevegen 2","indoor",false],
    digest: "4dd18946c643ce30cfee057c13139f93113536ffc1d1b1ea8f3e1cef8c45cb2e",
    url: "https://www.sykkylven.kommune.no/tenester/kultur-idrett-og-friluftsliv/idrett-og-friluftsliv/idrettsanlegg/sykkylven-symjehall/",
    checkedAt: "2026-12-30T04:22:07.742Z",
  },
  {
    sectionId: "no-tastahallen",
    website: "https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/tastahallen/",
    visitProof: "Når hallene er åpne kan alle barn opp til og med 16 år, som er bosatt i Stavanger bruke Tastahallen, Hetlandshallen, Kvernevik og Hundvåg svømmehall, Rennesøyhallen og Finnøy svømmebasseng gratis. I tillegg vil også en voksen som følger barnet i svømmehallen komme inn gratis Kvernevik svømmehall Regler for gratis svømming Ordningen gir gratis adgang til barnet og én voksen, som følger barnet i svømmehallene. Tilbudet følger skoleruten, men er i tillegg åpent i skolenes høst- og vinterferie.",
    note: "Barn til og med 16 år som bor i Stavanger, og én voksen som følger barnet, kommer gratis inn i skoleåret og i høst- og vinterferien.",
    destination: ["Tastahallen","Stavanger kommune","1103","Tastahallen","Fredtunveien 10","indoor",false],
    digest: "7ddd310181cc44100578a378b2deb3ad66fb19b6927148c247ec718de1817434",
    url: "https://www.stavanger.kommune.no/gratissvomming",
    checkedAt: "2026-12-30T04:58:00.631Z",
  },
  {
    sectionId: "no-tomrefjord-svommehall",
    website: "https://www.vestnes.kommune.no/tenester/kultur-idrett-og-fritid/idrett/svomming/tomrefjord-svommehall/",
    destination: ["Tomrefjord svømmehall","Tomrefjord IL","1535","Tomrefjord svømmehall","Nybøvegen 2, 6393 Tomrefjord","indoor",false],
    digest: "dfe4d614143b8f0dbdd7366aa573c18003e9ead30ad105ca6af6602fb35b7596",
    url: "https://www.vestnes.kommune.no/tenester/kultur-idrett-og-fritid/idrett/idretts-og-narmiljoanlegg/",
    checkedAt: "2026-12-30T04:24:34.281Z",
    amenities: {
      gym: "Tomrefjord idrettsbygg Nybøvegen 2, 6393 Tomrefjord Fleirbrukshall 26 x 23 m, svømmehall 12,5 x 25 m, klatrevegg, turnhall, sosialrom og styrketreningsrom.",
    },
  },
  {
    sectionId: "no-tonsberg-svommehall",
    visitProof: "Du må ha med egen hengelås til garderobeskap. Det er mulig å kjøpe hengelås i svømmehallen.",
    note: "Ta med egen hengelås til garderobeskapet, eller kjøp en i svømmehallen.",
    destination: ["Tønsberg svømmehall","Tønsberg kommune","3905","Tønsberg svømmehall","Wilhelm Wilhelmsens vei 1, 3112 Tønsberg","indoor",false],
    digest: "453472ff3775eb4b57dd69402ade9cb5c0741c276220b2f298e6e2bab8add5df",
    url: "https://www.tonsberg.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall/tonsberg-svommehall/",
    checkedAt: "2026-12-30T04:22:08.102Z",
    amenities: {
      gym: "Tønsberg svømmehall har to basseng, badstu i garderobene og eget trimrom i underetasjen.",
      divingTower: "Der er det stupebrett og tårn på én, tre og fem meter.",
    },
  },
  {
    sectionId: "no-totenbadet",
    website: "https://www.totenbadet.no/",
    destination: ["Totenbadet","Totenbadet","3443","Totenbadet","Storgata 4, 2830 Raufoss","indoor",false],
    digest: "140698f28529e4ee9b12d02996cf4d209863cb2085d60f58a5e1c15bc7cd28b3",
    url: "https://www.totenbadet.no/b%C3%B8lgen-bistro",
    checkedAt: "2026-12-30T04:34:35.006Z",
    amenities: {
      cafe: "Bølgen Bistro Servering av mat, is og drikke.",
    },
  },
  {
    sectionId: "no-totenbadet",
    website: "https://www.totenbadet.no/",
    visitProof: "Barn under ti år må være i følge med ansvarlig badende over 16 år.",
    note: "Barn under 10 år må følges av en badende ledsager over 16 år som har ansvar for dem.",
    destination: ["Totenbadet","Totenbadet","3443","Totenbadet","Storgata 4, 2830 Raufoss","indoor",false],
    digest: "95d9c4ec0a5cb53a48819b70e648725a7546bebfcb542e6d754e118499509324",
    url: "https://www.totenbadet.no/om-oss",
    checkedAt: "2026-12-30T04:34:39.848Z",
    amenities: {
      divingTower: "svømmebasseng med stupetårn",
      accessible: "Vi har også handicap/familie-garderobe",
      relaxArea: "totelrenovert relax-avdelingen",
    },
  },
  {
    sectionId: "no-toyenbadet",
    destination: ["Tøyenbadet","Oslo kommune","0301","Tøyenbadet","Helgesens gate 90, 0563 Oslo","indoor",false],
    digest: "411602f0868d25e3c254b12b2a318ba7a406f4d82d270bb1e5501471845dc836",
    url: "https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/toyenbadet/",
    checkedAt: "2026-12-30T04:21:23.098Z",
    amenities: {
      cafe: "Vi ønsker velkommen til Tøyenbadet Kafé",
    },
  },
  {
    sectionId: "no-tromsobadet",
    website: "https://www.tromsobadet.no/",
    destination: ["Tromsøbadet","Tromsøbadet","5501","Tromsøbadet","Templarheimvegen 35, 9010 Tromsø","indoor",false],
    digest: "3d739038772cecd27cf2d668f51f73887e002175a0c2ce0698f3f1745f0f3387",
    url: "https://www.tromsobadet.no/en/pools-sauna-and-facilities",
    checkedAt: "2026-12-30T06:03:06.026Z",
    amenities: {
      accessible: "Separate women’s and men’s changing rooms are available, along with an accessible unisex changing area for visitors who cannot use the main facilities.",
      hotTub: "38°C Hot tubs Let the bubbles round off your visit in the wellness area. One of the hot tubs looks towards the mountains on Kvaløya.",
    },
  },
  {
    sectionId: "no-tynset-svommehall",
    visitProof: "Barn under 13 år må være i følge med en voksen.",
    note: "Barn under 13 år må ha med en voksen.",
    destination: ["Tynset svømmehall","Tynset kommune","3427","Tynset svømmehall","Ramm Østgaards gate 6, 2500 Tynset","indoor",false],
    digest: "9eed35164f43f9527ffb2fdfa7db3d831a0d00102c60a9087bd66c79fcb242ec",
    url: "https://www.tynset.kommune.no/tjenester/kultur-fritid-og-turistinformasjon/idrett-og-mosjon/svommehallen/",
    checkedAt: "2026-12-30T04:22:08.071Z",
    amenities: {
      classes: "TIF Svømmegruppe. Svømmeskole.",
    },
  },
  {
    sectionId: "no-vannkanten-badeland",
    visitProof: "Klatrevegg med trygg landing i bassenget For alle Stupebrett",
    note: "Badelandet har stupebrett og en klatrevegg der du lander i bassenget.",
    destination: ["Vannkanten badeland","Vannkanten badeland","4601","Vannkanten badeland","Loddefjordveien 2, 5171 Loddefjord","indoor",false],
    digest: "9b170ae4fedf617c666bbfd07586ed9f84056305a9c720d4a075a6374249360a",
    url: "https://vestkantenopplevelser.no/badeland",
    checkedAt: "2026-12-30T04:22:08.303Z",
  },
  // The gym itself explicitly names Vannkanten and its own separately
  // purchased membership/add-on; do not imply swimming admission includes gym.
  { sectionId:"no-vannkanten-badeland",website:"https://vestkantenopplevelser.no/badeland",
    destination:["Vannkanten badeland","Vannkanten badeland","4601","Vannkanten badeland","Loddefjordveien 2, 5171 Loddefjord","indoor",false],
    url:"https://www.sats.no/treningssenter/bergen/vestkanten",
    checkedAt:"2026-12-31T15:12:38.131Z",digest:"d9e4b5986a0a9ad01dd1a36598f4a2e457fe494c6d826911d9550626fa581e82",
    amenities:{gym:"Som medlem får du tilgang til Vannkanten Badeland for 200 kr/mnd (man-fre), inkl. 50 % rabatt på Relax-avdelingen."},
    visitLinkTitle:"Separat treningssenter – SATS Vestkanten",visitProof:"Som medlem får du tilgang til Vannkanten Badeland",
    supplementalVisit:{prior:{url:"https://vestkantenopplevelser.no/badeland",checkedAt:"2026-12-30T04:22:08.303Z"},
      priorNotes:["Badelandet har stupebrett og en klatrevegg der du lander i bassenget."],
      proof:"Som medlem får du tilgang til Vannkanten Badeland",note:"SATS Vestkanten er et separat treningssenter i samme senter. SATS-medlemmer kan kjøpe eget badelandstillegg på hverdager; avklar treningsadgang og medlemskap hos SATS."} },
  {
    sectionId: "no-vannkanten-badeland",
    website: "https://vestkantenopplevelser.no/badeland",
    destination: ["Vannkanten badeland","Vannkanten badeland","4601","Vannkanten badeland","Loddefjordveien 2, 5171 Loddefjord","indoor",false],
    digest: "1db2344bd3c0097ed2baeab34251d2c66d68785f8865598af1c00b3a59f74621",
    url: "https://vestkantenopplevelser.no/priser",
    checkedAt: "2026-12-30T04:23:58.760Z",
    amenities: {
      relaxArea: "Gjelder ikke Relax-avdelingen.",
    },
  },
  {
    sectionId: "no-vannkanten-badeland",
    website: "https://vestkantenopplevelser.no/badeland",
    destination: ["Vannkanten badeland","Vannkanten badeland","4601","Vannkanten badeland","Loddefjordveien 2, 5171 Loddefjord","indoor",false],
    digest: "e357402f7232917ddfbd91ff40b3a5657ce5d47d2db6c646c105d484ba797299",
    url: "https://vestkantenopplevelser.no/relax",
    checkedAt: "2026-12-30T04:55:39.478Z",
    amenities: {
      hotTub: "Badstu Utendørs boblebad Steam badstu",
      sauna: "nyte varmen i badstuen og steamrommet.",
    },
  },
  {
    sectionId: "no-vannkanten-badeland",
    website: "https://vestkantenopplevelser.no/badeland",
    destination: ["Vannkanten badeland","Vannkanten badeland","4601","Vannkanten badeland","Loddefjordveien 2, 5171 Loddefjord","indoor",false],
    digest: "efd3832c9ed27e8124a6ddd780d138b5c8624eea746ee235905786acaaefc8ab",
    url: "https://www.visitbergen.com/ting-a-gjore/vestkanten-badeland-p823523",
    checkedAt: "2026-12-30T07:01:15.234Z",
    amenities: {
      cafe: "mat og drikke på ”stranden”",
    },
  },
  {
    sectionId: "no-vardo-svommehall",
    website: "https://www.vardo.kommune.no/tjenester/kultur-idrett-og-fritid/idrettsanlegg/svommehall",
    visitProof: "Ved inngang – vis QR-koden Når du ankommer Vardø svømmehall: • Åpne QR-koden fra e-posten eller TicketCo-appen.",
    note: "Vis QR-koden fra e-posten eller TicketCo-appen på mobilen ved inngangen.",
    destination: ["Vardø svømmehall","Vardø kommune","5634","Vardø svømmehall","Kirkegata 4, 9950 Vardø","indoor",false],
    digest: "e023359d6588f842d0f411ea10d523bc1d769f4ae06c7baa1af5a40407cfd994",
    url: "https://www.vardo.kommune.no/tjenester/kultur-idrett-og-fritid/idrettsanlegg/svommehall/bruk-av-ticketco-informasjon",
    checkedAt: "2026-12-30T04:58:47.406Z",
  },
  {
    sectionId: "no-vennesla-svommehall",
    visitProof: "25 meters konkurransebasseng, stupeanlegg, opplæringsbasseng",
    note: "Ved siden av konkurransebassenget på 25 meter har hallen stupeanlegg og eget opplæringsbasseng.",
    destination: ["Vennesla Svømmehall","Vennesla kommune","4223","Vennesla Svømmehall","Skolevegen 7, 4700 Vennesla","indoor",false],
    digest: "e178f07bb5a5ef30784d44e85302a3a2f1ddc46faab33d8e8b181dc669cda85b",
    url: "https://www.vennesla.kommune.no/kulturhuset/tjenester/svommehall-og-idrettsanlegg/svommehall/",
    checkedAt: "2026-12-30T04:22:08.395Z",
  },
  {
    sectionId: "no-vennesla-svommehall",
    website: "https://www.vennesla.kommune.no/kulturhuset/tjenester/svommehall-og-idrettsanlegg/svommehall/",
    destination: ["Vennesla Svømmehall","Vennesla kommune","4223","Vennesla Svømmehall","Skolevegen 7, 4700 Vennesla","indoor",false],
    digest: "3ef738c34a1c4a47895694b0af68678a43cdfe9623964bbc29ae623e45c57698",
    url: "https://www.vennesla.kommune.no/kulturhuset/tjenester/svommehall-og-idrettsanlegg/svommehall/fasiliteter-og-kafe/",
    checkedAt: "2026-12-30T04:35:39.530Z",
    amenities: {
      divingTower: "Stupeanlegg med 1 meter svikt, 3 meter svikt og plattform og 5 meter plattform.",
      gym: "Aktivitetsrom for dans og drama Treningsrom",
    },
  },
  {
    sectionId: "no-vestkantbadet",
    website: "https://www.sommerrohouse.com/vestkantbadet/bath-wellness/",
    destination: ["Vestkantbadet","Sommerro","0301","Vestkantbadet","Sommerrogata 1, 0255 Oslo","indoor",false],
    digest: "a0f0a2b61973073815bfdfa3cf1592788a2d6e285486395622b7ffc32e569708",
    url: "https://www.sommerrohouse.com/mat-og-drikke/",
    checkedAt: "2026-12-30T06:03:19.567Z",
    amenities: {
      cafe: "er restaurantene åpne for alle og perfekt for gruppesamlinger",
    },
  },
  // The actual project engineer identifies the therapy pool's handicap
  // lift. The 2026 Asker Open organiser corroborates access for Para athletes.
  // This is a documented partial feature, not a guarantee of working lifts.
  {
    sectionId:"no-holmen-svommehall",
    destination:["Holmen svømmehall","Asker kommune","3203","Holmen svømmehall","Devikveien 6, 1394 Nesbru","indoor",false],
    website:"https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/",
    url:"https://verkis.gl/projekter/bygninger/holmen-svoemmehal/",
    checkedAt:"2026-12-31T15:57:14.729Z",digest:"11f9b6ace93ce143d6cec9f960997ba0676452ea6f7abb9fe3234cd0aafead94",
    amenities:{accessible:"terapibassin (12,5×12,5m) med hæve/sænkebund og handicap-elevator"},
    visitLinkTitle:"Tilrettelagt varmtvannsbasseng – prosjektbeskrivelse",visitProof:"terapibassin (12,5×12,5m) med hæve/sænkebund og handicap-elevator",
    supplementalVisit:{prior:{url:"https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/fakta-om-holmen-svommehall/",checkedAt:"2026-12-12T09:53:08.421Z"},
      proof:"terapibassin (12,5×12,5m) med hæve/sænkebund og handicap-elevator",note:"Prosjekterende ingeniør dokumenterer bassengheis i varmtvannsbassenget. Kontakt hallen før besøk for å avtale hjelp og bekrefte hvilke hjelpemidler som er tilgjengelige."},
  },
  // Røyken's exact public FAQ names partial available aids but bars personal
  // aids in the wet area. Their type and the route into the water are unknown.
  {
    sectionId:"no-roykenbadet",
    destination:["Røykenbadet","Røykenbadet","3203","Røykenbadet","Bassengveien 1, 3440 Røyken","indoor",false],
    website:"https://www.roykenbadet.no/",
    url:"https://www.roykenbadet.no/info-om-bad-/-faq",
    checkedAt:"2026-12-31T15:56:43.006Z",digest:"281a6207155e870e6d24c7d045c3d1fead6237b25d044fcf1999abbd18860240",
    visitLinkTitle:"Praktisk informasjon – hjelpemidler",visitProof:"Svømmehallen har imidlertid noen hjelpemidler tilgjengelig.",
    supplementalVisit:{prior:{url:"https://www.roykenbadet.no/info-om-bad-/-faq",checkedAt:"2026-12-12T09:56:32.749Z"},
      proof:"Egne hjelpemidler for funksjonshemmede kan ikke benyttes i svømmehallen av hygieniske årsaker. Svømmehallen har imidlertid noen hjelpemidler tilgjengelig.",
      note:"Egne hjelpemidler kan ikke tas med i svømmehallen av hygieniske hensyn. Hallen har enkelte hjelpemidler, men oppgir ikke type eller adkomst til vannet. Avklar behov med Røykenbadet før besøket."},
  },
  // School-issued Asker cards are conditional access, not an ordinary free
  // admission price. Keep independent access rules and admission unchanged.
  ...[
    ["no-holmen-svommehall",["Holmen svømmehall","Asker kommune","3203","Holmen svømmehall","Devikveien 6, 1394 Nesbru","indoor",false],"https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/",{url:"https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/fakta-om-holmen-svommehall/",checkedAt:"2026-12-12T09:53:08.421Z"}],
    ["no-risenga-svommehall",["Risenga Svømmehall","Asker kommune","3203","Risenga Svømmehall","Brages vei 8, 1387 Asker","indoor",false],"https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/risenga-svommehall/",undefined],
    ["no-roykenbadet",["Røykenbadet","Røykenbadet","3203","Røykenbadet","Bassengveien 1, 3440 Røyken","indoor",false],"https://www.roykenbadet.no/",{url:"https://www.roykenbadet.no/info-om-bad-/-faq",checkedAt:"2026-12-12T09:56:32.749Z"}],
  ].map(([sectionId,destination,website,prior])=>({
    sectionId,destination,website,
    url:"https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommekort/",
    checkedAt:"2026-12-31T15:57:15.806Z",digest:"fded01d83f9c0ca15239aa3517995d8c890eb9542158abc543941a368f1e9980",
    visitLinkTitle:"Svømmekort for 2. og 10. trinn – Asker kommune",
    visitProof:"Alle 2. og 10. trinns elever som går på skole og/eller bor i Asker kommune får gratis inngang på Røykenbadet, Risenga svømmehall og Holmen Svømmehall.",
    supplementalVisit:{prior,proof:"Svømmekortet gjelder fra første til siste skoledag (og kan selvsagt benyttes i høst-, jul-, vinter- og påskeferie).",
      note:"Elever på 2. og 10. trinn som bor eller går på skole i Asker får gratis inngang med gyldig svømmekort i skoleåret. Én svømmedyktig voksen 18+ kan følge en elev på 2. trinn gratis og skal være med i vannet. Kortet dekker ikke vanndisco eller bursdagsarrangement på Risenga og Røykenbadet. Glemt kort: vanlig billettpris."},
  })),

  // The regional tourist organisation identifies this specific foyer food
  // kiosk; the municipality separately confirms that the kiosk exists.
  {
    sectionId:"no-kjolnesbadet",
    destination:["Kjølnesbadet","Porsgrunn kommune","4001","Kjølnesbadet","Kjølnes Ring 60","indoor",false],
    website:"https://www.porsgrunn.kommune.no/kultur-idrett-fritid-og-frivillighet/idrett/svoemmehall/",
    url:"https://www.visittelemark.info/porsgrunn/ting-a-gjore/kjolnesbadet-p5536063",
    checkedAt:"2026-12-31T16:06:07.999Z",digest:"c48824e32f8a11ec2ea0773dc5a66a07d40dbfc585a2fbf479a6782d5ee1fda9",
    amenities:{cafe:"I foajeen ved Kjølnesbadet er det en åpen kiosk i svømmehallens åpningstid. Kiosken selger varm og kald drikke, samt diverse kioskvarer."},
    visitLinkTitle:"Kiosk og matservering – Visit Telemark",visitProof:"Kiosken selger varm og kald drikke, samt diverse kioskvarer.",
    supplementalVisit:{prior:{url:"https://www.porsgrunn.kommune.no/kultur-idrett-fritid-og-frivillighet/idrett/svoemmehall/",checkedAt:"2026-12-12T12:19:31.626Z"},
      priorNotes:["Barn under 10 år skal ha med en svømmedyktig voksen over 16 år i vannet hele tiden. Hinderløypa settes ut lørdag og søndag."],
      proof:"Du kan ikke ta med mat og drikke inn i selve bassengområdet, men det er et hyggelig sitteområde i foajeen for bevertning.",
      note:"Kiosken i foajeen selger varm og kald drikke og kioskvarer. Mat og drikke kan ikke tas med inn i bassengområdet."},
  },
  // Rjukanbadet publishes the café on its current dynamic visitor page;
  // the local tourism organisation provides a stable separate textual source.
  {
    sectionId:"no-rjukanbadet",
    destination:["Rjukanbadet","Rjukanbadet","4026","Rjukanbadet","Svaddevegen 6, 3660 Rjukan","mixed",false],
    website:"https://rjukanbadet.no/",
    url:"https://visitrjukan.com/p/rjukanbadet/",
    checkedAt:"2026-12-31T16:03:32.606Z",digest:"a305d224a92a4551d4138d9eea127e5ad8d444c16b9d633837c89f0aad96c6dc",
    amenities:{cafe:"kafeteria og trimrom"},
  },
  // The operator's live visitor page links this exact public safety-rule
  // document. Pin the verified bytes, never commit the downloaded PDF.
  {
    sectionId:"no-rjukanbadet",
    destination:["Rjukanbadet","Rjukanbadet","4026","Rjukanbadet","Svaddevegen 6, 3660 Rjukan","mixed",false],
    website:"https://rjukanbadet.no/",
    url:"https://rjukanbadet.no/docs/baderegler.pdf",
    checkedAt:"2026-12-31T16:04:46.671Z",digest:"81351a3e6a46f0cef5e5dbf4756a51092cb534fcf5d3f779ea9101bd9c32bcb7",pdfPage:1,
    visitLinkTitle:"Baderegler (PDF) – Rjukanbadet",
    visitProof:"Du må være fylt 10 år, og svømmedyktig for å bade alene. • Svømmedyktig voksen kan ha ansvar for opptil 3 barn under 12 år.",
    note:"Barn under 10 år må ha følge av en svømmedyktig voksen i hele anlegget. For å bade alene må man ha fylt 10 år og kunne svømme. Én svømmedyktig voksen kan ha ansvar for maks 3 barn under 12 år. Godkjent badetøy kreves; bleiebarn skal bruke badebleie. Medbrakt mat og drikke er ikke tillatt. Mobil, foto og elektronisk utstyr er forbudt i garderober, dusj og bassengområder.",
  },

  // Link to the public source with the searchable registered venue ID.
  {
    sectionId:"no-kragero-svommehall",website:"https://www.kragero.kommune.no/tjenester/kultur-idrett-og-fritid/idrett-og-friluftsliv/idrett/apningstider-svommehallen/",
    destination:["Kragerø svømmehall","Kragerø kommune","4014","Kragerø svømmehall","Biørneveien 1, 3770 Kragerø","indoor",false],
    url:"https://backoffice.anleggsregisteret.no/map-search",registryId:"29681",checkedAt:"2026-12-31T16:13:00.000Z",digest:"82ec6f9024f1ae5b41886f809aae2f5a23ea563de379b9618c717b7438d8c8c8",
    visitLinkTitle:"Anleggsregisteret – søk på anleggsnr. 29681",visitProof:"Kragerø svømmehall · anleggsnummer 29681",
  },
  {
    sectionId:"no-stryn-symjehall",website:"https://www.strynkulturhus.no/informasjon/om-symjehallen",
    destination:["Stryn symjehall","Stryn symjehall","4651","Stryn symjehall","Tinggata 18","indoor",false],
    url:"https://backoffice.anleggsregisteret.no/map-search",registryId:"2082",checkedAt:"2026-12-31T16:13:00.000Z",digest:"602863f54c8f6dbda4f9f77d1a5fc2dd9c049acf750618b9c2a8a8ea3761c6eb",
    visitLinkTitle:"Anleggsregisteret – søk på anleggsnr. 2082",visitProof:"Stryn symjehall, treningsbasseng · anleggsnummer 2082",
  },
  {
    sectionId:"no-undarheim-svommehall",website:"https://www.kvinnherad.kommune.no/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/symjehallar",
    destination:["Undarheim symjehall","Kvinnherad kommune","4617","Undarheim symjehall","Røsslandsvegen 5, 5460 Husnes","indoor",false],
    url:"https://backoffice.anleggsregisteret.no/map-search",registryId:"44581",checkedAt:"2026-12-31T16:13:00.000Z",digest:"ea396912478dbdd46091e1ce3f564c26b1b2bfb751684b7e16742441d7793104",
    visitLinkTitle:"Anleggsregisteret – søk på anleggsnr. 44581",visitProof:"Undarheim skule, Husnes symjebasseng · anleggsnummer 44581",
  },

  { sectionId:"no-sorlandsbadet",website:"https://sorlandsbadet.no/",
    destination:["Sørlandsbadet","Sørlandsbadet","4225","Sørlandsbadet","Agnefestveien 200, 4580 Lyngdal","indoor",false],
    url:"https://backoffice.anleggsregisteret.no/map-search",registryId:"51814",checkedAt:"2026-12-31T16:17:19.569Z",
    digest:"acd21633000a1db889484ac99c911666d4bbb6141ca3e0e8e9ea79c53383d952",
    visitLinkTitle:"Anleggsregisteret – søk på anleggsnr. 51814",visitProof:"Sørlandsbadet 25m basseng · anleggsnummer 51814",
  },

  // Public food and drink services within the multi-purpose complex;
  // not in-pool service or necessarily open during every swim session.
  { sectionId:"no-hitrahallen-svommebasseng",website:"https://www.hitrahallen.com/svommehall/",
    destination:["Hitrahallen svømmehall","Hitrahallen","5056","Hitrahallen svømmehall","Fv714 1350, 7240 Hitra","indoor",false],
    url:"https://www.hitrahallen.com/bowlinghall/",
    checkedAt:"2027-01-01T00:19:42.104Z",digest:"fe5085bc4da3e5fa0ee8af2cd4135fc7ffa3693bf8059f2eca3097c77ae5db18",
    amenities:{cafe:"Kiosk med snacks og drikke"},
    amenityGuidance:{cafe:"Kiosk med snacks og drikke i bowlingdelen av Hitrahallen. Sjekk kioskens egne åpningstider."} },
  { sectionId:"no-stryn-symjehall",website:"https://www.strynkulturhus.no/informasjon/om-symjehallen",
    destination:["Stryn symjehall","Stryn symjehall","4651","Stryn symjehall","Tinggata 18","indoor",false],
    url:"https://www.strynkulturhus.no/informasjon/om-stryn-kulturhus",
    checkedAt:"2027-01-01T00:19:42.125Z",digest:"fb5e9da92b7ead246cb690be01532474c95b348a970d7472139c3ca54a414a00",
    amenities:{cafe:"Vi har også gode vaflar, kjeks, is og diverse andre godsaker i frå kaffibaren og kiosken vår."},
    amenityGuidance:{cafe:"Kaffibar og kiosk i Stryn kulturhus, med eige opningstilbod. Sjekk om dei er opne ved besøket."} },
  { sectionId:"no-djupet-aukra-kulturhus",website:"https://www.aukra.kommune.no/tenester/kultur-fritid-og-frivilligheit/fritid/svommebasseng/",
    destination:["Djupet – Aukra kulturhus","Aukra kommune","1547","Djupet – Aukra kulturhus","Aukraringen 3, 6480 Aukra","indoor",false],
    url:"https://aukrakulturhus.no/article/laurdagskaf",
    checkedAt:"2027-01-01T00:19:42.254Z",digest:"6acc0bef819f66589bc8108a5e4febeef85339e72ab06659c22965c328814af4",
    amenities:{cafe:"Laurdagskafé kl. 11–15 i Aukra kulturhus"},
    amenityGuidance:{cafe:"Frivillig laurdagskafé ved Soltun scene i kulturhuset. Våren 2027 er nokre datoar utan arrangør; sjekk den aktuelle laurdagen før besøket."} },
  { sectionId:"no-nesodden-folkebad",website:"https://nesodden.friskus.com/events/2a14f6c6-f27c-466a-8043-37bf2d5416e4",
    destination:["Nesodden folkebad","Nesodden kommune","3212","Nesodden folkebad","Bjørnemyrveien 11, 1453 Bjørnemyr","indoor",false],
    url:"https://www.sjostjerna.com/svommeskolen/",
    checkedAt:"2026-12-31T23:54:16.184Z",digest:"e28f45c2087eee9e837b1f520d90d053790e0e231322a58c044d8bc7c000aa70",
    amenities:{classes:"Svømmeskole på Sunnaas og Myklerud er åpen for kontinuerlig påmelding på Trygg-i-vann kursportalen."},
    amenityGuidance:{classes:"Sjøstjerna SLK tilbyr svømmeskole i bassenget på Sunnaas med kvalifiserte instruktører. Velg Sunnaas ved påmelding; Myklerud er et annet basseng. Ikke ordinært folkebad."} },

  // Current private gym partner pages identify the exact pool locations
  // and membership relationship. These are separate gym entitlements; no
  // changes to the price or schedule of a public swimming ticket.
  { sectionId:"no-karmoyhallen",website:"https://www.karmoy.kommune.no/innbygger/kultur-og-fritid/karmoyhallen/",
    destination:["Karmøyhallen","Karmøy kommune","1149","Karmøyhallen","Eidsbakkane 13, 4250 Kopervik","indoor",false],
    url:"https://www.mova.no/treningssenter/karmoy",
    checkedAt:"2027-01-01T00:17:29.949Z",digest:"c22fd2f9ce3b1450daa714636e9e343305dc8387c029935c755fa357822f7445",
    amenities:{gym:"MOVA Karmøy ligger ved Karmøyhallen i Kopervik"},
    amenityGuidance:{gym:"Separat MOVA treningssenter ved Karmøyhallen; svømmehall følger med i deres medlemskap. Treningssenter er ikke inkludert i ordinær kommunal badebillett."} },
  { sectionId:"no-atlanterhavsbadet",website:"https://www.atlanterhavsbadet.no/",
    destination:["Atlanterhavsbadet","Atlanterhavsbadet","1505","Atlanterhavsbadet","Dalaveien 16, 6511 Kristiandsund","indoor",false],
    url:"https://www.mova.no/treningssenter/kristiansund",
    checkedAt:"2027-01-01T00:17:30.064Z",digest:"e82f998154f235b6ea9a3de06e86ec81b2d7927cc802b5532cc2bdc1fc8d5d5c",
    amenities:{gym:"MOVA Kristiansund ligger sentralt i byen, i lokalene til Atlanterhavsbadet."},
    amenityGuidance:{gym:"Separat MOVA treningssenter i Atlanterhavsbadet. Medlemskap kan inkludere bading; kontroller treningssenterets vilkår."} },
  { sectionId:"no-kongstenbadet",website:"https://www.fredrikstad.kommune.no/tjenester/idrett-aktivitet-og-friluftsliv/svoemmehaller/kongstenbadet-svoemmehall/",
    destination:["Kongstenbadet svømmehall","Fredrikstad kommune","3107","Kongstenbadet svømmehall","Torsnesveien 12, 1630 Fredrikstad","indoor",false],
    url:"https://www.mova.no/treningssenter/gamle-fredrikstad",
    checkedAt:"2027-01-01T00:17:30.357Z",digest:"ad1e789032323744ce521f3252c322902735ef1189579bbc85999228f0b0b8e6",
    amenities:{gym:"Med aktivt medlemskap får du også tilgang til Kongstenbadet med badstue"},
    amenityGuidance:{gym:"Separat MOVA treningssenter i Installatøren Arena (Kongstenanlegget). Deres medlemskap gir tilgang til badet innenfor gjeldende vilkår; ordinær badebillett er ikke gymmedlemskap."} },
  { sectionId:"no-ringeriksbadet",website:"https://ringeriksbadet.no/",
    destination:["Ringeriksbadet","Ringeriksbadet","3310","Ringeriksbadet","Furuhallveien 17A, 3512 Hønefoss","indoor",false],
    url:"https://www.mova.no/treningssenter/honefoss/helgelandsmoen",
    checkedAt:"2027-01-01T00:17:30.179Z",digest:"d37a06b1d9f0a46590b13a55bcb4685838a3750719c3eca8d681d22f880937b5",
    amenities:{gym:"MOVA Helgelandsmoen ligger vegg i vegg med Ringeriksbadet"},
    amenityGuidance:{gym:"Separat MOVA treningssenter vegg i vegg med badet. Kvalifisert medlemskap kan gi tilgang til badet; se gjeldende vilkår hos MOVA."} },
  { sectionId:"no-osbadet",website:"https://www.osbadet.no/",
    destination:["Osbadet","Osbadet","4624","Osbadet","Idrettsvegen 39, 5210 Os","indoor",false],
    url:"https://www.mova.no/treningssenter/os/kuventrae",
    checkedAt:"2027-01-01T00:17:30.283Z",digest:"d0db8be9f63c4a1300a299c556ae6c0068d078a8279c7bbe16509d579d0c71f4",
    amenities:{gym:"MOVA Kuventræ ligger inne i Osbadet, midt i idrettsparken på Kuventræ."},
    amenityGuidance:{gym:"Separat MOVA treningssenter inne i Osbadet. Deres medlemskap gir tilgang til badet på hverdager etter gjeldende vilkår."} },
  // Hotel-stay benefit differs from a day ticket in the hotel waterpark;
  // the hotel identifies the adjoining gym and its guest access explicitly.
  { sectionId:"no-badeparken-i-langesund",website:"https://badeparken.no/badeparken",
    destination:["Badeparken Langesund","Quality Hotel Skjærgården","4012","Badeparken Langesund","Stathelleveien 35, 3970 Langesund, Norge","mixed",false],
    url:"https://www.strawberry.no/hotell/norge/langesund/quality-hotel-skjargarden/familiehelg/",
    checkedAt:"2027-01-01T00:17:30.447Z",digest:"93e3c0cd4eec509ab8cf7409d4d314bf0cb7dd526a0ca9d373eeb4d370104305",
    amenities:{gym:"MOVA treningssenter ligger vegg i vegg med hotellet og kan brukes fritt av våre gjester."},
    amenityGuidance:{gym:"MOVA treningssenter ligger vegg i vegg med hotellet. Hotellets oppholdsgjester får eget nøkkelkort i resepsjonen; ikke inkludert i ordinær badeparkbillett."} },
  // Separate providers/complex areas; never imply that ordinary swim admission
  // grants access to the gym or organised club training.
  { sectionId:"no-nes-svommehall",website:"https://www.nes.kommune.no/tjenester/kultur-og-aktivitet/nes-svommehall/",
    destination:["Nes svømmehall","Nes kommune","3228","Nes svømmehall","Kjuushagen 9, 2150 Årnes","indoor",false],
    url:"https://www.atletico.no/om-oss.html",
    checkedAt:"2027-01-01T01:13:48.858Z",digest:"ce6f3c3bc5c500c658600d703bcccb8dc4b211d51e969709294894435c2c3644",
    amenities:{gym:"vegg i vegg med nes svømmehall."},
    amenityGuidance:{gym:"Separat Atletico treningssenter i Neshallen, vegg i vegg med Nes svømmehall. Eget medlemskap og adgangsvilkår; badebillett gir ikke automatisk gymtilgang."} },
  { sectionId:"no-valle-kultursenter-symjehall",website:"https://www.valle.kommune.no/tenester/kultur-og-fritid/fritidsbading-og-badstova/",
    destination:["Valle kultursenter symjehall","Valle kommune","4221","Valle kultursenter symjehall","Harstadvegen 67, 4747 Valle","indoor",false],
    url:"https://www.valle-il.no/%3A/valle/%3A/Medlemskap_Valle_Il%2C_Tilgang_Moykjerom.html",
    checkedAt:"2027-01-01T01:13:48.690Z",digest:"43dd8881f90c25bbfe4ef0a95d9d7521fc523ac194dd3d31f6c44cc17b844214",
    amenities:{gym:"Valle IL og Valle kommune samarbeider om å drive treningsroma som ligg i Vallehalli."},
    amenityGuidance:{gym:"Treningsromma i tilgrensande Vallehalli blir drivne av Valle IL og kommunen. Møykjeromet, styrketrening og spinning krev eige medlemskap og avgift."} },
  { sectionId:"no-borkenes-svommehall",website:"https://www.kvafjord.kommune.no/tjenester/kultur-og-fritid/borkenes-svommehall",
    destination:["Borkenes svømmehall","Kvæfjord kommune","5510","Borkenes svømmehall","Husbyveien 3, 9475 Borkenes","indoor",false],
    url:"https://www.kvafjord.kommune.no/tjenester/kultur-og-fritid/kvaefjordhallen",
    checkedAt:"2027-01-01T01:13:48.774Z",digest:"374d4f1450a0e564b082c8acfe91a95248a8f81e46c77a2cbe2806ed29b091b1",
    amenities:{gym:"treningsrom med treningsapparater, svømmehall"},
    amenityGuidance:{gym:"Kvæfjordhallen har et eget treningsrom med treningsapparater i samme bygg som svømmehallen. Avklar adgang og eventuell leie med kommunen; ordinær badebillett er ikke bekreftet å gi tilgang."} },
  {sectionId:"no-borkenes-svommehall",website:"https://www.kvafjord.kommune.no/tjenester/kultur-og-fritid/borkenes-svommehall",
    destination:["Borkenes svømmehall","Kvæfjord kommune","5510","Borkenes svømmehall","Husbyveien 3, 9475 Borkenes","indoor",false],
    url:"https://www.kvafjord.kommune.no/tjenester/kultur-og-fritid/kvaefjordhallen",
    checkedAt:"2027-01-01T02:39:24.371Z",digest:"374d4f1450a0e564b082c8acfe91a95248a8f81e46c77a2cbe2806ed29b091b1",
    amenities:{cafe:"svømmehall, kafeteria, skolerom"},
    amenityGuidance:{cafe:"Kommunen oppgir kafeteria i Kvæfjordhallen, samme bygg som svømmehallen. Avklar egne åpningstider; servering under vanlig folkebad er ikke bekreftet."}},

  { sectionId:"no-grevlingen-svommehall",website:"https://www.vestby.kommune.no/tjenester/kultur-og-idrett/svommehall",
    destination:["Grevlingen svømmehall ","Vestby kommune","3216","Grevlingen svømmehall ","Sonsveien 53, 1555 Son","indoor",false],
    url:"https://www.soontriathlonklubb.no/p/99507/bli-medlem",
    checkedAt:"2027-01-01T01:15:16.950Z",digest:"d74306ccc8a1677d1062e50bcc9b18263fea7a530c501c825ff64b2b6060fde7",
    amenities:{classes:"Treningsavgiften gir deg mulighet til å være med på våre svømmetreninger tre ganger pr uke i Grevlingen svømmehall"},
    amenityGuidance:{classes:"Soon Triathlonklubb tilbyr organiserte svømmetreninger i Grevlingen svømmehall i vintersesongen. Kontakt klubben om medlemskap, nivå og gjeldende treningstid; det er ikke ordinært folkebad."} },
  { sectionId:"no-tysvaertunet-badeanlegg",website:"https://www.tysvertunet.kulturhus.no/bad",
    destination:["Tysværtunet Badeanlegg","Tysværtunet Badeanlegg","1146","Tysværtunet Badeanlegg","Aksdalsvegen 157, 5570 Aksdal","indoor",true],
    url:"https://golfparkencatering.no/gp-cafe",
    checkedAt:"2027-01-01T01:17:23.246Z",digest:"1ed59410e632e3126e330af8120c6eba9346ebff34059397732aa9e91cf917ee",
    amenities:{cafe:"Kafé på Tysværtunet kulturhus i Aksdal"},
    amenityGuidance:{cafe:"GP Café i Tysværtunet kulturhus serverer mat og drikke. Eigne opningstider; kafeen gir ikkje adgang til badeanlegget."} },
  { sectionId:"no-tronderhallen",website:"https://www.levangerarena.no/aktiviteter/svomming-bading/",
    destination:["Trønderhallen","Levanger Arena","5037","Trønderhallen","Høgskolevegen 5, 7600 Levanger","indoor",false],
    url:"https://www.levangerarena.no/tronderhallen/",
    checkedAt:"2027-01-01T01:17:27.019Z",digest:"711bab44e9977c7098c7eaacd9a49f258013fac73632082f584dc6e06444c8cf",
    amenities:{gym:"styrkerom – alt lokalisert på og ved amfiet i flerbrukshallen."},
    amenityGuidance:{gym:"Eget styrkerom ved amfiet i Trønderhallens flerbrukshall. Avklar adgang med Levanger Arena; det er ikke bekreftet at det er inkludert i badebilletten."} },
  // These sources establish adapted changing rooms, not independent entry
  // into the water. Keep that distinction visible to visitors.
  { sectionId:"no-leknes-svommehall",website:"https://www.vestvagoy.kommune.no/samfunn-og-fritid/fritid-frivillighet/svommehall-lofoten-arena/",
    destination:["Lofoten Arena svømmehall","Vestvågøy kommune","1860","Lofoten Arena svømmehall","Idrettsgata 56, 8370 Leknes","indoor",false],
    url:"https://www.lofotenarena.com/nyheter/blog-post-title-four-tf8my",
    checkedAt:"2027-01-01T01:18:43.932Z",digest:"a6b49b88a3f0c5eb326a9d18d5ad538267e06fa481dc673a0a6eea090ff4ed14",
    amenities:{accessible:"familiegarderober og handicapgarderober."},
    amenityGuidance:{accessible:"Lofoten Arena oppgir tilrettelagte garderober i det nye svømmeanlegget. Bassengheis og annen hjelp ned i vannet er ikke bekreftet; avklar med anlegget før besøket."} },
  { sectionId:"no-nannestad-svommehall",website:"https://www.nannestad.kommune.no/tjenester/kultur-og-aktivitet/kultur-fritid-og-idrett/svommehallen/",
    destination:["Nannestad svømmehall","Nannestad kommune","3238","Nannestad svømmehall","Smedstuvegen 6","indoor",false],
    url:"https://nordengen.no/referanser/nannestad-svommehall",
    checkedAt:"2027-01-01T01:19:04.192Z",digest:"623092a47f18bf4704b5aac981c3c67d586734d84a39c4a1e61842a1e65f1da7",
    amenities:{accessible:"herre-, dame-, familie- og handicapgarderobe."},
    amenityGuidance:{accessible:"Anleggets leverandør dokumenterer tilrettelagt garderobe i svømmehallen. Hjelpemidler for å komme ned i vannet er ikke bekreftet; avklar aktuelle behov med kommunen."} },
  // Independent published completed-project, operator and regional visitor pages.
  { sectionId:"no-vardo-svommehall",website:"https://www.vardo.kommune.no/tjenester/kultur-idrett-og-fritid/idrettsanlegg/svommehall",
    destination:["Vardø svømmehall","Vardø kommune","5634","Vardø svømmehall","Kirkegata 4, 9950 Vardø","indoor",false],
    url:"https://www.lk-arkitekter.no/prosjekter/naeringsprosjekter/flerbrukshus-og-badeanlegg-vardo/",
    checkedAt:"2027-01-01T01:39:29.062Z",digest:"eb620b36270b402c8813e56906475b67ff6fb5b8c1e8c276359ee6e35cd6a38a",
    amenities:{divingTower:"25 meters basseng og stupetårn",hotTub:"to boblebad",sauna:"garderober med dusj og badstufasailiteter",accessible:"et mindre opplæreingsbasseng for barn og funksjonshemmede"},
    amenityGuidance:{divingTower:"Arkitektens ferdig anleggsbeskrivelse oppgir stupetårn ved hovedbassenget. Avklar dagens drift med svømmehallen.",hotTub:"Anleggsbeskrivelsen dokumenterer to boblebad. Avklar dagens tilgjengelighet før besøk.",sauna:"Anleggsbeskrivelsen dokumenterer badstufasiliteter ved garderobene. Avklar dagens drift og adgang med svømmehallen.",accessible:"Anleggsbeskrivelsen oppgir et mindre opplæringsbasseng tilrettelagt for barn og personer med funksjonsnedsettelse. Innstigningshjelp og bassengheis er ikke bekreftet; avklar aktuelle behov."} },
  { sectionId:"no-moheia-bad",website:"https://www.rana.kommune.no/vare-tjenester/kultur-park-og-fritid/moheia-bad-og-fritidspark/moheia-bad/",
    destination:["Moheia bad","Rana kommune","1833","Moheia bad","Øvre Idrettsvei 4, Mo i Rana","indoor",false],
    url:"https://visithelgeland.com/no/product/moheia-bad/",
    checkedAt:"2027-01-01T01:39:30.915Z",digest:"932fbddfb78b5df70802cd48714cc811ebec90728a30c06942449872164d7e81",
    amenities:{accessible:"universell tilgjengelighet og en lun atmosfære"},
    amenityGuidance:{accessible:"Visit Helgeland oppgir universell tilgjengelighet etter totalrenoveringen i 2025. Avklar konkrete hjelpemidler for inngang, garderobe og basseng med badet."} },
  { sectionId:"no-britannia-spa",website:"https://britannia.no/en/spa/spa",
    destination:["Britannia Spa","Britannia Hotel","5001","Britannia Spa","Dronningens gate 5, 7011 Trondheim","indoor",false],
    url:"https://britannia.no/en/collector/group-training-at-britannia-hotel",
    checkedAt:"2027-01-01T01:42:24.800Z",digest:"c779da096cefc49626fb48d3e1cdeacaa27235c199a2a45c11cbbad27af31343",
    amenities:{classes:"exclusively for our hotel guests and members"},
    amenityGuidance:{classes:"Gruppetrening i Britannia Fitness på hotellet er forbeholdt hotellgjester og medlemmer. Bestill plass på forhånd; vanlig dagspabesøk gir ikke automatisk tilgang."} },
  { sectionId:"no-riviera-pool-wellness",website:"https://hotelriviera.no/en/day-spa",
    destination:["Riviera Pool & Wellness","Hotel Riviera","3103","Riviera Pool & Wellness","Bernt Ankers gate 2, 1534 Moss","mixed",true],
    url:"https://www.strawberry.no/spa/norge/moss/riviera-pool-wellness/",
    checkedAt:"2027-01-01T01:42:06.713Z",digest:"2395ac9c14fe2ca1d934887f880091505c9ee39cc84391eb629e41625c8ef944",
    amenities:{classes:"Pilatesklassen fokuserer på blodsirkulasjon og fleksibilitet"},
    amenityGuidance:{classes:"Hotellkjedens presentasjon av Riviera Pool & Wellness omtaler pilatesundervisning. Avklar dagens program, bestilling og om undervisning inngår i ditt spaopphold."} },
  { sectionId:"no-voldabadet",website:"https://www.volda.kommune.no/voldabadet/aktuelt/opningstider-2026.202677.aspx",
    destination:["Voldabadet","Volda kommune","1577","Voldabadet","Joplassvegen 1, 6103 Volda","indoor",false],
    url:"https://www.arklf.no/voldabadet",
    checkedAt:"2027-01-01T01:42:53.210Z",digest:"4f99d8aaa263f83485634ab51072cff7b1b60d0147bbfa154f18fb76be197827",
    amenities:{accessible:"garderobene for bevegelseshemmede har direkte adkomst til opplæringsbassenget"},
    amenityGuidance:{accessible:"Arkitekten dokumenterer tilrettelagte garderober med direkte adgang til opplæringsbassengområdet. Heis ned i vannet er ikke bekreftet; avklar aktuelle behov før besøk."} },
  { sectionId:"no-vennesla-svommehall",website:"https://www.vennesla.kommune.no/kulturhuset/tjenester/svommehall-og-idrettsanlegg/svommehall/",
    destination:["Vennesla Svømmehall","Vennesla kommune","4223","Vennesla Svømmehall","Skolevegen 7, 4700 Vennesla","indoor",false],
    url:"https://www.visitvennesla.no/vennesla-svmmehall",
    checkedAt:"2027-01-01T01:42:53.227Z",digest:"77a2969f5e90dbef2944e8353179a09b17d3ad181a8020f67b6e2b57591017b2",
    amenities:{accessible:"opplæringsbasseng som holder 34 grader, med rullestolrampe"},
    amenityGuidance:{accessible:"Visit Vennesla dokumenterer rullestolrampe ved opplæringsbassenget. Kontakt badet om aktuelle hjelpemidler og tilrettelagt garderobe."} },
  { sectionId:"no-stovner-bad",website:"https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/stovner-bad/",
    destination:["Stovner bad","Oslo kommune","0301","Stovner bad","Aastatunet 12 A og B","indoor",false],
    url:"https://norconsult.no/prosjekter/stovner-bad/",
    checkedAt:"2027-01-01T01:42:53.044Z",digest:"423a7ca56d584ab7aea6f4b2e7ee09b2a86b9a16b0f78897154383f6a07ac795",
    amenities:{gym:"publikum benytte seg av sosialt rom, styrke- og aktivitetsrom"},
    amenityGuidance:{gym:"Prosjektrådgiveren beskriver styrke- og aktivitetsrom ved Stovner bad. Avklar gjeldende adgang og åpningstid; det er ikke bekreftet at rommet er inkludert i vanlig badebillett."} },
  { sectionId:"no-barentsbadet",website:"https://sor-varanger.kommune.no/tjenester/kommunale-foretak/barentshallene-kf/anlegg-og-haller/barentsbadet/",
    destination:["Barentsbadet","Barentshallene KF","5605","Barentsbadet","Presteveien 30, 9900 Kirkenes","indoor",false],
    url:"https://www.revmatiker.no/ditt-lokallag/finnmark/sor-varanger/",
    checkedAt:"2027-01-01T01:46:06.846Z",digest:"3da62276be8d5764b937a563006de0fcb320c6c28fa855ff6b3caa53bbfd5682",
    amenities:{classes:"Trening i terapibasseng i Barentsbadet hver mandag kl. 20.00–21.00, ledet av fysioterapeut."},
    amenityGuidance:{classes:"Sør-Varanger og omegn revmatikerforening tilbyr ukentlig fysioterapeutledet trening i terapibassenget. Egen deltakerordning; avklar medlemskap, dagens treningstid og ledige plasser med foreningen."} },
  { sectionId:"no-barentsbadet",website:"https://sor-varanger.kommune.no/tjenester/kommunale-foretak/barentshallene-kf/anlegg-og-haller/barentsbadet/",
    destination:["Barentsbadet","Barentshallene KF","5605","Barentsbadet","Presteveien 30, 9900 Kirkenes","indoor",false],
    url:"https://www.visitkirkenes.info/generalinfo/allmenn-tilgjengelighet-universell-utforming/",
    checkedAt:"2027-01-01T01:46:47.848Z",digest:"519d412e1e978df0f4627a19e9f01a5f906689e9b5d879865dd8c493c6f1f5e2",
    amenities:{accessible:"Barentsbadet – Barentsbadet.no"},
    amenityGuidance:{accessible:"Visit Kirkenes Region inkluderer Barentsbadet i sin oversikt over tilbud for rullestolbrukere og personer som har vansker med trapper. Detaljer om garderober og tilgang ned i vannet må avklares med badet."} },
  // Current local editorial visitor guide specifies the exact shared
  // bath/fitness entrance and lift to the swimming hall's lower level.
  // The municipal public page additionally corroborates this route; its
  // native transport was unavailable, so the independently retrieved
  // exact publisher is the recurring source. No wet-area/lift guarantee.
  {sectionId:"no-furuset-bad",website:"https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/furuset-bad/",
    destination:["Furuset bad","Oslo kommune","0301","Furuset bad","Trygve Lies plass 1","indoor",false],
    url:"https://osloposten.net/bydeler/furuset/",checkedAt:"2027-01-01T14:02:17.042Z",digest:"68bf06e9dc89840442389d5342983ccf1c59c88536f99b4c5f3dcac5183a3785",
    amenities:{accessible:"Badet deler inngang og resepsjon med Mova treningssenter. Du kommer ned via vindeltrappen ved Coop Extra eller med heisen ved inngang C til plan 2U."},
    amenityGuidance:{accessible:"Adkomst på hverdager og lørdager: heis fra inngang C på Furuset senter ned til plan 2U, med felles resepsjon og inngang med Mova. Avklar heisdrift, adkomst ved andre tider og eventuelle tilpasninger i garderobe/basseng med badet; ingen garanti for tilgang ned i vannet."}},

];
