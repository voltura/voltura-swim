import {isDeepStrictEqual} from "node:util";

const blank={available:null};
const old=(url,checkedAt="2026-12-10T21:30:00.000Z")=>({available:null,source:{url,checkedAt}});
const review=(sectionId,destination,website,url,checkedAt,digest,poolNames,prior,proof,scope,validTo="2027-06-30")=>({
  sectionId,destination,website,url,checkedAt,digest,poolNames,prior,
  scopedPhysical110:true,validTo,
  until:validTo==="2027-03-31"?"2027-04-01T00:00:00Z":"2027-07-01T00:00:00Z",
  absent:Object.keys(prior),amenities:Object.fromEntries(Object.keys(prior).map(key=>[key,proof])),
  amenityGuidance:Object.fromEntries(Object.keys(prior).map(key=>[key,scope+" "+({
    gym:"Enginn sérstakur líkamsræktarsalur er hluti af þessari baðaðstöðu.",
    cafe:"Ekkert sérstakt kaffihús er hluti af þessari baðaðstöðu.",
    sauna:"Engin sérstök sána er hluti af þessari baðaðstöðu.",
  })[key]])),
});
const gilja="https://www.husafell.com/activities/husafell-canyon-baths";
const drangs="https://www.drangsnes.is/pottarnir-a-drangsnesi",glerar="https://www.akureyri.is/ithrottir/sundlaugar/glerarlaug";
const hrun="https://hrunalaug.is/",hraun="https://hraunborgircamping.is/sundlaug/";

export const icelandScopedPhysical110Reviews=[
  // Original completed construction described by the independent Húsafell
  // operator as changing rooms, gift shop and restaurant only, with outdoor
  // wellness pools/saunas/rest area. Current partner direct exact pages:
  // https://www.husafell.com/news/new-krauma-nature-baths
  // 2027-01-01T17:25:09.138Z db08a957c377c9506ccf49a4b13e3e0acaa7a16e0f0b81b94192e53af656a5d7
  // https://www.husafell.is/afthreying/krauma-laugar
  // 17:29:18.731Z 2f4cb0889d72f39116b63bcdd8e19755be015b3400d8ca20607a43d34d8f2ec1
  // https://adventures.is/iceland/day-tours/wellness-tours/krauma-geothermal-baths/
  // 17:29:18.956Z 10788b874cd68482a4ead23187ec462edc67bbd5e439219ec137b33535303a3a.
  review("is-krauma",["Krauma","","3609","Krauma","Deildartungu 3, 320 Reykholti","outdoor",false],
    "https://www.krauma.is/","https://www.krauma.is/en","2027-01-01T17:25:07.386Z","37b42e7517edf4233d30ee4bc422a5bccafaa01704c7c3700f9d2e5b514bf8c4",
    ["Heitar náttúrulaugar (5)","Köld laug"],{gym:blank},"The changing room has a separate locker for every guest.",
    "Í Krauma er baðsvæði með náttúrulaugum, sánum, köldum potti og hvíldarrými; í aðalbyggingunni eru búningsklefar, verslun og veitingastaður. Þetta á aðeins við auglýsta baðaðstöðu."),
  // Current owner describes sole detached timber changing bathhouse in
  // canyon; independent 2020 firsthand opening account verified current
  // 17:25:09.586Z, and official national current site separately locates
  // departure at Hotel Húsafell, not in canyon.
  // https://grapevine.is/travel/2020/01/14/soaking-in-love-a-relaxing-time-in-the-husafell-canyon-baths/
  // Transport redirected to its current article; not used for a live digest.
  review("is-giljabodin",["Giljaböðin í Húsafelli","","3609","Giljaböðin í Húsafelli","Húsafelli, 320 Reykholti ","outdoor",true],
    gilja,gilja,"2027-01-01T17:25:09.176Z","2af1abc8ccf7a09179072ac1bbc99f0cd859c6b5ccf3f3173e86d8233c6b8069",
    ["Giljaböðin — two geothermal pools, 30–41°C"],{gym:blank},"The on-site bathhouse is made from salvaged timbers from the area.",
    "Í gilinu eru jarðhitalaugar og lítið búningshús, aðskilin frá Hótel Húsafell þar sem ferðin hefst. Þetta á aðeins við Giljaböðin í gilinu, ekki hótelið eða aðra starfsemi."),
  // Independent current hotel explicitly no changing rooms or facilities:
  // https://www.islandshotel.is/explore-iceland/blog/discover-iceland-s-hellulaug-hot-spring/
  // 2027-01-01T17:25:10.426Z a67b2d5542947dd72df5a629664c822259b4ce4abf62e106d6f6218dec9589bd.
  // Protected area agency precisely separates hotel/service facilities 300m
  // from standalone natural coastal basin and path/carpark; see also
  // already-reviewed independent road authority measured basin inventory.
  review("is-hellulaug",["Hellulaug við Flókalund","","4604","Hellulaug við Flókalund","Vatnsfjörður við Flókalund, 451 Patreksfjörður","outdoor",false],
    "https://www.westfjords.is/en/place/hellulaug","https://www.umhverfisstofnun.is/english/visiting-iceland/protected-areas/westfjords/vatnsfjordur/access-and-services/",
    "2027-01-01T17:25:10.135Z","37122704cb21f60d36b06c1e0f74971902380a50a4931be35fae219c03e2cbe4",
    ["Náttúrulaugin"],{gym:blank,cafe:undefined,sauna:blank},"Hellulaug is 300 m east of Flókalundur; it has a parking lot.",
    "Hellulaug er náttúrulaug í fjöruborðinu við stíg og bílastæði, án þjónustuaðstöðu við sjálfa laugina. Hótel og tjaldsvæði í Flókalundi eru aðskilin þjónusta; þetta er ekki staðfesting á aðgengi eða öryggi."),
  // Independent regional completed inventory identifies the reconstructed
  // tubs and opposite changing/shower/WC house:
  // https://www.westfjords.is/is/moya/toy/index/municipality/drangsnes
  // 2027-01-01T17:29:19.443Z 3975055bb72956973a7b895dc318b4cfecd9cff4ba905714e7c33f0a8de9a74e.
  // https://visitorsguide.is/drangsnes-hot-tubs/
  // 17:26:42.735Z a1baef6fdab4ec6955406355cd23e8269581a9028e151a4f19068f72c5d6c30f.
  // October 2026 government recorded upcoming improvement, not completion:
  // https://www.byggdastofnun.is/is/frettir/category/1/thad-er-sannarlega-kraftur-i-kaldrana-
  // 17:29:19.815Z e04c6930f296f45836cf420ea174b03ae1033d95d0ddf6e3a713cc1a91abd8cd.
  // Thus earlier finite review date. Separate municipal pool has own gym.
  review("is-pottarnir-a-drangsnesi",["Pottarnir á Drangsnesi","Kaldrananeshreppur","4902","Pottarnir á Drangsnesi","Drangsnes, 520 Drangsnes","outdoor",false],
    drangs,drangs,"2027-01-01T17:26:32.400Z","98c8ddc3fbb89bb1a9ca3e79b644f0abca419fdb43f7c91b10780257c202af4c",
    ["Heitur pottur","Annar heitur pottur","Kaldur pottur"],{gym:old(drangs),cafe:undefined,sauna:old(drangs)},
    "sturtuklefar hinum megin við götuna.",
    "Pottarnir í fjöruborðinu eru þrír með aðskildu búnings-, sturtu- og salernishúsi handan götunnar. Þetta á aðeins við þessa potta, ekki Sundlaug Drangsness eða aðra þjónustu. Í október 2026 voru boðaðar endurbætur; ekki er fullyrt um framtíðaraðstöðu.","2027-03-31"),
  // Municipal 2009 completed project and current regional exact site
  // corroborate original builders' one pool and changing hut inventory.
  // https://dalir.is/frettir/gudrunarlaug-og-blygdunarhusid/
  // 2027-01-01T17:26:43.678Z ff0f32c2f078077880746c061033e9f5569b4c6b742416ae0d2e420bb6cab096.
  // https://www.west.is/en/place/gudrunarlaug
  // 17:26:43.860Z 75e455c5f3e5829df9099c3fc7f9e2bc6890c0af9d8cba41ccd2cf9fbe86d9be.
  // Separate hotel listing https://www.west.is/is/gisting-og-veitingar/gististadir/hotel/hotel-laugar-saelingsdal
  // 17:26:44.062Z 5c2fc4b0d187e260c26c74577bb08ed9c6100b21328cb462c5a85a24c1b7ea2a.
  review("is-gudrunarlaug",["Guðrúnarlaug","","3811","Guðrúnarlaug","Laugar í Sælingsdal, 371 Búðardalur","outdoor",false],
    "https://www.west.is/en/place/gudrunarlaug","https://www.stokkarogsteinar.com/pageg",
    "2027-01-01T17:26:43.371Z","dd8185d13cbd5cab11d3d0c4a71acae29d1a7bf4edd59be8ca83327764360b1b",
    ["Guðrúnarlaug"],{gym:blank,cafe:undefined,sauna:blank},"rebuilt in 2009 along with a changing facility",
    "Guðrúnarlaug er endurgerð söguleg laug með litlu blygðunarhúsi. Hún stendur ofan við Dalahótel; sundlaug, pottar og veitingaþjónusta hótelsins eru aðskilin aðstaða. Þetta á aðeins við sögulegu laugina og blygðunarhúsið."),
  // December 2026 city full named sports-building inventory distinguishes
  // Glerárlaug and adjacent school sports court+changing from the 2026
  // strength facility at Íþróttahöllin. Current direct pool corroborates:
  // https://www.akureyri.is/ithrottir/sundlaugar/glerarlaug
  // 2027-01-01T17:30:12.787Z 7c57bf918a1537a7da0943df4707eba640dda15f5ee0bfaa32ccda2d78a54ebb.
  // City public World Class Skólastígur connection previously independently
  // reviewed belongs to Sundlaug Akureyrar, not Glerárlaug.
  review("is-glerarlaug",["Glerárlaug","","6000","Glerárlaug","Höfðahlíð, 600 Akureyri","mixed",false],
    glerar,"https://www.akureyri.is/ithrottir/ithrottastarf/ithrottamannvirki","2027-01-01T17:30:11.531Z","b0f1642d77f47c2667234f38aa4b49d707c10f9128cc9544565fa42cc9167f63",
    ["Innilaug"],{gym:old(glerar)},"Gólfflötur íþróttahúss 18x33 metrar.",
    "Íþróttamiðstöð Glerárskóla er skólaíþróttasalur með búningsklefum ásamt Glerárlaug. Æfingaaðstaða til styrktarþjálfunar Sundfélagsins Óðins er skráð í öðru mannvirki, Íþróttahöllinni. Þetta er ekki fullyrðing um einkabúnað skólans eða aðra líkamsræktarstaði."),
  // Independent December 2026 regional venue report explicitly completed
  // new changing facility in 2026, three natural basins and separate turf hut.
  // https://goldencircle.is/hrunalaug 2027-01-01T17:32:06.417Z
  // 14474417a90d47061259a0d99b0b340578152b09326bc8ee7d920c4e3cb04653.
  // https://www.south.is/en/service/hrunalaug-hot-spring-1
  // 17:32:06.833Z 221d06245e02fc5199111cd690c3b433bd0402e8c4b2aa7121128dede741151a.
  review("is-hrunalaug",["Hrunalaug","Hrunalaug","8710","Hrunalaug","Ás, Hrunamannahreppur, 845 Flúðir","outdoor",false],
    hrun,hrun,"2027-01-01T17:32:05.694Z","0e3fea8ce160b26262c593c5292c30dcc40bcab2b329edf8befa0921bbfaf157",
    ["Þvottapollur (Laundry pool, c.1890)","Fjárpollur (Sheep pool, 1935)","Ferðamannapollur (Tourists pool, 2017, rebuilt 2023)"],
    {gym:old(hrun+"faq.html","2026-12-10T22:30:00.000Z"),sauna:old(hrun+"faq.html","2026-12-10T22:30:00.000Z")},
    "There are lockers, toilets, and showers beneath a glass roof",
    "Hrunalaug samanstendur af þremur jarðhitalaugum, gömlu búningshúsi og nýrri búningsaðstöðu frá 2026 með skápum, salernum og sturtum. Þetta á aðeins við sjálfa baðaðstöðuna."),
  // Independent Environment Agency protected site has single pool and
  // separately staffed mountain huts/camping; current regional destination
  // separately describes pool and restaurant facilities.
  // https://www.umhverfisstofnun.is/english/visiting-iceland/protected-areas/north-west/hveravellir-in-kjolur/access-and-services/
  // 2027-01-01T17:32:36.511Z 60ca802946efc486f3202d53b75674c6cd0c3dfc8460d0bb1a3909953c233adb.
  // https://www.northiceland.is/en/destinations/nature/national-parks-and-nature-reserves/nature-reserves/hveravellir
  // 17:32:36.750Z 9c0f667ea65623d4140a9111724fbe89867ac9ce3d0210845a3a103d67670bab.
  // Current owner camping description 17:32:08.076Z
  // 392e54cd20899348f940c3c9100c980d6771995b56e4f30c82a0c609db3906cb.
  review("is-hveravellir",["Hveravellir","Hveravellir","5613","Hveravellir","Kjölur, vegur 35","outdoor",false],
    "https://hveravellir.is/pricelist/","https://hveravellir.is/service-center/","2027-01-01T17:32:07.542Z","91eb06f661c26aa0b5aed8c2239aa241235751596c6ba815d4b26cd088d0240b",
    ["Heit baðlaug"],{gym:blank,sauna:blank},"toilets, showers and The Geothermal Nature Pool",
    "Á Hveravöllum er náttúrubaðlaug með sameiginlegum salernum og sturtuaðstöðu við tjaldsvæðið. Móttaka, veitingastaður og fjallaskálar eru aðskilin þjónusta; þetta er ekki fullyrðing um alla hálendisþjónustu eða núverandi aðgengi."),
  // Dated Dec2026 exact upstream site and distinct paid trailhead spa.
  // Municipal visitor office separately names 3.5km trail and service centre:
  // https://www.visithveragerdi.is/en/gonguleidir-%C3%AD-reykjadal
  // 2027-01-01T17:33:17.239Z 3537adc0e65010906c21503d6bd496a87a28762f20b8c8293566d376dcd0a7ed
  // https://www.visithveragerdi.is/en/service-page/reykjadalur-service-center
  // 17:33:17.383Z da39ed7401e6ae69a5cd3e082119db59e974c25bfc3b124221d95065eb75a9aa.
  // Independent current tour operator explicitly no upstream shop/café/water:
  // https://www.goldencircledaytours.is/blog/reykjadalur-hot-spring-hike
  // 17:33:18.599Z d557f2c071307fb964a0dd251b33c0c773997e80085f8fd0edebedc0bae57909.
  review("is-reykjadalslaug",["Reykjadalur – baðsvæðið í Reykjadalsá","","8717","Reykjadalur – baðsvæðið í Reykjadalsá","Klambragil, Reykjadalur, Ölfus","outdoor",false],
    "https://www.olfus.is/is/mannlif/gestir-og-gangandi/ahugaverdir-stadir/reykjadalur","https://goldencircle.is/reykjadalur-valley",
    "2027-01-01T17:33:17.988Z","655212ba9765ec3eb0dcd61ad322326b7d434df43e86ef18a0659e6e0e6e131b",
    ["Baðsvæði við Klambragil"],{gym:blank,cafe:undefined,sauna:blank},"there are no enclosed changing rooms, showers or restrooms at the bathing area.",
    "Hér er náttúrulegt baðsvæði í Reykjadalsá við Klambragil, með trépalli og einföldum skýlum til fataskipta. Þjónustumiðstöðin og Reykjaböð við upphaf gönguleiðarinnar eru aðskilin þjónusta. Þetta á aðeins við baðsvæðið uppi í dalnum; engin trygging um aðgengi eða öryggi."),
  // Original 5600m² contractor scope dedicated school competitive court
  // and aquatic floor. June 2025 school opening and independent onsite
  // reporting confirm upper aquatic floor and distinct lower basketball
  // IceMar arena; municipal current visible pool inventory corroborates.
  // https://www.iav.is/verkefnin/stapaskoli-afangi-ll
  // 2027-01-01T17:34:11.967Z c8421f8529dffb900d9edbd2689602e4611606b31c18180169ce6d683d97a83a.
  // https://www.vf.is/frettir/glaesileg-stapasundlaug-opnud-formlega-i-reykjanesbae
  // 17:34:24.367Z fec81a55d14d30f02ea798c632e044afd88311bded35b1a0b582592e60407cf0.
  // https://eldri.reykjanesbaer.is/is/mannlif/utivist/sundlaugar
  // 17:34:24.050Z db4f3edbdf545ac0485bcf08392a41436af116cc7da48f68818800690c206a28.
  review("is-stapalaug",["Stapalaug","","2000","Stapalaug","Dalsbraut 11, 260 Reykjanesbær","mixed",false],
    "https://www.reykjanesbaer.is/mannlif/sundlaugar/stapalaug","https://www.stapaskoli.is/is/frettir/ny-sundlaug-stapaskola-opnar-i-dag",
    "2027-01-01T17:34:12.535Z","97d627d4029576cfb82d3d9315048182d02006903591f2b107153ba212fd0395",
    ["25 m laug","Vaðlaug innandyra","Vaðlaug utandyra"],{gym:blank},"Sundlaugin er 25 metra löng innisundlaug",
    "Stapalaug er sundlaugarsvæðið á efri hæð byggingarinnar við Stapaskóla og IceMar-íþróttahöllina. Þetta á aðeins við almenningsbaðaðstöðuna uppi, ekki skóla- eða íþróttahöllina eða einkabúnað."),
  // Operator explicitly locates equipped gym in Borg five minutes by car.
  // Current onsite service inventory includes pool/sauna, sports courts,
  // restaurant and campground; separate municipal center actually opened
  // in 2026 (not a planned facility).
  // https://hraunborgircamping.is/thjonustumidstod/ 2027-01-01T17:37:00.249Z
  // 3a567996251a285eb14d943ad20ec8927c0dc9e1ccb74bbb9e6c47df73083cd4.
  // https://www.gogg.is/is/frettir/vel-heppnud-opnun-nyrrar-likamsraektaradstodu-i-ithrottamidstodinni-a-borg
  // 17:37:00.479Z 35ac2bc4f9364431d8cdff2455a60c14abf9d12223e84d18e7bfc38007af1890.
  review("is-hraunborgir",["Hraunborgir","","8719","Hraunborgir","Hraunborgum, 805 Selfossi (dreifbýli)","outdoor",false],
    hraun,"https://hraunborgircamping.is/vetrarleiga/","2027-01-01T17:36:59.694Z","6a6dacd4c5fe5f8c5e4fb59c25652633c23e2624a905c197231eb840420f5d1c",
    ["Sundlaug"],{gym:old(hraun,"2026-12-10T22:30:00.000Z")},"Aðeins um 5 mínútna akstur í nýja og glæsilega líkamsrækt",
    "Á Hraunborgasvæðinu er sundlaug, sána og ýmis útivistar- og leiksvæði. Rekstraraðilinn bendir á sérstaka líkamsræktarstöð á Borg í um fimm mínútna akstursfjarlægð. Þetta á aðeins við sundlaugarsvæðið; útivistar- og íþróttaaðstöðu er ekki hafnað."),
];

const byId=new Map(icelandScopedPhysical110Reviews.map(r=>[r.sectionId,r]));
export function recordIcelandScopedPhysical110(section,review,source){
  const pin=byId.get(section.id);
  if(!pin||!isDeepStrictEqual(review,pin)||section.name!==pin.destination[3]||
      section.address!==pin.destination[4]||section.environment!==pin.destination[5]||
      Boolean(section.reservationOnly)!==pin.destination[6]||section.website!==pin.website||
      section.poolCount!=null||!Array.isArray(section.pools)||
      !isDeepStrictEqual(section.pools.map(p=>p.name),pin.poolNames)||
      source.url!==pin.url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||
      !(Date.parse(source.checkedAt)<Date.parse(pin.until)))return false;
  let changed=false;
  for(const key of pin.absent){
    if(!isDeepStrictEqual(section.amenities[key],pin.prior[key]))continue;
    section.amenities[key]={available:false,source:{url:pin.url,checkedAt:pin.checkedAt},
      validTo:pin.validTo,guidance:pin.amenityGuidance[key]};
    changed=true;
  }
  return changed;
}
