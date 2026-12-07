import { countyName } from "./geography.ts";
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

export function spaGuideArea(county: string, locale: Language) {
  if (!county) return locale === "sv" ? "Sverige" : "Sweden";
  const name = countyName(county);
  return locale === "en" ? name.replace(/s? län$/u, " County") : name;
}

export function spaGuideText(locale: Language, county = "") {
  const words = copy[locale];
  return {
    title: county ? words.countySpas.replace("{name}", () => spaGuideArea(county, locale)) : words.nationalSpas,
    intro: words.spaIntro,
    visitAdvice: words.spaVisitAdvice,
    counties: words.spaCounties,
  };
}

export const imageCredits = (locale: Language) => copy[locale].imageCredits;
