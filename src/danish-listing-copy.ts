import { translate, type Language } from "./i18n.ts";

type ListingCopy = {
  closure: string;
  cutoffs: string;
  weekdays: string;
  labels: readonly [
    hours: string, poolOverview: string, prices: string, facilities: string, babyVisit: string,
    access: string, lapPool: string, divingPool: string, childrenPool: string, babyPool: string, poolPhoto: string,
  ];
};

const copy: Record<Language, ListingCopy> = {
  da: {
    closure: "Lukket siden 10. december 2026. Driftsproblemer fremrykkede lukningen for tagrenovering. Genåbning forventes i august 2027.",
    cutoffs: "Billetsalget slutter {1} minutter før lukketid. Bassinerne forlades {2} minutter før lukketid.",
    weekdays: "50 m-baner er normalt tilgængelige på hverdage fra åbningstid til kl. {1}.",
    labels: ["Åbningstider", "Bassiner og 50 m-baner", "Priser", "Faciliteter og svømmeundervisning", "Besøg med baby",
      "Se åbningstider og adgang", "{1}-meterbassin", "Udspringsbassin", "Børnebassin", "Babybassin", "Svømmebassin"],
  },
  en: {
    closure: "Closed since 10 December 2026. Operational problems brought forward the closure for roof renovation. The pool is expected to reopen in August 2027.",
    cutoffs: "Ticket sales end {1} minutes before closing. Swimmers must leave the water {2} minutes before closing.",
    weekdays: "50 m lanes are normally available on weekdays from opening until {1}.",
    labels: ["Opening hours", "Pools and 50 m lanes", "Prices", "Facilities and swimming lessons", "Visiting with a baby",
      "Opening hours and access", "{1} m pool", "Diving pool", "Children’s pool", "Baby pool", "Swimming pool"],
  },
  de: {
    closure: "Seit dem 10. Dezember 2026 geschlossen. Wegen Betriebsproblemen wurde die Schließung für die Dachsanierung vorgezogen. Die Wiedereröffnung ist für August 2027 vorgesehen.",
    cutoffs: "Der Kartenverkauf endet {1} Minuten vor Schließung. Das Wasser muss {2} Minuten vor Schließung verlassen werden.",
    weekdays: "Die 50-m-Bahnen sind montags bis freitags in der Regel ab Öffnung bis {1} Uhr verfügbar.",
    labels: ["Öffnungszeiten", "Becken und 50-m-Bahnen", "Preise", "Ausstattung und Schwimmkurse", "Besuch mit Baby",
      "Öffnungszeiten und Zutritt", "{1}-m-Becken", "Sprungbecken", "Kinderbecken", "Babybecken", "Schwimmbecken"],
  },
  es: {
    closure: "Cerrado desde el 10 de diciembre de 2026. Unos problemas de funcionamiento adelantaron el cierre para renovar el tejado. La reapertura está prevista para agosto de 2027.",
    cutoffs: "La venta de entradas termina {1} minutos antes del cierre. Hay que salir del agua {2} minutos antes del cierre.",
    weekdays: "Las calles de 50 m suelen estar disponibles de lunes a viernes desde la apertura hasta las {1}.",
    labels: ["Horario", "Piscinas y calles de 50 m", "Precios", "Instalaciones y clases de natación", "Visita con un bebé",
      "Horario y acceso", "Piscina de {1} m", "Piscina de saltos", "Piscina infantil", "Piscina para bebés", "Piscina"],
  },
  fr: {
    closure: "Fermée depuis le 10 décembre 2026. Des problèmes de fonctionnement ont avancé la fermeture prévue pour la rénovation du toit. La réouverture est prévue en août 2027.",
    cutoffs: "La vente de billets s’arrête {1} minutes avant la fermeture. Il faut sortir de l’eau {2} minutes avant la fermeture.",
    weekdays: "Les lignes d’eau de 50 m sont généralement disponibles en semaine, de l’ouverture jusqu’à {1}.",
    labels: ["Horaires d’ouverture", "Bassins et lignes d’eau de 50 m", "Tarifs", "Équipements et cours de natation", "Venir avec un bébé",
      "Horaires et accès", "Bassin de {1} m", "Bassin de plongeon", "Bassin pour enfants", "Bassin pour bébés", "Bassin de natation"],
  },
  is: {
    closure: "Lokað frá 10. desember 2026. Vegna rekstrarvandamála var lokun vegna þakviðgerða flýtt. Gert er ráð fyrir að opna aftur í ágúst 2027.",
    cutoffs: "Miðasölu lýkur {1} mínútum fyrir lokun. Sundgestir þurfa að fara upp úr lauginni {2} mínútum fyrir lokun.",
    weekdays: "50 m sundbrautir eru að jafnaði í boði á virkum dögum frá opnun til kl. {1}.",
    labels: ["Opnunartími", "Laugar og 50 m sundbrautir", "Verð", "Aðstaða og sundkennsla", "Í sund með ungabarn",
      "Opnunartími og aðgangur", "{1} m laug", "Stökklaug", "Barnalaug", "Ungbarnalaug", "Sundlaug"],
  },
  it: {
    closure: "Chiusa dal 10 dicembre 2026. Problemi di funzionamento hanno anticipato la chiusura per il rifacimento del tetto. La riapertura è prevista per agosto 2027.",
    cutoffs: "La vendita dei biglietti termina {1} minuti prima della chiusura. Occorre uscire dall’acqua {2} minuti prima della chiusura.",
    weekdays: "Le corsie da 50 m sono normalmente disponibili dal lunedì al venerdì, dall’apertura fino alle {1}.",
    labels: ["Orari di apertura", "Vasche e corsie da 50 m", "Prezzi", "Servizi e corsi di nuoto", "In piscina con un neonato",
      "Orari e accesso", "Vasca da {1} m", "Vasca per i tuffi", "Vasca per bambini", "Vasca per bebè", "Vasca per il nuoto"],
  },
  ja: {
    closure: "2026年12月10日から休館しています。運営上の問題により、屋根改修のための休館が前倒しになりました。再開は2027年8月の予定です。",
    cutoffs: "入場券の販売は閉館の{1}分前に終了します。閉館の{2}分前までにプールから上がってください。",
    weekdays: "50 mレーンは通常、平日の開館時刻から{1}まで利用できます。",
    labels: ["営業時間", "プールと50 mレーン", "料金", "施設と水泳教室", "赤ちゃん連れでの利用",
      "営業時間と利用案内", "{1} mプール", "飛び込み用プール", "子ども用プール", "乳幼児用プール", "遊泳用プール"],
  },
  nl: {
    closure: "Gesloten sinds 10 december 2026. Door operationele problemen is de sluiting voor de dakrenovatie vervroegd. De heropening wordt in augustus 2027 verwacht.",
    cutoffs: "De kaartverkoop stopt {1} minuten voor sluitingstijd. Zwemmers moeten {2} minuten voor sluitingstijd uit het water.",
    weekdays: "De 50 m-banen zijn op doordeweekse dagen doorgaans beschikbaar vanaf opening tot {1} uur.",
    labels: ["Openingstijden", "Baden en 50 m-banen", "Prijzen", "Voorzieningen en zwemlessen", "Met een baby naar het zwembad",
      "Openingstijden en toegang", "{1} m-bad", "Duikbad", "Kinderbad", "Babybad", "Zwembad"],
  },
  nb: {
    closure: "Stengt siden 10. desember 2026. Driftsproblemer fremskyndet stengingen for takrenovering. Svømmehallen ventes å åpne igjen i august 2027.",
    cutoffs: "Billettsalget avsluttes {1} minutter før stengetid. Badende må gå opp av vannet {2} minutter før stengetid.",
    weekdays: "50 m-baner er vanligvis tilgjengelige på hverdager fra åpning til kl. {1}.",
    labels: ["Åpningstider", "Bassenger og 50 m-baner", "Priser", "Fasiliteter og svømmeopplæring", "Besøk med baby",
      "Åpningstider og adgang", "{1}-metersbasseng", "Stupebasseng", "Barnebasseng", "Babybasseng", "Svømmebasseng"],
  },
  pl: {
    closure: "Pływalnia jest zamknięta od 10 grudnia 2026 r. Problemy techniczne przyspieszyły zamknięcie na czas remontu dachu. Ponowne otwarcie jest przewidywane na sierpień 2027 r.",
    cutoffs: "Sprzedaż biletów kończy się {1} min przed zamknięciem. Z wody należy wyjść {2} min przed zamknięciem.",
    weekdays: "Tory o długości 50 m są zwykle dostępne w dni robocze od otwarcia do godz. {1}.",
    labels: ["Godziny otwarcia", "Baseny i tory 50 m", "Ceny", "Udogodnienia i nauka pływania", "Wizyta z niemowlęciem",
      "Godziny otwarcia i zasady wstępu", "Basen {1} m", "Basen do skoków", "Basen dla dzieci", "Basen dla niemowląt", "Basen pływacki"],
  },
  fi: {
    closure: "Suljettu 10. joulukuuta 2026 alkaen. Toimintahäiriöiden vuoksi uimahalli suljettiin kattoremontin ajaksi suunniteltua aiemmin. Uimahallin odotetaan avautuvan uudelleen elokuussa 2027.",
    cutoffs: "Lipunmyynti päättyy {1} minuuttia ennen sulkemista. Altaista on poistuttava {2} minuuttia ennen sulkemista.",
    weekdays: "50 metrin radat ovat yleensä käytettävissä arkisin avaamisesta klo {1} asti.",
    labels: ["Aukioloajat", "Altaat ja 50 metrin radat", "Hinnat", "Palvelut ja uimaopetus", "Uimaan vauvan kanssa",
      "Aukioloajat ja sisäänpääsy", "{1} metrin allas", "Hyppyallas", "Lastenallas", "Vauva-allas", "Uima-allas"],
  },
  "pt-BR": {
    closure: "Fechada desde 10 de dezembro de 2026. Problemas operacionais anteciparam o fechamento para a reforma do telhado. A reabertura está prevista para agosto de 2027.",
    cutoffs: "A venda de ingressos termina {1} minutos antes do fechamento. É preciso sair da água {2} minutos antes do fechamento.",
    weekdays: "As raias de 50 m normalmente estão disponíveis nos dias úteis, da abertura até as {1}.",
    labels: ["Horário de funcionamento", "Piscinas e raias de 50 m", "Preços", "Instalações e aulas de natação", "Visita com bebê",
      "Horário de funcionamento e acesso", "Piscina de {1} m", "Piscina de saltos ornamentais", "Piscina infantil", "Piscina para bebês", "Piscina"],
  },
  "pt-PT": {
    closure: "Encerrada desde 10 de dezembro de 2026. Problemas de funcionamento anteciparam o encerramento para a renovação do telhado. A reabertura está prevista para agosto de 2027.",
    cutoffs: "A venda de bilhetes termina {1} minutos antes do fecho. É necessário sair da água {2} minutos antes do fecho.",
    weekdays: "As pistas de 50 m estão normalmente disponíveis nos dias úteis, desde a abertura até às {1}.",
    labels: ["Horário de funcionamento", "Piscinas e pistas de 50 m", "Preços", "Instalações e aulas de natação", "Visita com um bebé",
      "Horário e condições de acesso", "Piscina de {1} m", "Piscina de saltos", "Piscina infantil", "Piscina para bebés", "Piscina"],
  },
  sv: {
    closure: "Stängt sedan den 10 december 2026. Driftproblem gjorde att stängningen inför takrenoveringen tidigarelagdes. Simhallen väntas öppna igen i augusti 2027.",
    cutoffs: "Biljettförsäljningen slutar {1} minuter före stängning. Alla badande ska lämna vattnet {2} minuter före stängning.",
    weekdays: "50-metersbanor är normalt tillgängliga på vardagar från öppning till kl. {1}.",
    labels: ["Öppettider", "Bassänger och 50-metersbanor", "Priser", "Faciliteter och simundervisning", "Besök med bebis",
      "Öppettider och tillträde", "{1}-metersbassäng", "Hoppbassäng", "Barnbassäng", "Bebisbassäng", "Simbassäng"],
  },
  "zh-TW": {
    closure: "自 2026 年 12 月 10 日起暫停開放。因營運問題，原訂的屋頂整修停業提前。預計於 2027 年 8 月重新開放。",
    cutoffs: "閉館前 {1} 分鐘停止售票，泳客須在閉館前 {2} 分鐘離開泳池。",
    weekdays: "50 公尺泳道通常於平日開館後開放至 {1}。",
    labels: ["開放時間", "泳池與 50 公尺泳道", "票價", "設施與游泳課程", "攜帶嬰兒到訪",
      "開放時間與入場資訊", "{1} 公尺泳池", "跳水池", "兒童池", "嬰兒池", "游泳池"],
  },
};

const labelIndices = new Map([
  ["Svømmehallens åbningstider", 0], ["Åbningstider", 0], ["Bassiner og 50 m-baner", 1],
  ["Priser", 2], ["Faciliteter og svømmeundervisning", 3], ["Besøg med baby", 4],
  ["Se åbningstider og adgang", 5], ["Udspringsbassin", 7], ["Børnebassin", 8],
  ["Babybassin", 9], ["Simbassäng", 10],
]);

const temporaryClosure: Record<Language, string> = {
  da: "{1} er midlertidigt lukket.", en: "{1} is temporarily closed.", de: "{1} ist vorübergehend geschlossen.",
  es: "{1} permanece temporalmente sin servicio.", fr: "{1} est temporairement hors service.",
  is: "{1} er lokað tímabundið.", it: "{1} è temporaneamente fuori servizio.",
  ja: "{1}は一時休止中です。", nl: "{1} is tijdelijk gesloten.", nb: "{1} er midlertidig stengt.",
  pl: "{1} jest tymczasowo niedostępny.", fi: "{1} on tilapäisesti suljettu.",
  "pt-BR": "{1} está temporariamente fora de funcionamento.", "pt-PT": "{1} está temporariamente fora de serviço.",
  sv: "{1} är tillfälligt stängt.", "zh-TW": "{1} 暫停開放。",
};
const seasonalClosure: Record<Language, string> = {
  da: "Lukket for sæsonen.", en: "Closed for the season.", de: "Für diese Saison geschlossen.",
  es: "Cerrado por fin de temporada.", fr: "Fermé pour la saison.", is: "Lokað utan sundvertíðar.",
  it: "Chiuso per fine stagione.", ja: "今シーズンの営業は終了しました。", nl: "Gesloten voor dit seizoen.",
  nb: "Stengt for sesongen.", pl: "Sezon zakończony.", fi: "Suljettu kauden päätyttyä.",
  "pt-BR": "Fechado pelo fim da temporada.", "pt-PT": "Encerrado pelo fim da época.",
  sv: "Stängt för säsongen.", "zh-TW": "本季已結束，暫停開放。",
};

export function danishListingCopy(text: string, locale: Language) {
  const entry = copy[locale];
  if (text === "Kurbad") return translate(locale, "spa");
  if (text === "Booking") return translate(locale, "booking");
  if (text === "Vinterbadning med sæsonabonnement.") return translate(locale, "memberSwimming");
  if (text === copy.da.closure) return entry.closure;
  if (text === seasonalClosure.da) return seasonalClosure[locale];
  const closed = /^(Hjortespringbadet|Onsen-badet) er midlertidigt lukket\.$/u.exec(text)?.[1];
  if (closed) return temporaryClosure[locale].replace("{1}", closed === "Onsen-badet" && locale !== "da" ? "Onsen" : closed);
  const labelIndex = labelIndices.get(text);
  if (labelIndex !== undefined) return entry.labels[labelIndex];
  const length = /^(25|50)(?:-meterbassin| m bassin)$/u.exec(text)?.[1];
  if (length) return entry.labels[6].replace("{1}", length);
  const cutoffs = /^Billetsalget slutter (\d+) minutter før lukketid\. Bassinerne forlades (\d+) minutter før lukketid\.$/u.exec(text);
  if (cutoffs) return entry.cutoffs.replace("{1}", cutoffs[1]).replace("{2}", cutoffs[2]);
  const time = /^50 m-baner er normalt tilgængelige på hverdage fra åbningstid til kl\. (\d{1,2})[.:](\d{2})\.$/u.exec(text);
  if (time) return entry.weekdays.replace("{1}", `${time[1].padStart(2, "0")}:${time[2]}`);
}
