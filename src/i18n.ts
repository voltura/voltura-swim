import { placesThemeNames } from "./appearance.ts";
import { preferenceTranslations } from "./preference-translations.ts";
import { marketTranslations } from "./market-translations.ts";
import { favoriteTranslations, geographyTranslations, openingFilterTranslations, placesThemeTranslations, plannerTranslations, reportTranslations, translations } from "./translations.ts";

export const english = {
  heading: "Find a place to swim", intro: "Swimming pools in Sweden",
  chooseMarket: "Choose a country or region", changeMarket: "Change country or region. Current catalogue: {market}",
  useLocation: "Use my location", findingLocation: "Finding your location…",
  marketLocationUnavailable: "Location is unavailable. Choose a catalogue below.",
  marketSuggestionFailed: "Couldn’t suggest a catalogue. Choose one below.",
  suggestedMarket: "Suggested", marketSuggested: "{market} is suggested. Select it below to continue.",
  pilotCatalogue: "Pilot catalogue. Coverage review is in progress.", pilotReportsUnavailable: "Reports are unavailable in the pilot catalogue.",
  region: "Region", browseRegions: "Browse by region", allRegions: "All regions", searchRegions: "Search regions",
  noPoolsInRegion: "No pools are listed for this region yet.",
  coverageReviewed: "Reviewed", coverageNoEligiblePool: "Reviewed · no eligible pool found",
  coverageInReview: "Review in progress", coverageUnreviewed: "Not reviewed", coverageSources: "Sources checked",
  search: "Search by name, address or district", clearSearch: "Clear search", openNow: "Open now", filters: "Filters",
  openingFilter: "Open", bothOpenAndClosed: "Both open & closed", openingWithin: "Opening within {duration}",
  openingFilterHint: "Time windows include pools already open.",
  filterNote: "Some pools may be missing from filtered results.", filterHelpTitle: "How filters work",
  filterHelpBody: "A pool may have, **for example, a sauna** even if we haven’t confirmed it. Try removing a filter to see more pools.",
  list: "List", map: "Map", results: "{count} results", oneResult: "{count} result",
  compactList: "Compact list", fullscreenMap: "Open fullscreen map", exitFullscreenMap: "Exit fullscreen map",
  filteredResults: "Filtered results", otherPools: "Other pools", jumpToResults: "Jump to results",
  matchesInFavorites: "All matches are shown in Favorites.", matchesFilters: "Matches filters",
  favorites: "Favorites", favoritePool: "Favorite {name}", favoriteAdd: "Add to favorites",
  favoriteRemove: "Remove from favorites", favoriteAdded: "Added to favorites", favoriteRemoved: "Removed from favorites",
  reorderFavorite: "Move {name}", favoriteReorderHint: "Drag or use the up and down arrow keys.", favoriteMoved: "Favorite moved.",
  sort: "Sort by", name: "Name (A–Z)", sortCount: "Count (most to fewest)", nearest: "Nearest",
  nearestOpen: "Nearest + Open 1st", popular: "Popularity",
  ratePool: "Rate this place", rateStars: "Rate {stars} out of 5", ratingSummary: "{average}/5 · Votes: {count}",
  ratingNone: "No ratings yet", ratingRemove: "Remove my rating", ratingSaved: "Rating saved",
  ratingRemoved: "Rating removed", ratingFailed: "Could not save your rating. Try again.",
  ratingsUnavailable: "Ratings are temporarily unavailable.", ratingsLoading: "Loading ratings…",
  availability: "Open first", straightDistance: "Distances are measured in a straight line.",
  openUntil: "Open until {time}", opensAt: "Opens {day} at {time}", opensToday: "Opens at {time}",
  opensTomorrow: "Opens tomorrow at {time}",
  swimFrom: "Swimming from {time}",
  openWindow: "Entry · {hours}",
  laterToday: "Later today",
  opensIn: "Opens in {duration}",
  lastEntryIn: "Last entry in {duration}", lastEntryAt: "Last entry at {time}", moreAmenities: "+{count} more",
  closed: "Closed", unconfirmed: "Hours not verified", bookingRequired: "Booking required", today: "Today", directions: "Directions",
  swimAccess: "Swimming access", withoutMembership: "No membership needed", memberSwimming: "Member swimming",
  swimBooking: "Booking", hideBookingOnly: "Hide booking-only",
  travelMode: "Travel mode", routeDefault: "Maps default", driving: "Driving", walking: "Walking", transit: "Public transport", cycling: "Cycling",
  settings: "Settings", clear: "Clear filters", close: "Close", remove: "Remove {filter}",
  indoor: "Indoor", outdoor: "Outdoor", mixed: "Indoor and outdoor", environment: "Pool setting", any: "Any",
  length: "Pool length", poolWidth: "Width", poolDepth: "Depth", temperature: "Water temperature", limited: "Restricted access",
  sauna: "Sauna", hotTub: "Hot tub", gym: "Gym", classes: "Classes", babysim: "Baby swimming", present: "Available",
  divingTower: "Diving tower", cafe: "Café", accessible: "Accessibility adaptations", relaxArea: "Relaxation area",
  spa: "Spa",
  absent: "Unavailable", unpublished: "Unpublished", countUnpublished: "Count unpublished",
  amenity: "Amenities", facilityAmenities: "Facility amenities", noResults: "No swimming pools match these filters.",
  noPoolListing: "No pools are listed for this search.", editFilters: "Edit filters",
  trySwimTime: "Try {day} at {time}", widenSearchRadius: "Search within {radius}",
  reviewUnconfirmedHours: "Check opening hours with the pools", officialHours: "Official hours",
  offline: "Offline. Live availability is not available.", updated: "Catalogue checked {date}",
  failed: "The catalogue could not be loaded.", retry: "Try again", loading: "Loading swimming pools…",
  locationFailed: "Location is unavailable. You can still search by district.", locating: "Finding your location…",
  back: "Back to pools", hours: "Hours", pools: "Pools & amenities", holiday: "Upcoming holiday hours",
  regular: "Regular hours", cap: "Closes by {time}", publicHours: "Public entry hours",
  notices: "Disruptions & events", otherNotices: "Upcoming events & other notices", schedule: "Pool schedules", publicLanes: "{count} public lanes shown",
  lanes: "{count} lanes", schedulesMissing: "No official schedule is linked.",
  peak: "Usually busier", peakText: "{operator} reports more visits on evenings and weekends.",
  sources: "Official sources", checked: "Checked {date}", photos: "Photos", photoBy: "Photo source",
  sourceOriginal: "Show original text",
  sourceTranslation: "Some operator text is translated automatically. The official links have the published wording.",
  photoError: "This photo could not be loaded.", original: "Open original", previous: "Previous", next: "Next",
  fullscreenPhoto: "Open fullscreen photo", exitFullscreenPhoto: "Exit fullscreen photo",
  booking: "Classes & booking", share: "Share", copied: "Link copied", alternative: "Nearby alternative",
  todayClasses: "Today’s classes", viewClassSchedule: "View schedule & book",
  noClassesToday: "No more classes are listed for today.", classesUnconfirmed: "Today’s class schedule is unavailable.",
  language: "Language", automatic: "Automatic", appearance: "Color mode", darkMode: "Dark mode", theme: "Theme",
  uiWeight: "UI weight", uiWeightDefault: "Default", uiWeightLight: "Light",
  system: "System", light: "Light", dark: "Dark", baltic: "Baltic", slate: "Slate", sand: "Sand",
  "modern-blue": "Modern Blue",
  ...placesThemeNames,
  install: "Install app",
  ios: "In Safari, tap Share. If Share is hidden, open the menu beside the address bar first. Choose Add to Home Screen, keep Open as Web App enabled if shown, then tap Add.",
  installIOSChrome: "In Chrome on iPhone or iPad, tap Share to the right of the address bar. Choose Add to Home Screen, then tap Add.",
  installIOSOther: "Open this page in Safari. Tap Share, choose Add to Home Screen, keep Open as Web App enabled if shown, then tap Add.",
  installDesktop: "Use the install icon in Chrome’s address bar. If it’s missing, look for the install option under More (⋮) → Cast, save, and share.",
  installDesktopPrompt: "Click {install} below or use the install icon in Chrome’s address bar.",
  installEdge: "In Microsoft Edge on your computer, open Settings and more (…) → More tools → Apps → Install this site as an app, then confirm installation.",
  installMac: "In Safari on macOS Sonoma 14 or later, choose File → Add to Dock, then click Add.",
  installAndroidOther: "Open this page in Chrome on Android. Tap More (⋮) → Install and create shortcut → Install and follow the on-screen instructions.",
  installOther: "Open this page in desktop Chrome. Choose More (⋮) → Cast, save, and share → Install page as app…, then confirm installation.",
  installFailed: "The install prompt could not open. Try your browser’s installation menu.",
  updateReady: "An update is ready", updateNow: "Update now", updateLater: "Later", updateHint: "Your preferences will stay saved.",
  checkUpdates: "Check for updates", updateChecking: "Checking for updates…", updateCurrent: "You’re up to date", updateOffline: "Connect to check for updates.", updateFailed: "Could not check for updates. Try again.",
  updateInstalling: "Applying the update…", updateApplyFailed: "Could not apply the update. Try again or reload the page.",
  android: "In Chrome on Android, tap More (⋮) beside the address bar → Install and create shortcut → Install. Follow the on-screen instructions.",
  distanceUnits: "Distance units", metric: "Metric", imperial: "Imperial",
  pointerLight: "Mouse flashlight", tabsOnDemand: "Load tabs on demand",
  mapUnavailable: "Map tiles are unavailable. You can still browse the list or open directions.",
  section: "Pool area", all: "All", mapLabel: "Map of swimming pools", sourceNotice: "Source from {operator}",
  restrictions: "Access details", poolCount: "{count} pools", unknownFacility: "Swimming pool not found.",
  noLocation: "Directions unavailable", date: "Date", swimming: "Swimming", shareFailed: "Copy the link from the address bar.",
  stale: "Information may be out of date.", asOf: "Last checked {date}", viewTimes: "View times",
  todayHours: "Today’s opening hours", lastEntry: "Last entry", poolSeason: "Seasonal pool",
  plan: "Plan a swim", arrival: "Arrival time", plannedEntry: "Planned entry",
  swimPlan: "Your swim plan", timeToSwim: "Time to swim", swimmingSession: "Swim session",
  swimPlanUnavailable: "This swim plan does not fit the published schedule.",
  hour: "Hour", minute: "Minute", quarterHours: "Quarter hours", otherMinutes: "Other minutes",
  planIntro: "Choose when you want to arrive to find pools admitting swimmers at that time.",
  plannedHours: "Opening hours for {day}",
  privateHire: "Private hire only", schoolClubOnly: "No public swimming", publishedFutureSwim: "Next published swim: {day} at {time}",
  timetableDetails: "See programme details", timetableNoMatch: "No matching hours available",
  comingSoon: "Opening soon", operator: "Operator", allOperators: "All operators", filterByOperator: "Show pools operated by {operator}",
  searchOperators: "Search operators", searchCounties: "Search counties", searchMunicipalities: "Search municipalities", noPickerMatches: "No matches.",
  location: "Location", county: "County", allCounties: "All counties", municipality: "Municipality", allMunicipalities: "All municipalities",
  nearMe: "Near me", radius: "Search radius",
  browseCounties: "Browse by county", poolStatistics: "Pool statistics", listedPools: "Listed pools",
  oneMunicipality: "1 municipality", municipalityCount: "{count} municipalities",
  oneListedPool: "1 listed pool", listedPoolsCount: "{count} listed pools", municipalitiesListed: "Municipalities with listings",
  countiesListed: "Counties with listings", mostListedPools: "Municipalities with the most listed pools",
  noPoolsListed: "No pools are listed for this county yet.", allPoolsInCounty: "View all pools in {county}",
  showMore: "Show more", moreResultOptions: "More result options", showAll: "Show all", backToTop: "Back to top", yourLocation: "Your location",
  zoomIn: "Zoom in", zoomOut: "Zoom out", leafletAbout: "About Leaflet",
  mapLocate: "Show my location", mapLocationUnavailable: "Location is unavailable. Check your browser’s location permissions.",
  mapNoPins: "No mapped locations for these results. See the list for details.",
  reportMissing: "Report a missing pool", reportName: "Pool name", reportChooseMunicipality: "Choose a municipality",
  reportWebsite: "Official website (optional)", reportDetails: "Additional details (optional)", reportSend: "Send report",
  reportSending: "Sending…", reportSent: "Thanks! We received your report.",
  reportFailed: "The report could not be sent. Please try again.", reportRateLimit: "Too many attempts. Please wait a moment and try again.",
  reportCorrection: "Suggest a correction", reportCorrectionDetails: "What should change?",
  reportCorrectionSource: "Official source link (optional)", reportSuggestionSend: "Send suggestion",
  reportSuggestionSent: "Thanks! We received your suggestion.", reportCharactersLeft: "{remaining}/{limit} left",
  reportDiscardTitle: "Discard changes?", reportDiscardBody: "Your unsaved changes will be lost.",
  reportKeepEditing: "Keep editing", reportDiscard: "Discard changes",
  website: "Official website", nearbyPools: "Other pools nearby",
  beforeYouGo: "Before you go", findAlternative: "Find another open pool",
  contact: "Contact", phone: "Phone", email: "Email",
} as const;
export type Message = keyof typeof english;

export const languages = {
  en: "English", da: "Dansk", de: "Deutsch", es: "Español", fr: "Français", is: "Íslenska", it: "Italiano",
  ja: "日本語", nl: "Nederlands", nb: "Norsk bokmål", pl: "Polski", fi: "Suomi", "pt-BR": "Português do Brasil",
  "pt-PT": "Português de Portugal", sv: "Svenska", "zh-TW": "繁體中文",
} as const;
export type Language = keyof typeof languages;
export type LanguagePreference = Language | "auto";

export function resolveLanguage(preference: string, browser: readonly string[]): Language {
  if (Object.hasOwn(languages, preference)) return preference as Language;
  for (const tag of browser) {
    const [base, ...parts] = tag.toLowerCase().replaceAll("_", "-").split("-");
    let locale = base;
    if (base === "no") locale = "nb";
    if (base === "pt") locale = parts.includes("pt") ? "pt-PT" : "pt-BR";
    if (base === "zh") {
      if (parts.includes("hans")) continue;
      if (!parts.length || parts.some(part => ["hant", "tw", "hk", "mo"].includes(part))) locale = "zh-TW";
    }
    if (Object.hasOwn(languages, locale)) return locale as Language;
  }
  return "en";
}

const ratingKeys = ["ratePool", "rateStars", "ratingSummary", "ratingNone", "ratingRemove", "ratingSaved",
  "ratingRemoved", "ratingFailed", "ratingsUnavailable"] as const;
const ratingCopy = {
  da: "Bedøm dette bad|Giv {stars} ud af 5 stjerner|{average}/5 · Stemmer: {count}|Ingen bedømmelser endnu|Fjern min bedømmelse|Bedømmelsen er gemt|Bedømmelsen er fjernet|Din bedømmelse kunne ikke gemmes. Prøv igen.|Bedømmelser er midlertidigt utilgængelige.",
  de: "Dieses Bad bewerten|{stars} von 5 Sternen vergeben|{average}/5 · Stimmen: {count}|Noch keine Bewertungen|Meine Bewertung entfernen|Bewertung gespeichert|Bewertung entfernt|Deine Bewertung konnte nicht gespeichert werden. Versuche es erneut.|Bewertungen sind vorübergehend nicht verfügbar.",
  es: "Valora este lugar|Da {stars} de 5 estrellas|{average}/5 · Votos: {count}|Todavía no hay valoraciones|Eliminar mi valoración|Valoración guardada|Valoración eliminada|No se pudo guardar tu valoración. Inténtalo de nuevo.|Las valoraciones no están disponibles temporalmente.",
  fi: "Arvostele uimapaikka|Anna {stars} tähteä viidestä|{average}/5 · Ääniä: {count}|Ei vielä arvosteluja|Poista arvosteluni|Arvostelu tallennettu|Arvostelu poistettu|Arvosteluasi ei voitu tallentaa. Yritä uudelleen.|Arvostelut eivät ole tilapäisesti saatavilla.",
  fr: "Noter ce lieu|Donner {stars} étoiles sur 5|{average}/5 · Votes : {count}|Aucune note pour le moment|Supprimer ma note|Note enregistrée|Note supprimée|Impossible d’enregistrer votre note. Réessayez.|Les notes sont temporairement indisponibles.",
  is: "Gefa sundstaðnum einkunn|Gefa {stars} af 5 stjörnum|{average}/5 · Atkvæði: {count}|Engar einkunnir enn|Fjarlægja einkunnina mína|Einkunn vistuð|Einkunn fjarlægð|Ekki tókst að vista einkunnina. Reyndu aftur.|Einkunnir eru tímabundið ótiltækar.",
  it: "Valuta questo luogo|Assegna {stars} stelle su 5|{average}/5 · Voti: {count}|Nessuna valutazione finora|Rimuovi la mia valutazione|Valutazione salvata|Valutazione rimossa|Impossibile salvare la tua valutazione. Riprova.|Le valutazioni sono temporaneamente non disponibili.",
  ja: "この施設を評価|5つ星のうち{stars}を付ける|{average}/5 · 投票数：{count}|まだ評価はありません|自分の評価を削除|評価を保存しました|評価を削除しました|評価を保存できませんでした。もう一度お試しください。|現在、評価は一時的に利用できません。",
  nb: "Vurder dette badet|Gi {stars} av 5 stjerner|{average}/5 · Stemmer: {count}|Ingen vurderinger ennå|Fjern vurderingen min|Vurderingen er lagret|Vurderingen er fjernet|Vurderingen kunne ikke lagres. Prøv igjen.|Vurderinger er midlertidig utilgjengelige.",
  nl: "Beoordeel dit zwembad|Geef {stars} van de 5 sterren|{average}/5 · Stemmen: {count}|Nog geen beoordelingen|Mijn beoordeling verwijderen|Beoordeling opgeslagen|Beoordeling verwijderd|Je beoordeling kon niet worden opgeslagen. Probeer het opnieuw.|Beoordelingen zijn tijdelijk niet beschikbaar.",
  pl: "Oceń to miejsce|Przyznaj {stars} z 5 gwiazdek|{average}/5 · Głosy: {count}|Nie ma jeszcze ocen|Usuń moją ocenę|Ocena zapisana|Ocena usunięta|Nie udało się zapisać oceny. Spróbuj ponownie.|Oceny są tymczasowo niedostępne.",
  "pt-BR": "Avaliar este local|Dar {stars} de 5 estrelas|{average}/5 · Votos: {count}|Ainda não há avaliações|Remover minha avaliação|Avaliação salva|Avaliação removida|Não foi possível salvar sua avaliação. Tente novamente.|As avaliações estão temporariamente indisponíveis.",
  "pt-PT": "Avaliar este local|Dar {stars} de 5 estrelas|{average}/5 · Votos: {count}|Ainda não há avaliações|Remover a minha avaliação|Avaliação guardada|Avaliação removida|Não foi possível guardar a sua avaliação. Tente novamente.|As avaliações estão temporariamente indisponíveis.",
  sv: "Betygsätt badet|Ge {stars} av 5 stjärnor|{average}/5 · Röster: {count}|Inga betyg ännu|Ta bort mitt betyg|Betyget sparades|Betyget togs bort|Det gick inte att spara ditt betyg. Försök igen.|Betygen är tillfälligt otillgängliga.",
  "zh-TW": "為這個場所評分|給予 {stars} 顆星（滿分 5 顆）|{average}/5 · 票數：{count}|尚無評分|移除我的評分|已儲存評分|已移除評分|無法儲存評分，請再試一次。|目前暫時無法使用評分。",
} satisfies Record<Exclude<Language, "en">, string>;
const ratingTranslations = Object.fromEntries(Object.entries(ratingCopy).map(([locale, copy]) => {
  const labels = copy.split("|");
  return [locale, Object.fromEntries(ratingKeys.map((key, index) => [key, labels[index]]))];
}));

const clearSearchLabels: Record<Language, string> = {
  da: "Ryd søgning", de: "Suche leeren", en: english.clearSearch, es: "Borrar búsqueda", fr: "Effacer la recherche",
  is: "Hreinsa leit", it: "Cancella ricerca", ja: "検索をクリア", nl: "Zoekopdracht wissen", nb: "Tøm søk",
  pl: "Wyczyść wyszukiwanie", fi: "Tyhjennä haku", "pt-BR": "Limpar busca", "pt-PT": "Limpar pesquisa",
  sv: "Rensa sökning", "zh-TW": "清除搜尋",
};

const poolMeasurements: Record<Exclude<Language, "en">, readonly [width: string, depth: string]> = {
  sv: ["Bredd", "Djup"], da: ["Bredde", "Dybde"], nb: ["Bredde", "Dybde"], de: ["Breite", "Tiefe"],
  es: ["Anchura", "Profundidad"], fr: ["Largeur", "Profondeur"], is: ["Breidd", "Dýpt"], it: ["Larghezza", "Profondità"],
  ja: ["幅", "水深"], nl: ["Breedte", "Diepte"], pl: ["Szerokość", "Głębokość"], fi: ["Leveys", "Syvyys"],
  "pt-BR": ["Largura", "Profundidade"], "pt-PT": ["Largura", "Profundidade"], "zh-TW": ["寬度", "水深"],
};

const photoFullscreenLabels: Record<Exclude<Language, "en">, readonly [open: string, exit: string]> = {
  da: ["Vis billedet i fuld skærm", "Afslut fuldskærmsvisning"],
  de: ["Foto im Vollbild öffnen", "Vollbildansicht verlassen"],
  es: ["Ver foto a pantalla completa", "Salir de pantalla completa"],
  fi: ["Näytä kuva koko näytöllä", "Poistu koko näytön tilasta"],
  fr: ["Afficher la photo en plein écran", "Quitter le plein écran"],
  is: ["Sýna mynd á öllum skjánum", "Hætta í skjáfylli"],
  it: ["Visualizza foto a schermo intero", "Esci da schermo intero"],
  ja: ["写真を全画面で表示", "全画面表示を終了"],
  nb: ["Vis bildet i fullskjerm", "Avslutt fullskjermvisning"],
  nl: ["Foto op volledig scherm bekijken", "Volledig scherm verlaten"],
  pl: ["Pokaż zdjęcie na pełnym ekranie", "Zamknij tryb pełnoekranowy"],
  "pt-BR": ["Ver foto em tela cheia", "Sair da tela cheia"],
  "pt-PT": ["Ver fotografia em ecrã inteiro", "Sair do ecrã inteiro"],
  sv: ["Visa bilden i helskärm", "Avsluta helskärmsvisning"],
  "zh-TW": ["全螢幕顯示照片", "結束全螢幕顯示"],
};

const directoryExtraKeys = ["noPoolListing", "editFilters", "trySwimTime", "widenSearchRadius", "reviewUnconfirmedHours", "officialHours",
  "swimPlan", "timeToSwim", "swimmingSession", "swimPlanUnavailable"] as const;
const directoryExtraText = {
  sv: "Inga bad finns listade för den här sökningen.|Ändra filter|Prova {day} kl. {time}|Sök inom {radius}|Kontrollera öppettider hos baden|Officiella öppettider|Din simplan|Simtid|Simpass|Planen ryms inte i de publicerade öppettiderna.",
  da: "Ingen svømmebade er registreret for denne søgning.|Rediger filtre|Prøv {day} kl. {time}|Søg inden for {radius}|Tjek åbningstider hos svømmebadene|Officielle åbningstider|Din svømmeplan|Svømmetid|Svømmepas|Planen passer ikke til de offentliggjorte åbningstider.",
  de: "Für diese Suche sind keine Schwimmbäder gelistet.|Filter bearbeiten|{day} um {time} versuchen|Im Umkreis von {radius} suchen|Öffnungszeiten bei den Bädern prüfen|Offizielle Öffnungszeiten|Dein Schwimmplan|Schwimmdauer|Schwimmzeitfenster|Der Schwimmplan passt nicht zu den veröffentlichten Zeiten.",
  es: "No hay piscinas registradas para esta búsqueda.|Editar filtros|Probar el {day} a las {time}|Buscar en un radio de {radius}|Consultar los horarios con las piscinas|Horarios oficiales|Tu plan de natación|Tiempo para nadar|Sesión de natación|El plan no encaja en el horario publicado.",
  fi: "Tällä haulla ei löydy luetteloituja uimapaikkoja.|Muokkaa suodattimia|Kokeile {day} klo {time}|Hae {radius} säteellä|Tarkista aukioloajat uimapaikoilta|Viralliset aukioloajat|Uintisuunnitelmasi|Uintiaika|Uintivuoro|Suunnitelma ei sovi julkaistuun aikatauluun.",
  fr: "Aucune piscine n’est répertoriée pour cette recherche.|Modifier les filtres|Essayer le {day} à {time}|Rechercher dans un rayon de {radius}|Vérifier les horaires auprès des piscines|Horaires officiels|Votre programme de baignade|Durée de baignade|Créneau de baignade|Le programme ne correspond pas aux horaires publiés.",
  is: "Engar sundlaugar eru skráðar fyrir þessa leit.|Breyta síum|Prófa {day} kl. {time}|Leita innan {radius}|Athuga opnunartíma hjá sundlaugunum|Opinber opnunartími|Sundáætlunin þín|Sundtími|Sundlota|Áætlunin passar ekki við birtan opnunartíma.",
  it: "Non ci sono piscine in elenco per questa ricerca.|Modifica i filtri|Prova il {day} alle {time}|Cerca entro {radius}|Verifica gli orari con le piscine|Orari ufficiali|Il tuo piano di nuoto|Durata della nuotata|Sessione di nuoto|Il piano non è compatibile con gli orari pubblicati.",
  ja: "この検索に該当するプールは掲載されていません。|絞り込み条件を変更|{day}の{time}で検索|半径{radius}以内で検索|施設に営業時間を確認する|公式の営業時間|遊泳プラン|遊泳時間|遊泳枠|公開されている時間内にこのプランは収まりません。",
  nb: "Ingen svømmebasseng er oppført for dette søket.|Endre filtre|Prøv {day} kl. {time}|Søk innenfor {radius}|Sjekk åpningstidene hos svømmehallene|Offisielle åpningstider|Svømmeplanen din|Svømmetid|Svømmeøkt|Planen passer ikke med de publiserte tidene.",
  nl: "Er staan geen zwembaden vermeld voor deze zoekopdracht.|Filters aanpassen|Probeer {day} om {time}|Zoek binnen {radius}|Vraag de zwembaden naar hun openingstijden|Officiële openingstijden|Je zwemplan|Zwemduur|Zwemsessie|Het zwemplan past niet binnen de gepubliceerde tijden.",
  pl: "W katalogu nie ma basenów pasujących do tego wyszukiwania.|Edytuj filtry|Sprawdź {day} o {time}|Szukaj w promieniu {radius}|Sprawdź godziny otwarcia w obiektach|Oficjalne godziny otwarcia|Twój plan pływania|Czas pływania|Sesja pływania|Plan nie mieści się w opublikowanych godzinach.",
  "pt-BR": "Nenhuma piscina está cadastrada para esta busca.|Editar filtros|Tentar em {day} às {time}|Buscar em um raio de {radius}|Consulte os horários com as piscinas|Horários oficiais|Seu plano de natação|Tempo para nadar|Sessão de natação|O plano não cabe no horário publicado.",
  "pt-PT": "Nenhuma piscina consta da lista para esta pesquisa.|Editar filtros|Experimentar em {day} às {time}|Pesquisar num raio de {radius}|Confirme os horários junto das piscinas|Horários oficiais|O seu plano de natação|Tempo para nadar|Sessão de natação|O plano não se enquadra no horário publicado.",
  "zh-TW": "沒有符合這項搜尋的泳池收錄在名錄中。|編輯篩選條件|試試 {day} {time}|搜尋半徑 {radius} 內的泳池|向泳池查詢開放時間|官方開放時間|你的游泳計畫|游泳時長|游泳時段|這項計畫超出已公布的時段。",
} satisfies Record<Exclude<Language, "en">, string>;
const directoryExtraTranslations = Object.fromEntries(Object.entries(directoryExtraText).map(([locale, copy]) => {
  const words = copy.split("|");
  return [locale, Object.fromEntries(directoryExtraKeys.map((key, index) => [key, words[index]]))];
})) as Record<Exclude<Language, "en">, Partial<Record<Message, string>>>;

export function translate(locale: Language, message: Message, values: Record<string, string | number> = {}): string {
  if (message === "clearSearch") return clearSearchLabels[locale];
  if (locale !== "en" && (message === "poolWidth" || message === "poolDepth")) {
    return poolMeasurements[locale][message === "poolWidth" ? 0 : 1];
  }
  if (locale !== "en" && (message === "fullscreenPhoto" || message === "exitFullscreenPhoto")) {
    return photoFullscreenLabels[locale][message === "fullscreenPhoto" ? 0 : 1];
  }
  if (locale !== "en" && message === "nearestOpen") return `${translate(locale, "nearest")} + ${translate(locale, "availability")}`;
  const text = locale === "en" ? english[message] : directoryExtraTranslations[locale][message] ??
    ratingTranslations[locale][message] ?? marketTranslations[locale][message] ??
    openingFilterTranslations[locale][message] ?? reportTranslations[locale][message] ?? favoriteTranslations[locale][message] ??
    geographyTranslations[locale][message] ?? placesThemeTranslations[locale][message] ?? preferenceTranslations[locale][message] ??
    plannerTranslations[locale][message] ?? translations[locale][message] ?? english[message];
  return text.replace(/\{(\w+)\}/gu, (token, key: string) => {
    const value = values[key];
    return typeof value === "number" ? new Intl.NumberFormat(locale).format(value) : value ?? token;
  });
}
