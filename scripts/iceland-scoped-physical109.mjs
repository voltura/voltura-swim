import {isDeepStrictEqual} from "node:util";

const validTo="2027-06-30",until="2027-07-01T00:00:00Z";
const blank={available:null};
const old=(url,checkedAt="2026-12-10T21:30:00.000Z")=>({available:null,source:{url,checkedAt}});
const review=(sectionId,destination,website,url,checkedAt,digest,poolNames,prior,amenities,amenityGuidance,extras={})=>({
  sectionId,destination,website,url,checkedAt,digest,poolNames,prior,amenities,amenityGuidance,
  scopedPhysical109:true,until,absent:Object.keys(amenities).filter(key=>!(extras.positive??[]).includes(key)),...extras,
});
const kria="https://www.kriafargufa.is/",mei="https://booksauna.is/",bryggju="https://www.bryggjusauna.is/";
const forest="https://www.forestlagoon.is/",highland="https://highlandbase.is/highland-baths";
const highlandPdf="https://assets.ctfassets.net/tgn1zxvn6yc5/48foyBIemSdMMD3mNmbi8A/0ced3579e2043b7f3170a49e7549ce2b/Highland_Base_FactSheet_211024_compressed.pdf";
const seyParent="https://www.mulathing.is/is/thjonusta/ithrottir-og-fristundir/ithrottamidstod";
const haf="https://hafnarfjordur.is/sundlaug/sundholl-hafnarfjardar/",arbaer="https://reykjavik.is/arbaejarlaug";
const hvan="https://hvanndalir.is/is/",hoff="https://glacierworld.is/#baths";
const gud="https://www.akranes.is/thjonusta/fristund/sundlaugar",laugaras="https://www.laugaraslagoon.is/";

export const icelandScopedPhysical109Reviews=[
  // Current owner https://booksauna.is/ 2027-01-01T16:58:08.829Z
  // e07d612643b051d044ed26eb06d24d7b3d8d405752340ff73f43fe14bc5d3f10.
  // Current two cabins, separately equipped changing rooms and cold hoses;
  // completed September 2026 on-site proprietor interview confirms actual
  // two floating structures and sea access, not an artificial warm pool:
  // https://www.akureyri.net/is/frettir/fljotandi-sana-komin-upp-vid-hof
  // 2027-01-01T16:58:10.538Z 8611309653aff50af01916bcbc23b51ea34f63f18b1c76c493dd59d098240391.
  // Municipal public draft describes exact proposed two 10-seat cabins,
  // not proof of an issued licence or its current terms:
  // https://www.hne.is/static/files/HNE/starfsl.tillogur/hne_sertaek-starfsleyfisskilyrdi-fyrir-fjotandi-badstofur-i-natturinni.pdf
  // 2027-01-01T16:58:34.707Z aa4a6a95c22d4cb9bcbd57b5422adabe84ffe8b1a29bd2bddd9ce7b6c35777fb.
  review("is-meisauna-akureyri",["MeiSauna Akureyri","MeiSauna","6000","MeiSauna Akureyri","Við Menningarhúsið Hof, Akureyri","mixed",true],
    mei,"https://www.akureyri.net/is/frettir/fljotandi-sana-komin-upp-vid-hof","2027-01-01T16:58:10.538Z","8611309653aff50af01916bcbc23b51ea34f63f18b1c76c493dd59d098240391",[],{gym:blank,hotTub:blank},
    {gym:"Fljótandi sána",hotTub:"Fljótandi sána"},
    {gym:"MeiSauna er tvær sjálfstæðar fljótandi gufur með búningsrýmum. Enginn sérstakur líkamsræktarsalur er hluti af þessari gufuaðstöðu. Þetta á ekki við aðra aðstöðu við höfnina.",
     hotTub:"MeiSauna er tvær fljótandi gufur með kaldri útisturtu og náttúrulegum sjó til kælingar. Enginn sérstakur tilbúinn heitur pottur er hluti af þessari gufuaðstöðu; það er ekki staðfesting á aðgengi eða öryggi í sjónum."},
    {saunaOwner:mei}),
  // Municipal construction approval 30 June 2026 names one timber sauna
  // and nearby service house with toilets/showers only:
  // https://www.isafjardarbaer.is/is/stjornsysla/stjornsyslan/fundargerdir/afgreidslufundir-byggingarfulltrua/2272
  // 2027-01-01T16:58:04.057Z 74ca1c21927c96dee0e3e5b9edb792b6f212c201c362418f7885dd5c4e3d31ad.
  // Current owner https://www.bryggjusauna.is/ 16:58:04.271Z
  // 764ad46657aed4193ab2085555e21542580323f9a30a99719c617bc38a57868e and
  // post-completion architect/owner interview https://www.bbl.is/frettir/vidtal/bryggjusauna-nyopnud-a-isafirdi
  // 16:58:04.779Z 4bf58f951fd819506eb9e9669936799cded8ed40c58fb50dfdf85859479af3ab.
  review("is-bryggjusauna",["Bryggjusauna","Bryggjusauna","4200","Bryggjusauna","Kristjánsgata 23, 400 Ísafjörður","mixed",true],
    bryggju,"https://www.isafjardarbaer.is/is/stjornsysla/stjornsyslan/fundargerdir/afgreidslufundir-byggingarfulltrua/2272",
    "2027-01-01T16:58:04.057Z","74ca1c21927c96dee0e3e5b9edb792b6f212c201c362418f7885dd5c4e3d31ad",[],{gym:blank,hotTub:blank},
    {gym:"þjónustuhúsi sem hýsir salernis- og sturtuaðstöðu.",hotTub:"þjónustuhúsi sem hýsir salernis- og sturtuaðstöðu."},
    {gym:"Bryggjusauna við Kristjánsgötu er eitt gufuhús með búnings- og sturtuaðstöðu. Enginn sérstakur líkamsræktarsalur er hluti af þessari gufuaðstöðu; það segir ekkert um aðra aðstöðu við höfnina.",
     hotTub:"Sjálfstæð Bryggjusauna er gufuhús með sturtuaðstöðu; gestir kæla sig í náttúrulegum sjó. Sérstakur tilbúinn heitur pottur er ekki hluti af þessari gufuaðstöðu. Aðgengi og öryggi í sjónum er ekki staðfest."},
    {saunaOwner:bryggju}),
  // Same exact issued mobile sauna licence and application as the distinct
  // hotTub review; current operator identifies single wood-fired dry sauna,
  // changing cabin and outdoor/sea cooling, not ordinary fitness premises.
  review("is-kria-fargufa",["Kría fargufa","Kría fargufa","0000","Kría fargufa","Við bryggjuna í Gufunesi, 112 Reykjavík","mixed",true],
    kria,kria,"2027-01-01T16:49:39.684Z","5354ba4094c4a6a6ce9e98c7b4f9dc65e6368e66fc3f4426c3bcc993db5a649d",[],{gym:blank},
    {gym:"kæla líkamann þess á milli fyrir utan eða í sjónum."},
    {gym:"Starfsleyfi Reykjavíkurborgar tekur til færanlegrar baðstofu utan sundstaða. Kría fargufa er sjálfstæð viðarkynt þurrsauna með búningsrými, ekki líkamsræktarsalur. Þetta á aðeins við bókaða fargufu, ekki aðra aðstöðu í Gufunesi."},
    {saunaOwner:kria}),
  // Operator 2024 fact sheet p38 explicitly names trio of hot pots.
  // Current corporate parent confirms identity/geothermal spa, same architect
  // completed inventory and independent 2024 AFAR firsthand three thermal
  // pools. Direct Highland Baths page was not renewed; no current operating
  // status or jets inferred from older classification.
  // https://www.blaalonidhf.is/en/portfolio/kerlingarfjoll-highland-base
  // 2027-01-01T17:00:06.977Z 15dbd421a2ea02fba24abfff64ae527dd8bcdcd24bbc3d6476c2ca5e4e860fa2.
  // https://www.basalt.is/projects/highlandbase
  // 17:00:07.173Z 18ef71acb1785bccef5cda3bba312d38259a9749bf895382c97b879302b8af6b.
  review("is-highland-baths",["Highland Baths í Kerlingarfjöllum","Highland Base","8710","Highland Baths í Kerlingarfjöllum","Ásgarður, Kerlingarfjöll","outdoor",false],
    highland,highlandPdf,"2027-01-01T16:59:27.822Z","7955afbaa4cc74e3979d9a295b92c8543c84a9c629037f52bf704448a6e75f67",
    ["Steaming pool 1","Steaming pool 2","Steaming pool 3","Cold plunge pool"],{hotTub:old(highland,"2026-12-10T22:30:00.000Z")},
    {hotTub:"a trio of hot pots built into the earth"},
    {hotTub:"Í upplýsingablaði rekstraraðila frá október 2024 (bls. 38) eru heitu laugarnar þrjár sérstaklega kallaðar heitir pottar. Núverandi fyrirtækjasíða staðfestir jarðhitaböðin á sama stað. Þetta er lýsing á mannvirkinu, ekki staðfesting á opnun, virkni vatnsnudds eða að allir pottar séu í notkun."},
    {positive:["hotTub"],pdfPage:38}),
  // Current owner identifies two large geothermal pools and a separate cold
  // pool, and original completed architect corroborates that exact layout.
  // https://www.basalt.is/projects/forest-lagoon
  // 2027-01-01T16:59:28.357Z 4a2bb31d5ac13147ff5215870ba8f91e1905464a27fc98099beea05ce9888265.
  review("is-skogarbod",["Skógarböðin","","6513","Skógarböðin","Skógarböðum, 605 Akureyri (dreifbýli)","mixed",false],
    forest,"https://www.forestlagoon.is/en","2027-01-01T16:59:28.484Z","b814caaf44982c22462919754086b6984f09ca322f94a963332ce8c0405607c3",
    ["Stærri laug (530 m²)","Minni laug (330 m²)","Kaldur pottur"],{hotTub:old(forest)},
    {hotTub:"The lagoon features two geothermal pools."},{hotTub:"Skógarböðin eru tvær stórar heitar jarðhitalaugar (um 530 og 330 m²) og kaldur pottur. Sérstakur tilbúinn heitur pottur er ekki hluti af þessari baðaðstöðu; gestir geta engu að síður notið heitu jarðhitalauganna. Engin fullyrðing um hitastig, nuddbúnað eða opnun."}),
  // Municipal ticket portal explicitly lists the distinct fitness centre
  // Austurvegur 4 and pool Suðurgata 5; gym+swim card grants separate
  // swimming entry. https://midi.mulathing.is/yfirlit?code=ESUND3
  // 2027-01-01T17:04:41.262Z 93e54c1badd9885b155d49015d2978735919ee09dcb317a0da474a27e3a38d06.
  // Municipal pool details and independent regional exact identity:
  // https://www.east.is/is/thjonusta/sundhollin-seydisfirdi
  // 17:04:42.650Z 4fb363e66cb3dd6018ea77f2ac1cde38a147828f5ee5a7c9310e61effda79100.
  review("is-sundholl-seydisfjardar",["Sundhöll Seyðisfjarðar","","7400","Sundhöll Seyðisfjarðar","Suðurgötu 5, 710 Seyðisfjörður","mixed",false],
    seyParent+"/crc32","https://midi.mulathing.is/","2027-01-01T17:04:39.923Z","1831db1c1da2dabcfb22086db8e804709de679f69c1cdc25813a61c74885368a",
    ["Innilaug 12.5 x 7 m"],{gym:old(seyParent,"2026-12-10T21:30:00Z")},
    {gym:"Íþróttamiðstöð Seyðisfjarðar er staðsett að Austurvegi 4 á Seyðisfirði."},
    {gym:"Líkamsrækt Íþróttamiðstöðvar Seyðisfjarðar er að Austurvegi 4 en Sundhöllin að Suðurgötu 5. Enginn sérstakur líkamsræktarsalur er í þessari sundhöll. Sveitarfélagið býður sérstakan samsettan aðgang; venjulegur sundmiði felur ekki sjálfkrafa í sér líkamsrækt."}),
  // Municipal current pool inventory and address, distinct gym operator
  // locations; operator specifically grants ordinary pool access with its
  // separate gym card. Municipal site checked 2027-01-01T17:05:59.134Z
  // 12bb17274d7494e52c919bc190c9c024dd654caf673449011c245ba50a7567cd;
  // https://visitreykjavik.is/service/sundholl-hafnarfjardar-pool
  // 17:05:59.878Z 1a3bf1017a8c2196383f9c017dc1f32a0fb307590b2f98852160010b840be493.
  review("is-sundholl-hafnarfjardar",["Sundhöll Hafnarfjarðar","","1400","Sundhöll Hafnarfjarðar","Herjólfsgötu 10b, 220 Hafnarfirði","indoor",false],
    haf,"https://gymheilsa.is/asvallalaug-og-sudurbaejarlaug/","2027-01-01T17:05:59.628Z","7a22f451afcb9403ec96ee2443dd7da8dfc55ab8acd7d964940d8e5022f83eeb",
    ["25 m innilaug"],{gym:old(haf)},{gym:"Kortið gildir einnig í sund í Sundhöll Hafnarfjarðar."},
    {gym:"Gym Heilsa rekur líkamsrækt í Ásvallalaug og Suðurbæjarlaug, ekki í Sundhöll Hafnarfjarðar. Líkamsræktarkortið gildir einnig til sunds í Sundhöllinni, en enginn sérstakur líkamsræktarsalur er í þessari sundhöll."}),
  // Current municipal pool Fylkisvegi9 and independent pool description,
  // separate exact World Class premises Fylkisvegi6 directly opposite.
  // https://www.reykjavik.is/arbaejarlaug 2027-01-01T17:07:04.234Z
  // 5201bff550dfe1b263cd9498a558d5c2be945e5ded37649d411397ffca14ff98;
  // https://www.reykjavik.is/arbaejarlaug/um-arbaejarlaug
  // 17:07:04.387Z cf2ce85c5dce82c75a9bf072b5693f62f7b8826c3650153788ab9023b5d99cb6.
  review("is-arbaejarlaug",["Árbæjarlaug","Reykjavíkurborg","0000","Árbæjarlaug","Fylkisvegi 9, 110 Reykjavík","mixed",false],
    arbaer,"https://www.worldclass.is/stodvar-og-sundlaugar/arbaer","2027-01-01T17:08:01.413Z","758b73dab6869624833a7657fae3fe9c9747a712afd8a575441d65b02ae7975c",
    ["25 m laug","Innilaug","Barnalaug","Vaðlaug"],{gym:old(arbaer,"2026-12-10T21:26:00.000Z")},
    {gym:"Árbæjarlaug er beint á móti og korthafar hafa aðgang að henni."},
    {gym:"World Class Árbær er sérstök líkamsræktarstöð við Fylkisveg 6, beint á móti sundlauginni við Fylkisveg 9. Korthafar hennar hafa sundaðgang, en enginn sérstakur líkamsræktarsalur er í sjálfri Árbæjarlaug."},{worldClassGym:true}),
  // Current exact spa owner and separate direct 2026 heli partner's
  // comprehensive inside wellness area; official regional visitor site
  // separately confirms the outdoor pot and same property.
  // https://www.arcticheliskiing.com/en/about/accommodation/hvanndalir-lodge
  // 2027-01-01T17:16:00.791Z 11d4799523e242de7b7dcbc4b3bf589233375ab854481c16ca0aefe8d921b664;
  // https://www.northiceland.is/en/service-1/hvanndalir-lodge
  // 17:16:01.097Z ea682b05222b2ea18e7c296a72a15d2da6e07ff27a40732c8509856cfc1cdc06.
  review("is-hvanndalir-spa",["Hvanndalir Lodge – heilsulind","Hvanndalir Lodge","6250","Hvanndalir Lodge – heilsulind","Aðalgata 14, 625 Ólafsfjörður","mixed",false],
    hvan,"https://hvanndalir.is/","2027-01-01T17:16:00.386Z","d579e5a31dc79f068cc468902b83b608cdc136180761ad3d069629a58f88aa19",[],{gym:blank},
    {gym:"The facilities include: Outdoor hot tub Sauna Infrared sauna Cold pot Relaxation area Treatment room"},
    {gym:"Heilsulind Hvanndalir Lodge býður heitan útipott, sánu, innrauða sánu, kaldan pott, hvíldarrými og meðferðarherbergi. Enginn sérstakur líkamsræktarsalur er hluti af þessari auglýstu heilsulind; það segir ekkert um aðra hótelþjónustu eða íþróttaþjónustu."},{saunaOwner:hvan}),
  // Regional neighbouring guesthouse independently documents completed
  // four-tub renovation, sauna, bar and simple bath visitor facilities.
  // https://skyrhusid.is/free-tour/hoffell-tubs/
  // 2027-01-01T17:16:35.083Z b9f1199057dce70422f4522d95579e36a4292b6b0aeaf678b40734d2545a463e.
  // Official DMO separately names guesthouse accommodation buildings:
  // https://www.south.is/en/experiences/bathing-wellness/geothermal-baths/glacierworld
  // 17:16:35.344Z 2ae47f0f0ba096906d91e64dd72ff2ec7dfe36de46440b7254b439274f60910c.
  review("is-hoffellsbod",["Hoffellsböð","Glacier World","8401","Hoffellsböð","Hoffelli II b, 781 Hornafjörður","outdoor",false],
    hoff,"https://glacierworld.is/","2027-01-01T17:16:34.902Z","3bb21eb69ca3fbbaf356df08eafc7e320ed665bd766207ba76294abae5c50c0f",["Jarðhitapottar"],{gym:blank},
    {gym:"Our facilities include four spacious hot tubs with impressive views of Hoffellsjökull glacier and a sauna."},
    {gym:"Hoffellsböð eru jarðhitapottar með sánu, drykkjabar og búnings- og sturtuaðstöðu. Enginn sérstakur líkamsræktarsalur er hluti af þessari baðaðstöðu. Þetta á ekki við aðra gistiþjónustu eða framtíðarframkvæmdir; athugið árstíðabundna opnun hjá rekstraraðila."}),
  // Current municipality three levels and original completed architect's
  // independent physical support footprint, no spillover into stadium.
  // https://www.akranes.is/mannlif/hreyfingogutivist/gudlaug
  // 2027-01-01T17:17:37.005Z 5b067cf2a624c60579d1b433295d2e0d01bab41b69147a378afe0c5d92d08e6a;
  // https://www.basalt.is/projects/gudlaug-baths
  // 17:17:37.554Z 630b92f079c246858911816cfdfbbc8cfab65f924d990d8f50879f6f0a2e85f2.
  review("is-gudlaug",["Guðlaug","","3000","Guðlaug","Langasandi, 300 Akranesi","outdoor",false],
    gud,"https://www.akranes.is/is/english/sports-and-leisure-activities/swimming-pools","2027-01-01T17:17:36.864Z","4755cda19abddbad3da929d3f37f26ae31abe25d6323eefda1e192bd013eacfa",
    ["Setlaug","Vaðlaug"],{gym:blank},{gym:"Guðlaug is a complex on three floors"},
    {gym:"Guðlaug er þriggja hæða baðmannvirki við Langasand: útsýnispallur, heit setlaug og vaðlaug; sturtu- og búningsaðstaða liggur við mannvirkið. Enginn sérstakur líkamsræktarsalur er hluti af Guðlaug. Þetta segir ekkert um aðliggjandi íþróttamannvirki eða aðra strandþjónustu."}),
  // Original contractor handover November 2025 enumerates completed indoor
  // reception, changing, technical, kitchen, staff rooms and restaurant;
  // independently of current public outdoor lagoon/sauna inventory.
  // https://www.laugaraslagoon.is/explore-the-lagoon
  // 2027-01-01T17:17:48.339Z 88e478d0f768945453972d8658c90ff61ee2c1cd9557e0d5c8f5f0a1313ae130.
  // https://www.mannverk.is/news/Blog%20Post%20Title%20One-3zaa9-zlxng-67tfc-j93er-ktxbz
  // 2027-01-01T17:17:38.521Z 757b49685af3f9ed6c4d9bd26c1b1f330eccd7fcfcfa3f44e0544e8e1fc1adc3;
  // https://www.mannverk.is/laugaraslagoon
  // 17:17:38.629Z 7d0306da67c52dce45fe5d38db640447dc69ed701a045f9d719d3a61d2892dca.
  review("is-laugaras-lagoon",["Laugarás Lagoon","Laugarás Lagoon","8721","Laugarás Lagoon","Skálholtsvegur 1, Laugarás","outdoor",false],
    laugaras,"https://www.mannverk.is/news/Blog%20Post%20Title%20One-3zaa9-zlxng-67tfc-j93er-ktxbz","2027-01-01T17:17:38.521Z","757b49685af3f9ed6c4d9bd26c1b1f330eccd7fcfcfa3f44e0544e8e1fc1adc3",
    ["Laugarás Lagoon (38-40 °C, two-level)","Forest pool","Cold pool"],{gym:old(laugaras+"faq","2026-12-10T22:30:00.000Z")},
    {gym:"reception, changing facilities, technical rooms, kitchen, staff areas, and the Ylja restaurant."},
    {gym:"Laugarás Lagoon er tveggja hæða baðlaug með sánu, gufubaði, köldum potti, skógarpolli, búningsaðstöðu og veitingastað. Í afhentu mannvirki eru ekki sérstök líkamsræktarrými fyrir baðgesti. Þetta á við auglýsta baðaðstöðu, ekki aðra þjónustu á svæðinu."}),
];

const byId=new Map(icelandScopedPhysical109Reviews.map(r=>[r.sectionId,r]));
export function recordIcelandScopedPhysical109(section,review,source){
  const pin=byId.get(section.id);
  if(!pin||!isDeepStrictEqual(review,pin)||section.name!==pin.destination[3]||
      section.address!==pin.destination[4]||section.environment!==pin.destination[5]||
      Boolean(section.reservationOnly)!==pin.destination[6]||section.website!==pin.website||
      section.poolCount!=null||!Array.isArray(section.pools)||
      !isDeepStrictEqual(section.pools.map(p=>p.name),pin.poolNames)||
      pin.saunaOwner&&(section.amenities.sauna?.available!==true||section.amenities.sauna.source?.url!==pin.saunaOwner)||
      source.url!==pin.url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||
      !(Date.parse(source.checkedAt)<Date.parse(until)))return false;
  let changed=false;
  for(const key of Object.keys(pin.amenities)){
    // Only the exact prior unresolved marker is replaceable; newer facts,
    // a prior contrary conclusion and alternate provenance remain untouched.
    if(!isDeepStrictEqual(section.amenities[key],pin.prior[key]))continue;
    section.amenities[key]={available:!pin.absent.includes(key),source:{url:pin.url,checkedAt:pin.checkedAt},
      validTo,guidance:pin.amenityGuidance[key]};
    changed=true;
  }
  return changed;
}
