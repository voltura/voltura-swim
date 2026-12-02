import { addDays, availability, fresh, hoursFor, localClock, minutesUntilLocalTime, publicHoursFor, time, upcomingHolidays, visitDisruption, weekday, zone } from "./availability";
import medleyLogo from "./assets/operators/medley.svg";
import stockholmLogo from "./assets/operators/stockholms-stad.svg";
import type { DirectoryResult } from "./directory";
import { areaPath, base, escape as e, facilityPath, href } from "./html";
import { icon } from "./icons";
import type { Language, Message } from "./i18n";
import { amenityKeys, facilityAmenity, stockholmOperator, type AmenityKey, type Facility, type Hours, type Interval, type Section, type Source } from "./model";
import { formatDistance, formatLengths, type DistanceUnits } from "./preferences";
import type { PoolRating } from "./ratings";
import { localizedSource, sourceTextIsOriginal } from "./source-text";
import { accessWording, hoursLabelNeedsReview } from "./source-policy";

export type Translate = (key: Message, values?: Record<string, string | number>) => string;
export type ViewContext = { t: Translate; locale: Language; now: Date; online: boolean; units: DistanceUnits };
export type DetailTab = "hours" | "pools" | "photos" | "classes";
export type Photo = NonNullable<Section["photos"]>[number];
type RatingState = { summary?: PoolRating; vote: number | null; pending: boolean; unavailable: boolean };

function ratingLabel(rating: PoolRating, { t, locale }: ViewContext) {
  const average = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(rating.average);
  return t("ratingSummary", { average, count: new Intl.NumberFormat(locale).format(rating.count) });
}

function poolRating(state: RatingState, ctx: ViewContext) {
  const { t, online } = ctx;
  const disabled = !online || state.pending ? ' aria-disabled="true"' : "";
  const stars = Array.from({ length: 5 }, (_, i) => {
    const value = i + 1;
    return `<button type="button" class="rating-star${value <= (state.vote ?? 0) ? " filled" : ""}" data-rating="${value}"
      aria-pressed="${value === state.vote}" aria-label="${e(t("rateStars", { stars: value }))}"${disabled}>${icon("star", 23)}</button>`;
  }).join("");
  return `<section class="pool-rating" aria-labelledby="pool-rating-title">
    <h2 id="pool-rating-title">${e(t("ratePool"))}</h2>
    <div class="rating-controls">
      <div class="rating-stars" role="group" aria-labelledby="pool-rating-title">${stars}</div>
      <span class="rating-summary" role="status">${e(state.summary?.count ? ratingLabel(state.summary, ctx) :
        state.summary ? t("ratingNone") : state.unavailable || !online ? t("ratingsUnavailable") : "")}</span>
      <button class="text-button rating-remove" type="button" data-rating="remove"${disabled}${state.vote === null ? " hidden" : ""}>
        ${e(t("ratingRemove"))}</button>
    </div>
  </section>`;
}

const operatorLogos = new Map([
  [stockholmOperator, { src: stockholmLogo, kind: "stockholm", width: 141, height: 48 }],
  ["Medley", { src: medleyLogo, kind: "medley", width: 215, height: 25 }],
  ...([
    ["Kumla-Tärna Bygdeutveckling", "tarnabadet.jpg", 105, 136],
    ["Krokoms kommun", "krokoms-kommun.png", 440, 180],
    ["Nynäshamns kommun", "nynashamns-kommun.svg", 195, 59],
    ["Naturistföreningen Eos", "naturistforeningen-eos.jpg", 278, 155],
    ["Röjsmohallen", "rojsmohallen.png", 1182, 355],
    ["Föreningen Kallbadet", "kallbadet.webp", 256, 256],
    ["Actic", "actic.svg", 90, 23],
    ["Vattenhuset", "vattenhuset.svg", 221.9, 43.5],
    ["Knivsta kommun", "knivsta-kommun.webp", 1422, 671],
    ["Ekerö kommun", "ekero-kommun.png", 261, 50],
    ["Härjedalens kommun", "harjedalens-kommun.svg", 2000, 379],
    ["Ramundberget", "ramundberget.svg", 311.81, 170.08],
    ["Björnrike Ski Club", "bjornrike-ski-club.png", 512, 512],
    ["Hede Camping", "hede-camping.png", 815, 240],
    ["Björkbacken", "bjorkbacken.png", 1548, 424],
    ["Stöten i Sälen", "stoten-i-salen.svg", 131.93, 82],
    ["Munkfors kommun", "munkfors-kommun.svg", 190, 67],
    ["Arvika kommun", "arvika-kommun.svg", 174, 78],
    ["Årjängs kommun", "arjangs-kommun.svg", 99, 108],
    ["Gullringens simhallsförening", "gullringens-simhall.png", 360, 134],
    ["Alvesta kommun", "alvesta-kommun.svg", 254, 106],
    ["Älmhults kommun", "almhults-kommun.svg", 175, 61],
    ["Köpings kommun", "kopings-kommun.png", 1453, 541],
    ["Botkyrka kommun", "botkyrka-kommun.svg", 514, 109],
    ["Haninge kommun", "haninge-kommun.svg", 264, 82],
    ["Forshaga kommun", "forshaga-kommun.webp", 212, 72],
    ["Upplands-Bro kommun", "upplands-bro-kommun.svg", 385, 99],
    ["Grums kommun", "grums-kommun.png", 248, 164],
    ["KronoCamping Saxnäs", "kronocamping-saxnas.png", 220, 225],
    ["Ölands Djur & Nöjespark", "olands-djurpark.svg", 234, 89],
    ["Olofströms kommun", "olofstroms-kommun.webp", 255, 60],
    ["Stiftelsen Valjeviken", "valjeviken.png", 351, 205],
    ["Arilds Byalag", "arilds-byalag.png", 400, 204],
    ["Hälleviksbadet AB", "halleviksbadet.jpg", 300, 174],
    ["Håbo kommun", "habo-kommun.webp", 559, 218],
    ["Mölndals stad", "molndals-stad.svg", 109, 112],
    ["Sundbybergs stad", "sundbybergs-stad.svg", 200, 200],
    ["Skövde kommun", "skovde-kommun.svg", 1191, 425],
    ["Skövde Simsällskap", "skovde-simsallskap.webp", 319, 329],
    ["Stenungsunds kommun", "stenungsunds-kommun.png", 227, 81],
    ["Öckerö kommun", "ockero-kommun.svg", 1156.82, 478.29],
    ["Hjo kommun", "hjo-kommun.png", 125, 50],
    ["Tibro kommun", "tibro-kommun.png", 171, 50, "local operator-logo-local-dark"],
    ["Leksands kommun", "leksands-kommun.svg", 174, 56, "local operator-logo-local-dark"],
    ["Gyllene Hornet", "gyllene-hornet.png", 4090, 550],
    ["Svenljunga kommun", "svenljunga-kommun.jpg", 1020, 308],
    ["Arboga kommun", "arboga-kommun.svg", 1012.82, 466],
    ["Trampoolin", "trampoolin.png", 350, 210],
    ["Aquasund", "aquasund.png", 300, 125],
    ["Sigtuna kommun", "sigtuna-kommun.svg", 151, 49],
    ["Sotenäs kommun", "sotenas-kommun.svg", 673.44, 137.92],
    ["Karlsborgs kommun", "karlsborgs-kommun.png", 4077, 877],
    ["Töreboda kommun", "toreboda-kommun.jpg", 578, 560],
    ["Töreboda Camping & Bad", "toreboda-camping-bad.png", 368, 146],
    ["Vårgårda kommun", "vargarda-kommun.jpg", 1366, 576],
    ["Essunga kommun", "essunga-kommun.png", 414, 80],
    ["Bengtsfors kommun", "bengtsfors-kommun.png", 1550, 357],
    ["Melleruds kommun", "melleruds-kommun.jpg", 154, 48],
    ["Vita Sandars Camping AB", "vita-sandars-camping.png", 384, 166],
  ["Grästorps kommun", "grastorps-kommun.png", 285, 100],
    ["Mariestads kommun", "mariestads-kommun.webp", 200, 236],
    ["Markaryds kommun", "markaryds-kommun.svg", 651, 214.5],
    ["Gagnefs kommun", "gagnefs-kommun.png", 900, 168],
    ["Salems kommun", "salems-kommun.svg", 145, 64],
    ["Vansbro kommun", "vansbro-kommun.svg", 182.44, 59.16],
    ["Vansbrosimningen", "vansbrosimningen.png", 192, 192],
    ["Vellinge kommun", "vellinge-kommun.svg", 114, 68],
    ["Vellinge-Näsets Simklubb", "vellinge-nasets-simklubb.png", 229, 240],
    ["Falköpings kommun", "falkopings-kommun.svg", 2364, 742, "local operator-logo-local-dark"],
    ["Falkenbergs kommun", "falkenbergs-kommun.svg", 166, 58],
    ["Fagersta kommun", "fagersta-kommun.svg", 544.8, 207.4],
    ["Hylte kommun", "hylte-kommun.svg", 152, 40],
    ["Skrea Camping", "skrea-camping.png", 1000, 895],
    ["Göteborgs Stad", "goteborgs-stad.svg", 211, 70],
    ["Bollnäs kommun", "bollnas-kommun.svg", 700, 130],
    ["Hudiksvalls kommun", "hudiksvalls-kommun.svg", 98.97, 32.03],
    ["Karlskrona kommun", "karlskrona-kommun.png", 469, 118, "local operator-logo-local-dark"],
    ["Karlshamns kommun", "karlshamns-kommun.svg", 565.2, 197.6],
    ["Västerviks kommun", "vasterviks-kommun.png", 1772, 608],
    ["Västervik Resort", "vastervik-resort.webp", 200, 88],
    ["KustCamp Gamleby", "kustcamp-gamleby.png", 812, 262],
    ["Blackstads IF", "blackstads-if.png", 200, 216],
    ["Hultsfreds kommun", "hultsfreds-kommun.png", 178, 43, "local operator-logo-local-dark"],
    ["Vaggeryds kommun", "vaggeryds-kommun.webp", 410, 102],
    ["Gnosjö kommun", "gnosjo-kommun.svg", 190, 50],
    ["Ljungby kommun", "ljungby-kommun.svg", 383.06, 141.48],
    ["Värnamo kommun", "varnamo-kommun.png", 151, 55],
    ["Värnamo Simsällskap", "varnamo-simsallskap.webp", 301, 360],
    ["Lidköpings kommun", "lidkopings-kommun.png", 90, 96],
    ["TanumStrand SPA & Resort", "tanumstrand.svg", 202.5, 58.549],
    ["Eksjö kommun", "eksjo-kommun.svg", 945.74, 532.74],
    ["Tranemo kommun", "tranemo-kommun.svg", 1117.52, 502.13333],
    ["Trollhättans Stad", "trollhattans-stad.png", 1180, 416],
    ["Alingsås kommun", "alingsas-kommun.webp", 298, 79],
    ["Lunds kommun", "lunds-kommun.svg", 488, 247],
    ["Åmåls kommun", "amals-kommun.svg", 331.1, 147.8],
    ["Skara kommun", "skara-kommun.svg", 161, 104],
    ["Skara Sommarland", "skara-sommarland.svg", 175, 45],
    ["Örebro kommun", "orebro-kommun.png", 96, 154],
    ["Kumla kommun", "kumla-kommun.png", 454, 108],
    ["Båstads kommun", "bastads-kommun.svg", 424.6, 126.5],
    ["Västerås stad", "vasteras-stad.svg", 337, 208],
    ["Hallsbergs kommun", "hallsbergs-kommun.svg", 160, 55.87, "local operator-logo-hallsberg"],
    ["Nora kommun", "nora-kommun.svg", 132, 53],
    ["Besök Linde AB", "energikallan.png", 281, 80, "local operator-logo-energikallan"],
    ["Fellingsbro GoIF", "fellingsbro-goif.png", 300, 349],
    ["Maserhallen AB", "maserhallen.png", 168, 41],
    ["Kokpunkten", "kokpunkten.png", 180, 265],
    ["Tillberga Grannskap", "tillberga-grannskap.png", 500, 128],
    ["Västerås Simsällskap", "vasteras-simsallskap.jpg", 200, 160],
    ["Norrköpings kommun", "norrkopings-kommun.svg", 65, 62],
    ["Bjurholms kommun", "bjurholms-kommun.png", 260, 100],
    ["Motala kommun", "motala-kommun.webp", 250, 137],
    ["Nässjö kommun", "nassjo-kommun.svg", 469.5, 223.7],
    ["Leda Teamet AB", "leda-teamet.png", 300, 300],
    ["Gustavsvik Resorts AB", "gustavsvik.svg", 300, 84.5852],
    ["Bjuvs kommun", "bjuvs-kommun.webp", 179, 71],
    ["Konga SK", "konga-sk.png", 300, 300],
    ["Tingsryds kommun", "tingsryds-kommun.svg", 151.24, 47.03],
    ["Uddevalla kommun", "uddevalla-kommun.webp", 200, 200],
    ["Hafsten Resort", "hafsten-resort.svg", 558, 197],
    ["Harge Resort AB", "harge-resort.svg", 74, 54],
    ["Delfinens Simskola", "delfinens-simskola.png", 348, 348],
    ["Lysekils kommun", "lysekils-kommun.png", 254, 143],
    ["Mjölby kommun", "mjolby-kommun.webp", 324, 80],
    ["Kungälvs kommun", "kungalvs-kommun.png", 619, 319],
    ["Kungälvs Handbollklubb", "kungalvs-handbollsklubb.png", 529, 825],
    ["AB Kristianstadsbyggen", "ab-kristianstadsbyggen.png", 80, 76],
    ["Kristianstads badrike", "kristianstads-badrike.webp", 2436, 812],
    ["Heby kommun", "heby-kommun.webp", 473, 160],
    ["Vattenpalatset Vänerparken AB", "vattenpalatset-vanersborg.svg", 842, 360],
    ["Hjortviken Country Club", "hjortviken-country-club.png", 589, 423],
    ["Daftö Resort", "dafto-resort.svg", 224, 74],
    ["Simrishamns kommun", "simrishamns-kommun.svg", 423, 130],
    ["Sankt Olofs IF", "sankt-olofs-if.png", 200, 216],
    ["Östhammars kommun", "osthammars-kommun.svg", 539.36, 168.46],
    ["Gävle kommun", "gavle-kommun.svg", 110, 60],
    ["Föreningen Eljarödsbadet", "foreningen-eljarodsbadet.png", 710, 90],
    ["Spjutstorps Idrottsförening", "spjutstorps-if.png", 200, 216],
    ["Tosselilla Sommarland", "tosselilla.png", 600, 200],
    ["Ystads kommun", "ystads-kommun.svg", 100, 58, "local operator-logo-local-dark"],
    ["Borås Stad", "boras-stad.svg", 286, 50, "local operator-logo-local-dark"],
    ["Marks kommun", "marks-kommun.svg", 154, 40],
    ["Östra Göinge kommun", "ostra-goinge-kommun.svg", 188.5, 92.08],
    ["Bromölla kommun", "bromolla-kommun.svg", 155.91, 59.53],
    ["Klippans kommun", "klippans-kommun.svg", 298.18, 89.37],
    ["Sundsvalls kommun", "sundsvalls-kommun.svg", 277, 110],
    ["Sollefteå kommun", "solleftea-kommun.webp", 366, 140],
    ["Robertsfors kommun", "robertsfors-kommun.svg", 151, 42],
    ["Lufta Camping", "lufta-camping.webp", 399, 240],
    ["Junsele IF", "junsele-if.jpg", 180, 180],
    ["Ramsele Camping", "ramsele-camping.png", 1284, 1159, "local operator-logo-local-dark operator-logo-ramsele"],
    ["Örnsköldsviks kommun", "ornskoldsviks-kommun.svg", 600, 159],
    ["Nordmalings kommun", "nordmalings-kommun.png", 260, 92],
    ["Mellansels IF", "mellansels-if.png", 155, 155],
    ["Kramfors kommun", "kramfors-kommun.svg", 264.14, 102.65],
    ["Härnösands kommun", "harnosands-kommun.png", 310, 106],
    ["Hernö Gin Hotell", "herno-gin-hotell.svg", 163, 163],
    ["Ånge kommun", "ange-kommun.png", 262, 106],
    ["Timrå kommun", "timra-kommun.png", 319, 120],
    ["Himlabadet", "himlabadet.png", 265, 62],
    ["Karlstads kommun", "karlstads-kommun.svg", 325, 64],
    ["Sundstabadet", "sundstabadet.svg", 308, 64],
    ["Kunskapsporten AB", "kunskapsporten.png", 641, 226],
    ["Sim & Motion Bowling", "sim-motion-bowling.jpg", 258, 91],
    ["Ängelholms kommun", "angelholms-kommun.svg", 187, 72],
    ["Vattnets Hus Kalmar", "vattnets-hus-kalmar.png", 658, 148],
    ["IFK Påryd", "ifk-paryd.png", 200, 216],
    ["Furuvik", "furuvik.png", 1281, 536],
    ["Landskrona stad", "landskrona-stad.svg", 242, 55, "local operator-logo-local-dark"],
    ["Landskrona Simsällskap", "landskrona-simsallskap.png", 1693, 2425],
    ["Arvidsjaurs kommun", "arvidsjaurs-kommun.webp", 400, 138],
    ["Glommersträsk-Lappträsk IF", "glommerstrask-lapptrask-if.png", 1024, 1024],
    ["Tierps kommun", "tierps-kommun.webp", 150, 27],
    ["Rörholmsbadet Camping", "rorholmsbadet-camping.svg", 979, 260],
    ["Kosta Lodge", "kosta-lodge.png", 244, 256],
    ["Skellefteå kommun", "skelleftea-kommun.webp", 632, 198],
    ["Norsjö kommun", "norsjo-kommun.svg", 168.59, 57.3],
    ["Storumans kommun", "storumans-kommun.png", 200, 79],
    ["Malå kommun", "mala-kommun.svg", 104, 120],
    ["Uppsala kommun", "uppsala-kommun.png", 464, 117],
    ["Perstorps kommun", "perstorps-kommun.svg", 152.93, 76.25],
    ["Höganäs kommun", "hoganas-kommun.svg", 160, 77],
    ["Mölle By- och Kulturförening", "molle-by-och-kulturforening.svg", 244, 49],
    ["Enköpings kommun", "enkopings-kommun.svg", 371, 152],
    ["Luleå kommun", "lulea-kommun.svg", 400, 276],
    ["Ludvika kommun", "ludvika-kommun.svg", 102.38, 33.93],
    ["Avesta kommun", "avesta-kommun.png", 935, 1257],
    ["Mora kommun", "mora-kommun.svg", 224.75, 81.32],
    ["Venjans AIK", "venjans-aik.png", 200, 216],
    ["Orsa kommun", "orsa-kommun.svg", 319.333, 117.667],
    ["Älvdalens kommun", "alvdalens-kommun.svg", 225.18, 56.38],
    ["Idre Fjäll", "idre-fjall.svg", 249.059, 51.08],
    ["Bosön", "boson.svg", 80, 40],
    ["Breviksbadet", "breviksbadet.png", 400, 389],
    ["Malung-Sälens kommun", "malung-salens-kommun.svg", 1000.843, 191.281],
    ["SkiStar", "skistar.svg", 100.6, 22.9],
    ["Osby kommun", "osby-kommun.png", 545, 215],
    ["Älvsbyns kommun", "alvsbyns-kommun.png", 233, 81],
    ["Kiruna kommun", "kiruna-kommun.png", 472, 385],
    ["Kalix kommun", "kalix-kommun.svg", 952, 595],
    ["Hotell Varvet", "hotell-varvet.png", 411, 160],
    ["Jokkmokks kommun", "jokkmokks-kommun.svg", 1875, 409],
    ["Hotell Valhall Kalix", "hotell-valhall-kalix.png", 156, 54],
    ["Haparanda stad", "haparanda-stad.svg", 161, 48],
    ["Pajala kommun", "pajala-kommun.jpg", 431, 210],
    ["Åsele kommun", "asele-kommun.svg", 222, 49],
    ["Övertorneå kommun", "overtornea-kommun.png", 1180, 835],
    ["Kangos IK", "kangos-ik.jpg", 139, 160],
    ["Gällivare kommun", "gallivare-kommun.png", 1016, 374],
    ["Vattenpalatset i Mönsterås AB", "vattenpalatset-monsteras.png", 280, 144],
    ["Överkalix kommun", "overkalix-kommun.png", 272, 76],
    ["Explore the North", "explore-the-north.svg", 875.21, 237.03],
    ["Bodens kommun", "bodens-kommun.svg", 125, 44],
    ["Vilhelmina kommun", "vilhelmina-kommun.svg", 353.424, 130.18],
    ["Dorotea kommun", "dorotea-kommun.svg", 244, 49, "local operator-logo-local-dark"],
    ["Arjeplogs kommun", "arjeplogs-kommun.svg", 174, 66],
    ["Edefors Utveckling AB", "edeforsbygden.png", 1024, 461],
    ["Umeå kommun", "umea-kommun.png", 500, 207],
    ["Lycksele kommun", "lycksele-kommun.png", 187, 90],
    ["Umeå Simsällskap", "umea-simsallskap.png", 1280, 1280],
    ["Sorsele kommun", "sorsele-kommun.svg", 1026, 271],
    ["Vindelns kommun", "vindelns-kommun.png", 240, 118],
    ["IKSU", "iksu.svg", 120, 41],
    ["Föreningen Valkebobadet", "valkebobadet.png", 440, 100],
    ["Burlövs kommun", "burlovs-kommun.png", 293, 126],
    ["Hörby kommun", "horby-kommun.svg", 173.3, 81.9],
    ["Brålandabadet", "bralandabadet.png", 388, 126],
    ["Gotlands Idrottscenter", "gotlands-idrottscenter.png", 180, 146],
    ["Halmstads kommun", "halmstads-kommun.svg", 134, 58],
    ["Hässleholms kommun", "hassleholms-kommun.svg", 159.13, 59.67],
    ["Kneippbyn Resort", "kneippbyn-resort.png", 302, 92],
    ["Kristianstads kommun", "kristianstads-kommun.svg", 182.9, 59.1],
    ["Region Gotland", "region-gotland.jpg", 790, 305],
    ["Trelleborgs kommun", "trelleborgs-kommun.svg", 349.51, 61.47],
    ["Himnabadets stödförening", "himnabadet.png", 120, 64, "local operator-logo-local-dark"],
    ["Gottsundabadet", "gottsundabadet.svg", 2345, 535],
    ["Simkraften AB", "simkraften.avif", 1024, 1024],
    ["Sporthallen i Hallstahammar", "sporthallen-hallstahammar.png", 1000, 500],
    ["Vännäs Fastigheter AB", "vannas-fastigheter.svg", 973, 472.95],
    ["Möre Hotell & Konferens", "more-hotell.png", 420, 168],
    ["Borgholms Badhus", "borgholms-badhus.svg", 462.41, 178.94],
    ["Lundegård Camping & Stugby", "lundegard.png", 351, 152],
    ["Sonjas Camping & Stugor", "sonjas-camping.png", 356, 333],
    ["Nybro kommun", "nybro-kommun.svg", 283.46, 52.2],
    ["Växjö kommun", "vaxjo-kommun.svg", 468, 226],
    ["Destination Sikfors", "destination-sikfors.png", 121, 48],
    ["Hydrotrim", "hydrotrim.jpg", 435, 54],
    ["Parken Zoo", "parken-zoo.png", 512, 512],
    ["Östersunds kommun", "ostersunds-kommun.png", 600, 148],
    ["Storsjöbadet", "storsjobadet.svg", 522, 64],
    ["Jörns Bad & Sport AB", "jorns-bad-och-sport.png", 1014, 423],
    ["Lövångers Folkets Hus", "folkets-hus-lovanger.png", 247, 77],
    ["Lillpite IF", "lillpite-if.png", 224, 122],
    ["Rockhammars IK", "rockhammars-ik.jpg", 712, 720],
    ["Södertörns Simsällskap", "sodertorns-simsallskap.png", 224, 224],
    ["Simklubben Ran", "simklubben-ran.webp", 472, 600],
    ["Svenska Livräddningssällskapet Göteborg", "sls-goteborg.webp", 900, 219],
  ] as const).map(([name, file, width, height, kind = "local"]) => [name, { src: `${base}operators/${file}`, kind, width, height }] as const),
  ["Huddinge kommun", { src: `${base}operators/huddinge-kommun.svg`, kind: "local operator-logo-huddinge", width: 192, height: 54 }],
  ["Sandvikens kommun", { src: `${base}operators/sandvikens-kommun.svg`, kind: "local operator-logo-sandviken", width: 284, height: 71 }],
  ["Bad & Gym", { src: `${base}operators/vetlanda-bad-gym.svg`, kind: "local operator-logo-vetlanda", width: 413.57, height: 97.4 }],
  ["Stiftelsen Forshedabadet", { src: `${base}operators/forshedabadet.png`, kind: "local operator-logo-local-dark", width: 300, height: 90 }],
  ["Åre kommun", { src: `${base}operators/are-kommun.svg`, kind: "local operator-logo-local-dark", width: 266, height: 142 }],
  ["Holiday Club", { src: `${base}operators/holiday-club-are.png`, kind: "local operator-logo-local-dark", width: 2152, height: 166 }],
  ["Arena Älvhögsborg", { src: `${base}operators/arena-alvhogsborg.png`, kind: "local operator-logo-local-dark", width: 400, height: 77 }],
  ["Laholms kommun", { src: `${base}operators/laholms-kommun.png`, kind: "local", width: 145, height: 59 }],
  ["Strömsunds kommun", { src: `${base}operators/stromsunds-kommun.svg`, kind: "local", width: 142.89, height: 59.81 }],
  ["Sala kommun", { src: `${base}operators/sala-kommun.png`, kind: "local operator-logo-local-dark", width: 147, height: 63 }],
  ["Oskarshamns kommun", { src: `${base}operators/oskarshamns-kommun.png`, kind: "local operator-logo-local-dark", width: 3075, height: 897 }],
  ["Emmaboda kommun", { src: `${base}operators/emmaboda-bad-och-traningscenter.png`, kind: "local operator-logo-local-dark", width: 320, height: 98 }],
  ["Varbergs kommun", { src: `${base}operators/varbergs-kommun.svg`, kind: "local operator-logo-local-dark", width: 188, height: 60 }],
  ["Ätrans Turist & Fritid", { src: `${base}operators/atrans-turist-fritid.svg`, kind: "local operator-logo-local-dark", width: 433, height: 191 }],
  ["Leksand Sommarland", { src: `${base}operators/leksand-sommarland.svg`, kind: "local operator-logo-local-dark", width: 164, height: 48 }],
  ["Siljansnäs Hotell", { src: `${base}operators/siljansnas-hotell.png`, kind: "local operator-logo-local-dark", width: 489, height: 349 }],
  ["Strömstads Badanstalt", { src: `${base}operators/stromstads-badanstalt.png`, kind: "local operator-logo-local-dark", width: 715, height: 352 }],
  ["Tomelilla kommun", { src: `${base}operators/tomelilla-kommun.svg`, kind: "local operator-logo-local-dark", width: 216, height: 60 }],
  ["Piteå kommun", { src: `${base}operators/pitea-kommun.png`, kind: "local operator-logo-local-dark", width: 296, height: 100 }],
  ["Tranås kommun", { src: `${base}operators/tranas-kommun.svg`, kind: "local operator-logo-local-dark", width: 180, height: 78 }],
  ["Tidaholms kommun", { src: `${base}operators/tidaholms-kommun.svg`, kind: "local operator-logo-local-dark", width: 700, height: 300 }],
  ["Vara kommun", { src: `${base}operators/vara-kommun.svg`, kind: "local operator-logo-local-dark", width: 66, height: 60 }],
  ["Svedala kommun", { src: `${base}operators/svedala-kommun.png`, kind: "local operator-logo-local-dark", width: 399, height: 99 }],
  ["Smögens Hafvsbad", { src: `${base}operators/smogens-hafvsbad.png`, kind: "local operator-logo-local-dark", width: 139, height: 140 }],
  ["Torsby kommun", { src: `${base}operators/torsby-kommun.png`, kind: "local", width: 145, height: 147 }],
  ["Säffle kommun", { src: `${base}operators/saffle-kommun.svg`, kind: "local", width: 158, height: 58 }],
  ["Eslövs kommun", { src: `${base}operators/eslovs-kommun.svg`, kind: "local operator-logo-local-dark", width: 637, height: 253 }],
  ["Höörs kommun", { src: `${base}operators/hoors-kommun.svg`, kind: "local operator-logo-local-dark", width: 139, height: 58 }],
  ["Partille kommun", { src: `${base}operators/partille-kommun.svg`, kind: "local operator-logo-local-dark", width: 143.27, height: 52.13 }],
  ["Cape East", { src: `${base}operators/cape-east.png`, kind: "local operator-logo-local-dark", width: 300, height: 73 }],
  ["Pite Havsbad", { src: `${base}operators/pite-havsbad.png`, kind: "local operator-logo-local-dark", width: 259, height: 84 }],
  ["Filborna Arena", { src: `${base}operators/filborna-arena.png`, kind: "local operator-logo-local-dark", width: 600, height: 218 }],
  ["First Camp", { src: `${base}operators/first-camp.svg`, kind: "local operator-logo-local-dark", width: 210, height: 43 }],
  ["Hällefors kommun", { src: `${base}operators/hallefors-kommun.svg`, kind: "local", width: 195, height: 83 }],
  ["Kristinehamn Arena", { src: `${base}operators/kristinehamn-arena.png`, kind: "local operator-logo-local-dark", width: 319, height: 155 }],
  ["Ulricehamns kommun", { src: `${base}operators/ulricehamns-kommun.svg`, kind: "local operator-logo-local-dark", width: 566.93, height: 170.08 }],
  ["Mullsjö kommun", { src: `${base}operators/mullsjo-kommun.svg`, kind: "local operator-logo-local-dark", width: 171, height: 56 }],
  ["Ursand Resort & Camping", { src: `${base}operators/ursand.png`, kind: "local operator-logo-local-dark", width: 320, height: 138 }],
  ["Falu kommun", { src: `${base}operators/falu-kommun.svg`, kind: "local operator-logo-local-dark", width: 676, height: 222 }],
  ["Hotell Lappland", { src: `${base}operators/hotell-lappland.png`, kind: "local operator-logo-local-dark", width: 170, height: 174 }],
  ["Gislaveds kommun", { src: `${base}operators/gislaveds-kommun.svg`, kind: "local operator-logo-local-dark", width: 256, height: 71.97 }],
  ["Sävsjö kommun", { src: `${base}operators/savsjo-kommun.svg`, kind: "local operator-logo-local-dark", width: 791.87, height: 293.36 }],
  ["Anderstorp Simhall & Gym", { src: `${base}operators/anderstorp-simhall-gym.png`, kind: "local operator-logo-local-dark", width: 400, height: 156 }],
  ["Tjörnbro Arena", { src: `${base}operators/tjornbro-arena.png`, kind: "local operator-logo-local-dark", width: 300, height: 150 }],
  ["Åstols Samhällsförening", { src: `${base}operators/astols-samhallsforening.png`, kind: "local operator-logo-local-dark", width: 200, height: 64 }],
  ["Lugnet", { src: `${base}operators/lugnet.png`, kind: "local operator-logo-local-dark", width: 198, height: 64 }],
  ["Uddevalla Sim", { src: `${base}operators/uddevalla-sim.webp`, kind: "local operator-logo-local-dark", width: 1280, height: 800 }],
  ["Karlskoga kommun", { src: `${base}operators/karlskoga-kommun.svg`, kind: "local operator-logo-local-dark", width: 2861, height: 639 }],
  ["Ale kommun", { src: `${base}operators/ale-kommun.svg`, kind: "local operator-logo-local-dark", width: 148.33, height: 233.33 }],
  ["Tånga Hed", { src: `${base}operators/tanga-hed.svg`, kind: "local", width: 353.7, height: 216.72 }],
  ["Herrljunga kommun", { src: `${base}operators/herrljunga-kommun.svg`, kind: "local operator-logo-local-dark", width: 535, height: 170 }],
  ["Åstorps kommun", { src: `${base}operators/astorps-kommun.svg`, kind: "local operator-logo-local-dark", width: 107, height: 155 }],
  ["Got Event", { src: `${base}operators/got-event.png`, kind: "local operator-logo-local-dark", width: 412, height: 64 }],
  ["Kockum Fritid", { src: `${base}operators/kockum-fritid.png`, kind: "local", width: 409, height: 45 }],
  ["Malmö stad", { src: `${base}operators/malmo-stad.png`, kind: "local operator-logo-local-dark", width: 178, height: 27 }],
  ["Jönköpings kommun", { src: `${base}operators/jonkopings-kommun.png`, kind: "local operator-logo-local-dark", width: 197, height: 52 }],
  ["Kristinedals Träningscenter", { src: `${base}operators/kristinedals-traningscenter.svg`, kind: "local operator-logo-local-dark", width: 209, height: 44 }],
  ["Filipstads kommun", { src: `${base}operators/filipstads-kommun.svg`, kind: "local", width: 261.46, height: 115.2 }],
  ["Storfors kommun", { src: `${base}operators/storfors-kommun.png`, kind: "local", width: 200, height: 51 }],
  ["Katrineholms kommun", { src: `${base}operators/katrineholms-kommun.svg`, kind: "local operator-logo-local-dark", width: 688.9, height: 136.5 }],
  ["Strängnäs kommun", { src: `${base}operators/strangnas-kommun.svg`, kind: "local", width: 245, height: 46 }],
  ["Flens kommun", { src: `${base}operators/flens-kommun.png`, kind: "local", width: 476, height: 208 }],
  ["Ljusdals kommun", { src: `${base}operators/ljusdals-kommun.svg`, kind: "local", width: 987, height: 165 }],
  ["Söderhamns kommun", { src: `${base}operators/soderhamns-kommun.svg`, kind: "local operator-logo-local-dark", width: 202, height: 65 }],
  ["Söderhamns Babysim", { src: `${base}operators/soderhamns-babysim.png`, kind: "local", width: 200, height: 216 }],
  ["Borgholms kommun", { src: `${base}operators/borgholms-kommun.svg`, kind: "local operator-logo-local-dark", width: 128.83, height: 43.93 }],
  ["Böda Sand Beach Resort", { src: `${base}operators/boda-sand.svg`, kind: "local operator-logo-local-dark", width: 167.67, height: 167.67 }],
  ["Gnesta kommun", { src: `${base}operators/gnesta-kommun.png`, kind: "local operator-logo-local-dark", width: 360, height: 121 }],
  ["Vingåkers kommun", { src: `${base}operators/vingakers-kommun.svg`, kind: "local", width: 385.51, height: 143.82 }],
  ["Ockelbo kommun", { src: `${base}operators/ockelbo-kommun.svg`, kind: "local", width: 664, height: 244 }],
  ["Hofors kommun", { src: `${base}operators/hofors-kommun.svg`, kind: "local", width: 361, height: 114 }],
  ["Ovanåkers kommun", { src: `${base}operators/ovanakers-kommun.png`, kind: "local operator-logo-local-dark", width: 200, height: 50 }],
  ["Nordanstigs kommun", { src: `${base}operators/nordanstigs-kommun.svg`, kind: "local", width: 1170, height: 338 }],
  ["Hassela IF", { src: `${base}operators/hassela-if.png`, kind: "local", width: 951, height: 1225 }],
  ["Hassela Ski Resort", { src: `${base}operators/hassela-ski-resort.svg`, kind: "local operator-logo-local-dark", width: 423, height: 427 }],
  ["Kungsörs kommun", { src: `${base}operators/kungsors-kommun.svg`, kind: "local", width: 371.05, height: 283.5 }],
  ["Surahammars kommun", { src: `${base}operators/surahammars-kommun.png`, kind: "local", width: 200, height: 50 }],
  ["Hallstahammars kommun", { src: `${base}operators/hallstahammars-kommun.svg`, kind: "local", width: 469.7, height: 105.8 }],
  ["Boxholms simhall", { src: `${base}operators/boxholms-simhall.png`, kind: "local", width: 104, height: 96 }],
  ["Vadstena kommun", { src: `${base}operators/vadstena-kommun.png`, kind: "local operator-logo-local-dark", width: 125, height: 189 }],
  ["Valdemarsviks kommun", { src: `${base}operators/valdemarsviks-kommun.png`, kind: "local", width: 751, height: 199 }],
  ["Söderköpings kommun", { src: `${base}operators/soderkopings-kommun.svg`, kind: "local operator-logo-local-dark", width: 112, height: 75 }],
  ["Bergs kommun", { src: `${base}operators/bergs-kommun.webp`, kind: "local operator-logo-local-dark", width: 1343, height: 494 }],
  ["Bräcke kommun", { src: `${base}operators/bracke-kommun.svg`, kind: "local", width: 155, height: 56 }],
  ["Ragunda kommun", { src: `${base}operators/ragunda-kommun.svg`, kind: "local", width: 281.2, height: 69.1 }],
  ["Rätans Camping", { src: `${base}operators/ratans-camping.jpg`, kind: "local", width: 100, height: 60 }],
  ["Storhogna Högfjällshotell & Spa", { src: `${base}operators/storhogna.png`, kind: "local", width: 596, height: 600 }],
  ["Förvaltning i Skönvik AB", { src: `${base}operators/forvaltning-i-skonvik.png`, kind: "local", width: 85, height: 95 }],
  ["Säters kommun", { src: `${base}operators/saters-kommun.svg`, kind: "local operator-logo-local-dark", width: 644, height: 253 }],
  ["Norrtälje kommun", { src: `${base}operators/norrtalje-kommun.svg`, kind: "local operator-logo-norrtalje", width: 795, height: 295 }],
  ["Gustavsbergsbadet AB", { src: `${base}operators/gustavsbergsbadet.png`, kind: "local operator-logo-gustavsberg", width: 135, height: 71 }],
  ["Ulvö Lakeside Resort", { src: `${base}operators/ulvo-lakeside-resort.webp`, kind: "local operator-logo-local-dark", width: 418, height: 359 }],
  ["Föreningen Kvarnparksbadets Vänner", { src: `${base}operators/kvarnparksbadet.png`, kind: "local operator-logo-kvarnparksbadet", width: 880, height: 125 }],
  ["Uppsala kommun arenor och fastigheter AB", { src: `${base}operators/uppsala-arenor-och-fastigheter.svg`, kind: "local operator-logo-uppsala-arenor", width: 273, height: 79 }],
  ["Vallentuna kommun", { src: `${base}operators/vallentuna-kommun.svg`, kind: "local operator-logo-vallentuna", width: 170, height: 52 }],
  ["Sports Club Vallentuna", { src: `${base}operators/sports-club-vallentuna.png`, kind: "local operator-logo-local-dark", width: 971, height: 1014 }],
  ["Vännäsbadet", { src: `${base}operators/vannasbadet.png`, kind: "local operator-logo-local-dark", width: 1772, height: 414 }],
  ["Hälsans Hus", { src: `${base}operators/halsans-hus.png`, kind: "local operator-logo-local-dark", width: 251, height: 55 }],
]);

export function operatorLogo(operator: string, decorative = false, inOption = false) {
  const logo = operatorLogos.get(operator);
  return logo ? `<span class="operator-logo operator-logo-${logo.kind}"><img src="${e(logo.src)}" alt="${decorative ? "" : e(operator)}" width="${logo.width}" height="${logo.height}"></span>` : inOption ? "" : e(operator);
}

const facilityBrands = new Map([
  ["vannasbadet", "Vännäsbadet"],
  ["eljarodsbadet", "Föreningen Eljarödsbadet"],
  ["gottsundabadet", "Gottsundabadet"],
  ["lugnets-badhus", "Lugnet"],
  ["himlabadet", "Himlabadet"],
  ["sundstabadet", "Sundstabadet"],
  ["kristianstads-badrike", "Kristianstads badrike"],
  ["storsjobadet", "Storsjöbadet"],
  ["vattnets-hus-kalmar", "Vattnets Hus Kalmar"],
]);

export function facilityOperatorLogo(facility: Facility, decorative = false) {
  return operatorLogo(facilityBrands.get(facility.id) ?? facility.operator, decorative);
}

export function formattedDate(date: string, locale: Language, options: Intl.DateTimeFormatOptions = { dateStyle: "medium" }) {
  return new Intl.DateTimeFormat(locale, { timeZone: zone, ...options }).format(new Date(date.length === 10 ? date + "T12:00:00Z" : date));
}

function sourceSpan(text: string, locale: Language, reviewedOnly = false) {
  const copy = localizedSource(text, locale, reviewedOnly);
  return `<span lang="${copy.lang}">${e(copy.text)}</span>`;
}

function intervals(entries: Interval[] | null, t: Translate, noteLocale?: Language) {
  if (!entries) return e(t("unpublished"));
  if (!entries.length) return e(t("closed"));
  return entries.map(entry => `<span class="interval">${time(entry.start)}–${time(entry.end)}
    ${noteLocale && (entry.restricted || entry.note) ? `<small>${entry.note ? sourceSpan(entry.note, noteLocale, true) : e(t("limited"))}</small>` : ""}</span>`).join("");
}

type StatusLabelOptions = { planned?: boolean; upcoming?: boolean; reservationOnly?: boolean };

export function statusText(status: DirectoryResult["status"], ctx: ViewContext,
  { planned = false, upcoming = false, reservationOnly = false }: StatusLabelOptions = {}) {
  const { t, locale, now } = ctx;
  if (upcoming) return t("comingSoon");
  if (reservationOnly && status.kind === "unconfirmed") return t("bookingRequired");
  if (status.kind === "open") {
    if (planned) return t("plannedEntry");
    return status.end === undefined ? t("openNow") : t("openUntil", { time: time(status.end) });
  }
  if (status.kind === "opens" && status.date && status.start !== undefined) {
    const today = localClock(now).date;
    const openingTime = time(status.start);
    if (status.date === today) return t("opensToday", { time: openingTime });
    if (status.date === addDays(today, 1)) return t("opensTomorrow", { time: openingTime });
    return t("opensAt", { day: formattedDate(status.date, locale, { weekday: "long" }), time: openingTime });
  }
  return t(status.kind === "unconfirmed" ? "unconfirmed" : "closed");
}

function statusBadge(status: DirectoryResult["status"], ctx: ViewContext,
  { planned = false, upcoming = false, reservationOnly = false, summarizeWindow = false }: StatusLabelOptions & { summarizeWindow?: boolean } = {}) {
  const kind = upcoming ? "opens" : status.kind;
  const mark = { open: "check", opens: "clock", closed: "minus", unconfirmed: "info" } as const;
  const exact = statusText(status, ctx, { planned, upcoming, reservationOnly });
  const glyph = reservationOnly && kind === "unconfirmed" ? "calendar" : mark[kind];
  const target = kind === "opens" ? status.start : kind === "open" ? status.end : undefined;
  const minutes = !planned && !upcoming && target !== undefined
    ? minutesUntilLocalTime(ctx.now, status.date ?? localClock(ctx.now).date, target) : undefined;
  const showCountdown = minutes !== undefined && (kind === "opens" || minutes <= 180);
  let label = exact;
  if (showCountdown) {
    const units: string[] = [];
    if (minutes >= 60) units.push(new Intl.NumberFormat(ctx.locale, { style: "unit", unit: "hour" }).format(Math.floor(minutes / 60)));
    if (minutes % 60) units.push(new Intl.NumberFormat(ctx.locale, { style: "unit", unit: "minute" }).format(minutes % 60));
    label = ctx.t(kind === "opens" ? "opensIn" : "lastEntryIn", { duration: new Intl.ListFormat(ctx.locale, { type: "unit", style: "short" }).format(units) });
  }
  const hours = summarizeWindow && showCountdown && kind === "open" && status.start !== undefined && status.end !== undefined
    ? `${time(status.start)}–${time(status.end)}` : undefined;
  const secondary = hours ? ctx.t("openWindow", { hours }) : exact;
  const badge = `<span class="badge ${kind}"${showCountdown ? ` title="${e(exact)}"` : ""}>${icon(glyph, 15)}${e(label)}</span>`;
  return { badge, markup: badge + (showCountdown ? `<span class="status-clock">${e(secondary)}</span>` : ""), summarized: Boolean(hours) };
}

function directionsButton(facility: Facility, t: Translate, area?: string) {
  const offered = facility.sections.some(section => section.location || section.address);
  return `<button class="button directions" ${offered ? `data-directions="${e(facility.id)}"${area ? ` data-area="${e(area)}"` : ""}` : "disabled"}>${icon("directions", 17)}${e(t(offered ? "directions" : "noLocation"))}</button>`;
}

function photoIdentity(photo: Photo) {
  const url = new URL(photo.url);
  const path = url.pathname.replace(/^.*?(?=\/(?:siteassets|filer|uploads)\/)/u, "")
    .replace(/__[a-f0-9]+(?=\.[a-z]+$)/iu, "");
  return url.origin + path;
}

export function facilityThumbnails(facilities: Facility[]) {
  const owners = new Map<string, Set<string>>();
  for (const facility of facilities) for (const photo of gallery(facility)) {
    const key = photoIdentity(photo);
    const existing = owners.get(key) ?? new Set<string>();
    existing.add(facility.id);
    owners.set(key, existing);
  }
  const bySection = new Map<string, Photo>();
  for (const facility of facilities) for (const section of facility.sections) {
    const photos = (section.photos ?? []).filter(photo => !/rendering|ritning|illustration|grafik|illustrat|reklam/iu.test(photo.caption));
    const candidates = photos.filter(photo => owners.get(photoIdentity(photo))?.size === 1);
    const photo = candidates.find(photo => photo.cover) ?? candidates.find(photo => /simbassäng|simhall|inomhuspool|utomhusbad|utomhuspool|fasad|entré|anläggning|byggnad/iu.test(photo.caption))
      ?? candidates.find(photo => !photo.caption || facility.operator === stockholmOperator)
      ?? photos.find(photo => photo.cover);
    if (photo) bySection.set(section.id, photo);
  }
  return bySection;
}

export function facilityCard(result: DirectoryResult, ctx: ViewContext, thumbnails: Map<string, Photo>, selectedAmenities: ReadonlySet<AmenityKey>,
  { compact, expanded, favorite, reorderable, index, previewsToSkip, rating }: { compact: boolean; expanded: boolean; favorite: boolean;
    reorderable: boolean; index: number; previewsToSkip: ReadonlySet<string>; rating?: PoolRating }) {
  const { facility, status, sections, km, nearestSection: nearest, planned, laneInfo } = result;
  const { t, locale, now, units } = ctx;
  const today = localClock(now).date;
  const found = nearest ?? sections.find(section => section.address) ?? sections[0];
  const entry = nearest ? result.sectionStatuses.get(nearest.id) ?? status : status;
  const measuredPools = sections.flatMap(section => section.pools).filter(pool => pool.length && pool.length > 0);
  const primaryLengths = measuredPools.filter(pool => pool.kind === "lap" || pool.length === 25 || pool.length === 50);
  const lengths = primaryLengths.length ? [...new Set(primaryLengths.map(pool => pool.length!))].sort((a, b) => a - b)
    : measuredPools.length ? [Math.max(...measuredPools.map(pool => pool.length!))] : [];
  const settings = [...new Set(sections.map(section => section.environment))];
  const disruption = sections.some(section => [section.closure, ...section.notices]
    .some(notice => notice && visitDisruption(section, notice, today)));
  const distance = nearest ? formatDistance(km, locale, units) : "";
  const distancePill = distance ? `<span class="distance">${e(distance)}</span>` : "";
  const area = sections.length === 1 && facility.sections.length > 1 ? sections[0].id : undefined;
  const link = areaPath(facility.id, area, planned);
  const title = `<h2><a href="${link}" data-nav="detail">${e(facility.name)}${icon("chevron", 17)}</a></h2>`;
  const favoriteButton = `<button type="button" class="favorite-button" data-action="favorite" aria-pressed="${favorite}"
    aria-label="${e(t("favoritePool", { name: facility.name }))}" title="${e(t(favorite ? "favoriteRemove" : "favoriteAdd"))}">${icon("heart", 20)}</button>`;
  const grab = reorderable ? `<button type="button" class="favorite-grip icon-button" aria-label="${e(t("reorderFavorite", { name: facility.name }))}"
    title="${e(t("favoriteReorderHint"))}" aria-description="${e(t("favoriteReorderHint"))}" aria-keyshortcuts="ArrowUp ArrowDown">${icon("grip", 19)}</button>` : "";
  const operatorFilterLabel = e(t("filterByOperator", { operator: facility.operator }));
  const operatorFilter = facility.operator ? `<button type="button" class="operator-filter" data-filter-operator="${e(facility.operator)}"
    aria-label="${operatorFilterLabel}" title="${operatorFilterLabel}">${facilityOperatorLogo(facility, true)}</button>` : "";
  const cardStatus = statusBadge(entry, ctx, { planned: Boolean(planned), upcoming: facility.upcoming,
    reservationOnly: sections.every(section => section.reservationOnly), summarizeWindow: !compact });
  const rated = rating?.count ? `<span class="feature card-rating">${icon("star", 15)}${e(ratingLabel(rating, ctx))}</span>` : "";
  if (compact) return `<article class="card compact-card" data-facility="${e(facility.id)}">
    <div class="compact-title identity">${title}${grab}
      ${disruption ? `<a class="compact-warning" href="${link}#notices" data-nav="detail" aria-label="${e(t("notices"))}" title="${e(t("notices"))}">${icon("warning", 19)}</a>` : ""}
      ${favoriteButton}
      ${distancePill}
    </div>
    <div class="compact-facts">${cardStatus.badge}
      ${lengths.length ? `<span class="feature length">${icon("length", 14)}${e(formatLengths(lengths, locale, units))}</span>` : ""}
      ${settings.map(kind => `<span class="compact-setting" role="img" title="${e(t(kind))}" aria-label="${e(t(kind))}">${icon(kind, 15)}<span aria-hidden="true">${e(t(kind))}</span></span>`).join("")}
      ${operatorFilter}${rated}
    </div>
  </article>`;
  const facilities = amenityKeys.filter(key => facilityAmenity(facility, key).available === true);
  const orderedAmenities = [...facilities.filter(key => selectedAmenities.has(key)), ...facilities.filter(key => !selectedAmenities.has(key))];
  const place = found.district || facility.municipality;
  const featureTag = (key: AmenityKey) => `<span class="feature" data-pill>${icon(key, 16)}${e(t(key))}</span>`;
  const hoursLabel = planned ? t("plannedHours", { day: formattedDate(planned.date, locale, { day: "numeric", month: "short" }) }) : t("todayHours");
  const photo = thumbnails.get(found.id) ?? sections.map(section => thumbnails.get(section.id)).find(Boolean);
  const preview = photo?.preview && photo.preview !== photo.url && !previewsToSkip.has(photo.preview) ? photo.preview : undefined;
  const thumb = photo ? `<img src="${href(preview ?? photo.url)}" alt="" loading="${index < 3 ? "eager" : "lazy"}"${index === 0 ? ' fetchpriority="high"' : ""}
    ${preview ? `data-original="${href(photo.url)}"` : ""} decoding="async" referrerpolicy="no-referrer">` : "";
  const cutoff = entry.end;
  const remainingHours = cardStatus.summarized && cutoff !== undefined ? entry.today.filter(interval => interval.start >= cutoff) : entry.today;
  return `<article class="card" data-facility="${e(facility.id)}">
    <div class="card-overview">
    <div class="lane-art" aria-hidden="true"><span class="thumb-fallback">${icon("swim", 30)}</span>${thumb}</div>
    <div class="card-info"><div class="identity">
      <div class="card-title">${title}${grab}${favoriteButton}</div>
      ${found.address || distance ? `<p class="address-line">${icon("map", 17)}${found.address ? `<span>${e(found.address)}</span>` : ""}${distancePill}</p>` : ""}
      <p class="card-operator">${icon("district", 17)}${place ? `<span>${e(place)}</span>` : ""}${operatorFilter}${rated}</p>
    </div>
    <div class="tags card-features"${expanded ? " data-expanded" : ""}>
      ${lengths.map(length => `<span class="feature length" data-pill>${icon("length", 17)}${e(formatLengths([length], locale, units))}</span>`).join("")}
      ${settings.map(kind => `<span class="feature kind" data-pill>${icon(kind, 16)}${e(t(kind))}</span>`).join("")}
      ${orderedAmenities.map(featureTag).join("")}
      <button class="more-features" data-action="more-features" hidden></button>
    </div></div>
    </div>
    <div class="card-status">${cardStatus.markup}
      ${remainingHours.length ? `<div class="today-line"><span>${e(cardStatus.summarized ? t("laterToday") : hoursLabel)}</span>${intervals(remainingHours, t)}</div>` : ""}
      ${laneInfo.length ? `<div class="today-line">${laneInfo.map(item => `<span>${item.length ? e(formatLengths([item.length], locale, units)) + " · " : ""}${e(t("publicLanes", { count: item.count }))}</span>`).join("")}</div>` : ""}
      ${disruption ? `<a class="notice-link" href="${link}#notices" data-nav="detail">${icon("warning", 16)}${e(t("notices"))}</a>` : ""}
      ${directionsButton(facility, t, area ?? nearest?.id)}
    </div>
  </article>`;
}

function weekly(section: Section, hours: Hours, ctx: ViewContext, heading: "h3" | "h4" | false = "h4") {
  const { t, locale, now } = ctx;
  const { date } = localClock(now);
  const todayIndex = weekday(date);
  const days = new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" });
  return `<div class="hours-group">
    ${heading ? `<${heading}>${hours.label ? sourceSpan(hours.label, locale, hoursLabelNeedsReview(hours.label)) : e(t("publicHours"))}</${heading}>` : ""}
    <dl class="hours-grid">${hours.week.map((_, index) => {
      const day = addDays(date, index - todayIndex);
      const dayLabel = days.format(new Date(day));
      return `<div class="${index === todayIndex ? "is-today" : ""}"><dt>${e(dayLabel)}</dt>
        <dd>${intervals(hoursFor(section, hours, day), t, locale)}</dd></div>`;
    }).join("")}</dl>
    ${hours.notes.length ? `<ul class="plain-notes">${hours.notes.map(note => `<li>${sourceSpan(note, locale, true)}</li>`).join("")}</ul>` : ""}
  </div>`;
}

function holidayRows(section: Section, ctx: ViewContext) {
  const { t, locale, now } = ctx;
  const { date } = localClock(now);
  const next = upcomingHolidays(section.holidays, date).slice(0, 7);
  if (!next.length) return "";
  return `<details class="holiday"><summary>${e(t("holiday"))}</summary><dl class="hours-grid">
      ${next.map(day => `<div><dt>${e(formattedDate(day.date, locale))} <small>${sourceSpan(day.name, locale)}</small></dt>
        <dd>${e(day.kind === "cap" ? t("cap", { time: time(day.end ?? 0) }) : t(day.kind === "closed" ? "closed" : "regular"))}</dd></div>`).join("")}
    </dl></details>`;
}

function facilityNotices(facility: Facility, ctx: ViewContext, expanded: boolean) {
  const date = localClock(ctx.now).date;
  const notices = facility.sections.flatMap(section => [section.closure, ...section.notices]
    .filter(notice => notice && (!notice.to || notice.to >= date)).map(notice => ({ section, notice: notice! })));
  const noticeKey = ({ section, notice }: (typeof notices)[number]) => section.environment + "\n" + notice.text;
  const active = notices.filter(({ section, notice }) => visitDisruption(section, notice, date));
  const recent = new Set(active.map(noticeKey));
  const other = notices.filter(item => !recent.has(noticeKey(item)));
  const panel = (items: typeof notices, alert: boolean, id: string, open: boolean) => {
    const unique = [...new Map(items.map(item => [noticeKey(item), item])).values()];
    if (!unique.length) return "";
    const environments = [...new Set(unique.map(({ section }) => section.environment))];
    return `<details class="panel notices${alert ? " notices-active" : ""}" id="${id}"${open ? " open" : ""}>
      <summary>${icon(alert ? "warning" : "info", 18)} ${e(ctx.t(alert ? "notices" : "otherNotices"))} · ${unique.length}</summary>
      ${environments.map(environment => `<div class="notice-group">
        ${facility.sections.length > 1 ? `<h3>${e(ctx.t(environment))}</h3>` : ""}
        <ul>${unique.filter(({ section }) => section.environment === environment).map(({ notice }) =>
          `<li><a href="${href(notice.url)}" target="_blank" rel="noopener">${sourceSpan(notice.text, ctx.locale, true)}</a></li>`).join("")}</ul>
      </div>`).join("")}</details>`;
  };
  return { active: panel(active, true, "notices", expanded),
    other: panel(other, false, active.length ? "other-notices" : "notices", expanded && !active.length) };
}

function scheduleRows(section: Section, ctx: ViewContext) {
  const { t, now, locale, online } = ctx;
  const today = localClock(now).date;
  if (!section.schedules.length) return `<p class="muted">${e(t("schedulesMissing"))}</p>`;
  return section.schedules.map((schedule, index) => {
    const active = online && schedule.to && schedule.to >= today && schedule.checkedAt && fresh({ url: schedule.url, checkedAt: schedule.checkedAt }, now)
      ? schedule.windows?.filter(window => window.date >= today) ?? [] : [];
    const dates = [...new Set(active.map(window => window.date))];
    const datedTitle = !sourceTextIsOriginal() && locale === "en" && schedule.from && schedule.to && (schedule.length || /simhoppsbassäng/iu.test(schedule.title))
      ? `${schedule.length ? `${schedule.length} m pool schedule` : "Diving pool schedule"} · ${formattedDate(schedule.from, locale)}–${formattedDate(schedule.to, locale)} (PDF)` : "";
    return `<div class="schedule-source"><a href="${href(schedule.url)}" target="_blank" rel="noopener">${datedTitle ? e(datedTitle) : sourceSpan(schedule.title, locale)}</a>
      ${dates.length ? `<details class="schedule"><summary>${e(t("scheduled"))}</summary>
        <label>${e(t("date"))} <select data-schedule="${e(section.id)}:${index}">
        ${dates.map(date => `<option value="${date}">${e(formattedDate(date, locale, { weekday: "short", day: "numeric", month: "short" }))}</option>`).join("")}
        </select></label>
        <dl class="hours-grid lane-grid" data-windows="${e(section.id)}:${index}">${laneRows(dates[0], active, ctx)}</dl>
      </details>` : ""}</div>`;
  }).join("");
}

export function laneRows(date: string, windows: NonNullable<Section["schedules"][number]["windows"]>, { t, locale }: ViewContext) {
  return windows.filter(window => window.date === date).map(window => `<div><dt>${time(window.start)}–${time(window.end)}</dt><dd>
    ${window.publicLanes === null ? "" : `<strong>${e(t("publicLanes", { count: window.publicLanes }))}</strong>`}
    ${window.activities.length ? `<small>${window.activities.map(activity => sourceSpan(activity, locale, true)).join(" · ")}</small>` : ""}</dd></div>`).join("");
}

function sectionHours(section: Section, facility: Facility, ctx: ViewContext) {
  const { t, locale, now, online } = ctx;
  const status = availability(facility, now, online, [section]);
  const reservationOnly = section.reservationOnly && status.kind === "unconfirmed";
  const publicToday = status.kind === "unconfirmed" && !status.today.length ? null : status.today;
  const date = localClock(now).date;
  const overrides = [...new Set(section.exceptions.filter(item => item.to >= date).flatMap(item => [item.from, item.to]))].sort().slice(0, 7);
  return `<section class="panel"><div class="panel-title"><h2>${icon(section.environment)}${e(t(section.environment))}</h2>
    <div class="status-stack">${statusBadge(status, ctx, { reservationOnly }).markup}</div></div>
    ${section.address ? `<p class="muted">${e(section.address)}</p>` : ""}
    ${reservationOnly ? (section.booking?.length ? `<ul class="links">${section.booking.map(link =>
      `<li><a href="${href(link.url)}" target="_blank" rel="noopener">${sourceSpan(link.title, locale)}</a></li>`).join("")}</ul>` : "")
      : `<div class="section-today"><strong>${e(t("todayHours"))}</strong>${intervals(publicToday, t)}</div>`}
    ${section.hours.some(group => group.kind === "entry") ? `<details class="entry"><summary>${e(t("publicHours"))}</summary>${section.hours.filter(group => group.kind === "entry").map(group => weekly(section, group, ctx)).join("")}</details>` : ""}
    ${section.hours.filter(group => group.kind === "swim").map(group => weekly(section, group, ctx)).join("")}
    ${holidayRows(section, ctx)}${overrides.length ? `<details class="holiday"><summary>${e(t("holiday"))}</summary><dl class="hours-grid">${overrides.map(day => {
      const entries = section.hours.filter(group => group.kind === "swim").flatMap(group => publicHoursFor(section, group, day) ?? []).filter(interval => !interval.restricted);
      const unique = [...new Map(entries.map(entry => [`${entry.start}:${entry.end}`, entry])).values()];
      return `<div><dt>${e(formattedDate(day, ctx.locale))}</dt><dd>${intervals(unique, t)}</dd></div>`;
    }).join("")}</dl></details>` : ""}${section.schedules.length ? `<h3>${e(t("schedule"))}</h3>${scheduleRows(section, ctx)}` : ""}
  </section>`;
}

function poolDetails(section: Section, ctx: ViewContext) {
  const { t, locale, units } = ctx;
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  return `<section class="panel"><div class="panel-title"><h2>${icon(section.environment)}${e(t(section.environment))}</h2>
    ${section.poolCount === undefined ? "" : `<span class="feature length">${e(t("poolCount", { count: section.poolCount }))}</span>`}</div>
    ${section.pools.length ? `<ul class="pool-list">${section.pools.map(pool => `<li><strong>${sourceSpan(pool.name, locale, accessWording(pool.name))}</strong>
      <div class="tags">${pool.length ? `<span class="feature length">${icon("length", 16)}${e(formatLengths([pool.length], locale, units))}</span>` : ""}
      ${pool.temperature ? `<span class="feature">${e(pool.temperature.filter((value, i, range) => i === 0 || value !== range[0]).map(value => format.format(value)).join("–"))} °C</span>` : ""}
      ${pool.lanes ? `<span class="feature">${e(t("lanes", { count: pool.lanes }))}</span>` : ""}</div></li>`).join("")}</ul>`
      : `<p class="muted">${e(t("unpublished"))}</p>`}</section>`;
}

function amenitiesDetails(facility: Facility, ctx: ViewContext) {
  const { t, locale } = ctx;
  const format = new Intl.NumberFormat(locale);
  return `<section class="panel"><h2>${e(t("amenity"))}</h2>
    <dl class="hours-grid amenities">${amenityKeys.filter(key => key !== "babysim" || facility.babysim).map(key => {
      const amenity = facilityAmenity(facility, key);
      return `<div><dt>${icon(key, 18)} ${e(t(key))}</dt><dd>${key === "babysim" && facility.babysim ?
        `<a href="${href(facility.babysim.url)}" target="_blank" rel="noopener">${e(t("babysim"))} ${icon("external", 13)}</a>` :
        e(t(amenity.available === null ? "unpublished" : amenity.available ? "present" : "absent"))}
        ${amenity.count !== undefined ? ` · ${format.format(amenity.count)}` : amenity.available && (key === "sauna" || key === "hotTub") ? `<small>${e(t("countUnpublished"))}</small>` : ""}</dd></div>`;
    }).join("")}</dl>
  </section>`;
}

function gymDetails(facility: Facility, ctx: ViewContext) {
  const groups = facility.sections.flatMap(section => section.hours.filter(group => group.kind === "gym")
    .map(group => weekly(section, group, ctx, group.label && !/^gym(?:met)?$/iu.test(group.label.trim()) ? "h3" : false)));
  return groups.length ? `<section class="panel"><h2>${icon("gym")} ${e(ctx.t("gym"))}</h2>${groups.join("")}</section>` : "";
}

function classLinks(facility: Facility) {
  const links = facility.sections.flatMap(section => section.booking).filter(link =>
    /aktivitetsbokningen\.stockholm\.se|\/(?:boka-pass|simskola|kurser-inom-traning)\//iu.test(link.url));
  return [...new Map(links.map(link => [link.url, link])).values()];
}

function classesDetails(facility: Facility, links: ReturnType<typeof classLinks>, { t, locale, now, online }: ViewContext) {
  const { date, minute } = localClock(now);
  const schedule = facility.classes;
  const published = schedule && schedule.date === date && online && fresh(schedule.source, now);
  const sessions = schedule?.sessions.filter(session => session.end > minute) ?? [];
  const bookingLink = links.find(link => /aktivitetsbokningen\.stockholm\.se|\/(?:boka-pass)\//iu.test(link.url));
  const official = schedule?.source.url ?? (bookingLink && facility.operator === stockholmOperator
    ? "https://etjanster.stockholm.se/Aktivitetsbokningen/exercise" : bookingLink?.url);
  const otherLinks = links.filter(link => link.url !== official && link !== bookingLink);
  return `<section class="panel classes-panel"><h2>${icon("classes")} ${e(t("todayClasses"))}</h2>
    ${official ? `<a class="button subtle class-booking" href="${href(official)}" target="_blank" rel="noopener">
      ${icon("external", 16)}${e(t("viewClassSchedule"))}</a>` : ""}
    ${published ? sessions.length ? `<ul class="class-sessions">${sessions.map(session =>
       `<li><span><time datetime="${time(session.start)}">${time(session.start)}</time>–<time datetime="${time(session.end)}">${time(session.end)}</time></span>
        <strong>${sourceSpan(session.name, locale, accessWording(session.name))}</strong></li>`).join("")}</ul>`
      : `<p>${e(t("noClassesToday"))}</p>`
      : `<p class="muted">${e(t("classesUnconfirmed"))}</p>`}
    ${otherLinks.length ? `<ul class="links">${otherLinks.map(link =>
      `<li><a href="${href(link.url)}" target="_blank" rel="noopener">${sourceSpan(link.title, locale)}</a></li>`).join("")}</ul>` : ""}
  </section>`;
}

export function gallery(facility: Facility) {
  return [...new Map(facility.sections.flatMap(section => section.photos ?? []).map(photo => [photo.url, photo])).values()];
}

function photosView(facility: Facility, ctx: ViewContext) {
  const photos = gallery(facility);
  const { t, locale } = ctx;
  return `<section class="panel"><h2>${icon("photo")}${e(t("photos"))}</h2><div class="photo-grid">
    ${photos.map((photo, index) => { const copy = localizedSource(photo.caption || facility.name, locale); return `<figure><button class="photo" data-photo="${index}" lang="${copy.lang}" aria-label="${e(copy.text)}">
      <img src="${href(photo.url)}" loading="lazy" decoding="async" alt="${e(copy.text)}" referrerpolicy="no-referrer">
      <span class="photo-error" hidden>${icon("photo")}${e(t("photoError"))}</span></button>
      <figcaption>${photo.caption ? sourceSpan(photo.caption, locale) : ""}
        <a href="${href(photo.source)}" target="_blank" rel="noopener">${e(t("photoBy"))} · ${e(photo.publisher ?? facility.operator)}</a></figcaption></figure>`; }).join("")}
    </div></section>`;
}

function sources(facility: Facility, ctx: ViewContext) {
  const { t, locale } = ctx;
  const found = new Map<string, Source>();
  if (facility.classes) found.set(facility.classes.source.url, facility.classes.source);
  for (const section of facility.sections) for (const source of Object.values(section.sources)) {
    if (source && (!found.has(source.url) || (found.get(source.url)?.checkedAt ?? "") < source.checkedAt)) found.set(source.url, source);
  }
  return `<details class="panel sources"><summary>${e(t("sources"))}</summary>
    ${locale === "sv" ? "" : `<p class="muted">${e(t("sourceTranslation"))}</p>
      <button class="button subtle" data-action="source-original" aria-pressed="${sourceTextIsOriginal()}">${e(t("sourceOriginal"))}</button>`}
    <ul class="links">
    ${[...found.values()].map(source => `<li><a href="${href(source.url)}" target="_blank" rel="noopener">${e(new URL(source.url).hostname + new URL(source.url).pathname)}</a>
      ${source.checkedAt ? `<small>${e(t("checked", { date: formattedDate(source.checkedAt, locale, { dateStyle: "medium", timeStyle: "short" }) }))}</small>` : ""}</li>`).join("")}
    </ul></details>`;
}

function visitInformation(sections: Section[], { t, locale }: ViewContext) {
  const notes = [...new Set(sections.flatMap(section => section.visit?.notes ?? []))];
  const links = [...new Map(sections.flatMap(section => section.visit?.links ?? []).map(link => [link.url, link])).values()];
  if (!notes.length && !links.length) return "";
  return `<details class="panel"><summary>${e(t("beforeYouGo"))}</summary>
    ${notes.length ? `<ul class="plain-notes">${notes.map(note => `<li>${sourceSpan(note, locale, true)}</li>`).join("")}</ul>` : ""}
    ${links.length ? `<ul class="links">${links.map(link => {
      const title = link.title ?? ("label" in link && typeof link.label === "string" ? link.label : link.url);
      return `<li><a href="${href(link.url)}" target="_blank" rel="noopener">${sourceSpan(title, locale)}</a></li>`;
    }).join("")}</ul>` : ""}
    </details>`;
}

function contactInformation(sections: Section[], t: Translate) {
  const entries = [...new Map(sections.filter(section => section.contact).map(section =>
    [JSON.stringify(section.contact), section])).values()];
  if (!entries.length) return "";
  return `<details class="panel"><summary>${e(t("contact"))}</summary>${entries.map(section => {
    const contact = section.contact!;
    const digits = contact.phone?.replace(/[^+\d]/gu, "");
    const phone = digits?.startsWith("0") && !digits.startsWith("00") ? "+46" + digits.slice(1) : digits;
    const email = contact.email;
    return `<div class="contact-section">${entries.length > 1 ? `<h3>${e(t(section.environment))}</h3>` : ""}
      ${section.address ? `<p>${e(section.address)}</p>` : ""}
      <ul class="links">
        ${phone ? `<li>${e(t("phone"))} <a href="tel:${e(phone)}">${e(contact.phone)}</a></li>` : ""}
        ${email ? `<li>${e(t("email"))} <a href="mailto:${e(email)}">${e(email)}</a></li>` : ""}
        ${contact.facebook ? `<li><a href="${href(contact.facebook)}" target="_blank" rel="noopener">Facebook</a></li>` : ""}
      </ul></div>`;
  }).join("")}</details>`;
}

export function facilityDetail(facility: Facility, catalog: Facility[], tab: DetailTab, ctx: ViewContext, areaId?: string,
  noticeOpen = false, planned?: { date: string; minute: number }, rating?: RatingState) {
  const { t, now, online } = ctx;
  const area = facility.sections.find(section => section.id === areaId);
  const main = area ?? facility.sections[0];
  const shown = area ? [area, ...facility.sections.filter(section => section !== area)] : facility.sections;
  const alternate = catalog.find(entry => entry.id === facility.alternative);
  const status = availability(facility, now, online, area ? [area] : facility.sections);
  const reservationOnly = area ? area.reservationOnly : facility.sections.every(section => section.reservationOnly);
  const future = planned && planned.date >= localClock(now).date && planned.date <= new Date(now.getTime() + 32 * 86_400_000).toISOString().slice(0, 10)
    ? availability(facility, now, online, area ? [area] : facility.sections, planned) : undefined;
  const tabs: DetailTab[] = gallery(facility).length ? ["hours", "pools", "photos"] : ["hours", "pools"];
  const booking = classLinks(facility);
  if (facility.babysim) booking.unshift({ title: t("babysim"), url: facility.babysim.url });
  if (booking.length || facility.classes || facilityAmenity(facility, "classes").available === true) tabs.splice(2, 0, "classes");
  const notices = facilityNotices(facility, ctx, noticeOpen);
  return `<div class="detail">
    <div class="detail-tools"><a href="${base}" data-nav="home" class="back">${icon("back", 18)}${e(t("back"))}</a>
      <button class="button subtle" data-action="share">${icon("share", 17)}${e(t("share"))}</button></div>
    <div class="detail-identity"><h1>${e(facility.name)}</h1>
      ${main.address ? `<p>${icon("map", 17)} ${e(main.address)}</p>` : ""}
      <p class="detail-operator">${icon("district", 17)} <span>${e([...new Set([main.district, facility.municipality].filter(Boolean))].join(" · "))}</span>${facilityOperatorLogo(facility)}</p>
    </div>
    <div class="detail-action"><div class="status-stack">${statusBadge(status, ctx, { upcoming: facility.upcoming, reservationOnly }).markup}</div>
      <div class="detail-links"><a class="button subtle" href="${href(main.website ?? main.sources.hours.url)}" target="_blank" rel="noopener">${icon("external", 16)}${e(t("website"))}</a>
        ${directionsButton(facility, t, area?.id)}</div></div>
    ${alternate ? `<p class="alternative">${e(t("alternative"))} <a href="${facilityPath(alternate.id)}" data-nav="detail">${e(alternate.name)} ${icon("chevron", 16)}</a></p>` : ""}
    ${!alternate && online && status.kind !== "open" ? `<button class="text-button fallback" data-action="alternative">${e(t("findAlternative"))} ${icon("chevron", 16)}</button>` : ""}
    ${future && planned ? `<div class="section-today planned-summary"><strong>${e(t("plan"))} · ${e(formattedDate(planned.date, ctx.locale))} · ${time(planned.minute)}</strong>
      <span>${e(t(future.kind === "open" ? "plannedEntry" : future.kind === "unconfirmed" ? reservationOnly ? "bookingRequired" : "unconfirmed" : "closed"))}</span>
      <small>${e(t("planNote"))}</small></div>` : ""}
    ${rating ? poolRating(rating, ctx) : ""}
    <nav class="tabs detail-tabs${tabs.length === 4 ? " four-tabs" : ""}" aria-label="${e(t("section"))}">${tabs.map(value =>
      `<button data-tab="${value}" aria-pressed="${tab === value}">${value === "photos" ? icon("photo", 17) : ""}${e(t(value))}</button>`).join("")}</nav>
    ${tab === "hours" ? `${notices.active}${shown.map(section => sectionHours(section, facility, ctx)).join("")}${notices.other}
      ${facility.operator === stockholmOperator && (area ? area.environment === "indoor" : shown.some(section => section.environment === "indoor"))
        ? `<aside class="panel crowd"><h2>${e(t("peak"))}</h2><p>${e(t("peakText", { operator: stockholmOperator }))}</p>
        <a href="https://meetingspublic.stockholm.se/welcome-sv/namnder-styrelser/idrottsnamnden/mote-2024-06-18/agenda/godkand-r-1-svar-pa-skrivelse-om-belaggningen-pa-stadens-simhallarpdf-16711?downloadMode=open#page=3" target="_blank" rel="noopener">${e(t("sourceNotice", { operator: stockholmOperator }))}</a></aside>` : ""}`
      : tab === "pools" ? shown.map(section => poolDetails(section, ctx)).join("") + amenitiesDetails(facility, ctx) + gymDetails(facility, ctx)
      : tab === "classes" ? classesDetails(facility, booking, ctx) : photosView(facility, ctx)}
    ${visitInformation(shown, ctx)}${contactInformation(shown, t)}${sources(facility, ctx)}
  </div>`;
}
