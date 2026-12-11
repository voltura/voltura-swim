import { placesThemes } from "./appearance.ts";
import type { Language, Message } from "./i18n";

const openingFilterCopy: Record<Exclude<Language, "en">, string> = {
  sv: "Öppet|Öppna och stängda|Öppnar inom {duration}|Bad som redan är öppna visas också.",
  da: "Åbent|Åbne og lukkede|Åbner inden for {duration}|Bade der allerede er åbne vises også.",
  de: "Geöffnet|Geöffnete und geschlossene|Öffnet innerhalb von {duration}|Bereits geöffnete Bäder werden ebenfalls angezeigt.",
  es: "Apertura|Abiertas y cerradas|Abren en un máximo de {duration}|También se muestran las piscinas que ya están abiertas.",
  fr: "Ouverture|Ouvertes et fermées|Ouvrent dans les {duration}|Les piscines déjà ouvertes sont aussi affichées.",
  is: "Opið|Opnar og lokaðar|Opna innan {duration}|Laugar sem eru þegar opnar birtast líka.",
  it: "Apertura|Aperte e chiuse|Apertura entro {duration}|Sono incluse anche le piscine già aperte.",
  ja: "営業状況|営業中・営業時間外|{duration}以内に開館|すでに営業中のプールも表示されます。",
  nl: "Open|Open en gesloten|Opent binnen {duration}|Zwembaden die al open zijn worden ook getoond.",
  nb: "Åpent|Åpne og stengte|Åpner innen {duration}|Bad som allerede er åpne vises også.",
  pl: "Otwarcie|Otwarte i zamknięte|Otwarcie w ciągu {duration}|Wyświetlane są też pływalnie, które już są otwarte.",
  fi: "Aukiolo|Avoinna ja suljettu|Avautuu {duration} kuluessa|Myös jo avoinna olevat uimapaikat näytetään.",
  "pt-BR": "Abertura|Abertas e fechadas|Abrem em até {duration}|As piscinas que já estão abertas também aparecem.",
  "pt-PT": "Abertura|Abertas e fechadas|Abrem no prazo de {duration}|As piscinas que já estão abertas também são apresentadas.",
  "zh-TW": "開放狀態|開放中與未開放|{duration}內開放|已開放的泳池也會顯示。",
};

export const openingFilterTranslations = Object.fromEntries(Object.entries(openingFilterCopy).map(([locale, copy]) => {
  const [openingFilter, bothOpenAndClosed, openingWithin, openingFilterHint] = copy.split("|");
  return [locale, { openingFilter, bothOpenAndClosed, openingWithin, openingFilterHint }];
})) as Record<Exclude<Language, "en">, Partial<Record<Message, string>>>;

const placesLabels: Record<Exclude<Language, "en">, string> = {
  sv: "Skog|Retroträ|Modern Metall|Modern Svart|Midnatt|Matrix|Blodröd|Bränd Orange|Gyllene Gud|Rosa Pantern",
  da: "Skov|Retrotræ|Moderne metal|Moderne sort|Midnat|Matrix|Blodrød|Brændt orange|Gylden gud|Den lyserøde panter",
  de: "Wald|Retroholz|Modernes Metall|Modernes Schwarz|Mitternacht|Matrix|Blutrot|Gebranntes Orange|Goldener Gott|Rosa Panther",
  es: "Bosque|Madera retro|Metal moderno|Negro moderno|Medianoche|Matrix|Rojo sangre|Naranja quemado|Dios dorado|Pantera Rosa",
  fr: "Forêt|Bois rétro|Métal moderne|Noir moderne|Minuit|Matrix|Rouge sang|Orange brûlé|Dieu doré|Panthère rose",
  is: "Skógur|Retróviður|Nútímamálmur|Nútímasvart|Miðnætti|Matrix|Blóðrautt|Brennt appelsínugult|Gullinn guð|Bleiki pardusinn",
  it: "Foresta|Legno retrò|Metallo moderno|Nero moderno|Mezzanotte|Matrix|Rosso sangue|Arancione bruciato|Dio dorato|Pantera Rosa",
  ja: "フォレスト|レトロウッド|モダンメタリック|モダンブラック|ミッドナイト|マトリックス|ブラッドレッド|バーントオレンジ|ゴールデンゴッド|ピンクパンサー",
  nl: "Bos|Retrohout|Modern metaal|Modern zwart|Middernacht|Matrix|Bloedrood|Gebrand oranje|Gouden god|Roze panter",
  nb: "Skog|Retrotre|Moderne metall|Moderne svart|Midnatt|Matrix|Blodrød|Brent oransje|Gyllen gud|Den rosa panteren",
  pl: "Las|Drewno retro|Nowoczesny metal|Nowoczesna czerń|Północ|Matrix|Krwista czerwień|Spalony pomarańcz|Złoty bóg|Różowa Pantera",
  fi: "Metsä|Retropuu|Moderni metalli|Moderni musta|Keskiyö|Matrix|Verenpunainen|Poltettu oranssi|Kultainen jumala|Vaaleanpunainen pantteri",
  "pt-BR": "Floresta|Madeira retrô|Metal moderno|Preto moderno|Meia-noite|Matrix|Vermelho-sangue|Laranja queimado|Deus dourado|Pantera Cor-de-Rosa",
  "pt-PT": "Floresta|Madeira retro|Metal moderno|Preto moderno|Meia-noite|Matrix|Vermelho-sangue|Laranja queimado|Deus dourado|Pantera Cor-de-Rosa",
  "zh-TW": "森林|復古木紋|現代金屬|現代黑|午夜|矩陣|血紅|焦橘|金色神祇|粉紅豹",
};

export const placesThemeTranslations = Object.fromEntries(Object.entries(placesLabels).map(([locale, labels]) => {
  const names = labels.split("|");
  if (names.length !== placesThemes.length) throw new Error(`Incomplete theme translation for ${locale}`);
  return [locale, Object.fromEntries(placesThemes.map((theme, index) => [theme, names[index]]))];
})) as Record<Exclude<Language, "en">, Partial<Record<Message, string>>>;

const keys = [
  "heading", "intro", "search", "openNow", "filters", "list", "map", "results", "oneResult", "sort", "name", "nearest",
  "openUntil", "opensAt", "opensToday", "closed", "unconfirmed", "today", "directions", "settings", "clear", "close", "remove",
  "indoor", "outdoor", "environment", "any", "length", "temperature", "limited", "sauna", "hotTub", "gym", "classes", "present",
  "absent", "unpublished", "countUnpublished", "amenity", "noResults", "offline", "updated", "failed", "retry", "loading", "locationFailed",
  "locating", "back", "hours", "pools", "holiday", "regular", "cap", "publicHours", "notices", "schedule", "publicLanes", "lanes", "schedulesMissing",
  "peak", "peakText", "sources", "checked", "photos", "photoBy", "photoError", "original", "previous", "next", "booking", "share", "copied",
  "alternative", "language", "automatic", "appearance", "theme", "system", "light", "dark", "baltic", "slate", "sand",
  "install", "ios", "android", "mapUnavailable", "section", "all", "mapLabel", "sourceNotice", "restrictions", "poolCount", "unknownFacility",
  "noLocation", "date", "swimming", "shareFailed", "stale", "asOf", "viewTimes", "todayHours", "lastEntry", "poolSeason",
  "filterNote", "filterHelpTitle", "filterHelpBody",
] as const satisfies readonly Message[];


const geographyKeys = ["location", "county", "allCounties", "municipality", "allMunicipalities", "nearMe", "radius", "showMore", "backToTop", "yourLocation", "mixed",
  "browseCounties", "poolStatistics", "listedPools", "oneListedPool", "listedPoolsCount", "municipalitiesListed", "countiesListed", "mostListedPools",
  "noPoolsListed", "allPoolsInCounty", "babysim", "fullscreenMap", "exitFullscreenMap"] as const satisfies readonly Message[];
const showAllCopy: Record<Exclude<Language, "en">, string> = {
  sv: "Visa alla", da: "Vis alle", de: "Alle anzeigen", es: "Mostrar todo", fr: "Tout afficher", is: "Sýna allar",
  it: "Mostra tutte", ja: "すべて表示", nl: "Toon alle", nb: "Vis alle", pl: "Pokaż wszystkie", fi: "Näytä kaikki",
  "pt-BR": "Mostrar todas", "pt-PT": "Mostrar todas", "zh-TW": "顯示全部",
};
const moreResultOptionsCopy: Record<Exclude<Language, "en">, string> = {
  sv: "Fler resultatalternativ", da: "Flere resultatmuligheder", de: "Weitere Ergebnisoptionen",
  es: "Más opciones de resultados", fr: "Autres options de résultats", is: "Fleiri valkostir fyrir niðurstöður",
  it: "Altre opzioni per i risultati", ja: "検索結果のその他のオプション", nl: "Meer resultaatopties",
  nb: "Flere resultatalternativer", pl: "Więcej opcji wyników", fi: "Lisää tulosvaihtoehtoja",
  "pt-BR": "Mais opções de resultados", "pt-PT": "Mais opções de resultados", "zh-TW": "更多結果選項",
};
const facilityAmenitiesCopy: Record<Exclude<Language, "en">, string> = {
  sv: "Anläggningens utbud",
  da: "Anlæggets faciliteter",
  de: "Angebote der Anlage",
  es: "Servicios del recinto",
  fr: "Services de l’établissement",
  is: "Aðstaða á staðnum",
  it: "Servizi della struttura",
  ja: "施設の設備・サービス",
  nl: "Voorzieningen op locatie",
  nb: "Anleggets tilbud",
  pl: "Udogodnienia na terenie obiektu",
  fi: "Uimapaikan palvelut",
  "pt-BR": "Serviços do local",
  "pt-PT": "Serviços do recinto",
  "zh-TW": "場館設施與服務",
};
const bookingRequiredCopy: Record<Exclude<Language, "en">, string> = {
  sv: "Bokning krävs",
  da: "Booking påkrævet",
  de: "Buchung erforderlich",
  es: "Reserva obligatoria",
  fr: "Réservation obligatoire",
  is: "Bókun nauðsynleg",
  it: "Prenotazione obbligatoria",
  ja: "要予約",
  nl: "Reserveren verplicht",
  nb: "Bestilling kreves",
  pl: "Wymagana rezerwacja",
  fi: "Varaus vaaditaan",
  "pt-BR": "Reserva obrigatória",
  "pt-PT": "Reserva obrigatória",
  "zh-TW": "須預約",
};
const timetableCopy: Record<Exclude<Language, "en">, [string, string, string]> = {
  sv: ["Publicerade öppettider: {hours}", "Sparade öppettider: {hours}", "Se bokning"],
  da: ["Offentliggjorte åbningstider: {hours}", "Gemte åbningstider: {hours}", "Se booking"],
  nb: ["Publiserte åpningstider: {hours}", "Lagrede åpningstider: {hours}", "Se bestilling"],
  fi: ["Julkaistut aukioloajat: {hours}", "Tallennetut aukioloajat: {hours}", "Tarkista varaus"],
  is: ["Birtur opnunartími: {hours}", "Vistaður opnunartími: {hours}", "Sjá bókun"],
  de: ["Veröffentlichte Öffnungszeiten: {hours}", "Gespeicherte Öffnungszeiten: {hours}", "Buchung prüfen"],
  es: ["Horario publicado: {hours}", "Horario guardado: {hours}", "Consultar reserva"],
  fr: ["Horaires publiés : {hours}", "Horaires enregistrés : {hours}", "Consulter la réservation"],
  it: ["Orari pubblicati: {hours}", "Orari salvati: {hours}", "Controlla la prenotazione"],
  ja: ["公開営業時間：{hours}", "保存済みの営業時間：{hours}", "予約を確認"],
  nl: ["Gepubliceerde openingstijden: {hours}", "Opgeslagen openingstijden: {hours}", "Bekijk reservering"],
  pl: ["Opublikowane godziny otwarcia: {hours}", "Zapisane godziny otwarcia: {hours}", "Sprawdź rezerwację"],
  "pt-BR": ["Horários publicados: {hours}", "Horários salvos: {hours}", "Consulte a reserva"],
  "pt-PT": ["Horários publicados: {hours}", "Horários guardados: {hours}", "Consulte a reserva"],
  "zh-TW": ["已公布的營業時間：{hours}", "已儲存的營業時間：{hours}", "查看預約"],
};
const currentHoursCopy: Record<Exclude<Language, "en">, [string, string, string, string, string]> = {
  "sv": ["Inga aktuella öppettider finns","Information om inpassering saknas","Se programdetaljer","Offline. Aktuell tillgänglighet visas inte.", "Inga öppettider för det här urvalet"],
  "da": ["Ingen aktuelle åbningstider tilgængelige","Ingen oplysninger om adgang","Se programdetaljer","Offline. Aktuel tilgængelighed kan ikke vises.", "Ingen åbningstider for dette valg"],
  "nb": ["Ingen aktuelle åpningstider tilgjengelig","Informasjon om innslipp mangler","Se programdetaljer","Frakoblet. Tilgjengelighet i sanntid kan ikke vises.", "Ingen åpningstider for dette valget"],
  "fi": ["Ajantasaisia aukioloaikoja ei ole saatavilla","Sisäänpääsystä ei ole tietoa","Katso ohjelman tiedot","Ei verkkoyhteyttä. Reaaliaikaisia saatavuustietoja ei ole saatavilla.", "Valintaan sopivia aukioloaikoja ei ole saatavilla"],
  "is": ["Núgildandi opnunartímar eru ekki tiltækir","Upplýsingar um aðgang vantar","Sjá upplýsingar um dagskrá","Ótengt. Ekki er hægt að sýna framboð í rauntíma.", "Engir opnunartímar í boði fyrir þetta val"],
  "de": ["Keine aktuellen Öffnungszeiten verfügbar","Keine Informationen zum Einlass verfügbar","Programmdetails ansehen","Offline. Die aktuelle Verfügbarkeit kann nicht angezeigt werden.", "Keine passenden Öffnungszeiten verfügbar"],
  "es": ["No hay horarios actualizados disponibles","No hay información sobre el acceso","Consultar los detalles del programa","Sin conexión. No se puede consultar la disponibilidad en tiempo real.", "No hay horarios disponibles para esta selección"],
  "fr": ["Aucun horaire actuel disponible","Informations sur l’accès indisponibles","Voir le détail du programme","Hors ligne. La disponibilité en temps réel n’est pas accessible.", "Aucun horaire disponible pour cette sélection"],
  "it": ["Nessun orario attuale disponibile","Informazioni sull’accesso non disponibili","Vedi i dettagli del programma","Offline. La disponibilità in tempo reale non è consultabile.", "Nessun orario disponibile per questa selezione"],
  "ja": ["現在の営業時間情報はありません","入場に関する情報はありません","プログラムの詳細を見る","オフラインです。現在の利用状況は表示できません。", "選択した条件に合う営業時間情報はありません"],
  "nl": ["Geen actuele openingstijden beschikbaar","Geen informatie over toegang beschikbaar","Bekijk de programmadetails","Offline. Actuele beschikbaarheid kan niet worden weergegeven.", "Geen openingstijden voor deze selectie"],
  "pl": ["Brak aktualnych godzin otwarcia","Brak informacji o wejściu","Zobacz szczegóły programu","Brak połączenia. Nie można wyświetlić aktualnej dostępności.", "Brak godzin otwarcia dla tego wyboru"],
  "pt-BR": ["Horários atuais indisponíveis","Informações de entrada indisponíveis","Veja os detalhes da programação","Sem conexão. Não é possível consultar a disponibilidade em tempo real.", "Não há horários disponíveis para esta seleção"],
  "pt-PT": ["Horários atuais indisponíveis","Informações sobre a entrada indisponíveis","Ver detalhes do programa","Sem ligação. Não é possível consultar a disponibilidade em tempo real.", "Não há horários disponíveis para esta seleção"],
  "zh-TW": ["目前沒有開放時間資訊","沒有入場資訊","查看活動詳情","目前離線，無法顯示即時開放狀況。", "沒有符合此選擇的開放時間資訊"],
};
const swimEntryUnknownCopy: Record<Exclude<Language, "en">, string> = {
  sv: "Bad från kl. {time} — information om inpassering saknas",
  da: "Svømning fra kl. {time} — ingen oplysninger om adgang",
  de: "Schwimmen ab {time} Uhr — keine Informationen zum Einlass verfügbar",
  es: "Natación desde las {time} — no hay información sobre el acceso",
  fr: "Baignade à partir de {time} — informations sur l’accès indisponibles",
  is: "Sund frá kl. {time} — upplýsingar um aðgang vantar",
  it: "Nuoto dalle {time} — informazioni sull’accesso non disponibili",
  ja: "{time}から遊泳 — 入場に関する情報はありません",
  nl: "Zwemmen vanaf {time} — geen informatie over toegang beschikbaar",
  nb: "Svømming fra kl. {time} — informasjon om innslipp mangler",
  pl: "Pływanie od {time} — brak informacji o wejściu",
  fi: "Uintia klo {time} alkaen — sisäänpääsystä ei ole tietoa",
  "pt-BR": "Natação a partir das {time} — informações de entrada indisponíveis",
  "pt-PT": "Natação a partir das {time} — informações sobre a entrada indisponíveis",
  "zh-TW": "{time} 起可游泳 — 沒有入場資訊",
};
const swimBookingCopy: Record<Exclude<Language, "en">, [string, string]> = {
  sv: ["Bokning", "Dölj bad som kräver bokning"],
  da: ["Booking", "Skjul svømmebade med bookingkrav"],
  de: ["Buchung", "Bäder mit Buchungspflicht ausblenden"],
  es: ["Reserva", "Ocultar piscinas con reserva obligatoria"],
  fr: ["Réservation", "Masquer les piscines sur réservation"],
  is: ["Bókun", "Fela sundlaugar sem þarf að bóka"],
  it: ["Prenotazione", "Nascondi piscine con prenotazione obbligatoria"],
  ja: ["予約", "要予約の施設を非表示"],
  nl: ["Reserveren", "Verberg zwembaden met reserveringsplicht"],
  nb: ["Bestilling", "Skjul bad som krever bestilling"],
  pl: ["Rezerwacja", "Ukryj pływalnie wymagające rezerwacji"],
  fi: ["Varaus", "Piilota varauksen vaativat uimapaikat"],
  "pt-BR": ["Reserva", "Ocultar piscinas com reserva obrigatória"],
  "pt-PT": ["Reserva", "Ocultar piscinas com reserva obrigatória"],
  "zh-TW": ["預約", "隱藏須預約的泳池"],
};
const swimAccessCopy: Record<Exclude<Language, "en">, [string, string, string]> = {
  sv: ["Badtillträde", "Utan medlemskap", "Bad för medlemmar"],
  da: ["Adgang til svømning", "Uden medlemskab", "Svømning for medlemmer"],
  de: ["Zugang zum Schwimmen", "Ohne Mitgliedschaft", "Schwimmen für Mitglieder"],
  es: ["Acceso a la piscina", "Sin afiliación", "Natación para socios"],
  fr: ["Accès à la piscine", "Sans adhésion", "Natation pour les membres"],
  is: ["Aðgangur að sundi", "Án aðildar", "Sund fyrir félagsmenn"],
  it: ["Accesso alla piscina", "Senza iscrizione", "Nuoto per soci"],
  ja: ["プールの利用条件", "会員登録不要", "会員向け遊泳"],
  nl: ["Toegang tot het zwembad", "Zonder lidmaatschap", "Zwemmen voor leden"],
  nb: ["Adgang til svømming", "Uten medlemskap", "Svømming for medlemmer"],
  pl: ["Dostęp do pływalni", "Bez członkostwa", "Pływanie dla członków"],
  fi: ["Pääsy uimaan", "Ilman jäsenyyttä", "Uintia jäsenille"],
  "pt-BR": ["Acesso à piscina", "Sem associação", "Natação para associados"],
  "pt-PT": ["Acesso à piscina", "Sem adesão", "Natação para sócios"],
  "zh-TW": ["泳池入場方式", "無需會籍", "會員游泳"],
};
const operatorFilterCopy: Record<Exclude<Language, "en">, string> = {
  sv: "Visa bad som drivs av {operator}",
  da: "Vis svømmebade drevet af {operator}",
  de: "Bäder von {operator} anzeigen",
  es: "Mostrar piscinas gestionadas por {operator}",
  fr: "Afficher les piscines gérées par {operator}",
  is: "Sýna sundlaugar reknar af {operator}",
  it: "Mostra le piscine gestite da {operator}",
  ja: "{operator}が運営するプールを表示",
  nl: "Toon zwembaden van {operator}",
  nb: "Vis bad drevet av {operator}",
  pl: "Pokaż pływalnie prowadzone przez {operator}",
  fi: "Näytä toimijan {operator} uimapaikat",
  "pt-BR": "Mostrar piscinas administradas por {operator}",
  "pt-PT": "Mostrar piscinas geridas por {operator}",
  "zh-TW": "顯示由 {operator} 經營的游泳池",
};
const coverageSortCopy: Record<Exclude<Language, "en">, readonly [count: string, loading: string]> = {
  sv: ["Antal (flest–minst)", "Hämtar betyg…"],
  da: ["Antal (flest først)", "Indlæser bedømmelser…"],
  de: ["Anzahl (absteigend)", "Bewertungen werden geladen…"],
  es: ["Cantidad (de mayor a menor)", "Cargando valoraciones…"],
  fr: ["Nombre (ordre décroissant)", "Chargement des notes…"],
  is: ["Fjöldi (flest fyrst)", "Sæki einkunnir…"],
  it: ["Numero (ordine decrescente)", "Caricamento delle valutazioni…"],
  ja: ["件数（多い順）", "評価を読み込み中…"],
  nl: ["Aantal (meeste eerst)", "Beoordelingen laden…"],
  nb: ["Antall (flest først)", "Laster vurderinger…"],
  pl: ["Liczba (od największej)", "Wczytywanie ocen…"],
  fi: ["Määrä (suurin ensin)", "Ladataan arvioita…"],
  "pt-BR": ["Quantidade (da maior para a menor)", "Carregando avaliações…"],
  "pt-PT": ["Quantidade (ordem decrescente)", "A carregar avaliações…"],
  "zh-TW": ["數量（由多到少）", "正在載入評分…"],
};
const municipalityCountCopy: Record<Exclude<Language, "en">, readonly [one: string, many: string]> = {
  sv: ["1 kommun", "{count} kommuner"],
  da: ["1 kommune", "{count} kommuner"],
  de: ["1 Gemeinde", "{count} Gemeinden"],
  es: ["1 municipio", "{count} municipios"],
  fr: ["1 commune", "{count} communes"],
  is: ["1 sveitarfélag", "{count} sveitarfélög"],
  it: ["1 comune", "{count} comuni"],
  ja: ["1 自治体", "{count} 自治体"],
  nl: ["1 gemeente", "{count} gemeenten"],
  nb: ["1 kommune", "{count} kommuner"],
  pl: ["1 gmina", "Liczba gmin {count}"],
  fi: ["1 kunta", "{count} kuntaa"],
  "pt-BR": ["1 município", "{count} municípios"],
  "pt-PT": ["1 município", "{count} municípios"],
  "zh-TW": ["1 個市鎮", "{count} 個市鎮"],
};
const mapTooltipCopy: Record<Exclude<Language, "en">, readonly [zoomIn: string, zoomOut: string, leafletAbout: string, popular: string]> = {
  sv: ["Zooma in", "Zooma ut", "Om Leaflet", "Popularitet"],
  da: ["Zoom ind", "Zoom ud", "Om Leaflet", "Popularitet"],
  de: ["Vergrößern", "Verkleinern", "Über Leaflet", "Beliebtheit"],
  es: ["Acercar", "Alejar", "Acerca de Leaflet", "Popularidad"],
  fr: ["Zoom avant", "Zoom arrière", "À propos de Leaflet", "Popularité"],
  is: ["Stækka", "Minnka", "Um Leaflet", "Vinsældir"],
  it: ["Ingrandisci", "Riduci", "Informazioni su Leaflet", "Popolarità"],
  ja: ["拡大", "縮小", "Leaflet について", "人気順"],
  nl: ["Inzoomen", "Uitzoomen", "Over Leaflet", "Populariteit"],
  nb: ["Zoom inn", "Zoom ut", "Om Leaflet", "Popularitet"],
  pl: ["Powiększ", "Pomniejsz", "O Leaflet", "Popularność"],
  fi: ["Lähennä", "Loitonna", "Tietoja Leafletista", "Suosio"],
  "pt-BR": ["Ampliar", "Reduzir", "Sobre o Leaflet", "Popularidade"],
  "pt-PT": ["Ampliar", "Reduzir", "Sobre o Leaflet", "Popularidade"],
  "zh-TW": ["放大", "縮小", "關於 Leaflet", "熱門程度"],
};
export const geographyTranslations = Object.fromEntries(Object.entries({
  "sv": "Plats|Län|Alla län|Kommun|Alla kommuner|Nära mig|Sökradie|Visa fler|Gå till toppen|Din plats|Inomhus och utomhus|Bläddra per län|Statistik|Listade bad|1 listat bad|{count} listade bad|Kommuner med listade bad|Län med listade bad|Kommuner med flest listade bad|Inga bad är listade i länet ännu.|Visa alla bad i {county}|Babysim|Visa kartan i helskärm|Stäng helskärmskartan",
  "da": "Område|Län|Alle län|Kommune|Alle kommuner|I nærheden|Søgeradius|Vis flere|Gå til toppen|Din placering|Indendørs og udendørs|Gennemse efter län|Statistik|Registrerede svømmebade|1 registreret svømmebad|{count} registrerede svømmebade|Kommuner med registrerede svømmebade|Län med registrerede svømmebade|Kommuner med flest registrerede svømmebade|Der er endnu ingen svømmebade registreret i dette län.|Se alle svømmebade i {county}|Babysvømning|Vis kort i fuld skærm|Luk kort i fuld skærm",
  "de": "Ort|Provinz|Alle Provinzen|Gemeinde|Alle Gemeinden|In meiner Nähe|Suchradius|Mehr anzeigen|Nach oben|Dein Standort|Hallenbad und Freibad|Nach Provinz stöbern|Bäderstatistik|Gelistete Bäder|1 gelistetes Bad|{count} gelistete Bäder|Gemeinden mit gelisteten Bädern|Provinzen mit gelisteten Bädern|Gemeinden mit den meisten gelisteten Bädern|Für diese Provinz sind noch keine Bäder gelistet.|Alle Bäder in {county} ansehen|Babyschwimmen|Karte im Vollbild öffnen|Vollbildkarte schließen",
  "es": "Ubicación|Condado|Todos los condados|Municipio|Todos los municipios|Cerca de mí|Radio de búsqueda|Mostrar más|Volver arriba|Tu ubicación|Interior y exterior|Explorar por condado|Estadísticas de piscinas|Piscinas registradas|1 piscina registrada|{count} piscinas registradas|Municipios con piscinas registradas|Condados con piscinas registradas|Municipios con más piscinas registradas|Aún no hay piscinas registradas en este condado.|Ver todas las piscinas de {county}|Natación para bebés|Abrir mapa a pantalla completa|Salir del mapa a pantalla completa",
  "fr": "Lieu|Comté|Tous les comtés|Commune|Toutes les communes|Autour de moi|Rayon de recherche|Afficher plus|Retour en haut|Votre position|Intérieur et extérieur|Parcourir par comté|Statistiques des piscines|Piscines répertoriées|1 piscine répertoriée|{count} piscines répertoriées|Communes avec des piscines répertoriées|Comtés avec des piscines répertoriées|Communes avec le plus de piscines répertoriées|Aucune piscine n’est encore répertoriée dans ce comté.|Voir toutes les piscines dans {county}|Bébés nageurs|Afficher la carte en plein écran|Quitter la carte en plein écran",
  "is": "Staðsetning|Sýsla|Allar sýslur|Sveitarfélag|Öll sveitarfélög|Nálægt mér|Leitarradíus|Sýna fleiri|Fara efst|Staðsetning þín|Inni og úti|Skoða eftir sýslum|Tölfræði sundlauga|Skráðar sundlaugar|1 skráð sundlaug|{count} skráðar sundlaugar|Sveitarfélög með skráðar sundlaugar|Sýslur með skráðar sundlaugar|Sveitarfélög með flestar skráðar sundlaugar|Engar sundlaugar hafa enn verið skráðar í þessari sýslu.|Skoða allar sundlaugar á svæðinu {county}|Ungbarnasund|Sýna kort á öllum skjánum|Loka korti á öllum skjánum",
  "it": "Posizione|Contea|Tutte le contee|Comune|Tutti i comuni|Vicino a me|Raggio di ricerca|Mostra altre|Torna in alto|La tua posizione|Al coperto e all’aperto|Sfoglia per contea|Statistiche sulle piscine|Piscine elencate|1 piscina elencata|{count} piscine elencate|Comuni con piscine elencate|Contee con piscine elencate|Comuni con più piscine elencate|Non ci sono ancora piscine elencate in questa contea.|Mostra tutte le piscine in {county}|Nuoto per neonati|Apri mappa a schermo intero|Esci dalla mappa a schermo intero",
  "ja": "エリア|県|すべての県|自治体|すべての自治体|現在地周辺|検索半径|もっと表示|ページ上部へ|現在地|屋内と屋外|県別に探す|プールの統計|掲載プール|掲載プール：1件|掲載プール：{count}件|掲載施設のある自治体|掲載施設のある県|掲載施設が多い自治体|この県のプールはまだ掲載されていません。|{county}のすべてのプールを見る|ベビースイミング|地図を全画面表示|地図の全画面表示を終了",
  "nl": "Locatie|Provincie|Alle provincies|Gemeente|Alle gemeenten|Bij mij in de buurt|Zoekradius|Toon meer|Naar boven|Je locatie|Binnen en buiten|Bladeren per provincie|Zwembadstatistieken|Vermelde zwembaden|1 vermeld zwembad|{count} vermelde zwembaden|Gemeenten met vermelde zwembaden|Provincies met vermelde zwembaden|Gemeenten met de meeste vermelde zwembaden|Er staan nog geen zwembaden voor deze provincie in de lijst.|Bekijk alle zwembaden in {county}|Babyzwemmen|Kaart schermvullend openen|Schermvullende kaart sluiten",
  "nb": "Sted|Fylke|Alle fylker|Kommune|Alle kommuner|I nærheten|Søkeradius|Vis flere|Gå til toppen|Din posisjon|Innendørs og utendørs|Bla etter fylke|Statistikk|Oppførte bad|1 oppført bad|{count} oppførte bad|Kommuner med oppførte bad|Fylker med oppførte bad|Kommuner med flest oppførte bad|Det er ennå ingen oppførte bad i dette fylket.|Se alle bad i {county}|Babysvømming|Vis kart i fullskjerm|Lukk kart i fullskjerm",
  "pl": "Lokalizacja|Region|Wszystkie regiony|Gmina|Wszystkie gminy|W pobliżu|Promień wyszukiwania|Pokaż więcej|Wróć na górę|Twoja lokalizacja|Kryty i odkryty|Przeglądaj według regionu|Statystyki pływalni|Pływalnie w katalogu|1 pływalnia w katalogu|Pływalnie w katalogu: {count}|Gminy z pływalniami w katalogu|Regiony z pływalniami w katalogu|Gminy z największą liczbą pływalni w katalogu|W katalogu nie ma jeszcze pływalni w tym regionie.|Zobacz wszystkie pływalnie w regionie {county}|Pływanie dla niemowląt|Otwórz mapę na pełnym ekranie|Zamknij mapę pełnoekranową",
  "fi": "Sijainti|Lääni|Kaikki läänit|Kunta|Kaikki kunnat|Lähellä minua|Hakusäde|Näytä lisää|Siirry alkuun|Sijaintisi|Sisä- ja ulkoallas|Selaa lääneittäin|Uimapaikkatilastot|Luettelon uimapaikat|1 uimapaikka luettelossa|{count} uimapaikkaa luettelossa|Kunnat, joissa on uimapaikkoja luettelossa|Läänit, joissa on uimapaikkoja luettelossa|Kunnat, joissa on eniten uimapaikkoja luettelossa|Tälle läänille ei ole vielä luetteloitu uimapaikkoja.|Näytä kaikki alueen {county} uimapaikat|Vauvauinti|Näytä kartta koko näytöllä|Sulje koko näytön kartta",
  "pt-BR": "Localização|Condado|Todos os condados|Município|Todos os municípios|Perto de mim|Raio de busca|Mostrar mais|Voltar ao topo|Sua localização|Coberta e ao ar livre|Explorar por condado|Estatísticas de piscinas|Piscinas cadastradas|1 piscina cadastrada|{count} piscinas cadastradas|Municípios com piscinas cadastradas|Condados com piscinas cadastradas|Municípios com mais piscinas cadastradas|Ainda não há piscinas cadastradas neste condado.|Ver todas as piscinas em {county}|Natação para bebês|Abrir mapa em tela cheia|Sair do mapa em tela cheia",
  "pt-PT": "Localização|Condado|Todos os condados|Município|Todos os municípios|Perto de mim|Raio de pesquisa|Mostrar mais|Voltar ao topo|A sua localização|Interior e exterior|Explorar por condado|Estatísticas de piscinas|Piscinas listadas|1 piscina listada|{count} piscinas listadas|Municípios com piscinas listadas|Condados com piscinas listadas|Municípios com mais piscinas listadas|Ainda não há piscinas listadas neste condado.|Ver todas as piscinas em {county}|Natação para bebés|Abrir mapa em ecrã inteiro|Sair do mapa em ecrã inteiro",
  "zh-TW": "地區|省|所有省|市鎮|所有市鎮|我附近|搜尋半徑|顯示更多|回到頂端|你的位置|室內與室外|依省份瀏覽|游泳池統計|已收錄的游泳池|已收錄 1 座游泳池|已收錄 {count} 座游泳池|已有游泳池收錄的市鎮|已有游泳池收錄的省份|收錄游泳池最多的市鎮|此省份尚未收錄游泳池。|查看 {county} 的所有游泳池|嬰兒游泳|全螢幕顯示地圖|離開地圖全螢幕",
}).map(([locale, copy]) => [locale, {
  ...Object.fromEntries(copy.split("|").map((label, index) => [geographyKeys[index], label])),
  moreResultOptions: moreResultOptionsCopy[locale as Exclude<Language, "en">],
  showAll: showAllCopy[locale as Exclude<Language, "en">],
  sortCount: coverageSortCopy[locale as Exclude<Language, "en">][0],
  zoomIn: mapTooltipCopy[locale as Exclude<Language, "en">][0],
  zoomOut: mapTooltipCopy[locale as Exclude<Language, "en">][1],
  leafletAbout: mapTooltipCopy[locale as Exclude<Language, "en">][2],
  popular: mapTooltipCopy[locale as Exclude<Language, "en">][3],
  oneMunicipality: municipalityCountCopy[locale as Exclude<Language, "en">][0],
  municipalityCount: municipalityCountCopy[locale as Exclude<Language, "en">][1],
  ratingsLoading: coverageSortCopy[locale as Exclude<Language, "en">][1],
  filterByOperator: operatorFilterCopy[locale as Exclude<Language, "en">],
  bookingRequired: bookingRequiredCopy[locale as Exclude<Language, "en">],
  publishedTimetable: timetableCopy[locale as Exclude<Language, "en">][0],
  savedTimetable: timetableCopy[locale as Exclude<Language, "en">][1],
  unconfirmed: currentHoursCopy[locale as Exclude<Language, "en">][0],
  timetableEntryUnknown: currentHoursCopy[locale as Exclude<Language, "en">][1],
  timetableDetails: currentHoursCopy[locale as Exclude<Language, "en">][2],
  offline: currentHoursCopy[locale as Exclude<Language, "en">][3],
  timetableNoMatch: currentHoursCopy[locale as Exclude<Language, "en">][4],
  timetableCheckBooking: timetableCopy[locale as Exclude<Language, "en">][2],
  swimEntryUnknown: swimEntryUnknownCopy[locale as Exclude<Language, "en">],
  swimBooking: swimBookingCopy[locale as Exclude<Language, "en">][0],
  hideBookingOnly: swimBookingCopy[locale as Exclude<Language, "en">][1],
  swimAccess: swimAccessCopy[locale as Exclude<Language, "en">][0],
  withoutMembership: swimAccessCopy[locale as Exclude<Language, "en">][1],
  memberSwimming: swimAccessCopy[locale as Exclude<Language, "en">][2],
  facilityAmenities: facilityAmenitiesCopy[locale as Exclude<Language, "en">],
}])) as Record<Exclude<Language, "en">, Partial<Record<Message, string>>>;


const favoriteKeys = ["favorites", "favoritePool", "favoriteAdd", "favoriteRemove", "favoriteAdded", "favoriteRemoved", "reorderFavorite", "favoriteReorderHint", "favoriteMoved"] as const satisfies readonly Message[];
export const favoriteTranslations = Object.fromEntries(Object.entries({
  "sv": "Favoriter|Favoritmarkering för {name}|Lägg till som favorit|Ta bort från favoriter|Sparat som favorit|Borttaget från favoriter|Ändra ordning för {name}|Dra eller använd upp- och nedpilarna.|Favoriten flyttades.",
  "da": "Favoritter|Favoritmarkering for {name}|Føj til favoritter|Fjern fra favoritter|Føjet til favoritter|Fjernet fra favoritter|Flyt {name}|Træk, eller brug pil op og pil ned.|Favoritten er flyttet.",
  "de": "Favoriten|Favorit für {name}|Zu Favoriten hinzufügen|Aus Favoriten entfernen|Zu Favoriten hinzugefügt|Aus Favoriten entfernt|{name} verschieben|Ziehen oder die Pfeiltasten nach oben und unten verwenden.|Favorit verschoben.",
  "es": "Favoritos|Marcar {name} como favorito|Añadir a favoritos|Quitar de favoritos|Añadido a favoritos|Quitado de favoritos|Cambiar el orden de {name}|Arrastra o usa las flechas arriba y abajo.|Favorito movido.",
  "fr": "Favoris|Marquer {name} comme favori|Ajouter aux favoris|Retirer des favoris|Ajouté aux favoris|Retiré des favoris|Déplacer {name}|Faites glisser ou utilisez les flèches haut et bas.|Favori déplacé.",
  "is": "Uppáhaldsstaðir|Merkja {name} sem uppáhaldsstað|Bæta við uppáhaldsstaði|Fjarlægja úr uppáhaldsstöðum|Bætt við uppáhaldsstaði|Fjarlægt úr uppáhaldsstöðum|Færa {name}|Dragðu eða notaðu upp- og niðurörvarnar.|Uppáhaldsstaður færður.",
  "it": "Preferiti|Segna {name} come preferito|Aggiungi ai preferiti|Rimuovi dai preferiti|Aggiunto ai preferiti|Rimosso dai preferiti|Sposta {name}|Trascina o usa le frecce su e giù.|Preferito spostato.",
  "ja": "お気に入り|{name}をお気に入りにする|お気に入りに追加|お気に入りから削除|お気に入りに追加しました|お気に入りから削除しました|{name}の表示順を変更|ドラッグするか、上下の矢印キーを使います。|お気に入りを移動しました。",
  "nl": "Favorieten|Markeer {name} als favoriet|Toevoegen aan favorieten|Verwijderen uit favorieten|Toegevoegd aan favorieten|Verwijderd uit favorieten|{name} verplaatsen|Sleep of gebruik de pijltjestoetsen omhoog en omlaag.|Favoriet verplaatst.",
  "nb": "Favoritter|Favorittmarkering for {name}|Legg til i favoritter|Fjern fra favoritter|Lagt til i favoritter|Fjernet fra favoritter|Flytt {name}|Dra, eller bruk pil opp og pil ned.|Favoritten er flyttet.",
  "pl": "Ulubione|Oznacz {name} jako ulubione|Dodaj do ulubionych|Usuń z ulubionych|Dodano do ulubionych|Usunięto z ulubionych|Przenieś {name}|Przeciągnij lub użyj strzałek w górę i w dół.|Ulubione miejsce przeniesione.",
  "fi": "Suosikit|Merkitse {name} suosikiksi|Lisää suosikkeihin|Poista suosikeista|Lisätty suosikkeihin|Poistettu suosikeista|Siirrä {name}|Vedä tai käytä ylä- ja alanuolta.|Suosikki siirretty.",
  "pt-BR": "Favoritos|Marcar {name} como favorito|Adicionar aos favoritos|Remover dos favoritos|Adicionado aos favoritos|Removido dos favoritos|Mover {name}|Arraste ou use as setas para cima e para baixo.|Favorito movido.",
  "pt-PT": "Favoritos|Marcar {name} como favorito|Adicionar aos favoritos|Remover dos favoritos|Adicionado aos favoritos|Removido dos favoritos|Mover {name}|Arraste ou use as setas para cima e para baixo.|Favorito movido.",
  "zh-TW": "最愛|將{name}標為最愛|加入最愛|從最愛移除|已加入最愛|已從最愛移除|移動{name}|拖曳或使用向上和向下鍵。|已移動最愛項目。",
}).map(([locale, copy]) => [locale, Object.fromEntries(copy.split("|").map((label, index) => [favoriteKeys[index], label]))])) as Record<Exclude<Language, "en">, Partial<Record<Message, string>>>;

const reportKeys = ["reportMissing", "reportName", "reportChooseMunicipality", "reportWebsite", "reportDetails", "reportSend", "reportSending", "reportSent", "reportFailed", "reportRateLimit", "reportCorrection", "reportCorrectionDetails", "reportCorrectionSource", "reportSuggestionSend", "reportSuggestionSent", "reportCharactersLeft", "reportDiscardTitle", "reportDiscardBody", "reportKeepEditing", "reportDiscard"] as const satisfies readonly Message[];
export const reportTranslations = Object.fromEntries(Object.entries({
  "sv": "Tipsa om ett bad som saknas|Badets namn|Välj kommun|Officiell webbplats (valfritt)|Övrig information (valfritt)|Skicka tips|Skickar…|Tack! Vi har fått ditt tips.|Tipset kunde inte skickas. Försök igen.|För många försök. Vänta en stund och försök igen.|Föreslå en ändring|Vad behöver ändras?|Länk till officiell källa (valfritt)|Skicka förslag|Tack! Vi har fått ditt förslag.|{remaining}/{limit} kvar|Släng ändringarna?|Dina osparade ändringar går förlorade.|Fortsätt redigera|Släng ändringarna",
  "da": "Meld en svømmehal, der mangler|Svømmehallens navn|Vælg kommune|Officielt websted (valgfrit)|Yderligere oplysninger (valgfrit)|Send tip|Sender…|Tak! Vi har modtaget dit tip.|Dit tip kunne ikke sendes. Prøv igen.|For mange forsøg. Vent lidt og prøv igen.|Foreslå en rettelse|Hvad skal ændres?|Link til officiel kilde (valgfrit)|Send forslag|Tak! Vi har modtaget dit forslag.|{remaining}/{limit} tilbage|Kassér ændringerne?|Dine ændringer, som ikke er gemt, går tabt.|Fortsæt med at redigere|Kassér ændringerne",
  "de": "Fehlendes Schwimmbad melden|Name des Schwimmbads|Gemeinde auswählen|Offizielle Website (optional)|Weitere Angaben (optional)|Hinweis senden|Wird gesendet…|Danke! Wir haben deinen Hinweis erhalten.|Der Hinweis konnte nicht gesendet werden. Versuche es erneut.|Zu viele Versuche. Warte kurz und versuche es erneut.|Korrektur vorschlagen|Was sollte geändert werden?|Link zur offiziellen Quelle (optional)|Vorschlag senden|Danke! Wir haben deinen Vorschlag erhalten.|{remaining}/{limit} übrig|Änderungen verwerfen?|Deine ungespeicherten Änderungen gehen verloren.|Weiter bearbeiten|Änderungen verwerfen",
  "es": "Avisar de una piscina que falta|Nombre de la piscina|Elige un municipio|Sitio web oficial (opcional)|Más información (opcional)|Enviar aviso|Enviando…|¡Gracias! Hemos recibido tu aviso.|No se pudo enviar el aviso. Inténtalo de nuevo.|Demasiados intentos. Espera un poco y vuelve a intentarlo.|Sugerir una corrección|¿Qué debería cambiar?|Enlace a la fuente oficial (opcional)|Enviar sugerencia|¡Gracias! Hemos recibido tu sugerencia.|Quedan {remaining}/{limit}|¿Descartar los cambios?|Se perderán los cambios sin guardar.|Seguir editando|Descartar cambios",
  "fr": "Signaler une piscine manquante|Nom de la piscine|Choisir une commune|Site officiel (facultatif)|Autres renseignements (facultatif)|Envoyer le signalement|Envoi en cours…|Merci ! Nous avons reçu votre signalement.|Le signalement n’a pas pu être envoyé. Réessayez.|Trop de tentatives. Patientez un instant et réessayez.|Suggérer une correction|Que faut-il modifier ?|Lien vers une source officielle (facultatif)|Envoyer la suggestion|Merci ! Nous avons reçu votre suggestion.|{remaining}/{limit} restants|Abandonner les modifications ?|Vos modifications non enregistrées seront perdues.|Continuer la modification|Abandonner les modifications",
  "is": "Tilkynna sundlaug sem vantar|Nafn sundlaugar|Veldu sveitarfélag|Opinber vefslóð (valfrjálst)|Frekari upplýsingar (valfrjálst)|Senda ábendingu|Sendi…|Takk! Við höfum móttekið ábendinguna.|Ekki tókst að senda ábendinguna. Reyndu aftur.|Of margar tilraunir. Bíddu aðeins og reyndu aftur.|Stinga upp á leiðréttingu|Hverju þarf að breyta?|Hlekkur á opinbera heimild (valfrjálst)|Senda tillögu|Takk! Við höfum móttekið tillöguna.|{remaining}/{limit} eftir|Henda breytingum?|Óvistaðar breytingar glatast.|Halda áfram að breyta|Henda breytingum",
  "it": "Segnala una piscina mancante|Nome della piscina|Scegli un comune|Sito ufficiale (facoltativo)|Altre informazioni (facoltative)|Invia segnalazione|Invio in corso…|Grazie! Abbiamo ricevuto la tua segnalazione.|Impossibile inviare la segnalazione. Riprova.|Troppi tentativi. Attendi un momento e riprova.|Suggerisci una correzione|Cosa va cambiato?|Link alla fonte ufficiale (facoltativo)|Invia suggerimento|Grazie! Abbiamo ricevuto il tuo suggerimento.|{remaining}/{limit} rimanenti|Scartare le modifiche?|Le modifiche non salvate andranno perse.|Continua a modificare|Scarta le modifiche",
  "ja": "未掲載のプールを報告|プール名|自治体を選択|公式サイト（任意）|補足情報（任意）|報告を送信|送信中…|ありがとうございます。報告を受け付けました。|報告を送信できませんでした。もう一度お試しください。|試行回数が多すぎます。しばらく待ってからお試しください。|修正を提案|どの情報を修正しますか？|公式情報へのリンク（任意）|提案を送信|ありがとうございます。提案を受け付けました。|残り {remaining}/{limit} 文字|変更を破棄しますか？|保存していない変更は失われます。|編集を続ける|変更を破棄",
  "nl": "Een ontbrekend zwembad melden|Naam van het zwembad|Kies een gemeente|Officiële website (optioneel)|Meer informatie (optioneel)|Melding versturen|Bezig met versturen…|Bedankt! We hebben je melding ontvangen.|De melding kon niet worden verstuurd. Probeer het opnieuw.|Te veel pogingen. Wacht even en probeer het opnieuw.|Een correctie voorstellen|Wat moet er worden aangepast?|Link naar een officiële bron (optioneel)|Suggestie versturen|Bedankt! We hebben je suggestie ontvangen.|{remaining}/{limit} over|Wijzigingen verwerpen?|Je niet-opgeslagen wijzigingen gaan verloren.|Verder bewerken|Wijzigingen verwerpen",
  "nb": "Meld fra om et bad som mangler|Navn på badet|Velg kommune|Offisielt nettsted (valgfritt)|Mer informasjon (valgfritt)|Send tips|Sender…|Takk! Vi har mottatt tipset ditt.|Tipset kunne ikke sendes. Prøv igjen.|For mange forsøk. Vent litt og prøv igjen.|Foreslå en rettelse|Hva bør endres?|Lenke til offisiell kilde (valgfritt)|Send forslag|Takk! Vi har mottatt forslaget ditt.|{remaining}/{limit} igjen|Forkaste endringene?|Endringer som ikke er lagret, går tapt.|Fortsett å redigere|Forkast endringene",
  "pl": "Zgłoś brakującą pływalnię|Nazwa pływalni|Wybierz gminę|Oficjalna strona (opcjonalnie)|Dodatkowe informacje (opcjonalnie)|Wyślij zgłoszenie|Wysyłanie…|Dziękujemy! Otrzymaliśmy zgłoszenie.|Nie udało się wysłać zgłoszenia. Spróbuj ponownie.|Zbyt wiele prób. Odczekaj chwilę i spróbuj ponownie.|Zaproponuj poprawkę|Co trzeba zmienić?|Link do oficjalnego źródła (opcjonalnie)|Wyślij sugestię|Dziękujemy! Otrzymaliśmy Twoją sugestię.|Pozostało {remaining}/{limit}|Odrzucić zmiany?|Niezapisane zmiany zostaną utracone.|Kontynuuj edycję|Odrzuć zmiany",
  "fi": "Ilmoita puuttuvasta uimapaikasta|Uimapaikan nimi|Valitse kunta|Virallinen verkkosivu (valinnainen)|Lisätiedot (valinnainen)|Lähetä ilmoitus|Lähetetään…|Kiitos! Ilmoituksesi on vastaanotettu.|Ilmoitusta ei voitu lähettää. Yritä uudelleen.|Liian monta yritystä. Odota hetki ja yritä uudelleen.|Ehdota korjausta|Mitä pitäisi muuttaa?|Linkki viralliseen lähteeseen (valinnainen)|Lähetä ehdotus|Kiitos! Olemme saaneet ehdotuksesi.|{remaining}/{limit} jäljellä|Hylätäänkö muutokset?|Tallentamattomat muutokset menetetään.|Jatka muokkaamista|Hylkää muutokset",
  "pt-BR": "Informar sobre piscina ausente|Nome da piscina|Escolha um município|Site oficial (opcional)|Mais informações (opcional)|Enviar aviso|Enviando…|Obrigado! Recebemos seu aviso.|Não foi possível enviar o aviso. Tente novamente.|Muitas tentativas. Aguarde um momento e tente novamente.|Sugerir uma correção|O que precisa mudar?|Link para a fonte oficial (opcional)|Enviar sugestão|Obrigado! Recebemos sua sugestão.|Restam {remaining}/{limit}|Descartar alterações?|As alterações não salvas serão perdidas.|Continuar editando|Descartar alterações",
  "pt-PT": "Comunicar uma piscina em falta|Nome da piscina|Escolha um município|Site oficial (opcional)|Mais informações (opcional)|Enviar aviso|A enviar…|Obrigado! Recebemos o seu aviso.|Não foi possível enviar o aviso. Tente novamente.|Demasiadas tentativas. Aguarde um pouco e tente novamente.|Sugerir uma correção|O que deve mudar?|Ligação à fonte oficial (opcional)|Enviar sugestão|Obrigado! Recebemos a sua sugestão.|Restam {remaining}/{limit}|Descartar alterações?|As alterações não guardadas serão perdidas.|Continuar a editar|Descartar alterações",
  "zh-TW": "回報尚未收錄的游泳池|游泳池名稱|選擇市鎮|官方網站（選填）|補充說明（選填）|送出回報|傳送中…|謝謝！我們已收到您的回報。|無法傳送回報。請再試一次。|嘗試次數過多。請稍候再試。|建議修正|哪些資訊需要修改？|官方資料連結（選填）|送出建議|謝謝！我們已收到您的建議。|剩餘 {remaining}/{limit} 字|要捨棄變更嗎？|未儲存的變更將會遺失。|繼續編輯|捨棄變更",
}).map(([locale, copy]) => [locale, Object.fromEntries(copy.split("|").map((label, index) => [reportKeys[index], label]))])) as Record<Exclude<Language, "en">, Partial<Record<Message, string>>>;

const catalogs: Record<Exclude<Language, "en">, string> = {
  sv: `Hitta ett ställe att simma|Simhallar och bassängbad i Sverige|Sök på namn, adress eller område|Öppet nu|Filter|Lista|Karta|{count} träffar|{count} träff|Sortering|Namn (A–Ö)|Närmast
Öppet till {time}|Öppnar {day} kl. {time}|Öppnar kl. {time}|Stängt|Öppettider obekräftade|I dag|Vägbeskrivning|Inställningar|Rensa filter|Stäng|Ta bort {filter}
Inomhus|Utomhus|Bassängmiljö|Alla|Bassänglängd|Vattentemperatur|Begränsad tillgång|Bastu|Bubbelpool|Gym|Gruppträning|Finns
Saknas|Ej publicerat|Antal ej publicerat|Utbud|Inga bad matchar filtren.|Offline. Aktuellt öppetläge kan inte bekräftas.|Katalogen kontrollerad {date}|Katalogen kunde inte hämtas.|Försök igen|Hämtar simhallar…|Positionen är inte tillgänglig. Du kan söka på område.
Söker efter din position…|Tillbaka till baden|Öppettider|Bassänger och utbud|Kommande helgöppettider|Ordinarie öppettider|Stänger senast {time}|Inpassering för allmänheten|Driftstörningar och tävlingar|Bassängscheman|{count} publika banor visas|{count} banor|Inget officiellt schema länkas.
Vanligtvis fler besökare|{operator} uppger att fler besöker simhallarna på kvällar och helger.|Officiella källor|Kontrollerad {date}|Bilder|Bildkälla|Bilden kunde inte hämtas.|Öppna original|Föregående|Nästa|Pass och bokning|Dela|Länken kopierades
Alternativ i närheten|Språk|Automatiskt|Färgläge|Tema|System|Ljust|Mörkt|Östersjö|Skiffer|Sand
Installera app|Öppna Dela i Safari, välj Lägg till på hemskärmen och aktivera Öppna som webbapp.|Öppna menyn i Chrome och välj Installera app eller Lägg till på startskärmen.|Kartbilden är inte tillgänglig. Du kan använda listan eller öppna vägbeskrivningen.|Bassängområde|Alla|Karta över simhallar|Källa från {operator}|Tillträde|{count} bassänger|Badet hittades inte.
Vägbeskrivning saknas|Datum|Simning|Kopiera länken från adressfältet.|Uppgifterna kan vara inaktuella.|Senast kontrollerad {date}|Visa tider|Dagens inpassering|Sista inpassering|Säsongsöppen bassäng
Vissa bad kan saknas i filtrerade resultat.|Så fungerar filtren|Ett bad kan ha **till exempel en bastu** även om vi saknar uppgift om det. Prova att ta bort ett filter för att se fler bad.`,
  da: `Find et sted at svømme|Svømmehaller og bassiner i Sverige|Søg efter navn, adresse eller område|Åbent nu|Filtre|Liste|Kort|{count} resultater|{count} resultat|Sortering|Navn (A–Å)|Nærmest
Åbent til {time}|Åbner {day} kl. {time}|Åbner kl. {time}|Lukket|Åbningstider ikke bekræftet|I dag|Rutevejledning|Indstillinger|Ryd filtre|Luk|Fjern {filter}
Indendørs|Udendørs|Bassintype|Alle|Bassinlængde|Vandtemperatur|Begrænset adgang|Sauna|Spabad|Fitness|Holdtræning|Findes
Findes ikke|Ikke offentliggjort|Antal ikke offentliggjort|Faciliteter|Ingen bassiner matcher filtrene.|Offline. Aktuel åbning kan ikke bekræftes.|Katalog kontrolleret {date}|Kataloget kunne ikke indlæses.|Prøv igen|Indlæser svømmehaller…|Placering er ikke tilgængelig. Du kan stadig søge efter område.
Finder din placering…|Tilbage til svømmehaller|Åbningstider|Bassiner og faciliteter|Kommende helligdage|Normale åbningstider|Lukker senest {time}|Adgang for offentligheden|Driftsforstyrrelser og arrangementer|Bassinskemaer|{count} offentlige baner vist|{count} baner|Intet officielt skema er tilknyttet.
Normalt flere besøgende|{operator} melder om flere besøg om aftenen og i weekender.|Officielle kilder|Kontrolleret {date}|Billeder|Billedkilde|Billedet kunne ikke indlæses.|Åbn original|Forrige|Næste|Hold og booking|Del|Link kopieret
Alternativ i nærheden|Sprog|Automatisk|Farvetilstand|Tema|System|Lys|Mørk|Østersø|Skifer|Sand
Installer app|Åbn Del i Safari, vælg Føj til hjemmeskærm og Åbn som webapp.|Åbn menuen i Chrome og vælg Installer app eller Føj til startskærm.|Kortet er ikke tilgængeligt. Brug listen eller åbn rutevejledning.|Bassinområde|Alle|Kort over svømmehaller|Kilde fra {operator}|Adgang|{count} bassiner|Svømmehallen blev ikke fundet.
Rutevejledning ikke tilgængelig|Dato|Svømning|Kopiér linket fra adresselinjen.|Oplysningerne kan være forældede.|Sidst kontrolleret {date}|Vis tider|Adgang i dag|Sidste adgang|Sæsonbassin
Nogle svømmehaller vises muligvis ikke, når du bruger filtre.|Sådan virker filtrene|En svømmehal kan have **for eksempel en sauna**, selv om vi ikke har fået det bekræftet. Prøv at fjerne et filter for at se flere svømmehaller.`,
  de: `Finde ein Schwimmbad|Schwimmbäder in Schweden|Nach Name, Adresse oder Stadtteil suchen|Jetzt geöffnet|Filter|Liste|Karte|{count} Ergebnisse|{count} Ergebnis|Sortierung|Name (A–Z)|In der Nähe
Geöffnet bis {time}|Öffnet {day} um {time}|Öffnet um {time}|Geschlossen|Öffnungszeiten unbestätigt|Heute|Route|Einstellungen|Filter zurücksetzen|Schließen|{filter} entfernen
Hallenbad|Freibad|Beckenart|Beliebig|Beckenlänge|Wassertemperatur|Eingeschränkter Zugang|Sauna|Whirlpool|Fitnessraum|Kurse|Vorhanden
Nicht vorhanden|Nicht veröffentlicht|Anzahl nicht veröffentlicht|Ausstattung|Keine Schwimmbäder entsprechen den Filtern.|Offline. Aktuelle Öffnung unbestätigt.|Verzeichnis geprüft {date}|Das Verzeichnis konnte nicht geladen werden.|Erneut versuchen|Schwimmbäder werden geladen…|Standort nicht verfügbar. Du kannst weiterhin nach Stadtteil suchen.
Standort wird ermittelt…|Zurück zu den Bädern|Öffnungszeiten|Becken und Ausstattung|Kommende Feiertagszeiten|Reguläre Öffnungszeiten|Schließt spätestens um {time}|Einlasszeiten für die Öffentlichkeit|Störungen und Veranstaltungen|Beckenpläne|{count} öffentliche Bahnen im Plan|{count} Bahnen|Kein offizieller Plan verlinkt.
Meist stärker besucht|{operator} meldet mehr Besuche am Abend und am Wochenende.|Offizielle Quellen|Geprüft {date}|Fotos|Bildquelle|Dieses Foto konnte nicht geladen werden.|Original öffnen|Zurück|Weiter|Kurse und Buchung|Teilen|Link kopiert
Alternative in der Nähe|Sprache|Automatisch|Farbmodus|Design|System|Hell|Dunkel|Ostsee|Schiefer|Sand
App installieren|Öffne in Safari Teilen und wähle Zum Home-Bildschirm und Als Web-App öffnen.|Öffne das Menü in Chrome und wähle App installieren oder Zum Startbildschirm hinzufügen.|Karte nicht verfügbar. Du kannst die Liste oder die Route öffnen.|Beckenbereich|Alle|Karte der Schwimmbäder|Quelle von {operator}|Zugangsdetails|{count} Becken|Schwimmbad nicht gefunden.
Route nicht verfügbar|Datum|Schwimmen|Link aus der Adressleiste kopieren.|Die Angaben sind möglicherweise veraltet.|Zuletzt geprüft {date}|Zeiten anzeigen|Einlass heute|Letzter Einlass|Saisonbecken
Einige Schwimmbäder fehlen möglicherweise in den gefilterten Ergebnissen.|So funktionieren die Filter|Ein Schwimmbad kann **zum Beispiel eine Sauna** haben, auch wenn uns dazu keine Angaben vorliegen. Entferne einen Filter, um mehr Schwimmbäder zu sehen.`,
  es: `Encuentra dónde nadar|Piscinas en Suecia|Busca por nombre, dirección o barrio|Abierto ahora|Filtros|Lista|Mapa|{count} resultados|{count} resultado|Ordenar|Nombre (A–Z)|Más cerca
Abierto hasta las {time}|Abre {day} a las {time}|Abre a las {time}|Cerrado|Horario sin confirmar|Hoy|Cómo llegar|Ajustes|Borrar filtros|Cerrar|Quitar {filter}
Cubierta|Al aire libre|Tipo de piscina|Cualquiera|Longitud de piscina|Temperatura del agua|Acceso restringido|Sauna|Hidromasaje|Gimnasio|Clases|Disponible
No disponible|Sin publicar|Cantidad sin publicar|Servicios|Ninguna piscina coincide con los filtros.|Sin conexión. El estado actual no se puede confirmar.|Catálogo comprobado {date}|No se pudo cargar el catálogo.|Reintentar|Cargando piscinas…|Ubicación no disponible. Puedes buscar por barrio.
Buscando tu ubicación…|Volver a las piscinas|Horarios|Piscinas y servicios|Próximos horarios en festivos|Horario habitual|Cierra como máximo a las {time}|Horario de entrada al público|Incidencias y eventos|Horarios de piscinas|{count} calles públicas indicadas|{count} calles|No hay ningún horario oficial enlazado.
Suele haber más gente|{operator} registra más visitas por las tardes y los fines de semana.|Fuentes oficiales|Comprobado {date}|Fotos|Fuente de la foto|No se pudo cargar esta foto.|Abrir original|Anterior|Siguiente|Clases y reservas|Compartir|Enlace copiado
Alternativa cercana|Idioma|Automático|Modo de color|Tema|Sistema|Claro|Oscuro|Báltico|Pizarra|Arena
Instalar aplicación|En Safari, abre Compartir, Añadir a pantalla de inicio y Abrir como app web.|En Chrome, abre el menú y elige Instalar aplicación o Añadir a pantalla de inicio.|El mapa no está disponible. Puedes usar la lista o abrir la ruta.|Zona de piscinas|Todas|Mapa de piscinas|Fuente de {operator}|Información de acceso|{count} piscinas|Piscina no encontrada.
Ruta no disponible|Fecha|Natación|Copia el enlace de la barra de direcciones.|La información puede estar desactualizada.|Última comprobación {date}|Ver horarios|Acceso hoy|Última entrada|Piscina de temporada
Es posible que algunas piscinas no aparezcan al aplicar filtros.|Cómo funcionan los filtros|Una piscina puede tener, **por ejemplo, una sauna**, aunque no lo hayamos confirmado. Prueba a quitar un filtro para ver más piscinas.`,
  fr: `Trouvez où nager|Piscines en Suède|Rechercher par nom, adresse ou quartier|Ouvert maintenant|Filtres|Liste|Carte|{count} résultats|{count} résultat|Tri|Nom (A–Z)|Les plus proches
Ouvert jusqu’à {time}|Ouvre {day} à {time}|Ouvre à {time}|Fermé|Horaires non confirmés|Aujourd’hui|Itinéraire|Paramètres|Effacer les filtres|Fermer|Retirer {filter}
Intérieur|Extérieur|Type de bassin|Tous|Longueur du bassin|Température de l’eau|Accès restreint|Sauna|Bain à remous|Salle de sport|Cours|Disponible
Indisponible|Non publié|Nombre non publié|Équipements|Aucune piscine ne correspond aux filtres.|Hors ligne. L’ouverture actuelle n’est pas confirmée.|Catalogue vérifié {date}|Impossible de charger le catalogue.|Réessayer|Chargement des piscines…|Localisation indisponible. Vous pouvez chercher par quartier.
Recherche de votre position…|Retour aux piscines|Horaires|Bassins et équipements|Horaires des prochains jours fériés|Horaires habituels|Ferme au plus tard à {time}|Horaires d’admission du public|Perturbations et événements|Planning des bassins|{count} couloirs publics indiqués|{count} couloirs|Aucun planning officiel lié.
Habituellement plus fréquenté|{operator} signale plus de visites le soir et le week-end.|Sources officielles|Vérifié {date}|Photos|Source de la photo|Impossible de charger cette photo.|Ouvrir l’original|Précédent|Suivant|Cours et réservation|Partager|Lien copié
Autre piscine à proximité|Langue|Automatique|Mode de couleur|Thème|Système|Clair|Sombre|Baltique|Ardoise|Sable
Installer l’application|Dans Safari, ouvrez Partager, choisissez Sur l’écran d’accueil et activez Ouvrir comme app web.|Dans Chrome, ouvrez le menu puis choisissez Installer l’application ou Ajouter à l’écran d’accueil.|Carte indisponible. Vous pouvez consulter la liste ou ouvrir l’itinéraire.|Espace de baignade|Tous|Carte des piscines|Source de {operator}|Conditions d’accès|{count} bassins|Piscine introuvable.
Itinéraire indisponible|Date|Natation|Copiez le lien dans la barre d’adresse.|Les informations peuvent être périmées.|Dernière vérification {date}|Voir les horaires|Admission aujourd’hui|Dernière admission|Bassin saisonnier
Certaines piscines peuvent ne pas apparaître dans les résultats filtrés.|Comment fonctionnent les filtres|Une piscine peut **par exemple avoir un sauna** même si nous n’en avons pas la confirmation. Essayez de retirer un filtre pour voir plus de piscines.`,
  is: `Finndu sundlaug|Sundlaugar í Svíþjóð|Leitaðu eftir nafni, heimilisfangi eða hverfi|Opið núna|Síur|Listi|Kort|{count} niðurstöður|{count} niðurstaða|Röðun|Nafn (A–Ö)|Næst
Opið til {time}|Opnar {day} kl. {time}|Opnar kl. {time}|Lokað|Opnunartími óstaðfestur|Í dag|Leiðarlýsing|Stillingar|Hreinsa síur|Loka|Fjarlægja {filter}
Inni|Úti|Tegund laugar|Allar|Lengd laugar|Vatnshiti|Takmarkaður aðgangur|Gufubað|Heitur pottur|Líkamsrækt|Tímar|Í boði
Ekki í boði|Ekki birt|Fjöldi ekki birtur|Aðstaða|Engar sundlaugar passa við síurnar.|Ótengt. Núverandi opnun er óstaðfest.|Skrá yfirfarin {date}|Ekki tókst að sækja skrána.|Reyna aftur|Sæki sundlaugar…|Staðsetning er ekki tiltæk. Hægt er að leita eftir hverfi.
Finn staðsetningu þína…|Til baka í sundlaugar|Opnunartími|Laugar og aðstaða|Opnun næstu frídaga|Venjulegur opnunartími|Lokar í síðasta lagi kl. {time}|Aðgangur almennings|Truflanir og viðburðir|Dagskrá lauga|{count} almenningsbrautir sýndar|{count} brautir|Engin opinber dagskrá er tengd.
Yfirleitt fleiri gestir|{operator} segir að fleiri komi á kvöldin og um helgar.|Opinberar heimildir|Yfirfarið {date}|Myndir|Myndheimild|Ekki tókst að hlaða myndinni.|Opna frumrit|Fyrri|Næsta|Tímar og bókun|Deila|Tengill afritaður
Annar kostur í nágrenninu|Tungumál|Sjálfvirkt|Litastilling|Þema|Kerfi|Ljóst|Dökkt|Eystrasalt|Skífa|Sandur
Setja upp forrit|Opnaðu Deila í Safari, veldu Bæta við heimaskjá og Opna sem vefforrit.|Opnaðu valmyndina í Chrome og veldu Setja upp forrit eða Bæta við heimaskjá.|Kort er ótiltækt. Þú getur skoðað listann eða opnað leiðarlýsingu.|Laugarsvæði|Allar|Kort af sundlaugum|Heimild frá {operator}|Aðgangsupplýsingar|{count} laugar|Sundlaugin fannst ekki.
Leiðarlýsing ótiltæk|Dagsetning|Sund|Afritaðu tengilinn úr veffangastikunni.|Upplýsingarnar kunna að vera úreltar.|Síðast yfirfarið {date}|Sjá tíma|Aðgangur í dag|Síðasti aðgangur|Árstíðabundin laug
Sumar sundlaugar birtast ef til vill ekki þegar þú notar síur.|Svona virka síurnar|Í sundlaug getur **til dæmis verið sána** þótt við höfum ekki fengið það staðfest. Prófaðu að fjarlægja síu til að sjá fleiri sundlaugar.`,
  it: `Trova dove nuotare|Piscine in Svezia|Cerca per nome, indirizzo o quartiere|Aperto ora|Filtri|Elenco|Mappa|{count} risultati|{count} risultato|Ordina|Nome (A–Z)|Più vicino
Aperto fino alle {time}|Apre {day} alle {time}|Apre alle {time}|Chiuso|Orari non confermati|Oggi|Indicazioni|Impostazioni|Azzera filtri|Chiudi|Rimuovi {filter}
Al coperto|All’aperto|Tipo di vasca|Tutti|Lunghezza vasca|Temperatura dell’acqua|Accesso limitato|Sauna|Idromassaggio|Palestra|Corsi|Disponibile
Non disponibile|Non pubblicato|Numero non pubblicato|Servizi|Nessuna piscina corrisponde ai filtri.|Offline. L’apertura attuale non è confermata.|Catalogo verificato {date}|Impossibile caricare il catalogo.|Riprova|Caricamento piscine…|Posizione non disponibile. Puoi cercare per quartiere.
Ricerca della tua posizione…|Torna alle piscine|Orari|Vasche e servizi|Orari delle prossime festività|Orari regolari|Chiude entro le {time}|Orari di ingresso al pubblico|Disservizi ed eventi|Orari delle vasche|{count} corsie pubbliche indicate|{count} corsie|Nessun orario ufficiale collegato.
Solitamente più affollato|{operator} rileva più visite la sera e nei fine settimana.|Fonti ufficiali|Verificato {date}|Foto|Fonte della foto|Impossibile caricare questa foto.|Apri originale|Precedente|Successiva|Corsi e prenotazioni|Condividi|Link copiato
Alternativa nelle vicinanze|Lingua|Automatica|Modalità colore|Tema|Sistema|Chiara|Scura|Baltico|Ardesia|Sabbia
Installa app|In Safari apri Condividi, scegli Aggiungi alla schermata Home e Apri come app web.|In Chrome apri il menu e scegli Installa app o Aggiungi a schermata Home.|Mappa non disponibile. Puoi consultare l’elenco o aprire le indicazioni.|Area piscine|Tutte|Mappa delle piscine|Fonte di {operator}|Dettagli di accesso|{count} vasche|Piscina non trovata.
Indicazioni non disponibili|Data|Nuoto|Copia il link dalla barra degli indirizzi.|Le informazioni potrebbero essere obsolete.|Ultima verifica {date}|Vedi orari|Ingresso oggi|Ultimo ingresso|Vasca stagionale
Alcune piscine potrebbero non comparire nei risultati filtrati.|Come funzionano i filtri|Una piscina può avere **per esempio una sauna**, anche se non ne abbiamo conferma. Prova a rimuovere un filtro per vedere più piscine.`,
  ja: `泳げる場所を探す|スウェーデンのプール|施設名・住所・地区で検索|営業中|絞り込み|一覧|地図|{count} 件|{count} 件|並べ替え|施設名順|近い順
{time} まで営業|{day} {time} に開館|{time} に開館|閉館中|営業時間未確認|今日|経路案内|設定|条件をクリア|閉じる|{filter} を削除
屋内|屋外|プールの種類|指定なし|プールの長さ|水温|利用制限あり|サウナ|温水浴槽|ジム|教室|あり
なし|未公表|数は未公表|設備|条件に一致するプールはありません。|オフラインです。現在の営業状況は未確認です。|施設情報を {date} に確認|施設情報を読み込めませんでした。|再試行|施設情報を読み込み中…|現在地を取得できません。地区名で検索できます。
現在地を取得中…|プール一覧に戻る|営業時間|プールと設備|今後の祝日の営業時間|通常の営業時間|遅くとも {time} に閉館|一般入場時間|休止・イベント情報|プール利用予定|一般用 {count} レーンを確認|{count} レーン|公式の利用予定表へのリンクはありません。
混みやすい時間帯|{operator}の報告では、夕方以降や週末に利用者が増えます。|公式情報源|{date} 確認|写真|写真の出典|写真を読み込めませんでした。|元の画像を開く|前へ|次へ|教室と予約|共有|リンクをコピーしました
近くの代替施設|言語|自動|配色モード|テーマ|端末の設定|ライト|ダーク|バルト海|スレート|砂
アプリをインストール|Safari の共有メニューで「ホーム画面に追加」を選び、「Webアプリとして開く」を有効にします。|Chrome のメニューで「アプリをインストール」または「ホーム画面に追加」を選びます。|地図を表示できません。一覧または経路案内をご利用ください。|プールエリア|すべて|プールの地図|{operator}の情報|利用条件|プール {count} 面|プールが見つかりませんでした。
経路案内は利用できません|日付|水泳|アドレスバーからリンクをコピーしてください。|情報が古い可能性があります。|最終確認 {date}|時間を見る|今日の入場時間|最終入場|季節営業のプール
絞り込み結果に表示されないプールもあります。|絞り込みの仕組み|**たとえばサウナ**の有無を確認できていなくても、実際にはサウナがあるプールもあります。条件をひとつ外すと、ほかのプールも見つかることがあります。`,
  nl: `Vind een plek om te zwemmen|Zwembaden in Zweden|Zoek op naam, adres of wijk|Nu open|Filters|Lijst|Kaart|{count} resultaten|{count} resultaat|Sorteren|Naam (A–Z)|Dichtstbij
Open tot {time}|Opent {day} om {time}|Opent om {time}|Gesloten|Openingstijden onbevestigd|Vandaag|Route|Instellingen|Filters wissen|Sluiten|{filter} verwijderen
Binnen|Buiten|Type bad|Alle|Badlengte|Watertemperatuur|Beperkte toegang|Sauna|Bubbelbad|Fitness|Lessen|Beschikbaar
Niet beschikbaar|Niet gepubliceerd|Aantal niet gepubliceerd|Voorzieningen|Geen zwembaden komen overeen met de filters.|Offline. Actuele openstelling onbevestigd.|Overzicht gecontroleerd {date}|Het overzicht kon niet worden geladen.|Opnieuw proberen|Zwembaden laden…|Locatie niet beschikbaar. Je kunt op wijk zoeken.
Je locatie wordt gezocht…|Terug naar zwembaden|Openingstijden|Baden en voorzieningen|Komende feestdaguren|Normale tijden|Sluit uiterlijk om {time}|Toegang voor publiek|Storingen en evenementen|Badroosters|{count} openbare banen getoond|{count} banen|Geen officieel rooster gekoppeld.
Meestal drukker|{operator} meldt meer bezoeken in de avond en in het weekend.|Officiële bronnen|Gecontroleerd {date}|Foto’s|Fotobron|Deze foto kon niet worden geladen.|Open origineel|Vorige|Volgende|Lessen en reserveren|Delen|Link gekopieerd
Alternatief in de buurt|Taal|Automatisch|Kleurmodus|Thema|Systeem|Licht|Donker|Oostzee|Leisteen|Zand
App installeren|Open Deel in Safari en kies Zet op beginscherm en Open als webapp.|Open het menu in Chrome en kies App installeren of Toevoegen aan startscherm.|Kaart niet beschikbaar. Gebruik de lijst of open de route.|Badgedeelte|Alle|Kaart met zwembaden|Bron van {operator}|Toegangsgegevens|{count} baden|Zwembad niet gevonden.
Route niet beschikbaar|Datum|Zwemmen|Kopieer de link uit de adresbalk.|De informatie kan verouderd zijn.|Laatst gecontroleerd {date}|Tijden bekijken|Toegang vandaag|Laatste toegang|Seizoensbad
Sommige zwembaden ontbreken mogelijk in de gefilterde resultaten.|Zo werken de filters|Een zwembad kan **bijvoorbeeld een sauna** hebben, ook als we dat niet hebben kunnen bevestigen. Verwijder een filter om meer zwembaden te zien.`,
  nb: `Finn et sted å svømme|Svømmehaller og basseng i Sverige|Søk etter navn, adresse eller område|Åpent nå|Filtre|Liste|Kart|{count} treff|{count} treff|Sortering|Navn (A–Å)|Nærmest
Åpent til {time}|Åpner {day} kl. {time}|Åpner kl. {time}|Stengt|Åpningstider ikke bekreftet|I dag|Veibeskrivelse|Innstillinger|Fjern filtre|Lukk|Fjern {filter}
Innendørs|Utendørs|Bassengtype|Alle|Bassenglengde|Vanntemperatur|Begrenset adgang|Badstue|Boblebad|Treningsrom|Gruppetrening|Tilgjengelig
Ikke tilgjengelig|Ikke publisert|Antall ikke publisert|Fasiliteter|Ingen basseng passer til filtrene.|Frakoblet. Åpentstatus er ubekreftet.|Katalog kontrollert {date}|Katalogen kunne ikke lastes.|Prøv igjen|Laster svømmehaller…|Posisjonen er utilgjengelig. Du kan søke på område.
Finner posisjonen din…|Tilbake til svømmehallene|Åpningstider|Basseng og fasiliteter|Kommende helligdager|Vanlige åpningstider|Stenger senest kl. {time}|Adgang for publikum|Driftsavvik og arrangementer|Bassengplaner|{count} publikumslan­er vist|{count} baner|Ingen offisiell plan er lenket.
Vanligvis travlere|{operator} melder om flere besøk om kvelden og i helgene.|Offisielle kilder|Kontrollert {date}|Bilder|Bildekilde|Bildet kunne ikke lastes.|Åpne original|Forrige|Neste|Trening og bestilling|Del|Lenke kopiert
Alternativ i nærheten|Språk|Automatisk|Fargemodus|Tema|System|Lys|Mørk|Østersjøen|Skifer|Sand
Installer app|Åpne Del i Safari, velg Legg til på Hjem-skjerm og Åpne som nettapp.|Åpne menyen i Chrome og velg Installer app eller Legg til på startskjermen.|Kartet er utilgjengelig. Se listen eller åpne veibeskrivelsen.|Bassengområde|Alle|Kart over svømmehaller|Kilde fra {operator}|Adgangsdetaljer|{count} basseng|Fant ikke svømmehallen.
Veibeskrivelse utilgjengelig|Dato|Svømming|Kopier lenken fra adresselinjen.|Opplysningene kan være utdaterte.|Sist kontrollert {date}|Vis tider|Adgang i dag|Siste innslipp|Sesongbasseng
Noen svømmehaller kan mangle i de filtrerte resultatene.|Slik fungerer filtrene|En svømmehall kan ha **for eksempel en badstue** selv om vi ikke har fått det bekreftet. Prøv å fjerne et filter for å se flere svømmehaller.`,
  pl: `Znajdź miejsce do pływania|Pływalnie w Szwecji|Szukaj według nazwy, adresu lub dzielnicy|Otwarte teraz|Filtry|Lista|Mapa|Wyniki: {count}|Wyniki: {count}|Sortuj|Nazwa (A–Z)|Najbliższe
Otwarte do {time}|Otwarcie {day} o {time}|Otwarcie o {time}|Zamknięte|Godziny niepotwierdzone|Dzisiaj|Trasa|Ustawienia|Wyczyść filtry|Zamknij|Usuń {filter}
Kryty|Odkryty|Rodzaj basenu|Dowolny|Długość basenu|Temperatura wody|Ograniczony dostęp|Sauna|Jacuzzi|Siłownia|Zajęcia|Dostępne
Niedostępne|Brak publikacji|Liczba nieopublikowana|Udogodnienia|Żadna pływalnia nie pasuje do filtrów.|Offline. Aktualne otwarcie jest niepotwierdzone.|Katalog sprawdzony {date}|Nie udało się wczytać katalogu.|Spróbuj ponownie|Wczytywanie pływalni…|Lokalizacja niedostępna. Możesz szukać według dzielnicy.
Ustalanie lokalizacji…|Wróć do pływalni|Godziny|Baseny i udogodnienia|Godziny w najbliższe święta|Zwykłe godziny|Zamknięcie najpóźniej o {time}|Godziny wstępu publicznego|Utrudnienia i wydarzenia|Grafiki basenów|Tory publiczne w grafiku: {count}|Tory: {count}|Brak linku do oficjalnego grafiku.
Zwykle większy ruch|{operator} odnotowuje więcej wizyt wieczorami i w weekendy.|Oficjalne źródła|Sprawdzono {date}|Zdjęcia|Źródło zdjęcia|Nie udało się wczytać zdjęcia.|Otwórz oryginał|Poprzednie|Następne|Zajęcia i rezerwacja|Udostępnij|Skopiowano link
Alternatywa w pobliżu|Język|Automatycznie|Tryb kolorów|Motyw|Systemowy|Jasny|Ciemny|Bałtyk|Łupek|Piasek
Zainstaluj aplikację|W Safari wybierz Udostępnij, Dodaj do ekranu początkowego i Otwórz jako aplikację internetową.|W Chrome otwórz menu i wybierz Zainstaluj aplikację lub Dodaj do ekranu głównego.|Mapa niedostępna. Możesz użyć listy lub otworzyć trasę.|Strefa basenowa|Wszystkie|Mapa pływalni|Źródło – {operator}|Zasady dostępu|Baseny: {count}|Nie znaleziono pływalni.
Brak trasy|Data|Pływanie|Skopiuj link z paska adresu.|Informacje mogą być nieaktualne.|Ostatnie sprawdzenie {date}|Pokaż godziny|Wstęp dzisiaj|Ostatnie wejście|Basen sezonowy
Niektóre baseny mogą nie pojawić się w wynikach po zastosowaniu filtrów.|Jak działają filtry|Na basenie może być **na przykład sauna**, nawet jeśli nie mamy potwierdzenia. Spróbuj usunąć filtr, aby zobaczyć więcej basenów.`,
  fi: `Löydä uimapaikka|Uimahallit ja altaat Ruotsissa|Hae nimellä, osoitteella tai alueella|Auki nyt|Suodattimet|Luettelo|Kartta|{count} tulosta|{count} tulos|Lajittele|Nimi (A–Ö)|Lähin
Auki klo {time} asti|Avautuu {day} klo {time}|Avautuu klo {time}|Suljettu|Aukioloaikaa ei ole vahvistettu|Tänään|Reittiohjeet|Asetukset|Tyhjennä suodattimet|Sulje|Poista {filter}
Sisällä|Ulkona|Allastyyppi|Kaikki|Altaan pituus|Veden lämpötila|Rajoitettu pääsy|Sauna|Poreallas|Kuntosali|Ryhmätunnit|Saatavilla
Ei saatavilla|Ei julkaistu|Määrää ei julkaistu|Palvelut|Yksikään uimala ei vastaa suodattimia.|Ei verkkoyhteyttä. Nykyistä aukioloa ei ole vahvistettu.|Luettelo tarkistettu {date}|Luetteloa ei voitu ladata.|Yritä uudelleen|Ladataan uimapaikkoja…|Sijainti ei ole käytettävissä. Voit hakea alueen mukaan.
Paikannetaan…|Takaisin uimapaikkoihin|Aukioloajat|Altaat ja palvelut|Tulevien pyhäpäivien aukioloajat|Tavalliset aukioloajat|Sulkeutuu viimeistään klo {time}|Yleiset sisäänpääsyajat|Häiriöt ja tapahtumat|Allasaikataulut|{count} yleisölle merkittyä rataa|{count} rataa|Virallista aikataulua ei ole linkitetty.
Yleensä vilkkaampaa|{operator} ilmoittaa kävijöitä olevan enemmän iltaisin ja viikonloppuisin.|Viralliset lähteet|Tarkistettu {date}|Kuvat|Kuvan lähde|Kuvaa ei voitu ladata.|Avaa alkuperäinen|Edellinen|Seuraava|Tunnit ja varaus|Jaa|Linkki kopioitu
Vaihtoehto lähellä|Kieli|Automaattinen|Väritila|Teema|Järjestelmä|Vaalea|Tumma|Itämeri|Liuskekivi|Hiekka
Asenna sovellus|Avaa Safarissa Jaa, valitse Lisää Koti-valikkoon ja avaa verkkosovelluksena.|Avaa Chromen valikko ja valitse Asenna sovellus tai Lisää aloitusnäyttöön.|Kartta ei ole käytettävissä. Voit avata luettelon tai reittiohjeet.|Allasalue|Kaikki|Uimapaikkojen kartta|Lähde – {operator}|Pääsyehdot|{count} allasta|Uimapaikkaa ei löytynyt.
Reittiohje ei ole käytettävissä|Päivämäärä|Uinti|Kopioi linkki osoiteriviltä.|Tiedot voivat olla vanhentuneita.|Tarkistettu viimeksi {date}|Näytä ajat|Sisäänpääsy tänään|Viimeinen sisäänpääsy|Kausiallas
Osa uimapaikoista voi puuttua suodatetuista tuloksista.|Näin suodattimet toimivat|Uimapaikassa voi olla **esimerkiksi sauna**, vaikka meillä ei olisi siitä vahvistettua tietoa. Kokeile poistaa yksi suodatin, niin voit nähdä lisää uimapaikkoja.`,
  "pt-BR": `Encontre um lugar para nadar|Piscinas na Suécia|Busque por nome, endereço ou bairro|Aberto agora|Filtros|Lista|Mapa|{count} resultados|{count} resultado|Ordenar|Nome (A–Z)|Mais perto
Aberto até {time}|Abre {day} às {time}|Abre às {time}|Fechado|Horário não confirmado|Hoje|Como chegar|Configurações|Limpar filtros|Fechar|Remover {filter}
Coberta|Ao ar livre|Tipo de piscina|Qualquer|Comprimento da piscina|Temperatura da água|Acesso restrito|Sauna|Hidromassagem|Academia|Aulas|Disponível
Indisponível|Não publicado|Quantidade não publicada|Instalações|Nenhuma piscina corresponde aos filtros.|Offline. O funcionamento atual não está confirmado.|Catálogo verificado {date}|Não foi possível carregar o catálogo.|Tentar novamente|Carregando piscinas…|Localização indisponível. Você pode buscar por bairro.
Localizando você…|Voltar às piscinas|Horários|Piscinas e instalações|Horários dos próximos feriados|Horário habitual|Fecha até {time}|Horário de entrada do público|Interrupções e eventos|Horários das piscinas|{count} raias públicas indicadas|{count} raias|Nenhum horário oficial vinculado.
Geralmente mais movimentado|{operator} registra mais visitas à noite e nos fins de semana.|Fontes oficiais|Verificado {date}|Fotos|Fonte da foto|Não foi possível carregar esta foto.|Abrir original|Anterior|Próxima|Aulas e reservas|Compartilhar|Link copiado
Alternativa próxima|Idioma|Automático|Modo de cor|Tema|Sistema|Claro|Escuro|Báltico|Ardósia|Areia
Instalar aplicativo|No Safari, abra Compartilhar, escolha Adicionar à Tela de Início e Abrir como App da Web.|No Chrome, abra o menu e escolha Instalar aplicativo ou Adicionar à tela inicial.|Mapa indisponível. Você pode usar a lista ou abrir a rota.|Área de piscinas|Todas|Mapa das piscinas|Fonte de {operator}|Condições de acesso|{count} piscinas|Piscina não encontrada.
Rota indisponível|Data|Natação|Copie o link da barra de endereços.|Os dados podem estar desatualizados.|Última verificação {date}|Ver horários|Entrada hoje|Última entrada|Piscina sazonal
Algumas piscinas podem não aparecer nos resultados filtrados.|Como funcionam os filtros|Uma piscina pode ter, **por exemplo, uma sauna**, mesmo que ainda não tenhamos confirmado essa informação. Experimente remover um filtro para ver mais piscinas.`,
  "pt-PT": `Encontre um local para nadar|Piscinas na Suécia|Pesquise por nome, morada ou bairro|Aberto agora|Filtros|Lista|Mapa|{count} resultados|{count} resultado|Ordenar|Nome (A–Z)|Mais perto
Aberto até às {time}|Abre {day} às {time}|Abre às {time}|Fechado|Horário por confirmar|Hoje|Como chegar|Definições|Limpar filtros|Fechar|Remover {filter}
Interior|Exterior|Tipo de piscina|Qualquer|Comprimento da piscina|Temperatura da água|Acesso restrito|Sauna|Jacúzi|Ginásio|Aulas|Disponível
Indisponível|Não publicado|Quantidade não publicada|Instalações|Nenhuma piscina corresponde aos filtros.|Sem ligação. A abertura atual está por confirmar.|Catálogo verificado {date}|Não foi possível carregar o catálogo.|Tentar novamente|A carregar piscinas…|Localização indisponível. Pode pesquisar por bairro.
A localizar…|Voltar às piscinas|Horários|Piscinas e instalações|Horários dos próximos feriados|Horário habitual|Fecha até às {time}|Horário de entrada do público|Perturbações e eventos|Horários das piscinas|{count} pistas públicas indicadas|{count} pistas|Nenhuma ligação a um horário oficial.
Normalmente mais movimentado|{operator} indica mais visitas à noite e aos fins de semana.|Fontes oficiais|Verificado {date}|Fotografias|Fonte da fotografia|Não foi possível carregar esta fotografia.|Abrir original|Anterior|Seguinte|Aulas e reservas|Partilhar|Ligação copiada
Alternativa próxima|Idioma|Automático|Modo de cor|Tema|Sistema|Claro|Escuro|Báltico|Ardósia|Areia
Instalar aplicação|No Safari, abra Partilhar, escolha Adicionar ao ecrã principal e Abrir como aplicação web.|No Chrome, abra o menu e escolha Instalar aplicação ou Adicionar ao ecrã principal.|Mapa indisponível. Pode consultar a lista ou abrir o percurso.|Área de piscinas|Todas|Mapa de piscinas|Fonte de {operator}|Condições de acesso|{count} piscinas|Piscina não encontrada.
Percurso indisponível|Data|Natação|Copie a ligação da barra de endereços.|As informações podem estar desatualizadas.|Última verificação {date}|Ver horários|Entrada hoje|Última entrada|Piscina sazonal
Algumas piscinas podem não aparecer nos resultados filtrados.|Como funcionam os filtros|Uma piscina pode ter, **por exemplo, uma sauna**, mesmo que não tenhamos confirmação. Experimente retirar um filtro para ver mais piscinas.`,
  "zh-TW": `尋找游泳場所|瑞典的游泳池|依名稱、地址或地區搜尋|目前開放|篩選|清單|地圖|{count} 筆結果|{count} 筆結果|排序方式|名稱順序|距離最近
開放至 {time}|{day} {time} 開放|{time} 開放|已關閉|開放時間未確認|今天|路線導航|設定|清除篩選|關閉|移除 {filter}
室內|室外|泳池類型|不限|泳池長度|水溫|入場受限|桑拿|按摩浴池|健身房|課程|有提供
未提供|未公布|數量未公布|設施|找不到符合篩選條件的泳池。|離線。目前的開放狀態未經確認。|場館資料於 {date} 查核|無法載入場館資料。|重試|正在載入泳池資料…|無法取得位置。你仍可按地區搜尋。
正在取得你的位置…|返回泳池清單|開放時間|泳池與設施|即將到來的假日開放時間|平日開放時間|最晚 {time} 關閉|公眾入場時間|營運異動與活動|泳池時程|時程顯示 {count} 條公眾泳道|{count} 條泳道|沒有官方時程連結。
通常較繁忙|{operator}表示，晚間及週末的到訪人數較多。|官方來源|查核時間 {date}|照片|照片來源|無法載入這張照片。|開啟原圖|上一張|下一張|課程與預約|分享|已複製連結
附近替代選擇|語言|自動|色彩模式|主題|系統|淺色|深色|波羅的海|板岩|沙色
安裝應用程式|在 Safari 開啟分享選單，選擇加入主畫面並開啟網頁應用程式模式。|在 Chrome 開啟選單，選擇安裝應用程式或新增至主畫面。|地圖無法使用。你仍可瀏覽清單或開啟導航。|泳池區域|全部|泳池地圖|{operator}資料來源|入場詳情|{count} 座泳池|找不到泳池。
無法提供路線|日期|游泳|請從網址列複製連結。|資料可能已過時。|最後查核 {date}|查看時段|今日入場時間|最後入場|季節性泳池
部分泳池可能不會出現在篩選結果中。|篩選功能如何運作|**以三溫暖為例**，即使我們尚未確認，泳池也可能設有這項設施。試著移除一個篩選條件，就有機會看到更多泳池。`,
};

export const translations = Object.fromEntries(Object.entries(catalogs).map(([locale, catalog]) => {
  const rows = catalog.split("\n").flatMap(line => line.split("|"));
  if (rows.length !== keys.length) throw new Error(`Incomplete translation for ${locale}: ${rows.length}/${keys.length}`);
  return [locale, Object.fromEntries(keys.map((key, index) => [key, rows[index]]))];
})) as Record<Exclude<Language, "en">, Record<Message, string>>;

const plannerKeys = ["plan", "arrival", "plannedEntry", "plannedHours", "hoursMayChange", "comingSoon", "operator", "allOperators"] as const;
const planner: Record<Exclude<Language, "en">, string> = {
  sv: "Planera ett bad|Ankomsttid|Planerad inpassering|Inpassering {day}|Öppettider kan ändras.|Öppnar snart|Drivs av|Alla aktörer",
  da: "Planlæg en svømmetur|Ankomsttid|Planlagt adgang|Adgang {day}|Åbningstider kan ændre sig.|Åbner snart|Operatør|Alle operatører",
  de: "Schwimmen planen|Ankunftszeit|Geplanter Einlass|Einlasszeiten {day}|Öffnungszeiten können sich ändern.|Eröffnet bald|Betreiber|Alle Betreiber",
  es: "Planear un baño|Hora de llegada|Entrada prevista|Horario de entrada {day}|Los horarios pueden cambiar.|Próxima apertura|Operador|Todos los operadores",
  fr: "Préparer une baignade|Heure d’arrivée|Entrée prévue|Admission {day}|Les horaires peuvent changer.|Ouverture prochaine|Exploitant|Tous les exploitants",
  is: "Skipuleggja sundferð|Komutími|Áætlaður aðgangur|Aðgangur {day}|Opnunartími getur breyst.|Opnar brátt|Rekstraraðili|Allir rekstraraðilar",
  it: "Pianifica una nuotata|Ora di arrivo|Ingresso previsto|Orari di ingresso {day}|Gli orari possono cambiare.|Prossima apertura|Gestore|Tutti i gestori",
  ja: "泳ぎに行く予定を立てる|到着時刻|入場予定|{day} の入場時間|営業時間は変更されることがあります。|近日オープン|運営者|すべての運営者",
  nl: "Plan een zwembezoek|Aankomsttijd|Geplande toegang|Toegang {day}|Openingstijden kunnen wijzigen.|Binnenkort open|Exploitant|Alle exploitanten",
  nb: "Planlegg svømming|Ankomsttid|Planlagt adgang|Adgang {day}|Åpningstidene kan endres.|Åpner snart|Operatør|Alle operatører",
  pl: "Zaplanuj pływanie|Godzina przyjścia|Zaplanowany wstęp|Wstęp {day}|Godziny otwarcia mogą się zmienić.|Wkrótce otwarcie|Operator|Wszyscy operatorzy",
  fi: "Suunnittele uinti|Saapumisaika|Suunniteltu sisäänpääsy|Sisäänpääsy {day}|Aukioloajat voivat muuttua.|Avautuu pian|Ylläpitäjä|Kaikki ylläpitäjät",
  "pt-BR": "Planejar um mergulho|Hora de chegada|Entrada prevista|Horário de entrada {day}|Os horários podem mudar.|Abre em breve|Operador|Todos os operadores",
  "pt-PT": "Planear um mergulho|Hora de chegada|Entrada prevista|Horário de entrada {day}|Os horários podem mudar.|Abre em breve|Operador|Todos os operadores",
  "zh-TW": "規劃游泳行程|抵達時間|預計入場|{day} 入場時間|開放時間可能變動。|即將開幕|營運單位|所有營運單位",
};
const directoryPickerCopy: Record<Exclude<Language, "en">, [string, string, string, string]> = {
  sv: ["Sök aktörer", "Sök län", "Sök kommuner", "Inga träffar."],
  da: ["Søg efter operatører", "Søg efter län", "Søg efter kommuner", "Ingen resultater."],
  de: ["Betreiber suchen", "Provinzen suchen", "Gemeinden suchen", "Keine Treffer."],
  es: ["Buscar operadores", "Buscar condados", "Buscar municipios", "No hay coincidencias."],
  fr: ["Rechercher des exploitants", "Rechercher des comtés", "Rechercher des communes", "Aucun résultat."],
  is: ["Leita að rekstraraðilum", "Leita að sýslum", "Leita að sveitarfélögum", "Engar niðurstöður."],
  it: ["Cerca gestori", "Cerca province", "Cerca comuni", "Nessun risultato."],
  ja: ["運営者を検索", "県を検索", "自治体を検索", "一致する項目がありません。"],
  nl: ["Zoek exploitanten", "Zoek provincies", "Zoek gemeenten", "Geen resultaten."],
  nb: ["Søk etter operatører", "Søk etter län", "Søk etter kommuner", "Ingen treff."],
  pl: ["Szukaj operatorów", "Szukaj regionów", "Szukaj gmin", "Brak wyników."],
  fi: ["Hae ylläpitäjiä", "Hae läänejä", "Hae kuntia", "Ei hakutuloksia."],
  "pt-BR": ["Buscar operadores", "Buscar condados", "Buscar municípios", "Nenhum resultado."],
  "pt-PT": ["Pesquisar operadores", "Pesquisar condados", "Pesquisar municípios", "Sem resultados."],
  "zh-TW": ["搜尋營運單位", "搜尋省", "搜尋市鎮", "找不到相符項目。"],
};
const classMessages: Record<Exclude<Language, "en">, string> = {
  sv: "Dagens pass|Visa schema och boka|Inga fler pass visas i dag.|Dagens gruppträningsschema är inte tillgängligt.",
  da: "Dagens hold|Se holdplan og book|Der er ingen flere hold på planen i dag.|Dagens holdplan er ikke tilgængelig.",
  de: "Heutige Kurse|Kursplan öffnen und buchen|Für heute sind keine weiteren Kurse aufgeführt.|Der heutige Kursplan ist nicht verfügbar.",
  es: "Clases de hoy|Ver horario y reservar|No quedan más clases programadas hoy.|El horario de clases de hoy no está disponible.",
  fr: "Cours d’aujourd’hui|Voir le planning et réserver|Aucun autre cours n’est prévu aujourd’hui.|Le planning des cours du jour est indisponible.",
  is: "Tímar í dag|Sjá tímaáætlun og bóka|Engir fleiri tímar eru skráðir í dag.|Tímaáætlun dagsins er ekki tiltæk.",
  it: "Corsi di oggi|Vedi gli orari e prenota|Non sono indicati altri corsi per oggi.|Gli orari dei corsi di oggi non sono disponibili.",
  ja: "今日のクラス|スケジュールを確認・予約|本日の残りのクラスは掲載されていません。|今日のクラスのスケジュールを確認できません。",
  nl: "Lessen van vandaag|Bekijk het rooster en boek|Er staan vandaag geen lessen meer op het rooster.|Het lesrooster van vandaag is niet beschikbaar.",
  nb: "Dagens gruppetimer|Se timeplanen og bestill|Ingen flere timer er oppført i dag.|Dagens timeplan er ikke tilgjengelig.",
  pl: "Dzisiejsze zajęcia|Zobacz grafik i zarezerwuj|Na dziś nie ma już innych zajęć w grafiku.|Dzisiejszy grafik jest niedostępny.",
  fi: "Tämän päivän tunnit|Katso aikataulu ja varaa|Tälle päivälle ei ole enää tunteja listalla.|Tämän päivän tuntiaikataulu ei ole saatavilla.",
  "pt-BR": "Aulas de hoje|Ver horários e reservar|Não há mais aulas listadas para hoje.|A programação de hoje está indisponível.",
  "pt-PT": "Aulas de hoje|Ver horários e reservar|Não há mais aulas indicadas para hoje.|O horário de aulas de hoje não está disponível.",
  "zh-TW": "今日課程|查看時程並預約|今天已無其他課程列出。|目前無法查看今日課程時程。",
};

export const plannerTranslations = Object.fromEntries(Object.entries(planner).map(([locale, catalog]) => {
  const values = catalog.split("|");
  const [searchOperators, searchCounties, searchMunicipalities, noPickerMatches] = directoryPickerCopy[locale as Exclude<Language, "en">];
  const [todayClasses, viewClassSchedule, noClassesToday, classesUnconfirmed] = classMessages[locale as Exclude<Language, "en">].split("|");
  if (values.length !== plannerKeys.length) throw new Error(`Incomplete planner translation for ${locale}`);
  const extra = ({
    sv: "Officiell webbplats|Inför besöket|Hitta ett annat öppet bad",
    da: "Officielt websted|Før besøget|Find et andet åbent bassin",
    de: "Offizielle Website|Vor dem Besuch|Ein anderes geöffnetes Bad finden",
    es: "Sitio web oficial|Antes de ir|Buscar otra piscina abierta",
    fr: "Site officiel|Avant votre visite|Trouver une autre piscine ouverte",
    is: "Opinber vefsíða|Fyrir heimsóknina|Finna aðra opna sundlaug",
    it: "Sito ufficiale|Prima della visita|Trova un’altra piscina aperta",
    ja: "公式ウェブサイト|訪問前に|営業中の別のプールを探す",
    nl: "Officiële website|Voor je bezoek|Zoek een ander open zwembad",
    nb: "Offisielt nettsted|Før besøket|Finn et annet åpent basseng",
    pl: "Oficjalna strona|Przed wizytą|Znajdź inną otwartą pływalnię",
    fi: "Virallinen verkkosivusto|Ennen käyntiä|Etsi toinen avoin uimapaikka",
    "pt-BR": "Site oficial|Antes da visita|Encontre outra piscina aberta",
    "pt-PT": "Site oficial|Antes da visita|Encontre outra piscina aberta",
    "zh-TW": "官方網站|出發前|尋找其他開放的泳池",
  } as Record<string, string>)[locale].split("|");
  const [contact, phone, email] = ({
    sv: "Kontakt|Telefon|E-post", da: "Kontakt|Telefon|E-mail", de: "Kontakt|Telefon|E-Mail", es: "Contacto|Teléfono|Correo electrónico",
    fr: "Contact|Téléphone|Courriel", is: "Samskipti|Sími|Netfang", it: "Contatti|Telefono|Email", ja: "お問い合わせ|電話|メール",
    nl: "Contact|Telefoon|E-mail", nb: "Kontakt|Telefon|E-post", pl: "Kontakt|Telefon|E-mail", fi: "Yhteystiedot|Puhelin|Sähköposti",
    "pt-BR": "Contato|Telefone|E-mail", "pt-PT": "Contactos|Telefone|E-mail", "zh-TW": "聯絡方式|電話|電子郵件",
  } as Record<string, string>)[locale].split("|");
  const [availability, straightDistance, planIntro] = ({
    sv: "Öppna först|Avstånden mäts fågelvägen.|Välj när du vill komma för att hitta bad som släpper in besökare då.",
    da: "Åbne først|Afstande måles i luftlinje.|Vælg, hvornår du vil ankomme, og find bassiner med adgang på det tidspunkt.",
    de: "Geöffnete zuerst|Die Entfernungen sind Luftlinien.|Wähle deine Ankunftszeit, um Bäder mit Einlass zu dieser Zeit zu finden.",
    es: "Abiertas primero|Las distancias se miden en línea recta.|Elige cuándo quieres llegar para ver qué piscinas admiten bañistas a esa hora.",
    fr: "Piscines ouvertes d’abord|Les distances sont mesurées à vol d’oiseau.|Choisissez votre heure d’arrivée pour trouver les piscines qui accueillent le public à cette heure-là.",
    is: "Opnar laugar fyrst|Vegalengdir eru mældar í beinni línu.|Veldu hvenær þú vilt mæta til að finna laugar sem taka á móti gestum á þeim tíma.",
    it: "Prima le piscine aperte|Le distanze sono misurate in linea d’aria.|Scegli quando vuoi arrivare per trovare le piscine che consentono l’ingresso a quell’ora.",
    ja: "営業中を優先|距離は直線距離です。|到着日時を選ぶと、その時間に一般入場できるプールが見つかります。",
    nl: "Open zwembaden eerst|Afstanden worden hemelsbreed gemeten.|Kies wanneer je wilt aankomen om zwembaden te vinden waar je dan naar binnen kunt.",
    nb: "Åpne først|Avstandene måles i luftlinje.|Velg når du vil komme, så finner du bassenger som slipper inn badende på det tidspunktet.",
    pl: "Otwarte najpierw|Odległości są mierzone w linii prostej.|Wybierz godzinę przyjścia, aby znaleźć pływalnie, które wtedy wpuszczają gości.",
    fi: "Avoinna olevat ensin|Etäisyydet mitataan linnuntietä.|Valitse saapumisaika, niin näet, mihin altaisiin pääsee uimaan silloin.",
    "pt-BR": "Abertas primeiro|As distâncias são medidas em linha reta.|Escolha quando quer chegar para encontrar piscinas que recebem banhistas nesse horário.",
    "pt-PT": "Abertas primeiro|As distâncias são medidas em linha reta.|Escolha a hora a que quer chegar para encontrar piscinas que permitem a entrada a essa hora.",
    "zh-TW": "開放中的泳池優先|距離以直線計算。|選擇抵達時間，查看當時開放公眾入場的泳池。",
  } as Record<string, string>)[locale].split("|");
  const opensIn = ({
    sv: "Öppnar om {duration}", da: "Åbner om {duration}", de: "Öffnet in {duration}", es: "Abre en {duration}",
    fr: "Ouvre dans {duration}", is: "Opnar eftir {duration}", it: "Apre tra {duration}", ja: "{duration}後に開館",
    nl: "Opent over {duration}", nb: "Åpner om {duration}", pl: "Otwarcie za {duration}", fi: "Aukeaa {duration} kuluttua",
    "pt-BR": "Abre em {duration}", "pt-PT": "Abre em {duration}", "zh-TW": "{duration}後開放",
  } as Record<string, string>)[locale];
  const opensTomorrow = ({
    sv: "Öppnar imorgon kl. {time}", da: "Åbner i morgen kl. {time}", de: "Öffnet morgen um {time} Uhr", es: "Abre mañana a las {time}",
    fr: "Ouvre demain à {time}", is: "Opnar á morgun kl. {time}", it: "Apre domani alle {time}", ja: "明日{time}に開館",
    nl: "Opent morgen om {time}", nb: "Åpner i morgen kl. {time}", pl: "Otwarcie jutro o {time}", fi: "Aukeaa huomenna klo {time}",
    "pt-BR": "Abre amanhã às {time}", "pt-PT": "Abre amanhã às {time}", "zh-TW": "明天 {time} 開放",
  } as Record<string, string>)[locale];
  const openWindow = ({
    sv: "Inpassering · {hours}", da: "Adgang · {hours}", de: "Einlass · {hours}", es: "Entrada · {hours}",
    fr: "Entrée · {hours}", is: "Aðgangur · {hours}", it: "Ingresso · {hours}", ja: "入場 · {hours}",
    nl: "Toegang · {hours}", nb: "Innslipp · {hours}", pl: "Wejście · {hours}", fi: "Sisäänpääsy · {hours}",
    "pt-BR": "Entrada · {hours}", "pt-PT": "Entrada · {hours}", "zh-TW": "入場 · {hours}",
  } as Record<string, string>)[locale];
  const lastEntryAt = ({
    sv: "Sista inpassering kl. {time}", da: "Sidste adgang kl. {time}", de: "Letzter Einlass um {time}",
    es: "Última entrada a las {time}", fr: "Dernière entrée à {time}", is: "Síðasti aðgangur kl. {time}",
    it: "Ultimo ingresso alle {time}", ja: "最終入場 {time}", nl: "Laatste toegang om {time}",
    nb: "Siste innslipp kl. {time}", pl: "Ostatnie wejście o {time}", fi: "Viimeinen sisäänpääsy klo {time}",
    "pt-BR": "Última entrada às {time}", "pt-PT": "Última entrada às {time}", "zh-TW": "最晚入場 {time}",
  } as Record<string, string>)[locale];
  const laterToday = ({
    sv: "Senare i dag", da: "Senere i dag", de: "Später heute", es: "Más tarde hoy", fr: "Plus tard aujourd’hui",
    is: "Síðar í dag", it: "Più tardi oggi", ja: "今日このあと", nl: "Later vandaag", nb: "Senere i dag",
    pl: "Później dzisiaj", fi: "Myöhemmin tänään", "pt-BR": "Mais tarde hoje", "pt-PT": "Mais tarde hoje", "zh-TW": "今天稍後",
  } as Record<string, string>)[locale];
  const compactList = ({
    sv: "Kompakt lista", da: "Kompakt liste", de: "Kompakte Liste", es: "Lista compacta", fr: "Liste compacte",
    is: "Þéttur listi", it: "Elenco compatto", ja: "コンパクト表示", nl: "Compacte lijst", nb: "Kompakt liste",
    pl: "Lista kompaktowa", fi: "Tiivis lista", "pt-BR": "Lista compacta", "pt-PT": "Lista compacta", "zh-TW": "精簡清單",
  } as Record<string, string>)[locale];
  const driving = ({
    sv: "Bil", da: "Bil", de: "Mit dem Auto", es: "En coche", fr: "En voiture", is: "Akandi", it: "In auto", ja: "車",
    nl: "Met de auto", nb: "Med bil", pl: "Samochodem", fi: "Autolla", "pt-BR": "De carro", "pt-PT": "De carro", "zh-TW": "開車",
  } as Record<string, string>)[locale];
  const cycling = ({
    sv: "Cykel", da: "På cykel", de: "Mit dem Fahrrad", es: "En bicicleta", fr: "À vélo", is: "Hjólandi", it: "In bicicletta", ja: "自転車",
    nl: "Met de fiets", nb: "På sykkel", pl: "Rowerem", fi: "Pyörällä", "pt-BR": "De bicicleta", "pt-PT": "De bicicleta", "zh-TW": "騎單車",
  } as Record<string, string>)[locale];
  const [updateReady, updateNow, updateLater, updateHint, checkUpdates, updateChecking, updateCurrent, updateOffline, updateFailed] = ({
    sv: "En uppdatering är klar|Uppdatera nu|Senare|Dina inställningar finns kvar.|Sök efter uppdateringar|Söker efter uppdateringar…|Du har den senaste versionen|Anslut för att söka efter uppdateringar.|Det gick inte att söka efter uppdateringar. Försök igen.",
    da: "En opdatering er klar|Opdater nu|Senere|Dine indstillinger gemmes.|Søg efter opdateringer|Søger efter opdateringer…|Du har den nyeste version|Opret forbindelse for at søge efter opdateringer.|Kunne ikke søge efter opdateringer. Prøv igen.",
    de: "Ein Update ist bereit|Jetzt aktualisieren|Später|Deine Einstellungen bleiben gespeichert.|Nach Updates suchen|Suche nach Updates…|Du bist auf dem neuesten Stand|Verbinde dich, um nach Updates zu suchen.|Updates konnten nicht geprüft werden. Versuche es erneut.",
    es: "Hay una actualización lista|Actualizar ahora|Más tarde|Se conservarán tus preferencias.|Buscar actualizaciones|Buscando actualizaciones…|Tienes la versión más reciente|Conéctate para buscar actualizaciones.|No se pudieron buscar actualizaciones. Inténtalo de nuevo.",
    fr: "Une mise à jour est prête|Mettre à jour maintenant|Plus tard|Vos préférences seront conservées.|Rechercher des mises à jour|Recherche de mises à jour…|Vous êtes à jour|Connectez-vous pour rechercher des mises à jour.|La recherche a échoué. Réessayez.",
    is: "Uppfærsla er tilbúin|Uppfæra núna|Síðar|Stillingarnar þínar varðveitast.|Leita að uppfærslum|Leita að uppfærslum…|Þú ert með nýjustu útgáfuna|Tengstu til að leita að uppfærslum.|Ekki tókst að leita að uppfærslum. Reyndu aftur.",
    it: "È pronto un aggiornamento|Aggiorna ora|Più tardi|Le preferenze verranno conservate.|Cerca aggiornamenti|Ricerca aggiornamenti…|Hai la versione più recente|Connettiti per cercare aggiornamenti.|Impossibile cercare aggiornamenti. Riprova.",
    ja: "アップデートの準備ができました|今すぐ更新|あとで|設定は保存されたままです。|更新を確認|更新を確認しています…|最新バージョンです|更新を確認するには接続してください。|更新を確認できませんでした。もう一度お試しください。",
    nl: "Er staat een update klaar|Nu bijwerken|Later|Je voorkeuren blijven opgeslagen.|Controleren op updates|Zoeken naar updates…|Je hebt de nieuwste versie|Maak verbinding om op updates te controleren.|Controleren op updates is mislukt. Probeer het opnieuw.",
    nb: "En oppdatering er klar|Oppdater nå|Senere|Innstillingene dine beholdes.|Se etter oppdateringer|Ser etter oppdateringer…|Du har den nyeste versjonen|Koble til for å se etter oppdateringer.|Kunne ikke se etter oppdateringer. Prøv igjen.",
    pl: "Aktualizacja jest gotowa|Zaktualizuj teraz|Później|Twoje ustawienia zostaną zachowane.|Sprawdź aktualizacje|Sprawdzanie aktualizacji…|Masz najnowszą wersję|Połącz się, aby sprawdzić aktualizacje.|Nie udało się sprawdzić aktualizacji. Spróbuj ponownie.",
    fi: "Päivitys on valmis|Päivitä nyt|Myöhemmin|Asetuksesi säilyvät.|Tarkista päivitykset|Tarkistetaan päivityksiä…|Käytössäsi on uusin versio|Muodosta yhteys tarkistaaksesi päivitykset.|Päivitysten tarkistus epäonnistui. Yritä uudelleen.",
    "pt-BR": "Uma atualização está pronta|Atualizar agora|Mais tarde|Suas preferências serão mantidas.|Verificar atualizações|Verificando atualizações…|Você está na versão mais recente|Conecte-se para verificar atualizações.|Não foi possível verificar atualizações. Tente novamente.",
    "pt-PT": "Está disponível uma atualização|Atualizar agora|Mais tarde|As suas preferências serão mantidas.|Procurar atualizações|A procurar atualizações…|Tem a versão mais recente|Ligue-se para procurar atualizações.|Não foi possível procurar atualizações. Tente novamente.",
    "zh-TW": "更新已準備就緒|立即更新|稍後|你的偏好設定將會保留。|檢查更新|正在檢查更新…|目前已是最新版本|連上網路以檢查更新。|無法檢查更新，請再試一次。",
  } as Record<string, string>)[locale].split("|");
  const [updateInstalling, updateApplyFailed] = ({
    sv: "Installerar uppdateringen…|Det gick inte att installera uppdateringen. Försök igen eller ladda om sidan.",
    da: "Installerer opdateringen…|Kunne ikke installere opdateringen. Prøv igen, eller genindlæs siden.",
    de: "Das Update wird installiert…|Das Update konnte nicht installiert werden. Versuche es erneut oder lade die Seite neu.",
    es: "Instalando la actualización…|No se pudo instalar la actualización. Inténtalo de nuevo o recarga la página.",
    fr: "Installation de la mise à jour…|Impossible d’installer la mise à jour. Réessayez ou rechargez la page.",
    is: "Set upp uppfærsluna…|Ekki tókst að setja upp uppfærsluna. Reyndu aftur eða endurhladdu síðuna.",
    it: "Installazione dell’aggiornamento…|Impossibile installare l’aggiornamento. Riprova o ricarica la pagina.",
    ja: "アップデートを適用しています…|アップデートを適用できませんでした。もう一度試すか、ページを再読み込みしてください。",
    nl: "Update installeren…|De update kon niet worden geïnstalleerd. Probeer het opnieuw of laad de pagina opnieuw.",
    nb: "Installerer oppdateringen…|Kunne ikke installere oppdateringen. Prøv igjen eller last inn siden på nytt.",
    pl: "Instalowanie aktualizacji…|Nie udało się zainstalować aktualizacji. Spróbuj ponownie lub odśwież stronę.",
    fi: "Asennetaan päivitystä…|Päivityksen asennus epäonnistui. Yritä uudelleen tai lataa sivu uudelleen.",
    "pt-BR": "Instalando a atualização…|Não foi possível instalar a atualização. Tente novamente ou recarregue a página.",
    "pt-PT": "A instalar a atualização…|Não foi possível instalar a atualização. Tente novamente ou recarregue a página.",
    "zh-TW": "正在安裝更新…|無法安裝更新。請再試一次，或重新載入頁面。",
  } as Record<string, string>)[locale].split("|");
  const [lastEntryIn, moreAmenities, travelMode, routeDefault, walking, transit] = ({
    sv: "Sista inpassering om {duration}|+{count} till|Färdsätt|Kartappens standard|Till fots|Kollektivtrafik",
    da: "Sidste indgang om {duration}|+{count} mere|Transportform|Kortappens standard|Til fods|Offentlig transport",
    de: "Letzter Einlass in {duration}|+{count} weitere|Verkehrsmittel|Kartenstandard|Zu Fuß|Öffentliche Verkehrsmittel",
    es: "Última entrada en {duration}|+{count} más|Medio de transporte|Predeterminado del mapa|A pie|Transporte público",
    fr: "Dernière entrée dans {duration}|+{count} de plus|Mode de déplacement|Par défaut dans Plans|À pied|Transports en commun",
    is: "Síðasti aðgangur eftir {duration}|+{count} í viðbót|Ferðamáti|Sjálfgefið í korti|Gangandi|Almenningssamgöngur",
    it: "Ultimo ingresso tra {duration}|+{count} altri|Mezzo di trasporto|Predefinito della mappa|A piedi|Trasporto pubblico",
    ja: "最終入場まで{duration}|ほか{count}件|移動手段|地図アプリの既定|徒歩|公共交通機関",
    nl: "Laatste toegang over {duration}|+{count} meer|Vervoer|Standaard van de kaart|Te voet|Openbaar vervoer",
    nb: "Siste innslipp om {duration}|+{count} til|Reisemåte|Kartappens standard|Til fots|Kollektivtransport",
    pl: "Ostatnie wejście za {duration}|+{count} więcej|Środek transportu|Domyślny w mapach|Pieszo|Transport publiczny",
    fi: "Viimeinen sisäänpääsy {duration} kuluttua|+{count} lisää|Kulkutapa|Karttasovelluksen oletus|Kävellen|Joukkoliikenne",
    "pt-BR": "Última entrada em {duration}|+{count} a mais|Modo de transporte|Padrão do mapa|A pé|Transporte público",
    "pt-PT": "Última entrada em {duration}|+{count} mais|Modo de transporte|Predefinição do mapa|A pé|Transportes públicos",
    "zh-TW": "距最後入場還有{duration}|另有 {count} 項|交通方式|地圖預設|步行|大眾運輸",
  } as Record<string, string>)[locale].split("|");
  const nearbyPools = ({
    sv: "Andra bad i närheten",
    da: "Andre svømmebade i nærheden",
    de: "Weitere Schwimmbäder in der Nähe",
    es: "Otras piscinas cercanas",
    fr: "Autres piscines à proximité",
    is: "Aðrar sundlaugar í nágrenninu",
    it: "Altre piscine nelle vicinanze",
    ja: "近くのほかのプール",
    nl: "Andere zwembaden in de buurt",
    nb: "Andre svømmebasseng i nærheten",
    pl: "Inne baseny w pobliżu",
    fi: "Muita lähialueen uimapaikkoja",
    "pt-BR": "Outras piscinas próximas",
    "pt-PT": "Outras piscinas nas proximidades",
    "zh-TW": "附近其他游泳池",
  } as Record<string, string>)[locale];
  const [divingTower, cafe, accessible, relaxArea] = ({
    sv: "Hopptorn|Café|Tillgänglighetsanpassad|Relaxavdelning",
    da: "Udspringstårn|Café|Tilgængelighedstiltag|Afslapningsområde",
    de: "Sprungturm|Café|Barrierefreie Ausstattung|Ruhebereich",
    es: "Torre de saltos|Cafetería|Adaptaciones de accesibilidad|Zona de relajación",
    fr: "Tour de plongeon|Café|Aménagements d’accessibilité|Espace détente",
    is: "Stökkturn|Kaffihús|Aðgengisaðlögun|Slökunarsvæði",
    it: "Torre per i tuffi|Caffetteria|Adattamenti per l’accessibilità|Area relax",
    ja: "飛び込み台|カフェ|バリアフリー設備|リラクゼーションエリア",
    nl: "Duiktoren|Café|Toegankelijkheidsvoorzieningen|Ontspanningsruimte",
    nb: "Stupetårn|Kafé|Tilgjengelighetstiltak|Avslapningsområde",
    pl: "Wieża do skoków|Kawiarnia|Udogodnienia dostępności|Strefa relaksu",
    fi: "Hyppytorni|Kahvila|Esteettömyysratkaisuja|Rentoutumisalue",
    "pt-BR": "Torre de saltos|Cafeteria|Adaptações de acessibilidade|Área de relaxamento",
    "pt-PT": "Torre de saltos|Cafetaria|Adaptações de acessibilidade|Zona de relaxamento",
    "zh-TW": "跳水塔|咖啡廳|無障礙設施|休憩區",
  } as Record<string, string>)[locale].split("|");
  const [filteredResults, otherPools, jumpToResults, matchesInFavorites, matchesFilters] = ({
    sv: "Filtrerade resultat|Övriga bad|Gå till resultaten|Alla träffar visas under Favoriter.|Matchar filtren",
    da: "Filtrerede resultater|Andre svømmebade|Gå til resultaterne|Alle resultater vises under Favoritter.|Matcher filtrene",
    de: "Gefilterte Ergebnisse|Weitere Schwimmbäder|Zu den Ergebnissen|Alle Treffer stehen unter Favoriten.|Entspricht den Filtern",
    es: "Resultados filtrados|Otras piscinas|Ir a los resultados|Todos los resultados aparecen en Favoritos.|Coincide con los filtros",
    fr: "Résultats filtrés|Autres piscines|Aller aux résultats|Tous les résultats figurent dans les favoris.|Correspond aux filtres",
    is: "Síaðar niðurstöður|Aðrar sundlaugar|Fara í niðurstöður|Allar niðurstöður birtast í eftirlætum.|Passar við síurnar",
    it: "Risultati filtrati|Altre piscine|Vai ai risultati|Tutti i risultati sono nei Preferiti.|Corrisponde ai filtri",
    ja: "絞り込み結果|ほかのプール|結果へ移動|一致したプールはすべてお気に入りに表示されています。|絞り込み条件に一致",
    nl: "Gefilterde resultaten|Andere zwembaden|Naar de resultaten|Alle resultaten staan bij Favorieten.|Voldoet aan de filters",
    nb: "Filtrerte resultater|Andre svømmebasseng|Gå til resultatene|Alle treff vises under Favoritter.|Samsvarer med filtrene",
    pl: "Wyniki filtrowania|Inne baseny|Przejdź do wyników|Wszystkie wyniki są widoczne w Ulubionych.|Spełnia kryteria filtrów",
    fi: "Suodatetut tulokset|Muut uimapaikat|Siirry tuloksiin|Kaikki osumat näkyvät suosikeissa.|Vastaa suodattimia",
    "pt-BR": "Resultados filtrados|Outras piscinas|Ir para os resultados|Todos os resultados aparecem em Favoritos.|Corresponde aos filtros",
    "pt-PT": "Resultados filtrados|Outras piscinas|Ir para os resultados|Todos os resultados estão nos Favoritos.|Corresponde aos filtros",
    "zh-TW": "篩選結果|其他游泳池|前往結果|所有符合的地點都顯示在收藏中。|符合篩選條件",
  } as Record<string, string>)[locale].split("|");
  const [mapLocate, mapLocationUnavailable] = ({
    sv: "Visa min position|Positionen är inte tillgänglig. Kontrollera webbläsarens platsbehörighet.",
    da: "Vis min placering|Placeringen er ikke tilgængelig. Kontrollér browserens placeringstilladelser.",
    de: "Meinen Standort anzeigen|Standort nicht verfügbar. Prüfe die Standortberechtigungen im Browser.",
    es: "Mostrar mi ubicación|La ubicación no está disponible. Comprueba los permisos de ubicación del navegador.",
    fr: "Afficher ma position|Position indisponible. Vérifiez les autorisations de localisation du navigateur.",
    is: "Sýna staðsetningu mína|Staðsetning er ekki tiltæk. Athugaðu staðsetningarheimildir vafrans.",
    it: "Mostra la mia posizione|Posizione non disponibile. Controlla i permessi di localizzazione del browser.",
    ja: "現在地を表示|現在地を取得できません。ブラウザーの位置情報の許可設定を確認してください。",
    nl: "Mijn locatie tonen|Locatie is niet beschikbaar. Controleer de locatiemachtigingen van je browser.",
    nb: "Vis posisjonen min|Posisjonen er ikke tilgjengelig. Sjekk nettleserens posisjonstillatelser.",
    pl: "Pokaż moją lokalizację|Lokalizacja jest niedostępna. Sprawdź uprawnienia lokalizacji w przeglądarce.",
    fi: "Näytä sijaintini|Sijainti ei ole saatavilla. Tarkista selaimen sijaintiluvat.",
    "pt-BR": "Mostrar minha localização|A localização está indisponível. Verifique as permissões de localização do navegador.",
    "pt-PT": "Mostrar a minha localização|A localização não está disponível. Verifique as permissões de localização do navegador.",
    "zh-TW": "顯示我的位置|無法取得位置。請檢查瀏覽器的位置權限。",
  } as Record<string, string>)[locale].split("|");
  const mapNoPins = ({
    sv: "Inga av träffarna kan visas på kartan. Se listan för mer information.",
    da: "Ingen af resultaterne kan vises på kortet. Se listen for flere oplysninger.",
    de: "Keines der Ergebnisse kann auf der Karte angezeigt werden. Details stehen in der Liste.",
    es: "Ningún resultado se puede mostrar en el mapa. Consulta la lista para ver los detalles.",
    fr: "Aucun de ces résultats ne peut être affiché sur la carte. Consultez la liste pour les détails.",
    is: "Enga af niðurstöðunum er hægt að sýna á kortinu. Sjá nánar á listanum.",
    it: "Nessun risultato può essere mostrato sulla mappa. Consulta l’elenco per i dettagli.",
    ja: "検索結果を地図に表示できません。詳細は一覧をご覧ください。",
    nl: "Geen van de resultaten kan op de kaart worden getoond. Bekijk de lijst voor details.",
    nb: "Ingen av resultatene kan vises på kartet. Se listen for mer informasjon.",
    pl: "Żadnego wyniku nie można wyświetlić na mapie. Szczegóły znajdziesz na liście.",
    fi: "Yhtään tulosta ei voi näyttää kartalla. Katso tiedot luettelosta.",
    "pt-BR": "Nenhum resultado pode ser exibido no mapa. Consulte a lista para ver os detalhes.",
    "pt-PT": "Nenhum resultado pode ser apresentado no mapa. Consulte a lista para ver os detalhes.",
    "zh-TW": "這些搜尋結果無法在地圖上顯示。請查看清單以了解詳情。",
  } as Record<string, string>)[locale];
  return [locale, { ...Object.fromEntries(plannerKeys.map((key, index) => [key, values[index]])), nearbyPools,
    mapLocate, mapLocationUnavailable, mapNoPins,
    filteredResults, otherPools, jumpToResults, matchesInFavorites, matchesFilters,
    divingTower, cafe, accessible, relaxArea,
    spa: ({ is: "Heilsulind", ja: "スパ", "zh-TW": "水療" } as Record<string, string>)[locale] ?? "Spa",
    website: extra[0], beforeYouGo: extra[1], findAlternative: extra[2], contact, phone, email, availability, straightDistance, planIntro, opensIn, opensTomorrow, openWindow, laterToday, compactList,
    lastEntryIn, lastEntryAt, moreAmenities, travelMode, routeDefault, driving, walking, transit, cycling,
    todayClasses, viewClassSchedule, noClassesToday, classesUnconfirmed, searchOperators, searchCounties, searchMunicipalities, noPickerMatches,
    updateReady, updateNow, updateLater, updateHint, checkUpdates, updateChecking, updateCurrent, updateOffline, updateFailed, updateInstalling, updateApplyFailed }];
})) as Record<Exclude<Language, "en">, Partial<Record<Message, string>>>;
