import type { Language } from "./i18n";

// These recurring access rules need precise wording even when the automatic translator is unavailable.
const accessRules: Record<Exclude<Language, "en" | "sv">, readonly [string, string, string]> = {
  da: ["Kun åbent for personer med handicap", "Åbent for alle",
    "Børn under 12 år skal altid være ledsaget af en betalende voksen, der kan svømme og har badetøj på, også hvis barnet selv kan svømme. Læs svømmehallens sikkerhedsregler før besøget."],
  de: ["Nur für Menschen mit Behinderungen geöffnet", "Für alle geöffnet",
    "Kinder unter 12 Jahren müssen auch dann, wenn sie schwimmen können, stets von einem Erwachsenen begleitet werden, der bezahlt hat, schwimmen kann und Badekleidung trägt. Lies vor dem Besuch die Sicherheitsregeln des Bades."],
  es: ["Abierto solo para personas con discapacidad", "Abierto a todo el público",
    "Los menores de 12 años deben ir siempre acompañados de una persona adulta que haya pagado la entrada, sepa nadar y lleve bañador, aunque el menor sepa nadar. Lee las normas de seguridad del centro antes de la visita."],
  fr: ["Ouvert uniquement aux personnes en situation de handicap", "Ouvert à tous",
    "Les enfants de moins de 12 ans doivent toujours être accompagnés d’un adulte qui a payé son entrée, sait nager et porte un maillot de bain, même si l’enfant sait nager. Consultez le règlement de sécurité de l’établissement avant votre visite."],
  is: ["Aðeins opið fyrir fatlað fólk", "Opið öllum",
    "Börn yngri en 12 ára skulu alltaf vera í fylgd með fullorðnum sem hefur greitt aðgangseyri, kann að synda og er í sundfötum, jafnvel þótt barnið sé synt. Lestu öryggisreglur sundlaugarinnar fyrir heimsóknina."],
  it: ["Aperto solo alle persone con disabilità", "Aperto a tutti",
    "I bambini sotto i 12 anni devono essere sempre accompagnati da un adulto che abbia pagato l’ingresso, sappia nuotare e indossi un costume da bagno, anche se il bambino sa nuotare. Leggi le regole di sicurezza dell’impianto prima della visita."],
  ja: ["障がいのある方のみ利用可", "どなたでも利用可",
    "12歳未満のお子さんには、泳げる場合でも、入場料を支払い、水着を着用した泳げる大人が必ず付き添ってください。来館前に施設の安全規則をご確認ください。"],
  nl: ["Alleen open voor mensen met een beperking", "Open voor iedereen",
    "Kinderen jonger dan 12 jaar moeten altijd worden begeleid door een volwassene die entree heeft betaald, kan zwemmen en zwemkleding draagt, ook als het kind zelf kan zwemmen. Lees vóór je bezoek de veiligheidsregels van het zwembad."],
  nb: ["Bare åpent for personer med nedsatt funksjonsevne", "Åpent for alle",
    "Barn under 12 år må alltid være i følge med en voksen som har betalt inngang, kan svømme og har på seg badetøy, selv om barnet kan svømme. Les svømmehallens sikkerhetsregler før besøket."],
  pl: ["Otwarte wyłącznie dla osób z niepełnosprawnościami", "Otwarte dla wszystkich",
    "Dzieci poniżej 12 lat muszą przebywać pod opieką osoby dorosłej, która opłaciła wstęp, umie pływać i ma na sobie strój kąpielowy, nawet jeśli dziecko umie pływać. Przed wizytą zapoznaj się z zasadami bezpieczeństwa obiektu."],
  fi: ["Avoinna vain vammaisille henkilöille", "Avoinna kaikille",
    "Alle 12-vuotiaiden lasten mukana on aina oltava sisäänpääsymaksun maksanut, uimataitoinen ja uima-asuun pukeutunut aikuinen, vaikka lapsi osaisi uida. Lue uimahallin turvallisuussäännöt ennen käyntiä."],
  "pt-BR": ["Aberto apenas a pessoas com deficiência", "Aberto a todos",
    "Crianças com menos de 12 anos devem estar sempre acompanhadas de um adulto que tenha pago a entrada, saiba nadar e esteja usando roupa de banho, mesmo que a criança saiba nadar. Leia as regras de segurança do local antes da visita."],
  "pt-PT": ["Aberto apenas a pessoas com deficiência", "Aberto a todos",
    "As crianças com menos de 12 anos devem estar sempre acompanhadas por um adulto que tenha pago a entrada, saiba nadar e esteja em fato de banho, mesmo que a criança saiba nadar. Leia as regras de segurança da instalação antes da visita."],
  "zh-TW": ["僅供身心障礙人士使用", "開放所有人使用",
    "未滿 12 歲的兒童即使會游泳，也必須全程由已付入場費、會游泳且穿著泳裝的成人陪同。到訪前請先閱讀場館的安全規則。"],
};

const hourRules: Record<Exclude<Language, "en" | "sv">, string> = {
  da: "Åbningstiderne gælder receptionen.|Du kan træne eller svømme i {1} minutter efter receptionens lukning.|Alle gæster skal forlade anlægget senest {1} minutter efter sidste adgang.|Kun motionssvømning {1}|Kun motionssvømning med rolig musik {1}|Ingen motionssvømning fra {1}|Bassinerne lukker kl. {1}|Legetid {1}. Ingen motionssvømning i dette tidsrum.|Kun kvinder {1}. Bassinerne lukker kl. {2}.|Kun svømning for kvinder tidligere på dagen",
  de: "Die Öffnungszeiten gelten für die Rezeption.|Nach Schließung der Rezeption kannst du noch {1} Minuten trainieren oder schwimmen.|Alle Gäste müssen die Anlage spätestens {1} Minuten nach dem letzten Einlass verlassen.|Nur Bahnschwimmen {1}|Nur Bahnschwimmen mit ruhiger Musik {1}|Ab {1} kein Bahnschwimmen|Die Becken schließen um {1} Uhr|Spielzeit {1}. In dieser Zeit kein Bahnschwimmen.|Nur für Frauen {1}. Die Becken schließen um {2} Uhr.|Früher am Tag nur Frauenschwimmen",
  es: "El horario publicado corresponde a recepción.|Puedes entrenar o nadar durante {1} minutos después de que cierre recepción.|Todos los visitantes deben salir del recinto como máximo {1} minutos después de la última admisión.|Solo nado por calles {1}|Solo nado por calles con música suave {1}|No se puede nadar por calles a partir de las {1}|Las piscinas cierran a las {1}|Horario de juegos {1}. Durante este horario no se puede nadar por calles.|Solo para mujeres {1}. Las piscinas cierran a las {2}.|Más temprano, natación solo para mujeres",
  fr: "Les horaires publiés sont ceux de l’accueil.|Vous pouvez vous entraîner ou nager pendant {1} minutes après la fermeture de l’accueil.|Tous les visiteurs doivent quitter l’établissement au plus tard {1} minutes après la dernière admission.|Nage en longueur uniquement {1}|Nage en longueur uniquement, avec musique douce, {1}|Pas de nage en longueur à partir de {1}|Les bassins ferment à {1}|Créneau jeux {1}. Pas de nage en longueur pendant ce créneau.|Réservé aux femmes {1}. Les bassins ferment à {2}.|Baignade réservée aux femmes plus tôt dans la journée",
  is: "Uppgefinn opnunartími er opnunartími móttökunnar.|Hægt er að æfa eða synda í {1} mínútur eftir að móttökunni lokar.|Allir gestir þurfa að yfirgefa sundstaðinn innan {1} mínútna frá síðasta innslætti.|Aðeins lengdarsund {1}|Aðeins lengdarsund við rólega tónlist {1}|Ekkert lengdarsund frá kl. {1}|Sundlaugarnar loka kl. {1}|Leiktími {1}. Ekkert lengdarsund á þeim tíma.|Aðeins konur {1}. Sundlaugarnar loka kl. {2}.|Aðeins sund fyrir konur fyrr um daginn",
  it: "Gli orari indicati sono quelli della reception.|Puoi allenarti o nuotare per {1} minuti dopo la chiusura della reception.|Tutti i visitatori devono uscire dall’impianto entro {1} minuti dall’ultimo ingresso.|Solo nuoto in corsia {1}|Solo nuoto in corsia con musica rilassante {1}|Niente nuoto in corsia dalle {1}|Le vasche chiudono alle {1}|Orario di gioco {1}. Durante questo periodo non è possibile nuotare in corsia.|Solo donne {1}. Le vasche chiudono alle {2}.|In precedenza, nuoto riservato alle donne",
  ja: "掲載の時間は受付時間です。|受付終了後も {1} 分間はトレーニングや水泳ができます。|最終入場時刻から {1} 分以内に全員退館してください。|レーンでの遊泳のみ {1}|静かな音楽が流れるレーン遊泳のみ {1}|{1} からレーン遊泳はできません|プールは {1} に閉まります|遊びの時間 {1}。この時間帯はレーン遊泳ができません。|女性のみ {1}。プールは {2} に閉まります。|この日早い時間帯の遊泳は女性専用",
  nl: "De vermelde openingstijden zijn die van de receptie.|Je kunt nog {1} minuten sporten of zwemmen nadat de receptie sluit.|Alle bezoekers moeten de locatie uiterlijk {1} minuten na de laatste toegang verlaten.|Alleen banenzwemmen {1}|Alleen banenzwemmen met rustige muziek {1}|Geen banenzwemmen vanaf {1}|De zwembaden sluiten om {1}|Speeltijd {1}. Tijdens deze periode kun je geen baantjes trekken.|Alleen vrouwen {1}. De zwembaden sluiten om {2}.|Eerder op de dag alleen zwemmen voor vrouwen",
  nb: "De oppgitte åpningstidene gjelder resepsjonen.|Du kan trene eller svømme i {1} minutter etter at resepsjonen har stengt.|Alle besøkende må forlate anlegget innen {1} minutter etter siste innslipp.|Kun banesvømming {1}|Kun banesvømming med rolig musikk {1}|Ingen banesvømming fra {1}|Bassengene stenger kl. {1}|Leketid {1}. Ingen banesvømming i dette tidsrommet.|Kun kvinner {1}. Bassengene stenger kl. {2}.|Kun svømming for kvinner tidligere på dagen",
  pl: "Podane godziny dotyczą recepcji.|Możesz ćwiczyć lub pływać jeszcze przez {1} minut od zamknięcia recepcji.|Wszyscy goście muszą opuścić obiekt najpóźniej {1} minut po ostatnim wejściu.|Wyłącznie pływanie po torach {1}|Wyłącznie pływanie po torach przy spokojnej muzyce {1}|Od {1} pływanie po torach jest niedostępne|Baseny zamykają się o {1}|Czas na zabawę {1}. W tym czasie nie można pływać po torach.|Tylko dla kobiet {1}. Baseny zamykają się o {2}.|Wcześniej tego dnia pływanie wyłącznie dla kobiet",
  fi: "Ilmoitetut aukioloajat koskevat vastaanottoa.|Voit treenata tai uida vielä {1} minuuttia vastaanoton sulkemisen jälkeen.|Kaikkien kävijöiden on poistuttava viimeistään {1} minuuttia viimeisen sisäänpääsyn jälkeen.|Vain ratauintia {1}|Vain ratauintia rauhallisen musiikin tahdissa {1}|Ei ratauintia klo {1} alkaen|Altaat suljetaan klo {1}|Leikkiaika {1}. Tänä aikana ei ole ratauintia.|Vain naisille {1}. Altaat suljetaan klo {2}.|Aiemmin päivällä uinti on vain naisille",
  "pt-BR": "Os horários publicados são os da recepção.|Você pode treinar ou nadar por {1} minutos após o fechamento da recepção.|Todos os visitantes devem sair do local em até {1} minutos após a última entrada.|Somente natação em raias {1}|Somente natação em raias com música tranquila {1}|Sem natação em raias a partir das {1}|As piscinas fecham às {1}|Horário de recreação {1}. Não há natação em raias nesse período.|Somente mulheres {1}. As piscinas fecham às {2}.|Mais cedo, natação exclusiva para mulheres",
  "pt-PT": "Os horários publicados são os da receção.|Pode treinar ou nadar durante {1} minutos após o fecho da receção.|Todos os visitantes devem sair da instalação no máximo {1} minutos após a última entrada.|Apenas natação em pistas {1}|Apenas natação em pistas com música calma {1}|Sem natação em pistas a partir das {1}|As piscinas fecham às {1}|Horário de brincadeira {1}. Não há natação em pistas nesse período.|Apenas mulheres {1}. As piscinas fecham às {2}.|Mais cedo, natação reservada a mulheres",
  "zh-TW": "公布的開放時間為櫃檯服務時間。|櫃檯關閉後仍可健身或游泳 {1} 分鐘。|所有訪客須在最後入場時間後 {1} 分鐘內離場。|僅開放水道游泳 {1}|僅開放水道游泳，並播放輕柔音樂 {1}|自 {1} 起暫停水道游泳|各泳池於 {1} 關閉|戲水時間 {1}。這段時間無法進行水道游泳。|僅限女性 {1}。各泳池於 {2} 關閉。|當天較早時段僅開放女性游泳",
};

const clock = "(\\d{1,2}:\\d{2})";
const window = "(\\d{1,2}:\\d{2}–\\d{1,2}:\\d{2})";
const hourPatterns = [
  /^The (?:opening )?times shown are reception hours\.$/u,
  /^You can work out or swim for (\d+) minutes after reception closes\.$/u,
  /^All visitors must leave within (\d+) minutes of last admission\.$/u,
  new RegExp(`^Lap swimming only ${window}$`, "u"),
  new RegExp(`^Lap swimming only, with quiet music, ${window}$`, "u"),
  new RegExp(`^No lap swimming from ${clock}$`, "u"),
  new RegExp(`^Pools close at ${clock}$`, "u"),
  new RegExp(`^Play time ${window}\\. No lap swimming during this period\\.$`, "u"),
  new RegExp(`^Women only ${window}\\. Pools close at ${clock}\\.$`, "u"),
  /^Women-only swimming earlier in the day$/u,
];

const poolMaintenance: Record<Exclude<Language, "en" | "sv">, string> = {
  da: "Alle bassiner er lukket for vedligeholdelse {date}.", de: "Alle Becken sind wegen Wartungsarbeiten geschlossen ({date}).",
  es: "Todas las piscinas están cerradas por mantenimiento ({date}).", fr: "Tous les bassins sont fermés pour maintenance ({date}).",
  is: "Allar sundlaugar eru lokaðar vegna viðhalds ({date}).", it: "Tutte le vasche sono chiuse per manutenzione ({date}).",
  ja: "メンテナンスのため、全プールを休止します（{date}）。", nl: "Alle baden zijn gesloten wegens onderhoud ({date}).",
  nb: "Alle bassengene er stengt for vedlikehold ({date}).", pl: "Wszystkie baseny są zamknięte z powodu prac konserwacyjnych ({date}).",
  fi: "Kaikki altaat ovat suljettuina huoltotöiden vuoksi ({date}).",
  "pt-BR": "Todas as piscinas estão fechadas para manutenção ({date}).", "pt-PT": "Todas as piscinas estão encerradas para manutenção ({date}).",
  "zh-TW": "所有泳池因維護暫停開放（{date}）。",
};
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function reviewedSource(english: string | undefined, locale: Language) {
  if (!english || locale === "sv" || locale === "en") return undefined;
  const [disability, everyone, child] = accessRules[locale];
  if (english === "Open only to people with disabilities") return disability;
  if (english === "Open to everyone") return everyone;
  if (english === "Children under 12 must always be accompanied by a paying adult who can swim and is wearing swimwear, even if the child can swim. Read the facility’s safety rules before visiting.") return child;
  for (const [index, pattern] of hourPatterns.entries()) {
    const match = english.match(pattern);
    if (match) return hourRules[locale].split("|")[index].replace(/\{(\d+)\}/gu, (_, slot) => match[Number(slot)]);
  }
  const maintenance = english.match(/^All pools are closed for maintenance from (\d{1,2}) to (\d{1,2}) ([A-Z][a-z]+) (\d{4})\.$/u);
  if (maintenance) {
    const [, from, to, month, year] = maintenance;
    const index = months.indexOf(month);
    if (index >= 0 && Number(from) >= 1 && Number(to) >= Number(from) && Number(to) <= 31) {
      const formatter = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
      const first = new Date(Date.UTC(Number(year), index, Number(from)));
      const last = new Date(Date.UTC(Number(year), index, Number(to)));
      if (first.getUTCMonth() === index && last.getUTCMonth() === index) {
        return poolMaintenance[locale].replace("{date}", formatter.formatRange(first, last));
      }
    }
  }
  return undefined;
}
