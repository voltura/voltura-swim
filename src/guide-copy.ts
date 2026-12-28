import { geographyForMarket } from "./market-geography.ts";
import { activeMarket, localizedMarketName } from "./markets.ts";
import type { Language } from "./i18n.ts";

type GuideCopy = {
  municipality: string;
  nationalSpas: string;
  countySpas: string;
  spaIntro: string;
  spaVisitAdvice: string;
  spaCounties: string;
  imageCredits: string;
};

const copy = {
  en: {
    municipality: "Swimming pools in {name}",
    nationalSpas: "Day spas in Sweden",
    countySpas: "Day spas in {name}",
    spaIntro: "These spas welcome day visitors.",
    spaVisitAdvice: "Check age limits, opening times and booking requirements with the venue before you go.",
    spaCounties: "Day spas by county",
    imageCredits: "Image credits",
  },
  sv: {
    municipality: "Simhallar i {name}",
    nationalSpas: "Spa och dagspa i Sverige",
    countySpas: "Spa och dagspa i {name}",
    spaIntro: "Här finns spa som tar emot daggäster.",
    spaVisitAdvice: "Kontrollera åldersgräns, tider och eventuella bokningskrav hos anläggningen före besöket.",
    spaCounties: "Dagspa per län",
    imageCredits: "Bildkällor",
  },
  da: {
    municipality: "Svømmehaller i {name}",
    nationalSpas: "Dagspaer i Sverige",
    countySpas: "Dagspaer i {name}",
    spaIntro: "Disse spaer tager imod dagsgæster.",
    spaVisitAdvice: "Tjek aldersgrænser, åbningstider og krav til reservation hos stedet inden dit besøg.",
    spaCounties: "Dagspaer efter region",
    imageCredits: "Billedkilder",
  },
  de: {
    municipality: "Schwimmbäder in {name}",
    nationalSpas: "Day Spas in Schweden",
    countySpas: "Day Spas in {name}",
    spaIntro: "Diese Spas empfangen Tagesgäste.",
    spaVisitAdvice: "Informiere dich vor deinem Besuch beim Anbieter über Altersgrenzen, Öffnungszeiten und eine mögliche Reservierungspflicht.",
    spaCounties: "Day Spas nach Region",
    imageCredits: "Bildnachweise",
  },
  es: {
    municipality: "Piscinas en {name}",
    nationalSpas: "Spas de día en Suecia",
    countySpas: "Spas de día en {name}",
    spaIntro: "Estos spas reciben visitantes de día.",
    spaVisitAdvice: "Antes de ir, consulta con el establecimiento los límites de edad, los horarios y si es necesario reservar.",
    spaCounties: "Spas de día por provincia",
    imageCredits: "Créditos de las imágenes",
  },
  fr: {
    municipality: "Piscines à {name}",
    nationalSpas: "Spas à la journée en Suède",
    countySpas: "Spas à la journée · {name}",
    spaIntro: "Ces spas accueillent les visiteurs à la journée.",
    spaVisitAdvice: "Avant votre visite, vérifiez auprès de l’établissement l’âge minimum, les horaires et les conditions de réservation.",
    spaCounties: "Spas à la journée par comté",
    imageCredits: "Crédits des images",
  },
  is: {
    municipality: "Sundlaugar · {name}",
    nationalSpas: "Heilsulindir í Svíþjóð með dagsaðgangi",
    countySpas: "Heilsulindir með dagsaðgangi · {name}",
    spaIntro: "Þessar heilsulindir taka á móti dagsgestum.",
    spaVisitAdvice: "Athugaðu aldurstakmörk, opnunartíma og hvort bóka þurfi fyrirfram hjá staðnum áður en þú ferð.",
    spaCounties: "Heilsulindir eftir léni",
    imageCredits: "Myndheimildir",
  },
  it: {
    municipality: "Piscine a {name}",
    nationalSpas: "Spa con ingresso giornaliero in Svezia",
    countySpas: "Spa con ingresso giornaliero · {name}",
    spaIntro: "Queste spa accolgono chi viene in giornata.",
    spaVisitAdvice: "Prima di andare, verifica con la struttura i limiti di età, gli orari e l’eventuale obbligo di prenotazione.",
    spaCounties: "Spa con ingresso giornaliero per contea",
    imageCredits: "Crediti delle immagini",
  },
  ja: {
    municipality: "{name}のプール",
    nationalSpas: "スウェーデンの日帰りスパ",
    countySpas: "{name}の日帰りスパ",
    spaIntro: "日帰りで利用できるスパを掲載しています。",
    spaVisitAdvice: "お出かけ前に、年齢制限、営業時間、予約の要否を各施設にご確認ください。",
    spaCounties: "県別の日帰りスパ",
    imageCredits: "画像の出典",
  },
  nl: {
    municipality: "Zwembaden in {name}",
    nationalSpas: "Spa’s voor dagbezoek in Zweden",
    countySpas: "Spa’s voor dagbezoek in {name}",
    spaIntro: "Deze spa’s ontvangen daggasten.",
    spaVisitAdvice: "Vraag voor je bezoek bij de locatie na welke leeftijdsgrenzen en openingstijden gelden en of reserveren nodig is.",
    spaCounties: "Spa’s voor dagbezoek per provincie",
    imageCredits: "Afbeeldingscredits",
  },
  nb: {
    municipality: "Svømmehaller i {name}",
    nationalSpas: "Dagspa i Sverige",
    countySpas: "Dagspa i {name}",
    spaIntro: "Disse spaene tar imot dagsgjester.",
    spaVisitAdvice: "Sjekk aldersgrenser, åpningstider og eventuelle krav om bestilling hos stedet før du drar.",
    spaCounties: "Dagspa etter region",
    imageCredits: "Bildekilder",
  },
  pl: {
    municipality: "Baseny · {name}",
    nationalSpas: "Dzienne spa w Szwecji",
    countySpas: "Dzienne spa · {name}",
    spaIntro: "Te obiekty spa przyjmują gości na wizyty jednodniowe.",
    spaVisitAdvice: "Przed wizytą sprawdź w obiekcie ograniczenia wiekowe, godziny otwarcia i zasady rezerwacji.",
    spaCounties: "Dzienne spa według regionu",
    imageCredits: "Źródła ilustracji",
  },
  fi: {
    municipality: "Uimapaikat – {name}",
    nationalSpas: "Päiväkylpylät Ruotsissa",
    countySpas: "Päiväkylpylät – {name}",
    spaIntro: "Näihin kylpylöihin voi tulla päiväkäynnille.",
    spaVisitAdvice: "Tarkista ikärajat, aukioloajat ja mahdollinen varauspakko kylpylän omilta sivuilta ennen käyntiä.",
    spaCounties: "Päiväkylpylät lääneittäin",
    imageCredits: "Kuvalähteet",
  },
  "pt-BR": {
    municipality: "Piscinas em {name}",
    nationalSpas: "Spas com acesso por um dia na Suécia",
    countySpas: "Spas com acesso por um dia · {name}",
    spaIntro: "Estes spas recebem visitantes para passar o dia.",
    spaVisitAdvice: "Antes de ir, confira com o estabelecimento as restrições de idade, os horários e se é necessário reservar.",
    spaCounties: "Spas com acesso por um dia por região",
    imageCredits: "Créditos das imagens",
  },
  "pt-PT": {
    municipality: "Piscinas em {name}",
    nationalSpas: "Spas com acesso diário na Suécia",
    countySpas: "Spas com acesso diário · {name}",
    spaIntro: "Estes spas recebem visitantes por um dia.",
    spaVisitAdvice: "Antes de ir, confirme com o estabelecimento as restrições de idade, os horários e se é necessário reservar.",
    spaCounties: "Spas com acesso diário por região",
    imageCredits: "Créditos das imagens",
  },
  "zh-TW": {
    municipality: "{name}的游泳池",
    nationalSpas: "瑞典一日水療",
    countySpas: "{name}的一日水療",
    spaIntro: "這些水療場所開放單日入場。",
    spaVisitAdvice: "出發前請向各場所確認年齡限制、營業時間及是否需要預約。",
    spaCounties: "按省份瀏覽一日水療",
    imageCredits: "圖片來源",
  },
} satisfies Record<Language, GuideCopy>;

export const loadingSpas = {
  en: "Loading day spas…", sv: "Laddar dagspa…", da: "Indlæser dagspaer…", de: "Tages-Spas werden geladen…",
  es: "Cargando spas de día…", fr: "Chargement des spas à la journée…", is: "Sæki heilsulindir með dagsaðgangi…",
  it: "Caricamento delle spa con ingresso giornaliero…", ja: "日帰りスパを読み込み中…", nl: "Dagspa’s laden…",
  nb: "Laster inn dagspa…", pl: "Wczytywanie obiektów spa…", fi: "Ladataan päiväkylpylöitä…",
  "pt-BR": "Carregando spas com acesso diário…", "pt-PT": "A carregar spas com acesso diário…",
  "zh-TW": "正在載入一日水療場所…",
} satisfies Record<Language, string>;

const spaCounts: Record<Language, Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }> = {
  en: { one: "{count} spa", other: "{count} spas" },
  sv: { one: "{count} spa", other: "{count} span" },
  da: { one: "{count} spa", other: "{count} spaer" },
  de: { one: "{count} Spa", other: "{count} Spas" },
  es: { one: "{count} spa", other: "{count} spas" },
  fr: { one: "{count} spa", other: "{count} spas" },
  is: { one: "{count} heilsulind", other: "{count} heilsulindir" },
  it: { other: "{count} spa" },
  ja: { other: "{count}件のスパ" },
  nl: { one: "{count} spa", other: "{count} spa’s" },
  nb: { other: "{count} spaanlegg" },
  pl: { one: "{count} obiekt spa", few: "{count} obiekty spa", other: "{count} obiektów spa" },
  fi: { one: "{count} päiväkylpylä", other: "{count} päiväkylpylää" },
  "pt-BR": { one: "{count} spa", other: "{count} spas" },
  "pt-PT": { one: "{count} spa", other: "{count} spas" },
  "zh-TW": { other: "{count} 間水療場所" },
};

export function spaCountLabel(locale: Language, count: number) {
  const labels = spaCounts[locale];
  const plural = new Intl.PluralRules(locale).select(count);
  return (labels[plural] ?? labels.other).replace("{count}", new Intl.NumberFormat(locale).format(count));
}

export function municipalityGuideTitle(locale: Language, name: string) {
  return copy[locale].municipality.replace("{name}", () => name);
}

export const onlyListedAreasLabel = {
  en: "Show only areas with listings",
  da: "Vis kun områder med registrerede steder",
  de: "Nur Gebiete mit Einträgen anzeigen",
  es: "Mostrar solo zonas con establecimientos registrados",
  fi: "Näytä vain alueet, joilla on kohteita",
  fr: "Afficher uniquement les zones avec des établissements répertoriés",
  is: "Sýna aðeins svæði með skráðum stöðum",
  it: "Mostra solo le aree con strutture in elenco",
  ja: "掲載施設のある地域のみ表示",
  nb: "Vis bare områder med oppføringer",
  nl: "Toon alleen gebieden met vermeldingen",
  pl: "Pokaż tylko obszary z obiektami w katalogu",
  "pt-BR": "Mostrar apenas áreas com locais cadastrados",
  "pt-PT": "Mostrar apenas áreas com locais listados",
  sv: "Visa bara områden med listade bad",
  "zh-TW": "只顯示有收錄設施的地區",
} satisfies Record<Language, string>;

const regionalSpaLabels: Partial<Record<Language, string>> = {
  en: "Day spas by region", sv: "Dagspa per region", es: "Spas de día por región",
  fr: "Spas à la journée par région", is: "Heilsulindir með dagsaðgangi eftir svæðum",
  it: "Spa con ingresso giornaliero per regione", ja: "地域別の日帰りスパ",
  nl: "Spa’s voor dagbezoek per regio", fi: "Päiväkylpylät alueittain", "zh-TW": "按地區瀏覽一日水療",
};

export function spaGuideArea(county: string, locale: Language, market = activeMarket, at?: Date) {
  if (!county) {
    const name = localizedMarketName(market, locale);
    return market === "ax" && locale === "en" ? `the ${name}` : name;
  }
  const name = geographyForMarket(market, at).regions.find(([code]) => code === county)?.[1] ?? "";
  return market === "se" && locale === "en" ? name.replace(/s? län$/u, " County") : name;
}

export function spaGuideText(locale: Language, county = "", market = activeMarket, at?: Date) {
  const words = copy[locale];
  const place = spaGuideArea(county, locale, market, at);
  const title = market !== "se" && !county && locale === "sv" ? `Dagspa ${market === "ax" ? "på" : "i"} ${place}`
    : county || market !== "se" ? words.countySpas.replace("{name}", () => place) : words.nationalSpas;
  return {
    title,
    intro: words.spaIntro,
    visitAdvice: words.spaVisitAdvice,
    counties: market === "se" ? words.spaCounties : regionalSpaLabels[locale] ?? words.spaCounties,
  };
}

export const imageCredits = (locale: Language) => copy[locale].imageCredits;

export const armsAndSeals = {
  en: "Coats of arms and town seals",
  da: "Våbenskjolde og bysegl",
  de: "Wappen und Stadtsiegel",
  es: "Escudos y sellos municipales",
  fi: "Vaakunat ja kaupunkisinetit",
  fr: "Armoiries et sceaux municipaux",
  is: "Skjaldarmerki og bæjarinnsigli",
  it: "Stemmi e sigilli comunali",
  ja: "紋章と都市の印章",
  nb: "Kommunevåpen, fylkesvåpen og bysegl",
  nl: "Wapens en stadszegels",
  pl: "Herby i pieczęcie miejskie",
  "pt-BR": "Brasões e selos municipais",
  "pt-PT": "Brasões e selos municipais",
  sv: "Vapensköldar och stadssigill",
  "zh-TW": "紋章與城市印璽",
} satisfies Record<Language, string>;
