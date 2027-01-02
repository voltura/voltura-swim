import {isDeepStrictEqual} from "node:util";

// Independently identified standalone, privately booked sauna structures
// on hotel grounds. The operator's complete named booking amenity list
// and each hotel's description identify the same single sauna and ancillary
// changing space, not the hotel's wider facilities. No calendar quote,
// access entitlement, shower availability or other hotel fact is inferred.
const validTo="2027-06-30",until="2027-06-30T22:00:00Z";
const rows=[
  // The completed Fiksdal facility identifies its actual separate
  // sauna and gym; current operator's other service listing native
  // 23:31:25.848Z 4c717f767c4ac0a44a7c39b8a3dd84257dbc69cfe7717f0068630d821229a8ea.
  // Independent intermunicipal grant agenda names exactly this applicant,
  // Fiksdal project, gym, sauna and sea access (page20, 1,217,216 bytes,
  // native23:31:44.757Z d93f08e850509d450789e48d53545e0e3be614e19f4a216cc315956fa489cd29):
  // https://gassror.no/wp-content/uploads/2025/10/Innkalling-og-dagsorden-S0625_komplett.pdf#page=20
  // Current owner confirms completed premises; planned ladder is not a
  // current guarantee. Gym is independently positive and never suppressed.
  {sectionId:"no-fryserie-badehus",website:"https://fryserie.no/",onlyHotTub:true,
    destination:["Fryserie badehus","Sjøbakken Vel","1535","Fryserie badehus","Sjøbakken, 6394 Fiksdal","indoor",true],
    url:"https://fryserie.no/om-oss/",checkedAt:"2027-01-01T23:31:25.895Z",digest:"41db69d0040d6ecd31e4d0ecd0cbfccc721b4106d93b8dd2c2aad9980a938c38",
    proof:"I Fryserie finn du dusj, WC, omkledningsrom, elektrisk badstue med kapasitet til 8 personer, og fullt utstyrt treningsrom med kapasitet til 5 personer.",
    place:"Fryserie badehus i Sjøbakken",scope:"andre tilbud ved sjøen eller i Fiksdal",
    booking:"separat booket badstue med garderobe og eget separat booket treningsrom",
    water:"Eget varmt boblekar er ikke en del av det dokumenterte ordinære badstuetilbudet. Dette sier ikke om sjøbading eller badeplattform er tilgjengelig."},
  // The operator's current binding service definition explicitly
  // enumerates the offered sauna, dressing space and sea bathing area.
  // Its current public homepage confirms the actual completed named
  // Kjølehæt structure on Hagneset, native23:28:36.184Z
  // 7f84387cdce033a82e9c8e791d5506b63d85e90fc630502000e35e629c78aecf.
  // Current national sauna association independently lists this operator
  // native23:28:36.503Z a7b7893bba4351212664870c463001087f98c42bc075b1d66f0afe8c52b9fdf2;
  // 2023 intermunicipal grant documents the standalone sauna project.
  {sectionId:"no-kjole-haet",website:"https://hellandbadstue.no/",
    destination:["Kjøle Hæt","Helland badstuforening","1535","Kjøle Hæt","Hagneset, 6390 Vestnes","indoor",true],
    url:"https://hellandbadstue.no/terms",checkedAt:"2027-01-01T23:28:35.803Z",digest:"21f4df90124c3a4bcfa8e30b7948accd24ec4fcd3933b114a8d8d9c8067af961",
    proof:"Helland Badstue tilbyr utleie av badstue, garderobe og tilhørende badeområde ved sjøen.",
    place:"Kjøle Hæt på Hagneset i Vestnes",scope:"andre tilbud ved sjøen eller i Vestnes",
    booking:"separat booket badstue med garderobe og badeområde ved sjøen",
    water:"Avkjøling skjer ved sjøen; eget varmt boblekar er ikke en del av det avtalte badstuetilbudet."},
  // The host's own first-person agricultural-tourism member listing
  // independently identifies the same current 8-person private sauna.
  // Native operator 23:26:08.087Z bc15faadb998a426c594c413e0d22997f1050977fadb1f0c367f794d1f3c345c:
  // named separate sauna booking, changing, floating jetty and sea ladder.
  // Current regional DMO native23:26:09.547Z also identifies exactly the
  // same sauna beside sea and jetty. The farm's cabin baths are distinct.
  {sectionId:"no-oppkok-villsaugarden",website:"https://www.oppkokbadstue.no/badstuer/villsaugarden",
    destination:["OPPKOK Villsaugården","OPPKOK","1573","OPPKOK Villsaugården",null,"indoor",true],
    url:"https://www.hanen.no/bedrift/villsaugaarden/",checkedAt:"2027-01-01T23:26:08.814Z",digest:"d7175e8e2c188284d71a6da9776fda96064d34233b59f89c73671f355253de01",
    proof:"Badstuen har plass til opptil 8 personer og bookes privat",
    place:"OPPKOK Villsaugården på Smøla",scope:"gårdens øvrige overnattingstilbud og private badekar",
    water:"Avkjøling skjer i sjøen fra flytebrygga; eget varmt boblekar er ikke en del av det dokumenterte badstuetilbudet."},
  // Native operator 16:20:50.143Z, e4138eb0cb8b09321d5738e8b50c19edf0144a51a7e51be094d498561706c2af:
  // https://oppkokbadstue.no/badstuer/molde-fjordhotell
  // Private sauna, changing room, warm/cold shower and cold plunge.
  {sectionId:"no-oppkok-molde-fjordhotell",website:"https://www.oppkokbadstue.no/badstuer/molde-fjordhotell",
    destination:["OPPKOK Molde fjordhotell","OPPKOK","1506","OPPKOK Molde fjordhotell",null,"indoor",true],
    url:"https://moldefjordhotell.no/tilbud_og_pakker/badstue-molde/",
    checkedAt:"2027-01-01T16:20:49.369Z",digest:"18416271fa3a3d7919e42cbdf3446133129377ab66272383dd3c6b529cab2a1c",
    proof:"Badstuen ligger rett ved hotellet og har plass til 2–8 personer. Dere bestiller hele badstuen for dere selv.",
    place:"OPPKOK ved Molde Fjordhotell",water:"Egen avkjølende kuldekulp og sjøbad er beskrevet, ikke et varmt boblekar."},
  // Native operator 16:20:50.350Z, fac02ed6cf4c17c4cdf16038bfdc8729eb9563b1a1ffd0b192222e51a620c664:
  // https://oppkokbadstue.no/badstuer/valldal
  // Private sauna, small changing room and sea. The host and operator
  // differ over outdoor shower provision; neither shower claim is used.
  {sectionId:"no-oppkok-valldal",website:"https://valldalfjordhotell.no/tilbud_og_pakker/oppkok-badstue/",
    destination:["OPPKOK Valldal","OPPKOK","1578","OPPKOK Valldal","Valldal Fjordhotell, 6210 Valldal","indoor",true],
    url:"https://valldalfjordhotell.no/tilbud_og_pakker/oppkok-badstue/",
    checkedAt:"2027-01-01T16:20:49.389Z",digest:"3da5456ae04434fe19c9d223c2750c5656c8b8f3ac2f4e56d5961048dbec53a3",
    proof:"Nyt varmen og den friske sjøluften rett utenfor. Ønsker du en avkjølende dukkert, kan du bade direkte i sjøen.",
    place:"OPPKOK i hotellhagen ved Valldal Fjordhotell",water:"Avkjøling skjer direkte i sjøen; eget varmt boblekar er ikke en del av det beskrevne badstuetilbudet."},
  // Native operator 16:20:50.237Z, 4c44ace21b337247a061dd38dd5ba55a913a642ec8a7898e8ede9404aec0b00a:
  // https://oppkokbadstue.no/badstuer/sagafjord
  // Private sauna, small changing area and outdoor water.
  {sectionId:"no-oppkok-sagafjord",website:"https://www.oppkokbadstue.no/badstuer/sagafjord",
    destination:["OPPKOK Sagafjord","OPPKOK","1520","OPPKOK Sagafjord",null,"indoor",true],
    url:"https://sagafjordhotel.no/tilbud_og_pakker/oppkok-badstue/",
    checkedAt:"2027-01-01T16:20:49.465Z",digest:"ca1949f6c64feba3dc6ff8444efd7e5fc12342e7cd7b4ec8ac4bbaa3f458302e",
    proof:"Her handler det ikke om store spaområder eller høy musikk, men om stillhet, varme og følelsen av å være tett på naturen.",
    place:"OPPKOK ved Sagafjord Hotel",water:"Avkjøling skjer i fjorden; eget varmt boblekar er ikke en del av det beskrevne badstuetilbudet."},
  // Native operator 16:23:36.507Z, 315512426f50e0564bec975088713d57beceadb93ef31d810aad1fb6709848ab:
  // https://oppkokbadstue.no/badstuer/kviltorp-camping
  // The actual owner independently confirms its own single private sauna
  // in the strand, directly accessed sea. Different capacity/showers
  // are not transferred, and the camping's other facilities are excluded.
  {sectionId:"no-oppkok-kviltorp-camping",website:"https://www.oppkokbadstue.no/badstuer/kviltorp-camping",
    destination:["OPPKOK Kviltorp camping","OPPKOK","1506","OPPKOK Kviltorp camping",null,"indoor",true],
    url:"https://www.kviltorpcamping.no/aktuelt/prov-roa-badstue",
    checkedAt:"2027-01-01T16:23:36.749Z",digest:"aefacd0307eeed0581c3c72a4ed0daef9f9db4cc32d33e5e84cb41b0b2a99ea9",
    proof:"Fra badstuen kan du gå rett ut på en egen badestige som leder deg direkte ned i sjøen for en avkjølende dukkert.",
    place:"OPPKOK på Kviltorp Camping",scope:"campingplassens øvrige tilbud",water:"Avkjøling skjer i sjøen; eget varmt boblekar er ikke en del av det beskrevne badstuetilbudet."},
  // Native operator 16:23:36.629Z, e1362867566ccfcce394e28bae58ab0f962dca8238810ed6dcf956947de87160:
  // https://oppkokbadstue.no/badstuer/geiranger
  // Grande Fjord Hotel explicitly distinguishes the separately booked
  // fjord-edge sauna from its own jacuzzi and fitness centre (hotel
  // homepage independently read 16:23:36.612Z, f73e98a57411b9d6670c81aa3e883dfe17bc53e10ffba791fbd8ae5449da2431).
  {sectionId:"no-oppkok-geiranger",website:"https://www.oppkokbadstue.no/badstuer/geiranger",
    destination:["OPPKOK Geiranger","OPPKOK","1525","OPPKOK Geiranger",null,"indoor",true],
    url:"https://www.grandefjordhotel.com/activities",
    checkedAt:"2027-01-01T16:23:36.679Z",digest:"98aebc356770fbacff3fab322baff5b745ae1630ed752157258e65ba9ebc0f8a",
    proof:"Just below the hotel, right by the fjord’s edge, you’ll find Roa Sauna.",
    place:"OPPKOK ved Grande Fjord Hotel",scope:"hotellets separat tilbudte jacuzzi og treningssenter",water:"Hotellets beskrivelse nevner kald kulp og sjøbad ved badstua, ikke et varmt boblekar i badstuetilbudet."},
  // Native operator 16:25:42.507Z fa9773ff4a8da126d9f432da81fb5c576e8c65e4f0bbf2167520d6b92087a3f1:
  // https://oppkokbadstue.no/badstuer/andalsnes
  // The actual hotel explicitly names its single standalone sauna on
  // second-floor terrace, a circulating cold-water barrel and changing.
  {sectionId:"no-oppkok-andalsnes",website:"https://www.oppkokbadstue.no/badstuer/andalsnes",
    destination:["OPPKOK Åndalsnes","OPPKOK","1539","OPPKOK Åndalsnes",null,"indoor",true],
    url:"https://grandhotel.no/tilbud_og_pakker/roa-badstue-med-kuldekulp/",
    checkedAt:"2027-01-01T16:25:41.790Z",digest:"73c2115f3e848404bd98b160c151d40dc326fcf4b5385376bcb4b58270e3c6c8",
    proof:"Nyt varmen i vår splitter nye, frittstående badstue på terrassen i 2. etasje – med panoramautsikt mot Romsdalsgondolen og majestetiske Nesaksla.",
    place:"OPPKOK på terrassen ved Grand Hotel i Åndalsnes",water:"Den sirkulerende kuldekulpen er beskrevet som en tønne med kaldt vann; ikke et varmt boblekar."},
  // Native operator 16:25:41.895Z 86df7f0dd72a781901cca358f823cac3de8067f233c18f355430aaef3f8cdc7b:
  // https://oppkokbadstue.no/badstuer/nausta
  // Completed 2022 carpentry and Jan2023 floating-footprint supplier
  // independently name the same single floating sauna by the Molde
  // waterfront. Both shared seats and private sessions remain bookable.
  // https://marinasolutions.no/referanser/flytende-badstu-i-molde
  // native16:25:42.748Z 1de20bdbd7f9df3a84012fa128e53359763c87c12019212504336b45dcf9fc25
  // https://www.naustamolde.no/om-nausta native16:26:29.682Z confirms
  // exact waterfront structure and sea access.
  {sectionId:"no-oppkok-nausta",website:"https://www.oppkokbadstue.no/badstuer/nausta",
    destination:["OPPKOK Nausta","OPPKOK","1506","OPPKOK Nausta",null,"indoor",true],
    url:"https://www.fugelsnesbygg.no/nausta-molde",
    checkedAt:"2027-01-01T16:25:42.384Z",digest:"6d91ece495d2f5c734d3e7cebda4c3c7bd58b05da536728ee2a4947cfa08ad47",
    proof:"Nausta – en arkitekttegnet, flytende badstue på sjøfronten i Molde, der du kan bade og nyte Moldefjorden året rundt.",
    place:"OPPKOK Nausta ved sjøfronten i Molde",booking:"fellesbadstue med plassbestilling eller privat leie av den flytende badstua",gymBooking:"flytende badstue med fellesøkter og privat leie",scope:"sjøfrontens øvrige fasiliteter",water:"Avkjøling skjer i fjorden; eget varmt boblekar er ikke en del av det dokumenterte flytende badstuebygget."},
  // Native operator 16:25:42.043Z b6b9d9c89c41c61a0736c32e0793411c5b6422bc88660c0382475244db001393:
  // https://oppkokbadstue.no/badstuer/lubbenes
  // The host's Dec2025 agreement names the one physical sauna in front
  // of pump house; their Oct2026 post-installation note confirms the
  // same sauna in place. No transfer from sailing premises.
  // https://www.moldeseilforening.no/aktuelt/dugnad-pa-fjaerestua-lubbenes-seilsportsenter-torsdag-1-oktober-kl-16
  // native16:25:41.843Z cf0e1f5692ade0fb82d06672ebcb5d509f5a23e005071264f02acc56116ca236
  {sectionId:"no-oppkok-lubbenes",website:"https://www.oppkokbadstue.no/badstuer/lubbenes",
    destination:["OPPKOK Lubbenes","OPPKOK","1506","OPPKOK Lubbenes",null,"indoor",true],
    url:"https://www.moldeseilforening.no/aktuelt/badstue-pa-lubbenes-seilsportsenter",
    checkedAt:"2027-01-01T16:25:41.815Z",digest:"fc5ce24fd216f3f34b994b15222303612cd4c6744f27a2e71633dde1d987e190",
    proof:"Vi kan i dag med begeistring melde at vi er i gang med å plassere en flott og moderne badstue ved Fjærestua, på sjøsiden av pumpehuset.",
    place:"OPPKOK ved Fjærestua på Lubbenes",scope:"seilsportsenterets øvrige tilbud",water:"Avkjøling skjer i sjøen; eget varmt boblekar er ikke en del av det dokumenterte badstuetilbudet."},
  // Municipality itself owns the current tourism directory:
  // https://hustadvika.kommune.no/tjenester/naring-bevilling-og-skatt/naringsliv/reiseliv-og-turistinformasjon/opplevelser-og-arrangement/
  // native16:28:39.383Z b027a7d6d3f48194bf4507ede9556e4f7bbfa4bdff6de8afda6f09623cc42911.
  // Native operator 16:28:39.319Z 99ede0ee45eba93134e1a66ad345f101e921434e414956af4cdbb0a92bc6b37f:
  // https://oppkokbadstue.no/badstuer/elnesvagen
  // Exact municipality owned listing independently describes the one
  // private sauna, changing and natural sea in Elnesvågen.
  {sectionId:"no-oppkok-elnesvagen",website:"https://www.oppkokbadstue.no/badstuer/elnesvagen",
    destination:["OPPKOK Elnesvågen","OPPKOK Elnesvågen","1579","OPPKOK Elnesvågen","6440 Elnesvågen","indoor",true],
    url:"https://opplevhustadvika.no/listing/badstue-ved-sjoen-elnesvagen/",
    checkedAt:"2027-01-01T16:28:40.994Z",digest:"fb281818118df309ec6a0794594337889e30333611cf23fcc955002350ed7763",
    proof:"Kapasitet på 8 personer, du/dere har badstua alene i 1,5 time. Skifterom og parkering rett ved. Fine bademuligheter rett utenfor badstuen.",
    place:"OPPKOK ved sjøen i Elnesvågen",scope:"andre tilbud i Elnesvågen",water:"Avkjøling skjer ved sjøen; eget varmt boblekar er ikke en del av det dokumenterte badstuetilbudet."},
  // Native current owner https://budbadstue.no/about 16:28:39.344Z
  // aee05b95c1ccd8592cd171bbd02f9c7d12a601cfb7f39e35a26f911871f341ae
  // and own guidelines https://budbadstue.no/guidelines 16:28:39.365Z
  // f9a363194c7201fe6166d19e5d73f9ce9f743abf679261f1dccc07863d7919bd.
  // Municipality owned listing names one separate "sild i tønne" unit
  // in Bud harbour, natural sea dip. No changing or price inference.
  {sectionId:"no-bud-sauna",website:"https://budbadstue.no/",
    destination:["Bud Sauna","Bud Sauna","1579","Bud Sauna","Bud havn, 6430 Bud","indoor",true],
    url:"https://opplevhustadvika.no/listing/badstue-ved-sjoen-bud/",
    checkedAt:"2027-01-01T16:28:40.916Z",digest:"fadb8d80f30cb4ef6aade9a747071a055b3b77a313c772adf297f0541b5d7118",
    proof:"Kapasitet på 8 personer, du/dere har badstua alene i 1,5 time. Parkering rett ved. Fine bademuligheter rett utenfor badstuen.",
    place:"Bud Sauna i Bud havn",gymBooking:"separat booket badstue",scope:"andre tilbud i Bud",water:"Avkjøling skjer ved sjøen; eget varmt boblekar er ikke en del av det dokumenterte badstuetilbudet."},



  // Current exact own standalone cabin, complete ordinary product:
  // native https://www.oppkokbadstue.no/badstuer/drammen Jan2
  // 04:43:41.289Z digest d13390a3b3362bff249deb93640f6c6e16d93c272005616239faa92cc7672ec8
  // named six-person sauna, small change room, river ladder, cold water,
  // parking. Independent actual Drammen Padel host page linked directly
  // from its homepage, same Tangen external structure and separate sports
  // hall/warmer shower; independent Oct2 2026 local article native
  // 04:44:13.981Z c1db055331848c8ae94d0cfe5e091d017e49324f59d2b779e53c63d7cf70b9cb.
  {sectionId:"no-oppkok-drammen",website:"https://www.oppkokbadstue.no/badstuer/drammen",
    destination:["OPPKOK Drammen","OPPKOK","3301","OPPKOK Drammen",null,"indoor",true],
    url:"https://drammenpadel.no/Badstue/",checkedAt:"2027-01-02T04:46:02.715Z",digest:"9d612b0ed9a8758321896c0651d396f766f336118aa8fe09d502c86364d878b9",
    location:[59.7305044,10.2347305],proof:"OPPKOK Badstue er plassert på parkeringsplassen ved avd. Tangen – med trapp helt ned til vannet.",
    place:"OPPKOK ved Tangenkaia i Drammen",booking:"separat booket badstue med fellesøkter og privat leie",gymBooking:"frittstående badstue med eget skifteareal",scope:"Drammen Padels separat tilbudte idretts- og garderobefasiliteter",
    water:"Avkjøling skjer ved elva; eget varmt boblekar inngår ikke i dokumentert badstuetilbud."},

];
export const norwegianStandaloneSaunaReviews=rows.map(({proof,place,water,onlyHotTub=false,scope="hotellets øvrige tilbud",booking="frittstående, separat booket badstue",gymBooking="separat booket badstue med enkel garderobe",...row})=>({
  ...row,until,norwegianStandaloneSaunaValidTo:validTo,absent:onlyHotTub?["hotTub"]:["hotTub","gym"],amenities:{hotTub:proof,...(!onlyHotTub?{gym:proof}:{})},
  amenityGuidance:{
    hotTub:place+" er en "+booking+". "+water+" Opplysningen gjelder bare badstua, ikke "+scope+" eller tilgjengelighet ved besøk. Ny kontroll senest 30. juni 2027.",
    ...(!onlyHotTub?{gym:place+" beskrives som en "+gymBooking+", ikke et eget ordinært treningssenter. Opplysningen gjelder bare badstua, ikke "+scope+". Ny kontroll senest 30. juni 2027."}:{})
  }
}));
export function recordNorwegianStandaloneSaunaAbsence(section,review,source){
  const pin=norwegianStandaloneSaunaReviews.find(r=>r.sectionId===section.id);
  if(!pin||!isDeepStrictEqual(pin,review)||section.website!==pin.website||section.name!==pin.destination[3]||
      (section.address??null)!==pin.destination[4]||section.environment!=="indoor"||section.reservationOnly!==true||
      (pin.location&&!isDeepStrictEqual(section.location,pin.location))||section.poolCount!=null||!Array.isArray(section.pools)||section.pools.length!==0||
      section.amenities.sauna?.available!==true||section.amenities.sauna.source?.url!==pin.website||
      source.url!==pin.url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(until)))return false;
  let changed=false;
  for(const key of pin.absent){
    const prior=section.amenities[key];
    if(prior?.available!=null||prior?.source||prior?.validTo||prior?.guidance)continue;
    section.amenities[key]={available:false,source:{url:pin.url,checkedAt:pin.checkedAt},validTo,guidance:pin.amenityGuidance[key]};
    changed=true;
  }
  return changed;
}
