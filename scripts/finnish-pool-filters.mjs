import { load } from "cheerio";
import { helsinkiFilterProof } from "./fi-helsinki-filters.mjs";
import { publicFilters } from "./fi-public-filters.mjs";
import { municipalFilters } from "./fi-municipal-filters.mjs";
import { dateIn } from "./finnish-pool-hours-shared.mjs";

// Finnish municipal pool filter refresh, independent of the hours refresh
// (the Aarhus/Copenhagen/Funen pattern): each venue's own official page is
// fetched once per run and only the amenities whose exact evidence phrase
// is present on the current page are (re)confirmed. Silence never turns a
// filter off, steam (höyry) is never sauna evidence, a springboard
// (ponnahduslauta) is never a diving tower, and a previous explicit
// "false" is never overwritten by a positive phrase. Identity is anchored
// on the exact h1 plus the catalogue identity (name/operator/municipality
// code/website); a changed page throws and the last-good section is kept.
//
// Evidence verified against the live official pages 2026-12-11 (Espoo,
// Vantaa, Oulu in run 1; Helsinki Urheiluhallit, Tampere, Jyväskylä,
// Kajaani, Kuopio, Lahti, Pori in run 2). Venues whose proof lives only on
// shared/sub pages (Turku; Kaukavesi beyond gym) are deliberately not
// wired for those filters yet; their seed facts stay as reviewed. A
// vesihieronta-/virkistysallas is never hotTub evidence, and a diving
// tower closed for renovation (Vuosaari) or open only for school swims
// (Kallio) is never wired true.
const espoo = slug => `https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit/${slug}-uimahalli`;
const vantaa = slug => `https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/${slug}-uimahalli`;
const oulu = slug => `https://www.ouka.fi/uimahallit/${slug}`;
const accessibleEspoo = /Uimahallin tilat ovat esteettömiä/u;
const hydrohex = /Hydrohex-virtuaalivesijumpp/u;
const vantaaSauna = [/kaksi saunaa/u, /leppoisammille löylyille/u];

const venues = new Map([
  ...municipalFilters, ...publicFilters,
  ["fi-espoonlahden-uimahalli", { name: "Espoonlahden uimahalli", operator: "Espoo", code: "049", url: espoo("espoonlahden"), amenities: {
    gym: /kuntosali, HUR-sali, vapaaharjoittelusali, kahvila/u,
    cafe: /kuntosali, HUR-sali, vapaaharjoittelusali, kahvila/u,
    classes: hydrohex, accessible: accessibleEspoo } }],
  ["fi-keski-espoon-uimahalli", { name: "Keski-Espoon uimahalli", operator: "Espoo", code: "049", url: espoo("keski-espoon"), amenities: {
    sauna: /tavallisten saunojen lisäksi aromasauna/u,
    hotTub: /Poreallas: veden lämpötila 31/u,
    gym: /Uimahallissa on kuntosali ja kahvio/u,
    cafe: /Uimahallissa on kuntosali ja kahvio/u,
    classes: hydrohex, accessible: accessibleEspoo } }],
  ["fi-leppavaaran-uimahalli", { name: "Leppävaaran uimahalli", operator: "Espoo", code: "049", url: espoo("leppavaaran"), amenities: {
    sauna: /normaalit saunat ja höyrysaunat/u,
    hotTub: /2 poreallasta, veden lämpötila 31/u,
    gym: /Leppävaaran uimahallin kuntosali/u,
    cafe: /Café Windyday/u,
    classes: hydrohex,
    divingTower: /3 ja 5 metrin hyppytelineet sekä 1 ja 3 metrin ponnahduslaudat/u,
    accessible: accessibleEspoo } }],
  ["fi-matinkylan-uimahalli", { name: "Matinkylän uimahalli", operator: "Espoo", code: "049", url: espoo("matinkylan"), amenities: {
    gym: /kahvio, kuntosali ja liikuntasali/u,
    cafe: /kahvio, kuntosali ja liikuntasali/u,
    classes: hydrohex, accessible: accessibleEspoo },
    extraSources: [{ h1: "Matinkylän uimahalli on valmistunut - Espoon uusin uimahalli hyödyntää lämmityksessä uusiutuvia energiamuotoja",
      url: "https://www.espoo.fi/fi/uutiset/2022/01/matinkylan-uimahalli-on-valmistunut-espoon-uusin-uimahalli-hyodyntaa-lammityksessa-uusiutuvia",
      amenities: { relaxArea: /monitoimi-kuntoutusallas poreiluistuimin/u } }] }],
  ["fi-hakunilan-uimahalli", { name: "Hakunilan uimahalli", operator: "Vantaa", code: "092", url: vantaa("hakunilan"), amenities: {
    sauna: vantaaSauna,
    hotTub: /Porealtaaseen on esteetön pääsy loivan luiskan kautta/u,
    gym: /Hallissa toimii myös kuntosali/u,
    classes: /järjestetään vesijumppia/u,
    babysim: /Vauvauintia hallissa järjestää Folkhälsan ry/u,
    accessible: /allasnosturi 25 metrin altaan yhteydessä/u,
    relaxArea: /25 metrin allas, opetusallas, lasten kahluuallas, kylmävesiallas ja terapia-allas/u } }],
  ["fi-korson-uimahalli", { name: "Korson uimahalli", operator: "Vantaa", code: "092", url: vantaa("korson"), amenities: {
    sauna: /Sauna on miesten\/naisten pukutilan yhteydessä/u,
    classes: /järjestää uimahallissa ohjattua vesiliikuntaa/u },
    absent: { accessible: /Isoon\/syvään altaaseen ei ole esteetöntä pääsyä/u } }],
  ["fi-martinlaakson-uimahalli", { name: "Martinlaakson uimahalli", operator: "Vantaa", code: "092", url: vantaa("martinlaakson"), amenities: {
    sauna: vantaaSauna,
    gym: /Hallissa on myös kuntosali/u,
    classes: /järjestetään vesijumppia/u,
    accessible: /Isoon\/syvään altaaseen on esteetön pääsy loivien portaiden avulla/u } }],
  ["fi-myyrmaen-uimahalli", { name: "Myyrmäen uimahalli", operator: "Vantaa", code: "092", url: vantaa("myyrmaen"), amenities: {
    // The read-more ellipsis splits "kaksi saunaa" in the raw HTML.
    sauna: [/molemmilla puolilla kaksi saun/u, /leppoisammille löylyille/u],
    hotTub: /Porealtaaseen on esteetön pääsy allashissin tai loivien portaiden avulla/u,
    gym: /urheilutalon kuntosalit ja liikuntasalit sekä kahvila/u,
    classes: /järjestää uimahallissa, kuntosalilla ja liikuntasalissa ohjattua liikuntaa/u,
    cafe: /urheilutalon kuntosalit ja liikuntasalit sekä kahvila/u,
    accessible: /siirrettävä allasnosturi/u,
    relaxArea: /opetusallas, lasten kahluuallas, kylmävesiallas, terapia-allas ja hyppyallas/u } }],
  ["fi-tikkurilan-uimahalli", { name: "Tikkurilan uimahalli", operator: "Vantaa", code: "092", url: vantaa("tikkurilan"), amenities: {
    // Read-more ellipsis splits the second half of this sentence in raw HTML.
    sauna: /Miesten tilojen yhteydessä on kolme saunaa/u,
    gym: /Hallissa on myös kuntosali sekä liikuntasali/u,
    classes: /järjestää uimahallissa, kuntosalilla ja liikuntasalissa ohjattua liikuntaa/u,
    divingTower: /10 metrin hyppytorni/u,
    accessible: /siirrettävä allasnosturi/u } }],
  ["fi-haukiputaan-uimahalli-vesi-jatuli", { name: "Haukiputaan uimahalli Vesi-Jatuli", h1: "Uimahalli Vesi-Jatuli",
    operator: "Oulu", code: "564", url: oulu("uimahalli-vesi-jatuli"), amenities: {
    sauna: /Uimahallissa on höyrysaunat, tilaussaunaosasto/u,
    babysim: /vauvauinnin aikana/u,
    accessible: [/invanostin/u, /invalidiluiska/u],
    relaxArea: /monitoimiallas, jossa on vesihieronta- ja niskasuihkut, vesiporepenkki ja invanostin/u } }],
  ["fi-linnanmaan-uimahalli", { name: "Linnanmaan uimahalli", operator: "Oulu", code: "564", url: oulu("linnanmaan-uimahalli"), amenities: {
    sauna: /Esteetön sauna on erillisen esteettömän pukutilan yhteydessä/u,
    gym: /Kuntosali on yleisövuoroilla kuntalaisten käytössä/u,
    classes: /Ohjaajien ohjaamat vesivoimistelut/u,
    babysim: /\(vauvauinti\)/u,
    accessible: /allasnostin \(liikuntarajoitteisille\)/u } }],
  ["fi-raatin-uimahalli", { name: "Raatin uimahalli", operator: "Oulu", code: "564", url: oulu("raatin-uimahalli"), amenities: {
    sauna: /Sauna on miesten\/naisten pukutilan yhteydessä/u,
    gym: /hyvin varustettu kuntosali/u,
    cafe: /Raatin liikuntakeskuksessa toimii kahvila/u,
    accessible: /Isoon\/syvään altaaseen on esteetön pääsy allashissin tai loivien portaiden avulla/u } }],
  // Helsinki Urheiluhallit: no <main>, single h1 "URHEILUHALLIT <X>".
  ["fi-kontulan-uimahalli", { name: "Kontulan uimahalli", h1: "URHEILUHALLIT KONTULA",
    operator: "Helsinki", code: "091", url: "https://www.urheiluhallit.fi/hallit/kontula/", amenities: {
    sauna: /kylmävesiallas, vesihieronta-allas ja sauna/u,
    gym: /Kontulan kuntosali on/u,
    classes: /Kontulassa järjestetään ryhmäliikuntaa sekä salissa että vedessä/u,
    accessible: /allasalueelle pääsee esteettömällä hissillä/u,
    relaxArea: /kylmävesiallas, vesihieronta-allas ja sauna/u } }],
  ["fi-makelanrinteen-uintikeskus", { name: "Mäkelänrinteen uintikeskus", h1: "URHEILUHALLIT MÄKELÄNRINNE",
    operator: "Helsinki", code: "091", url: "https://www.urheiluhallit.fi/hallit/makelanrinne/", amenities: {
    sauna: /Hallissa on lisäksi saunat ja höyrysaunat/u,
    gym: /Mäkelänrinteen vuonna 2022 laajennettu kuntosali/u,
    classes: /Mäkelänrinteessä järjestetään yli 100 ryhmäliikuntatuntia/u,
    divingTower: /Hyppyaltaassa on 10-metrin hyppytorni/u,
    cafe: /Kahvila Uppopulla/u,
    accessible: /Mäkelänrinteessä on esteetön pääsy kaikkiin tiloihin/u,
    relaxArea: /vesihieronta- ja virkistysallas, kahluuallas/u } }],
  ["fi-malmin-uimahalli", { name: "Malmin uimahalli", h1: "URHEILUHALLIT MALMI",
    operator: "Helsinki", code: "091", url: "https://www.urheiluhallit.fi/hallit/malmi/", amenities: {
    sauna: /rentoutua tavallisessa saunassa tai höyrysaunassa/u,
    gym: /Malmin monipuolinen kuntosali/u,
    classes: /järjestetään lisäksi Hydrobic- ja vesivoimistelutunteja/u,
    cafe: /Kahvila Pelinainen/u,
    accessible: /Allasalueella on allashissi ja loivat portaat/u,
    relaxArea: /opetusallas, vesihieronta- ja virkistysallas sekä kylmävesiallas/u } }],
  ["fi-siltamaen-uimahalli", { name: "Siltamäen uimahalli", h1: "URHEILUHALLIT SILTAMÄKI",
    operator: "Helsinki", code: "091", url: "https://www.urheiluhallit.fi/hallit/siltamaki/", amenities: {
    sauna: /rentoutua tavallisessa saunassa tai vihtasaunassa/u,
    gym: /Siltamäessä on keskikokoinen kuntosali/u,
    classes: /Siltamäessä järjestetään vesiliikuntatunteja/u,
    babysim: /Siltamäessä järjestetään vauvauintia/u,
    accessible: /allasalueella on allashissi/u } }],
  ["fi-toolon-uimahalli", { name: "Töölön uimahalli", h1: "URHEILUHALLIT TÖÖLÖ",
    operator: "Helsinki", code: "091", url: "https://www.urheiluhallit.fi/hallit/toolo/", amenities: {
    sauna: /rentoutua saunassa tai höyrysaunassa/u,
    gym: /Töölön kuntosali on/u,
    classes: /järjestetään lisäksi vesiliikuntatunteja/u,
    cafe: /Lounaskahvila Welldone/u,
    accessible: /allasalueelle pääsee hissillä/u,
    relaxArea: /hieronta- ja virkistysallas sekä kylmävesiallas/u } }],
  ["fi-urheiluhallit-kallio", { name: "Urheiluhallit Kallio", h1: "URHEILUHALLIT KALLIO",
    operator: "Helsinki", code: "091", url: "https://www.urheiluhallit.fi/hallit/kallio/", amenities: {
    sauna: /rentoutua saunassa\./u,
    gym: /Kallion kuntosalilla on/u,
    classes: /Kalliossa järjestetään monipuolisesti ryhmäliikuntaa/u,
    accessible: /Isossa altaassa on allashissi/u,
    relaxArea: /opetusallas, vesihieronta-allas sekä kylmävesiallas/u },
    absent: { divingTower: /Hyppytorni \(avoinna vain koululaisuinneissa\)/u } }],
  ["fi-vuosaaren-uimahalli", { name: "Vuosaaren uimahalli", h1: "URHEILUHALLIT VUOSAARI",
    operator: "Helsinki", code: "091", url: "https://www.urheiluhallit.fi/hallit/vuosaari/", amenities: {
    // DivingTower deliberately not wired: towers out of use until
    // 25.1.2027 (renovation). Monitoimiallas is in use (allasalue 2):
    // vauvauinnit Sat-Sun 8-10 (verified official 2026-12-12).
    babysim: /la-su klo 8\.00-10\.00 \(vauvauinnit\), 32-33 °C/u,
    gym: /Vuosaaressa on kolme eri tavoin varusteltua kuntosalia/u,
    classes: /Vuosaaressa järjestetään sekä salissa pidettävää ryhmäliikuntaa että vesiliikuntaa/u,
    cafe: /Cafeteria Vuokki/u,
    accessible: /esteettömyyttä tukevat muun muassa allashissi/u,
    relaxArea: /Vesihieronta-\/virkistysallas/u } }],
  // Tampere: sauna proof is on shared pages except Uintikeskus; seed keeps it.
  ["fi-hervannan-uimahalli", { name: "Hervannan uimahalli", operator: "Tampere", code: "837",
    url: "https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/hervannan-uimahalli", amenities: {
    gym: /Hervannan uimahallin yhteydessä on kuntosali/u,
    classes: /Virtuaalivesijumppanäyttö on matalassa päässä/u },
    absent: { accessible: [/Allasalueelle käynti ainoastaan portaita pitkin/u, /ei ole invanostinta/u] } }],
  ["fi-pyynikin-uimahalli", { name: "Pyynikin uimahalli", operator: "Tampere", code: "837",
    url: "https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/pyynikin-uimahalli", amenities: {
    hotTub: /kahluuallas\s*poreallas\s*kylmäallas/u,
    classes: /virtuaalivesijumppanäyttö/u,
    divingTower: /hyppytorni ja ponnahduslaudat/u,
    accessible: /kylmäallas\s*invanostin\s*hyppytorni/u },
    extraSources: [{ h1: "Pyynikin uimahalli",
      url: "https://www.suomi.fi/palvelut/palvelupiste/pyynikin-uimahalli-tampereen-kaupunki/abe31a48-d6f7-4567-a901-b5aaf6bde1fd",
      // External gym operator in the premises; separate admission.
      amenities: { gym: /tiloissa toimii myös ulkopuolinen kuntosaliyrittäjä/u } }] }],
  ["fi-tampereen-uintikeskus", { name: "Tampereen uintikeskus", operator: "Tampere", code: "837",
    url: "https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/tampereen-uintikeskus", amenities: {
    sauna: /Sauna- ja pesutiloista pitää lähteä pois/u,
    gym: /Kuntosali on yleensä avoinna silloin kuin uimahallikin/u,
    classes: /Vesijumpan ohjeita näet näyttöruuduilta/u,
    divingTower: /kaksi 3 metrin hyppytasoa/u,
    cafe: /toimii Kahvila Kaleva/u,
    accessible: /Henkilönostin on käytössä opetusaltaassa/u } }],
  ["fi-tesoman-uimahalli", { name: "Tesoman uimahalli", operator: "Tampere", code: "837",
    url: "https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/tesoman-uimahalli", amenities: {
    hotTub: /lastenallas\s*poreallas\s*kylmävesiallas/u,
    gym: /Kuntosali sijaitsee Tesoman jäähallin puolella/u,
    classes: /Virtuaalivesijumppa on käytettävissä aina silloin/u,
    divingTower: /3 metrin hyppyteline ja 1 metrin ponnahduslauta/u,
    cafe: /toimii Kahvila Tesoma/u },
    extraSources: [{ h1: "Hyvä tietää uimahallien ja maauimalan käytöstä",
      url: "https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/hyva-tietaa-uimahallien-ja-maauimalan-kaytosta",
      // Pool lift winter-season only.
      amenities: { accessible: /Tesoman uimahallissa \(vain talvikaudella\)[^.]*invanostin altaaseen/u } }] }],
  ["fi-vesiliikuntakeskus-aaltoalvari", { name: "Vesiliikuntakeskus AaltoAlvari", operator: "Jyväskylä", code: "179",
    url: "https://www.jyvaskyla.fi/liikunta/liikuntapaikat/uimahallit/aaltoalvari", amenities: {
    sauna: /puulämmitteiseen vastasaunaan pääsee saunomaan yleisten saunavuorojen aikana/u,
    gym: /Uinti- ja kuntosaliaika pukeutumisineen kolme tuntia/u,
    classes: /AaltoAlvarissa on käytössä Virtuaalivesijumppa/u,
    cafe: /AaltoAlvarin kahviopalveluista vastaa Cafe Pukkari/u },
    extraSources: [
      { h1: "AaltoAlvarin altaat, hyppyajat ja muut tilat",
        url: "https://www.jyvaskyla.fi/liikunta/liikuntapaikat/uimahallit/aaltoalvari/aaltoalvarin-altaat",
        amenities: {
          hotTub: /Aaltoallas, poreallas, kuohuallas ja liukumäet/u,
          babysim: /Altaassa järjestetään mm\. vauvauintia ja uimakouluja/u,
          divingTower: /hyppytelineet ja ponnahduslaudat 1, 3 ja 5 metrin korkeudessa\. Hyppypaikat ovat asiakkaiden vapaassa käytössä hyppyaikoina/u,
          relaxArea: /AaltoAlvarissa on kaksi kylmävesiallasta/u,
        } },
    ], }],
  ["fi-vaajakosken-uimahalli-wellamo", { name: "Vaajakosken uimahalli Wellamo", h1: "Uimahalli Wellamo",
    operator: "Jyväskylä", code: "179",
    url: "https://www.jyvaskyla.fi/liikunta/liikuntapaikat/uimahallit/wellamo", amenities: {
    sauna: /uimahallin saunassa, pesu- tai pukuhuonetiloissa/u,
    gym: /uintivuoron aikana kuntosali on avoinna kaikille/u,
    cafe: /kassa- ja kahviopalvelut suljetaan/u },
    extraSources: [
      { h1: "Wellamon altaat ja muut tilat",
        url: "https://www.jyvaskyla.fi/liikunta/liikuntapaikat/uimahallit/wellamo/wellamon-altaat-ja-muut-tilat",
        amenities: {
          accessible: /Monitoimialtaalla on invanostin/u,
          classes: /Altaan toisessa päädyssä on Virtuaalivesijumppa-näyttö/u,
          relaxArea: /Wellamon monitoimialtaan vieressä on pieni 1,30 metriä syvä kylmäallas/u,
        } },
    ], }],
  ["fi-vesiliikuntakeskus-kaukavesi", { name: "Vesiliikuntakeskus Kaukavesi", operator: "Kajaani", code: "205",
    url: "https://kajaani.fi/kulttuuri-ja-liikunta/vesiliikuntakeskus-kaukavesi/", amenities: {
    gym: /Saman katon alta löytyvät myös nykyaikainen kuntosali/u },
    extraSources: [
      { h1: "Allastilat",
        url: "https://kajaani.fi/kulttuuri-ja-liikunta/vesiliikuntakeskus-kaukavesi/allastilat/",
        amenities: {
          sauna: /Sekä naisten että miesten puolella on omat saunatilansa/u,
          accessible: /Allastilasta löytyy kaksi henkilönostinta/u,
          divingTower: /Kaksi hyppykorkeutta, 1 ja 3 metriä/u,
          relaxArea: /Monitoimialtaan lämpöinen vesi, niskaa ja hartioita hierovat pore- ja suihkupisteet/u,
        } },
      { h1: "Liikuntaryhmät",
        url: "https://kajaani.fi/kulttuuri-ja-liikunta/vesiliikuntakeskus-kaukavesi/liikuntaryhmat/",
        amenities: { classes: /Kaukaveden jumpat ovat kaikille avoimia/u } },
      { h1: "Muut palvelut",
        url: "https://kajaani.fi/kulttuuri-ja-liikunta/vesiliikuntakeskus-kaukavesi/muut-palvelut/",
        amenities: { cafe: /Kaukaveden kahvio/u,
          babysim: [/Mahdollistamme kuitenkin omatoimisen vauvauinnin/u,
            /Lauantaisin monitoimiallaspuoli on varattu pienille uimareille perheineen klo 10\.00–12\.00/u] } },
    ] }],
  ["fi-kuntolaakson-uimahalli", { name: "Kuntolaakson uimahalli", operator: "Kuopio", code: "297",
    url: "https://www.kuopio.fi/kohteet/kuntolaakson-uimahalli/", amenities: {
    sauna: /poreallas, aromasauna/u,
    hotTub: /POREALLAS: 35/u,
    gym: /Kuntosaleja uudessa uimahallissa on kaksi/u,
    classes: /virtuaalivesijumppalaitteet/u,
    babysim: /Monitoimiallas varattu vauvauintien käyttöön/u,
    divingTower: /Hyppytornin ja Wibitin aukioloajat/u,
    cafe: /Kahvila Laituri/u } }],
  ["fi-lippumaen-uimahalli", { name: "Lippumäen uimahalli", h1: "Lippumäen uima- ja liikuntahalli",
    operator: "Kuopio", code: "297", url: "https://www.kuopio.fi/kohteet/lippumaen-uimahalli/", amenities: {
    sauna: /Saunoja on kaksi sekä miesten että naisten pesutiloissa/u,
    hotTub: /löytyy poreallas ja terapia-allas/u,
    gym: /Lippumäen kuntosalilla voit harjoitella/u,
    classes: /virtuaalinen vesijumppamahdollisuus/u,
    accessible: /käynti myös liikuntaesteisille/u } }],
  ["fi-lahden-uimahalli", { name: "Lahden uimahalli", operator: "Lahti", code: "398",
    url: "https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/lahden-uimahalli/", amenities: {
    sauna: /Naisille ja miehille on kummallekin kaksi saunaa/u,
    hotTub: /erilliset terapia- ja poreallas/u,
    gym: /Hallissa on kuntosali, johon on erillinen kuntosalimaksu/u,
    classes: /Hallissa järjestetään vesiliikuntaa työikäisille ja eläkeläisille/u,
    divingTower: /Hyppytorni ja pomppulauta ovat käytössä/u,
    cafe: /Hallin yhteydessä palvelee kahvio/u } }],
  ["fi-kivimaan-uimahalli", { name: "Kivimaan uimahalli", operator: "Lahti", code: "398",
    url: "https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/kivimaan-uimahalli/", amenities: {
    sauna: /Naisille ja miehille on kummallekin kaksi saunaa/u,
    gym: /Hallissa on kuntosali, johon on erillinen kuntosalimaksu/u,
    classes: /Hallissa järjestetään vesiliikuntaa eläkeläisille/u,
    cafe: /Hallin yhteydessä palvelee kahvio/u } }],
  ["fi-nastolan-uimahalli", { name: "Nastolan uimahalli", operator: "Lahti", code: "398",
    url: "https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/nastolan-uimahalli/", amenities: {
    sauna: /Naisten ja miesten saunojen ja pukeutumis- ja peseytymistilojen lisäksi/u,
    gym: /hallissa on kuntosali, johon on erillinen kuntosalimaksu/u,
    classes: /Hallissa järjestetään vesiliikuntaa työikäisille ja eläkeläisille/u,
    cafe: /Hallin yhteydessä palvelee kahvio/u } }],
  ["fi-saksalan-uimahalli", { name: "Saksalan uimahalli", operator: "Lahti", code: "398",
    url: "https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/saksalan-uimahalli/", amenities: {
    sauna: /Naisten ja miesten saunojen ja pukeutumis- ja peseytymistilojen lisäksi/u,
    gym: /hallissa on kuntosali, johon on erillinen kuntosalimaksu/u,
    classes: /Hallissa järjestetään vesiliikuntaa työikäisille muutamana iltana/u } }],
  ["fi-porin-keskustan-uimahalli", { name: "Porin keskustan uimahalli", h1: "Keskustan uimahalli",
    operator: "Pori", code: "609",
    url: "https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/keskustan-uimahalli/", amenities: {
    sauna: /kaksi tavallista saunaa ja yksi höyrysauna/u,
    hotTub: /poreallas: syvyys 1 m/u,
    gym: /Pääsymaksu sisältää uinnin lisäksi myös kuntosalin käytön/u,
    classes: /Vesijumpat ja kuntosalin ohjatut ryhmät/u,
    divingTower: /kerroshyppytasanteet 1 m, 3 m ja 5 m/u,
    cafe: /kahvio 68 hengelle/u,
    accessible: /kiinteä allashissi/u } }],
  ["fi-meri-porin-uimahalli", { name: "Meri-Porin uimahalli", operator: "Pori", code: "609",
    url: "https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/meri-porin-uimahalli/", amenities: {
    sauna: /2 naisten saunaa, 2 miesten saunaa/u,
    gym: /Pääsymaksu sisältää uinnin lisäksi kuntosalin käytön/u,
    cafe: /hallissa on kuntosali ja kahvio/u } }],
  ["fi-vesipuisto-serena", { name: "Vesipuisto Serena", operator: "", code: "049",
    environment: "mixed", website: "https://www.serena.fi/",
    url: "https://serena.fi/info/usein-kysytyt-kysymykset/",
    h1: "Usein kysytyt kysymykset", amenities: {
    sauna: /Naisten ja miesten puolilla on kummassakin 2 saunaa/u,
    hotTub: /Sisävesipuiston Lastenmaan ja porealtaiden vesi on \+34 °C/u,
    cafe: /Kaikkiin ravintola- ja kahvilapisteisiin voi tulla myös uima-asussa/u },
    absent: { accessible: /altaisiin ja liukumäkiin pääsy tapahtuu portaiden kautta, jolloin pääsyä pyörätuolilla ei ole/u } }],
]);

// Older published catalogues use these municipal directory pages. The
// collector still downloads only the exact venue URL registered above.
const directory = new Map([
  ["Tampere", "https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala"],
  ["Lahti", "https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/"],
  ["Jyväskylä", "https://www.jyvaskyla.fi/liikunta"],
]);

export function finnishPoolFilterSource(market, facility, section) {
  const venue = venues.get(facility.id);
  // Dual-accept identity during seed corrections: a venue may pin the
  // previous catalogue website (venue.website, e.g. a LIPAS URL) while the
  // reviewed seed already carries the official page (venue.url), and may
  // name the previous operator (venue.operatorAlias) after an operator
  // change. Either snapshot generation then passes; a third value fails.
  if (!venue || market !== "fi" || facility.id !== section.id) return;
  // The old Kotka catalogue used both a different name and an empty
  // operator. Match that pair together and only for the same sauna.
  const prior = venue.previousIdentity;
  const previous = prior && facility.name === prior.name && section.name === prior.name &&
    facility.operator === prior.operator && section.website === venue.url && facility.sections.length === 1;
  const current = facility.name === venue.name && (!prior || section.name === venue.name) &&
    (facility.operator === venue.operator || facility.operator === venue.operatorAlias ||
      (facility.id === "fi-kuntolaakson-uimahalli" && facility.operator === ""));
  if ((!previous && !current) ||
      facility.municipalityCode !== venue.code ||
      facility.sections[0] !== section || section.environment !== (venue.environment ?? "indoor") ||
      (section.reservationOnly && !venue.allowReservationOnly) || !section.website ||
      (section.website !== venue.url && section.website !== venue.website && !venue.websites?.includes(section.website) &&
      (venue.website || section.website !== directory.get(venue.operator)))) return;
  return { ...venue, h1: venue.h1 ?? venue.name };
}

// Extra official pages for one venue, normalised to the descriptor shape
// applyFinnishPoolFilters takes, plus sectionId/keys for the shared loop
// in nordic-filters.mjs.
export function finnishPoolFilterSources(market, facility, section) {
  const venue = finnishPoolFilterSource(market, facility, section);
  if (!venue?.extraSources) return [];
  const { extraSources, headings: _headings, canonical: _canonical, revisedIdentity: _identity,
    formerUrl: _former, sourceTitle: _title, amenityNotes: _notes, absent: _absent, amenities: _amenities, ...base } = venue;
  return extraSources.map(extra => {
    const descriptor = { ...base, amenities: {}, ...extra, absent: extra.absent ?? {}, sectionId: section.id };
    descriptor.keys = Object.keys({ ...descriptor.amenities, ...descriptor.absent });
    return descriptor;
  });
}

const normalize = text => text.replace(/\s+/gu, " ").trim();
const matches = (evidence, text) => (Array.isArray(evidence) ? evidence : [evidence])
  .every(pattern => pattern.test(text));

function visiblePoolText($, venue) {
  // Valkeakoski's amenity proof sits in collapsed accordion panels
  // (aria-hidden until expanded, verified live 2026-12-12); expose only
  // those reviewed panels, mirroring the Flamingo spa precedent.
  if (venue.url === "https://www.valkeakoski.fi/kulttuuri-ja-liikunta/liikunta/liikuntapaikat/uimahalli/") {
    $(".js-accordion__content").removeAttr("aria-hidden");
  }
  // Suomi.fi accessibility proof sits in fi-expander accordions
  // (aria-hidden in raw HTML, verified Kamppi 2026-12-12, worker-e r86).
  if (venue.url.startsWith("https://www.suomi.fi/palvelut/")) { // Kamppi + INRA verified
    $(".fi-expander_content").removeAttr("aria-hidden");
  }
  // Turku.fi accessibility accordion is [hidden] until expanded
  // (verified Petrelius 2026-12-12, worker-d r130).
  if (venue.url === "https://www.turku.fi/petreliuksen-uimahalli") {
    $(".accordion-item__content").removeAttr("hidden");
  }
  $("script,style,noscript,template,nav,footer,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_, node) => /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(node).attr("style"))).remove();
  const links = $('head link[rel="canonical"]');
  const canonical = links.length ? new URL(links.attr("href"), venue.url).href : "";
  const headings = $("h1").map((_, h1) => normalize($(h1).text())).get();
  const matchesHeadings = expected => expected.length === headings.length &&
    expected.every((heading, i) => heading === headings[i]);
  const original = (!canonical || canonical === (venue.canonical ?? venue.url)) &&
    matchesHeadings(venue.headings ?? [venue.h1]);
  // The replacement layouts have the same scoped facility and proof, but
  // changed their canonical language, headline or heading count. Check the
  // exact new title as well. A different page at the same host fails closed.
  const layout = venue.revisedIdentity;
  const hasTitle = (title, count = 1) => {
    const titles = $("head > title");
    return titles.length === count && titles.toArray().every(t => normalize($(t).text()) === title);
  };
  if (venue.sourceTitle && (canonical !== venue.url || !hasTitle(venue.sourceTitle))) {
    throw Error("Finnish pool filter source identity changed: " + venue.name);
  }
  const revised = layout && canonical === (layout.noCanonical ? "" : venue.url) &&
    hasTitle(layout.title, layout.titleCopies) && matchesHeadings(layout.headings);
  if (links.length > 1 || $("meta[http-equiv=refresh i]").length || (!original && !revised)) {
    throw new Error("Finnish pool filter source identity changed: " + venue.name);
  }
  let body = $("main").length ? $("main") : $("body");
  if (revised && layout.scope) {
    // Salo moved the spring programme into a sibling of its empty main.
    body = $(layout.scope).has("h1");
    if (body.length !== 1 || normalize(body.find("h1").text()) !== layout.headings.at(-1)) {
      throw Error("Unexpected municipal pool programme layout");
    }
  }
  // VesPeli now inserts soft hyphens inside each word, including pool names.
  return normalize(revised && layout.softHyphens ? body.text().replace(/\u00ad/gu, "") : body.text());
}

export function applyFinnishPoolFilters(venue, section, html, checkedAt) {
  const $ = load(html);
  const proof = helsinkiFilterProof($, venue, section, checkedAt);
  const text = proof?.text ?? visiblePoolText($, venue);
  if (!text) throw new Error("Finnish pool filter source has no readable content: " + venue.name);
  // Withdraw only this legacy directory attribution. The venue advertises
  // a springboard, which establishes neither presence nor absence of a tower.
  const tower = section.amenities.divingTower;
  if (section.id === "fi-raatin-uimahalli" && tower?.available === true &&
      tower.source?.url === "https://www.ouka.fi/en/swimming-pools" &&
      tower.source.checkedAt === "2026-12-07T19:03:18.556Z" && Date.parse(checkedAt) > Date.parse(tower.source.checkedAt) &&
      text.includes("Metrin ponnahduslauta yleisön hyppykäytössä") && !/hyppytorni|hyppytaso/iu.test(text)) {
    section.amenities.divingTower = { available: null };
  }
  const source = { url: venue.url, checkedAt };
  // A newer reviewed source from another official page is never clobbered;
  // this page only refreshes its own proof or fills an unknown.
  const canUpdate = previous => !previous?.source ||
    (previous.source.url === venue.url || venue.formerUrl && previous.source.url === venue.formerUrl) &&
    Date.parse(previous.source.checkedAt) <= Date.parse(checkedAt);
  for (const [key, evidence] of Object.entries(venue.amenities)) {
    const previous = section.amenities[key];
    if (previous?.available === false || !canUpdate(previous) || !matches(evidence, text)) continue;
    // Unchanged value from the same page keeps its original proof stamp:
    // a withheld/failed hours refresh must leave the venue byte-identical.
    const validTo = key === "classes" && proof?.validTo;
    if (previous?.available === true && previous.source?.url === venue.url) {
      // The earlier Jakomäki proof named the term but omitted its last
      // swim lesson. Only add the date to that exact undated city record.
      if (validTo && !previous.validTo && !previous.guidance &&
          previous.note === "Kevätkauden 2027 kuntosalikurssit ja uimakoulut Jakomäen uimahallissa." &&
          previous.source.checkedAt === "2026-12-12T12:25:00.000Z") {
        section.amenities[key] = { ...previous, source, validTo };
      }
      continue;
    }
    const note = previous?.note ?? venue.amenityNotes?.[key];
    section.amenities[key] = { ...previous, available: true, source, ...(note && { note }), ...(validTo && { validTo }) };
  }
  for (const [key, evidence] of Object.entries(venue.absent ?? {})) {
    const previous = section.amenities[key];
    const negativeEnd = venue.temporaryAbsenceThrough?.[key];
    if (negativeEnd && (key !== "babysim" || section.id !== venue.sectionId ||
        !/^\d{4}-\d{2}-\d{2}$/u.test(negativeEnd) || !Number.isFinite(Date.parse(negativeEnd)) ||
        dateIn({checkedAt}) > negativeEnd || previous?.validTo && previous.validTo !== negativeEnd)) continue;
    if (previous?.available === true && previous.source?.url !== venue.url) continue;
    if (!canUpdate(previous) || !matches(evidence, text)) continue;
    if (previous?.available === false && previous.source?.url === venue.url) continue;
    section.amenities[key] = { ...previous, available: false, source, ...(negativeEnd && { validTo:negativeEnd }) };
  }
}
