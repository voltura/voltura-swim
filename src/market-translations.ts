import type { Language } from "./i18n.ts";
import { localizedMarketName, type Market } from "./markets.ts";

const introductions = {
  en: "Swimming pools, public baths and day spas in {market}",
  da: "Svømmehaller, bassiner og dagspa i {market}",
  de: "Schwimmhallen, öffentliche Bäder und Day Spas · {market}",
  es: "Piscinas, baños públicos y spas de día · {market}",
  fi: "Uimahallit, yleiset uima-altaat ja päiväkylpylät · {market}",
  fr: "Piscines, bains publics et spas à la journée · {market}",
  is: "Sundlaugar, almenningsböð og heilsulindir með dagsaðgangi · {market}",
  it: "Piscine, bagni pubblici e spa con ingresso giornaliero · {market}",
  ja: "{market}のプール、公衆浴場、日帰りスパ",
  nb: "Svømmehaller, offentlige bad og dagspa i {market}",
  nl: "Zwembaden, openbare baden en dagspa’s · {market}",
  pl: "Pływalnie, kąpieliska i spa z wejściem dziennym · {market}",
  "pt-BR": "Piscinas, banhos públicos e spas com acesso diário · {market}",
  "pt-PT": "Piscinas, banhos públicos e spas com entrada diária · {market}",
  sv: "Simhallar, bassängbad och dagspa i {market}",
  "zh-TW": "{market}的游泳池、公共浴場和日間水療中心",
} satisfies Record<Language, string>;

const finlandIntroductions = {
  en: "Swimming pools, public baths, saunas and day spas in Finland",
  da: "Svømmehaller, offentlige bade, saunaer og dagspa i Finland",
  de: "Schwimmhallen, öffentliche Bäder, Saunen und Day Spas in Finnland",
  es: "Piscinas, baños públicos, saunas y spas de día en Finlandia",
  fi: "Uimahallit, yleiset uimapaikat, saunat ja päiväkylpylät Suomessa",
  fr: "Piscines, bains publics, saunas et spas à la journée en Finlande",
  is: "Sundlaugar, almenningsböð, gufuböð og heilsulindir með dagsaðgangi í Finnlandi",
  it: "Piscine, bagni pubblici, saune e spa con ingresso giornaliero in Finlandia",
  ja: "フィンランドのプール、公衆浴場、サウナ、日帰りスパ",
  nb: "Svømmehaller, offentlige bad, badstuer og dagspa i Finland",
  nl: "Zwembaden, openbare baden, sauna’s en dagspa’s in Finland",
  pl: "Pływalnie, kąpieliska, sauny i spa z wejściem dziennym w Finlandii",
  "pt-BR": "Piscinas, banhos públicos, saunas e spas com acesso diário na Finlândia",
  "pt-PT": "Piscinas, banhos públicos, saunas e spas com entrada diária na Finlândia",
  sv: "Simhallar, bassängbad, bastur och dagspa i Finland",
  "zh-TW": "芬蘭的游泳池、公共浴場、桑拿和日間水療中心",
} satisfies Record<Language, string>;

export function catalogueIntro(locale: Language, market: Market) {
  if (market === "fi") return finlandIntroductions[locale];
  const place = localizedMarketName(market, locale);
  return introductions[locale].replace("{market}", locale === "en" && market === "ax" ? `the ${place}` : place);
}

const keys = [
  "chooseMarket", "changeMarket", "useLocation", "findingLocation", "marketLocationUnavailable",
  "marketSuggestionFailed", "suggestedMarket", "marketSuggested", "pilotCatalogue", "pilotReportsUnavailable",
  "region", "browseRegions", "allRegions", "searchRegions", "noPoolsInRegion",
] as const;

const copy = {
  da: "Vælg land eller område|Skift land eller område. Nuværende katalog: {market}|Brug min placering|Finder din placering…|Placering er ikke tilgængelig. Vælg et katalog nedenfor.|Vi kunne ikke foreslå et katalog. Vælg et nedenfor.|Foreslået|Vi foreslår {market}. Vælg det nedenfor for at fortsætte.|Pilotkatalog. Dækningen er under gennemgang.|Du kan ikke sende indberetninger i pilotkataloget.|Region|Se regioner|Alle regioner|Søg efter regioner|Der er endnu ingen svømmebade på listen for denne region.",
  de: "Land oder Region auswählen|Land oder Region wechseln. Aktueller Katalog: {market}|Meinen Standort verwenden|Dein Standort wird ermittelt…|Der Standort ist nicht verfügbar. Wähle unten einen Katalog aus.|Wir konnten keinen Katalog vorschlagen. Wähle unten einen aus.|Vorgeschlagen|Wir empfehlen {market}. Wähle den Katalog unten aus, um fortzufahren.|Pilotkatalog. Die Abdeckung wird derzeit geprüft.|Im Pilotkatalog sind keine Meldungen möglich.|Region|Regionen durchsuchen|Alle Regionen|Regionen suchen|Für diese Region sind noch keine Schwimmbäder eingetragen.",
  es: "Elige un país o una región|Cambiar de país o región. Catálogo actual: {market}|Usar mi ubicación|Buscando tu ubicación…|La ubicación no está disponible. Elige un catálogo abajo.|No hemos podido sugerir un catálogo. Elige uno abajo.|Sugerido|Te sugerimos {market}. Selecciónalo abajo para continuar.|Catálogo piloto. Estamos revisando la cobertura.|No se pueden enviar avisos en el catálogo piloto.|Región|Explorar por región|Todas las regiones|Buscar regiones|Todavía no hay piscinas registradas en esta región.",
  fi: "Valitse maa tai alue|Vaihda maata tai aluetta. Nykyinen luettelo: {market}|Käytä sijaintiani|Etsitään sijaintiasi…|Sijainti ei ole käytettävissä. Valitse luettelo alta.|Luetteloa ei voitu suositella. Valitse luettelo alta.|Suositus|Suosittelemme luetteloa {market}. Jatka valitsemalla se alta.|Kokeiluluettelo. Kattavuuden tarkistus on kesken.|Kokeiluluettelossa ei voi lähettää ilmoituksia.|Alue|Selaa alueittain|Kaikki alueet|Etsi alueita|Tälle alueelle ei ole vielä listattu uimapaikkoja.",
  fr: "Choisir un pays ou une région|Changer de pays ou de région. Catalogue actuel : {market}|Utiliser ma position|Recherche de votre position…|Votre position est indisponible. Choisissez un catalogue ci-dessous.|Impossible de suggérer un catalogue. Choisissez-en un ci-dessous.|Suggéré|Nous vous suggérons {market}. Sélectionnez ce catalogue ci-dessous pour continuer.|Catalogue pilote. La couverture est en cours de vérification.|Les signalements sont indisponibles dans le catalogue pilote.|Région|Parcourir par région|Toutes les régions|Rechercher des régions|Aucune piscine n’est encore répertoriée dans cette région.",
  is: "Veldu land eða svæði|Skipta um land eða svæði. Núverandi skrá: {market}|Nota staðsetningu mína|Leita að staðsetningu þinni…|Staðsetning er ekki tiltæk. Veldu skrá hér að neðan.|Ekki tókst að stinga upp á skrá. Veldu skrá hér að neðan.|Tillaga|Við mælum með skránni {market}. Veldu hana hér að neðan til að halda áfram.|Tilraunaskrá. Unnið er að yfirferð á umfangi hennar.|Ekki er hægt að senda ábendingar í tilraunaskránni.|Svæði|Skoða eftir svæðum|Öll svæði|Leita að svæðum|Engar sundlaugar hafa enn verið skráðar á þessu svæði.",
  it: "Scegli un paese o una regione|Cambia paese o regione. Catalogo attuale: {market}|Usa la mia posizione|Ricerca della tua posizione…|La posizione non è disponibile. Scegli un catalogo qui sotto.|Non è stato possibile suggerire un catalogo. Scegline uno qui sotto.|Suggerito|Ti suggeriamo {market}. Selezionalo qui sotto per continuare.|Catalogo pilota. La copertura è in fase di verifica.|Le segnalazioni non sono disponibili nel catalogo pilota.|Regione|Sfoglia per regione|Tutte le regioni|Cerca regioni|Non ci sono ancora piscine in elenco per questa regione.",
  ja: "国または地域を選択|国または地域を変更。現在の名録：{market}|現在地を使用|現在地を取得しています…|現在地を取得できません。下から名録を選んでください。|名録を提案できませんでした。下から選んでください。|おすすめ|{market}がおすすめです。下から選んで続けてください。|試験版の名録です。掲載範囲を確認中です。|試験版の名録では報告を送信できません。|地域|地域別に見る|すべての地域|地域を検索|この地域の泳げる施設はまだ掲載されていません。",
  nb: "Velg land eller område|Bytt land eller område. Nåværende katalog: {market}|Bruk posisjonen min|Finner posisjonen din…|Posisjonen er ikke tilgjengelig. Velg en katalog nedenfor.|Vi kunne ikke foreslå en katalog. Velg en nedenfor.|Foreslått|Vi foreslår {market}. Velg katalogen nedenfor for å fortsette.|Pilotkatalog. Dekningen er under gjennomgang.|Du kan ikke sende inn meldinger i pilotkatalogen.|Region|Bla etter region|Alle regioner|Søk etter regioner|Ingen svømmeanlegg er oppført i denne regionen ennå.",
  nl: "Kies een land of regio|Wijzig land of regio. Huidige catalogus: {market}|Mijn locatie gebruiken|Je locatie wordt gezocht…|Je locatie is niet beschikbaar. Kies hieronder een catalogus.|We konden geen catalogus voorstellen. Kies er hieronder een.|Aanbevolen|We raden {market} aan. Selecteer de catalogus hieronder om verder te gaan.|Pilotcatalogus. De dekking wordt gecontroleerd.|Meldingen zijn niet beschikbaar in de pilotcatalogus.|Regio|Bladeren per regio|Alle regio’s|Regio’s zoeken|Er staan nog geen zwembaden voor deze regio in de catalogus.",
  pl: "Wybierz kraj lub region|Zmień kraj lub region. Bieżący katalog: {market}|Użyj mojej lokalizacji|Ustalamy Twoją lokalizację…|Lokalizacja jest niedostępna. Wybierz katalog poniżej.|Nie udało się zasugerować katalogu. Wybierz jeden z poniższych.|Sugerowany|Proponujemy katalog {market}. Wybierz go poniżej, aby kontynuować.|Katalog pilotażowy. Weryfikacja zasięgu trwa.|Zgłoszenia są niedostępne w katalogu pilotażowym.|Region|Przeglądaj według regionu|Wszystkie regiony|Szukaj regionów|W tym regionie nie ma jeszcze basenów w katalogu.",
  "pt-BR": "Escolha um país ou região|Alterar país ou região. Catálogo atual: {market}|Usar minha localização|Buscando sua localização…|A localização está indisponível. Escolha um catálogo abaixo.|Não foi possível sugerir um catálogo. Escolha um abaixo.|Sugerido|Sugerimos {market}. Selecione o catálogo abaixo para continuar.|Catálogo piloto. A cobertura está em revisão.|Não é possível enviar relatos no catálogo piloto.|Região|Explorar por região|Todas as regiões|Buscar regiões|Ainda não há piscinas cadastradas nesta região.",
  "pt-PT": "Escolha um país ou região|Alterar país ou região. Catálogo atual: {market}|Usar a minha localização|A procurar a sua localização…|A localização não está disponível. Escolha um catálogo abaixo.|Não foi possível sugerir um catálogo. Escolha um abaixo.|Sugerido|Sugerimos {market}. Selecione o catálogo abaixo para continuar.|Catálogo piloto. A cobertura está em revisão.|Não é possível enviar avisos no catálogo piloto.|Região|Explorar por região|Todas as regiões|Pesquisar regiões|Ainda não há piscinas registadas nesta região.",
  sv: "Välj land eller område|Byt land eller område. Nuvarande katalog: {market}|Använd min position|Hämtar din position…|Positionen är inte tillgänglig. Välj en katalog nedan.|Vi kunde inte föreslå en katalog. Välj en nedan.|Föreslagen|Vi föreslår {market}. Välj katalogen nedan för att fortsätta.|Pilotkatalog. Täckningen granskas.|Det går inte att skicka rapporter i pilotkatalogen.|Region|Bläddra efter region|Alla regioner|Sök efter regioner|Det finns ännu inga bad listade i den här regionen.",
  "zh-TW": "選擇國家或地區|切換國家或地區。目前的名錄：{market}|使用我的位置|正在取得你的位置…|無法取得位置，請從下方選擇名錄。|無法建議名錄，請從下方選擇。|建議|建議使用{market}。請在下方選擇以繼續。|試行名錄。收錄範圍仍在審查中。|試行名錄暫不接受回報。|地區|依地區瀏覽|所有地區|搜尋地區|此地區尚未收錄泳池。",
};

const reviewKeys = ["coverageReviewed", "coverageNoEligiblePool", "coverageInReview", "coverageUnreviewed", "coverageSources"] as const;
const reviewCopy = {
  da: "Gennemgået|Gennemgået · intet egnet svømmebad fundet|Gennemgang i gang|Endnu ikke gennemgået|Kilder gennemgået",
  de: "Geprüft|Geprüft · kein geeignetes Schwimmbad gefunden|Prüfung läuft|Noch nicht geprüft|Geprüfte Quellen",
  es: "Revisado|Revisado · no se encontró ninguna piscina que cumpla los criterios|En revisión|Aún sin revisar|Fuentes revisadas",
  fi: "Tarkistettu|Tarkistettu · sopivaa uimapaikkaa ei löytynyt|Tarkistus on kesken|Ei vielä tarkistettu|Tarkistetut lähteet",
  fr: "Vérifié|Vérifié · aucune piscine répondant aux critères|Vérification en cours|Pas encore vérifié|Sources vérifiées",
  is: "Yfirfarið|Yfirfarið · engin sundlaug uppfyllti skilyrðin|Yfirferð í gangi|Ekki enn yfirfarið|Yfirfarnar heimildir",
  it: "Verificato|Verificato · nessuna piscina idonea trovata|Verifica in corso|Non ancora verificato|Fonti verificate",
  ja: "確認済み|確認済み・条件に合う施設なし|確認中|未確認|確認した情報源",
  nb: "Gjennomgått|Gjennomgått · ingen egnede svømmeanlegg funnet|Gjennomgang pågår|Ikke gjennomgått ennå|Kontrollerte kilder",
  nl: "Gecontroleerd|Gecontroleerd · geen geschikt zwembad gevonden|Controle loopt|Nog niet gecontroleerd|Gecontroleerde bronnen",
  pl: "Sprawdzono|Sprawdzono · nie znaleziono basenu spełniającego kryteria|Sprawdzanie w toku|Jeszcze nie sprawdzono|Sprawdzone źródła",
  "pt-BR": "Revisado|Revisado · nenhuma piscina atende aos critérios|Em revisão|Ainda não revisado|Fontes verificadas",
  "pt-PT": "Verificado|Verificado · nenhuma piscina cumpre os critérios|Verificação em curso|Ainda não verificado|Fontes verificadas",
  sv: "Granskad|Granskad · inget bad hittat|Granskning pågår|Ännu inte granskad|Granskade källor",
  "zh-TW": "已審查|已審查・未找到符合條件的泳池|審查中|尚未審查|已查核的來源",
};

export const marketTranslations = Object.fromEntries(Object.entries(copy).map(([locale, text]) => {
  const labels = text.split("|");
  const review = reviewCopy[locale as keyof typeof reviewCopy].split("|");
  return [locale, Object.fromEntries([...keys.map((key, index) => [key, labels[index]]),
    ...reviewKeys.map((key, index) => [key, review[index]])])];
}));
