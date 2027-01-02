import { collectOutdoorSiteAccess } from "./swedish-outdoor-site-access.mjs";
import { collectSibbarpAccess } from "./swedish-sibbarp-access.mjs";
import { collectColdBathRelax } from "./swedish-coldbath-relax.mjs";
import { collectLysekilCafeScope } from "./swedish-lysekil-cafe-scope.mjs";
import { collectSpaRefreshmentScope } from "./swedish-spa-refreshment-scope.mjs";
import { collectFagerstaOutdoorGym } from "./swedish-fagersta-outdoor-gym.mjs";
import { collectSundstaActivityAccess } from "./swedish-sundsta-activity-access.mjs";
import { collectBjornbadetInventory } from "./swedish-bjornbadet-inventory.mjs";
import { collectBjornbadetCafe } from "./swedish-bjornbadet-cafe.mjs";
import { collectRivieraDayAccess } from "./swedish-riviera-day-access.mjs";
import { collectSeasonPartnerGym } from "./swedish-season-partner-gym.mjs";
import { collectCloudSpaGym } from "./swedish-cloud-spa-gym.mjs";
import { collectSpaPackageCafeScope } from "./swedish-spa-package-cafe-scope.mjs";
import { collectElisefarmAccess } from "./swedish-elisefarm-common-access.mjs";
import { collectUppsalaLiftNotice } from "./swedish-uppsala-lift-notice.mjs";
import { collectParkmollanCourseAccess } from "./swedish-parkmollan-course-access.mjs";
import { collectDjuronasetInventory } from "./swedish-djuronaset-inventory.mjs";
import { collectLognasInventory } from "./swedish-lognas-inventory.mjs";
import { collectBalstaRehabWhirlpool } from "./swedish-balsta-rehab-whirlpool.mjs";
import { collectAdditionalHotelBuildingAccess } from "./swedish-additional-hotel-building-access.mjs";
import { collectVoteBuildingAccess } from "./swedish-vote-building-access.mjs";
import { collectElementsStockholmWater } from "./swedish-elements-stockholm-water.mjs";
import { collectAkerbladsWater } from "./swedish-akerblads-water.mjs";
import { collectScandicRivertonBuildingAccess } from "./swedish-scandic-riverton-building-access.mjs";
import { collectOtherHotelBuildingAccess } from "./swedish-other-hotel-building-access.mjs";
import { collectStrawberryBuildingAccess } from "./swedish-strawberry-building-access.mjs";
import { collectViitalizeBuildingAccess } from "./swedish-viitalize-building-access.mjs";
import { collectVanaBuildingAccess } from "./swedish-vana-building-access.mjs";
import { collectMarinaBuildingAccess } from "./swedish-marina-building-access.mjs";
import { collectHogboBuildingAccess } from "./swedish-hogbo-building-access.mjs";
import { collectKustBuildingAccess } from "./swedish-kust-building-access.mjs";
import { collectHagaWater } from "./swedish-haga-water.mjs";
import { collectLundsbrunnBuildingAccess } from "./swedish-lundsbrunn-building-access.mjs";
import { collectBollnasBuildingAccess } from "./swedish-bollnas-building-access.mjs";
import { collectOrebroFamilyVisitor } from "./swedish-orebro-family-visitor.mjs";
import { collectSoderkopingVisitor } from "./swedish-soderkoping-visitor.mjs";
import { collectExactPublicVisitorFacilityNotes } from "./swedish-public-visitor-facility-notes.mjs";
import { collectOverkalixMainGeometry } from "./swedish-overkalix-main-geometry.mjs";
import { collectHestravikenDoorAccess } from "./swedish-hestraviken-door-access.mjs";
import { collectBosonAccess } from "./swedish-boson-access.mjs";
import { collectKlaralvenRelax } from "./swedish-klaralven-relax.mjs";
import { collectSportsClubRelax } from "./swedish-sportsclub-relax.mjs";
import { collectRamundbergetRelax } from "./swedish-ramundberget-relax.mjs";
import { collectSydpoolenRelax } from "./swedish-sydpoolen-relax.mjs";
import { collectNasakerGymVisitor } from "./swedish-nasaker-gym-visitor.mjs";
import { collectArjangCafe } from "./swedish-arjang-cafe.mjs";
import { collectVaggerydGym } from "./swedish-vaggeryd-gym.mjs";
import { collectBjurholmGym } from "./swedish-bjurholm-gym.mjs";
import { collectFyrishovTenantGym } from "./swedish-fyrishov-tenant-gym.mjs";
import { collectSanktJorgenPoolWater } from "./swedish-sankt-jorgen-pool-water.mjs";
import { collectKungalvAccess } from "./swedish-kungalv-outdoor-access.mjs";
import { collectSatraBrunnPoolAccess } from "./swedish-satra-brunn-pool-access.mjs";
import { collectVastervikClubAmenities } from "./swedish-vastervik-club-amenities.mjs";
import { collectSharedBuildingCafe } from "./swedish-shared-building-cafes.mjs";
import { collectArbraAccess } from "./swedish-arbra-access.mjs";
import { collectNaasDayGym } from "./swedish-naas-day-gym.mjs";
import { collectHarslovMainGeometry } from "./swedish-harslov-main-geometry.mjs";
import { collectKalkGroupTraining } from "./swedish-kalk-group-training.mjs";
import { collectHafstenWaterProvenance, collectParkbadetCourseWater } from "./swedish-existing-water-provenance.mjs";
import { load } from "cheerio";
import { municipalAccordionRows } from "./municipal-accordion.mjs";
import { bookVisitProductRows } from "./swedish-day-pass-hours.mjs";
import { collectVerifiedWater } from "./swedish-verified-water.mjs";
import { collectBadcenterDepth } from "./swedish-badcenter-depth.mjs";
import { collectFilbornaWater } from "./swedish-filborna-water.mjs";
import { collectVitaNetworkWater } from "./swedish-pool-network-water.mjs";
import { collectMossebergWater, collectSnackvikenWater } from "./swedish-dated-spa-water.mjs";
import { collectDaftoMainGeometry } from "./swedish-dafto-main-geometry.mjs";
import { collectPartialOutdoorGeometry } from "./swedish-partial-outdoor-geometry.mjs";
import { collectSwedishProjectGeometry } from "./swedish-reviewed-project-geometry.mjs";
import { collectAskimCompetitionNotice } from "./askim-competition-notice.mjs";
import { collectCampingMemberPool } from "./swedish-camping-member-pool.mjs";
import { collectVillaLovikWinterWater } from "./villa-lovik-winter-water.mjs";
import { collectSwedishCurrentSeasonWater } from "./swedish-current-season-water.mjs";
import { collectReviewedVenueGeometry } from "./swedish-venue-geometry-followup.mjs";
import { normal } from "./stockholm.mjs";
import { facilityPageText } from "./visitor-amenities.mjs";
import { hotelSpaBrowserSource } from "./hotel-spa-browser-source.mjs";

const hidden = "[hidden],[aria-hidden=true i],[inert],template,noscript,script,style";
const accessibleNote = "Multibassängen har hissplan ner i vattnet och ett tillgänglighetsanpassat omklädningsrum.";
const vellinge = "https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/vanningen/";
const ulricehamn = "https://www.ulricehamn.se/uppleva-och-gora/idrott-motion-och-friluftsliv/sim--och-sporthallen/";
const varvetRestaurantUrl = "https://www.hotellvarvet.se/restaurang/";
const varvetClosureText = "Restaurangen är stängd 21 december–3 januari och öppnar igen 4 januari. Badet har egna öppettider.";
const varvetClosure = {
  from: "2026-12-21", to: "2027-01-03", url: varvetRestaurantUrl, text: varvetClosureText,
  unavailableAmenities: ["cafe"],
};
const kungalvOasen = "https://www.kungalv.se/kultur--fritid/idrottsanlaggningar/oasen-sim-och-ishall/";
const firstCampExtras = {
  arcusbadet: [
    { key: "sauna", url: "https://firstcamp.se/destinationer/arcus-lulea/aktiviteter",
      region: "body", title: "Aktiviteter året runt på Arcus", pageTitle: "Aktiviteter för hela familjen på campingen i Luleå",
      rowSelector: "li:has(h3:contains('Bastu')) p,li:has(h3:contains('Relaxavdelning')) p",
      proof: [/^Bastun bokas i 2-timmarspass mellan kl[.] 10[.]00–22[.]00[.] Bokning sker i receptionen/u,
        /^Relaxavdelningen bokas tillsammans med bastun i privata 2-timmarspass via receptionen[.]/u],
      note: "Campingens bastu och relax bokas tillsammans i privata tvåtimmarspass via receptionen; de har separat tillträde från Arcusbadet. Kontrollera villkoren för daggäster.",
      linkTitle: "First Camp Arcus separata bastu och relax" },
    { key: "hotTub", url: "https://firstcamp.se/aktiviteter/relax",
      region: "div:has(> h3:contains('Relaxavdelning i Luleå')):has(> h4:contains('First Camp Arcus - Luleå'))",
      title: "First Camp Arcus - Luleå", identitySelector: "h4", pageTitle: "Campingar med relaxavdelning för extra avkoppling",
      rowSelector: "p,li", booking: "https://firstcamp.se/destinationer/arcus-lulea",
      proof: [/^Unna dig en stunds avkoppling med utsikt över havet[.] På Arcus finns en härlig relaxavdelning med bastu, bubbelpool och relaxytor – perfekt när du vill värma dig, varva ner och njuta lite extra under vistelsen[.]$/u,
        /^Bastu och bubbelpool$/u],
      note: "First Camp anger bubbelpool i campingens separat bokningsbara relaxavdelning, inte i Arcusbadets utomhuspooler.",
      linkTitle: "Bubbelpool i First Camp Arcus relax" },
  ],
  "raa-vallar": [
    { key: "gym", url: "https://en.firstcamp.se/destinations/raa-vallar-helsingborg/activities",
      region: "body", title: "Great swimming and beautiful views",
      rowSelector: "li:has(h3:contains('Outdoor gym')) p",
      proof: [/^If you want to stay active during your camping holiday, there are plenty of possibilities to do so in the area, including our outdoor gym[!]$/u],
      note: "First Camp Råå Vallar har ett utegym på området. Kontrollera tillträde för daggäster; utegymmet har inga verifierade öppettider här.",
      linkTitle: "First Camp Råå Vallars utegym" },
  ],
};
// These seven public pool areas are operated by First Camp. Their companion
// policy covers day visitors as well as people staying on the campsite.
const firstCampPools = [
  ["arcusbadet", "arcus-lulea"],
  ["bjorknas-utebad", "bjorknas-boden"],
  ["first-camp-molle-utebad", "molle-hoganas"],
  ["first-camp-orsa-utomhusbad", "orsa-dalarna"],
  ["first-camp-sommarvik-utomhusbad", "sommarvik-arjang"],
  ["raa-vallar", "raa-vallar-helsingborg"],
  ["rostanga-friluftsbad", "rostanga-soderasen"],
].map(([id, destination]) => [id, [{
  destination, url: "https://firstcamp.se/tillganglighet",
  region: 'div:has(> button:contains("Behöver ledsagare eller personliga assistenter"))',
  pageTitle: "Tillgänglighet på våra destinationer - First Camp", identitySelector: "button", directProofTags: "div",
  title: "Behöver ledsagare eller personliga assistenter betala entré till poolområdet?",
  proof: [/^Nej\. Ledsagare eller personliga assistenter har fri entré till våra poolområden i samband med besök tillsammans med den person som har behov av ledsagning, även där ordinarie entréavgift gäller\./u,
    /Detta gäller både för boende och icke-boende gäster\.\s*Vid behov kan ledsagarintyg visas upp vid entrén\./u],
  note: "Ledsagare och personliga assistenter går in gratis i poolområdet tillsammans med den som behöver ledsagning. Det gäller även dagsgäster. Ledsagarintyg kan visas vid entrén vid behov.",
  linkTitle: "First Camps villkor för ledsagare",
}, ...(firstCampExtras[id] ?? []).map(rule => ({ ...rule, destination }))]]);
const vocoSpa = {
  url: "https://stockholmkistahotel.com/spas", canonicalOptional: true, region: "body",
  pageTitle: "Spa, Pool & Sauna in Kista, Stockholm | voco Stockholm - Kista", title: "SPA & Gym",
};
const reviewedEntries = [
  ["hotell-havsbaden-grisslehamn", [
    { retiredCafe: { name: "Hotell Havsbaden i Grisslehamn", operator: "Hotell Havsbaden", code: "0188", address: "Skatuddsvägen 18", environment: "mixed", site: "https://hotellhavsbaden.se/spa" },
      url: "https://hotellhavsbaden.se/spa/spabaren", render: true, cacheDaily: true,
      region: "body", title: "Spabarenrefections & snacks", pageTitle: "Spabaren | Hotell Havsbaden Grisslehamn", rowSelector: "p",
      proof: [/^Mackor, sallader, snacks, drinkar och smoothies — serverat mitt i spaupplevelsen[.] Slå dig ner mellan baden och unna dig en paus[.]$/u,
        /^I Spabaren möts härliga smaker och avkoppling[.].+Allt serveras direkt i spat så du kan njuta utan att kläs om[.]$/u],
      note: "Hotell Havsbaden har en spabar med bland annat smörgåsar, sallader, snacks och smoothies. Maten serveras i spabaren och loungen, inte i bassängerna.",
      linkTitle: "Havsbadens spabar och meny" },
  ]],
  ["sense-spa-lulea", [
    { retiredCafe: { name: "Sense Spa Luleå", operator: "Clarion Hotel Sense", code: "2580", address: "Skeppsbrogatan 34", environment: "indoor", site: "https://www.strawberry.se/spa/sverige/lulea/sense-spa/" },
      url: "https://sensespa.se/en", render: true, cacheDaily: true,
      title: "Sense Spa", pageTitle: "Sense Spa Luleå | Day spa with relaxation pool, saunas and lounge", rowSelector: "p,li",
      proof: [/^Rest with a view over Luleå[.] Fruit and water are provided, and the bar serves smoothies, cava and beer[.]$/u],
      note: "Sense Spa erbjuder frukt och vatten i relaxloungen samt en bar med bland annat smoothies. Kontrollera serveringstider.",
      linkTitle: "Sense Spas relaxlounge och bar" },
  ]],
  ["the-winery-hotel-rooftop-pool", [
    { retiredCafe: { name: "The Winery Hotel Rooftop Pool", operator: "The Winery Hotel", code: "0184", address: "Rosenborgsgatan 20", environment: "outdoor", site: "https://www.thewineryhotel.se/besok/pool" },
      url: "https://www.thewineryhotel.se/wine-food/rooftop-bar", region: "body",
      title: "WINERY ROOFTOP BAR", pageTitle: "Winery Rooftop Bar | The Winery Hotel", rowSelector: "p",
      proof: [/^Här kan du njuta av ett glas vin, framställt i hotellets vineri i lobbyn eller på den egna toskanska vingården Terreno, medan du ser solen gå ner över hustaken[.] I takbaren serveras även utvalda drinkar, öl, cider, goda alkoholfria drycker och lättare mat[.]/u,
        /^Poolen är enbart öppen för hotellets gäster[.] Det bästa sättet att njuta av vår rooftop pool är därför att checka in och göra besöket till en hotellvistelse[.]/u],
      note: "Winery Rooftop Bar serverar lättare mat och dryck vid takpoolen. Kontrollera takbarens öppettider; bad i poolen är endast för hotellgäster.",
      linkTitle: "Winery Rooftop Bar" },
  ]],
  ["riverton-serenity-spa", [
    { url: "https://www.riverton.se/paket-och-erbjudanden-i-goteborg/afternoon-tea-spa", region: "body",
      title: "Afternoon Tea & Spa", pageTitle: "Afternoon Tea & Spa på söndagar i Göteborg | Hotel Riverton", rowSelector: "p,li",
      proof: [/^Kombinera Afternoon Tea med avkoppling i vårt fina Serenity Spa & Gym[.] Börja eller avsluta med vår Afternoon Tea som serveras från kl[.] 15:00 på söndagar i View Skybar & Restaurant på våning 12[.]$/u,
        /^Afternoon Tea$/u, /^Dagspa i Serenity Spa & Gym$/u],
      note: "På söndagar kan Rivertons dagspa bokas med Afternoon Tea i View Skybar & Restaurant. Serveringen sker i restaurangen, inte inne i spat.",
      linkTitle: "Rivertons Afternoon Tea & Spa" },
  ]],
  ["strand-hotel-visby-relax", [
    { url: "https://www.strandhotel.se/skraddarsydda-konferenspaket/",
      title: "Konferenspaket Gotland", pageTitle: "Konferenspaket Gotland - Skräddarsytt | Strand Hotel i Visby", rowSelector: "p",
      proof: [/^För er som vill avsluta dagen i vår relax med pool och bastu går det att boka till[.] Det finns även möjlighet att få ost och charkbricka serverad till relaxen[.]/u],
      note: "Strand Hotel erbjuder ost- och charkbricka serverad till relaxen vid förbokad konferens. Ingen ordinarie servering i relaxen är bekräftad.",
      linkTitle: "Strand Hotels förbokade relaxservering" },
  ]],
  ["carlia-spa-club-lagoon", [
    { url: "https://www.carlia.com/sv/vibe-gym",
      title: "Vibe Gym", pageTitle: "Vibe Gym i Uddevalla | Hotellgym på Carlia Hotel & Resort | Carlia", rowSelector: "p",
      proof: [/^Byt vardagstempo mot hotellkänsla, spa och middag mitt i veckan[.] Skyline Weekday passar dig som vill checka in, träna i Vibe Gym, varva ner i Spa Club Lagoon och avsluta dagen med en 3-rätters middag på Pub 1803[.]$/u],
      note: "Carlia erbjuder Skyline Weekday med hotellvistelse, Spa Club Lagoon och middag på Pub 1803. Servering inne i Lagoon är inte bekräftad.",
      linkTitle: "Carlia Skyline Weekday" },
  ]],
  ["hogberga-gard-havsspa", [
    { key: "classes", url: "https://hogberga.se/konferens/aktiviteter/yoga/", region: "body",
      title: "Yoga med njutsikt", pageTitle: "Yoga med njutsikt - Högberga Gård", rowSelector: "p",
      proof: [/I en stilla yoga-session kommer ni ner i varv samtidigt som vi får i gång blodcirkulationen och tillåter oss att vara här och nu[.] Efter passet tar ni på era morgonrockar och går ner till Högberga Havs-SPA för att riktigt koppla av och njuta tillsammans innan middagen[.]$/u],
      note: "Högberga Gård erbjuder förbokad konferensyoga följd av besök i Havs-SPA. Inget ordinarie drop-in-pass är bekräftat.",
      linkTitle: "Högbergas konferensyoga" },
  ]],
  ["marholmen-spa", [
    { key: "gym", url: "https://marholmen.se/aktiviteter/gym/",
      region: "body", identitySelector: "h1", title: "Gym", rowSelector: "p",
      pageTitle: "Ta del av vårt fullt utrustade inomhusgym | Marholmen",
      proof: [/^I källarplanet i vår huvudbyggnad hittar du ett fullt utrustat inomhugym med vikter, redskap och maskiner som är gratis för dig som är boende gäst att använda[.]$/u],
      note: "Marholmens gym i huvudbyggnaden ingår för boende gäster. Gymtillträde vid enbart dagspa är inte bekräftat.",
      linkTitle: "Marholmens gym för boende gäster" },
  ]],
  ["welcome-spa-barkarby", [
    { key: "gym", url: "https://www.welcomehotel.se/welcome-spa-wellness-club/",
      region: '.elementor-column:has(h3:contains("Vad ingår i medlemskapet?"))', identitySelector: "h3",
      title: "Vad ingår i medlemskapet?", pageTitle: "Wellness Club & Spa | Welcome Hotel Barkarby", rowSelector: "p,li",
      proof: [/^Stockholms härligaste spa med 35-gradig uppvärmd infinitypool, jacuzzi, ång- och torrbastu, kallbad, relaxområde och behandlingsrum[.]$/u, /^Welcome Gym – ett modernt och välutrustat gym[.]$/u],
      note: "Welcome Spa & Wellness Club erbjuder Welcome Gym med medlemskap. Gymtillträde vid enbart dagspa är inte bekräftat.",
      linkTitle: "Welcome Wellness Clubs gym och medlemskap" },
  ]],
  ["villa-lovik-spa", [
    { key: "gym", url: "https://www.lovik.se/weekend/staycationerbjudanden/",
      region: ".item:has(h3:contains('Relax & Spa by Villa Lovik'))", identitySelector: "h3",
      title: "Relax & Spa by Villa Lovik", pageTitle: "Staycationerbjudanden | Boka en weekend | Villa Lovik, Lidingö",
      rowSelector: ".offer-addons > div",
      proof: [/^Tillgång till gym$/u, /^Tillgång till spa[/]relax, pool och bastu$/u],
      note: "Gym ingår i vistelsepaketet Relax & Spa på Villa Lovik. Gymtillträde vid enbart dagspa är inte bekräftat.",
      linkTitle: "Villa Loviks Relax & Spa-paket" },
  ]],
  ["skytteholm-nordic-spa", [
    { key: "gym", url: "https://www.skytteholm.se/hotell/hotellerbjudanden/spa-weekend/",
      title: "Spa Staycation", pageTitle: "Spaweekend på Skytteholm, Ekerö. Nordic Spa nära Stockholm",
      rowSelector: ".wp-block-list.check li",
      proof: [/^Två timmars entré till Nordic Spa$/u, /^Tillgång till gym och spelrum med biljard, shuffleboard, pingis och sällskapsspel$/u, /^Övernattning i hotellrum$/u],
      note: "Skytteholms Spa Staycation innehåller gym, övernattning och två timmars Nordic Spa. Gymtillträde vid enbart dagspa är inte bekräftat.",
      linkTitle: "Skytteholms Spa Staycation" },
  ]],
  ["monas-gashaga-lidingo", [
    { key: "classes", url: "https://monasimskola.com/platser/simskola-lidingo/",
      region: ".et_pb_blurb_container:has(h3:contains('Gåshaga'))", identitySelector: "h3", title: "Gåshaga",
      pageTitle: "Simskola Lidingö - Monas simskola", rowSelector: "p",
      booking: "/platser/simskola-lidingo/mona-simskola-gashaga-lidingo/",
      proof: [/^Varm bassäng på Lidingö[.] 12 gånger 6 meter och 32 grader i vattnet[.] I anläggningen finns det också bastu[.] Kurserna som finns nu är babysim, minisim, simlekis, nybörjarsim och skolsim[.] Utbudet varierar över säsongerna[.]$/u],
      note: "Monas simskola anger babysim, minisim, simlekis, nybörjarsim och skolsim i Gåshaga. Kursutbudet varierar över säsongerna; se aktuella bokningar.",
      linkTitle: "Monas simskola på Lidingö" },
  ]],
  ["furuboda-simhall", [
    { key: "cafe", url: "https://furuboda.se/mat-och-moten/",
      title: "Mat och möten", rowSelector: "p", booking: "https://furuboda.se/mat-och-moten/uthyrning-och-aktiviteter/simhall/",
      proof: [/^På vår anläggning i Yngsjö finns restaurang, simhall och sporthall[.] Vi erbjuder även uthyrning av lokaler för olika ändamål, logi och en mängd möjligheter till aktiviteter och arrangemang[.]$/u,
        /^Välkommen till vår restaurang på Furubodas anläggning i Yngsjö! Här serverar vi dagens lunch vardagar och erbjuder även lättare måltider och fika[.]$/u],
      note: "Furubodas restaurang finns på samma anläggning i Yngsjö och erbjuder vardagslunch, lättare måltider och fika. Kontrollera restaurangens öppettider.",
      linkTitle: "Restaurang och simhall på Furuboda" },
  ]],
  ["vana-spa-vasastan", [
    { key: "cafe", url: "https://www.elite.se/vana-spa/stockholm/vana-spa-vasastan/",
      pageTitle: "Vana Spa i Vasastan | Spahotell & Avkoppling | Elite Hotels", title: "Vana Spa i Vasastan",
      rowSelector: ".spa-page__amenities .icon-text-block > span",
      proof: [/^Pool$/u, /^Mat & dryck$/u],
      note: "Vana Spa anger mat och dryck bland sina egna faciliteter. Fråga spat om meny och serveringstider.",
      linkTitle: "Vana Spa Vasastans faciliteter" },
  ]],
  ["vana-spa-snackviken", [
    { key: "gym", url: "https://www.elite.se/vana-spa/sodertalje/vana-spa-snackviken/",
      pageTitle: "Vana Spa i Snäckviken | Spahotell i Södertälje", title: "Vana Spa i Snäckviken",
      rowSelector: ".spa-page__amenities .icon-text-block > span",
      proof: [/^Pool$/u, /^Gym$/u],
      note: "Vana Spa Snäckviken anger gym bland sina faciliteter. Kontrollera om tillträdet ingår i vald spaentré.",
      linkTitle: "Vana Spa Snäckvikens faciliteter" },
  ]],
  ["vana-spa-eskilstuna", [
    { key: "gym", url: "https://www.elite.se/hotell/eskilstuna/elite-stadshotellet-eskilstuna/",
      pageTitle: "Hotell Eskilstuna - Boka Elite Stadshotellet | Elite Hotels", title: "Elite Stadshotellet, Eskilstuna", rowSelector: "p",
      proof: [/^Hotellet är ett fyrstjärnigt fullservicehotell som, utöver alla standardfaciliteter, erbjuder fri tillgång till gym för alla gäster[.] Med två restauranger finns det något för alla som uppskattar god mat och dryck[.] I hotellet hittar du även Vana Spa Eskilstuna – ett modernt spa med pool, bastu, kallbad och härliga behandlingar[.] För den som vill unna sig extra avkoppling bokas entré till Vana Spa separat, då det inte ingår i hotellvistelsen[.]$/u],
      note: "Hotellet erbjuder gym för sina hotellgäster i samma byggnad som Vana Spa. Gymtillträde för enbart dagspa är inte bekräftat.",
      linkTitle: "Elite Stadshotellet Eskilstunas gym" },
  ]],
  ["trampoolin-parkmollan", [
    { key: "gym", url: "https://www.friskis.com/sv-se/malmo/friskis-parkmollan",
      title: "Gym & gruppträning mitt i Möllan", rowSelector: "p",
      proof: [/^Friskis Parkmöllan är Friskis Malmös första gym där allt en gång startade – en stabil klassiker som är belägen på Barkgatan alldeles i närheten av Folkets Park[.]$/u,
        /^Den 2500 m² stora anläggningen har renoverats under hösten\/vintern 2025 och har nu en modern gymyta och reception på övre plan och två gruppträningssalar samt en spinningsal en trappa ned[.]$/u],
      note: "Friskis Parkmöllan har ett gym i samma anläggning. Kontrollera träningskort hos Friskis; vattenaktiviteter bokas hos Trampoolin.",
      linkTitle: "Friskis Parkmöllans gym" },
  ]],
  ["nolhaga-parkbad", [
    { key: "divingTower", url: "https://www.alingsas.se/uppleva-och-gora/nolhaga-parkbad/motionssim/",
      title: "Motionssim", pageTitle: "Motionssim - Alingsås kommun", rowSelector: "p",
      proof: [/^Nolhaga Parkbad har två 25-metersbassänger[.] Bassängen Mjörn är en tävlings-, tränings- och motionsbassäng med sex banor[.].+Bassängen är utrustad med en 1-meterssvikt och ett 3-meters hopptorn[.]$/u],
      note: "Bassängen Mjörn har 1-meterssvikt och ett 3-meters hopptorn.",
      linkTitle: "Mjörn och Färgen i Nolhaga Parkbad" },
    { key: "gym", url: "https://www.friskis.com/sv-se/alingsas/nolhagahallen",
      title: "Nolhagahallen", rowSelector: "p",
      proof: [/^2011 flyttade vi några hundra meter till Nolhagahallen och erbjuder sedan dess en fullvärdig träningsanläggning med ett modernt och välutrustat gym samt fyra salar för gruppträning[.]/u,
        /när Nolhaga Parkbads huvudentré är stängd används dörren till vänster, mot Nolhagaskolan, för entré till Friskis&Svettis Alingsås[.]$/u],
      note: "Friskis&Svettis har ett gym i Nolhagahallen vid Parkbadets entré, med separat träningskort och medlemsservice.",
      linkTitle: "Friskis&Svettis Nolhagahallen" },
  ]],
  ["badkompaniet-arsta", [
    { key: "classes", url: "https://www.badkompaniet.com/simskola",
      title: "Simskola och minisim för barn", pageTitle: "Simskola för barn i Årsta, Stockholm | Badkompaniet",
      rowSelector: "p", proof: [/^Simskola från 2,5 år: Minisim med en vuxen i vattnet, och Simskola steg 1-5 från 4 år utan förälder[.] Max fem barn per grupp[.]$/u],
      note: "Minisim från 2,5 år med en vuxen i vattnet och simskola steg 1–5 från 4 år utan förälder. Förbokad kurs.",
      linkTitle: "Badkompaniets minisim och simskola i Årsta" },
  ]],
  ["lillhagsbadet", [
    { key: "babysim", url: "https://slsgavleborg.se/babysim/", pageTitle: "Babysim - SLS Gävleborg",
      title: "Babysim", identitySelector: "h2", rowSelector: "p",
      proof: [/^Svenska Livräddningssällskapets babysim är från 3 månader och upp till cirka 2 – 2½ års ålder[.]$/u,
        /^Babysim anordnas\s*söndagsförmiddagar på Lillhagsbadet i Bomhus, Gävle[.]$/u],
      note: "SLS Gävleborg anordnar babysim på söndagsförmiddagar i Lillhagsbadet. Från 3 månader till cirka 2–2½ år; föranmälan till kurs krävs.",
      linkTitle: "Babysim hos SLS Gävleborg" },
  ]],
  ["scandic-karlskrona-wellness", [
    { key: "babysim", available: false, url: "https://www.scandichotels.com/sv/hotels/scandic-karlskrona/wellness",
      title: "Wellness", pageTitle: "Wellness | Scandic Hotels", rowSelector: "p",
      proof: [/^Åldersgräns: 10 år i sällskap med en vuxen och endast slottiderna: mån-tors 15:00, fredag-söndag 11:00 och 13:00\. Resterande tider har 16 års-gräns\.$/u] },
  ]],
  ["scandic-sodra-kajen-wellness", [
    { key: "babysim", available: false, url: "https://www.scandichotels.com/sv/hotell/scandic-sodra-kajen/wellness",
      title: "Wellness", pageTitle: "Wellness | Scandic Hotels", rowSelector: "p",
      proof: [/^I priset ingår tillgång till hela wellnessområdet med relaxbad, fotbad, bastu och relaxrum samt lån av badrock, handduk och tofflor\. Åldersgräns 10 år\. Barn 10[–-]17 år i sällskap med vuxen\.$/u] },
  ]],
  ["hogby-spa", [
    { key: "babysim", available: false, url: "https://www.hogbygard.se/kontakt", title: "Hör av dig",
      rowSelector: 'dt:contains("Vilken åldersgräns gäller i spat?") + dd',
      proof: [/^15 år\. Under juli och augusti är åldersgränsen 12 år\.$/u] },
  ]],
  ["ulricehamns-kallbadhus", [
    { key: "cafe", url: "https://riddargranden.se/", region: "body", title: "Riddargränden", rowSelector: "p",
      proof: [/^Riddargränden ligger numera Mitt i sjön, i samma byggnad som Kallbadhuset i Ulricehamn\.$/u,
        /nymalet kaffe med nybakade bullar och kakor/u, /^Under sommaren håller vi dörrarna öppna för drop-in/u],
      note: "Riddargränden i samma byggnad serverar kaffe och fika. Restaurangen drivs separat och anger drop-in under sommaren.",
      linkTitle: "Riddargrändens öppettider och servering" },
  ]],
  ...firstCampPools,
  ["brahogsbadet-friluftsbad", [
    { url: "https://brahogsbadet.staffanstorp.se/om-brahogsbadet/vanliga-fragor-och-svar/",
      title: "Vanliga frågor och svar", sectionId: "brahogsbadet-friluftsbad",
      accordion: "Om jag köper ett årskort på hösten eller våren, får jag då tillträde till utomhus badet på sommaren och på inomhusbadet?",
      proof: [/^Årskortet gäller i ett år från inköpsdatum, både inomhus \(ej på sommaren\) och utomhus \(endast på sommaren\)[.]/u],
      note: "Bråhögsbadets årskort gäller ett år från inköpsdatum. Det gäller på utomhusbadet under sommaren och inomhus under övriga året.",
      linkTitle: "Årskortets giltighet på Bråhögsbadet" },
  ]],
  ["djupadalsbadet-utomhus", [
    { url: "https://www.djupadalsbadet.se/bra-att-veta/vanliga-fragor.html",
      sectionId: "djupadalsbadet-utomhus",
      title: "Vanliga frågor", heading: "Vanliga frågor",
      proof: [/^När du besöker oss på Djupadalsbadet får du ett armband med ett chip som används för att låsa ditt skåp[.] Armbandet fungerar även som passerkort för att komma in i de delar av anläggningen som du har betalat entré till[.]$/u],
      note: "På Djupadalsbadet får du ett chiparmband som låser ditt skåp och ger tillträde till de delar du har betalat för.", linkTitle: "Djupadalsbadets armband och skåp" },
  ]],
  ["varnamobadet", [
    { url: "https://varnamobadet.se/faq/",
      title: "FAQ", heading: "Finns det parkeringsmöjligheter vid anläggningen?",
      proof: [/^Ja, gratis parkering finns vid sjukhusets norra och södra entréer[.]/u],
      note: "Enligt Värnamobadet finns gratis parkering vid sjukhusets norra och södra entréer.", linkTitle: "Parkering vid Värnamobadet" },
  ]],
  ["forshedabadet", [
    { url: "https://forshedabadet.se/badet/",
      region: "body", identitySelector: "h3",
      title: "FORSHEDABADET", heading: "Inför ditt besök",
      proof: [/^Minst en bana är alltid öppen för motionssim[.]$/u],
      note: "Under badets öppettider finns alltid minst en bana för motionssim.", linkTitle: "Inför besöket på Forshedabadet" },
  ]],
  ["skogs-simhall", [
    { url: "https://www.kramfors.se/se--gora/idrott-och-motion/sim--och-idrottshallar/skogs-simhall.html",
      title: "Skogs simhall", heading: "Skogs simhall",
      proof: [/^Simhallen i skog drivs av Skogs IF, för ändringar i öppettider och kursverksamhet besök deras facebook sida Skogs IF\b/u],
      note: "Skogs IF driver simhallen. Föreningen meddelar ändringar av öppettider och kurser på sin Facebooksida.", linkTitle: "Information från Kramfors kommun" },
  ]],
  ["skogas-simhall", [
    { url: "https://www.sodertornsim.se/start/?ID=495740",
      region: "body",
      title: "Södertörns Simsällskap", heading: "Skogåshallen",
      proof: [/Under öppettiderna finns det alltid banor avsatta för motionssim, och på helgerna och onsdag kväll är bassängen öppen även för lek och familjebad[.]$/u],
      note: "Under öppettiderna finns alltid banor för motionssim. På helger och onsdagskvällar finns det även plats för lek och familjebad.", linkTitle: "Motionssim och familjebad i Skogåshallen" },
  ]],
  ["sannabadet", [
    { url: "https://sannabadet.se/priser",
      region: "body", identitySelector: "h3",
      title: "Entré", heading: "Entré",
      proof: [/^Betalning sker via kort eller Swish, ej kontant[.]$/u],
      note: "Betala med kort eller Swish. Sannabadet tar inte emot kontanter.", linkTitle: "Betalning och entré på Sannabadet" },
  ]],
  ["akerbobadet", [
    { url: "https://www.borgholm.se/akerbobadet/", sectionId: "akerbobadet",
      region: ".page-content:has(h1)", title: "Åkerbobadet", rowSelector: "p",
      proof: [/^Inomhusbassängen är 12,5 meter och vattnet är \d{2} grader varmt[.] Den är öppen under skolåret och vi öppnar efter sommaren, vecka 36[.]$/u],
      note: "Inomhusbassängen är öppen under skolåret. Kommunen anger vecka 36 för öppning efter sommaruppehållet.",
      linkTitle: "Inomhusbassängens säsong på Åkerbobadet" },
  ]],
  ["orno-batvarvs-bastu", [
    { key: "cafe", url: "https://www.stockholmarchipelagotrail.com/sv/section/etapp-orno/",
      title: "Ornö", rowSelector: "p",
      proof: [/Ornö Båtvarv där det finns små campingstugor, gästhamn, en Microbutik och ett litet café[.] Dessutom finns bastu och cyklar att hyra[.]$/u],
      note: "Vid Ornö Båtvarvs gästhamn finns ett mindre kafé och en liten butik.",
      linkTitle: "Kafé och bastu vid Ornö Båtvarv" },
  ]],
  ["grinda-sea-lodge-bastu", [
    { key: "gym", url: "https://grinda.se/aktiviteter/",
      title: "Aktiviteter", heading: "Våra aktiviteter",
      proof: [/^I underbar utomhusmiljö vid vårt Grinda Sea Lodge har vi ett utegym fullt av fria vikter, kettlebells och pullup-räcken[.] Du betalar enkelt för tillgång till gymmet på plats via Swish[.]$/u],
      note: "Vid Grinda Sea Lodge finns ett utegym. Tillgång betalas på plats med Swish.", linkTitle: "Mat och utegym vid Grinda Sea Lodge" },
    { key: "cafe", url: "https://grinda.se/aktiviteter/",
      title: "Aktiviteter", heading: "Äta och dricka",
      proof: [/^I vårt nya pensionat Grinda Sea Lodge finner du vår BBQ grill på kvällarna & enklare lunchrätter samt glass & fika[.]$/u],
      note: "På Grinda Sea Lodge finns enklare lunchrätter, glass och fika samt kvällsgrill. Kontrollera serveringens öppettider inför besöket.", linkTitle: "Mat och utegym vid Grinda Sea Lodge" },
  ]],
  ["heby-arena", [
    { url: "https://www.heby.se/kultur-och-fritid/idrott-motion-och-lek/heby-arena",
      title: "Heby Arena", heading: "Inför besöket",
      proof: [/^För värdesaker ansvaras ej, hänglås finns att köpa i kassan\.$/u],
      note: "Hänglås kan köpas i kassan.", linkTitle: "Inför besöket på Heby Arena" },
  ]],
  ["halledals-sport-och-simhall", [
    { url: "https://harnosand.se/kultur--fritid/sport-fritid--friluftsliv/simhallar-och-badplatser/halledals-sport--och-simhall.html",
      title: "Hälledals sport- och simhall", heading: "Barn och ungdomar utan sällskap av vuxen",
      proof: [/^Barn och ungdomar som besöker Simhallen Hälledal utan sällskap av vuxen, ska ha fyllt sju år och kunna simma 200 meter bröstsim\.$/u],
      note: "För att besöka simhallen utan vuxen måste barn och ungdomar ha fyllt sju år och kunna simma 200 meter bröstsim.", linkTitle: "Besök utan vuxen" },
  ]],
  ["toreboda-simhall", [
    { url: "https://toreboda.se/uppleva-och-gora/idrott-motion-och-friluftsliv/bada-i-toreboda-kommun/simhallen/om-simhallen",
      title: "Om simhallen", heading: "Utrustning",
      proof: [/^I simhallen finns simdynor, armkuddar och flytleksaker att låna utan kostnad\./u],
      note: "Simdynor, armkuddar och flytleksaker kan lånas gratis.", linkTitle: "Utrustning att låna" },
  ]],
  ["storviksbadet", [
    { url: "https://sandviken.se/storviksbadet",
      identitySelector: "h1", canonical: "https://sandviken.se/kulturochfritid/idrotttraningochbad/storviksbadet.17123.html",
      title: "Storviksbadet", heading: "Viktigt att veta när du badar med barn",
      proof: [/^Barn under 12 år måste ha sällskap av simkunnig vuxen \(minst 18 år\)$/u, /^Icke simkunniga – oavsett ålder – måste ha sällskap i vattnet av simkunnig vuxen$/u, /^Simkunnig = kunna simma 200 meter bröstsim på djupt vatten$/u],
      note: "Barn under tolv år behöver en simkunnig vuxen som är minst 18 år. Den som inte är simkunnig behöver en simkunnig vuxen i vattnet oavsett ålder. Badets krav för simkunnighet är 200 meter bröstsim på djupt vatten.", linkTitle: "Simkunnighet och vuxensällskap" },
  ]],
  ["storumans-simhall", [
    { url: "https://www.storuman.se/kommun/kultur-fritid/idrott-friluftsliv-och-motion/simhallen-i-storuman/",
      region: "body", canonicalOptional: true,
      title: "Simhallen i Storuman", heading: "Bada utan vuxen",
      proof: [/^För att få bada utan förälder eller annan ansvarig vuxen måste du kunna simma 25 meter bröstsim och visa att du är vattenvan på djupt vatten\. Detta ska du kunna visa för badpersonalen\./u],
      note: "För att bada utan en ansvarig vuxen måste du kunna visa personalen att du klarar 25 meter bröstsim och är vattenvan på djupt vatten.", linkTitle: "Bada utan vuxen" },
  ]],
  ["storhogna-pool", [
    { url: "https://storhogna.se/att-gora/spa-och-pool/",
      title: "Spa & Pool", heading: "Ordinarie öppettider",
      proof: [/^Barn under 12 år får vara i poolområdet 09\.00-18\.00 alla dagar \(i målsmans sällskap\)/u, /Alla dagar 10\.00-20\.00 \(externa gäster\)/u],
      note: "Barn under tolv år behöver målsmans sällskap och får vara i poolområdet kl. 09–18. För dagsgäster öppnar poolen kl. 10.", linkTitle: "Pooltider för barn och dagsgäster" },
  ]],
  ["sorredsbadet", [
    { url: "https://www.slsgoteborg.se/sorredsbadet/",
      title: "Sörredsbadet – vår simhall", heading: "Allmänna",
      proof: [/^Du behöver ett hänglås till ditt skåp\. Lås finns att köpa hos badvärden\.$/u],
      note: "Du behöver hänglås till skåpet. Badvärden säljer lås.", linkTitle: "Skåp på Sörredsbadet" },
  ]],
  ["ockelbo-simhall", [
    { url: "https://ockelbo.se/kultur--fritid/ockelbo-simhall",
      title: "Ockelbo simhall", heading: "Trivselregler",
      proof: [/^Barn under 12 år får bara besöka simhallen i vuxet sällskap\..*var med i vattnet om barnen inte är simkunniga\.$/u],
      note: "Barn under tolv år behöver vuxet sällskap i simhallen. Den vuxne ska också vara i vattnet om barnet inte kan simma.", linkTitle: "Trivselregler för simhallen" },
  ]],
  ["kristinehamn-arena", [
    { url: "https://kristinehamnarena.se/bad/",
      region: "body", identitySelector: "h1",
      title: "Bra att veta!", heading: "Bra att veta!",
      proof: [/^För att låsa våra omklädningsskåp behöver du ha med dig ett eget hänglås\..*Hänglås finns att köpa i receptionen\.$/u],
      note: "Ta med hänglås till omklädningsskåpet eller köp ett i receptionen.", linkTitle: "Hänglås och skåp" },
  ]],
  ["jarpens-badhus", [
    { url: "https://www.are.se/kultur-och-fritid/idrott-motion-och-friluftsliv/bada-och-simma/jarpens-badhus",
      title: "Järpens badhus", heading: "Järpens badhus",
      proof: [/Icke simkunniga barn och ungdomar ska alltid vistas i målsmans sällskap\.$/u],
      note: "Barn och ungdomar som inte kan simma måste alltid ha målsman med sig.", linkTitle: "Villkor för barn och ungdomar" },
  ]],
  ["horsjobadet", [
    { url: "https://www.gislaved.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar-badhus/utomhusbad-horsjobadet",
      title: "Utomhusbad, Hörsjöbadet", heading: "Att tänka på inför besöket",
      proof: [/^Barn under 10 år och barn som inte är simkunniga, måste ha en badande vuxen i sällskap\.$/u],
      note: "Barn under tio år och barn som inte kan simma behöver ha en vuxen som badar med dem.", linkTitle: "Regler för barn på Hörsjöbadet" },
  ]],
  ["gislebadet", [
    { url: "https://www.gislaved.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar-badhus/simhall-gislebadet",
      title: "Simhall, Gislebadet", heading: "Att tänka på inför besöket i simhallen",
      proof: [/^Det finns låsbara skåp i omklädningsrummen, hänglås finns att köpa i kassan\.$/u],
      note: "I omklädningsrummen finns låsbara skåp. Hänglås säljs i kassan.", linkTitle: "Skåp och hänglås" },
  ]],
  ["rodeby-utebad", [
    { key: "cafe", url: "https://www.visitkarlskrona.se/sv/rodeby-simhall",
      sectionId: "rodeby-utebad", rowSelector: "div.col-12.mb-4",
      title: "Rödeby Simhall", heading: "Rödeby Simhall",
      proof: [/^Det finns både tempererat utebad under sommaren och simhall\. Övriga faciliteter är, gym, bordtennis, café, idrottshall,/u],
      note: "Anläggningen med simhall och utebad har ett café.", linkTitle: "Rödeby simhall och utebad" },
  ]],
  ["tanumstrand-spa-horisont", [
    { key: "cafe", url: "https://tanumstrand.se/dagspa/",
      sectionId: "tanumstrand-spa-horisont",
      title: "SPA för dagsutflykten!", heading: "Välj bland flera dagsSPA-paket:",
      proof: [/^Boka dagspa med lunch →$/u],
      note: "Det finns ett dagspapaket med lunch.", linkTitle: "Dagspa med lunch" },
  ]],
  ["fagelbro-sateri", [
    { key: "cafe", url: "https://www.fagelbrosateri.se/spa/besok-oss-med-barn/",
      title: "Spa och kvalitetstid för hela familjen", heading: "Dagspapaket, en rolig aktivitet för barn",
      proof: [/^I vårt dagspaket ingår 2 timmar entré till vårt spa samt frukost eller lunch\./u],
      note: "Dagspapaketet för barnfamiljer inkluderar frukost eller lunch och två timmar i spaet.", linkTitle: "Dagspa för barnfamiljer" },
  ]],
  ["kockum-fritid-simhall", [
    { key: "cafe", url: "https://kockumfritid.se/ovrig-verksamhet/restaurang/",
      region: "body",
      title: "RESTAURANG", heading: "Restaurang FreDa49",
      proof: [/^Är du ute efter den perfekta lunchen\? Välkommen till FreDa@Kockum Fritid,/u],
      note: "Restaurang FreDa på Kockum Fritid serverar lunch.", linkTitle: "Restaurangen på Kockum Fritid" },
  ]],
  ["vallabadet", [
    { key: "cafe", url: "https://www.umea.se/vallabadet",
      canonical: "https://www.umea.se/upplevaochgora/idrottmotionochfriluftsliv/simhallarbadhusutebassanger/vallabadethornefors.4.27a2de8b172da059ace1b3c.html",
      title: "Vallabadet, Hörnefors", heading: "Vallabadet, Hörnefors",
      proof: [/^I kiosken säljer vi glass, varma chips, läsk, kaffe samt varmkorv med bröd eller mos, toast, pizza och pannkaka med sylt\./u],
      note: "Kiosken säljer bland annat kaffe, glass, varmkorv och pizza.", linkTitle: "Kiosk på Vallabadet" },
  ]],
  ["gyllene-hornet-pool", [
    // Selected pool-bar refreshments are visitor guidance, not an ordinary café.
    { url: "https://www.gyllenehornet.se/sv/relaxavdelning",
      identitySelector: "h1",
      title: "Pool, bastu och relax i Tällberg", heading: "Stor inomhuspool på Gyllene Hornet",
      proof: [/Poolbaren håller öppet vid utvalda tillfällen med dryck och enklare tilltugg\./u],
      note: "Vid utvalda tillfällen serverar poolbaren dryck och enklare tilltugg.", linkTitle: "Poolbaren på Gyllene Hornet" },
  ]],
  ["asele-simhall", [
    { key: "gym", url: "https://www.asele.se/fritid-turism-och-kultur/idrott-och-motion/",
      title: "Idrott och motion", rowSelector: "p",
      proof: [/^I sim- och sporthallen kan du simma, bada, bästa och träna[.] Det finns också ett gym i anslutning till sporthallen[.] Under vinterhalvåret är världens sport- och träningsutbud igång[.]$/u],
      note: "Kommunens gym finns i anslutning till Åsele sim- och sporthall. Gymmet har separat träningskort och tillträdesvillkor.",
      linkTitle: "Åsele kommuns sim- och sporthall" },
    { key: "cafe", url: "https://www.asele.se/fritid-turism-och-kultur/idrott-och-motion/simhall/",
      title: "Simhall", heading: "Simhall",
      proof: [/Kafeteria finns i anslutning till simhallen\.$/u],
      note: "Det finns en kafeteria intill simhallen.", linkTitle: "Kafeteria vid simhallen" },
  ]],
  ["mullsjo-simhall", [
    { key: "accessible", url: "https://www.mullsjo.se/arkiv/nyhetsarkiv/nyheter/2026-09-04-snart-oppnar-simhallen-i-mullsjo-igen",
      region: "body", identitySelector: "h1", title: "Snart öppnar simhallen i Mullsjö igen!", rowSelector: "p.env-text-caption-01",
      proof: [/I entrén finns nu även bland annat en tillgänglighetsanpassad toalett\.$/u] },
  ]],
  ["varbergs-kallbadhus", [
    { key: "accessible", url: "https://varbergsfastighets.se/fastigheter/fastighetsbestand/kallbadhuset",
      title: "Kallbadhuset", heading: "Fakta",
      proof: [/^Tillgänglighet$/u, /^Anpassade parkeringsplatser vid Tullhusets baksida, ramp till brygga samt HWC\.$/u] },
  ]],
  ["stodehuset-utebad", [
    { key: "cafe", url: "https://sundsvall.se/kommun/uppleva-och-gora/idrott-motion-och-friluftsliv/bad/badstrander",
      title: "Badstränder", heading: "Vången, Stöde",
      proof: [/^Vången i Stöde .*Intill badet ligger Stödehuset med bland annat tempererad utebassäng, kiosk,/u] },
  ]],
  ["sikfors-utomhuspool", [
    { keys: ["sauna", "hotTub"], url: "https://www.destinationsikfors.se/spa-i-pitea/", region: "body",
      title: "Spa och bastu vid Piteå älv", heading: "Hela spahuset för er själv",
      proof: [/^Ni bokar spahuset i ett pass på tre timmar .* och det gäller sällskapet, inte personen\./u,
        /I huset finns två jacuzzis, bastun och ett sällskapsutrymme/u],
      note: "Spahuset med två jacuzzier och bastu bokas separat för ett sällskap i tre timmar.",
      linkTitle: "Boka spahuset i Sikfors" },
  ]],
  ["overkalix-camping-utebad", [
    { keys: ["sauna", "hotTub"], url: "https://explorethenorth.se/lodges/grand-arctic-resort", canonicalOptional: true,
      title: "Grand Arctic Resort", pageTitle: "Grand Arctic Resort in Överkalix", heading: "Grand Arctic Resort",
      proof: [/^The indoor relaxation area has two saunas, an indoor jacuzzi and comfortable seating,/u,
        /The relax area is free for our hotel guests but can also be booked by non-guests\./u],
      note: "Även dagsgäster kan boka hotellets relaxavdelning med två bastur och jacuzzi inomhus mot separat avgift.",
      linkTitle: "Bokning av hotellets relaxavdelning" },
  ]],
  ["dafto-resort-poolomrade", [
    { keys: ["sauna", "hotTub"], url: "https://www.dafto.se/gora/wellness-spa",
      title: "Wellness & Spa", heading: "Wellnessavdelning",
      proof: [/^Wellnessavdelningen bokas i sin helhet, så att du och ditt sällskap får njuta av jacuzzi, bastu och loungeavdelning själva\./u,
        /Du bokar wellnessavdelningen under 2 timmar/u],
      note: "Wellnessavdelningen med jacuzzi, bastu och lounge bokas separat för det egna sällskapet i två timmar.",
      linkTitle: "Boka Daftös wellnessavdelning" },
    { key: "gym", url: "https://www.dafto.se/gora/semester-med-aktiviteter", region: "body",
      pageTitle: "Semester på Västkusten med barn | Aktiviteter | Daftö", title: "Semester full av aktiviteter på Västkusten", rowSelector: "p",
      proof: [/^Vi har ett härligt utegym som passar dem flesta[.] Kicka igång dagen med att träna och önskar du en gruppträningsinstruktör så fixar vi en instruktör som genomför passet[.]$/u],
      note: "Daftö Resort har ett utegym på resortområdet. Kontrollera tillträde för daggäster som inte bor på resorten.",
      linkTitle: "Daftö Resort – utegym och aktiviteter" },
  ]],
  ["ramsele-tempererade-bad", [
    { key: "hotTub", url: "https://www.ramselecamping.net/",
      title: "Bo naturnära vid Faxälven", heading: "Mer än en sovplats",
      proof: [/^Pooler, badtunna, minigolf och öppna ytor för hela familjen\.$/u],
      note: "På campingen finns en badtunna. Fråga campingen om bokning och avgift för dagsgäster.",
      linkTitle: "Badtunna på Ramsele Camping" },
  ]],
  ["sonjas-camping-pool", [
    { key: "hotTub", url: "https://sonjascamping.se/", region: "body", identitySelector: "h1",
      title: "Något för alla", rowSelector: '.list_item a[href="https://sonjascamping.se/bad/"] .list_right',
      proof: [/^Bada\s*Poolområde med två pooler, varav en är en liten babypool \+ jacuzzi$/u],
      note: "Campingen anger att det finns en jacuzzi i poolområdet.",
      linkTitle: "Sonjas Campings poolområde" },
  ]],
  ["farna-herrgard-spa", [
    { key: "hotTub", available: false, url: "https://farnaherrgard.se/spa/spasviten/",
      title: "Spasviten", heading: "Spasviten",
      proof: [/^Här väntar en jacuzzi, ångbastu, avkopplande relaxavdelning och en uppvärmd stenhäll\./u],
      closedWhile: /^OBS! Spasviten är (?:fortfarande )?stängd på grund av renovering/u,
      note: "Spasviten med jacuzzi är stängd för renovering. Övriga spautrymmen har egna villkor.",
      linkTitle: "Aktuellt om Färnas spasvit" },
  ]],
  ["slite-strand-resort-pool", [
    { key: "sauna", url: "https://www.slitestrand.se/aeta/slite-strandbar/",
      title: "Slite Strandbar", region: "main article:has(> header > h1)", directProofTags: "p",
      proof: [/^Öns skönaste strandhäng! .*uppvärmd pool, solsängar, badbrygga, bastu och beachbar/u],
      note: "Vid Strandbarens poolområde finns en bastu. Fråga om villkoren vid bokning.",
      linkTitle: "Bastu vid Slite Strandbar" },
  ]],
  ["kopings-bad-och-sport-utebad", [
    { url: "https://koping.se/kultur-fritid--natur/simma-och-bada/kopings-bad--sport/varje-dag-i-badhuset/utebadet-sommartid.html",
      region: "body", sectionId: "kopings-bad-och-sport-utebad", rowSelector: "li",
      title: "Utebadet sommartid", heading: "Utebadet sommartid",
      proof: [/^Max tre barn under 12 år \(eller icke-simkunniga\) per vuxen\.$/u],
      note: "På utebadet får varje vuxen ha högst tre barn under tolv år eller barn som inte kan simma i sitt sällskap.", linkTitle: "Utebadets regler för barn" },
    { key: "sauna", url: "https://koping.se/kultur-fritid--natur/simma-och-bada/kopings-bad--sport/varje-dag-i-badhuset/utebadet-sommartid.html",
      region: "body", title: "Utebadet sommartid", heading: "Välj att bada ute – eller både ute och inne",
      proof: [/^Du väljer i kassan om du vill köpa biljett till utebadet eller både inne- och utebadet\. Det är olika priser som gäller\.$/u,
        /^Väljer du att bada både inne och ute har ni tillgång till vanliga omklädningsrummen, bastu, skåp och rutschkana/u],
      note: "För tillgång till bastun väljer du biljetten som gäller både inne och ute.",
      linkTitle: "Biljetter med bastu i Köping" },
  ]],
  ["nossebrobadet-utebad", [
    { key: "sauna", url: "https://essunga.se/uppleva--gora/nossebro-bad-och-camping/bad.html",
      canonical: "http://www.essunga.se/uppleva--gora/nossebro-bad-och-camping/bad.html",
      identitySelector: "h2", title: "Nossebrobadet", heading: "Nossebrobadet",
      proof: [/Den stora utomhuspoolen på 25 meter/u, /Här finns både herr- och dambastu som alltid är igång\.$/u],
      note: "Nossebrobadet har både herr- och dambastu.", linkTitle: "Bastu på Nossebrobadet" },
  ]],
  ["vendelbadet-utomhus", [
    { key: "sauna", url: "https://www.tierp.se/underwebbar/badhus-och-utebad/vendelbadet.html",
      title: "Vendelbadet", heading: "Vendelbadet",
      proof: [/Sommartid är Vendelbadet ett utomhusbad med stor simbassäng och hopptorn\./u, /Bastu finns i omklädningsrummen\.$/u],
      note: "Vendelbadet har bastu i omklädningsrummen.", linkTitle: "Omklädningsrum på Vendelbadet" },
  ]],
  ["stora-bla-tanumstrand-utomhus", [
    { key: "sauna", url: "https://tanumstrand.se/storabla/",
      title: "Familjebadet Stora Blå", heading: "Familjebadet Stora Blå",
      proof: [/Under sommarhalvåret finns även en utomhuspool\.$/u, /^I omklädningsrummen finns bastu, duschar och låsbara skåp\./u],
      note: "Bastun finns i familjebadets omklädningsrum.", linkTitle: "Omklädningsrum på Stora Blå" },
  ]],
  ["badhuset-vastra-ingelstad", [
    { key: "sauna", available: false, url: "https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/badhuset-vastra-ingelstad",
      title: "Badhuset Västra Ingelstad", heading: "Aktuellt på badhuset",
      proof: [/^Aktuellt på badhuset$/u],
      closedWhile: /^Bastun är stängd tills\s*vidare på grund av teknisk orsak\.$/u,
      note: "Bastun är stängd tills vidare på grund av ett tekniskt fel.",
      linkTitle: "Aktuellt på badhuset" },
  ]],
  ["jorns-badhus", [
    { key: "accessible", url: "https://skelleftea.se/invanare/startsida/uppleva-och-gora/idrott-motion-och-hallar/badhus/jorns-badhus",
      title: "Välkommen till Jörns badhus", heading: "Välkommen till Jörns badhus",
      proof: [/^Tillgänglighetsanpassat$/u, /^Delvis$/u, /^Tillgänglighet i lokalerna$/u,
        /^Stort omklädningsrum och stor dusch\. Bassängen har trappa längst hela långsidan ner i poolen\.$/u] },
  ]],
  ["arvika-simhall", [
    { key: "cafe", url: "https://www.arvika.se/upplevaochgora/idrottmotionochfriluftsliv/simhallbadhus.2692.html",
      title: "Simhall, badhus", heading: "Öppettider",
      proof: [/^I simhallens cafédel hittar du 24SJU:s obemannade automater .*smörgåsar, sallader och drycker .* till kaffe och enklare fika\.$/u],
      note: "I cafédelen finns obemannade automater med bland annat smörgåsar, sallader, kaffe och fika.",
      linkTitle: "Simhallens café" },
  ]],
  ["solviken-gamleby", [
    { key: "cafe", url: "https://www.campa.se/kustcamp-gamleby/solviken/", identitySelector: "h1",
      title: "Solviken - charterkänsla i småland", heading: "Mat och café",
      proof: [/^Pizza, churros och glass – utan att lämna poolkanten\.$/u],
      note: "Vid poolen finns pizza, churros och glass.", linkTitle: "Mat och café vid Solviken" },
  ]],
  ["solvikens-barnbassang", [
    { key: "cafe", url: "https://www.hoganas.se/besok--upplev/badplatser-och-strander/har-kan-du-bada.html#SolvikeniMolle",
      canonical: "https://www.hoganas.se/besok--upplev/badplatser-och-strander/har-kan-du-bada.html",
      title: "Här kan du bada", heading: "Solviken i Mölle",
      proof: [/^Solvikens badstrand är en härlig klippstrand .*Det finns klippor, solgropar, toalett, lekutrustning och kiosk\..*För de små barnen finns en ouppvärmd utomhusbassäng/u],
      note: "Det finns en kiosk på Solvikens badstrand.", linkTitle: "Solviken i Mölle" },
  ]],
  ["badholmarna-bovallstrand", [
    { key: "cafe", url: "https://www.badholmarna.se/pa-holmarna/",
      title: "På holmarna", heading: "Kiosken",
      proof: [/^Kiosken på Badholmarna är öppen när det är sommar och vackert väder\. Här finns bl\.a\. godis, glass, kakor, kaffe,/u],
      note: "Kiosken är öppen vid fint väder på sommaren och säljer bland annat kaffe och glass.",
      linkTitle: "Kiosk och bad på Badholmarna" },
    { key: "divingTower", url: "https://www.badholmarna.se/pa-holmarna/",
      title: "På holmarna", heading: "Badholmen",
      proof: [/På västra sidan finns trampolin, badstegar och hopptorn\./u],
      note: "Hopptornet finns på Badholmens västra sida.", linkTitle: "Kiosk och bad på Badholmarna" },
  ]],
  ["voco-stockholm-kista-spa", [
    { ...vocoSpa, key: "sauna", heading: "Welcome",
      proof: [/^Enjoy access to the gym and our spa facilities, including the swimming pool, hydromassage bath, steam room, and sauna,/u] },
    { ...vocoSpa, key: "gym", heading: "Spa Visit",
      proof: [/^Escape to our serene spa zone .*Plus, enjoy full access to our fully-equipped gym to stay active and energized\./u],
      note: "I spabesöket ingår tillgång till gymmet.", linkTitle: "Gym vid spabesök" },
  ]],
  ["stromstads-kallbadhus", [
    { key: "sauna", url: "https://www.stromstad-bad.se/kallbadhus/", canonical: "https://stromstad-bad.se/kallbadhus",
      title: "Kallbadhus", heading: "Vinterbad med bastu",
      proof: [/^Uppehåll under juni-juli-augusti$/u, /^Bastu med salta bad!/u],
      note: "Vinterbad med bastu har uppehåll från juni till augusti.", linkTitle: "Vinterbad med bastu" },
  ]],
  ["frost-spa-hundfjallet", [
    { key: "cafe", url: "https://www.skistar.com/sv/boende/hotel-lodge/skistar-lodge-hundfjallet/frost-pool-sauna/",
      title: "Frost Spa", heading: "Frost Spa",
      proof: [/^Här hittar du inom- och utomhuspool, .*I vår bar serverar vi kylda drycker och lättare tilltugg\./u],
      note: "Spabaren serverar kalla drycker och lättare tilltugg.", linkTitle: "Bar på Frost Spa" },
  ]],
  ["brosarps-gastgifveri-spa", [
    { key: "cafe", url: "https://www.gastis.se/spa", identitySelector: "h4",
      title: "En oas mitt i Skånska Brösarp", heading: "En oas mitt i Skånska Brösarp",
      proof: [/^12\.00 Dagens Husman i restaurangen på Gästgifveriet 13\.00-16\.00 Tillgång till SPA$/u],
      note: "Det finns ett dagspapaket med lunch i Gästgifveriets restaurang.", linkTitle: "Dagspa med lunch" },
  ]],
  ["hotell-hogland-wellness", [
    { key: "gym", url: "https://www.hogland.se/paket/",
      region: 'a.elementor-cta:has(div:contains("På Wellnessavdelningen kan ni njuta av bubbelpool"))',
      identitySelector: "h2,h3,h4", title: "SPA-WEEKEND", pageTitle: "Paket - Hotell Högland", rowSelector: ".elementor-cta__description",
      proof: [/^Unna dig lite avkoppling med vårt mysiga SPA-weekendpaket[.] Paketet inkluderar inträde till vår Wellnessavdelning, där ni blir serverade en tallrik med frukt och choklad[.] På Wellnessavdelningen kan ni njuta av bubbelpool, massagefåtöljer, gym, aromabastu och mycket mer[.]$/u],
      note: "Hotellets eget spaweekendpaket anger gym i Wellnessavdelningen tillsammans med bubbelpool och aromabastu. Fråga om tillträde utan paket.",
      linkTitle: "Hotell Höglands spaweekendpaket" },
    { url: "https://www.hogland.se/spa/spa-paket/", region: "body",
      title: "SPA PAKET", heading: "Vardagsmys med lunch",
      proof: [/^Entré till Wellnessavdelningen$/u, /^Lunch i Vitan$/u],
      note: "Paketet Vardagsmys med lunch inkluderar lunch i Vitan.", linkTitle: "Wellness med lunch" },
  ]],
  ["hotel-strana-ocean-spa", [
    { url: "https://www.hotelstrana.com/dagspa",
      title: "Upplev Strana Ocean Spa – på ditt sätt", heading: "The Nordic Morning",
      proof: [/I vårt morgonpaket ingår tillgång till Strana Ocean Spa och en generös frukostbuffé i restaurangen\./u],
      note: "Dagspapaketet The Nordic Morning inkluderar frukostbuffé i restaurangen.", linkTitle: "Dagspa med frukost" },
  ]],
  ["kusthotellet-styrso-havskuren", [
    { url: "https://kusthotelletstyrso.se/fragor-och-svar/", region: "body",
      title: "Vanliga frågor", heading: "Kan man besöka hotellet även utan att övernatta?",
      proof: [/^Självklart! .*oavsett om du önskar övernatta eller inte\. Du är välkommen till vår restaurang .*entré till Havskuren Spa\.$/u],
      note: "Restaurangen tar också emot gäster som inte bor på hotellet.", linkTitle: "Restaurang och dagspa" },
  ]],
  ["lunnevibadet", [
    { url: "https://www.grastorp.se/uppleva-och-gora/lunnevibadet/tillganglighet-pa-lunnevibadet.html",
      title: "Tillgänglighet på Lunnevibadet", heading: "Tillgänglighet på Lunnevibadet",
      proof: [/^Ramp upp till Lunnevibadets entré\.$/u, /^Ramp från receptionen\/korridoren ner till simhallen\.$/u,
        /^Låsbart omklädningsrum med egen dusch och duschstol vid receptionen\.$/u,
        /^Stora bassängen har en bred trappa med ledstänger ner i bassängen\. Det finns ingen personhiss eller lift ner i bassängen\.$/u,
        /^Lilla bassängen har en trappa med ledstänger ner i bassängen\. Det finns ingen personhiss eller lift ner i bassängen\.$/u],
      note: "Ramp finns till entrén och ner till simhallen. Det finns ett låsbart omklädningsrum med duschstol. Båda bassängerna nås via trappor med ledstänger; ingen bassänglift finns.",
      linkTitle: "Ramper, omklädningsrum och bassängtrappor" },
  ]],
  ["ranea-badhus", [
    { url: "https://www.lulea.se/uppleva--gora/idrott-och-motion/bad/ranea-badhus.html",
      title: "Råneå badhus", heading: "Tillgänglighet",
      proof: [/^Hiss finns ej ner till gymmet\.$/u],
      note: "Det finns ingen hiss ner till gymmet.",
      linkTitle: "Tillgänglighet på Råneå badhus" },
  ]],
  ["hestraviken-riverside-spa", [
    { url: "https://www.hestraviken.se/spa-isaberg-smaland/dagspa-pa-riverside-spa-hestraviken-smaland/", region: "body",
      pageTitle: "Dagspa - Hestraviken hotell & spa vid Isaberg i Småland",
      title: "Dagspa", heading: "Hitta till Riverside Spa",
      proof: [/Riverside Spa.*Entrén ligger på markplan, och själva spaavdelningen finns en våning ner\.$/u],
      note: "Entrén till Riverside Spa ligger på markplan, men spaavdelningen ligger en våning ner. Operatören anger inte om det finns hiss ner till spaet.",
      linkTitle: "Hitta till Riverside Spa" },
  ]],
  ["pite-havsbad", [
    { key: "gym", sectionId: "pite-havsbad", url: "https://pitehavsbad.se/en/vinter/", region: "body",
      pageTitle: "Vinter - Pite Havsbad", title: "Facility", identitySelector: "h2", rowSelector: "p",
      proof: [/^At our facility you'll find a tropical water park, activity center, indoor- and outdoor gym, padel courts, playgrounds, restaurants, spa, conference rooms and a wide range of activities[.]$/u],
      note: "Pite Havsbad anger inomhusgym på resortområdet. Tillträde för äventyrsbadets daggäster är inte bekräftat.",
      linkTitle: "Pite Havsbad – inomhusgym på resorten" },
  ]],
  ["sydpoolen-saxnas", [
    { key: "gym", url: "https://kcsaxnas.se/traning/utegymmet", canonicalOptional: true, region: "body",
      pageTitle: "Utegymmet", title: "Utegymmet", rowSelector: "p",
      proof: [/^På norra fältet, vid fotbollsplanen, hittar du vårt utegym – en perfekt plats för dig som vill hålla igång under semestern[.]$/u,
        /^Oavsett om du vill starta dagen med ett pass i solen eller avsluta med styrka i kvällsluften är vårt utegym öppet för dig – när du vill, helt kostnadsfritt för alla våra gäster[.]$/u],
      note: "Saxnäs Camping har utegym vid fotbollsplanen på norra fältet, kostnadsfritt för campingens gäster. Tillträde för enbart Sydpoolens daggäster är inte bekräftat.",
      linkTitle: "Saxnäs Camping – utegym vid fotbollsplanen" },
  ]],
  ["vita-sandars-poolbad", [
    { key: "gym", url: "https://vitasandarscamping.se/aktiviteter/utegym-och-lekplatser/", region: "body",
      pageTitle: "Utegym och lekplatser I Aktiviteter I Vita Sandars Camping", title: "Utegym och lekplatser", rowSelector: "p",
      proof: [/^För dig som vill träna även under semestern finns möjligheten att röra på sig utomhus[.] Ett utegym gör det enkelt att träna styrka och rörlighet i den friska luften, samtidigt som du har naturen och Vänern nära[.]$/u,
        /^Vita Sandars Camping är en familjecamping där det alltid finns något att göra[.] Förutom lekplatser och utegym finns flera andra aktiviteter på området, till exempel äventyrsgolf, trampbilar och bad vid Vänern eller i poolen[.]$/u],
      note: "Vita Sandars Camping har utegym på campingområdet. Kontrollera om det får användas av badets daggäster.",
      linkTitle: "Vita Sandars Camping – utegym" },
  ]],
  ["ljungbyheds-friluftsbad", [
    { key: "gym", url: "https://www.klippan.se/uppleva--gora/idrott--fritid/fritidsanlaggningar/utomhusanlaggningar",
      pageTitle: "Utomhusanläggningar | Klippans kommun", title: "Utomhusanläggningar", rowSelector: "li",
      proof: [/^I Ljungbyhed finns ett utegym på Ljungbyheds friluftsbad som kan användas året runt[.]$/u],
      note: "Klippans kommun anger att utegymmet på Ljungbyheds friluftsbad kan användas året runt.",
      linkTitle: "Kommunens utomhusanläggningar – Ljungbyheds friluftsbad" },
  ]],
  ["sandbybadet", [
    { key: "gym", url: "https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/utomhusidrott",
      pageTitle: "Utomhusidrott", region: '.sv-text-portlet-content:has(> h3:contains("Utegym i Lund"))',
      title: "Södra Sandby", identitySelector: "h3", rowSelector: 'h3:contains("Södra Sandby") + p',
      proof: [/^Utegym vid friluftsbadet[.]$/u],
      note: "Lunds kommun anger utegym vid friluftsbadet i Södra Sandby. Kontrollera eventuella tillträdesvillkor på kommunens sida.",
      linkTitle: "Lunds kommun – utegym i Södra Sandby" },
  ]],
  ["veberodsbadet", [
    { key: "gym", url: "https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/utomhusidrott",
      pageTitle: "Utomhusidrott", region: '.sv-text-portlet-content:has(> h3:contains("Utegym i Lund"))',
      title: "Veberöd", identitySelector: "h3", rowSelector: 'h3:contains("Veberöd") + p',
      proof: [/^Utegym som ligger intill det upplysta motionsspåret vid scoutgården och friluftsbadet[.] Gymmet har armhävningsstänger, sit up-ramp i tre höjder, låg barr och redskap för marklyft[.]$/u],
      note: "Lunds kommun anger utegym vid motionsspåret intill scoutgården och Veberöds friluftsbad. Det är en separat träningsplats vid badet.",
      linkTitle: "Lunds kommun – utegym i Veberöd" },
  ]],
  ["strandangsbadet", [
    { key: "gym", url: "https://www.kalix.se/Uppleva/Strandangsbadet/utegym", canonicalOptional: true,
      pageTitle: "Utegym | Kalix Kommun", title: "Utegym", rowSelector: "p",
      proof: [/^Utegymmet på baksidan om Strandängsbadet, alldeles intill Kalix älv[.]$/u,
        /^Utegymmet består av ett antal olika stationer och maskinerna är tillgänglighetsanpassade för att så många som möjligt ska kunna nyttja gymmet[.]$/u],
      note: "Kalix kommun har ett utegym på baksidan av Strandängsbadet, vid älven, med tillgänglighetsanpassade träningsmaskiner. Detta avser utegymmet, inte bassängens tillgänglighet.",
      linkTitle: "Kommunens utegym vid Strandängsbadet" },
  ]],
  ["amals-simhall", [
    { key: "gym", url: "https://www.motionscentercd.se/text1_13.html", region: "body",
      pageTitle: "Välkommen! - MCD Motionscenter", identitySelector: "p",
      title: "Välkommen till Motionscenter CD AB där du hittar allt under samma tak!", rowSelector: "p",
      proof: [/^Med ett nätverk profesionella och erfarna instruktörer möter vi dagens behov och trender för att vara ett företag ledande inom träning och friskvård[.] Vi finns här för råd och stöd, gällande personliga program, genomgångar i vattnet, gymmet, kondition samt stretch program[.]$/u,
        /^Efter träningen kan det vara skönt med dusch och bastu och till det använder du simhallens omklädning, om det inte står någon annan hänvisning i receptionen gällande ombyte[.] Dina värdesaker och kläder förvarar du i skåpen i omklädningsrummen, som du låser med hänglås[.] Man kan köpa detta i simhallen eller medtag eget[.]$/u],
      note: "Separatdrivna Motionscenter CD i anslutning till Åmåls simhall har gym och använder simhallens omklädning. Kontakta gymmet om tillträde och bokning; gemensam bad- och gymentré är inte bekräftad.",
      linkTitle: "Motionscenter CD – gym vid Åmåls simhall" },
  ]],
  ["kallan-hotell-spa", [
    // Independently corroborated by the operator's current BookVisit spa
    // package: https://bokning.kallanhotel.com/en/accommodation/list.
    // The ordinary service guide provides an inexpensive exact rule.
    { key: "gym", url: "https://kallan.kub.se/serviceutbud/", region: '.elementor-widget-container:has(> p > strong:contains("GYM"))',
      pageTitle: "Serviceutbud | Källan Hotel Spa & Konferens", identitySelector: "p > strong", directProofTags: "p",
      title: "GYM",
      proof: [/^Träna under din vistelse[.] Använd vårt mini gym med bland annat fria vikter, löpband och yogamattor[.] Öppet dygnet runt för boende gäster[.]/u],
      note: "Källan Hotell har minigym för boende gäster med fria vikter, löpband och yogamattor. Tillträde för dagspagäster är inte bekräftat.",
      linkTitle: "Källan Hotell – minigym för boendegäster" },
    { key: "cafe", url: "https://kallan.kub.se/serviceutbud/", region: '.elementor-widget-container:has(> p > strong:contains("RESTAURANG och CAFÉ"))',
      pageTitle: "Serviceutbud | Källan Hotel Spa & Konferens", identitySelector: "p > strong", directProofTags: "p",
      title: "RESTAURANG och CAFÉ",
      proof: [/^Bar, café och kök är öppna under bemannad tid måndag-lördag\.$/u],
      note: "Det finns en restaurang på hotellet.",
      linkTitle: "Hotellets restaurang" },
  ]],
  ["smogens-hafvsbad", [
    { key: "cafe", url: "https://www.smogenshafvsbad.se/spa/dagspa/", region: "body",
      pageTitle: "Njutningsfulla Dagspa & Spapaket på Smögens Hafvsbad", title: "Dagspa", heading: "Morgonsol",
      proof: [/Starta med en härlig frukost.*avsluta med en utsökt lunch i vår restaurang/u],
      note: "Dagspapaketet Morgonsol inkluderar frukost och lunch i restaurangen.",
      linkTitle: "Dagspa Morgonsol" },
  ]],
  ["boxholms-simhall", [
    { key: "relaxArea", url: "https://www.boxholm.se/uppleva-och-gora/idrott-motion-och-friluftsliv/hallar-och-anlaggningar",
      title: "Hallar och anläggningar", heading: "Simhall",
      proof: [/^Boxholms simhall erbjuder:/u, /^Bastu och relax för avkoppling\.$/u],
      note: "Kommunen anger bastu och relax på Boxholms simhall.",
      linkTitle: "Simhallens bastu och relax" },
  ]],
  ["borgholms-badhus", [
    { key: "classes", sectionId: "borgholms-badhus", url: "https://borgholmsbadhus.se/gym-traning/aktuella-pass/", pageTitle: "Aktuella pass - Borgholms Badhus",
      title: "Se alla våra träningspass!", identitySelector: "h2",
      rowSelector: "h4:contains('Vattengympa') + p,h4:contains('Vattenfys') + p",
      proof: [/^Måndag: 10:00-10[.]45 Fredag: 10:00-10[.]45$/u,
        /^Måndag: 19:30-20[.]15 Torsdag: 19:30-20:15$/u],
      note: "Borgholms Badhus publicerar vattengympa och vattenfys i sitt eget träningsschema. Se aktuella tider och boka vid behov.",
      linkTitle: "Aktuella träningspass på Borgholms Badhus" },
    { key: "hotTub", available: false, sectionId: "borgholms-badhus", url: "https://borgholmsbadhus.se/driftstatus/",
      pageTitle: "Driftstatus - Borgholms Badhus", identitySelector: "h2",
      title: "Driftstatus", heading: "Driftstatus",
      proof: [/^Bubbelpoolen är ur funktion\.?$/u],
      note: "Bubbelpoolen är ur funktion enligt badhusets driftstatus. Något öppningsdatum är inte bekräftat.",
      linkTitle: "Badhusets driftstatus" },
  ]],
  ["satra-brunn-spa", [
    { key: "cafe", url: "https://satrabrunn.se/spa/spa-over-dagen/",
      pageTitle: "Sätra brunn - Ta en spa tur över dagen och skäm bort dig själv", identitySelector: "h2",
      title: "Alla behöver en härlig spadag!", heading: "Dagspa / Söndagsspa från 1095 kr/pers",
      proof: [/^Onsdag-fredagar börjar dagen med lunch som serveras i Brunnsgårdens restaurang/u],
      note: "Valda dagspapaket inkluderar mat i Brunnsgårdens restaurang.",
      linkTitle: "Dagspapaket och restaurang" },
  ]],
  ["billingehus-elevation-spa", [
    { key: "cafe", url: "https://billingehus.com/erbjudanden/kvallsfrid/",
      title: "Kvällsfrid", heading: "Avsluta dagen med en rofylld stund på spa",
      proof: [/^Starta med en bistrorätt på Uno Bar & Bistro och fortsätt till spa/u, /plockmat upp i vår spalounge\./u],
      note: "I det bokningsbara kvällspaketet Kvällsfrid ingår en bistrorätt före spa och plockmat i spaloungen.",
      linkTitle: "Kvällsspa med mat" },
  ]],
  ["lejondals-slott-spa", [
    { key: "cafe", url: "https://lejondalsslott.se/spa",
      title: "Spa & Wellness i slottsmiljö", heading: "dagspa",
      proof: [/Boka ett dagspa i vår Pool Lounge.*frukostbuffé eller vår omtyckta Afternoon Tea\./u],
      note: "Dagspa kan kombineras med frukostbuffé eller afternoon tea.",
      linkTitle: "Dagspa med mat" },
  ]],
  ["orbaden-spa", [
    { key: "cafe", url: "https://orbaden.se/spa/dagspa/",
      title: "Dagspa", heading: "Spaentré med frukostbuffé",
      proof: [/^Börja dagen med vår härliga frukostbuffé i restaurangen\.$/u, /^Spaentré$/u],
      note: "Det finns dagspapaket med måltid i restaurangen, utan krav på övernattning.",
      linkTitle: "Dagspapaket med restaurang" },
  ]],
  ["kiviks-hotell-spa", [
    { key: "cafe", url: "https://kivikshotell.se/dagspa-upplevelser/",
      pageTitle: "Dagspa & Spa-upplevelser | Kiviks Hotell Österlen", identitySelector: "h2",
      title: "Lounge och Spa", heading: "Lounge och Spa",
      proof: [/Njut av en valfri rätt från vår Loungemeny.*glaslounge kombinerat med en avkopplande stund/u],
      note: "I dagspapaketet Lounge och Spa ingår en rätt från loungemenyn.",
      linkTitle: "Loungemeny och dagspa" },
  ]],
  ["johannesbergs-slott-spa", [
    { key: "cafe", url: "https://www.johannesbergsslott.se/dagspa-lunch.html", canonicalOptional: true, region: "body",
      pageTitle: "Dagspa med Lunch - JOHANNESBERGS SLOTT", identitySelector: "h2.wsite-content-title",
      title: "DAGSPA MED LUNCH", heading: "DAGSPA MED LUNCH",
      proof: [/På Johannesbergs Slott erbjuder vi .*en välsmakande lunch/u, /Dagspa med lunch för/u],
      note: "Det finns ett separat dagspapaket med lunch för gäster över 16 år.",
      linkTitle: "Dagspa med lunch och bokningsvillkor" },
  ]],
  ["vansbro-simhall", [
    { key: "sauna", url: "https://www.vansbro.se/uppleva-och-gora/idrott-och-motion/simhall-och-gym/trivsel-och-ordningsregler.html",
      title: "Trivsel och ordningsregler", heading: "Trivsel och ordningsregler",
      proof: [/^För att du ska känna dig trygg och trivas när du är hos oss på Vansbro Simhall och Gym/u, /^I bastun sitter man på handduk, naken\.$/u],
      note: "Simhallen har bastu och kommunen anger basturegler för badgäster.",
      linkTitle: "Simhallens basturegler" },
    { key: "relaxArea", url: "https://www.vansbro.se/uppleva-och-gora/turism.html",
      title: "Turism i Vansbro", heading: "Turism i Vansbro",
      proof: [/^I Medborgarhuset i Vansbro finns en simhall med 25-metersbassäng, bastu och relaxavdelning/u],
      note: "Kommunens besöksinformation listar en relaxavdelning vid simhallen i Medborgarhuset.",
      linkTitle: "Simhallen i Medborgarhuset" },
  ]],
  ["bjorna-simhall", [
    { key: "gym", url: "https://bjorna.nu/service-tjanster/bjorna-sim-sporthall/", region: '[data-elementor-type="wp-page"]',
      title: "Björna Sim- & sporthall", heading: "Björnahallen",
      proof: [/^Björnahallen är en samlingsplats .* badminton och gym\./u, /Genom att vi byggt ihop den med simhallen/u],
      note: "Gymmet finns i sporthallen som är sammanbyggd med simhallen. Gymkort köps separat.",
      linkTitle: "Gym och simhall i Björnahallen" },
  ]],
  ["arjeplogs-simhall", [
    { key: "accessible", url: "https://arjeplog.se/nyheter/simhall-och-omkladningsrum-halls-stangda-fran-lordag-14-februari/",
      title: "Uppdatering: Simhallen öppen från tisdag", heading: "Uppdatering: Simhallen öppen från tisdag",
      proof: [/^Uppdatering 16\/2: Badet öppet som vanligt från tisdag 17 februari\..*på badsidan.*det tillgänglighetsanpassade omklädningsrummet/u],
      note: "Tillgänglighet – Kommunen bekräftar ett anpassat omklädningsrum för badgäster. Bassänglift är inte bekräftad.",
      linkTitle: "Kommunens uppgift om omklädningsrummet" },
  ]],
  ["farjestaden-hotel-skansen-spa", [
    { key: "babysim", available: false, url: "https://www.hotelskansen.com/paket/spaentre-med-lunch/", region: "body",
      title: "Spaentré med/utan lunch", pageTitle: "Spaentré med eller utan lunch - Vardag och Helg | Hotel Skansen", rowSelector: "p",
      proof: [/^Barntider i relaxavdelningen Varje dag 09[.]00-13[.]00 Gäller för blöjfria barn under 13 år[.] Barn över 13år är välkomna alla tider[.] Barn under 16 år ska besöka relaxen i vuxet sällskap[.]$/u],
      note: "Hotel Skansen på Öland välkomnar blöjfria barn under 13 år kl. 09–13. Barn under 16 år måste ha vuxens sällskap.",
      linkTitle: "Hotel Skansen Färjestaden – barnregler inför spabesök" },
  ]],
  ["vallentuna-spirit-spa", [
    { key: "cafe", url: "https://spiritspa.se/spapaket/", region: "body",
      title: "Spapaket", pageTitle: "Spa upplevelser i Stockholm - Spirit Spa", rowSelector: "p,h3",
      proof: [/^Privat spa för två personer$/u, /^Upplev en lyxig avkoppling i vårt spa[.] En resa för kropp och själ[.] Erbjudandet inkluderar: Entré till spa-lounge, inklusive bastu och jacuzzi[.] Hälsosam mat och dryck[.] 80 minuters avkopplande behandling som utförs samtidigt[.]$/u],
      note: "Spirit Spas förbokade privata spapaket för två inkluderar mat och dryck. Ordinarie drop-in-servering är inte bekräftad.",
      linkTitle: "Spirit Spa – privat spapaket med mat" },
  ]],
  ["harads-badhus", [
    { key: "gym", url: "https://flyttatillboden.se/bostadsomraden/harads/", region: "body",
      title: "Harads", pageTitle: "Harads – Flytta till Boden", rowSelector: "li.ekit-stylish-list-content-wrapper",
      proof: [/^4[.] Badhus, gymnastiksal och gym Badhuset erbjuder motionssim och simträning, bastubad med mera[.] I byggnaden driver Harads idrottsförening ett gym och här finns också en bokningsbar gymnastiksal[.]$/u],
      note: "Harads IF driver ett gym i samma byggnad som badhuset. Kontakta föreningen om tillträde och gymkort; gemensam entré är inte bekräftad.",
      linkTitle: "Bodens kommuns information om Harads gym i badhuset" },
  ]],
  ["mellanselsbadet", [
    { key: "gym", url: "https://mellansel.se/gym/", region: "body",
      title: "Mellansels Gym", pageTitle: "Gym - Mellansels IF", rowSelector: "p,li",
      proof: [/^Gymmet är öppet alla dagar 05[.]00 – 23[.]00[.]$/u,
        /^Dagkort 80 kr\/dag gäller mellan kl 05[.]00-23[.]00 alla dagar och inget krav på medlemskap$/u,
        /^Mellansels Turism och CampingMellansels BadetMellansels IF$/u, /^Badhusvägen 1895 40 Mellansel$/u],
      note: "Mellansels IF har gym på samma anläggningsadress som badet. Dagkort till gymmet säljs separat; gemensam entré är inte bekräftad.",
      linkTitle: "Mellansels IF – gym och separat dagkort" },
  ]],
  ["hotel-1622-spa", [
    { key: "babysim", available: false, url: "https://book.hotel1622.se/sv/extras/a59b28b3-afea-4af7-9d6a-204e57609cee",
      bookVisitTitle: /^LOVSPA MED TONÅRINGEN$/u,
      proof: [/Vänligen notera att det är 16-årsgräns \(i målsmans sällskap, 13-årsgräns sön-tors under lov\) på hotellet och i spa, men i restaurangen är barn välkomna[.]/u,
        /^LOVSPA MED TONÅRINGEN \(13-årsgräns i målsmans sällskap\) gäller följande tider$/u],
      note: "Hotel 1622 har ordinarie 16-årsgräns i målsmans sällskap. Det annonserade lovspat har 13-årsgräns. Restaurangen välkomnar barn.",
      linkTitle: "Hotel 1622 – särskilt lovspa för tonåringar" },
  ]],
  ["ystad-saltsjobad", [
    { key: "babysim", available: false, url: "https://booking.ysb.se/en/extras/029ccb1f-8155-4c97-bf39-1f2201274846",
      bookVisitTitle: /^Pool Club Access$/u,
      proof: [/^At Lido Club & Spa, the age limit is 16[.]$/u, /Lido Club & Spa - the place to be!/u],
      note: "Lido Club & Spa har 16-årsgräns enligt bokningsvillkoren för Pool Club.",
      linkTitle: "Lido Club & Spa – Pool Club Access" },
  ]],
  ["hjortviken-pool-club", [
    { key: "babysim", available: false, sectionId: "hjortviken-pool-club", url: "https://hjortviken.se/en/family-friends/",
      title: "Family & Friends", pageTitle: "Family & Friends Hotel Gothenburg | Hjortviken", rowSelector: "p",
      proof: [/^Yes, our Pool Club Bay Bay has an age limit of 13 years old when\s*accompanied by a parent or guardian in the morning[.] From 3:00 PM, the\s*age limit is 16 years old with a parent or guardian[.] The outdoor pool has\s*no age limit but always requires a parent or guardian present[.]$/u],
      note: "Pool Club inomhus har 13-årsgräns på förmiddagen och 16 år från kl. 15 i målsmans sällskap. Utomhuspoolen har ingen åldersgräns i vuxens sällskap.",
      linkTitle: "Hjortviken – familjeregler för inne- och utepool" },
  ]],
  ["copperhill-level-spa", [
    { key: "babysim", available: false, url: "https://www.copperhill.se/en/spa/", region: "body",
      title: "Spa with a view", pageTitle: "Spa | Luxury spa in Åre with mountain views | Copperhill Mountain Lodge", rowSelector: "p",
      proof: [/^The age limit is 14, except during Kids Pool Club[.]$/u,
        /^Children \(ages 3–14\) accompanied by a guardian are welcome from 8:00 a[.]m[.] to 10:00 a[.]m[.] and from 1:00 p[.]m[.] to 5:00 p[.]m[.] Toddlers must wear swim diapers[.]$/u],
      note: "Ordinarie Level Spa har åldersgräns 14 år. Kids Pool Club är för barn 3–14 år i målsmans sällskap, med badblöja för småbarn.",
      linkTitle: "Copperhill – Kids Pool Club och ordinarie åldersgräns" },
    { key: "hotTub", url: "https://www.copperhill.se/en/spa/privat-spa/", region: "#services .section-text.text-left.black",
      pageTitle: "Private spa | Relax in an exclusive environment | Copperhill Mountain Lodge",
      title: "An exclusive spa experience", heading: "An exclusive spa experience",
      proof: [/^Experience a secluded and luxurious oasis with a hot tub, sauna,/u],
      note: "Bubbelbadet hör till privatspa som bokas separat och ingår inte i vanlig spaentré.",
      linkTitle: "Privatspa och separat bokning" },
  ]],
  ["hallstaberget-spa", [
    { key: "cafe", url: "https://hallstaberget.se/bistro-spa/", region: "body",
      pageTitle: "Bistro & Spa - Hotell Hallstaberget", identitySelector: "h2",
      title: "Bistro & spa", heading: "Bistro & spa",
      proof: [/^Vi hälsar er hjärtligt välkomna upp på vårt fantastiska berg i Sollefteå, Hallstaberget! Njut av stunden, maten, drycken/u],
      note: "Mat och dryck kan köpas separat i hotellets bistro.",
      linkTitle: "Bistro och meny" },
  ]],
  ["anderstorps-simhall", [
    { url: "https://anderstorpsimhall.se/simhallen/", region: '#simhall .et_pb_text_inner:has(> h3:contains("BADKALAS I SIMHALLEN"))',
      pageTitle: "Simhallen - Anderstorps Simhall och Träningsverket", identitySelector: "h3", directProofTags: "div",
      title: "BADKALAS I SIMHALLEN", heading: "BADKALAS I SIMHALLEN",
      proof: [/köpa i vår kiosk/u, /Du behöver dock boka plats/u],
      note: "Vid bokade badkalas kan arrangören ta med fika eller köpa det i simhallens kiosk. Ordinarie kiosktider är inte angivna.",
      linkTitle: "Badkalas och kiosk" },
  ]],
  ["bollnas-simhall", [
    { url: "https://bollnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/bollnas-simhall",
      title: "Bollnäs simhall", heading: "Bollnäs simhall",
      proof: [/^I simhallen finns två bassänger, en 25-metersbassäng med en 3- och 1-meters svikt/u],
      note: "Det finns sviktbrädor på 1 och 3 meter vid 25-metersbassängen.",
      linkTitle: "Bassänger och sviktbrädor" },
  ]],
  ["dorotea-simhall", [
    { url: "https://www.dorotea.se/uppleva-och-gora/aktiviteter-anlaggningar-och-oppettider/simhall/",
      title: "Simhall", heading: "Simhall",
      proof: [/^I Medborgarhuset har vi en fräsch och fin simhall med 25-metersbassäng och svikt\.$/u],
      note: "Vid 25-metersbassängen finns en sviktbräda.",
      linkTitle: "Bassäng och sviktbräda" },
  ]],
  ["oasen-sim-och-ishall", [
    { key: "babysim", url: kungalvOasen + "infor-ditt-besok/", canonicalOptional: true, region: "#maincontent",
      title: "Inför ditt besök på Oasen sim- och ishall", pageTitle: "Inför ditt besök på Oasen sim- och ishall - kungalv.se",
      heading: "Lagunen (varmbassängen)",
      proof: [/^Lagunen har begränsade öppettider och är i första hand till för sjukgymnastik, babysim och omsorgsverksamheter\.$/u] },
  ]],
  ["varvets-bad-ellos", [
    { key: "cafe", url: varvetRestaurantUrl, canonical: "https://hotellvarvet.se/restaurang/", region: "body",
      title: "Hotellets Restaurang", pageTitle: "Restaurang | Hotellvarvet", heading: "Hotellets Restaurang",
      proof: [/^Måndag-fredag 11:30-14:30 Lunchbuffe \(även a' la carte\)$/u],
      varvetClosure: true },
  ]],
  ["haganasbadet", [
    { key: "accessible", url: "https://www.almhult.se/haganasbadet/oppettiderochvarabassanger.2985.html",
      title: "Öppettider och våra bassänger", heading: "Multibassängen",
      proof: [/^Multibassängen är vår varmvattenbassäng\b/u,
        /^Bassängen är utrustad med ett hissplan så att personer med funktionsnedsättning kan ta sig ner i bassängen\..*tillgänglighetsanpassat omklädningsrum\.$/u],
      note: accessibleNote, linkTitle: "Tillgänglighet på anläggningen" },
    { key: "babysim", url: "https://www.almhult.se/haganasbadet/kurserochtraning.2986.html",
      title: "Kurser och träning", heading: "Babysim",
      proof: [/^På kursen i babysim får ni och ert barn tillsammans utforska vatten\b/u,
        /Babysim Nybörjare 3–7 månader\./u],
      booking: "https://almhult.entryevent.se/membersapp/sv/courses" },
  ]],
  ["trelleborgs-badhus", [
    { key: "babysim", url: "https://www.trelleborg.se/uppleva-gora/idrott-motion-och-friluftsliv/simhallar-badhus/badhus/babysim-minisim-och-simskola/",
      title: "Babysim, minisim och simskola", heading: "Babysim, minisim och simskola",
      proof: [/^Badhuset har babysim, minisim och simskola i kommunal regi\./u,
        /^Babysimkurser finns endast dagtid på tisdagar, onsdagar och torsdagar\.$/u],
      booking: "https://trelleborg.actorsmartbook.se/" },
  ]],
  ["ulricehamns-simhall", [
    { key: "babysim", url: ulricehamn + "simskola-och-aktiviteter", title: "Simskola och aktiviteter", heading: "Babysimskola 4 till 24 månader",
      proof: [/^På babysimmet i simhallen i Ulricehamn får barn yngre än 24 månader bada tillsammans med vuxna under ledning av en instruktör\./u],
      booking: "https://ulricehamn.actorsmartbook.se//default.aspx?category=9" },
  ]],
  ["vadstena-simhall", [
    { key: "babysim", url: "https://www.vadstena.se/kultur-fritid/sportanlaggningar/simhall/",
      title: "Simhallen", heading: "Information från verksamheten",
      proof: [/^Måndagen den 18 januari 2027 släpper vi vårens barngrupper, med kursstart under vecka 9\./u,
        /^Babysim \(från 3 månader\) – måndagar$/u,
        /^Anmälan sker genom besök i kassan eller via telefon: 010-234 7110$/u] },
  ]],
  ["himmelsby-spa", [
    { key: "babysim", available: false, url: "https://boka.himmelsbyspa.se/sv/extras/afe8ef60-daf4-46d7-aab3-1e8cc5353828",
      bookVisitTitle: /^FamiljeMYS \| SPA med barn \| Söndagar & utvalda lov$/u,
      proof: [/På FamiljeMYS är även barn 6–15 år välkomna, trots att vår ordinarie åldersgräns är 16 år[.]$/u,
        /Barn 6–15 år[.] Max 2 barn per betalande vuxen[.]/u],
      note: "FamiljeMYS välkomnar barn 6–15 år i vuxens sällskap på särskilda tider; ordinarie spa har 16-årsgräns.",
      linkTitle: "FamiljeMYS och villkor för barn" },
  ]],
  ["jacyz-pachanga-pool-club", [
    { key: "gym", url: "https://booking.jacyzhotel.com/sv/extras/6284b530-e785-4dab-a132-881302f71faa",
      bookVisitTitle: /^ENTRÉ POOL CLUB & SPA – från \d+ ?kr$/u,
      proof: [/Välkommen till Pachanga Pool Club & Spa[.]/u, /^Lån av badrock, tofflor och handduk ingår[.] Tillgång till gym[.]$/u],
      note: "Gym ingår när du bokar Pool Club & Spa.", linkTitle: "Entré till Pachanga Pool Club & Spa" },
  ]],
  ["vanningen", [
    { key: "babysim", url: vellinge + "simskola-babysim-och-minisim",
      title: "Simskola, babysim och minisim", heading: "Babysim – för barn 3–24 månader",
      proof: [/^I babysim badar du tillsammans med ditt barn i en trygg miljö\. Genom lek och handledning av utbildade instruktörer övas vattenvana och vattensäkerhet\./u],
      booking: "https://www.vnsk.se/start/?ID=343691" },
  ]],
];
const reviewed = new Map(reviewedEntries);
if (reviewed.size !== reviewedEntries.length) throw new Error("Duplicate reviewed Swedish visitor facility");

// Keep each temperature attached to its own table row. Sitevision often
// wraps each cell in a paragraph, which otherwise produces duplicate values.
function reviewedTableRows($, scope, headers) {
  const tables = scope.find("table").toArray().map(table =>
    $(table).find("tr").toArray().map(row => $(row).children("th,td").toArray().map(cell => normal($(cell).text()))));
  const matching = tables.filter(([labels]) => labels?.length === headers.length &&
    labels.every((label, index) => label.toLocaleLowerCase("sv") === headers[index]));
  if (matching.length !== 1) throw new Error("Missing unique reviewed pool inventory");
  return matching[0].slice(1).filter(row => row.length === headers.length).map(row => row.join(" | "));
}

function confirmed(html, rule) {
  const page = load(html);
  if (rule.accordion) {
    const rows = municipalAccordionRows(page, rule.url, rule.title, rule.accordion);
    if (!rows.length || !rule.proof.every(proof => rows.some(line => proof.test(line)))) {
      throw new Error("Missing named municipal accordion section");
    }
    return rows;
  }
  if (rule.bookVisitTitle) {
    // BookVisit streams the canonical link outside the head on some days.
    // Read only the published product, including its validated reveal.
    const title = normal(page("h1").first().text());
    if (!rule.bookVisitTitle.test(title)) throw new Error("Missing BookVisit day-pass title");
    const rows = bookVisitProductRows(page, rule.url, title);
    if (!rule.proof.every(proof => rows.some(line => proof.test(line)))) throw new Error("Missing BookVisit day-pass terms");
    return rows;
  }
  const canon = page("link[rel=canonical]");
  const href = canon.attr("href");
  if (!(rule.canonicalOptional && canon.length === 0) &&
      (canon.length !== 1 || !href || !URL.canParse(href, rule.url) || new URL(href, rule.url).href !== (rule.canonical ?? rule.url))) {
    throw new Error("Unrecognized reviewed visitor filter page");
  }
  const scope = page(rule.region ?? "main");
  if (scope.length !== 1 || rule.pageTitle && normal(page("title").text()) !== rule.pageTitle) {
    throw new Error("Unrecognized reviewed visitor filter source");
  }
  scope.find(hidden).remove();
  const headings = scope.find(rule.identitySelector ?? "h1");
  const titleOf = node => normal(page(node).text().replace(/\u200b/gu, ""));
  const heading = rule.identitySelector ? headings.filter((_, node) => titleOf(node) === rule.title) : headings;
  if (heading.length !== 1 || titleOf(heading[0]) !== rule.title) throw new Error("Missing reviewed visitor filter title");
  const scopedPage = page("main").length && !rule.identitySelector ? page : load("<main>" + scope.html() + "</main>");
  const content = rule.tableHeaders ? reviewedTableRows(page, scope, rule.tableHeaders)
    : rule.rowSelector ? scope.find(rule.rowSelector).toArray().map(node => normal(page(node).text()))
    : rule.directProofTags ? scope.children(rule.directProofTags).toArray().map(node => normal(page(node).text()))
    : facilityPageText(scopedPage, rule.heading);
  if (!rule.proof.every(proof => content.some(value => proof.test(value))) ||
      rule.booking && !scope.find("a[href]").toArray().some(node => page(node).attr("href") === rule.booking)) {
    throw new Error("Missing scoped evidence for reviewed " + (rule.key ?? "visit note"));
  }
  return content;
}

function applyVarvetRestaurantClosure(section, previous, content, today) {
  const owns = note => note.from === varvetClosure.from && note.to === varvetClosure.to &&
    note.url === varvetRestaurantUrl && note.text === varvetClosureText &&
    note.unavailableAmenities?.length === 1 && note.unavailableAmenities[0] === "cafe";
  const old = previous?.notices?.find(owns) ?? section.notices?.find(owns);
  const liveEdition = today >= "2026-12-14" && today <= varvetClosure.to;
  const closed = liveEdition && content?.includes("Lunchmeny vecka 51") &&
    content.includes("Vi vill informera alla våra gäster om att restaurangen kommer att vara stängd från och med måndag den 21 december.") &&
    content.includes("Vi öppnar återigen måndag den 4 januari.");
  const notice = closed ? varvetClosure : liveEdition ? old : undefined;
  if (!notice && !old) return;
  section.notices = [...(section.notices ?? []).filter(item => !owns(item)), ...(notice ? [notice] : [])];
}

// A failed optional source must not discard the independently parsed hours,
// amenities or location, even when a caller propagates parser errors.
async function optionalEvidence(trySource, url, read) {
  try { return await trySource(url, read); }
  catch { return undefined; }
}

export async function collectVerifiedSwedishFilters(facility, previous, stamp, fetchOfficial, trySource, today = stamp.slice(0, 10)) {
  const tryOptional = (url, read) => optionalEvidence(trySource, url, read);
  facility = await collectOutdoorSiteAccess(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectSibbarpAccess(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectColdBathRelax(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectLysekilCafeScope(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectAskimCompetitionNotice(facility, previous, stamp, today, fetchOfficial, tryOptional);
  facility = await collectFagerstaOutdoorGym(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectSpaRefreshmentScope(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectSpaPackageCafeScope(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectSundstaActivityAccess(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectUppsalaLiftNotice(facility, previous, stamp, today, fetchOfficial, tryOptional);
  facility = await collectVerifiedWater(facility, previous, stamp, fetchOfficial, tryOptional, confirmed);
  facility = await collectBadcenterDepth(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectFilbornaWater(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectDjuronasetInventory(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectLognasInventory(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectBalstaRehabWhirlpool(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectSanktJorgenPoolWater(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectVitaNetworkWater(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectSnackvikenWater(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectMossebergWater(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectSwedishProjectGeometry(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectPartialOutdoorGeometry(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectDaftoMainGeometry(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectOverkalixMainGeometry(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectHarslovMainGeometry(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectHafstenWaterProvenance(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectParkbadetCourseWater(facility, previous, stamp, today, fetchOfficial, tryOptional);
  facility = await collectSharedBuildingCafe(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectVastervikClubAmenities(facility, previous, stamp, fetchOfficial, tryOptional, today);
  facility = await collectParkmollanCourseAccess(facility, previous, stamp, today, fetchOfficial, tryOptional);
  facility = await collectSatraBrunnPoolAccess(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectKungalvAccess(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectArbraAccess(facility, previous, stamp, today, fetchOfficial, tryOptional);
  facility = await collectNaasDayGym(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectFyrishovTenantGym(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectBjurholmGym(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectVaggerydGym(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectArjangCafe(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectNasakerGymVisitor(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectSydpoolenRelax(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectRamundbergetRelax(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectSportsClubRelax(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectKlaralvenRelax(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectAdditionalHotelBuildingAccess(facility, previous, stamp, fetchOfficial, tryOptional);
  if(facility.id==="bjornbadet"){
    let bookingRead;
    const readBjorn=(url,type)=>url==="https://boka.se/bjornrikeskiclub/om"&&(!type||type==="text")
      ? bookingRead??=fetchOfficial(url,type):fetchOfficial(url,type);
    facility = await collectBjornbadetCafe(facility, previous, stamp, readBjorn, tryOptional);
    facility = await collectBjornbadetInventory(facility, previous, stamp, readBjorn, tryOptional);
  }
  facility = await collectRivieraDayAccess(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectSeasonPartnerGym(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectCloudSpaGym(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectElisefarmAccess(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectVoteBuildingAccess(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectScandicRivertonBuildingAccess(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectOtherHotelBuildingAccess(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectStrawberryBuildingAccess(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectViitalizeBuildingAccess(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectVanaBuildingAccess(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectMarinaBuildingAccess(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectHogboBuildingAccess(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectKustBuildingAccess(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectHagaWater(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectLundsbrunnBuildingAccess(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectBosonAccess(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectHestravikenDoorAccess(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectSoderkopingVisitor(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectExactPublicVisitorFacilityNotes(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectOrebroFamilyVisitor(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectBollnasBuildingAccess(facility, previous, stamp, today, fetchOfficial, tryOptional);
  facility = await collectAkerbladsWater(facility, previous, stamp, today, fetchOfficial, tryOptional);
  facility = await collectElementsStockholmWater(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectKalkGroupTraining(facility, previous, stamp, today, fetchOfficial, tryOptional);
  facility = await collectCampingMemberPool(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectVillaLovikWinterWater(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectSwedishCurrentSeasonWater(facility, previous, stamp, fetchOfficial, tryOptional);
  facility = await collectReviewedVenueGeometry(facility, previous, stamp, fetchOfficial, tryOptional);
  // The exact Strand conference add-on is preordered food, not an
  // ordinary café. Keep the separately sourced visitor note, and retire
  // only the previous affirmative value owned by this reviewed rule.
  if(facility.id==="strand-hotel-visby-relax" && facility.name==="Strand Hotel Relax" &&
      facility.operator==="Strand Hotel i Visby" && facility.municipalityCode==="0980" && facility.sections.length===1){
    const s=facility.sections[0],url="https://www.strandhotel.se/skraddarsydda-konferenspaket/";
    const fits=x=>x?.id===facility.id&&x.name===facility.name&&x.address==="Strandgatan 34"&&
      x.website==="https://www.strandhotel.se/relax/"&&x.environment==="indoor";
    const owned=x=>x?.available===true&&x.source?.url===url;
    const verified=x=>typeof x?.available==="boolean"&&x.source?.url&&x.source.url!==url&&
      Number.isFinite(Date.parse(x.source.checkedAt));
    if(fits(s)){
      const current=s.amenities?.cafe,prior=fits(previous)?previous.amenities?.cafe:undefined;
      const value=owned(current)?(verified(prior)?prior:{available:null}):
        current?.available==null&&verified(prior)?prior:undefined;
      if(value)facility={...facility,sections:[{...s,amenities:{...s.amenities,cafe:value}}]};
    }
  }
  // These exact package sources locate the meal in a separate restaurant,
  // not in an ordinary café. Current owner descriptions distinguish the
  // spa lounge (tea/water at Riverton, bubbly/beer at Lagoon). Preserve
  // those separate visitor facts; retire only a value owned by the package.
  const restaurantPackages = [
    {id:"riverton-serenity-spa",name:"Serenity Spa – Hotel Riverton",operator:"Hotel Riverton",code:"1480",
      address:"Stora Badhusgatan 26",site:"https://www.riverton.se/spa-gym-i-goteborg",
      url:"https://www.riverton.se/paket-och-erbjudanden-i-goteborg/afternoon-tea-spa"},
    {id:"carlia-spa-club-lagoon",name:"Spa Club Lagoon",operator:"Quality Hotel Carlia",code:"1485",
      address:"Norra Drottninggatan 26",site:"https://www.carlia.com/sv/lagoon",url:"https://www.carlia.com/sv/vibe-gym"}
  ];
  const packageRule=restaurantPackages.find(r=>r.id===facility.id);
  if(packageRule&&facility.name===packageRule.name&&facility.operator===packageRule.operator&&
     facility.municipalityCode===packageRule.code&&facility.sections.length===1){
    const r=packageRule,s=facility.sections[0];
    const fits=x=>x?.id===r.id&&x.name===r.name&&x.address===r.address&&x.website===r.site&&x.environment==="indoor";
    const owned=x=>x?.available===true&&x.source?.url===r.url;
    const verified=x=>typeof x?.available==="boolean"&&x.source?.url&&x.source.url!==r.url&&Number.isFinite(Date.parse(x.source.checkedAt));
    if(fits(s)){
      const current=s.amenities?.cafe,prior=fits(previous)?previous.amenities?.cafe:undefined;
      const value=owned(current)?(verified(prior)?prior:{available:null}):
        current?.available==null&&verified(prior)?prior:undefined;
      if(value)facility={...facility,sections:[{...s,amenities:{...s.amenities,cafe:value}}]};
    }
  }
  const rules = reviewed.get(facility.id);
  if (!rules) return facility;
  const base = facility.sections.find(section => section.id === facility.id);
  if (!base || facility.sections.length !== 1 && !rules.every(rule => rule.sectionId === base.id)) return facility;
  let section = base;
  for (const rule of rules) {
    if (rule.destination && (facility.operator !== "First Camp" ||
        !base.website?.startsWith("https://firstcamp.se/destinationer/" + rule.destination + "/"))) continue;
    // The three former café keys were justified only by named bars or
    // refreshments, not a dedicated café. Retire only the exact old receipt;
    // a different current/previous source (or genuinely newer evidence) wins.
    let retiredNoteSource;
    if (rule.retiredCafe) {
      const r = rule.retiredCafe;
      const fits = item => item?.id === facility.id && item.name === r.name && item.address === r.address &&
        item.website === r.site && item.environment === r.environment;
      if (facility.name !== r.name || facility.operator !== r.operator || facility.municipalityCode !== r.code || !fits(base)) continue;
      const receipt = item => {
        const source = item?.sources?.visit;
        return fits(item) && source?.url === rule.url && Number.isFinite(Date.parse(source.checkedAt)) &&
          Date.parse(source.checkedAt) <= Date.parse(stamp) && item.visit?.notes.includes(rule.note) &&
          item.visit.links.some(link => link.url === rule.url && link.title === rule.linkTitle) ? source : undefined;
      };
      retiredNoteSource = receipt(previous);
      const old = fits(previous) ? previous.amenities?.cafe : undefined;
      const current = section.amenities?.cafe;
      const owned = (value, proof) => value?.available === true && proof && value.source?.url === proof.url &&
        value.source.checkedAt === proof.checkedAt;
      const oldOwned = owned(old, retiredNoteSource);
      const currentOwned = owned(current, receipt(section)) || oldOwned && owned(current, retiredNoteSource);
      const independent = value => typeof value?.available === "boolean" && value.source?.url &&
        Number.isFinite(Date.parse(value.source.checkedAt));
      const unknown = current?.available == null && !current?.source;
      const preserved = !oldOwned && independent(old) ? old : undefined;
      const next = currentOwned || unknown && oldOwned ? preserved ?? { available: null } : unknown ? preserved : undefined;
      if (next) section = { ...section, amenities: { ...section.amenities, cafe: next } };
    }
    // Render the two exact client-side menu sources only when their prior
    // independently verified evidence is due. After retiring the old café
    // key the same note receipt, not a new fact timestamp, remains the cache.
    const priorValue = previous?.id === base.id ? previous.amenities?.[rule.key] : undefined;
    const cacheSource = retiredNoteSource ?? (priorValue?.available === true ? priorValue.source : undefined);
    const age = Date.parse(stamp) - Date.parse(cacheSource?.checkedAt);
    const cached = rule.cacheDaily && cacheSource?.url === rule.url &&
      age >= 0 && age < 23 * 60 * 60_000 && previous?.visit?.notes.includes(rule.note) &&
      previous.visit.links.some(link => link.url === rule.url);
    const checked = cached ? undefined : await tryOptional(rule.url, async () => {
      const html = await fetchOfficial(rule.url);
      return confirmed(rule.render ? await (hotelSpaBrowserSource(rule.url, html) ?? html) : html, rule);
    });
    // Remove a temporary override when the operator clears the status.
    // On download failure, preserve the last verified status and its timestamp.
    if (checked && rule.closedWhile && !checked.some(line => rule.closedWhile.test(line))) continue;
    const keys = rule.keys ?? (rule.key ? [rule.key] : []);
    const available = rule.available ?? true;
    const values = keys.flatMap(key => {
      const old = previous?.id === base.id ? previous.amenities?.[key] : undefined;
      const value = checked ? { available, source: { url: rule.url, checkedAt: stamp } }
        : old?.available === available && old.source?.url === rule.url && old.source?.checkedAt ? old : undefined;
      return value ? [[key, value]] : [];
    });
    const retainedNote = rule.note && previous?.id === base.id && previous.visit?.notes.includes(rule.note) &&
      previous.visit.links.some(link => link.url === rule.url);
    if (!values.length && !rule.varvetClosure && (keys.length || !rule.note || !checked && !retainedNote)) continue;
    if (section === base) section = { ...base, amenities: { ...base.amenities } };
    for (const [key, value] of values) section.amenities[key] = value;
    if (rule.varvetClosure) applyVarvetRestaurantClosure(section, previous, checked, today);
    if (rule.note && (checked || retainedNote)) {
      const visit = section.visit ?? { notes: [], links: [] };
      const visitSource = checked ? { url: rule.url, checkedAt: stamp }
        : previous?.sources?.visit?.url === rule.url ? previous.sources.visit : undefined;
      if (visitSource && (!section.sources?.visit || section.sources.visit.url === rule.url)) {
        section.sources = { ...section.sources, visit: visitSource };
      }
      section.visit = {
        notes: [...new Set([...visit.notes, rule.note])],
        links: visit.links.some(link => link.url === rule.url) ? visit.links
          : [...visit.links, { url: rule.url, title: rule.linkTitle }],
      };
    }
  }
  return section === base ? facility : { ...facility, sections: facility.sections.map(item => item === base ? section : item) };
}
