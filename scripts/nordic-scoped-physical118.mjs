import {isDeepStrictEqual} from "node:util";
import {icelandScopedPhysical110Reviews} from "./iceland-scoped-physical110.mjs";

const validTo="2027-06-30",until="2027-07-01T00:00:00Z";
const blank={available:null};
const from110=(id,field,prior,statement)=>{
  const r=icelandScopedPhysical110Reviews.find(row=>row.sectionId===id);
  return {sectionId:id,destination:r.destination,website:r.website,url:r.url,checkedAt:r.checkedAt,digest:r.digest,
    poolNames:r.poolNames,scopedPhysical118:true,validTo,until,prior:{[field]:prior},
    absent:[field],amenities:{[field]:Object.values(r.amenities)[0]},amenityGuidance:{[field]:statement}};
};
const vessel=(sectionId,destination,website,url,checkedAt,digest,proof,scope)=>({
  sectionId,destination,website,url,checkedAt,digest,poolNames:[],scopedPhysical118:true,validTo,until,
  prior:{gym:blank,hotTub:blank},absent:["gym","hotTub"],amenities:{gym:proof,hotTub:proof},
  amenityGuidance:{
    gym:scope+" Ingen särskild träningslokal ombord. Detta gäller endast den bokade bastuflotten, inte landanläggningar eller andra aktiviteter.",
    hotTub:scope+" Havsbad, men ingen separat uppvärmd badtunna ombord. Inga uppgifter om badsäkerhet, vattentemperatur eller tillgänglighet.",
  },
});
export const nordicScopedPhysical118Reviews=[
  // 148 exact current municipal aquatic inventory; completed separate architectural projects 2021 Dalslaug (SHA256 4341ba2adc4d56977ad2c454877f86d8010549cbd4630a8614a34c1a556af394) and 2022 Fram sports centre (SHA256 8a4811571c0efce937c5b5ed0ad2f584f1e02863eb0d84b404936e0c61cb0809) show the connected but separate sports/exercise building.
  // https://vaarkitektar.is/project/dalslaug-i-ulfarsardal/ and https://vaarkitektar.is/project/ithrottamidstod-fram-i-ulfarsardal/ native 2027-01-02.
  {
    sectionId:"is-dalslaug",destination:["Dalslaug","Reykjavíkurborg","0000","Dalslaug","Úlfarsbraut 128, 113 Reykjavík","mixed",false],
    website:"https://reykjavik.is/dalslaug",url:"https://reykjavik.is/en/dalslaug/about-dalslaug",
    checkedAt:"2027-01-02T08:38:44.384Z",digest:"611e70911e12ad1975b21c5fb22992b540cd53161f22d5116fcdd5290e32b99d",
    poolNames:["25 m laug","Innilaug","Barnalaug","Vaðlaug"],scopedPhysical118:true,validTo,until,
    prior:{gym:{available:null,source:{url:"https://reykjavik.is/dalslaug",checkedAt:"2026-12-10T21:26:00.000Z"}}},absent:["gym"],
    amenities:{gym:"25-meter six-lane outdoor pool, hot tubs, a cold tub, a wading pool, and a steam room"},
    amenityGuidance:{gym:"Í afmarkaðri almenningssundlaug Dalslaugar er ekki sérstök líkamsræktarstöð. Íþróttamiðstöð Fram er sérstakt tengt hús með æfingasölum; aðgangur að þeirri þjónustu er ekki staðfestur með sundmiða. Þetta útilokar ekki aðra starfsemi í miðstöðinni."},
  },
  // Direct current operator whole summer operation, current pool page SHA256 ef366e4df67614bdd1a5ea6c9d9b39e544e24ca27f141028fd2b80f4c2be8417; independent municipal exact whole lease description 2021 SHA256 89a1ac9498a2ffc326bc02cc35aeade15649f12859d8b3eeaec7398828379b94. No winter opening inference.
  {
    sectionId:"is-heidarbaer",destination:["Heiðarbær","","6100","Heiðarbær","Heiðarbæ, 641 Húsavík (dreifbýli)","outdoor",false],
    website:"https://www.heidarbaer.is/sundlaug",url:"https://www.heidarbaer.is/um-okkur",
    checkedAt:"2027-01-02T08:38:44.341Z",digest:"e29d25dcf729a4716671f6871480465e9ac70fd4bf52e1bea0495efc0837a0bf",
    poolNames:["Sundlaug"],scopedPhysical118:true,validTo,until,
    prior:{gym:{available:null,source:{url:"https://www.heidarbaer.is/sundlaug",checkedAt:"2026-12-10T21:30:00.000Z"}}},absent:["gym"],
    amenities:{gym:"Heiðarbær er tjaldsvæði, sundlaug og matsölustaður"},
    amenityGuidance:{gym:"Í afmarkaðri sundlaugarþjónustu Heiðarbæjar er lítil sundlaug, heitur pottur, sólbekkir og sunddót, ekki sérstök líkamsræktarstöð. Tjaldsvæðið og matsölustaðurinn eru aðrar þjónustur; þetta er ekki staðfesting á vetraropnun."},
  },
  // Current owner + March 2026 municipal permit case for exact existing beach-bath decks/seats/tubs and proposed service premises (SHA256 bafb9e58514d93ac102fdf629d49794139b824ad2efc12753d549d592e5d1de4);
  // current DMO exact hot tubs, sauna and beach SHA256 6396d9d4a3ad89c8d71113b7f4c76eb43e9e80fb88b37e2f97ca0faea9a560f8. No denial of separate café or proposed property.
  {
    sectionId:"is-fjorubodin",destination:["Fjöruböðin á Hauganesi","Ektaböð","6400","Fjöruböðin á Hauganesi","Hauganes, 621 Dalvík","outdoor",false],
    website:"https://www.fjorubodin.is/hauganes-beach",url:"https://www.fjorubodin.is/",
    checkedAt:"2027-01-02T08:38:44.510Z",digest:"eaeec3af6fc32830593ed0eec67aedae3a7b3dbb0c9180e13ba464eda99508df",
    poolNames:["Heitir pottar (sameiginlegt hitabil)"],scopedPhysical118:true,validTo,until,
    prior:{gym:{available:null,source:{url:"https://www.fjorubodin.is/hauganes-beach",checkedAt:"2026-12-10T21:30:00.000Z"}}},absent:["gym"],
    amenities:{gym:"Unique experience in our hot tubs and sauna by a black sand beach"},
    amenityGuidance:{gym:"Fjöruböðin við ströndina á Hauganesi eru núverandi heitir pottar, sauna og setusvæði við sjóinn. Innan þessa afmarkaða baðsvæðis er ekki sérstök líkamsræktarstöð. Þetta á ekki við aðra þjónustu, kaffihús eða framtíðarbyggingar."},
  },
  // The exact current owner and independently corroborated complete built
  // bath inventory were already reviewed in 110. Reuse dates, never restamp.
  from110("is-krauma","divingTower",undefined,
    "Krauma er afmörkuð baðaðstaða með fimm heitum náttúrulaugum og einni kaldri laug. Enginn sérstakur fastur stökkturn eða stökkpallur er hluti af þessari baðaðstöðu. Þetta staðfestir ekki öryggi við sund eða köfun."),
  from110("is-giljabodin","sauna",blank,
    "Giljaböðin í gilinu eru jarðhitalaugar og lítið búningshús. Engin sérstök sauna er hluti af þessari afmörkuðu baðaðstöðu. Þetta á ekki við hótelið eða aðra starfsemi í Húsafelli."),
  // Current Icelandic owner explicitly describes soaking in constructed
  // geothermal hot pots. Independent actual 2022 on-site report describes
  // the tubs, and current national visitor description confirms the site.
  // https://www.aluxurytravelblog.com/2022/09/28/husafell-canyon-baths-iceland/
  // https://www.visiticeland.com/article/husafell-canyon-baths/
  {
    sectionId:"is-giljabodin",
    destination:["Giljaböðin í Húsafelli","","3609","Giljaböðin í Húsafelli","Húsafelli, 320 Reykholti ","outdoor",true],
    website:"https://www.husafell.com/activities/husafell-canyon-baths",
    url:"https://www.husafell.is/afthreying/husafell-giljabod",
    checkedAt:"2027-01-01T19:42:43.340Z",digest:"ff454e64f3f4561984355a7773baae759428f5ea56f203eb0624f0ac2f477efc",
    poolNames:["Giljaböðin — two geothermal pools, 30–41°C"],scopedPhysical118:true,validTo,until,
    prior:{hotTub:blank},amenities:{hotTub:"skipta um föt og fara í pottana"},
    amenityGuidance:{hotTub:"Rekstraraðili lýsir jarðhitapottum til setbaðs í gilinu. Þetta eru heitir pottar, en nuddstútar, hitastig og framboð við tiltekna heimsókn eru ekki staðfest með þessari heimild."},
    visitLinkTitle:"Húsafell – staða köldu laugarinnar 1. janúar 2027",
    visitProof:"Sem stendur er kalda laugin okkar ekki nothæf",
    note:"Samkvæmt rekstraraðila 1. janúar 2027 var kalda laugin í Giljaböðum ekki nothæf. Rekstraraðilinn vonaðist til að hún yrði opnuð aftur, en dagsetning eða staðfest enduropnun liggur ekki fyrir. Athugið stöðu fyrir heimsókn.",
  },
  // Direct operator complete physical raft layout and current independent
  // Visit Åland exact same Geta raft / Sauna Marin (19:48:47.135Z,
  // digest4308a4148202f1e4665c53f789f5b119b621cf13f217875e9521b6bec3319de2).
  // https://visitaland.com/upplev/koppla-av/bada-och-ma-bra/
  vessel("ax-snacko-canvas-bastuflotte",["Snäckö Canvas – bastuflotte","Snäckö Canvas Hotell & Kajak","065","Snäckö Canvas – bastuflotte","Snäckövägen 100, 22340 Geta","mixed",true],
    "https://www.snackocanvashotell.com/blank","https://www.snackocanvashotell.com/blank",
    "2027-01-01T19:48:46.920Z","9a10f232ec9b3485a30f1e54e4e3215b2da2f11fd26fb1f9412503961ab65df8",
    "15 kvm invändigt, med två välplanerade rum bestående av förmak och bastu",
    "Operatören beskriver flottens två rum (förmak och bastu), 15 m² invändigt."),
  vessel("ax-saunax",["Saunax – M/S Sauna Marin","Saunax","478","Saunax – M/S Sauna Marin","Östra hamnen, 22100 Mariehamn","mixed",true],
    "https://www.saunax.ax/","https://www.saunax.ax/information",
    "2027-01-01T19:48:47.006Z","a93170d7bde1704c22c75ecb5478cc3aeb3f7315e714dcfa376f13fcaed20a9d",
    "Bastuflotten M/S Sauna Marin är 10 x 4 meter",
    "M/S Sauna Marin är en 10 × 4 m bastuflotte med bastu, lounge, dusch och däck."),
  // 125 direct operator's current same exact complete vessel page explicitly
  // says guests bring their own food/drinks. Independent Visit Åland native
  // 2027-01-01 19:48:47.135Z SHA4308a4148202f1e4665c53f789f5b119b621cf13f217875e9521b6bec3319de2
  // confirms this private 12-person boat, lounge fridge/wifi/music/roof terrace.
  // https://visitaland.com/upplev/koppla-av/bada-och-ma-bra/
  // Separate carrier pages failed native HTTP 403 (Viking) and 404 (Eckerö);
  // neither is used as evidence. No shore/harbour business inference.
  {
    sectionId:"ax-saunax",
    destination:["Saunax – M/S Sauna Marin","Saunax","478","Saunax – M/S Sauna Marin","Östra hamnen, 22100 Mariehamn","mixed",true],
    website:"https://www.saunax.ax/",url:"https://www.saunax.ax/information",
    checkedAt:"2027-01-01T22:25:28.583Z",digest:"a93170d7bde1704c22c75ecb5478cc3aeb3f7315e714dcfa376f13fcaed20a9d",
    poolNames:[],scopedPhysical118:true,validTo,until,prior:{cafe:undefined},absent:["cafe"],
    amenities:{cafe:"Ni ska självklart ta med er det ni gillar att äta och dricka"},
    amenityGuidance:{cafe:"Den privat bokade bastuflotten M/S Sauna Marin har lounge och kylskåp. Operatören uppger att gäster tar med egen mat och dryck; inget särskilt kafé ombord. Detta gäller endast själva flotten, inte serveringar eller tjänster i land."},
  },
  // 126 exact ordinary public pool at Hátún 12, separately named public
  // sports provider ÍFR gym at Hátún 14, not the shared property/clinical
  // rehab or other separately operated businesses. Main pool operator
  // https://sjalfsbjorg.is/starfsemin/sundlaugin/ native 22:30:57.379Z
  // SHA fe7344e8855239a2a77ab0aa1fa95b55e567cf42101fe8c3c4a3a47ca2760b2e.
  // Independent actual gym operator https://ifr.is/lyftingar/ native
  // 22:31:00.077Z SHA e166c4961fedae7e2664d5685dba49414b9a2057f40f9f1f4cbfff3691a931f8
  // explicitly says their fitness/weights are at Hátún 14. Owner construction
  // chronology https://sjalfsbjorg.is/starfsemin/sagan/afangar/ native
  // 22:31:01.654Z SHA 6477685cf493f35bb9265eb16e4dd72d5bb7534a24e26d800245b2311fe797cd
  // distinguishes the 1981 pool wing from the separate 1992 sports hall.
  // Owner's December 2026 magazine physical actual rehabilitation use,
  // https://sjalfsbjorg.is/wp-content/uploads/2026/12/Klifur_2026.pdf
  // native bounded 6.51MB 22:31:04.622Z SHA b84740a1eeeaf7ab0c6a5c1fd585e51af56796fa7cd8219b2de138dfcf9f37c5
  // explicitly distinguishes pool-based exercises and equipment room at ÍFR.
  {
    sectionId:"is-sjalfsbjorg-sundlaug",
    destination:["Sundlaug Sjálfsbjargar","Sjálfsbjörg landssamband hreyfihamlaðra","0000","Sundlaug Sjálfsbjargar","Hátún 12, Reykjavík","indoor",false],
    website:"https://sjalfsbjorg.is/starfsemin/sundlaugin/",url:"https://sjalfsbjorg.is/likamsraekt-lyftingar-og-bordtennis/",
    checkedAt:"2027-01-01T22:30:59.309Z",digest:"303bb7b6178f9c5f47aaac9a5778b8e17ff661bf88e90d27570b0faf658acb7c",
    poolNames:["Innilaug"],scopedPhysical118:true,validTo,until,prior:{gym:blank},absent:["gym"],
    amenities:{gym:"Hjá ÍFR Hátúni 14"},
    amenityGuidance:{gym:"Almenningsaðgangur að innilaug Sjálfsbjargar í Hátúni 12 nær til sundlaugarinnar, ekki sérstaks líkamsræktarsalar í þeirri baðaðstöðu. ÍFR rekur tækja- og íþróttasal í Hátúni 14. Endurhæfing Kjarks og önnur þjónusta á lóðinni eru aðskilin; þetta segir ekki til um aðgengi eða gjaldskrá ÍFR."},
  },
  // 126 direct independent current guide states no facilities at the natural
  // bath itself; the named campsite/hut/food services remain separate. The
  // FÍ owner and national park same exact destination and field study were
  // reviewed in 125, never re-stamped here. Independent firsthand native
  // https://planpackexplore.com/landmannalaugar-travel-guide-all-you-need-to-know-best-things-to-do/
  // 22:35:03.073Z SHA18734b5bb82f85ff46a03d0ead2d24183a5f9f24cc34350cf19386fad7c42197
  // confirms two open clothes racks rather than changing rooms. Current guide
  // https://icelandicescapes.com/landmannalaugar-hike-the-valley-of-tears-from-rvk-selfoss/
  // 22:35:03.408Z SHAd94f3f0189471acf0d4e7cb63bb6d2f9634b593b0f6ee55dc2da3412e70205d3
  // independently locates the bathroom building away from the actual bath.
  {
    sectionId:"is-landmannalaugar",
    destination:["Náttúrulaugin í Landmannalaugum","","8614","Náttúrulaugin í Landmannalaugum","Landmannalaugar, Friðland að Fjallabaki","outdoor",false],
    website:"https://www.fi.is/en/mountain-huts/all-mountain-huts/landmannalaugar",
    url:"https://www.landmannalaugartours.com/de/faq",
    checkedAt:"2027-01-01T22:35:02.775Z",digest:"e1ba2b45606453554ccafa4303e84ecc271b288ff20f1d160d7c0cb6b789dae3",
    poolNames:["Náttúrulegur baðlækur"],scopedPhysical118:true,validTo,until,
    prior:{gym:blank,sauna:blank,cafe:undefined,divingTower:undefined},
    absent:["gym","sauna","cafe","divingTower"],
    amenities:{gym:"there are no facilities",sauna:"there are no facilities",cafe:"there are no facilities",divingTower:"there are no facilities"},
    amenityGuidance:Object.fromEntries(Object.entries({gym:"Enginn sérstakur líkamsræktarsalur",sauna:"Engin sérstök gufubaðsaðstaða",cafe:"Ekkert sérstakt kaffihús",divingTower:"Enginn sérstakur fastur stökkturn eða stökkpallur"}).map(([field,label])=>[field,label+" við afmarkaða náttúrulega baðlækinn í Landmannalaugum. Þarna eru opin fatarými við árbakkann; skáli, tjaldstæði, snyrtingar og matarsala eru aðskilin þjónusta. Þetta segir ekkert um öryggi, aðgengi eða gjaldskrá."])),
  },
  // 126 exact east Laugarfell licensed two constructed stone soaking pools
  // (native UOS and current operator identity/temperatures reviewed 124).
  // Heritage author firsthand after 2011 rebuilding; native
  // https://helgihallgrims.is/index.php/efnisyfirlit?catid=2%3Aalmennt&id=62%3Amulaafrett-undir-fellum-og-vesturoeraefi&view=article
  // 22:35:51.005Z SHA77afc833fb386ad7bf824c0baf2bb39110881f3fdd4edced05ad79ac407c457b
  // confirms two stone-sided basins and paved route from the changing end of
  // the hut. Current owner camping page separately describes common showers
  // and toilets: https://laugarfell.is/camping/ native 22:35:51.798Z
  // SHA0f7fbfdba2895748b320e066c8ce1ef31f2a5cd6caa9b2731f47ebf75bf23ae3.
  {
    sectionId:"is-laugarfell",
    destination:["Laugarfell","","7505","Laugarfell","Laugarfell, 701 Egilsstöðum (dreifbýli)","outdoor",false],
    website:"https://laugarfell.is/hot-springs/",
    url:"https://totaliceland.com/hmmm-is-laugarfell-hot-springs-in-east-iceland-worth-your-while/",
    checkedAt:"2027-01-01T22:35:51.558Z",digest:"757aa059ef5e7085ce700c11527cfef595a2b8abf879219f672dda9969217086",
    poolNames:["Large hot spring","Small hot spring"],scopedPhysical118:true,validTo,until,
    prior:{gym:{available:null,source:{url:"https://laugarfell.is/hot-springs/",checkedAt:"2026-12-10T21:30:00Z"}},sauna:{available:null,source:{url:"https://laugarfell.is/hot-springs/",checkedAt:"2026-12-10T21:30:00Z"}},divingTower:undefined},
    absent:["gym","sauna","divingTower"],
    amenities:{gym:"two man-made",sauna:"two man-made",divingTower:"two man-made"},
    amenityGuidance:Object.fromEntries(Object.entries({gym:"Enginn sérstakur líkamsræktarsalur",sauna:"Engin sérstök gufubaðsaðstaða",divingTower:"Enginn sérstakur fastur stökkturn eða stökkpallur"}).map(([field,label])=>[field,label+" í afmörkuðu baðsvæði Laugarfells í Fljótsdalshreppi. Þar eru tvær hlaðnar heitar setlaugar og búnings- og sturtuaðstaða; gisting, matsala og útivist eru aðskilin. Þetta segir ekkert um öryggi eða opnun."])),
  },
  // 126 current post-renovation three concrete soaking pools and changing
  // cabin confirmed by two independent current native published guides.
  // https://www.fartravel.is/blog/iceland-natural-hot-springs native
  // 22:36:19.701Z SHA6be271854b03ff0a113047b0e517d8e84181827090588ced4c9c0bf3da93a113.
  // Regional DMO identifies the small changing-only cabin; town services
  // are separately named. Short review horizon for ongoing infrastructure.
  {
    sectionId:"is-pollurinn",
    destination:["Pollurinn við Tálknafjörð","","4604","Pollurinn við Tálknafjörð","Tálknafjarðarvegur, Tálknafjörður","outdoor",false],
    website:"https://www.westfjords.is/en/place/pollurinn",
    url:"https://yourfriendinreykjavik.com/best-hot-springs-in-iceland/",
    checkedAt:"2027-01-01T22:36:19.330Z",digest:"424b6417fbccd129640340e0972facfdcfb401416ef996abb3e472b3fe9d43af",
    poolNames:[],scopedPhysical118:true,validTo:"2027-03-31",until:"2027-04-01T00:00:00Z",
    prior:{gym:{available:null,source:{url:"https://www.westfjords.is/en/place/pollurinn",checkedAt:"2026-12-10T21:30:00.000Z"}},sauna:{available:null,source:{url:"https://www.westfjords.is/en/place/pollurinn",checkedAt:"2026-12-10T21:30:00.000Z"}},cafe:undefined},
    absent:["gym","sauna","cafe"],
    amenities:{gym:"changing rooms",sauna:"changing rooms",cafe:"changing rooms"},
    amenityGuidance:Object.fromEntries(Object.entries({gym:"Enginn sérstakur líkamsræktarsalur",sauna:"Engin sérstök gufubaðsaðstaða",cafe:"Ekkert sérstakt kaffihús"}).map(([field,label])=>[field,label+" við afmarkaða baðstaðinn Pollinn við Tálknafjörð. Núverandi lýsingar staðfesta þrjá steinsteypta potta og litla búningsaðstöðu eftir endurbætur; sundlaugin og önnur þjónusta í þorpinu eru aðskilin. Þetta segir ekkert um opnun, öryggi eða framtíðarframkvæmdir."])),
  },

  // 126 exact ordinary pool at Vallargötu, Grímsey; separate island gym
  // is in Múli community house, south of the village, not in this bath.
  // Current municipal pool and Dec2026 sports inventory proof already
  // pinned in iceland-grimsey-current-hours.mjs; never re-stamp those.
  // Municipality's exact community-house scope current native
  // https://www.akureyri.is/grimsey-en/muli-community-house 22:46:12.877Z
  // SHA109061256aa146291842b50bb5a983b0ba43d527aafeca38f04200e0a6e19021;
  // municipal 2024 account of gym installed in a Múli classroom
  // https://www.akureyri.is/islandsmeistari-i-grimsey native 22:46:13.348Z
  // SHA6e7095528a8f0827a6e02340a1afab6853179bbf7c9e9361aa3016bcf6b140ce.
  // Independent reported completed pool maintenance 2021
  // https://www.akureyri.net/is/frettir/nyrsta-sundlaugin-opnud-eftir-vidhald
  // native 22:46:13.893Z SHA258c71ad29a5043a8119d37eeecbb7908530f551a4a506e8c07c06f30fed9b77
  // and former municipal whole pool footprint listing hot tub, showers,
  // toilets and wardrobes as historical 2013 scope:
  // https://www.akureyri.is/swimming-pool native 22:46:14.325Z
  // SHA88aebc4526ed5814d31733cf014a1e54cb98e8f95481611b9cba9fe8753b0419.
  {
    sectionId:"is-sundlaugin-i-grimsey",
    destination:["Sundlaugin í Grímsey","","6000","Sundlaugin í Grímsey","Vallargötu, 611 Grímsey","indoor",false],
    website:"https://www.akureyri.is/grimsey/afthreying/sundlaug",
    url:"https://www.akureyri.is/grimsey-en/services/gym",
    checkedAt:"2027-01-01T22:46:11.802Z",digest:"236a86d29b9ba37cefdf5b04e64e9963d5e15eb6b8afef2d14c1c206d80ce22b",
    poolNames:["12,5 m innilaug"],scopedPhysical118:true,validTo,until,
    prior:{gym:{available:null,source:{url:"https://www.akureyri.is/ithrottir/sundlaugar/sundlaugin-i-grimsey",checkedAt:"2026-12-08T00:00:00.000Z"}}},absent:["gym"],
    amenities:{gym:"The gym at the Múli community center in Grímsey"},
    amenityGuidance:{gym:"Enginn sérstakur líkamsræktarsalur er hluti af almennri sundlaugaraðstöðu við Vallargötu í Grímsey. Akureyrarbær tilgreinir sérstaka líkamsræktarstöð í félagsheimilinu Múla sunnarlega í þorpinu, þar sem eru m.a. þrek- og styrktartæki. Þetta segir ekkert um opnun, verð eða aðgengi Múla."},
  },

  // 127 municipality explicitly distinguishes the little sports hall
  // in the pool building from privately operated fitness gyms in town.
  // https://lifid.isafjordur.is/is/hreyfing-utivist/hreyfing/likamsraektarstodvar
  // native 2027-01-01 22:48:05.041Z SHA2c356a080b9e9b5a91d5cbbd74728102881151be8073466c5d5e63a65f0d01d8
  // names Stöðin gym Sindragata 2 and rehab Eyrargata 2. Current independent
  // gym owner https://stodinheilsuraekt.is/um-okkur/ native 22:48:07.431Z
  // SHA98bdf27d0742ca2a2ae1058d868722b27d1065aed96500a738c7fb416c9fc785;
  // regional facility identity Austurvegur 9 and small sports hall
  // https://www.westfjords.is/is/upplifun/afthreying/sundlaugar/sundholl-isafjardar
  // native 22:48:07.748Z SHA62832e13fe9d4621981e77006617ef60a73e0dd8d7c6c7ea5a5b62f78a72e4fb.
  {
    sectionId:"is-sundholl-isafjardar",
    destination:["Sundhöll Ísafjarðar","","4200","Sundhöll Ísafjarðar","Austurvegi 9, 400 Ísafirði","indoor",false],
    website:"https://www.isafjardarbaer.is/is/menning-og-ithrottir/ithrottir/sundlaugar",
    url:"https://www.isafjardarbaer.is/is/menning-og-ithrottir/ithrottir/ithrottir-og-adstada/ithrottir-og-adstada-i-isafjardarbae",
    checkedAt:"2027-01-01T22:48:04.511Z",digest:"c288e3697f41af19ae96c6dc9047803b5b37f4a329af4c8762b7a7ae23449c58",
    poolNames:["Sundlaug"],scopedPhysical118:true,validTo,until,
    prior:{gym:{available:null,source:{url:"https://www.isafjardarbaer.is/is/menning-og-ithrottir/ithrottir/sundlaugar",checkedAt:"2026-12-10T21:30:00.000Z"}}},absent:["gym"],
    amenities:{gym:"Á þessum þremur stöðum (Suðureyri, Flateyri og Þingeyri) rekur Ísafjarðarbær líkamsræktarsali, en á Ísafirði er slík aðstaða í einkarekstri."},
    amenityGuidance:{gym:"Í Sundhöll Ísafjarðar á Austurvegi 9 er lítill íþróttasalur, en ekki sérstök líkamsræktarstöð almennings í sundlauginni. Ísafjarðarbær greinir frá að líkamsræktarstöðvar á Ísafirði séu í einkarekstri; Stöðin er á Sindragötu 2 og endurhæfingaraðstaða á Eyrargötu 2. Þetta segir ekkert um tækjabúnað eða aðgang að íþróttasalnum."},
  },
  // 127 original complete built architect scope and independent structural/
  // MEP/pool contractor with exact current 2026 pool identity, no current
  // expansion reflected. Prior count of two Jacuzzis differs from newer
  // singular description; do not change counts, temperature or sauna.
  // https://verkis.is/verkefni/byggingar/sundlaug-hofsosi/ native 22:49:10.587Z
  // SHAb3401b72500e078ba22ffca5842f934b6ab49bcf2865ba3fbec021997f12e115.
  // https://laug.is/laug/sundlaugin-hofsosi native 22:49:10.777Z
  // SHAb94e70d1c16290fc6d6deacd0f0b757450b858bf9e7ab6500ad3e412f3a8df83
  // names the same facility and conventional changing rooms, while nearby
  // tourism/food/accommodation facilities are elsewhere in the village.
  {
    sectionId:"is-sundlaugin-hofsosi",
    destination:["Sundlaugin Hofsósi","","5716","Sundlaugin Hofsósi","Suðurbraut, 565 Hofsósi","outdoor",false],
    website:"https://www.skagafjordur.is/is/thjonusta/ithrottir-og-utivera/sundlaugar",
    url:"https://www.basalt.is/projects/swimmingpool-hofsos",
    checkedAt:"2027-01-01T22:49:10.036Z",digest:"b05f1b5671bbcb6f92f669b8a9b744f41eefa556db51a8d70f498bb264ee3abe",
    poolNames:["Útilaug"],scopedPhysical118:true,validTo,until,prior:{gym:blank},absent:["gym"],
    amenities:{gym:"The building complex includes changing facilities, a swimming pool, and two jacuzzis."},
    amenityGuidance:{gym:"Afmarkað sundlaugarmannvirki á Hofsósi er hannað sem útilaug með pottum og búningsaðstöðu, ekki sérstök líkamsræktarstöð. Núverandi lýsing staðfestir sömu almennu baðaðstöðu; þetta á aðeins við sundlaugina, ekki aðra afþreyingu eða þjónustu í þorpinu."},
  },
  // 127 current operator hotel rooms, restaurant, event hall and separate
  // pool. Original school gymnasium repurposed for events, current named
  // pool bathing footprint separately established by proprietor's complete
  // natural-pool receipt (reviewed 2026-12-30), not entire hotel.
  // Independent firsthand https://guidetoiceland.is/connect-with-locals/regina/laugarholl-at-strandir-in-the-westfjords-of-iceland-what-a-magical-place-sorcery-galore
  // native 22:49:59.191Z SHAbd8dbcddfc76f308dff49e934426fb43859b3e6052026a7f53f871ca21e04213;
  // independent municipality https://www.drangsnes.is/gvendarlaug-hins-goda
  // native 22:50:00.773Z SHA6ed2283695dfddcfcad5d0f88bdd25e0044b02b12fe443de381a0c722e1aa3e7.
  {
    sectionId:"is-gvendarlaug",
    destination:["Gvendarlaug í Bjarnarfirði","","4902","Gvendarlaug í Bjarnarfirði","Bjarnarfirði, 510 Hólmavík","outdoor",false],
    website:"https://laugarholl.is/is/sundlaug",url:"https://laugarholl.is/laugarholl",
    checkedAt:"2027-01-01T22:49:58.772Z",digest:"007d73d35cb4d5f9370e88ac135e918134ea9ec2314554217d050af4cb2249df",
    poolNames:["25 m laug","Náttúrulaug og vaðlaug fyrir börn"],scopedPhysical118:true,validTo,until,
    prior:{gym:{available:null,source:{url:"https://laugarholl.is/is/sundlaug",checkedAt:"2026-12-10T21:30:00.000Z"}}},absent:["gym"],
    amenities:{gym:"Laugarhóll offers a multipurpose hall"},
    amenityGuidance:{gym:"Almenna baðsvæðið Gvendarlaug í Bjarnarfirði er sundlaug með jarðhitapottum og búningsaðstöðu, ekki sérstök líkamsræktarstöð. Fyrrum íþróttasalur gamla skólans er í hótelinu og hefur verið nýttur sem fjölnota viðburðasalur. Þetta á aðeins við baðsvæðið, ekki aðstöðu hótelsins, gönguferðir eða aðra þjónustu."},
  },

  // 127 independent whole physical scope corroborates current owner
  // greenhouse pool and outdoor separate natural/constructed soaking pots.
  // https://www.heyiceland.is/accommodation/detail/687/heydalur native
  // 22:54:09.291Z SHA2efeda417b752f9fd15f7e5cd1f7b499adf12d4581b2e00b7aeaeb97beb4ca03
  // identifies former barn greenhouse housing small pool and hot tub plus
  // named outdoor stone tubs; no numeric count changes (sources differ).
  // Independent firsthand proprietor interview/conversion account
  // https://grapevine.is/travel/pools-hot-springs/2019/07/12/the-secret-greenhouse-a-hidden-bathing-paradise-at-heydalur/
  // native 22:54:09.498Z SHA2f7b214e1965f1ec623c63b9c1532468848eb98f10d244969b7d75a469cfd2c1.
  // Regional DMO names separate restaurant barn and campground, exact
  // greenhouse and outdoor bathing footprint:
  // https://www.westfjords.is/en/service/hotel-heydalur native
  // 22:54:09.970Z SHA9b8948762b101cb2da374bb2f6b0af7e90674148251d1fee7111e204528d296b.
  {
    sectionId:"is-heydalur",
    destination:["Heydalur","","4803","Heydalur","Mjóafirði, 401 Ísafirði (dreifbýli)","mixed",false],
    website:"https://www.heydalur.is/",url:"https://www.heydalur.is/en/activities",
    checkedAt:"2027-01-01T22:54:07.690Z",digest:"674f2263e692a169aca268fb9c535e655dfe24aa1f39d200aadcf089f14350f2",
    poolNames:["Sundlaug í gróðurhúsi","Galtarhryggslaug (náttúrulaug)"],scopedPhysical118:true,validTo,until,
    prior:{gym:{available:null,source:{url:"https://heydalur.is/is/activities",checkedAt:"2026-12-10T21:30:00.000Z"}},divingTower:undefined},absent:["gym","divingTower"],
    amenities:{gym:"The swimming pool in the greenhouse",divingTower:"The swimming pool in the greenhouse"},
    amenityGuidance:{gym:"Afmarkað baðsvæði Heydals er sundlaug í gróðurhúsi og heitar laugar og pottar utandyra, ekki sérstök líkamsræktarstöð. Gisting, veitingar, hestaferðir og önnur útivist eru aðskildar; þetta á aðeins við baðsvæðið.",divingTower:"Í núverandi sundlaugar- og baðaðstöðu Heydals er lítil sundlaug í gróðurhúsi og heitar laugar og pottar utandyra. Enginn sérstakur fastur stökkturn eða stökkpallur er hluti af þessari baðaðstöðu. Þetta segir ekkert um öryggi við sund eða köfun, eða um náttúrulegt vatn utan baðsvæðisins."},
  },

  // 127 Hraunsnef new completed 2025 standalone bath beside hotel
  // restaurant, not former hotel tubs. Onsite proprietor construction
  // account https://saltylava.de/neues-geothermalbad-in-westisland-an-der-ringstrasse-hraunsnef-natturuboed-eroeffnet-mitte-august/
  // native 22:56:19.913Z SHAe978d8fbff4327d2b93588be272cca4b696de5f268d5267dc7dc816b4d2a0b98.
  // Independent contemporary exact plan hot/cold/shallow/sauna/changing
  // and reception https://www.icelandreview.com/news/icelandic-hotel-marks-20-years-with-new-outdoor-spa/
  // native 22:56:21.429Z SHA68d4875bd41587e3ac5dde8ee3e9e6e1ea062c6c5ebb0ab0ffb170391d8dd900.
  // Independent post-opening Oct2026 actual visitor account
  // https://islandsmjoll.is/blogs/news/hraunsnef native 22:56:20.418Z
  // SHA5b8f9d1e4e8c23407d6394ec31292bb21ccb7e3736ec770b4a66178408e675ff
  // plus current complete installed bath footprint below. Current owner's
  // winter closure and all other independent fields unchanged.
  {
    sectionId:"is-hraunsnef-natturubod",
    destination:["Hraunsnef Náttúruböð","Hraunsnef Sveitahótel","3609","Hraunsnef Náttúruböð","Hraunsnef, 311 Borgarnes","outdoor",false],
    website:"https://www.hraunsnef.is/nature-baths",url:"https://www.fartravel.is/iceland/attractions/hraunsnef",
    checkedAt:"2027-01-01T22:56:18.501Z",digest:"570c05df92491ee60eee41ddceca92cfe84b862db6ee7babd7763c51357a7a0d",
    poolNames:["Heit náttúrulaug","Kaldur pottur"],scopedPhysical118:true,validTo,until,
    prior:{gym:blank,divingTower:undefined},absent:["gym","divingTower"],
    amenities:{gym:"a hot geothermal pool, a cold tub, a shallow wading area, a sauna and new changing rooms with showers and a reception",divingTower:"a hot geothermal pool, a cold tub, a shallow wading area, a sauna and new changing rooms with showers and a reception"},
    amenityGuidance:{gym:"Afmörkuð náttúruböð á Hraunsnefi voru byggð 2025 með jarðhitabaði, köldu keri, grunnu baðsvæði, sánu og móttöku- og búningsaðstöðu, ekki sérstakri líkamsræktarstöð. Hótel, veitingastaður, bú og önnur útivist eru aðskilin; þetta segir ekkert um opnun.",divingTower:"Í núverandi afmörkuðum náttúruböðum Hraunsnefs eru heitt jarðhitabað, kalt ker og grunnt baðsvæði. Enginn sérstakur fastur stökkturn eða stökkpallur er hluti af þessari baðaðstöðu. Þetta segir ekkert um öryggi við sund eða köfun eða um aðra aðstöðu utan baðsvæðisins."},
  },

  // 127 Grettislaug and Jarlslaug on Reykjaströnd, not Reykhólar.
  // Current native regional operator entry identifies two natural hot
  // pots, separate café/guesthouse/camping at Reykir:
  // https://www.northiceland.is/en/food-accommodation/camping/camping/reykir-reykjastrond-guesthouse
  // 22:59:34.481Z SHA874a25ff46201b3cfe82e9ac406772a538e17e37456509bf6e20f02a19922b81.
  // Current independent historical site verification Sep2026 explicitly
  // confirms 1992 rebuilt stone basin:
  // https://www.islandihnotskurn.is/place/grettislaug native 22:59:47.079Z
  // SHA43dbb24af80aad76b69210f71d499167d33a30683f86b2e4901221d8efa0f9a8.
  // Independent current contextual source https://amazingiceland.is/destination/grettislaug-at-reykir/
  // 22:59:35.077Z SHAb36fa3ec18bc6f3d8d2b347424364bc871ed4be6164c4168c479d4d36a269332.
  // Shower/changing detail conflicting and ongoing work possible; short
  // Mar31 review. No claims about those facilities or operation/safety.
  {
    sectionId:"is-grettislaug-reykjastrond",
    destination:["Grettislaug og Jarlslaug á Reykjaströnd","Grettis Café","5716","Grettislaug og Jarlslaug á Reykjaströnd","Reykir, Reykjaströnd, 551 Sauðárkrókur","outdoor",false],
    website:"https://www.northiceland.is/en/experiences/bathing-wellness/geothermal-baths/reykir-reykjastrond-guesthouse",
    url:"https://www.gocampers.is/nature/hot-springs/grettislaug-geothermal-pool/",
    checkedAt:"2027-01-01T22:59:32.678Z",digest:"a0f10c7c286a2cf3ee4c23166f80b801b4b806354a93d3bc2966a92794b67112",
    poolNames:["Grettislaug","Jarlslaug"],scopedPhysical118:true,validTo:"2027-03-31",until:"2027-04-01T00:00:00Z",
    prior:{gym:blank,divingTower:undefined},absent:["gym","divingTower"],
    amenities:{gym:"no showers or extra spa facilities",divingTower:"no showers or extra spa facilities"},
    amenityGuidance:{gym:"Við afmarkaða baðstaðinn Grettislaug og Jarlslaug á Reykjaströnd eru tvær litlar hlaðnar heitar setlaugar við sjóinn, ekki sérstök líkamsræktarstöð. Kaffihús, gisting og tjaldstæði eru sérstök þjónusta á Reykjum. Þetta segir ekkert um opnun eða búnings- og sturtuaðstöðu.",divingTower:"Grettislaug og Jarlslaug á Reykjaströnd eru tvær litlar hlaðnar heitar setlaugar við sjóinn. Enginn sérstakur fastur stökkturn eða stökkpallur er hluti af þessu afmarkaða baðsvæði; þetta segir ekkert um öryggi við sund eða köfun, eða um náttúrulegt vatn utan baðsvæðisins."},
  },


  // 127 Illugastaðir: owner construction history records the complete fenced
  // bath complex built in 1988, with hot pots, changing and steam bath.
  // Current owner bath inventory https://www.illugastadir.is/sundlaugin
  // 2027-01-01 23:16:36.491Z SHA064eb4b8e56be6c0942ab10f0c4018d16ac8674800a988af7932fd7d2c7fbd0b
  // confirms the outdoor pool, two hot pots and cold pot. Owner separate
  // event hall kitchen/banqueting premises with Sep2026 refurbishment:
  // https://www.illugastadir.is/tleiga-%C3%A1-sal
  // 23:16:36.606Z SHA11d3b1b07ecfd420bf06ba0298406b8846e72059ef96e0b0eb0e3ad90f27d753.
  // Current municipality independently identifies small pool/two hot pots:
  // https://www.thingeyjarsveit.is/is/thjonusta/stofnanir/sundlaugar-og-ithrottahus
  // 23:16:36.921Z SHA889c23b605597c38f6e7a66cfaeaa16609bd749c675034715df34e3d5aa47602.
  // Co-owner confirms same bath separately from accommodation:
  // https://www.fvsa.is/is/orlofsmal/orlofshus/orlofshus/illugastadir-nr-19
  // 23:16:37.279Z SHA827f136c3e21ba9ae428d9be333b1b19b413de4897efb91f4066b8ebbd88456a.
  {
    sectionId:"is-illugastadir",
    destination:["Illugastaðir","","6613","Illugastaðir","Illugastöðum, 607 Akureyri (dreifbýli)","outdoor",false],
    website:"https://www.illugastadir.is/sundlaugin",
    url:"https://www.illugastadir.is/sagan",
    checkedAt:"2027-01-01T23:16:36.558Z",digest:"05b43e13c0ed141975dd4c2d87d843f0464a2c6b44bdf38d6c6db9f40187d180",
    poolNames:["Útilaug"],scopedPhysical118:true,validTo,until,
    prior:{gym:{available:null,source:{url:"https://www.illugastadir.is/sundlaugin",checkedAt:"2026-12-10T21:30:00.000Z"}}},
    absent:["gym"],amenities:{gym:"sundlagar og tilheyrandi mannvirkja"},
    amenityGuidance:{gym:"Afmarkaða sundlaugarsvæðið á Illugastöðum er með útilaug, heitum og köldum potti og búningsaðstöðu, ekki sérstakri líkamsræktarstöð. Þetta á aðeins við um sundlaugarsvæðið, ekki orlofshúsin, samkomusal eða aðra þjónustu á staðnum. Opnun sumarsins 2027 er ekki staðfest."},
  },


  // 128 Hlaðir: current operator direct aquatic inventory confirmed in 119
  // https://www.hladirsund.is/ at 2027-01-01 20:04:28.236Z
  // SHA d7cc80e083b232dacb896ebf50c62432af7421dbccd7abc727119454783a9055.
  // Current camping partner https://utilegukortid.is/tjaldsvaedid-ad-hlodum/
  // 23:19:19.891Z SHA7662ca125861814e10c6fb6685abcd10f6f1be054d8e17a0cd98eca13fd761dd
  // distinguishes camping service and community building from the pool.
  // Independent full site https://www.islandihnotskurn.is/place/sundlaug-hladir
  // 23:19:20.483Z SHAbb8d4d601c20f34af7b31ed0dcaaa55bccb882678efc8668f79d0ecc324d2a21
  // and regional tourism https://www.west.is/is/thjonusta/sundlaugar/hladir-sundlaug
  // 23:19:20.784Z SHAd8a46c8b767913b7b3469dcacfe4071cc7982ef410e30cf9c401b7c8dcaba8c6
  // describe bath east of community hall with changing and steam facilities
  // in basement/outdoor. Only exact ordinary pool, not community building.
  {
    sectionId:"is-sundlaugin-hlodum",
    destination:["Sundlaugin Hlöðum","","3511","Sundlaugin Hlöðum","Hlöðum, 301 Akranesi (dreifbýli)","outdoor",false],
    website:"https://www.hvalfjardarsveit.is/is/thjonusta/ithrottir-og-tomstundamal/sundlaugin-ad-hlodum",
    url:"https://www.islandihnotskurn.is/place/sundlaug-hladir",
    checkedAt:"2027-01-01T23:19:20.483Z",digest:"bb8d4d601c20f34af7b31ed0dcaaa55bccb882678efc8668f79d0ecc324d2a21",
    poolNames:["Sundlaug","Vaðlaug"],scopedPhysical118:true,validTo,until,
    prior:{gym:blank},absent:["gym"],amenities:{gym:"Sundlaugin er austan við félagsheimilið Hlaðir"},
    amenityGuidance:{gym:"Sundlaugin að Hlöðum er afmörkuð útilaug við félagsheimilið; með heitum og köldum pottum, saunu og búningsaðstöðu innan- og utandyra, en ekki sérstakri líkamsræktarstöð á baðsvæðinu. Þetta á ekki við um félagsheimilið sjálft, tjaldstæðið eða aðra útivist. Opnun sumarsins 2027 er ekki staðfest."},
  },
  // 128 Fáskrúðsfjörður: current exact municipality identifies indoor pool
  // and outdoor hot pot at Skólavegur 41:
  // https://www.fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar
  // 2027-01-01 23:20:46.143Z SHAc90b6ff7e9c2840b6798c5232ce4dc59ba43242dc7da2993892f80855b02293a.
  // Independent gym operator Leiknir names own separate sports hall at
  // Óseyri 1, with fitness room: https://leiknirfask.is/ithrottahus
  // 23:20:46.549Z SHAfb2d4a920c7618e5b886765effc508ca2488f3f79b852599ffca0016221f28a8.
  // Own gym service https://leiknirfask.is/taekjasalur
  // 23:20:46.713Z SHAc5ef59517724dbc8f7fcca2e0136f428ce340f1fee3e434d1aeccd0c0bb44f9a.
  // Current municipal partner Janus specifically trains at the sports hall:
  // https://www.janusheilsuefling.is/heilsuefling/faskrudsfjordur
  // 23:20:47.001Z SHA6726e7e8df0f78dcb90c4f2469a3fe9da07b607c45889ad53a3c93a61a5875cc.
  // Club history https://leiknirfask.is/sundlaug 23:20:47.186Z
  // SHA7deae3a1a1898fcedb1a015b015f23813ce8618932be6e5ad8dec36ad6c89bf3
  // confirms distinct original 1947 pool building still standing.
  {
    sectionId:"is-sundlaugin-faskrudsfirdi",
    destination:["Sundlaugin Fáskrúðsfirði","","7300","Sundlaugin Fáskrúðsfirði","Skólavegur 41, 750 Fáskrúðsfjörður","indoor",false],
    website:"https://www.fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar#accordion-sundlaug-faskrudsfjardar",
    url:"https://leiknirfask.is/ithrottahus",
    checkedAt:"2027-01-01T23:20:46.549Z",digest:"fb2d4a920c7618e5b886765effc508ca2488f3f79b852599ffca0016221f28a8",
    poolNames:["Innilaug"],scopedPhysical118:true,validTo,until,
    prior:{gym:{available:null,source:{url:"https://www.fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar",checkedAt:"2026-12-10T21:30:00Z"}}},
    absent:["gym"],amenities:{gym:"Líkamsræktarstöð er í íþróttahúsinu"},
    amenityGuidance:{gym:"Gamla innilaugin á Skólavegi 41 á Fáskrúðsfirði er með heitum útipotti, ekki sérstakri líkamsræktarstöð í sundlaug­arhúsinu. Líkamsrækt Leiknis er í aðskildu íþróttahúsi við Óseyri 1. Ekki er fullyrt um opnun eða gjald í þeirri stöð."},
  },


  // 128 Lappo private Hamnbastu 1–2: exact current owner explicitly
  // locates the small sauna-and-terrace product in the service building,
  // apart from the public shore saunas 3–4; whole harbor utilities list and
  // adjacent restaurant explicitly separate. Independent current DMO
  // https://book.visitaland.com/lappo-gasthamn
  // 2027-01-01 23:24:40.195Z SHA917c61c96baa079461f8e5b79ad390a3f7ae3766f222161030fb239d69b6edfd.
  // Official Brändö municipal 2024 visitor inventory p6
  // https://www.brando.ax/wp-content/uploads/2024/05/Brando-webb-24-NY_compressed.pdf
  // 23:24:46.350Z SHAcc11543f475f0d73794ec47971a0c7838780fece0f57732421dbdd76cd6f1c38
  // confirms exact servicehouse with saunas. Separate owner restaurant
  // https://www.lappo.ax/restaurang-galeasen/ 23:24:42.171Z
  // SHAbb7af8b098467f7aff87c4c667e25b06575ca546ab35528341412ca5fc7e3802.
  // No transfer to separate numbered strandbastu or harbor/sea activities.
  {
    facilityId:"ax-lappo-gasthamn",
    sectionId:"ax-lappo-gasthamn-hamnbastu",
    destination:["Lappo gästhamn – bastur","Lappo Gästhamn","035","Hamnbastur – privat bokning","Lappo gästhamn, 22840 Lappo","mixed",true],
    website:"https://www.lappo.ax/gasthamn/",url:"https://www.lappo.ax/gasthamn/",
    checkedAt:"2027-01-01T23:24:39.632Z",digest:"ead9c66d3957f1260b3ece80a40fe77d1e6011e42f6c4c9852ee8fc560ebdf11",
    poolNames:[],scopedPhysical118:true,validTo,until,
    prior:{gym:blank,hotTub:blank,cafe:undefined},absent:["gym","hotTub","cafe"],
    amenities:{gym:"Hamnbasturna (Bastu 1-2) hittar ni i hamnens servicehus.",hotTub:"Basturna är hemtrevliga med en egen liten terass",cafe:"Vi betjänar i Restaurang Galeasen."},
    amenityGuidance:{
      gym:"Den privat bokade hamnbastun (bastu 1–2) i Lappos servicehus är en liten bastu med egen terrass, utan särskilt gym. Uppgiften avser endast denna bastuprodukt, inte strandbasturna eller hamnområdets övriga möjligheter.",
      hotTub:"Den privat bokade hamnbastun (bastu 1–2) har bastu och egen terrass, men ingen separat uppvärmd badtunna inom denna bastuprodukt. Ingen uppgift om havsbad eller andra delar av hamnen.",
      cafe:"Galeasen är en separat närliggande restaurang där även hamnkontoret finns. Ingen särskild kaféservering i den privat bokade hamnbastun (bastu 1–2). Detta säger inget om serveringens säsongsöppettider eller strandbasturna.",
    },
  },
  // 128 Gröna Udden: current owner explicitly two dedicated rented log
  // sauna buildings, changing and shower inside, shared pier and sea dip.
  // Independent regional current exact isolated pier corroboration
  // https://visitaland.com/upplev/koppla-av/bada-och-ma-bra/
  // 2027-01-01 23:25:56.899Z SHA39c78e9f618ad216172a273bce03c2a3eb3dedee0b133ae9a8291193fd5c8eb6.
  // Owner FAQ distinguishes campground café/minigolf/natural swimming:
  // https://www.gronaudden.com/info/vanliga-fragor 23:25:56.369Z
  // SHAa9c00c0b1f5f67bfb7261727a228af704b4259d8fb5af61edcd8e12ba08de3d4.
  // Tourism booking partner native exact-text matches insufficient; not
  // relied on. Preserve all independent campground facts.
  {
    sectionId:"ax-grona-udden-strandbastu",
    destination:["Gröna Udden – strandbastur","Gröna Uddens Camping","478","Gröna Udden – strandbastur","Östernäsvägen 1 A, 22100 Mariehamn","mixed",true],
    website:"https://www.gronaudden.com/aktiviteter/strandbastu",
    url:"https://visitaland.com/upplev/koppla-av/bada-och-ma-bra/",
    checkedAt:"2027-01-01T23:25:56.899Z",digest:"39c78e9f618ad216172a273bce03c2a3eb3dedee0b133ae9a8291193fd5c8eb6",
    poolNames:[],scopedPhysical118:true,validTo,until,
    prior:{gym:blank,hotTub:blank},absent:["gym","hotTub"],
    amenities:{gym:"Bastun omges av en stor egen brygga",hotTub:"ostört belägen ute på en pir från stranden"},
    amenityGuidance:{gym:"Gröna Uddens två privat bokade strandbastubyggnader på den egna bryggan har bastu, ombyte och dusch, inte särskild träningslokal. Detta gäller bara bastubyggnaderna med brygga, inte campingens övriga aktiviteter.",hotTub:"Gröna Uddens strandbastur erbjuder naturliga bad i havet från bryggan, men ingen separat uppvärmd badtunna inom den privat bokade bastuprodukten. Inga uppgifter om badsäkerhet, vattentemperatur eller annan badanläggning."},
  },


  // 128 Adlon: dedicated current hotel wet department, two saunas,
  // one ordinary indoor pool and lounge, with independent current
  // travel-partner room inventory and exact address corroboration.
  // Swedish owner https://www.alandhotels.fi/sv/hotell-adlon/bastu-pool
  // 2027-01-01 23:28:23.980Z SHA20335e9985a33e3eec8f59ecaee2e52f8405a9f1794cfc78fa691ddb998fc0c3.
  // Independent room description https://www.imt.fi/maarianhamina/hotellit/hotelli-adlon/
  // 23:28:24.846Z SHAad29f81916cd5976d91dc97add5d8b13779aa0f5575dc8a98d3e404207cae009
  // names exact two saunas, one pool, lounge and separate named pizzeria.
  // Its address differs; no transfer. Two exact current partners confirm
  // Hamngatan 11 and named hotel/wet products:
  // https://book.visitaland.com/en/hotel-adlon 23:28:24.971Z
  // SHA6874eda0cf239d10ab552fe4f8cde2b69c8a65d0b6cd4d49c7d79607ca4a286c
  // https://destination.eckerolinjen.se/sv/hotell-adlon 23:28:25.107Z
  // SHA48e3b3fda8646ab8977bdb229e299ae812e50b5a27159ff98d03bab83b88b197.
  {
    sectionId:"ax-hotell-adlon",
    destination:["Hotell Adlon – bastu och pool","Ålandhotels","478","Hotell Adlon – bastu och pool","Hamngatan 11, 22100 Mariehamn","indoor",true],
    website:"https://www.alandhotels.fi/sv/hotell-adlon/bastu-pool",
    url:"https://www.alandhotels.fi/en/hotel-adlon/sauna-pool",
    checkedAt:"2027-01-01T23:28:24.046Z",digest:"72cfceffca69be4f6d28a104cb41739479d1b274bbc9720b6e85e825d589c041",
    poolNames:["Inomhuspool"],scopedPhysical118:true,validTo,until,
    prior:{gym:blank,hotTub:blank},absent:["gym","hotTub"],
    amenities:{gym:"two saunas and lounge area",hotTub:"swimming in the pool"},
    amenityGuidance:{gym:"Hotell Adlons avgränsade bastu- och poolavdelning har två bastur, en inomhuspool och lounge, inte ett särskilt gym inom denna avdelning. Detta gäller inte hotellets övriga lokaler eller aktiviteter.",hotTub:"Bastu- och poolavdelningen på Hotell Adlon har två bastur, en ordinarie inomhuspool och lounge, ingen separat uppvärmd badtunna. Dagsbesök ska bokas; uppgiften är inte en garanti om tillgång eller öppettider."},
  },
  // 130 Adlon: preserve the original 128 independent current complete
  // room inventory and receipt. Operator's own exact public photograph
  // ("Adlons pool", filename b_89I1529.jpg on Swedish owner page above)
  // was actually decoded and visually inspected at 2027-01-02T00:31:17.772Z
  // (640 x 400): one rectangular pool, low ceiling, principal walls
  // and ordinary entry steps/handrails; no fixed diving structure.
  // This is the named wet department only, not a safety assertion.
  {
    sectionId:"ax-hotell-adlon",
    destination:["Hotell Adlon – bastu och pool","Ålandhotels","478","Hotell Adlon – bastu och pool","Hamngatan 11, 22100 Mariehamn","indoor",true],
    website:"https://www.alandhotels.fi/sv/hotell-adlon/bastu-pool",
    url:"https://www.alandhotels.fi/en/hotel-adlon/sauna-pool",
    checkedAt:"2027-01-01T23:28:24.046Z",digest:"72cfceffca69be4f6d28a104cb41739479d1b274bbc9720b6e85e825d589c041",
    poolNames:["Inomhuspool"],scopedPhysical118:true,validTo,until,
    prior:{divingTower:undefined},absent:["divingTower"],
    amenities:{divingTower:"swimming in the pool"},
    amenityGuidance:{divingTower:"Den avgränsade bastu- och poolavdelningen på Hotell Adlon har en inomhuspool. Operatörens bild av den aktuella bassänghallen och oberoende fullständig lokalinventering visar ingen fast hopplattform eller särskilt hopptorn i denna bassänghall. Detta är inte ett besked om bad- eller dyksäkerhet, andra anläggningar eller tillgång vid ett visst besök."},
  },
  // 128 Savoy: operator dedicated pool/sauna/Gillestugan, independently
  // Viking Line current exact whole named wet department:
  // https://www.vikingline.se/destinationer/aland/hotell/hotell-savoy/
  // 2027-01-01 23:28:25.361Z SHA0575d75d62a15c5ca9d449581556150a76ee55aa231b411f3cbdb3a1bc834899
  // names one sauna, pool, lounge and exact address Nygatan 12;
  // old 2026 hours not transferred. Current Swedish owner
  // https://www.alandhotels.fi/sv/hotell-savoy/bastu-pool 23:28:25.144Z
  // SHAd66568a1de16f677483694058af9cd5a8e975a7df10889a9a1dffd11a4babc93
  // and current independent DMO https://book.visitaland.com/en/hotel-savoy
  // 23:28:25.450Z SHA8dd3c54235c7f5f67232fab949fb13636a457085b38781c25cb12e177bbfd229.
  {
    sectionId:"ax-hotell-savoy",
    destination:["Hotell Savoy – bastu och pool","Ålandhotels","478","Hotell Savoy – bastu och pool","Nygatan 12, 22100 Mariehamn","indoor",true],
    website:"https://www.alandhotels.fi/sv/hotell-savoy/bastu-pool",
    url:"https://www.alandhotels.fi/en/hotel-savoy/sauna-pool",
    checkedAt:"2027-01-01T23:28:25.177Z",digest:"3e0a7be5c8213eb4e82316b50e3247f1a20c035ec769b0e98a3c17373db9d8e2",
    poolNames:["Inomhuspool"],scopedPhysical118:true,validTo,until,
    prior:{gym:blank,hotTub:blank},absent:["gym","hotTub"],
    amenities:{gym:"Then relax in the lounge we call Gillestugan.",hotTub:"cooling dip in the pool"},
    amenityGuidance:{gym:"Hotell Savoys avgränsade bastu- och poolavdelning består av bastu, en inomhuspool och loungen Gillestugan, inte ett särskilt gym inom denna avdelning. Detta gäller inte andra hotell eller aktiviteter.",hotTub:"Hotell Savoys bastu- och poolavdelning har bastu och vanlig inomhuspool samt Gillestugan, ingen separat uppvärmd badtunna. Avdelningen hålls öppen endast när hotellet är bemannat. Kontrollera tillgång vid bokning; uppgiften överförs inte till Hotell Pommern."},
  },


  // 128 Godby: current exactly complete operator list
  // https://www.idrottscenter.com/simhall/ 2027-01-01 23:32:18.634Z
  // SHAfd9634cf8b731150c0dd99d936219730b16c683af5c3d545dd83e831ae2c1734
  // specifies motions-, therapy- and children's basins (2004 complex).
  // Independent active official LIPAS type3110 Godbyn uimahalli, city60,
  // Bärvägen 5, event 2024-09-11, exact three typed installed basins:
  // https://api.lipas.fi/v2/sports-sites/505793 23:31:55.799Z
  // SHA5e69eeb8a52dbde55e967cbeeb7fb1a139e589073eafc29553a861c335fa30a5.
  // Regional DMO independently repeats same complete named list:
  // https://visitaland.com/upplev/aktiv-utomhus/sport/
  // 23:32:19.413Z SHAe03d643ac1aad2603eae5b2bbfd012c31f3790ecf353ecc007f9ffa65d561bc2.
  // Do not import differing geometry or nominal water temperatures, do
  // not deny integrated massage or normal warm therapy pool.
  {
    sectionId:"ax-alands-idrottscenter",
    destination:["Ålands Idrottscenter","Ålands Idrottscenter","060","Ålands Idrottscenter","Bärvägen 5, 22410 Godby","indoor",false],
    website:"https://www.idrottscenter.com/simhall/",url:"https://visitaland.com/upplev/aktiv-utomhus/sport/",
    checkedAt:"2027-01-01T23:32:19.413Z",digest:"e03d643ac1aad2603eae5b2bbfd012c31f3790ecf353ecc007f9ffa65d561bc2",
    poolNames:["Motionsbassäng","Terapibassäng","Barnbassäng"],scopedPhysical118:true,validTo,until,
    prior:{hotTub:blank},absent:["hotTub"],
    amenities:{hotTub:"består av motionsbassäng, varmvatten-/terapibassäng, barnbassäng samt bastu"},
    amenityGuidance:{hotTub:"Ålands Idrottscenters ordinarie simhall i Godby omfattar motionsbassäng, varm terapibassäng och barnbassäng; den aktiva LIPAS-anläggningsposten bekräftar samma tre separata bassänger. Ingen separat uppvärmd bubbelpool eller badtunna inom denna simhall. Uppgiften avser inte eventuell integrerad vattenmassage, temperatur eller bassängernas aktuella drift."},
  },

  // 128 Folkhälsan exact current rented therapy department, complete
  // room inventory https://www.folkhalsan.fi/boka/konferens-och-moten/konferens-och-moten-i-allaktivitetshuset-i-mariehamn
  // 2027-01-01 23:36:34.774Z SHA6b40886efb93fe837a331cf4846ed9176fe77a9c9bc98fdb0b4b1d3305d79400
  // one named 6 x 13.5 m therapy basin, 31–33 C, two saunas (6/7 persons).
  // Independent public finance committee original tender inventory:
  // https://www.lagtinget.ax/dokument/finansutskottets-betankande-12002-2003-6473
  // 23:36:36.638Z SHAa6f5bb9c2973ede125319557909c7cc7510fbccac923148d7596c2674201070a
  // names one therapy basin; completed building independently described
  // by 2017 academic field study p13 https://www.diva-portal.org/smash/get/diva2%3A1105315/FULLTEXT01.pdf
  // 23:36:52.106Z SHA d74716add71752b6702e3ece392f3e15cb6d7f76d7bc876b24314e859dfcc174.
  // Current owner https://www.folkhalsan.fi/vara-verksamhetsplatser/allaktivitetshuset-i-mariehamn
  // 23:36:37.456Z SHA4b7fb9ae8aee648e2e05271e31d2ca6d8876620b87d365d999ea22b268e8480d
  // confirms existing Skeppargatan 11 pool and future NEW separate building.
  // No inference about integrated hydro equipment or other facilities.
  {
    sectionId:"ax-folkhalsans-allaktivitetshus",
    destination:["Folkhälsans Allaktivitetshus","Folkhälsan på Åland","478","Folkhälsans Allaktivitetshus","Skeppargatan 11, 22100 Mariehamn","indoor",true],
    website:"https://www.folkhalsan.fi/vara-verksamhetsplatser/allaktivitetshuset-i-mariehamn",
    url:"https://www.folkhalsan.fi/boka/traningsfaciliteter",
    checkedAt:"2027-01-01T23:36:36.078Z",digest:"47f2f55cb707d40c6f32d21e1c6857338056bbbd3eacf0af6f04bffbc946da6b",
    poolNames:["Terapibassäng"],scopedPhysical118:true,validTo,until,
    prior:{hotTub:blank},absent:["hotTub"],
    amenities:{hotTub:"terapibassäng med 31–33 °C varmt vatten för simkurser och aktiviteter, samt två bastur"},
    amenityGuidance:{hotTub:"Folkhälsans bokningsbara terapiavdelning i Allaktivitetshuset på Skeppargatan 11 har en terapibassäng på 6 × 13,5 meter och två bastur, ingen separat uppvärmd bubbelpool eller badtunna inom denna avdelning. Uppgiften avser inte eventuell integrerad vattenmassage, bassängens aktuella drift eller framtida nybyggnad."},
  },

  // 128 Majvik completed 2025 separate spa department, current owner
  // https://majvik.fi/kylpyla/ 2027-01-01 23:40:05.685Z
  // SHA8208db78ae6b0198ae07ecc5c99d45bfb36deb649685d24573f973cad000cdc0.
  // Independent installed works supplier / actual completed full pool hall
  // https://www.laattapiste.fi/referenssit/Majvik-kokous--ja-kongressihotelli/
  // 23:40:07.274Z SHA0cf677daa9dc9817adcd7979a55914911bb89d04457c7c528b9a573909650302
  // all custom submerged structures and stairs, architect whole hall.
  // Independent contemporary actual reopening reporter
  // https://www.kirkkonummensanomat.fi/majvikin-kylpyla-ja-sporttibaari-skruuvi-avattu-6.175.80225.75f740ab44
  // 23:40:07.900Z SHA63d3b5eb91af12ad57dfbf6e5c5df4c2cf3bd063e6cd34e835c0c35e873c67b4
  // names exact three pools, distinct shoreline sauna and sportsbar.
  // No inference about depths/jumping safety, current maintenance or
  // other hotel/shoreline premises. Exact fixed platform only.
  {
    sectionId:"fi-majvik-pools-sauna",
    destination:["Majvik Pools & Sauna","Majvik","257","Majvik Pools & Sauna","Majvikintie 1, 02440 Luoma","indoor",false],
    website:"https://majvik.fi/en/spa/",url:"https://www.visitespoo.fi/tuotteet/majvikin-kylpyla",
    checkedAt:"2027-01-01T23:40:08.292Z",digest:"ec47a082e7bb5da3e00a36196410e80d3640129a67d5387007a10dd094242f2a",
    poolNames:["Uima-allas","Poreallas","Kylmäallas"],scopedPhysical118:true,validTo,until,
    prior:{divingTower:undefined},absent:["divingTower"],
    amenities:{divingTower:"suuren uima-altaan, kuplivan porealtaan ja virkistävän kylmäaltaan"},
    amenityGuidance:{divingTower:"Majvikin vuonna 2025 uudistetussa kylpyläosastossa on uima-allas, poreallas ja kylmäallas; toteutuneen allasosaston rakennus- ja tilakuvauksissa ei ole erillistä kiinteää hyppytornia. Tieto koskee vain tätä kylpyläosastoa, ei rantasaunoja tai muita hotellin alueita, eikä se ole ohje hyppäämisen turvallisuudesta tai lupaus kylpylän aukiolosta."},
  },

  // 128 Pohjanranta: complete current three named basins (2015 low
  // standalone spa hall), owner FIN exact physical list and equipment
  // https://pohjanranta.fi/palvelut/kylpyla/allasosasto/
  // 2027-01-01 23:44:09.518Z SHA4eb303fb0e603827396f3bb89b81978ac7ff780c1ba54d5a7c1192d56717c554.
  // Independent public broadcaster on actual completed opening, same
  // three basins and separate sauna/cold shower https://yle.fi/a/3-8512586
  // 23:44:10.606Z SHAca1b46e0f960745e3a3b9127f2df8981421186ed7f651b4dd734eccfdecac1a7.
  // Original design describes low separate extension and same three
  // https://yle.fi/a/3-7713141 23:44:10.837Z SHA86adad0961e358c2257be03f1244f03e0efeaabf6646e8d75688a573897de5ea.
  // Current exact DMO https://visitkemi.fi/kohde/kylpylahotelli-pohjanranta/
  // 23:44:11.095Z SHA2de3c28245f02d04555d4106a291c9316564b0db99050f0cd8c921612e65a802
  // repeats same three; small gym named by DMO but not owner, held.
  // Preserve all actual prior dimensions/nominal temps and integrated
  // massage. No river/swimming safety, availability or adjoining claim.
  {
    sectionId:"fi-pohjanrannan-kylpyla",
    destination:["Pohjanrannan kylpylä","Pohjanranta Oy","241","Pohjanrannan kylpylä","Pohjantie 23, 94400 Keminmaa","indoor",false],
    website:"https://pohjanranta.fi/palvelut/kylpyla/",url:"https://pohjanranta.fi/en/spa/pools-and-saunas/",
    checkedAt:"2027-01-01T23:44:10.057Z",digest:"39ca9170c03de1bef9b712b34293f11c90e3600328ce1e32e5406dbaf4f65904",
    poolNames:["Uima-allas","Lastenallas","Poreallas"],scopedPhysical118:true,validTo,until,
    prior:{divingTower:undefined},absent:["divingTower"],
    amenities:{divingTower:"Our spa has three swimming pools and separate dressing rooms/saunas"},
    amenityGuidance:{divingTower:"Pohjanrannan vuonna 2015 valmistuneessa matalassa kylpylärakennuksessa on kolmen altaan kokonaisuus: monitoimiallas, lastenallas ja poreallas. Toteutuneen allasosaston ja nykyisten allastietojen perusteella tähän rajattuun kylpyläosastoon ei kuulu erillistä kiinteää hyppytornia. Tämä ei koske Kemijokea tai muita lähialueen kohteita eikä ole ohje hyppäämisen turvallisuudesta."},
  },

  // 129 Onni: exact current municipality full physical sauna/pool
  // room inventory (one basic 12.5 x 5.5 m pool, integrated massage).
  // Independent actual complete building design by its architect
  // https://www.ark-sievanen.fi/vanhusten-palvelutalot-ja-muu-terveydenhuolto.html
  // 2027-01-01 23:49:00.727Z SHAc5ef3899dff9f38c44e6862ff7f83e40ec0e500e18e17650cf21304470bda8eb
  // names exact Onni therapy-department for swim instruction (2007).
  // Independent completed design review Ikäinstituutti
  // https://www.ikainstituutti.fi/hyvinvointikeskus-onni-pukkila/
  // 23:49:00.917Z SHAbb2a0c948f2e147ec0c7cd637efc817ead4581905f6dc4114ec67d62b78f0246.
  // Active exact LIPAS621847 already natively verified 11:55:38.353Z
  // SHA43f60ab9d2241b02fdf0be6bb4ddb46ff926a925ae19c8c8fa9c9aff1c3b0d6b:
  // one basin, 68.75m², 28 C. Contemporary university PDF rejected403;
  // not relied on. Existing independent dimensions/temperature/therapy
  // massage preserved; no prohibition-only or depth-only inference.
  {
    sectionId:"fi-hyvinvointikeskus-onnin-uima-allas",
    destination:["Hyvinvointikeskus Onnin uima-allas","Pukkila","616","Hyvinvointikeskus Onnin uima-allas","Onnintie 3, 07560 Pukkila","indoor",false],
    website:"https://www.pukkila.fi/hyvinvointi-ja-kulttuuri/liikuntapalvelut/vesiliikunta/",
    url:"https://www.pukkila.fi/hyvinvointikeskus-onni/palvelupiste/hyvinvointikeskus-onnin-tilojen-vuokraus/",
    checkedAt:"2027-01-01T23:49:00.351Z",digest:"5f65fa0de6f5b525bc1b39ff83b87a3242326bdd0acbe7aef3ff7dc46bf3e852",
    poolNames:["Pääallas"],scopedPhysical118:true,validTo,until,
    prior:{divingTower:undefined},absent:["divingTower"],
    amenities:{divingTower:"Allasosastossa yksi perusallas mitoiltaan 12,5 x 5,5 m"},
    amenityGuidance:{divingTower:"Onnin rajatulla sauna- ja allasosastolla on yksi 12,5 × 5,5 metrin perusallas, jonka yhteydessä on vesihierontapisteitä. Kunnan tilakuvauksen, toteutuneen terapeutisen allastilan suunnittelun ja aktiivisen LIPAS-inventaarion mukaan tähän allasosastoon ei kuulu erillistä kiinteää hyppytornia. Tämä ei koske muita rakennuksia eikä ole hyppäämisen turvallisuusohje."},
  },

  // 129: exact operating cooperative's current singular therapy pool and
  // completed 2005 building's independent municipal 2025 anniversary
  // inventory (PDF SHA39361f7993737bc37dd7fc8185e55f527e3a13e4708f6c60eab44a7767e12c9c).
  // Municipal PTV corroborates the exact same moveable-floor 29°C basin;
  // no inference from depth or class schedule and no denied campus amenities.
  {
    sectionId:"fi-monitoimikeskus-virtaalan-uima-allas",
    destination:["Monitoimikeskus Virtaalan uima-allas","Ristijärvi","697","Monitoimikeskus Virtaalan uima-allas","Koulutie 4, 88400 Ristijärvi","indoor",true],
    website:"https://www.ristijarvi.fi/matkailu-ja-vapaa-aika/retkeily-hiihto-ja-maastopyoraily/monitoimikeskus-virtaala",
    url:"https://www.virtaala.fi/palvelut/allas/",
    checkedAt:"2027-01-01T23:53:58.871Z",digest:"696e7d44338f0741b0c57b09b9f7287670dc011e7b8cfb0549a6ef7a14f574ba",
    poolNames:["Terapia- ja vesiliikunta-allas"],scopedPhysical118:true,validTo,until,
    prior:{hotTub:blank,divingTower:undefined},absent:["hotTub","divingTower"],
    amenities:{hotTub:"Terapia- ja vesiliikunta-allas",divingTower:"Terapia- ja vesiliikunta-allas"},
    amenityGuidance:{
      hotTub:"Virtaalan varattavassa allasosastossa on yksi terapia- ja vesiliikunta-allas sekä sauna. Toimijan nykyisen allaskuvauksen ja kunnan vuonna 2025 julkaistun toteutuneen rakennuskuvauksen perusteella allasosastoon ei kuulu erillistä lämmintä poreallasta. Tämä ei sulje pois terapia-altaan omia toimintoja eikä koske muita rakennuksen palveluja.",
      divingTower:"Virtaalan varattava terapia- ja vesiliikunta-allas muodostaa oman allasosastonsa. Toimijan nykyinen allaskuvaus ja kunnan toteutuneen rakennuksen tilakuvaus eivät sisällä tähän allasosastoon erillistä kiinteää hyppytornia. Tämä ei ole hyppäämisen turvallisuusohje eikä koske muuta liikuntakeskusta."
    },
  },


  // 129: same current 114 completed three-pool / service-house footprint.
  // Native current owner FAQ Jan2 00:02:32.040Z identical receipt.
  // Two independent exact current explicit no-sauna descriptions:
  // https://guidetoiceland.is/best-of-iceland/the-top-7-geothermal-spas-in-iceland
  // @00:02:33.488Z SHA8aa07ded1bcff3505adfcb22b2b0bfecd0528854ae97047f028048b19c535e84
  // https://icelandin8days.com/secret-lagoon-iceland/
  // @00:02:34.331Z SHA8169f4aa58029be0e4fcfdeca052893ed4cbf07b9fe8168b436909679771ce2f.
  // Current owner home SHA d83a3f447e1613ffb00eb3e67e41b73026145afaf9cb3afa615cccd3bbe88b93,
  // other tour terms not relied upon. Natural geothermal vapour retained.
  {
    sectionId:"is-secret-lagoon",
    destination:["Secret Lagoon","","8710","Secret Lagoon","Hvammsvegi, 845 Flúðum","outdoor",false],
    website:"https://secretlagoon.is/",url:"https://secretlagoon.is/contact-us/",
    checkedAt:"2027-01-02T00:02:32.040Z",digest:"e6e456212efcc0f4e7de72601a109c5bcf88c5578dba14f144c84e128307ea69",
    poolNames:["Main pool (Gamla Laugin, 1891, 38-40 °C)","Warm paddling pool","Cold pool"],
    scopedPhysical118:true,validTo,until,
    prior:{sauna:{available:null,source:{url:"https://secretlagoon.is/",checkedAt:"2026-12-10T22:30:00.000Z"}}},absent:["sauna"],
    amenities:{sauna:"Secret Lagoon provides indoor changing rooms with lockers and keys."},
    amenityGuidance:{sauna:"Í núverandi afmörkuðu almennu baðaðstöðunni við Gamla laugina eru jarðhitalaug, heit vaðlaug, köld laug og þjónustuhús með sturtum og skápum. Samkvæmt núverandi lýsingum er engin sérstök þurr- eða innrauð sauna í þessum baðstað. Náttúruleg gufa frá jarðhitanum er áfram hluti upplifunarinnar; þetta á ekki við nálæga gistingu eða aðra starfsemi."},
  },
  // 129: same actual 114 built 600 m² service building and 500 m²
  // bath footprint (Basalt and Verkís native receipts retained). Owner
  // currently and explicitly offers a steam room, not dry-sauna proof.
  // Separate exact explicit not-dry: https://icelandspalagoon.com/geosea-husavik/
  // @2027-01-02T00:03:12.550Z SHAb2b7b5a851dc9158e1b1914eb2ac480b6340bbd9bc496b86a3c011cfd48f3713;
  // independently firsthand https://travelynnfamily.com/geosea-husavik/
  // @00:03:13.144Z SHA8b72e02387c5973081be4f657a7bbe76c84696d3b0b52b795e13913481248550
  // confirms actual steam. The older steam-only true was retired Dec31;
  // this narrowly fills the dry/infrared filter without losing real steam.
  {
    sectionId:"is-geosea",
    destination:["GeoSea Sjóböð","","6100","GeoSea Sjóböð","Vitaslóð 1, 640 Húsavík","indoor",false],
    website:"https://www.geosea.is/",url:"https://www.geosea.is/en",
    checkedAt:"2027-01-02T00:03:12.403Z",digest:"479ad3c07da43217f199bc9abe6a82993172eb232b6b7e35ea1f6c6729ba8283",
    poolNames:["Sjóböð"],scopedPhysical118:true,validTo,until,
    prior:{sauna:{available:null,source:{url:"https://www.geosea.is/",checkedAt:"2026-12-31T11:53:05.181Z"}}},absent:["sauna"],
    amenities:{sauna:"A visit to our steam room can also help alleviate stress and calm the senses."},
    amenityGuidance:{sauna:"GeoSea býður sérstaklega gufubað (steam room). Núverandi lýsingar staðfesta að þetta er gufubað, ekki þurr sauna; engin sérstök þurr- eða innrauð sauna er hluti af þessari afmörkuðu sjóbaðsaðstöðu. Gufubaðið er áfram í boði samkvæmt rekstraraðila; þetta er ekki staðfesting á framboði við ákveðna heimsókn."},
  },
  // 129: same actual 127 completed architect and independent engineering
  // footprint as above. Two new explicit current independent sources:
  // https://www.iceland-dream.com/guide/north/hofsos-swimming-pool
  // @2027-01-02T00:03:13.276Z SHA6efc58eb5a7f3b053cba04d953038161679c06b6b7d1a318050fd2ab56795580;
  // https://www.fartravel.is/iceland/attractions/hofsos-swimming-pool
  // @00:03:13.596Z SHAad0a8cdfbaa9aa3a4de47763ed57d31326f8629c84573ad1c9e747068f285428.
  // Current Laug.is confirms traditional changing rooms (unchanged digest
  // b94e70d1... @00:03:13.774Z). No unrelated price or hot-pot count use.
  {
    sectionId:"is-sundlaugin-hofsosi",
    destination:["Sundlaugin Hofsósi","","5716","Sundlaugin Hofsósi","Suðurbraut, 565 Hofsósi","outdoor",false],
    website:"https://www.skagafjordur.is/is/thjonusta/ithrottir-og-utivera/sundlaugar",
    url:"https://www.iceland-dream.com/guide/north/hofsos-swimming-pool",
    checkedAt:"2027-01-02T00:03:13.276Z",digest:"6efc58eb5a7f3b053cba04d953038161679c06b6b7d1a318050fd2ab56795580",
    poolNames:["Útilaug"],scopedPhysical118:true,validTo,until,prior:{sauna:blank},absent:["sauna"],
    amenities:{sauna:"There is no sauna, bar or spa treatment at Hofsós."},
    amenityGuidance:{sauna:"Afmarkað sundlaugarmannvirki á Hofsósi er útilaug með heitri baðaðstöðu og hefðbundnum búningsklefum. Núverandi sjálfstæðar lýsingar staðfesta sérstaklega að engin sauna er í sundlauginni. Þetta á aðeins við sundlaugina sjálfa, ekki aðra aðstöðu í þorpinu."},
  },


  // 129: same current 109 built three-level bathing structure and original
  // completed Basalt physical inventory. Exact municipal (English and
  // Icelandic) and architect sources were already natively verified Jan1
  // 17:17:36–37Z; no new observation date inferred. Distinct from adjacent
  // sports centre, other beach activities and outdoor changing facilities.
  {
    sectionId:"is-gudlaug",
    destination:["Guðlaug","","3000","Guðlaug","Langasandi, 300 Akranesi","outdoor",false],
    website:"https://www.akranes.is/thjonusta/fristund/sundlaugar",
    url:"https://www.akranes.is/is/english/sports-and-leisure-activities/swimming-pools",
    checkedAt:"2027-01-01T17:17:36.864Z",digest:"4755cda19abddbad3da929d3f37f26ae31abe25d6323eefda1e192bd013eacfa",
    poolNames:["Setlaug","Vaðlaug"],scopedPhysical118:true,validTo,until,prior:{sauna:blank},absent:["sauna"],
    amenities:{sauna:"Guðlaug is a complex on three floors"},
    amenityGuidance:{sauna:"Guðlaug er afmarkað þriggja hæða baðmannvirki við Langasand: útsýnispallur efst, heit setlaug með sturtum og tækjarými á miðhæð og grunn vaðlaug neðst. Engin sérstök þurr- eða innrauð sauna er hluti af þessu baðmannvirki. Búningsaðstaða við mannvirkið er áfram til staðar; þetta á ekki við aðliggjandi íþróttamannvirki eða aðra fjöruþjónustu."},
  },



  // 130: current Reykjavík owner full public pool and detailed
  // construction inventory native @2027-01-02T00:25:55.042Z
  // https://reykjavik.is/en/dalslaug-pool
  // SHA0dac9c1e017177c194ed4637e8b3c1e97d376120bbf1872cc4e1a6d95fe8581a;
  // https://reykjavik.is/en/dalslaug/about-dalslaug @00:25:55.402Z
  // SHA7537551cee72516681e43d58a44f159d9fda642833b2b01d2644f93cfb1cec23.
  // Current municipal comparative register explicitly distinguishes
  // Dalslaug wet steam from Grafarvogslaug separate dry sauna barrels:
  // https://reykjavik.is/adgengi-i-sundlaugum @00:26:26.400Z
  // SHA0f0998a2ba4e7587b39cd8deb0a1adbaab2641be2df41011345c5478310cdba2.
  // Independent current exact explicit no dry below. A second specialist
  // route returned 429 and is not relied on or recorded as native proof.
  {
    sectionId:"is-dalslaug",
    destination:["Dalslaug","Reykjavíkurborg","0000","Dalslaug","Úlfarsbraut 128, 113 Reykjavík","mixed",false],
    website:"https://reykjavik.is/dalslaug",url:"https://www.fartravel.is/iceland/attractions/dalslaug",
    checkedAt:"2027-01-02T00:25:56.177Z",digest:"800dab60a5edad6e8868d5505de05a4f4b17b35347a08ab51e8b64c0cbbe1307",
    poolNames:["25 m laug","Innilaug","Barnalaug","Vaðlaug"],scopedPhysical118:true,validTo,until,
    prior:{sauna:{available:null,source:{url:"https://reykjavik.is/dalslaug",checkedAt:"2026-12-31T11:44:27.772Z"}}},absent:["sauna"],
    amenities:{sauna:"no dry sauna"},
    amenityGuidance:{sauna:"Í afmarkaðri almenningssundlaug Dalslaugar er eimbað (rakt gufubað). Nákvæm núverandi lýsing staðfestir að engin sérstök þurr- eða innrauð sauna er í sundlauginni. Þetta útilokar hvorki eimbað né aðra starfsemi í skóla-, íþrótta- og menningarmiðstöðinni; staðfestið framboð við heimsókn."},
  },
  // 130: complete current Reykjanesbær owner scope, including steam
  // https://www.reykjanesbaer.is/mannlif/sundlaugar/vatnaverold
  // @2027-01-02T00:25:56.638Z SHAadf4ec53999f87635235e80b1085ea6d035509a005546b1854324fe887d516ce;
  // separate independent current exact explicit no Finnish/dry below.
  // Historical physical accessibility register corroborates same full
  // bath footprint without proving current gym or access operation:
  // https://godadgang.dk/faktaark/reykjanesbaer-sundmi-stoe-vatnaveroeld-7492
  // @00:25:57.282Z SHAaac062e8de2571ef7e56696caadea2ea88a0b431af655150b6eeacf4b7140eec.
  {
    sectionId:"is-vatnaverold-reykjanesbae",
    destination:["Vatnaveröld Reykjanesbæ","","2000","Vatnaveröld Reykjanesbæ","Sunnnubraut 31, 230 Reykjanesbæ","indoor",false],
    website:"https://www.reykjanesbaer.is/mannlif/sundlaugar/vatnaverold",
    url:"https://www.fartravel.is/iceland/attractions/vatnaverold",
    checkedAt:"2027-01-02T00:25:56.988Z",digest:"2eafea28dd023953ac97f2532d18e1a9cd0ea838dc030957f79e8b8c226aefb5",
    poolNames:["25 m útilaug","50 m innilaug","Vatnaveröld vatnsleikjagarður"],scopedPhysical118:true,validTo,until,
    prior:{sauna:{available:null,source:{url:"https://www.visitreykjanes.is/en/experiences/swimming-and-geothermal-areas/swimming-pools/waterworld",checkedAt:"2026-12-31T13:13:00.567Z"}}},absent:["sauna"],
    amenities:{sauna:"There is no sauna in the Finnish sense"},
    amenityGuidance:{sauna:"Í Vatnaveröld er eimbað (rakt gufubað) samkvæmt núverandi rekstraraðila. Sjálfstæð núverandi staðarlýsing staðfestir að þar er engin sérstök þurr- eða innrauð sauna. Þetta á aðeins við almenna sundmiðstöðina og útilokar ekki eimbað, heita potta eða aðra starfsemi; staðfestið framboð við heimsókn."},
  },

  // 131 Dalabyggð current complete operator pool footprint. Municipal
  // public opening 2 April 2026:
  // https://dalir.is/frettir/ithrottamidstod-opnun-sundlaugar-2-april/
  // 2027-01-02T00:50:28.309Z SHA2ff5ef832b3875f514f911d5faeb6858464b492b7afbc8c6cd59da244838f706.
  // Independent regional current exact constructed full roster:
  // https://www.west.is/en/experiences/activities/swimming-pools/budardalur-swimming-pool
  // 00:50:29.383Z SHA7d6c45fb454315e46efce9bde68694af02d529d92aa692fe2d08e0b18eaad225.
  // Operator's visually inspected May 1 full completed pool footprint
  // aerial (DJI_20260501183019_0017_D-1024x768.jpg on below page)
  // native decoded 1024 x 768 at 00:50:39.009Z; both ends and entire
  // constructed water area visible. Three ordinary start blocks only.
  // No inference about swimming/diving safety or water access.
  {
    sectionId:"is-sundlaug-budardals",
    destination:["Sundlaugin í Búðardal","Dalabyggð","3811","Sundlaugin í Búðardal","Miðbraut 8b, 370 Búðardalur","outdoor",false],
    website:"https://dalir.is/ithrottamidstodin-i-budardal/",
    url:"https://dalir.is/ithrottamidstodin-i-budardal/",
    checkedAt:"2027-01-02T00:50:28.195Z",digest:"7c18a4402b3bdae097c39f444df1cefd2c19cba9c077da90d7e0b686f73b47f8",
    poolNames:["25 m útilaug","Vaðlaug"],scopedPhysical118:true,validTo,until,
    prior:{divingTower:undefined},absent:["divingTower"],
    amenities:{divingTower:"25 metra útisundlaug með einstöku útssýni, heitum pottum, vaðlaug, sauna og köldu keri"},
    amenityGuidance:{divingTower:"Nýja sundlaugarsvæðið í Búðardal var opnað almenningi í apríl 2026. Opinberar myndir af fullgerðu svæðinu í maí sýna hefðbundna startpalla við sundlaugina en engan sérstakan fastan stökkturn eða stökkpall. Niðurstaðan á aðeins við afmarkað sundlaugarsvæði; þetta er ekki öryggisleiðbeining um stökk, köfun eða aðgengi."},
  },
  // 131 completed Stapalaug public pool outdoor south-facing sunbathing
  // between hot/cold soaks, not just an indoor pool or ordinary bench.
  // Independent firsthand 20 June 2025 opening:
  // https://www.vf.is/sjonvarp/glaesileg-stapasundlaug-opnud-formlega-i-reykjanesbae
  // 2027-01-02T00:52:00.648Z SHA9ab40641c36a1e06d6429cf777d961cafeabb8120c6e9a8291b929ff3d7af56a.
  // Current municipal owner same exact south-facing outdoor pottasvæði:
  // https://www.reykjanesbaer.is/mannlif/sundlaugar/stapalaug
  // 00:52:00.947Z SHAebc61851d8b920d6e06d79f8d81f279f53638d15a824d0643af19d68d039267b.
  // Weather-dependent outdoor rest only; no indoor lounge/seating promise.
  {
    sectionId:"is-stapalaug",
    destination:["Stapalaug","","2000","Stapalaug","Dalsbraut 11, 260 Reykjanesbær","mixed",false],
    website:"https://www.reykjanesbaer.is/mannlif/sundlaugar/stapalaug",
    url:"https://www.stapaskoli.is/is/frettir/ny-sundlaug-stapaskola-opnar-i-dag",
    checkedAt:"2027-01-02T00:52:00.382Z",digest:"97d627d4029576cfb82d3d9315048182d02006903591f2b107153ba212fd0395",
    poolNames:["25 m laug","Vaðlaug innandyra","Vaðlaug utandyra"],scopedPhysical118:true,validTo,until,
    prior:{relaxArea:undefined},
    amenities:{relaxArea:"gestir geta notið sólarbaða á milli þess sem þeir slaka á í heitum og köldum pottum"},
    amenityGuidance:{relaxArea:"Rúmgott pottasvæði Stapalaugar utandyra snýr til suðurs. Við opnun var því lýst sem aðstöðu þar sem gestir geta notið sólbaða milli baða í heitum og köldum pottum; núverandi rekstraraðili staðfestir sama útisvæði. Um er að ræða veðurháða útiaðstöðu til slökunar, ekki sérstakt hvíldarherbergi innandyra eða tryggt sæti."},
  },


  // 131 precise bath footprint: municipal current inventory is a hot pot
  // plus wet steam, with independent on-site audit explicitly no pool.
  // https://sjalfsbjorg.is/thekkingarmidstod/tomstundir/ithrottir/sundlaugar/
  // 2027-01-02T00:58:34.051Z SHA3b2ed357c461d3632846efb4c1587247fdd7ec707e5ca4c12f81174bfd11703b.
  // Independent current aquatic directory https://laug.is/laug/bylta
  // 00:58:34.346Z SHA77624cfc80058219a4b2e0a0fb975e8c6b5c7451f647203d9f57fd15f46df172
  // and current municipal-linked product scope https://vesturkort.is/
  // 00:58:35.362Z SHA547767b9ba8569ab87935a81e157a0aec3ae33d3e8352a691a6218dc52fbeb21.
  {
    sectionId:"is-bylta",
    destination:["Bylta Bíldudal","","4604","Bylta Bíldudal","Hafnarbraut 15, 465 Bíldudal","indoor",false],
    website:"https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/bylta/",
    url:"https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/bylta/",
    checkedAt:"2027-01-02T00:58:31.131Z",digest:"4faa07d936f0d9e032cb8f021265b6cf17ff96c208b25d976a5a1a061e23f27d",
    poolNames:[],scopedPhysical118:true,validTo,until,
    prior:{divingTower:undefined,sauna:{available:null,source:{url:"https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/bylta/",checkedAt:"2026-12-10T21:30:00.000Z"}}},absent:["divingTower","sauna"],
    amenities:{divingTower:"íþróttasalur, þreksalur, heitur pottur og gufubað",sauna:"íþróttasalur, þreksalur, heitur pottur og gufubað"},
    amenityGuidance:{divingTower:"Í afmarkaðri baðaðstöðu Byltu á Bíldudal er heitur pottur en engin sundlaug. Lýsing sveitarfélags og sjálfstæðar staðarlýsingar staðfesta að enginn sérstakur fastur stökkturn er hluti af þessari baðaðstöðu. Þetta á ekki við aðra íþróttaaðstöðu og er ekki öryggisleiðbeining.",sauna:"Í þessari afmörkuðu baðaðstöðu Byltu er gufubað (rakt eimbað) en engin sérstök þurr- eða innrauð sauna, samkvæmt nákvæmri núverandi lýsingu rekstraraðila og sjálfstæðum staðarlýsingum. Þetta útilokar ekki gufubaðið, heita pottinn eða aðra starfsemi; staðfestið framboð við heimsókn."},
  },

  // 131 precise Laugafell pool/sanitary house only: previously pinned
  // current owner https://www.ffa.is/en-gb/all-cabins/laugafell
  // 2027-01-01T21:08:35.367Z SHA284903d9dc4d4b8978a0273bae550328179bf110d5fd79f9789ad7de87f78d7c.
  // Independent 20 August 2026 municipal existing parcel/building inventory
  // https://www.esveit.is/eyjafjardarsveit/stjornsysla/skjol-og-utgefid-efni/fundargerdir/sveitarstjorn/3074
  // 21:08:39.979Z SHAc1007d6e44ca7a78195fc0a8f15250ed269d7af24760c2dfe4243afa55187fc6.
  // Current independent explicit bring all food/no shop confirms the
  // dedicated bathing scope contains no staffed cafe. Preserve huts and
  // self-catering, all separate services, and historical price edition.
  {
    sectionId:"is-laugafell",
    destination:["Laugin í Laugafelli","Ferðafélag Akureyrar","6513","Laugin í Laugafelli","Laugafell, Eyjafjarðarsveit","outdoor",false],
    website:"https://www.ffa.is/skalar/allir-skalar/laugafell",
    url:"https://www.fartravel.is/iceland/attractions/laugafell-hot-spring",
    checkedAt:"2027-01-02T01:03:24.923Z",digest:"b108e4cf1bd4e4ee4b5b33bacdc618939cfcfba42f200eb303351f2c3c34a070",
    poolNames:["Jarðhitalaug"],scopedPhysical118:true,validTo,until,
    prior:{cafe:undefined},absent:["cafe"],
    amenities:{cafe:"Bring all food and supplies, since there is no shop or fuel at Laugafell."},
    amenityGuidance:{cafe:"Við sjálfa jarðhitalaugina í Laugafelli er sér snyrtihús með salerni og búningsklefum, ekki sérstakt kaffihús. Núverandi sjálfstæð ferðalýsing ráðleggur gestum að taka allan mat og vistir með sér. Þetta á aðeins við afmarkaða baðaðstöðu og útilokar ekki eldunaraðstöðu í skálum; opnun skála, aðgengi og verð eru óstaðfest hér."},
  },

  // 132 September 2026 commissioned aquatic unit. Current municipal
  // commissioning report and independent complete phase-three room
  // inventory from the actual contractor agree. Contractor's project page
  // https://tharfathing.is/verkefnin-okkar/ native 2027-01-02T01:23:30.276Z
  // SHAa25a3c5d5104d9d279710e3a4bf24daac42239abad51bbda7a127594357e2bbb.
  // This is the ordinary aquatic unit, not the adjacent school sports hall.
  {
    sectionId:"is-urridaholtslaug",
    destination:["Urriðaholtslaug","Garðabær","1300","Urriðaholtslaug","Vinastræti 1–3, 210 Garðabær","indoor",false],
    website:"https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/urridaholtslaug",
    url:"https://www.gardabaer.is/frettir/ithrottamidstod-urridaholts-tekin-formlega-i-notkun",
    checkedAt:"2027-01-02T01:23:29.139Z",digest:"636da8bc82967e02c8f20101f5338154c38d3c4d6f84dee42e49c145af47b336",
    poolNames:["Innilaug","Vaðlaug"],scopedPhysical118:true,validTo,until,
    prior:{gym:blank},absent:["gym"],amenities:{gym:"íþróttasalur og innisundlaug"},
    amenityGuidance:{gym:"Í afmarkaðri sundlaugaraðstöðu Urriðaholts er innilaug, búningsaðstaða, innrauð sauna, vaðlaug og heitur pottur, en ekki sérstakur tækjasalur. Íþróttasalur er sérstök aðstaða skólans og íþróttafélaga samkvæmt verktaka. Þetta á aðeins við sundlaugina, ekki aðra starfsemi, og staðfestir ekki opnun eða aðgang að íþróttasalnum."},
  },

  // 132 exact current site and outdoor bathing footprint corroborated by
  // municipal operator (native 2027-01-02T01:34:00.739Z
  // SHAc90b6ff7e9c2840b6798c5232ce4dc59ba43242dc7da2993892f80855b02293a).
  // Independent published Breiðdalsvík pool aerial on Campsire's venue page
  // https://www.campsire.com/fr/swimming-pools-in-iceland/breiddalsvik-swimming-pool
  // visibly shows dedicated poolside reclining loungers. Exact linked photo
  // native 2027-01-02T01:34:09.248Z SHA5f982012d4d47d973bc468722fdd18cdafbdd4e5aee038a253a9eceef0348b00.
  // The article transport itself failed; only its independently verified
  // published photo and current precise facility description support this
  // outdoor resting scope. No guaranteed seating, indoor lounge or opening.
  {
    sectionId:"is-sundlaugin-breiddalsvik",
    destination:["Sundlaugin í Breiðdal","","7300","Sundlaugin í Breiðdal","Selnes 25, 760 Breiðdalsvík","mixed",false],
    website:"https://www.fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar",
    url:"https://laug.is/en/laug/sundlaugin-breiddalsvik",
    checkedAt:"2027-01-02T01:34:01.320Z",digest:"99a4e53d536d55b1d77667f073a57dab65c9d9a54e56cfda9c6e997697f7c664",
    poolNames:["Útilaug"],scopedPhysical118:true,validTo,until,
    prior:{relaxArea:undefined},amenities:{relaxArea:"small outdoor pool and a hot tub in a shared outdoor area"},
    amenityGuidance:{relaxArea:"Á útisvæði sundlaugarinnar í Breiðdal sjást sérstakir sólbekkir til hvíldar við sundlaugina á birtu loftmynd af nákvæmlega sama stað. Þetta er útiaðstaða til hvíldar á sundlaugarsvæðinu, ekki staðfest sérstök inniseturstofa. Framboð sæta og opnun staðarins við tiltekna heimsókn eru óstaðfest."},
  },

  // 132 owner's current public site explicitly embeds its photograph of
  // the exact Jónasarlaug outdoor pool area with a row of reclining
  // poolside loungers. Native exact linked JPEG 2659 × 984, checked
  // 2027-01-02T01:37:10.420Z SHAd77b42505304e60a092a28de23ec2a886bdd83815af0d4e4e2c3ae7d3a6911d0.
  // https://jonasarlaug.is/media/xnslanzw/j%C3%B3nasarlaug.jpg
  // Current municipal identity and same physical aquatic description
  // https://www.horgarsveit.is/is/thjonusta/ithrottir-og-tomstundarstarf/ithrottamidstodin-a-thelamork
  // native 01:37:09.865Z SHAab6b53e4e6722576eed4d3f8b7637b6706031506124283d548978c67289c413d;
  // independent current regional DMO https://www.northiceland.is/en/service/thelamork-swimming-pool
  // native 01:37:10.147Z SHAb032b08a2721aa3927f17ca6c40455c0429568ce2555423d7976d6dc4b50e758.
  {
    sectionId:"is-thelamork",
    destination:["Þelamörk","","6515","Þelamörk","Þelamerkurskóla, 604 Akureyri (dreifbýli)","mixed",false],
    website:"https://jonasarlaug.is/yfirlit?code=ESUND",
    url:"https://jonasarlaug.is/",
    checkedAt:"2027-01-02T01:37:09.501Z",digest:"ad6814d8588704c79fc3e37f24a473a891fe05afa6aa35ac8103bb2f1b9d0ac5",
    poolNames:["Sundlaug","Heitur pottur","Heitari pottur","Vaðlaug","Lendingarlaug rennibrautar"],scopedPhysical118:true,validTo,until,
    prior:{relaxArea:undefined},amenities:{relaxArea:"Sundlaugin á Þelamörk, Jónasarlaug"},
    amenityGuidance:{relaxArea:"Á núverandi vef rekstraraðila Jónasarlaugar á Þelamörk er mynd af sérstöku svæði með sólbekkjum við útisundlaugina. Þetta er útiaðstaða til hvíldar, ekki sérstök staðfest inniseturstofa; framboð bekkja og opnun við tiltekna heimsókn eru óstaðfest."},
  },

  // 133 current municipality explicitly describes summer rest/sunbathing.
  // Independent current regional profile confirms the same facility:
  // https://www.northiceland.is/is/upplifun/badstadir/sundlaugar/sundlaugin-dalvik
  // native 2027-01-02T01:44:24.526Z SHA09f4a9bba854ae9060da306b97386de9c235d993dc7e822edf3978fbf30be8be.
  // Exact independent aerial visibly shows white reclining poolside chairs,
  // not merely the child/rest pool: https://cdn.prod.website-files.com/6438341837972ff656dd4ca2/667b7d507bd56067c29facfb_dalvik.pool2.webp
  // native 01:44:24.931Z 3000×2251 SHAfb56f0628614718cc5370fb1e8ccbab265530a139181f4f4d61bcc6306e79b2b.
  {
    sectionId:"is-sundlaug-dalvikur",
    destination:["Sundlaug Dalvíkur","","6400","Sundlaug Dalvíkur","Svarfaðarbraut 34, 620 Dalvík","outdoor",false],
    website:"https://www.dalvikurbyggd.is/thjonusta/fjolskyldan/ithrottir-og-tomstundir/ithrottamannvirki/throttamidstod-sundlaug-dalvikur",
    url:"https://www.dalvikurbyggd.is/thjonusta/fjolskyldan/ithrottir-og-tomstundir/ithrottamannvirki/throttamidstod-sundlaug-dalvikur",
    checkedAt:"2027-01-02T01:44:24.242Z",digest:"216d511ee637e379c48b2bfb91910cf937f9b7e01c7a80b4512ad1fc8b443c51",
    poolNames:["25 m laug","Barna- og hvíldarlaug"],scopedPhysical118:true,validTo,until,
    prior:{relaxArea:undefined},amenities:{relaxArea:"Sundlaug Dalvíkur"},
    amenityGuidance:{relaxArea:"Sveitarfélagið lýsir hvíld og sólbaði yfir sumarið við Sundlaug Dalvíkur og á loftmynd af nákvæmlega sama stað sjást sólbekkir við útisundlaugina. Aðstaðan til hvíldar er utandyra; inniseturstofa, framboð bekkja og opnun við tiltekna heimsókn eru óstaðfest."},
  },
  // 133 current regional public photo depicts white reclining chairs next
  // to the outdoor pool, independently corroborated by the same-site photo
  // https://static.wixstatic.com/media/d477b9_683e88031a3b49afa5ca00cfcf58f780~mv2.jpg/v1/fill/w_980%2Ch_654%2Cal_c%2Cq_85%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/d477b9_683e88031a3b49afa5ca00cfcf58f780~mv2.jpg
  // native 2027-01-02T01:44:56.011Z 980×654 SHAa15d6d535ac4af0e66a9cbc46912bbe4ce045ab5f282799a712b6c0a03874da4.
  // Municipal 2026 completed heating repair/reopening confirms same exact
  // pool and hot tubs, https://www.strandabyggd.is/frettir/sundlaug-og-heitu-pottarnir-opnir
  // native 01:45:09.983Z SHA88d3478b229bbea0059ecd7f8a6d6e28d462a8680a0d258718e65d9868fe3ca1;
  // independent current https://laug.is/laug/sundlaugin-holmavik native
  // 01:45:10.136Z SHA164535a53e874d1f34c032892f0ae702ebd52b3a91da228992f808eb52c543bc.
  {
    sectionId:"is-sundlaugin-holmavik",
    destination:["Sundlaugin Hólmavík","","4911","Sundlaugin Hólmavík","Jakobinutúni 3, 510 Hólmavík","outdoor",false],
    website:"https://www.strandabyggd.is/thjonusta/ithrottamidstodin-a-holmavik",
    url:"https://www.westfjords.is/en/service/holmavik-swimming-pool",
    checkedAt:"2027-01-02T01:44:55.196Z",digest:"070d4e41313e72f9c1f2fbcd6d7a0bf00e5eaf130c18099ef97c3702449335f5",
    poolNames:["25 m laug"],scopedPhysical118:true,validTo,until,
    prior:{relaxArea:undefined},amenities:{relaxArea:"Hólmavík Swimming pool"},
    amenityGuidance:{relaxArea:"Á myndum af sundlauginni á Hólmavík sjást sérstakir sólbekkir til hvíldar við útisundlaugina. Þetta er útiaðstaða til hvíldar, ekki staðfest sérstök inniseturstofa; framboð bekkja og opnun við tiltekna heimsókn eru óstaðfest."},
  },


  // 133 exact original independent public photo provenance verified via
  // ordinary rendered public https://www.sundlaugar.com/sundlaugar/sundlaug-olafsfjardar
  // exact H1 and img alt, loaded 1080×721 and currentSrc maps to its
  // published original: https://rmokgvgqmoojxviqpoly.supabase.co/storage/v1/object/public/pool-images/sundlaug-olafsfjardar.jpeg
  // native 4444×2967 SHA9f824445ecafacb3c0f3f83b85c3c1bda5a5debefaefa5280fc3bc62b0348e06 at 2027-01-02T01:45:46.403Z.
  // Normal rendered exact source/image projection 01:51:24.112Z
  // SHAde945043f306e57264f0427f85524c21319e76dfb8db4232fef399a2445623b5.
  // Exact photographed deck and reclining chairs beside the distinctive
  // yellow and blue slides, current municipal facility and independent
  // current https://laug.is/laug/sundlaug-olafsfjardar native
  // 01:45:44.568Z SHAaf1a4591f3339f90606bd2041e95ed20dc96acd995111008fd50d8d835707696.
  {
    sectionId:"is-sundlaug-olafsfjardar",
    destination:["Sundlaug Ólafsfjarðar","","6250","Sundlaug Ólafsfjarðar","Tjarnarstíg 1, 625 Ólafsfirði","outdoor",false],
    website:"https://www.fjallabyggd.is/is/thjonusta/ithrottir-og-tomstundastarf/ithrottamidstod-fjallabyggdar",
    url:"https://www.fjallabyggd.is/is/thjonusta/ithrottir-og-tomstundastarf/ithrottamidstod-fjallabyggdar",
    checkedAt:"2027-01-02T01:45:44.446Z",digest:"7ab645f574740c69a82a8db7e7c151b5af46efa39dec458e5d12e650bc0dc5ca",
    poolNames:["25 m útilaug","Fosslaug","Barnalaug","Heitur pottur 38 °C","Heitur pottur 40 °C"],scopedPhysical118:true,validTo,until,
    prior:{relaxArea:undefined},amenities:{relaxArea:"Sundlaug Ólafsfjarðar"},
    amenityGuidance:{relaxArea:"Á birtum myndum af sundlauginni í Ólafsfirði sjást sólbekkir á palli við útisundlaugina og rennibrautirnar. Þetta er sérstök útiaðstaða til hvíldar, ekki staðfest sérstök inniseturstofa; framboð bekkja og opnun við tiltekna heimsókn eru óstaðfest."},
  },



  // 133 current exact upstream walking route, not the trailhead or Reykjaböð.
  // Regional tourism current direct explicitly states hiking trail not accessible;
  // independent operating hiking providers corroborate the route as not wheelchair
  // accessible. https://icebreakerapp.is/tours/private-hiking-up-reykjadalur-valley-hot-river
  // native 2027-01-02T02:01:00.834Z SHA088603ccf7e88966a3bd49fe1e1394df5f6b1252764024b0e5d7f73e6d23de57.
  // https://www.iceland-highlights.com/tour/private-hot-river-hike-in-reykjadalur/
  // native 02:01:03.412Z SHAd79caa8c2ac0770e60059a09e5a820b6732523e48c2705897f5796081863c69f.
  // Exact official municipality and Visit Hveragerði 3.5 km hike scope was
  // reviewed in 110, not re-stamped here.
  {
    sectionId:"is-reykjadalslaug",
    destination:["Reykjadalur – baðsvæðið í Reykjadalsá","","8717","Reykjadalur – baðsvæðið í Reykjadalsá","Klambragil, Reykjadalur, Ölfus","outdoor",false],
    website:"https://www.olfus.is/is/mannlif/gestir-og-gangandi/ahugaverdir-stadir/reykjadalur",
    url:"https://goldencircle.is/reykjadalur-valley",
    checkedAt:"2027-01-02T02:01:00.307Z",digest:"655212ba9765ec3eb0dcd61ad322326b7d434df43e86ef18a0659e6e0e6e131b",
    poolNames:["Baðsvæði við Klambragil"],scopedPhysical118:true,validTo,until,
    prior:{accessible:undefined},absent:["accessible"],amenities:{accessible:"Hiking trail not accessible"},
    amenityGuidance:{accessible:"Venjuleg gönguleið upp að náttúrulega baðsvæðinu við Klambragil hentar ekki hjólastólanotendum samkvæmt ferðaupplýsingum svæðisins og gönguferðaaðilum. Þetta á aðeins við gönguleiðina að baðsvæðinu uppi í dalnum, ekki þjónustumiðstöðina né Reykjaböð við upphaf leiðarinnar. Aðrar aðgengisþarfir og öryggi eru ekki metin."},
  },



  // 134 municipal September 2026 current pool page explicitly identifies the
  // sole 12.5m indoor swim basin and separate hot/cold pots. The exact already
  // catalogued municipal photo visibly shows the full low-ceiling swim hall
  // (not a diving rule): https://akureyri.payload.is/api/media/file/sundlaugin-i-grimsey-2000x924.jpg
  // native 2027-01-02T02:26:29.713Z, 2000×924 SHA10ecc21f663aa6886a7a53c14e6bfc43b5306a1dc742239769db7f29c063ce69.
  // Regional exact same complete pool/pots scope corroboration:
  // https://www.visitakureyri.is/en/see-and-do/you-can-do-anything/swimming-in-thermal-pools
  // native 02:26:29.605Z SHAbadf95b7b96a3b97f6e1850202b78b489c021e400efed93f4db4ed12b16b3ee3;
  // independently authored local operator https://www.arctictrip.is/about/faq/
  // native 02:27:04.951Z SHAa2c157e36e13abcc4c643deecee60677f7d266b7ae3a46bbb5c44646d006d033.
  {
    sectionId:"is-sundlaugin-i-grimsey",
    destination:["Sundlaugin í Grímsey","","6000","Sundlaugin í Grímsey","Vallargötu, 611 Grímsey","indoor",false],
    website:"https://www.akureyri.is/grimsey/afthreying/sundlaug",
    url:"https://www.akureyri.is/ithrottir/sundlaugar/sundlaugin-i-grimsey",
    checkedAt:"2027-01-02T02:26:29.309Z",digest:"91095e769112333151e7184e9c7e21137c9ec34441f88bcb9f4ff40e5c68f6a9",
    poolNames:["12,5 m innilaug"],scopedPhysical118:true,validTo,until,
    prior:{divingTower:undefined},absent:["divingTower"],amenities:{divingTower:"12,5 metra innilaug, ásamt heitum potti og köldu keri"},
    amenityGuidance:{divingTower:"Enginn sérstakur fastur dýfingapallur eða stökkturn er við þessa 12,5 metra innilaug, eins og heildarmynd sundlaugarsalarins og lýsing á baðaðstöðunni sýna. Þetta er ekki mat á öryggi við að stökkva eða kafa og á ekki við um aðra staði í eynni."},
  },
  // 134 current complete municipal island services specifically locate the
  // café in the separate Sólberg guesthouse by the harbour. The independently
  // operating café confirms its exact site, https://www.gullsol.is/gallery-cafe
  // native 2027-01-02T02:27:04.005Z SHAe7194e4ce2e0ac879d7aec70ef354df7042a765640bfe02ff2a79588b9caeb55.
  // Independent local operator ArcticTrip also explicitly distinguishes that
  // gallery/restaurant and ordinary small pool (native receipt above).
  {
    sectionId:"is-sundlaugin-i-grimsey",
    destination:["Sundlaugin í Grímsey","","6000","Sundlaugin í Grímsey","Vallargötu, 611 Grímsey","indoor",false],
    website:"https://www.akureyri.is/grimsey/afthreying/sundlaug",
    url:"https://www.akureyri.is/grimsey/thjonusta-i-grimsey",
    checkedAt:"2027-01-02T02:27:03.867Z",digest:"1969409ddf0b6e113762fe940f7b874a3ae96d2b19b1fff7ac53526020c5e5f8",
    poolNames:["12,5 m innilaug"],scopedPhysical118:true,validTo,until,
    prior:{cafe:{available:null,source:{url:"https://www.akureyri.is/ithrottir/sundlaugar/sundlaugin-i-grimsey",checkedAt:"2026-12-08T00:00:00.000Z"}}},absent:["cafe"],amenities:{cafe:"Gallerí Sól - handverksverslun og kaffihús"},
    amenityGuidance:{cafe:"Ekki er sérstakt kaffihús í almennu sundlaugarhúsnæðinu við Vallargötu. Í þjónustuyfirliti sveitarfélagsins er kaffihúsið Gallerí Sól sérstaklega staðsett í Sólbergi við höfnina, þar sem sjálfstæður rekstraraðili rekur það. Þetta segir ekkert um opnun Gallerís Sól eða aðrar veitingar á eynni."},
  },


  // 134 the exact current owner's published image of the indoor Hátún 12
  // rehabilitation pool shows the entire low-ceiling single basin hall:
  // https://sjalfsbjorg.is/wp-content/uploads/2025/10/imgi_212_sundlaug.max-888x540-1.jpg
  // native 2027-01-02T02:29:45.450Z 640×480 SHA6a165b4e936ea506f8b1fa648d8b14f6bf51ae6201214ee5a688cb19b642d117.
  // Independent rehabilitation provider's published 2025 annual report p12
  // confirms actual 2025 operation of this same adapted Hátún 12 pool by
  // Sjálfsbjörg, not separate ÍFR or contracted services:
  // https://kjarkurendurhaefing.is/wp-content/uploads/Kjarkur_endurhaefing_arsskyrsla_2025.pdf
  // native 02:29:45.845Z SHA929f74e2e61d3a0869e290d9350f2cc2d3787c7334521f81eef0812e19aec7a0.
  // Native same owner article rechecked after exact photo and report review.
  {
    sectionId:"is-sjalfsbjorg-sundlaug",
    destination:["Sundlaug Sjálfsbjargar","Sjálfsbjörg landssamband hreyfihamlaðra","0000","Sundlaug Sjálfsbjargar","Hátún 12, Reykjavík","indoor",false],
    website:"https://sjalfsbjorg.is/starfsemin/sundlaugin/",url:"https://sjalfsbjorg.is/starfsemin/sundlaugin/",
    checkedAt:"2027-01-02T02:30:36.226Z",digest:"fe7344e8855239a2a77ab0aa1fa95b55e567cf42101fe8c3c4a3a47ca2760b2e",
    poolNames:["Innilaug"],scopedPhysical118:true,validTo,until,
    prior:{divingTower:undefined},absent:["divingTower"],amenities:{divingTower:"Sundlaug Sjálfsbjargar í Hátúni 12"},
    amenityGuidance:{divingTower:"Enginn sérstakur fastur dýfingapallur eða stökkturn er við þessa innisundlaug Sjálfsbjargar í Hátúni 12. Heildarmynd sundlaugarsalarins og lýsing á þessari sérhæfðu endurhæfingarlaug staðfesta afmörkunina. Þetta á ekki við um aðrar íþrótta- eða endurhæfingarstöðvar og segir ekkert um öryggi við dýfingar."},
  },


  // 134 new independent operational partner directly linked by the owner
  // for spa access: https://www.sinna.is/en/grandispa ordinary native
  // rendered page HTTP200, checked 2027-01-02T02:32:01.010Z visible body
  // normalized SHAbe999f13332b8a879e5d8f997d426b65dbf4bc429091648a43172dd8b2a107d8,
  // confirms whole dedicated spa room list and exactly two tubs under
  // circular skylight, not a swimming basin. Independent tourism authority
  // https://visitreykjavik.is/service/grandi-spa native 02:31:38.557Z
  // SHA9281edb3aaeccb0c6c459388c744578f9c3a0070ce9f347d822ff507cac1160b.
  // Exact previously published bath-area photo from owner, current native
  // 625×410 at 02:31:39.516Z SHA1fc18aa5f2e31c5ddbbdc7cbf6f0a765a7a6081d45c617e230419ecb36db7f6f
  // visibly shows the two separate round soaking tubs with no dedicated
  // dive platform. Scope only this exact dedicated indoor spa.
  {
    sectionId:"is-grandi-spa",
    destination:["Grandi Spa","Center Hotels","0000","Grandi Spa","Seljavegur 2, 101 Reykjavík","indoor",true],
    website:"https://www.centerhotels.com/is/spa",url:"https://www.centerhotels.com/is/hotel-grandi-reykjavik/grandi-spa",
    checkedAt:"2027-01-02T02:35:41.218Z",digest:"ebf95574f51887915585c74f0268a05b188c1045928cea8511034fa888ef173b",
    poolNames:["Heitur pottur 38 °C","Heitur pottur 40 °C"],scopedPhysical118:true,validTo,until,
    prior:{divingTower:undefined},absent:["divingTower"],amenities:{divingTower:"tveimur heitum pottum sem stilltir eru á 38°C og 40°C"},
    amenityGuidance:{divingTower:"Enginn sérstakur fastur dýfingapallur eða stökkturn er í almennu baðrými Granda Spa við Seljaveg; þar eru tveir heitir setpottar undir hringlaga loftopi. Þetta á aðeins við hina afmörkuðu heilsulind, ekki aðra aðstöðu hótelsins, og er ekki mat á öryggi við dýfingar."},
  },


  // 135 the exact municipal 2027 Neslaug page publishes the poolside image
  // https://www.skeidgnup.is/static/files/Myndir/Sundlaugar/neslaug-arnesi-1666176923788.jpg
  // native 2027-01-02T02:49:23.612Z 500x480 SHA47e35de3f066c13d6757d45729dfa2747338a0529be586fc5fa477cf7376b76e.
  // The actual image shows two white reclining loungers and separate chairs
  // immediately by the pool, inside its own fenced bathing area. Independent
  // regional tourism authority confirms this same small Neslaug Árnes pool,
  // https://www.south.is/en/service/arnes-swimming-pool native
  // 2027-01-02T02:49:23.179Z SHAb7434162fb6e765e00186983a41605f276cef247c81eac6b513d6b43bd9fc356.
  // Current municipal winter closure and seasonal opening times are unchanged.
  {
    sectionId:"is-neslaug",
    destination:["Neslaug","","8720","Neslaug","Árnesi, 804 Selfossi (dreifbýli)","outdoor",false],
    website:"https://www.skeidgnup.is/is/ithrottir-og-utivist/heilsueflandi-samfelag/neslaug-i-arnesi",
    url:"https://www.skeidgnup.is/is/ithrottir-og-utivist/heilsueflandi-samfelag/neslaug-i-arnesi",
    checkedAt:"2027-01-02T02:49:22.755Z",digest:"f87172587b855427c92aa18b60f89adc75631a5e08dadede1413e126520f4a19",
    poolNames:["12.5×12.5 m laug"],scopedPhysical118:true,validTo,until,
    prior:{relaxArea:undefined},amenities:{relaxArea:"Neslaug í Árnesi"},
    amenityGuidance:{relaxArea:"Ljósmynd á upplýsingasíðu sveitarfélagsins fyrir Neslaug í Árnesi sýnir hvíldarbekki og stóla utandyra við sundlaugina sjálfa. Þetta á við hvíldarsvæðið við laugina, ekki sérstaka innanhússstofu eða tjaldsvæðið. Sætaframboð og aðgengi á tilteknum tíma eru ekki staðfest; virðið gildandi árstíðabundna lokun laugarinnar."},
  },


  // 135 exact current municipal aquatic inventory, explicitly sole wet
  // steam bath, not dry/infrared:
  // https://www.hornafjordur.is/thjonusta/ithrottir-og-fristundir/ithrottamannvirki/sundlaug-hafnar
  // native 2027-01-02T02:56:43.485Z SHA2099955ae5fcbcbaad486af35c52117a15744f46c7906393eda750a5841fd34b.
  // Independent FAR exact article below expressly distinguishes no dry
  // sauna and gym/sports hall as separate facilities, while current
  // https://laug.is/laug/sundlaug-hafnar-i-hornafirdi native 02:56:44.280Z
  // SHAe858ec2ffd9e2d0a7324c477f7b87b67bb29bcbdce084274e2a9f012148760ab
  // likewise confirms wet steam and the same exact aquatic footprint.
  // Separate municipal sports hall at Víkurbraut is joined to Heppuskóli,
  // https://www.hornafjordur.is/thjonusta/ithrottir-og-fristundir/ithrottamannvirki/ithrotamidstod-hornafjardar
  // native 02:56:43.853Z SHA33b90121a4e4bee66d5fe6b2749b5ead0df5644a2a3b00232772c80a4988e3a5.
  // Independently operated sports gym leases premises from the municipality,
  // https://www.sporthollin.com/um-okkur native 02:56:43.996Z
  // SHAa1eaf84541b1bb67a72e38698e1bbd483d8d64bc97024018afc2d50fd2c2a93d,
  // and current own public facility site names Álaugarvegur 7, not pool
  // Víkurbraut 9: https://www.sporthollin.com/ native 02:56:44.066Z
  // SHA6a3816b34c417973a887507bf96e0cdeda4ca014bc7ac887bdd5510e79bb79b4.
  {
    sectionId:"is-sundlaug-hafnar-i-hornafirdi",
    destination:["Sundlaug Hafnar í Hornafirði","","8401","Sundlaug Hafnar í Hornafirði","Víkurbraut 9, 780 Höfn í Hornafirði","outdoor",false],
    website:"https://www.hornafjordur.is/thjonusta/ithrottir-og-fristundir/ithrottamannvirki/sundlaug-hafnar",
    url:"https://www.fartravel.is/iceland/attractions/hofn-swimming-pool",
    checkedAt:"2027-01-02T02:56:43.811Z",digest:"80c54606c1255e85b10e5dbc3a8265453edf79ca1faff6f22eca513f3b0cff16",
    poolNames:["25 m laug","Vaðlaug"],scopedPhysical118:true,validTo,until,
    prior:{
      sauna:{available:null,source:{url:"https://www.hornafjordur.is/thjonusta/ithrottir-og-fristundir/ithrottamannvirki/sundlaug-hafnar",checkedAt:"2026-12-31T11:46:19.745Z"}},
      gym:{available:null,source:{url:"https://www.hornafjordur.is/thjonusta/ithrottir-og-fristundir/ithrottamannvirki/sundlaug-hafnar",checkedAt:"2026-12-10T22:30:00.000Z"}},
    },
    absent:["sauna","gym"],
    amenities:{sauna:"no dry sauna",gym:"The sports hall and gym next door are separate facilities"},
    amenityGuidance:{
      sauna:"Sundlaug Hafnar við Víkurbraut er með rakt gufubað innandyra. Nákvæmt núverandi yfirlit yfir baðaðstöðuna staðfestir að ekki er sérstök þurr- eða innrauð sauna í þessari sundlaug. Þetta útilokar ekki gufubaðið; staðfestið framboð við heimsókn.",
      gym:"Ekki er sérstakur líkamsræktarsalur innan afmarkaðs sundlaugarsvæðis Sundlaugar Hafnar við Víkurbraut 9. Íþróttahús Hafnar er sjálfstætt íþróttamannvirki við grunnskólann og Sporthöllin er sérstök líkamsræktarstöð við Álaugarveg 7. Þetta segir ekkert um opnun, verð eða aðgang að annarri íþróttaaðstöðu.",
    },
  },


  // 135 independent exact small public pool explicitly has no café; the
  // incumbent's current 2027 accommodation offer distinguishes its own
  // dining area and lounge from neighbouring Barðslaug:
  // https://sotisummits.is/en/hotel/ native 2027-01-02T02:59:59.610Z
  // SHA6984011648f6c8b2715cfb42932800e0c876ceb8dc9724c2791c7fb6fab4b59b.
  // Incumbent direct 2025-12-13 article confirms its municipal management
  // and the separate next-door pool:
  // https://sotisummits.is/en/article/a-living-tradition-icelandic-pool-culture-at-soti-lodge/
  // native 03:00:00.094Z SHAad220eae9dc93151048b280d210d1f0394d258fe4bd82b078735107c42a8f81f.
  // Municipal council 2026-11-23 resolution directs continued lease
  // arrangements, not a confirmed new opening/service schedule:
  // https://www.skagafjordur.is/is/fundargerdir/sveitarstjorn-skagafjardar-2/5869
  // native 03:00:00.557Z SHA05251838dc646af75d6affd39a4e9440ceca99ef866537df170b8d29020e2bf2.
  // Shorter review through March because 2027 operating terms unconfirmed.
  {
    sectionId:"is-sundlaugin-solgordum",
    destination:["Sundlaugin Sólgörðum","","5716","Sundlaugin Sólgörðum","Sólgörðum, 570 Fljótum","outdoor",false],
    website:"https://www.skagafjordur.is/is/thjonusta/ithrottir-og-utivera/sundlaugar",
    url:"https://www.fartravel.is/iceland/attractions/solgardar-i-fljotum",
    checkedAt:"2027-01-02T02:59:59.428Z",digest:"420bcf394f0ddf38a72b015d92b1defd3cb4ca6ef31d49c9bb027168c077b5d3",
    poolNames:["Barðslaug"],scopedPhysical118:true,validTo:"2027-03-31",until:"2027-04-01T00:00:00Z",
    prior:{cafe:undefined},absent:["cafe"],amenities:{cafe:"There is no café"},
    amenityGuidance:{cafe:"Ekki er sérstakt kaffihús í afmörkuðu almennu sundlaugarsvæði Barðslaugar á Sólgörðum. Matur og setustofa sem Sóti Lodge auglýsir eru í gistihúsinu við hlið laugarinnar, ekki sama baðrými. Ekki er verið að staðfesta aðgang að veitingum gistihússins eða opnun laugarinnar árið 2027; leitið staðfestingar hjá rekstraraðila."},
  },

  // 140: adopted 2026 regional fire authority property-use inventory
  // https://www.arborg.is/media/stefnur/Brunavarnaaaetlun-BA-samthykkt-2026.pdf
  // p41 native 2027-01-02T05:05:22.229Z
  // SHA8c9ce5ebec26819e61457bcf80f6c3d855705ab159049fd8c21b9dbff94ee5f0
  // specifies Stjörnusteinar 1A, 825 as "Sundlaug búningsklefar Stokkseyri".
  // Current municipal inventory confirms the ordinary outdoor bathing
  // footprint below; the distinct sports hall is at Eyrarbraut 39
  // https://www.arborg.is/ibuar/fristund-og-sundlaugar/ithrottamannvirki/
  // native 2027-01-02T05:05:37.726Z
  // SHA24fc2b3f4f59a8eb2af64c7e7db77677e817dbbbbdd4b3cd4ef05bf462f5a66e.
  // This separately documented sports hall is not part of pool admission.
  {
    sectionId:"is-sundlaugin-stokkseyri",
    destination:["Sundlaugin Stokkseyri","","8200","Sundlaugin Stokkseyri","Stjörnusteinum 1a, 825 Stokkseyri","outdoor",false],
    website:"https://www.arborg.is/ibuar/fristund-og-sundlaugar/sundlaugar/sundlaug-stokkseyrar",
    url:"https://www.arborg.is/ibuar/fristund-og-sundlaugar/sundlaugar/sundlaug-stokkseyrar",
    checkedAt:"2027-01-02T05:05:37.640Z",digest:"e1a2d784d14ef298509a3979242b8030c95aa07167347f22fffe833345b444ab",
    poolNames:["18 m útilaug","Vaðlaug"],scopedPhysical118:true,validTo,until,
    prior:{gym:{available:null}},absent:["gym"],
    amenities:{gym:"Rúmgóðir karla- og kvennabúningsklefar eru í sundlaugarbyggingunni."},
    amenityGuidance:{gym:"Ekki er sérstakur líkamsræktarsalur innan afmarkaðs sundlaugarsvæðis Sundlaugar Stokkseyrar við Stjörnusteina 1A. Þar eru útilaug, vaðlaug, heitir pottar og búningsklefar; íþróttahúsið er sjálfstætt íþróttamannvirki að Eyrarbraut 39. Þetta segir ekkert um opnun, verð eða aðgang að annarri íþróttaaðstöðu."},
  },


  // 143 exact Ylströnd bathing premises, not nearby sports facilities.
  // SJÓR public meeting archive records that the proposed dry sauna was
  // cancelled in favour of a steam room (ordinary 2011 club minutes):
  // https://sjor.is/fundargerdir/ native 2027-01-02T06:11:12.730Z
  // SHA2a1b0737c41b633b5ee4936a983372d09166c16c8d35cd57e0b45ff0f55af983
  // normalized ordinary body projection, exact "Sauna hefur verið slegið
  // af í Nauthólsvík en í staðin kemur gufubað". No drawings or raw archive.
  // City's completed installation announcement 24 August 2012:
  // https://reykjavik.is/frettir/2012/nytt-gufubad-i-nautholsvik
  // native 06:10:59.774Z SHA67522c080c7b0a5ab8dbf126dcd918731325ae94c386060613c85d8182118388.
  // Current independently authored full regional facility description
  // https://utumallt.is/en/outdoor-area/nautholsvik native 06:11:02.535Z
  // SHA6236920e77b516ed95d167418c711e1ec50ce696679d531d10d41c12239b35ac,
  // plus current city complete same-site inventory below. Retain the
  // separately documented wet steam bath and existing accessibility notes.
  {
    sectionId:"is-nautholsvik",
    destination:["Ylströndin í Nauthólsvík","","0000","Ylströndin í Nauthólsvík","Nauthólsvegi 102, 102 Reykjavík","outdoor",false],
    website:"https://reykjavik.is/ylstrondin",url:"https://www.reykjavik.is/en/citylife/outdoor-activities",
    checkedAt:"2027-01-02T06:11:02.367Z",digest:"f8148ad084b19c9630e3fe5f2f13c118161046de2309cd2af322380bca291e6e",
    poolNames:["Heitur pottur við hús"],scopedPhysical118:true,validTo,until,
    prior:{sauna:{available:null,source:{url:"https://visitreykjavik.is/service/nautholsvik-geothermal-beach",checkedAt:"2026-12-31T11:48:14.423Z"}}},absent:["sauna"],
    amenities:{sauna:"hot tubs, a steam bath, and changing rooms"},
    amenityGuidance:{sauna:"Við Ylströndina í Nauthólsvík er gufubað, ekki sérstök þurr- eða innrauð sauna. Fyrirhuguð sauna var felld niður í þágu gufubaðs, sem var tekið í notkun 2012. Núverandi lýsing borgarinnar staðfestir gufubaðið. Gufubaðið er áfram sérstök baðaðstaða; sjá skráð aðgengisskilyrði. Þetta á aðeins við þjónustusvæði Ylstrandarinnar, ekki nálæga starfsemi."},
  },


  // 144: July2026 expanded Earth Lagoon's current wet steam, not a dry sauna.
  // Independent completed project:
  // https://www.basalt.is/news/earth-lagoon-m%C3%BDvatn-opens-its-expanded-geothermal-spa
  // native 2027-01-01T18:30:05.787Z
  // SHA9b86d49d596560b5289d30d278f7e26d1df353f1ddbe93ad735aa05b6b2ed501
  // and https://www.basalt.is/projects/earth-lagoon-myvatn
  // native 2027-01-01T18:30:06.034Z
  // SHAb6859e5db201635abea37b13028341ea3c66bd1a2ef48ee859595a5928b6e952.
  // Current specialist description explicitly distinguishes the steam cave
  // from a Finnish dry sauna, with the completed 2026 facility identity:
  // https://www.spamag.eu/earth-lagoon-myvatn/
  // 2027-01-02T06:44:08.905Z SHA1d40dbcd26e00e9b78daabb11e87476f4b863e2f43e94b51aed43283b30a8dfe.
  // Corporate affiliate current precise geothermal steam scope:
  // https://www.blaalonidhf.is/en/portfolio/affiliates
  // 2027-01-02T06:44:09.025Z SHA04c3388d5f518066b25891dffa6b43eba0b2eda1efedbcea125a8ae60810d89b.
  // Owner identifies its wooden-room picture as Steam baths, and its
  // complete visitor inventory confirms natural steam at 100% humidity.
  // Preserve all independent existing geothermal pools and steam guidance.
  {
    sectionId:"is-myvatn-nature-baths",
    destination:["Earth Lagoon Mývatn","","6613","Earth Lagoon Mývatn","Jarðbaðshólum, 660 Mývatni","mixed",false],
    website:"https://www.earthlagoon.is/is",url:"https://www.earthlagoon.is/lagoon",
    checkedAt:"2027-01-02T06:44:08.620Z",digest:"a0c7cbeaf60ffcbfa4ce231752372d5cca400bc9bc065b4177f8450e460cc8b4",
    poolNames:["Lón"],scopedPhysical118:true,validTo,until,
    prior:{sauna:{available:null,source:{url:"https://www.earthlagoon.is/is",checkedAt:"2026-12-31T11:43:27.553Z"}}},
    absent:["sauna"],amenities:{sauna:"Natural Steam Bath"},
    amenityGuidance:{sauna:"Í endurbyggðum Earth Lagoon Mývatn við Jarðbaðshóla er náttúrulegt gufubað og gufuhellir sem gengið er í úr vatninu; rakinn er uppgefinn 100%. Í auglýstri baðaðstöðu er ekki sérstök þurr- eða innrauð sauna. Þetta segir ekkert um hitastig laugarinnar, framboð einstakra þjónustuþátta eða aðra baðstaði."},
  },

  // 147 Salla: current municipal contract venue and complete four-basin
  // inventory https://www.salla.fi/palvelut/liikunta-ja-nuorisopalvelut/kylpyla/
  // 2027-01-02T07:57:37.757Z SHA7090f23de9e2461dcd395e56803a1d8941e58e5454585fd74bb6775cfc77e78a.
  // Current DMO dedicated spa page
  // https://www.visitsalla.fi/en/tekeminen/spa-holiday-club-salla/
  // 07:57:39.219Z SHA8d78a9f474b1992e74c047e2268304139bda85a9c5ff2f3a2cdfd459fb210649.
  // The exact DMO accommodation card renders its "Spa" image:
  // https://www.visitsalla.fi/wp-content/plugins/iggo-visitsalla//tmp/iggo_visitsalla_img/07f3bdb8-155a-4f2a-a949-f3d1d1b395e0/0/9f244020-d73e-11ec-948c-7f4254888366-1024x1024.jpeg
  // native 07:58:12.412Z SHA1a3c677668f964b6459b963404d1f4a223b68bc974fdfa4a44a678f4293441fd
  // depicts two dedicated wooden reclining loungers on the indoor pool deck.
  // Existing current operator exact physical facts are preserved; the new
  // direct owner request timed out and is not represented as a success.
  {
    sectionId:"fi-holiday-club-salla",
    destination:["Holiday Club Salla","","732","Holiday Club Salla","Revontulentie 2, 98900 Salla","indoor",false],
    website:"https://www.holidayclubresorts.com/fi/loma-asunnot/salla/kylpyla/",url:"https://www.visitsalla.fi/majoitusdh/holiday-club-salla",
    checkedAt:"2027-01-02T07:57:38.691Z",digest:"488e317cf094a3fe8df8a87e2fd46ff132aafe4b2bea689a141a8733ecdf41f5",
    poolNames:["Kuntoallas","Lastenallas","Poreallas"],scopedPhysical118:true,validTo,until,
    prior:{relaxArea:undefined},amenities:{relaxArea:"Holiday Club Sallaan kuuluvan rauhallisen kylpylän suurista ikkunoista"},
    amenityGuidance:{relaxArea:"Visit Sallan Holiday Club Sallaa esittelevällä sivulla on kuva sisäallasalueen erillisistä puisista lepotuoleista. Kyse on kylpylän allastasanteen lepoalueesta, ei erillisestä hotellin oleskeluhuoneesta. Lepotuolien saatavuutta yksittäisellä käynnillä ei ole varmistettu."},
  },

];
const byId=Map.groupBy(nordicScopedPhysical118Reviews,r=>r.sectionId);
export function recordNordicScopedPhysical118(section,review,source){
  const pin=byId.get(section.id)?.find(r=>isDeepStrictEqual(review,r));
  if(!pin||section.name!==pin.destination[3]||section.address!==pin.destination[4]||
      section.environment!==pin.destination[5]||Boolean(section.reservationOnly)!==pin.destination[6]||
      section.website!==pin.website||section.poolCount!=null||!Array.isArray(section.pools)||
      !isDeepStrictEqual(section.pools.map(p=>p.name),pin.poolNames)||
      source.url!==pin.url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||
      !(Date.parse(source.checkedAt)<Date.parse(pin.until)))return false;
  let changed=false;
  for(const field of Object.keys(pin.amenities)){
    // Only this exact mistaken legacy steam-as-dry-sauna receipt may be
    // replaced; newer or independent proof must remain untouched.
    const byltaLegacySteam=pin.sectionId==="is-bylta"&&field==="sauna"&&
      isDeepStrictEqual(section.amenities.sauna,{available:true,source:{url:pin.website,checkedAt:"2026-12-12T09:00:10.145Z"}});
    if(!byltaLegacySteam&&!isDeepStrictEqual(section.amenities[field],pin.prior[field]))continue;
    section.amenities[field]={available:!pin.absent?.includes(field),source:{url:pin.url,checkedAt:pin.checkedAt},
      validTo:pin.validTo,guidance:pin.amenityGuidance[field]};
    changed=true;
  }
  if(pin.note&&Array.isArray(section.visit?.notes)&&!section.visit.notes.includes(pin.note)){
    section.visit.notes.push(pin.note);changed=true;
  }
  if(pin.note&&Array.isArray(section.visit?.links)&&!section.visit.links.some(l=>l.url===pin.url&&l.title===pin.visitLinkTitle)){
    section.visit.links.push({url:pin.url,title:pin.visitLinkTitle});changed=true;
  }
  return changed;
}
