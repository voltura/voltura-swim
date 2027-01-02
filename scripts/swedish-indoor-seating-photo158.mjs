import {createHash} from "node:crypto";
import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

// Exact 2027-01-02 official current venue article and original source images reviewed in-memory.
// No source markup or third-party embedded credentials are stored. Image digest is a bounded
// visual assertion, not an inference from alt text. Independent sources bind venue identity.
// Gimo public rules explicitly provide ordinary use of fika tables, not only private hire.
// All photos depict the existing wet area and do not establish a separate spa lounge.
const dossiers = [
  [
    "amals-simhall",
    [
      "Åmåls simhall",
      "Åmåls kommun",
      "1492",
      "Åmåls simhall",
      "Vikenborgsplan 4",
      "indoor",
      false
    ],
    "https://amal.se/uppleva-och-gora/idrott-friluftsliv-och-lek/simhall",
    "https://amal.se/uppleva-och-gora/idrott-friluftsliv-och-lek/simhall/om-anlaggningen",
    "Om anläggningen | Åmål kommun",
    "Här kan du läsa vad Åmåls simhall kan erbjuda dig, som 25 metersbassäng, lekland, bubbelpool, ångbastu med mera.",
    "https://amal.se/images/18.7f451bca1a0adbd29663291a/1790153901417/_MG_6850_-_kopia.jpg",
    "Åmåls simhall",
    122878,
    "dbc1d63229f96a10e91bbf5d51a2081349504e55264eb81b37e95dcb065afc1f",
    "image/jpeg",
    [
      "https://www.vastsverige.com/amal/produkter/amals-simhall/",
      "Åmåls Simhall",
      true,
      "En liten men härlig simhall som är till för motionssim så väl som lek och avslappning."
    ],
    "Åmåls simhalls officiella bassängbild visar flera bord och stolar på bassängdäcket vid lekbassängen. Uppgiften avser vanlig möblerad sittyta vid badet; bord kan vara reserverade och separat relaxavdelning är inte bekräftad."
  ],
  [
    "gimo-simhall",
    [
      "Gimo simhall",
      "Östhammars kommun",
      "0382",
      "Gimo simhall",
      "Idrottsvägen 2",
      "indoor",
      false
    ],
    "https://www.osthammar.se/uppleva-och-gora/idrott-motion-och-friluftsliv/vara-simhallar/gimo-simhall/",
    "https://www.osthammar.se/uppleva-och-gora/idrott-motion-och-friluftsliv/gimo-simhall-fakta/",
    "Gimo Simhall Fakta - Östhammars kommun",
    "Bild på undervisningsbassängen Gimo",
    "https://www.osthammar.se/globalassets/idrottshallar-och-motion/dokument/gimo-simhall-undervisningsbassangen.jpg",
    "",
    122353,
    "a9e9634e9b320da1c9bb0a57113663f712f87f11bb53614be37756be87413305",
    "image/jpeg",
    [
      "https://roslagen.se/hostlov/",
      "Höstlov i Roslagen | Hemsökt & utsökt",
      true,
      "Gimo simhall 25-metersbassäng med svikt och klättervägg samt barnbassäng. Hitta hit: Idrottsvägen 2, Gimo"
    ],
    "Kommunens bild av undervisningsbassängen visar bord och stolar på bassängdäcket. De aktuella allmänna reglerna anger att förtäring endast intas sittande vid fikaborden. Uppgiften avser vanlig sittyta, inte en separat spaavdelning.",
    [
      "https://www.osthammar.se/uppleva-och-gora/idrott-motion-och-friluftsliv/vara-simhallar/gimo-simhall/",
      "Gimo simhall - Östhammars kommun",
      true,
      "Förtäring intas endast sittande vid fikaborden."
    ]
  ],
  [
    "osterbybruks-simhall",
    [
      "Österbybruks simhall",
      "Östhammars kommun",
      "0382",
      "Österbybruks simhall",
      "Herrgårdsvägen 4",
      "indoor",
      false
    ],
    "https://www.osthammar.se/uppleva-och-gora/idrott-motion-och-friluftsliv/vara-simhallar/osterbybruks-simhall/",
    "https://www.osthammar.se/uppleva-och-gora/idrott-motion-och-friluftsliv/vara-simhallar/osterbybruks-simhall/",
    "Österbybruks simhall - Östhammars kommun",
    "Etagebyggd sim & sporthall, med simhallen två plan ner (hiss finns i entrén).",
    "https://www.osthammar.se/contentassets/bf1e31bce9c34c149fe4c665adffbe39/simhall-osterbybruk_1880.jpg",
    "Simhall-Österbybruk_1880.jpg",
    224032,
    "ba66ae485e60a79c95925900a3cc5896c7f73359407ffc68ecdbd7df5e1d75d3",
    "image/jpeg",
    [
      "https://roslagen.se/hostlov/",
      "Höstlov i Roslagen | Hemsökt & utsökt",
      true,
      "Österbybruks simhall 25-metersbassäng och en mindre bassäng för barn. Hitta hit: Herrgårdsvägen 4, Österbybruk"
    ],
    "Kommunens officiella bassängbild visar långa bänkar längs väggen på bassängdäcket. Uppgiften avser vanliga sittplatser vid badet, inte en separat relaxavdelning eller bord vid privat bokning."
  ],
  [
    "allehallen",
    [
      "Alléhallen",
      "Hallsbergs kommun",
      "1861",
      "Alléhallen",
      "Södra Allén 6",
      "indoor",
      false
    ],
    "https://www.hallsberg.se/kultur-och-fritid/allehallens-simhall-och-gym.html",
    "https://www.hallsberg.se/kultur-och-fritid/allehallens-simhall-och-gym/badet.html",
    "Badet - Hallsbergs kommun",
    "Information om bassängerna, simskola, babysim med mera.",
    "https://www.hallsberg.se/images/18.50e484e91693880495d1c9b/1697787341067/Toppbild%20webben%20-%20pool.webp",
    "",
    51830,
    "846f58b8d07cb9b51ec1fb140564bb35b3afbdb31e2a4fba759875b8fe8abea9",
    "image/webp",
    [
      "https://simhallar.se/hallsberg/",
      "Badhus i Hallsberg – Alléhallens simhall och gym, öppettider",
      true,
      "Alléhallens simhall och gym, Södra Allén 6"
    ],
    "Alléhallens officiella inomhusbild visar bord och stolar på bassängdäcket vid lekpoolen. Kommunen anger dessutom att caféet kan nås inifrån badet. Avser inomhusbadets vanliga sittyta, inte det separata sommaröppna soldäcket eller en särskild spaavdelning.",
    [
      "https://www.hallsberg.se/kultur-och-fritid/allehallens-simhall-och-gym/cafeet.html",
      "Caféet - Hallsbergs kommun",
      true,
      "Det går också bra att handla inifrån badet."
    ]
  ],
  [
    "bro-simhall",
    [
      "Bro simhall",
      "Upplands-Bro kommun",
      "0139",
      "Bro simhall",
      "Bro centrum 1",
      "indoor",
      false
    ],
    "https://www.upplands-bro.se/uppleva-och-gora/simhallen.html",
    "https://www.upplands-bro.se/uppleva-och-gora/simhallen/vara-bassanger.html",
    "Våra bassänger - Upplands-Bro",
    "Den stora bassängen är en 25-metersbassäng med sex banor.",
    "https://www.upplands-bro.se/images/18.7df5c6ed182e8f937ad3a09/1662198482784/Simhallen%20stora%20bass%C3%A4ngen2.%20Foto%20Susanne%20Lindqvist.JPG",
    "Bild över stora bassängen i Bro simhall",
    90728,
    "3c1b16db7cd0596dd023ded46bfad6ebba66839f7d42c9dceebac03aa4e2570a",
    "image/jpeg",
    [
      "https://trampoolin.com/upplands-bro-simhall/",
      "Babysim, Simskola & Vuxensim i Upplands Bro, Bro Simhall",
      true,
      "I Brohuset ligger våra två bassänger i Upplands Bro."
    ],
    "Kommunens officiella bild visar flera fristående bänkar längs bassängdäcket vid den stora bassängen i befintliga Bro simhall. Uppgiften avser vanliga sittplatser vid badet, inte en separat spaavdelning eller det planerade nya badhuset."
  ],
  [
    "ljusne-inomhusbad",
    [
      "Ljusne inomhusbad",
      "Söderhamns Babysim",
      "2182",
      "Ljusne inomhusbad",
      "Hagavägen 1",
      "indoor",
      true
    ],
    "https://www.soderhamn.se/sidor/uppleva-och-gora/hallar-och-idrottsanlaggningar/idrottsanlaggningar/ljusne-inomhusbad.html",
    "https://www.svenskalag.se/soderhamnsbabysim",
    "Söderhamns Babysim",
    "Vår förening har från och med 241001- skött driften av Ljusne inomhusbad.",
    "https://images.svenskalag.se/b7079d71-4fed-4d20-9188-e379b5d62a07/Ljusne%20simhall.jpg?0",
    "",
    116278,
    "eb95d55a88fca9b1750e71f079f15fddda2e8297d604df07bf43a5aecfb51df2",
    "image/jpeg",
    [
      "https://www.soderhamn.se/sidor/uppleva-och-gora/hallar-och-idrottsanlaggningar/idrottsanlaggningar/ljusne-inomhusbad.html",
      "Ljusne inomhusbad - Söderhamns kommun",
      true,
      "Förfrågan och tidsbokning sker via Rbok men hanteras av Söderhamns Babysim"
    ],
    "Driftföreningens officiella bild visar fåtöljer och soffmöbler på bassängdäcket i Ljusne inomhusbad. Uppgiften avser denna bokningsbara varmvattenbassäng, inte en separat spaavdelning eller fri drop-in.",
    null,
    {
      "ownerCanonical": false,
      "checkedAt": "2027-01-02T13:03:00Z"
    }
  ],
  [
    "langbrohallen",
    [
      "Långbrohallen",
      "Långbrohallen AB",
      "0180",
      "Långbrohallen",
      "Stora Kvinns väg 93",
      "indoor",
      false
    ],
    "https://www.langbrohallen.se/",
    "https://monasimskola.com/platser/simskola-stockholm/langbrohallen/",
    "Långbrohallen - Monas simskola",
    "Med längd på 25 meter, bredd på 5,5 och djup på 90 cm är detta en av våra trevligaste bassänger.",
    "https://monasimskola.com/wp-content/uploads/2024/06/langbrohallen.jpg",
    "",
    84224,
    "14ef1c96cda4b1fad679ffb8df2dd763655a36b1107c58e21097bdb2d53165cc",
    "image/jpeg",
    [
      "https://alvsjoaiksimning.se/langbrohallen",
      "Långbrohallen – simskola och crawlkurs i Älvsjö | Älvsjö AIK Simning",
      true,
      "Hallen drivs av Långbrohallen AB."
    ],
    "Simskolans aktuella lokalsida visar en rad röda fristående bänkar längs bassängdäcket i Långbrohallen. Hallens eget besöksunderlag och den lokala simklubben bekräftar samma hall. Avser ordinarie sittplatser vid badet; kontrollera när allmänheten får tillgång till bassängen.",
    [
      "https://www.langbrohallen.se/",
      "Långbrohallen.se | En sim- och idrottshall i Älvsjö",
      true,
      "ÖPPETTIDER SIMHALLEN ALLMÄNHETENS BAD:"
    ],
    {
      "checkedAt": "2027-01-02T13:03:00Z"
    }
  ],
  [
    "lunnevibadet",
    [
      "Lunnevibadet",
      "Grästorps kommun",
      "1444",
      "Lunnevibadet",
      "Lunnevivägen 4",
      "indoor",
      false
    ],
    "https://www.grastorp.se/uppleva-och-gora/lunnevibadet.html",
    "https://www.grastorp.se/uppleva-och-gora/lunnevibadet.html",
    "Lunnevibadet - Startsida",
    "Här finns bassänger för bad och lek, motionssim, bubbelpool, bastu och ett café - perfekt för hela familjen!",
    "https://www.grastorp.se/images/18.7d6accc918fc2e13e599c29/1718024795475/Lunnevibadet%20rutschkana%20och%20bass%C3%A4nger.jpg",
    "",
    91503,
    "9e2b39fde17ab084104f5302c0e914aafcd67b4c3e89270b3b711e6099102fd4",
    "image/jpeg",
    [
      "https://www.vastsverige.com/grastorp/produkter/lunnevibadet/",
      "Lunnevibadet Grästorp",
      true,
      "Lunnevibadet Lunnevivägen 4"
    ],
    "Grästorps kommuns officiella bassängbild visar fåtöljer på bassängdäcket. Den regionala besöksorganisationen bekräftar samma inomhusbad. Avser vanlig möblerad sittyta vid badet, inte en separat spaavdelning eller utebastun.",
    null,
    {
      "checkedAt": "2027-01-02T13:03:00Z"
    }
  ],
  [
    "kustparksbadet",
    [
      "Kustparksbadet",
      "Gotlands Idrottscenter",
      "0980",
      "Kustparksbadet",
      "Kustparksvägen 10",
      "indoor",
      false
    ],
    "https://www.gotlandsidrottscenter.se/tr%C3%A4na/simhallen-21361321",
    "https://www.gotlandsidrottscenter.se/tr%C3%A4na/simhallen-21361321",
    "Simhallen | Gotlands IdrottsCenter",
    "Välkommen till Kustparksbadet. Här kan du motionssimma, ta ett avslappnande bad eller utföra andra vattenaktiviteter.",
    "https://dst15js82dk7j.cloudfront.net/174583/91491524-Ra742.jpg",
    "",
    29942,
    "5f349ece2ebd8954af26cf92b1f0c36bc09da578d6da4b21ab70a8ffa8d2e9ca",
    "image/jpeg",
    [
      "https://gotland.se/kultur-och-fritid/idrott-motion-och-friluftsliv/simhallar/kustparksbadet",
      "Kustparksbadet | Region Gotland",
      true,
      "Kustparksbadet drivs av Gotlands Idrottscenter. Här köper Region Gotland in tider för allmänhetens bad."
    ],
    "Gotlands Idrottscenters officiella bassängbild visar mörka sittmöbler längs pooldäcket, vid sidan av bassängen. Region Gotland bekräftar allmänbad på samma anläggning. Uppgiften avser ordinarie sittyta, inte en separat relaxavdelning.",
    null,
    {
      "ownerCanonical": false,
      "checkedAt": "2027-01-02T13:03:00Z"
    }
  ],
  [
    "nybro-simhall",
    [
      "Nybro simhall",
      "Nybro kommun",
      "0881",
      "Nybro simhall",
      "Storgatan 42",
      "indoor",
      false
    ],
    "https://nybrosimhall.se/",
    "https://nybro.se/uppleva-gora/idrott-motion/sport-och-fritidsanlaggningar/badanlaggningar/nybro-simhall/",
    "Nybro kommun » Nybro simhall | Badanläggningar",
    "I Nybro simhall kan du simma, hoppa, leka, basta, bada bubbelbad och mycket mer.",
    "https://nybro.se/wp-content/uploads/2025/03/simhall2-615x461.png",
    "Nybro simhall",
    132584,
    "9a237a777462b8d9312c3f919a266d90bbe86cedd90a1c1e90790d734b9471a4",
    "image/png",
    [
      "https://glasriket.se/resa/nybro-simhall/",
      "Nybro simhall - Glasriket",
      true,
      "Simhallen innehåller 25 metersbassäng med flera uppdelade banor."
    ],
    "Nybro kommuns officiella bassängbild visar bord, stolar och vilstolar på bassängdäcket. Den regionala besöksorganisationen bekräftar samma simhall. Uppgiften avser vanliga sitt- och vilplatser, inte en separat spaavdelning.",
    null,
    {
      "checkedAt": "2027-01-02T13:03:00Z"
    }
  ],
  [
    "norsjo-simhall",
    [
      "Norsjö simhall",
      "Norsjö kommun",
      "2417",
      "Norsjö simhall",
      "Skolgatan 25",
      "indoor",
      false
    ],
    "https://norsjo.se/kultur-fritid/norsjoarena/simhall/",
    "https://norsjo.se/kultur-fritid/norsjoarena/simhall/",
    "Norsjö simhall - Norsjö kommun",
    "Här kan du motionssimma, leka och plaska i stora bassängen och i barnpoolen.",
    "https://norsjo.se/wp-content/uploads/2022/10/simhall-stora-480x270.png",
    "Stora bassängen i simhallen, Norsjö.",
    216603,
    "17ebb69890d12632a60b9561341e15a6ed590ea15f4a64cefe5f39e3f7c25280",
    "image/png",
    [
      "https://badplats.nu/norsjo/norsjo-simhall/",
      "Norsjö simhall i Norsjö",
      true,
      "Norsjö simhall Skolgatan 25 935 32 Norsjö"
    ],
    "Norsjö kommuns officiella bassängbild visar stolar och bord på bassängdäcket vid stora bassängen, inklusive sittplatser för barn. Uppgiften gäller befintlig simhall på Skolgatan, inte planerad ny simhall eller separat relaxavdelning.",
    [
      "https://norsjo.e-serve.se/facilities/simhalleninorsjo",
      "Norsjö simhall",
      false,
      "Om Norsjö simhall"
    ],
    {
      "checkedAt": "2027-01-02T13:03:00Z"
    }
  ],
  [
    "malmabadet",
    [
      "Malmabadet",
      "Köpings kommun",
      "1983",
      "Malmabadet",
      "Parkvägen 3",
      "indoor",
      false
    ],
    "https://koping.se/kultur-fritid--natur/simma-och-bada/malmabadet.html",
    "https://koping.se/kultur-fritid--natur/simma-och-bada/malmabadet/simma-och-lek-hos-oss/bassang-och-omkladning.html",
    "Bassäng och omklädning - Köpings kommun",
    "Bassängen är 25 x 8 meter. I ena änden sluttar botten och har en rutschbana för barnen.",
    "https://koping.se/images/200.4c15c6b18f5376c03f65706/1715851272770/54144BCE-D21B-439E-A7C6-66A62C19545E.jpeg",
    "",
    152877,
    "a72a8580604744212e0793b415742212beb11301dea6240804a9d7363ad7a9c1",
    "image/jpeg",
    [
      "https://badplats.nu/koping/malmabadet/",
      "Malmabadet i Kolsva",
      true,
      "Malmabadet Parkvägen 3 731 12 Kolsva"
    ],
    "Köpings kommuns officiella bild visar stolar vid den grunda delen av Malmabadets bassäng. Kommunens separata besöksinformation anger även matplatser för medhavd matsäck. Avser vanliga sittplatser vid badet; inte separat relaxavdelning.",
    [
      "https://koping.se/kultur-fritid--natur/simma-och-bada/malmabadet/simma-och-lek-hos-oss/fika-och-ata.html",
      "Fika och äta - Köpings kommun",
      true,
      "Det finns matplatser där du kan äta din medhavda matsäck."
    ],
    {
      "checkedAt": "2027-01-02T13:03:00Z"
    }
  ],
  [
    "oxievangsbadet",
    [
      "Oxievångsbadet",
      "Malmö stad",
      "1280",
      "Oxievångsbadet",
      "Keramikvägen 122",
      "indoor",
      false
    ],
    "https://malmo.se/Uppleva-och-gora/Bada-och-simma/Oxievangsbadet.html",
    "https://malmo.se/Uppleva-och-gora/Bada-och-simma/Oxievangsbadet/Besok-Oxievangsbadet/Badets-olika-delar.html",
    "Badets olika delar - Malmö stad",
    "16 sittplatser vid bassängerna för mat och paus.",
    "https://malmo.se/images/18.35f28b8a1706703719d4df6/1583142304218/Pool3.jpg",
    "",
    531022,
    "fd09df05c1943d634510caadff73313c211f466288848970780468c3f30aa50a",
    "image/jpeg",
    [
      "https://www.skran.se/start/?ID=281656",
      "Simklubben Ran — Simskola",
      true,
      "Kurserna hålls på följande anläggningar: Simhallsbadet Oxievångsbadet Rosengårdsbadet"
    ],
    "Malmö stad anger 16 sittplatser vid bassängerna för mat och paus och visar dessutom vilstolar i den officiella bassängbilden. Avser inomhusbadets sittplatser. Vid kontrollen 2 januari var badet stängt för renovering med planerad återöppning 6 januari 2027.",
    [
      "https://malmo.se/Uppleva-och-gora/Bada-och-simma/Oxievangsbadet/Besok-Oxievangsbadet/Kafe.html",
      "Kafé - Malmö stad",
      true,
      "Oxievångsbadets kafé, med servering både i entrén och vid bassängerna, erbjuder drycker, mat, fika och glass."
    ],
    {
      "checkedAt": "2027-01-02T13:03:00Z"
    }
  ]
];
const checkedAt="2027-01-02T12:56:30Z";
export const indoorSeatingPhotoReviews158=dossiers.map(([id,destination,website,url,,proof,,,,digest,,,guidance,,options])=>({
 market:"se",facilityId:id,sectionId:id,key:"relaxArea",available:true,destination,website,url,checkedAt:options?.checkedAt??checkedAt,validTo:"2027-06-30",digest,proof,guidance
}));
export const isIndoorSeatingPhoto158=url=>dossiers.some(d=>d[3]===url);
const invisible=($,n)=>n.closest("[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike").length||n.parents().addBack().toArray().some(x=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(x).attr("style")??""));
const absolute=(src,url)=>{try{return new URL(src,url).href}catch{return ""}};
function verifyArticle(html,url,title,canonical,proof){
 const page=nordicPageFingerprint(html,url);
 if(page.title!==title||page.canonical!==(canonical?url:"")||!page.text.includes(proof))throw Error("Changed indoor seating venue identity or visible evidence");
 return page.text;
}
export function verifyIndoorSeatingPages158(url,owner,other,service){
 const dossier=dossiers.find(d=>d[3]===url);
 if(!dossier)throw Error("Unknown indoor seating article");
 const [, , , , title,proof,photo,alt,,,,[otherUrl,otherTitle,otherCanonical,otherProof],,serviceProof,options]=dossier;
 const $=load(owner);
 const n=$("img[src],img[data-src]").filter((_,e)=>["src","data-src"].some(a=>$(e).attr(a)&&absolute($(e).attr(a),url)===photo));
 if($("base,head meta[http-equiv=refresh i]").length||n.length!==1||(n.attr("alt")??"")!==alt||invisible($,n))throw Error("Changed indoor seating photograph binding");
 let text=verifyArticle(owner,url,title,options?.ownerCanonical!==false,proof);
 verifyArticle(other,otherUrl,otherTitle,otherCanonical,otherProof);
 if(serviceProof)text+=" "+verifyArticle(service,...serviceProof);
 return text;
}
export function verifiedIndoorSeatingBytes158(url,bytes){
 const dossier=dossiers.find(d=>d[3]===url);
 if(!dossier||!(bytes instanceof Uint8Array))throw Error("Unknown indoor seating photograph");
 const expected=dossier[8],digest=dossier[9],type=dossier[10];
 const signature=type==="image/jpeg"?bytes.subarray(0,3).join(",")==="255,216,255":type==="image/png"?bytes.subarray(0,8).join(",")==="137,80,78,71,13,10,26,10":bytes.subarray(0,4).join(",")==="82,73,70,70"&&bytes.subarray(8,12).join(",")==="87,69,66,80";
 if(bytes.byteLength!==expected||!signature||createHash("sha256").update(bytes).digest("hex")!==digest)throw Error("Changed indoor seating photograph");
 return digest;
}
export async function readIndoorSeatingPhoto158(url,fetchOfficial,fetchImpl=fetch){
 const dossier=dossiers.find(d=>d[3]===url);
 if(!dossier)throw Error("Unknown indoor seating article");
 const photo=dossier[6],type=dossier[10],size=dossier[8],other=dossier[11],service=dossier[13];
 const [a,b,c]=await Promise.all([fetchOfficial(url),fetchOfficial(other[0]),service?fetchOfficial(service[0]):undefined]);
 const text=verifyIndoorSeatingPages158(url,a,b,c);
 const r=await fetchSourceResponse(photo,{redirect:"error",headers:{accept:type},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.redirected||r.url!==photo||r.headers.has("refresh")||(r.headers.get("content-type")??"").split(";")[0]!==type||
   (r.headers.has("content-length")&&Number(r.headers.get("content-length"))!==size)){await r.body?.cancel();throw Error("Indoor seating photo unavailable or changed");}
 return {digest:verifiedIndoorSeatingBytes158(url,await readSourceResponse(r,"bytes")),text};
}

