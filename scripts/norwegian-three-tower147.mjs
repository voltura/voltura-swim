import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";

// Current exact ordinary facility plus independently completed whole
// pool inventory. The complementary native public gallery views were
// inspected for the actual installed wet perimeter, not used to infer
// anything from depth or simple omission. No claim about diving rules.
export const threeTower147=[
 {sectionId:"no-gamlingen",website:"https://www.stavanger.kommune.no/gamlingen/",
  directory:"https://www.stavanger.kommune.no/gratissvomming",
  destination:["Gamlingen","Stavanger kommune","1103","Gamlingen","Mosvangen 18, 4021 Stavanger","outdoor",false],
  url:"https://www.godeidrettsanlegg.no/forbildeanlegg/nye-gamlingen",checkedAt:"2027-01-02T08:03:09.922Z",articleCheckedAt:"2027-01-02T08:02:14.053Z",digest:"eed50630e462ddc55a55d5594d639bbfb96f9cc1bd12ea41a3bd6ca593228be5",
  current:{checkedAt:"2027-01-02T08:02:27.013Z",digest:"c6fb080cb3e835c8e86f3f0951e5093d9b829cabb2901eae0bcffb34ea9e3468",proof:"25-meters utendørsbasseng: 2,0 meter dypt, 27-28 grader i vannet Barnebasseng: 32-33 grader i vannet Plaskebasseng: 32-33 grader i vannet"},
  gallery:[
   {url:"https://www.stavanger.kommune.no/siteassets/kultur-og-fritid/svommehaller/gamlingen/gamlingen-ovenfra-kvadrat-nett.jpg",bytes:84354,sha256:"9c309f4d8e6cca1661cfe4bdefec15fe03a5ed5744b59ae6b9bbe414424d7887"},
   {url:"https://www.godeidrettsanlegg.no/sites/default/files/bilder/DJI_0120.jpg",bytes:767719,sha256:"09cd75bdd2fcf95f6ce808949bfacba659d0bfe2d1a0040217e3fcaeaa4f85c2"},
   {url:"https://www.godeidrettsanlegg.no/sites/default/files/bilder/PT6A2002%20kopi.jpg",bytes:137609,sha256:"70a7c601c3cdfc3b080108ec57f7813948b7ec447c5be7c8aa545debf8822b0b"},
   {url:"https://www.godeidrettsanlegg.no/sites/default/files/bilder/PT6A9196%20kopi.jpg",bytes:103255,sha256:"b39f33e717593fd03aed104f5ea66a8f9612ea0e4f89dc52ceb7b8c58cd890d1"}],
  pools:[["Hovedbasseng","lap",25],["Barnebasseng","leisure",undefined],["Plaskebasseng","leisure",undefined]],
  guidance:"Kommunen og fagbeskrivelsen av ferdige Nye Gamlingen dokumenterer de tre utebassengene. Kommunens oversiktsfoto og bilder av hele ferdige anlegget viser ingen fast hevet stupestruktur i badeanlegget. Lave startpaller er ikke stupetårn. Gjelder bare Gamlingen, ikke omkringliggende badeplasser, regler, tillatelse eller sikkerhet ved stuping og hopping, eller dagens drift. Ny kontroll senest 30. juni 2027."
 },
 {sectionId:"no-dalebadet",website:"https://www.vaksdal.kommune.no/artikkel/dalebadet-paa-dale-skule",
  directory:"https://www.vaksdal.kommune.no/artikkel/dalebadet-paa-dale-skule",
  destination:["Dalebadet","Vaksdal kommune","4628","Dalebadet","Dalseidvegen 7, 5722 Dalekvam","indoor",false],
  location:[60.591451499794175,5.819219855350192],
  url:"https://pooltech.no/dale-svommehall/",checkedAt:"2027-01-02T08:02:40.770Z",articleCheckedAt:"2027-01-02T08:02:12.873Z",digest:"8a6138444aac44b56c86edba6725f480e66e1580a3349e89967962a6dce78666",
  proof:"Bassenget er 25×8,5 meter samt en rampe for enkel adgang til bassenget i tillegg.",
  current:{checkedAt:"2027-01-02T08:02:28.261Z",digest:"deb1e358a0cd1805f2cff5faf5a2f4905e8c5841e038e7dc02f3396320873955",proof:"Dalebadet på Dale skule"},
  gallery:[
   {url:"https://pooltech.no/wp-content/uploads/2021/07/Dale-1.jpg",bytes:257632,sha256:"1110d361d85337470b607839e68f32f91b483e1c34ceb6f7329a76653a92dc58"},
   {url:"https://pooltech.no/wp-content/uploads/2021/07/Dale-2.jpg",bytes:329640,sha256:"8580683122f02afd13649d3d5335c8b059c091b8f4a58dd10c6437aebc62201b"}],
  pools:[["Svømmebasseng","lap",25]],basinSource:"https://pooltech.no/dale-svommehall/",
  guidance:"Bassengleverandøren viser det ferdige, ordinære 25-metersbassenget ved Dale skule frå fleire vinklar. Kommunen stadfestar at det same Dalebadet er i bruk. Dokumentasjonen viser symjehallen utan eige fast heva stupetårn. Dette seier ikkje noko om reglar, løyve eller tryggleik ved hopping og stup, eller dagens drift. Ny kontroll seinast 30. juni 2027."
 },
 {sectionId:"no-kjolnesbadet",website:"https://www.porsgrunn.kommune.no/kultur-idrett-fritid-og-frivillighet/idrett/svoemmehall/",
  directory:"https://svom.no/svommehaller",
  destination:["Kjølnesbadet","Porsgrunn kommune","4001","Kjølnesbadet","Kjølnes Ring 60","indoor",false],
  location:[59.1396488,9.6701569],
  url:"https://pooltech.no/porsgrunn-svommehall/",checkedAt:"2027-01-02T08:04:02.064Z",articleCheckedAt:"2027-01-02T08:02:13.508Z",digest:"60e232e893dd39bc7ed8d66bea4425e19676a240fd4d2e06148604fc3569d65c",
  proof:"Anlegget har et 25×25,5 meteres basseng fra Myrtha Pool, med 2 stk hev/senk gulv fra Variopool",
  current:{checkedAt:"2027-01-02T08:02:28.630Z",digest:"c8638529299202cd51c131c47a33a193da6cfb19845588d1d0e908f517c3068b"},
  dmo:{url:"https://www.visittelemark.no/produkter/kjolnesbadet",checkedAt:"2027-01-02T08:04:02.064Z",digest:"6e122d5037f12044fcb53d8e6888c5c6b43fbefd76bbb746be612abdabbca8ab",proof:"Hovedbassenget måler 25 x 25 meter og har hele 10 svømmebaner."},
  gallery:[
   {url:"https://pooltech.no/wp-content/uploads/2021/07/Porsgunn-1.jpg",bytes:430895,sha256:"93cfd7b2d73f2492685a61b5bd30083e7624036c8b8b650a939090df2efcbdd1"},
   {url:"https://pooltech.no/wp-content/uploads/2021/07/Porsgrunn-2.jpg",bytes:357878,sha256:"726141b1c482fd51597a1ac318e6cfd0d7946ccbb0150184931d04b89af603b4"},
   {url:"https://pooltech.no/wp-content/uploads/2021/07/Porsgrunn-3.jpg",bytes:250319,sha256:"168fbedffe1d4fbdbcaf3ba35be00a8a8727d6ab6f7167445e4a17665d250dd2"}],
  pools:[["Hovedbasseng","lap",25]],basinSource:"https://www.visittelemark.no/produkter/kjolnesbadet",emptyReviewedPool:true,receiptAt:"2026-12-30T07:25:41.777Z",
  guidance:"Kjølnesbadet har ett fysisk hovedbasseng med hev-/senkegulv og bevegelig skillevegg for opplæring. Den komplette bassenginstallasjonen og leverandørens bilder av det ferdige anlegget fra flere vinkler viser ikke eget fast hevet stupetårn. Lave startpaller er ikke stupetårn. Gjelder ikke Stridsklevhallen, tillatelse, sikkerhet ved hopping og stup eller dagens drift. Ny kontroll senest 30. juni 2027."
 },
 {sectionId:"no-holmen-svommehall",website:"https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/",
  directory:"https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/",
  destination:["Holmen svømmehall","Asker kommune","3203","Holmen svømmehall","Devikveien 6, 1394 Nesbru","indoor",false],
  location:[59.8547125,10.4956145],
  url:"https://www.godeidrettsanlegg.no/forbildeanlegg/holmen-svommehall",checkedAt:"2027-01-02T08:06:59.925Z",articleCheckedAt:"2027-01-02T08:06:42.324Z",digest:"46bcaa71f0e9543df8243fc68464f1c0785694a8c30ff5fac8d70790c210a6b9",
  proof:"Holmen svømmehall består av et 25-metersbasseng med åtte baner, samt et terapibasseng på 12,5 x 12,5 meter.",
  current:{url:"https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/fakta-om-holmen-svommehall/",checkedAt:"2027-01-02T08:06:26.671Z",digest:"9cce48c5d3d9baa0571bcb33906f50836f0763549887124e9f837b840a9f1e96"},
  completed:{url:"https://pooltech.no/holmen-svommehall/",checkedAt:"2027-01-02T08:06:25.910Z",digest:"795604d1eff3c2c63f42e6a15205eada5d0f40a3f5c9ba3469b614282683fbe5"},
  futurebuilt:{url:"https://www.futurebuilt.no/forbildeprosjekter/holmen-svoemmehall",checkedAt:"2027-01-02T08:06:42.526Z",digest:"b7149eca13435bcdb3eb87a5b764f8b70cc902b3fa4daa8cf0b78e59286f3c19"},
  gallery:[
   {url:"https://www.godeidrettsanlegg.no/sites/default/files/bilder/nyttbilde4.jpg",bytes:532412,sha256:"653f86aa068336bb146045862c0a25fee4994ef7af51eef1f1261a3214622328"},
   {url:"https://www.godeidrettsanlegg.no/sites/default/files/bilder/Holmen_T.L%20og%20Asker%20kommune_1.png",bytes:717835,sha256:"09875c11b67637815cb773b42757c2b362fa71eb98650160bb98fb5fab5ac4d4"},
   {url:"https://pooltech.no/wp-content/uploads/2021/07/Holmen-svommehall-1.jpg",bytes:177559,sha256:"b5f741ca2d6d8d30a8ead6255000d5f997e47d0e7a36a2c0e7bfae3d56d93299"},
   {url:"https://www.futurebuilt.no/assets//transforms/projects/_1220x686_crop_center-center_82_none/92419/509006.jpg",bytes:223925,sha256:"ae52c5068b2c30cd9bbb1d5f5b4c8babfa49a8d5c67a2c8271c2a3dacd055b3c"}],
  pools:[["Hovedbasseng","lap",25],["Varmtvannsbasseng","leisure",12.5]],basinSource:"https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/fakta-om-holmen-svommehall/",
  guidance:"Asker kommunes aktuelle oversikt og ferdigstilte anleggsbeskrivelser dokumenterer hovedbassenget og varmtvannsbassenget i Holmen svømmehall. De publiserte bildene av det ferdige anlegget viser de to ordinære bassengene uten eget fast hevet stupetårn. Gjelder ikke strand eller sjøbad, tillatelse, sikkerhet ved stuping og hopping eller dagens drift. Ny kontroll senest 30. juni 2027."
 },
 {sectionId:"no-agotnes",website:"https://www.bvsk.no/publikumssvomming/",
  directory:"https://svom.no/svommehaller",
  destination:["Ågotnes","Ågotnes","4626","Ågotnes","Hamramyra 10, 5363 Ågotnes","indoor",false],
  location:[60.4068821,4.9954297],
  url:"https://pooltech.no/agotnes-svommehall/",checkedAt:"2027-01-02T08:08:08.955Z",articleCheckedAt:"2027-01-02T08:06:26.254Z",digest:"850493550bede77bfdaeb2c281d7cdaf8d9c8caa246c3c50d62aaf660e98eac7",
  proof:"Ågotnes svømmehall I Øygarden kommune ble renovert og åpnet høsten 2018.",
  current:{checkedAt:"2027-01-02T08:06:27.205Z",digest:"c3428ad6529112642c6f67f7a00c9671f903e1db121db1c1458e2ae6780bf352"},
  school:{url:"https://www.oygarden.kommune.no/agotnesskule/tenester/om-skulen/om-oss/",checkedAt:"2027-01-02T08:08:08.594Z",digest:"caad8a5fcb10b37e9f7f5732f658a5e2ac5525f9d936d122381754bf1bb1d1f9"},
  municipality:{url:"https://www.oygarden.kommune.no/tjenester/kultur-idrett-og-fritid/fritid/offentleg-bading/",checkedAt:"2027-01-02T08:08:08.955Z",digest:"8997400aa4144732df979ae5b6e727d9789349b80b18f1bdfa56eb1c55467261"},
  inventory:{url:"https://www.oygarden.kommune.no/_f/p1/i3a7338b4-c9bf-46c5-ba03-14ba490aa6cb/behovsanalyse-idrettsanlegg-i-oygarden.pdf",checkedAt:"2027-01-02T08:07:32.017Z",bytes:2789674,sha256:"ca9aa6215fdc93310cc9ef7913f24ed59ea65c6861ac26c6315beafec6263da9",page:18,proof:"Hjeltefjorden arena og svømmehall 25 m basseng stupetårn barnebasseng badstu; Ågotnes skule, svømmehall Ågotnes v/Ågotnes skule og Tranevågen U.skule 25 m basseng"},
  gallery:[
   {url:"https://pooltech.no/wp-content/uploads/2021/07/Ågotnes-Sv-Hall.jpeg",checkedAt:"2027-01-02T08:06:59.989Z",bytes:277571,sha256:"7e1e57cd425c7dc4bfacd54ab3c2d27f0c5320865684cd65551b63ae36557e25"}],
  pools:[["Symjebasseng",undefined,25]],basinSource:"https://www.oygarden.kommune.no/_f/p1/i3a7338b4-c9bf-46c5-ba03-14ba490aa6cb/behovsanalyse-idrettsanlegg-i-oygarden.pdf",emptyReviewedPool:true,receiptAt:"2027-01-01T07:46:17.201Z",seedReceiptAt:"2026-12-30T07:58:08.705Z",
  guidance:"Kommunens anleggsoversikt skil Ågotnes sitt eine 25-metersbasseng frå Hjeltefjorden, der stupetårn er spesifisert. Den ferdige rehabiliteringa og leverandørens oversiktsfoto dokumenterer Ågotnesbassenget utan eige fast heva stupetårn; dagens skule og badeoperatør stadfestar same anlegg. Låge startpallar er ikkje stupetårn. Gjelder ikkje andre basseng, reglar, løyve, tryggleik eller dagens drift. Ny kontroll seinast 30. juni 2027."
 },
 {sectionId:"no-ortun",website:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
  directory:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
  destination:["Ortun svømmehall","Bergen kommune","4601","Ortun svømmehall","Torgny Segerstedts vei 14, 5143 Fyllingsdalen","indoor",false],
  location:[60.3454306,5.2877513],
  url:"https://www.ulveseth.no/prosjekter/ortun-badeanlegg/",checkedAt:"2027-01-02T08:19:43.574Z",articleCheckedAt:"2027-01-02T08:19:23.741Z",digest:"5ee0ad9c3d25ce10f7217ad1d067b99acd2a8ccccb28dc500e43191d77cb41ff",
  proof:"Det nye anlegget består av et treningsbasseng på 25x12,5 meter og et opplærings- og terapibasseng på 16,75 x 10,6 meter.",
  current:{checkedAt:"2027-01-02T08:19:43.574Z",digest:"f08b37276acd334078a63959a3327ee87721a01cb7ac5e213eaeddba04c63cc0",proof:"Svømmehallen har to basseng, et opplæringsbasseng og et treningsbasseng. Begge bassengene har hev og senk bunn."},
  architecture:{url:"https://norconsult.no/prosjekter/ortun-svoemmeanlegg/",checkedAt:"2027-01-02T08:19:23.397Z",digest:"e035510a4a8752d9f18add00a844dbbf74b4dbc772783dcca2846a27c6ca2c6b"},
  municipality:{url:"https://www.bergen.kommune.no/hvaskjer/tema/arkitekturog-byformingsstrategi/eksempler/ortun-svommeanlegg",checkedAt:"2027-01-02T08:19:25.170Z",digest:"02fb917ce01f4f93ef15f6d3446898955b63ee97eb2318f1904a47a1b7e15ded"},
  gallery:[
   {url:"https://www.bergen.kommune.no/api/rest/bilder/V28980868?scaleWidth=1400&cropX1=0&cropY1=12&cropX2=1420&cropY2=814",bytes:113259,sha256:"48889183fdc1f6016e713efd40059ffa90b701115b481b3a92cc3ac530299a29"},
   {url:"https://www.bergen.kommune.no/api/rest/bilder/V25718066?scaleWidth=1400&cropX1=0&cropY1=142&cropX2=1420&cropY2=944",bytes:152499,sha256:"1f4b767aad5825d0d3c3854674644425fadbb8d70e00f283a65cec0b08d27057"},
   {url:"https://www.bergen.kommune.no/api/rest/bilder/V31440531?scaleWidth=1400&cropX1=0&cropY1=342&cropX2=1420&cropY2=1144",bytes:153455,sha256:"dbc340c2644906da99b940b96280b8b1280523e46a3e7633995aa2a3a44f599"},
   {url:"https://norconsult.no/media/texlaucb/ortun-svoemmeanlegg_foto-hugo-lucherath_4.jpg?width=995&height=600&v=1d98fde07f63d30&format=webp",bytes:79644,sha256:"c13c82544e875fbe4655c6f578ec8686e87647f2c6bd4055be47cea7997a5df0"}],
  pools:[["Treningsbasseng","lap",25],["Opplæringsbasseng","teaching",16.75]],basinSource:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
  guidance:"Kommunen og totalentreprenøren dokumenterer de to bassengene i det nye Ortun svømmeanlegg, åpnet i 2022. Kommunens plantegning/snitt og bilder av de ferdige bassengrommene viser anlegget uten eget fast hevet stupetårn. Lave startpaller er ikke stupetårn. Gjelder bare Ortun, ikke tillatelse, regler eller sikkerhet ved hopping og stup, eller dagens drift. Ny kontroll senest 30. juni 2027."
 },
 {sectionId:"no-solabadet",website:"https://www.sola.kommune.no/kultur-fritid-og-idrett/idrettsanlegg-og-lokaler/svommehaller/solabadet/",
  directory:"https://www.sola.kommune.no/kultur-fritid-og-idrett/idrettsanlegg-og-lokaler/svommehaller/",
  destination:["Solabadet","Sola kommune","1124","Solabadet","Kornbergvegen 24, 4055 Sola","indoor",false],
  url:"https://alexcoppo.com/portfolio/architecture-interior/solabadet",checkedAt:"2027-01-02T08:25:15.228Z",articleCheckedAt:"2027-01-02T08:25:00.313Z",digest:"201ff05d5a5e8b4172d2868920d2a42c48f3004b8fd5e6fda0fb53f8e22b0e89",
  proof:"Inside are a 25-metre, eight-lane competition pool, a training pool with a movable floor, and a separate therapy pool.",
  current:{checkedAt:"2027-01-02T08:24:49.457Z",digest:"9741f484b7e72c5080455958b41e98626bdaaafce01b5fdf031b1162da84ba83",proof:"Fasiliteter konkurransebasseng opplæringsbasseng terapibasseng innbydende foajé felles badstue moderne garderobeanlegg med egne familiegarderober",rule:"Det er kun tillatt å stupe fra startblokkene/pallene 5,6,7 og 8, om ikke annet er avtalt med betjeningen."},
  opening:{url:"https://www.sola.kommune.no/aktuelt/solabadet-offisielt-opna.66990.aspx",checkedAt:"2027-01-02T08:23:52.630Z",digest:"e64d53a180654c234838d295a3029be31086c7ddf532a3e687d5f86f6074ed44"},
  gallery:[
   {url:"https://www.sola.kommune.no/handlers/bv.ashx/i08140856-fb29-434f-a951-eda913dfa828/w1200/q26145/k5dd2648b6ecf/20260618_081719927_ios-1.jpg",bytes:386308,sha256:"a6d75bce5654eb8afd9bb69e9d3e23763c504c251f7c2dae9b083f2e17b3d61c"},
   {url:"https://www.sola.kommune.no/handlers/bv.ashx/i8e8a7d0a-fafe-4987-9295-c226ba2216ed/w1200/q26157/k8e62cfc10c37/20260618_082546757_ios-1.jpg",bytes:390033,sha256:"8a22921b0d04d07de109cd28b94986fc8fe5c89572b9eefb6da47b218444d341"},
   {url:"https://www.sola.kommune.no/handlers/bv.ashx/ib426c86a-6eaf-454a-b25e-34e3096cbfb9/w1200/q26158/kf7a699420c00/20260618_081846707_ios.jpg",bytes:326734,sha256:"ee908e7c33c3573dc50f4d6169cdc99cfa58cb39b0b25f8f1c35a252cf53e0ca"},
   {url:"https://images.squarespace-cdn.com/content/v1/68e5871d1ee26546b6eeb129/9b763dd2-551c-4821-9f32-a47004b0070f/Solabad_Microshade-alexcoppo-hi_res-0019_1600px.webp",bytes:384282,sha256:"57a2d89297b516174dd5ab44288fc36edea9a3334e742bac12ca3e4e6c5a50bf"},
   {url:"https://images.squarespace-cdn.com/content/v1/68e5871d1ee26546b6eeb129/26fe56e3-2d00-48b1-813c-39a53a6516ef/Solabad_Microshade-alexcoppo-hi_res-0014_1600px.webp",bytes:391522,sha256:"a621da08a8ac1df88d24d1c23054f45c6575eaf2f2ccce302dced6385926ea01"}],
  pools:[["Konkurransebasseng","lap",25],["Opplæringsbasseng",undefined,12.5],["Terapibasseng",undefined,12.5]],seedPools:[["Konkurransebasseng","lap",25],["Opplæringsbasseng",undefined,undefined],["Terapibasseng",undefined,undefined]],seedBasinSource:"https://rogalandkunstsenter.no/2025/12/04/kunstkonsulent-til-solabadet-sola-kommune/",basinSource:"https://nunoarkitektur.no/prosjekter/bad/Sola-sv%C3%B8mmehall",
  guidance:"Kommunen dokumenterer tre basseng i nye Solabadet, opna i 2026. Kommunens og den uavhengige foto-dokumentasjonen av dei ferdige bassengromma viser badet utan eige fast heva stupetårn. Låge startpallar er ikkje stupetårn. Gjelder berre Solabadet, ikkje offentlege eller private bad i nærleiken, tillatelse, reglar eller tryggleik ved hopping og stup, eller dagens drift. Ny kontroll seinast 30. juni 2027."
 },
 {sectionId:"no-fjellhamar",website:"https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/fjellhamar-arena-svommehall/",
  directory:"https://svom.no/svommehaller",
  destination:["Fjellhamar","Lørenskog kommune","3222","Fjellhamar","Marcus Thranes vei 96, 1472 Fjellhamar","indoor",false],
  location:[59.939926,10.9846963],
  url:"https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/fjellhamar-arena-svommehall/fasiliteter-pa-fjellhamar-arena/",checkedAt:"2027-01-02T08:27:29.282Z",articleCheckedAt:"2027-01-02T08:27:06.472Z",digest:"23fdfecec922401811cacd1d9beac9903795a3ad54fc08d91624de3eff13f35a",
  proof:"Det er ikke badstue eller stupebrett på Fjellhamar arena. Dette finner du på Kjenn folkebad.",
  current:{checkedAt:"2027-01-02T08:27:06.472Z",digest:"23fdfecec922401811cacd1d9beac9903795a3ad54fc08d91624de3eff13f35a",proof:"Konkurransebassenget er 25 x 21 meter. Opplæringsbassenget er 12 x 8,5 meter."},
  completed:{url:"https://pob.no/alle-prosjekter/fjellhamar-skole-og-flerbrukshall/",checkedAt:"2027-01-02T08:27:06.244Z",digest:"34d52f701ef96e880876822e46c4bb8863a26f2db3fdbab783dc0673fc3ed6e0"},
  opening:{url:"https://www.lorenskog.kommune.no/fjellhamar-nabo/fjellhamar-arena-er-overtatt-av-kommunen.145098.aspx",checkedAt:"2027-01-02T08:27:20.396Z",digest:"6c05c9d6edd56754ef9d37ce0cd46041af327ee3e07668070150b38a6feced5c"},
  school:{url:"https://www.lorenskog.kommune.no/fjellhamar-skole/aktuelt/fjellhamar-arena.144349.aspx",checkedAt:"2027-01-02T08:27:20.301Z",digest:"9f221b00d2d5c4f9d79c38f7a3f947c5a519718bb4c8ff10ef37307cffbc76f6"},
  gallery:[
   {url:"https://www.lorenskog.kommune.no/handlers/bv.ashx/i4dec7486-744c-40a2-95cc-ff6937b5d603/w1200/q11229/k43dce1fab3bd/svommehall.JPG",bytes:71771,sha256:"fc7321113d31d4e25614e1005269530f49d03d7087ffce2bd88e577313424730"},
   {url:"https://www.lorenskog.kommune.no/handlers/bv.ashx/i9b9b1d75-9d84-44db-8ffb-184fe8f10455/w1200/q11898/kc90a6dd411af/ferdig-svommehall-1.jpg",bytes:141063,sha256:"7e408ec682460ca63d3bd33b118b306fd2ad1215bcefa42b09a9070fab66a3f0"},
   {url:"https://www.lorenskog.kommune.no/handlers/bv.ashx/i5322a7d5-0f29-4cd6-bbdf-da82303a2714/w1200/q11899/ke7df5a91b8fa/ferdig-svommehall-2.jpg",bytes:147601,sha256:"56a5f4dee29db730ebbe077ffa0654fcebf108e8346a4a3a1399bf8b8358c2eb"}],
  pools:[["Konkurransebasseng","lap",25],["Opplæringsbasseng","teaching",12]],basinSource:"https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/fjellhamar-arena-svommehall/ofte-stilte-sporsmal/",
  guidance:"Kommunen oppgir at Fjellhamar arena har konkurransebasseng og opplæringsbasseng, og at stupebrett finnes på Kjenn folkebad, ikke Fjellhamar. Den ferdige anleggsbeskrivelsen og kommunens bilder viser de to bassengrommene uten eget fast hevet stupetårn. Lave startpaller er ikke stupetårn. Gjelder ikke Kjenn, regler, tillatelse eller sikkerhet ved stuping og hopping, eller dagens drift. Ny kontroll senest 30. juni 2027."
 },
 {sectionId:"no-langhusbadet",website:"https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/langhus-bad/",
  directory:"https://svom.no/svommehaller",
  destination:["Langhusbadet","Nordre Follo kommune","3207","Langhusbadet","Berghagan 6A","indoor",false],
  location:[59.760548,10.842152],
  url:"https://www.arklf.no/langhusbadet",checkedAt:"2027-01-02T08:30:22.476Z",articleCheckedAt:"2027-01-02T08:29:22.631Z",digest:"94b204f6a1db9e770b34651b9dee2bab1f13d30a56592006b01ce1f471b75e6e",
  proof:"Anlegget omfatter klubblokaler, en sosial sone og et konkurransebasseng med åtte baner, hvor tre av banene er utstyrt med heve- og senkebunn. Bassenget er bygget i stål og har dimensjonene 25 x 21 meter.",
  current:{checkedAt:"2027-01-02T08:29:22.262Z",digest:"f1675dcd93bd75120086efa2893fc38f2b6ff36f421443ee69a5918c1d14a01d",proof:"Bassenget er på 25m x 21m (konkurransebasseng) og er inndelt i åtte baner. Tre baner har heve- og senkbar bunn."},
  club:{url:"https://kolbotnil.no/vare-idretter/svomming/langhusbadet-og-sofiemyrhallen",checkedAt:"2027-01-02T08:29:22.812Z",digest:"797a9c35f2c3f9782cb7789e2b4303470c36bcc26deeb3e2c731f76b467f4e64"},
  gallery:[
   {url:"https://res.cloudinary.com/ssp/image/fetch/w_1110,c_fill,ar_3.166666/https://www.nordrefollo.kommune.no//globalassets/nordre-follo/tjenester/kultur-idrett-og-fritid/svommehaller/langhus-bad/toppbilde/langhusbadet_svommehall_ski_03777.jpg",bytes:140763,sha256:"9d3932da070b452453f5d5e2e5d52b5dc2ba1bd5ffe5f843abd4babf1842d185"},
   {url:"https://kolbotnil.no/storage/media/241/conversions/Langhusbadet_SEPT2024-main.webp?v=1791395678",bytes:58858,sha256:"120140989b0967e758b98fcaeea48f11c1e6f4cbe1e890c8ee21398c0da7be7d"}],
  pools:[["Konkurransebasseng","lap",25]],basinSource:"https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/langhus-bad/",
  guidance:"Kommunen og arkitekten dokumenterer ett fysisk konkurransebasseng i ferdige Langhusbadet, med tre baner med hev-/senkebunn. Kommunens og svømmeklubbens bilder av den ferdige hallen fra motsatte ender viser ikke eget fast hevet stupetårn. Lave startpaller er ikke stupetårn. Gjelder ikke Sofiemyr, regler, tillatelse eller sikkerhet ved stuping og hopping, eller dagens drift. Ny kontroll senest 30. juni 2027."
 },
 {sectionId:"no-eidebakken-svommehall",website:"https://www.lyngen.kommune.no/tjenester/kultur-og-fritid/svommehaller",
  directory:"https://www.lyngen.kommune.no/tjenester/kultur-og-fritid/svommehaller",
  destination:["Eidebakken svømmehall","Lyngen kommune","5536","Eidebakken svømmehall",null,"indoor",false],
  url:"https://public.steelpool.se/projects/1/",checkedAt:"2027-01-02T08:33:21.469Z",articleCheckedAt:"2027-01-02T08:32:48.614Z",digest:"afa2b022b4a7df165b0ae00cce0f0861ae42e46701fb0ea39ec51781d4709034",
  proof:"En ny simtränings- och terapibassäng installerades vid Eidebakken skole där befintlig bassäng revs. Mått: 12,5 x 8,5 x 1,1–2,1 m. Tillbehör: Banmarkeringar, startpallar, undervattensbelysning samt ramp för bättre tillgänglighet med dubbla ledstänger på varje sida.",
  current:{checkedAt:"2027-01-02T08:33:02.522Z",digest:"5a54d7b7d9296fa44b55026551c952037745c4a605bc46a686c3f8bddf82027a",proof:"Eidebakken svømmehall Svømming for alle: fra 9.11.26"},
  gallery:[
   {url:"https://public.steelpool.se/_astro/05_Eidebakken_747x485.CemfxQHs_wdlLc.webp",bytes:78128,sha256:"9c42f9ef5af6cf65304c9b2c01207117d48165ffd3db8039be150484c0a3424d"},
   {url:"https://img6.custompublish.com/getfile.php/4545598.2546.uqwusbbniwmpww/Regionale%2Binformasjonsm%C3%B8ter%2Bspillemidler%2Btil%2Banlegg%2Bog%2Bomr%C3%A5der%2Baugust-sept.2019.pdf?return=www.kafjord.kommune.no",bytes:3984061,sha256:"f30de9f7cbb5c01d731efa78a0bc42376f306c765f530898812d4929a6272875",page:3,proof:"Nyrenovert basseng ved Eidebakken skole, Lyngseidet"}],
  pools:[["Svømmebasseng","teaching",12.5]],basinSource:"https://public.steelpool.se/projects/1/",emptyReviewedPool:true,receiptAt:"2027-01-01T11:46:36.232Z",seedReceiptAt:"2027-01-01T06:52:36.351Z",
  guidance:"Kommunen stadfestar at Eidebakken svømmehall har publikumsbading. Bassengleverandøren dokumenterer eitt ferdig rehabilitert symje- og terapibasseng og komplett bassengutstyr; leverandøren og fylkeskommunen viser det same ferdige bassenget frå motsette endar utan eige fast heva stupetårn. Låge startpallar er ikkje stupetårn. Gjelder ikkje Lenangen, løyve, reglar eller tryggleik ved hopping og stup, eller dagens drift. Ny kontroll seinast 30. juni 2027."
 },
 {sectionId:"no-sarpsborg-svommehall",website:"https://www.sarpsborg.com/kultur-og-fritid/sarpsborg-svommehall/",
  directory:"https://svom.no/svommehaller",
  destination:["Sarpsborg svømmehall","Sarpsborg svømmehall","3105","Sarpsborg svømmehall","Dronningens gate 53, 1723 Sarpsborg","indoor",false],
  location:[59.2800311,11.1033364],
  url:"https://public.steelpool.se/projects/1/",checkedAt:"2027-01-02T08:36:21.462Z",articleCheckedAt:"2027-01-02T08:32:48.729Z",digest:"510cc15557edd322b5a29188ffbbf6f33be063bc6c9e810b4be569c2760ef813",
  proof:"Sarpsborgs kommun rustade upp sin befintliga simhall med tre stålrenoverade bassänger. Typ av bassäng: Simtävlingsbassäng; Terapibassäng; Barnbassäng. Byggår: 2021.",
  current:{checkedAt:"2027-01-02T08:36:07.312Z",digest:"cc7e08ae3d68b119d6be457e38d660df0e388ad2ad46400ce12ec82eff1070c5",proof:"Svømmehallen har tre basseng. Hovedbassenget er på 12x25 meter med største dybde på 3,5 meter. I tillegg er det et plaskebasseng med dybde på 0,3 meter, et opplæringsbasseng med dybde på 0,7 meter."},
  gallery:[
   {url:"https://res.cloudinary.com/ssp/image/fetch/w_833/http://www.sarpsborg.com/globalassets/bilder/bygninger-og-anlegg/idrettsanlegg/svommehall1-foto-oc-foss.jpg",bytes:159045,sha256:"fec0eb6704c130625c3575da7030cb3594929b2b43dcf6fe05abff87365ef8cb"},
   {url:"https://res.cloudinary.com/ssp/image/fetch/w_833/http://www.sarpsborg.com/globalassets/bilder/bygninger-og-anlegg/idrettsanlegg/svommehall2-foto-oc-foss.jpg",bytes:161094,sha256:"30ed2629d451ff20484960716d5515dc3eff70edf3eac6485cee3461eb402c42"},
   {url:"https://res.cloudinary.com/ssp/image/fetch/w_833/http://www.sarpsborg.com/globalassets/bilder/bygninger-og-anlegg/idrettsanlegg/svommehall3-foto-oc-foss.jpg",bytes:147683,sha256:"8c8363bc45c5676939567cdc119f9257abb03ae0ab7864ddb283cd43135a377f"},
   {url:"https://public.steelpool.se/_astro/05_Sarpsborg_485x485.Cixt3W3O_2mNbz6.webp",bytes:37740,sha256:"6df27e7774fedae22aaa7a530f83e92e360703b1e32b0e9e6a6dc34ed96e746f"}],
  pools:[["Hovedbasseng","lap",25],["Opplæringsbasseng","teaching",9],["Plaskebasseng","leisure",4]],poolCount:3,basinSource:"https://www.sarpsborg.com/kultur-og-fritid/sarpsborg-svommehall/",
  guidance:"Kommunen og leverandøren av de tre rehabiliterte stålbassengene dokumenterer samme komplette svømmehall. Kommunens og leverandørens bilder av anlegget viser de tre bassengene og motsatte ender av hovedbassenget, uten eget fast hevet stupetårn. Lave startpaller er ikke stupetårn. Gjelder ikke andre bad, regler, tillatelse eller sikkerhet ved hopping og stup, eller dagens drift. Ny kontroll senest 30. juni 2027."
 },
 {sectionId:"no-askoy-arena",website:"https://askoyhallene.no/arenaer/askoy-arena/",
  directory:"https://askoyhallene.no/kontakt/",
  destination:["Askøy Arena","Askøyhallene KF","4627","Askøy Arena","Søre Myrane 12, 5300 Kleppestø","indoor",false],
  location:[60.415561245378164,5.221345952287781],
  url:"https://www.vivify.no/prosjekter/askoy-arena-bergen?itemId=y1t8rcmpzlblmedzxh36mfn0k0j1f2",checkedAt:"2027-01-02T08:38:24.432Z",articleCheckedAt:"2027-01-02T08:37:33.035Z",digest:"96496058e0c65d60fd1ca8b39de6feef6066ee8df3e5cda8cdbda2c3bf40bdad",
  proof:"Myrane idretts- og svømmehall, nå omdøpt til Askøy Arena, er utviklet som et nytt anlegg for idrett, svømming og fellesaktiviteter. Innomhus leverte himlinger, absorbenter og dører.",
  current:{checkedAt:"2027-01-02T08:38:24.432Z",digest:"7eae13259ba8a0f1a4c351779e39f64414e3e610713c946789904a594f397195",proof:"Askøy Arena har et 25 meters svømmebasseng, tilrettelagt for trening, undervisning og mosjon. I tillegg er det et 12,5 meters opplæringsbasseng med senk- og hevbar bunn"},
  completed:{url:"https://backe.no/prosjekter/myrane-idrettshall-og-svoemmeanlegg",checkedAt:"2027-01-02T08:37:32.753Z",digest:"a5b40ad3f33e8c39796fd1224eead84b709ac51921d9ee43fcb8a82419b16ad2"},
  gallery:[
   {url:"https://askoyhallene.no/wp-content/uploads/bb-plugin/cache/Askoy-Arena-svommebasseng-3-scaled-panorama-80babffd28221a52a1ffd8ed9745f6a1-0uykaizd98p7.jpg",bytes:559069,sha256:"4eea08ec30c25dfdeec6d6096dd872adaa42011955acdb30a9cb0d3bf86a5cdc"},
   {url:"https://askoyhallene.no/wp-content/uploads/bb-plugin/cache/Askoy-Arena-Svommebasseng-scaled-landscape-ab8ecc70664804ffb8b88a0472d68227-u19dx7bye2ov.jpg",bytes:767180,sha256:"380d1e89339687cda402df51b25af0b663ea38ae25684d7f971328925a88ea61"},
   {url:"https://images.squarespace-cdn.com/content/v1/6a1571d91be69221f8bcbf83/cffcad94-2580-482a-aab3-6f171012087c/DSC_5271+1.jpg",bytes:765322,sha256:"c51826228e038360de547d21393f7e7cef715b1f933dcf09b42b5b8ae831206c"},
   {url:"https://images.squarespace-cdn.com/content/v1/6a1571d91be69221f8bcbf83/a3eb7a20-0ba1-4f42-a8f9-5fd6eff1615f/DSC_5279+1.jpg",bytes:564996,sha256:"71f39c9332a6059c9df6df6dafdfbf4b40535391fc1e2169283da6daf9da9a36"},
   {url:"https://images.squarespace-cdn.com/content/v1/6a1571d91be69221f8bcbf83/185a5f33-0ac5-4533-8123-2c004c792b06/DSC_5173+1.jpg",bytes:648586,sha256:"5c6d2c19c37cf3a0559802f32b1a22b598d93bb0dc09960b15fb398e36c222e0"}],
  pools:[["25 m basseng","lap",25],["Opplæringsbasseng","teaching",12.5]],basinSource:"https://byggeprosjekter.bygg.no/2026-vestland/myrane-idrettshall-og-svommeanlegg/2931505",receiptAt:"2027-01-02T00:24:51.369Z",
  guidance:"Askøyhallene dokumenterer de to bassengene i nye Askøy Arena. Operatørens og interiørentreprenørens bilder av begge ferdige bassengrom viser anlegget uten eget fast hevet stupetårn. Lave startpaller er ikke stupetårn. Gjelder bare Askøy Arena, ikke Askøy Terapibad, regler, tillatelse eller sikkerhet ved stuping og hopping, eller dagens drift. Ny kontroll senest 30. juni 2027."
 }
];
function exactPools(s,r){
 if(s.poolCount!==r.poolCount||s.pools?.length!==r.pools.length||!r.pools.every(([name,kind,length])=>s.pools.some(p=>p.name===name&&p.kind===kind&&p.length===length)))return false;
 if(r.sectionId==="no-eidebakken-svommehall")return s.pools[0].width===8.5&&same(s.pools[0].depth,[1.1,2.1]);
 if(r.sectionId==="no-dalebadet")return s.pools[0].width===8.5&&same(s.pools[0].depth,[0.9,1.6]);
 if(r.sectionId==="no-kjolnesbadet")return s.pools[0].width===25&&s.pools[0].lanes===10&&same(s.pools[0].lanesSource,{url:r.basinSource,checkedAt:r.receiptAt});
 return true;
}
export function applyThreeTower147(market,f,s,entry,time){
 const r=threeTower147.find(v=>v.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
    !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
    f.directory!==r.directory||entry.facility.directory!==r.directory||!same(s.location,r.location)||!same(entry.section.location,r.location)||
    !exactPools(s,r)||!(r.emptyReviewedPool&&entry.section.pools.length===0||r.seedPools&&entry.section.sources.poolMeasurements?.url===r.seedBasinSource&&exactPools(entry.section,{...r,pools:r.seedPools})||exactPools(entry.section,r))||
    (r.basinSource?s.sources.poolMeasurements?.url!==r.basinSource:s.sources.poolMeasurements!==undefined)||
    r.receiptAt&&s.sources.poolMeasurements?.checkedAt!==r.receiptAt&&s.sources.poolMeasurements?.checkedAt!==r.seedReceiptAt||
    s.amenities.divingTower!==undefined&&!same(s.amenities.divingTower,{available:null})||
    entry.section.amenities.divingTower!==undefined&&!same(entry.section.amenities.divingTower,{available:null}))return false;
 s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 return true;
}
