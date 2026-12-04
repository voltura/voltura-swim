import type { Language } from "./i18n.ts";
import { stockholmLongCourseCopy } from "./stockholm-long-course.ts";

type GuideTranslation = readonly [
  title: string, intro: string, coveredNote: string, outdoorNote: string,
  hours: string, schedule: string, hoursWithSchedule: string,
];

const translations = {
  da: [
    "50-meterbassiner i Stockholms län",
    "Tjek tiderne for motionssvømning og bassinplanen før dit besøg. Klubbookinger, stævner og bassinets opdeling kan påvirke, hvornår du kan svømme hele 50 meter.",
    "Stockholms stad holder Nälstabadet åbent året rundt med en overdækning, mens Vällingby svømmehal renoveres.",
    "Udendørsbassinerne har forskellige sæsondatoer. Tjek åbningstiderne før dit besøg.",
    "Officielle åbningstider", "Officiel bassinplan", "Officielle åbningstider og bassinplan",
  ],
  de: [
    "50-Meter-Becken in der Region Stockholm",
    "Prüfe vor deinem Besuch die öffentlichen Schwimmzeiten und den Belegungsplan. Vereinsbuchungen, Wettkämpfe und die Aufteilung des Beckens können beeinflussen, wann du die vollen 50 Meter schwimmen kannst.",
    "Die Stadt Stockholm hält das überdachte Nälstabadet während der Sanierung der Schwimmhalle Vällingby ganzjährig geöffnet.",
    "Für Freibäder gelten unterschiedliche Saisonzeiten. Prüfe vor der Anfahrt die Öffnungszeiten.",
    "Offizielle Öffnungszeiten", "Offizieller Belegungsplan", "Offizielle Öffnungszeiten und Belegungsplan",
  ],
  es: [
    "Piscinas de 50 m en la región de Estocolmo",
    "Consulta los horarios de nado libre y el calendario de la piscina antes de ir. Las reservas de clubes, las competiciones y la división del vaso pueden limitar los horarios para nadar los 50 metros completos.",
    "El Ayuntamiento de Estocolmo mantiene Nälstabadet abierto todo el año bajo una cubierta mientras se reforma la piscina de Vällingby.",
    "Cada piscina al aire libre tiene su propia temporada. Consulta el horario antes de desplazarte.",
    "Horario oficial", "Calendario oficial de la piscina", "Horario y calendario oficial de la piscina",
  ],
  fr: [
    "Piscines de 50 m dans le comté de Stockholm",
    "Consultez les horaires de nage libre et le planning du bassin avant votre visite. Les réservations des clubs, les compétitions et la configuration du bassin peuvent modifier les créneaux où vous pouvez nager sur 50 mètres.",
    "La ville de Stockholm maintient Nälstabadet ouvert toute l’année sous un dôme pendant la rénovation de la piscine de Vällingby.",
    "Les piscines extérieures ont chacune leur période d’ouverture. Vérifiez les horaires avant de vous déplacer.",
    "Horaires officiels", "Planning officiel du bassin", "Horaires et planning officiels",
  ],
  is: [
    "50 metra sundlaugar í Stokkhólmsléni",
    "Athugaðu almenna sundtíma og brautaskipulag áður en þú ferð. Bókanir félaga, keppnir og skipting laugarinnar geta ráðið því hvenær hægt er að synda alla 50 metrana.",
    "Stokkhólmsborg heldur Nälstabadet opnu allt árið undir yfirbyggingu meðan verið er að gera upp sundlaugina í Vällingby.",
    "Útilaugarnar hafa mismunandi opnunartímabil. Athugaðu opnunartímann áður en þú ferð.",
    "Opinber opnunartími", "Opinber sundáætlun", "Opinber opnunartími og sundáætlun",
  ],
  it: [
    "Piscine da 50 m nella contea di Stoccolma",
    "Controlla gli orari del nuoto libero e il calendario della vasca prima di andare. Le prenotazioni delle società, le gare e la suddivisione della vasca possono influire sulla possibilità di nuotare per tutti i 50 metri.",
    "Durante i lavori alla piscina di Vällingby, il Comune di Stoccolma mantiene Nälstabadet aperta tutto l’anno sotto una copertura.",
    "Ogni piscina all’aperto ha un proprio periodo di apertura. Controlla gli orari prima di partire.",
    "Orari di apertura ufficiali", "Calendario ufficiale della vasca", "Orari e calendario ufficiali",
  ],
  ja: [
    "ストックホルム県の50メートルプール",
    "お出かけ前に一般遊泳時間とプールの利用予定をご確認ください。クラブの予約、大会、プールの仕切りによって、50メートルを通して泳げる時間が変わります。",
    "ストックホルム市は、ヴィリングビのプールの改修期間中、ドームで覆ったネールスタバーデットを通年営業しています。",
    "屋外プールの営業期間は施設ごとに異なります。お出かけ前に営業時間をご確認ください。",
    "公式営業時間", "公式プール利用予定", "公式営業時間とプール利用予定",
  ],
  nl: [
    "50-meterbaden in de regio Stockholm",
    "Controleer voor je bezoek de tijden voor vrij baanzwemmen en het zwembadrooster. Clubboekingen, wedstrijden en de indeling van het bad kunnen bepalen wanneer je de volle 50 meter kunt zwemmen.",
    "De gemeente Stockholm houdt Nälstabadet tijdens de renovatie van het zwembad in Vällingby het hele jaar open onder een overkapping.",
    "Buitenbaden hebben verschillende seizoensdata. Controleer de openingstijden voor vertrek.",
    "Officiële openingstijden", "Officieel zwembadrooster", "Officiële openingstijden en zwembadrooster",
  ],
  nb: [
    "50-metersbassenger i Stockholms län",
    "Sjekk tidene for mosjonssvømming og bassengplanen før du drar. Klubbbookinger, stevner og inndelingen av bassenget kan påvirke når du kan svømme hele 50 meter.",
    "Stockholms stad holder Nälstabadet åpent hele året under overdekning mens Vällingby svømmehall renoveres.",
    "Utendørsbassengene har ulike sesongdatoer. Sjekk åpningstidene før du drar.",
    "Offisielle åpningstider", "Offisiell bassengplan", "Offisielle åpningstider og bassengplan",
  ],
  pl: [
    "Baseny 50-metrowe w regionie Sztokholmu",
    "Przed wizytą sprawdź godziny ogólnodostępnego pływania i harmonogram basenu. Rezerwacje klubowe, zawody i podział niecki mogą wpływać na to, kiedy można przepłynąć pełne 50 metrów.",
    "Podczas remontu pływalni w Vällingby miasto Sztokholm utrzymuje Nälstabadet otwarty przez cały rok pod zadaszeniem.",
    "Baseny odkryte mają różne terminy sezonu. Sprawdź godziny otwarcia przed wyjazdem.",
    "Oficjalne godziny otwarcia", "Oficjalny harmonogram basenu", "Oficjalne godziny i harmonogram basenu",
  ],
  fi: [
    "50 metrin altaat Tukholman läänissä",
    "Tarkista yleisöuintiajat ja altaan käyttövuorot ennen käyntiä. Seuravaraukset, kilpailut ja altaan jakaminen voivat vaikuttaa siihen, milloin voit uida täydet 50 metriä.",
    "Tukholman kaupunki pitää katetun Nälstabadetin avoinna ympäri vuoden Vällingbyn uimahallin remontin ajan.",
    "Ulkoaltaiden aukiolokausi vaihtelee. Tarkista aukioloajat ennen lähtöä.",
    "Viralliset aukioloajat", "Viralliset allasvuorot", "Viralliset aukioloajat ja allasvuorot",
  ],
  "pt-BR": [
    "Piscinas de 50 m na região de Estocolmo",
    "Confira os horários de natação livre e a programação da piscina antes de ir. Reservas de clubes, competições e a divisão da piscina podem afetar os horários em que é possível nadar os 50 metros completos.",
    "Durante a reforma da piscina de Vällingby, a prefeitura de Estocolmo mantém Nälstabadet aberta o ano todo sob uma cobertura.",
    "As piscinas ao ar livre têm temporadas diferentes. Confira o horário de funcionamento antes de sair.",
    "Horário oficial de funcionamento", "Programação oficial da piscina", "Horário e programação oficiais da piscina",
  ],
  "pt-PT": [
    "Piscinas de 50 m na região de Estocolmo",
    "Consulte os horários de natação livre e o calendário da piscina antes de ir. As reservas dos clubes, as competições e a divisão da piscina podem alterar os horários em que é possível nadar os 50 metros completos.",
    "Durante as obras na piscina de Vällingby, o município de Estocolmo mantém Nälstabadet aberta todo o ano sob uma cobertura.",
    "As piscinas ao ar livre têm épocas de abertura diferentes. Confirme o horário antes de sair.",
    "Horário oficial de abertura", "Calendário oficial da piscina", "Horário e calendário oficiais da piscina",
  ],
  "zh-TW": [
    "斯德哥爾摩省的 50 公尺游泳池",
    "出發前請查看公眾游泳時段及泳池時程。俱樂部的預約、比賽及泳池的分隔方式，都可能影響可游完整 50 公尺的時段。",
    "Vällingby 游泳館整修期間，斯德哥爾摩市為 Nälstabadet 加設遮棚，並維持全年開放。",
    "各座戶外游泳池的開放季節不同，出發前請查閱開放時間。",
    "官方開放時間", "官方泳池時程", "官方開放時間及泳池時程",
  ],
} satisfies Record<Exclude<Language, "en" | "sv">, GuideTranslation>;

export function stockholmGuideText(locale: Language) {
  if (locale === "en" || locale === "sv") return stockholmLongCourseCopy[locale];
  const [title, intro, coveredNote, outdoorNote, hours, schedule, hoursWithSchedule] = translations[locale];
  return { title, intro, coveredNote, outdoorNote, hours, schedule, hoursWithSchedule };
}
