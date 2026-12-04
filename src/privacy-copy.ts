import type { Language } from "./i18n";

type PrivacyNotice = {
  title: string;
  sections: [heading: string, body: string][];
  contact: string;
};

export const privacyNotice: Record<Language, PrivacyNotice> = {
  en: {
    title: "Privacy",
    sections: [
      ["On this device", "Voltura Swim saves your settings, favorites, and whether you’ve seen the welcome tour. These stay until you clear site data or your browser removes it. The app also caches files and the latest pool catalogue it has loaded so you can browse offline."],
      ["Ratings", "When you vote, your browser saves your stars and a random voter ID. It sends the ID, pool, and stars to Voltura Swim on one.com. The public sees the average and vote count. To delete your vote, remove it in the app before clearing site data."],
      ["Location and maps", "With your browser’s permission, the app uses your location to show nearby pools and position the map. OpenStreetMap receives requests for the area shown. Directions open in Apple Maps or Google Maps when you choose a provider."],
      ["Reports and hosting", "Voltura receives the details you submit about a pool by email. The app uses IP-derived limits to prevent vote and report abuse. GitHub Pages hosts the app, and one.com serves the catalogue. Those hosts, map servers, and external photo hosts receive your IP address when your browser connects."],
    ],
    contact: "Privacy questions?",
  },
  sv: {
    title: "Integritet",
    sections: [
      ["På den här enheten", "Voltura Swim sparar dina inställningar, favoriter och om du har sett rundturen. Uppgifterna finns kvar tills du rensar webbplatsdata eller webbläsaren tar bort dem. Appen sparar även filer och den senast inlästa badkatalogen så att du kan bläddra offline."],
      ["Betyg", "När du röstar sparar webbläsaren ditt betyg och ett slumpmässigt röst-ID. Den skickar ID, bad och betyg till Voltura Swim hos one.com. Andra ser genomsnittet och antalet röster. Vill du radera din röst tar du bort den i appen innan du rensar webbplatsdata."],
      ["Plats och kartor", "Med webbläsarens tillåtelse använder appen din position för att visa bad i närheten och placera kartan. OpenStreetMap får förfrågningar för området som visas. Vägbeskrivningar öppnas i Apple Kartor eller Google Maps när du väljer tjänst."],
      ["Rapporter och drift", "Voltura får uppgifterna du skickar in om ett bad via e-post. Appen använder begränsningar baserade på IP-adresser för att motverka missbruk av röster och rapporter. GitHub Pages tillhandahåller appen och one.com badkatalogen. De, kartservrar och externa bildvärdar får din IP-adress när webbläsaren ansluter."],
    ],
    contact: "Frågor om integritet?",
  },
  da: {
    title: "Privatliv",
    sections: [
      ["På denne enhed", "Voltura Swim gemmer dine indstillinger, favoritter og om du har set rundvisningen. Oplysningerne bliver liggende, indtil du rydder webstedsdata, eller browseren fjerner dem. Appen gemmer også filer og det senest indlæste katalog, så du kan bladre offline."],
      ["Bedømmelser", "Når du stemmer, gemmer browseren dine stjerner og et tilfældigt stemme-id. Den sender id, svømmested og stjerner til Voltura Swim hos one.com. Andre ser gennemsnittet og antallet af stemmer. Fjern din stemme i appen, før du rydder webstedsdata, hvis du vil slette den."],
      ["Placering og kort", "Med browserens tilladelse bruger appen din placering til at vise svømmesteder i nærheden og placere kortet. OpenStreetMap får anmodninger for det viste område. Rutevejledningen åbnes i Apple Kort eller Google Maps, når du vælger tjeneste."],
      ["Indberetninger og drift", "Voltura modtager de indsendte oplysninger om et svømmested via e-mail. IP-baserede begrænsninger modvirker misbrug af stemmer og indberetninger. GitHub Pages leverer appen, og one.com leverer kataloget. De, kortservere og eksterne billedværter modtager din IP-adresse, når browseren opretter forbindelse."],
    ],
    contact: "Spørgsmål om privatliv?",
  },
  de: {
    title: "Datenschutz",
    sections: [
      ["Auf diesem Gerät", "Voltura Swim speichert deine Einstellungen, Favoriten und ob du die Einführung gesehen hast. Die Daten bleiben gespeichert, bis du die Website-Daten löschst oder dein Browser sie entfernt. Die App speichert außerdem Dateien und den zuletzt geladenen Bäderkatalog für die Offline-Nutzung."],
      ["Bewertungen", "Bei einer Bewertung speichert dein Browser deine Sterne und eine zufällige Bewertungs-ID. Er sendet die ID, das Bad und die Sterne an Voltura Swim bei one.com. Öffentlich sichtbar sind der Durchschnitt und die Anzahl der Bewertungen. Lösche deine Bewertung in der App, bevor du die Website-Daten löschst."],
      ["Standort und Karten", "Mit der Erlaubnis deines Browsers nutzt die App deinen Standort, um Bäder in der Nähe zu zeigen und die Karte auszurichten. OpenStreetMap erhält Anfragen für den angezeigten Bereich. Die Route öffnet sich je nach Auswahl in Apple Karten oder Google Maps."],
      ["Meldungen und Hosting", "Voltura erhält die von dir eingereichten Angaben zu einem Bad per E-Mail. IP-basierte Limits beugen dem Missbrauch von Bewertungen und Meldungen vor. GitHub Pages hostet die App, one.com liefert den Katalog. Diese Anbieter, Kartenserver und externe Bildanbieter erhalten bei der Verbindung deine IP-Adresse."],
    ],
    contact: "Fragen zum Datenschutz?",
  },
  es: {
    title: "Privacidad",
    sections: [
      ["En este dispositivo", "Voltura Swim guarda tus ajustes, favoritos y si has visto la visita guiada. Se conservan hasta que tú o tu navegador borréis los datos del sitio. La aplicación también guarda archivos y el último catálogo de piscinas cargado para que puedas consultarlo sin conexión."],
      ["Valoraciones", "Al votar, el navegador guarda tus estrellas y un identificador de voto aleatorio. Envía el identificador, la piscina y las estrellas a Voltura Swim en one.com. El público ve la media y el número de votos. Si quieres borrar tu voto, elimínalo en la aplicación antes de borrar los datos del sitio."],
      ["Ubicación y mapas", "Con el permiso del navegador, la aplicación usa tu ubicación para mostrar piscinas cercanas y situar el mapa. OpenStreetMap recibe solicitudes de la zona visible. Las indicaciones se abren en Mapas de Apple o Google Maps según el servicio que elijas."],
      ["Avisos y alojamiento", "Voltura recibe por correo electrónico los datos que envías sobre una piscina. La aplicación limita los votos y avisos según la IP para evitar abusos. GitHub Pages aloja la aplicación y one.com sirve el catálogo. Estos proveedores, los servidores de mapas y los sitios que alojan fotos externas reciben tu IP al conectarse el navegador."],
    ],
    contact: "¿Preguntas sobre privacidad?",
  },
  fr: {
    title: "Confidentialité",
    sections: [
      ["Sur cet appareil", "Voltura Swim enregistre vos réglages, vos favoris et si vous avez vu la visite guidée. Ces données restent enregistrées jusqu’à ce que vous ou votre navigateur effaciez les données du site. L’application met aussi en cache des fichiers et le dernier catalogue chargé pour la consultation hors ligne."],
      ["Notes", "Lorsque vous votez, le navigateur conserve vos étoiles et un identifiant de vote aléatoire. Il envoie l’identifiant, la piscine et les étoiles à Voltura Swim chez one.com. Le public voit la moyenne et le nombre de votes. Pour effacer votre vote, retirez-le dans l’application avant d’effacer les données du site."],
      ["Position et cartes", "Avec l’autorisation du navigateur, l’application utilise votre position pour afficher les piscines à proximité et positionner la carte. OpenStreetMap reçoit des requêtes pour la zone affichée. L’itinéraire s’ouvre dans Plans d’Apple ou Google Maps selon votre choix."],
      ["Signalements et hébergement", "Voltura reçoit par e-mail les informations que vous transmettez sur une piscine. Des limites basées sur l’adresse IP protègent les votes et les signalements des abus. GitHub Pages héberge l’application et one.com fournit le catalogue. Ces services, les serveurs cartographiques et les hébergeurs de photos externes reçoivent votre adresse IP lors de la connexion."],
    ],
    contact: "Des questions sur la confidentialité ?",
  },
  is: {
    title: "Persónuvernd",
    sections: [
      ["Á þessu tæki", "Voltura Swim vistar stillingar, uppáhaldsstaði og hvort þú hafir séð kynninguna. Gögnin eru geymd þar til þú hreinsar vefgögnin eða vafrinn fjarlægir þau. Forritið vistar líka skrár og síðast sóttu sundlaugaskrána til notkunar án nettengingar."],
      ["Einkunnir", "Þegar þú gefur einkunn vistar vafrinn stjörnurnar og notendaauðkenni sem er búið til af handahófi fyrir atkvæðagreiðslu. Vafrinn sendir auðkennið, sundlaugina og stjörnurnar til Voltura Swim hjá one.com. Aðrir sjá meðaleinkunn og fjölda atkvæða. Eyddu einkunninni í forritinu áður en þú hreinsar vefgögnin ef þú vilt fjarlægja hana."],
      ["Staðsetning og kort", "Með leyfi vafrans notar forritið staðsetningu þína til að sýna nálægar sundlaugar og stilla kortið. OpenStreetMap fær beiðnir um svæðið sem er sýnt. Leiðarlýsing opnast í Apple Maps eða Google Maps eftir því hvor þjónustan er valin."],
      ["Ábendingar og hýsing", "Voltura fær upplýsingar sem þú sendir um sundlaug í tölvupósti. Takmarkanir byggðar á IP-tölum draga úr misnotkun á einkunnagjöf og ábendingum. GitHub Pages hýsir forritið og one.com birtir sundlaugaskrána. Þessar þjónustur, kortaþjónar og ytri myndaveitur fá IP-tölu þína þegar vafrinn tengist."],
    ],
    contact: "Spurningar um persónuvernd?",
  },
  it: {
    title: "Privacy",
    sections: [
      ["Su questo dispositivo", "Voltura Swim salva le tue impostazioni, i preferiti e se hai visto la guida introduttiva. Questi dati rimangono finché tu o il browser non cancellate i dati del sito. L’app conserva anche i file e l’ultimo catalogo delle piscine caricato per la consultazione offline."],
      ["Valutazioni", "Quando voti, il browser salva le stelle e un identificativo di voto casuale. Invia l’identificativo, la piscina e il voto a Voltura Swim su one.com. Il pubblico vede la media e il numero di voti. Per cancellare il tuo voto, rimuovilo dall’app prima di cancellare i dati del sito."],
      ["Posizione e mappe", "Con il permesso del browser, l’app usa la tua posizione per mostrare le piscine vicine e posizionare la mappa. OpenStreetMap riceve richieste per l’area visualizzata. Le indicazioni si aprono in Mappe di Apple o Google Maps, in base al servizio che scegli."],
      ["Segnalazioni e hosting", "Voltura riceve per e-mail i dati che invii su una piscina. L’app limita voti e segnalazioni in base all’IP per prevenire gli abusi. GitHub Pages ospita l’app e one.com fornisce il catalogo. Questi servizi, i server delle mappe e i siti che ospitano foto esterne ricevono il tuo indirizzo IP quando il browser si connette."],
    ],
    contact: "Domande sulla privacy?",
  },
  ja: {
    title: "プライバシー",
    sections: [
      ["この端末に保存される情報", "Voltura Swim は、設定、お気に入り、使い方ガイドを見たかどうかを保存します。これらの情報は、ご自身またはブラウザーがサイトデータを削除するまで残ります。オフラインでも閲覧できるよう、アプリのファイルと最後に読み込んだプール一覧も保存します。"],
      ["評価", "評価すると、ブラウザーは星の数とランダムに生成した投票 ID を保存し、ID、プール、星の数を one.com 上の Voltura Swim に送信します。公開されるのは平均評価と投票数です。評価を削除するには、サイトデータを消去する前にアプリで評価を取り消してください。"],
      ["位置情報と地図", "ブラウザーで許可すると、位置情報を使って近くのプールを表示し、地図の表示位置を調整します。OpenStreetMap には表示範囲の地図データがリクエストされます。経路案内は、選択に応じて Apple のマップまたは Google マップで開きます。"],
      ["報告とホスティング", "プールに関する報告内容は、Voltura にメールで届きます。投票や報告の不正利用を防ぐため、IP アドレスに基づいて送信回数を制限します。アプリは GitHub Pages、プール一覧は one.com から配信されます。ブラウザーが接続すると、これらのサービスや地図サーバー、外部写真の配信元に IP アドレスが伝わります。"],
    ],
    contact: "プライバシーに関するお問い合わせ",
  },
  nl: {
    title: "Privacy",
    sections: [
      ["Op dit apparaat", "Voltura Swim bewaart je instellingen, favorieten en of je de rondleiding hebt gezien. Deze blijven bewaard totdat jij of je browser de sitegegevens verwijdert. De app bewaart ook bestanden en de laatst geladen zwembadcatalogus voor offline gebruik."],
      ["Beoordelingen", "Als je stemt, bewaart je browser je sterren en een willekeurige stem-ID. De browser stuurt de ID, het zwembad en de sterren naar Voltura Swim op one.com. Iedereen kan het gemiddelde en het aantal stemmen zien. Wil je je stem wissen, verwijder die dan in de app voordat je de sitegegevens wist."],
      ["Locatie en kaarten", "Met toestemming van je browser gebruikt de app je locatie om zwembaden in de buurt te tonen en de kaart te positioneren. OpenStreetMap ontvangt verzoeken voor het weergegeven gebied. Routebeschrijvingen openen in Apple Kaarten of Google Maps, afhankelijk van je keuze."],
      ["Meldingen en hosting", "Voltura ontvangt de gegevens die je over een zwembad indient per e-mail. Op IP gebaseerde limieten helpen misbruik van stemmen en meldingen te voorkomen. GitHub Pages host de app en one.com levert de catalogus. Deze diensten, kaartservers en externe fotohosts ontvangen je IP-adres wanneer je browser verbinding maakt."],
    ],
    contact: "Vragen over privacy?",
  },
  nb: {
    title: "Personvern",
    sections: [
      ["På denne enheten", "Voltura Swim lagrer innstillingene og favorittene dine og om du har sett omvisningen. Opplysningene blir liggende til du sletter nettstedsdataene eller nettleseren fjerner dem. Appen lagrer også filer og den sist innlastede badekatalogen for bruk uten nett."],
      ["Vurderinger", "Når du stemmer, lagrer nettleseren stjernene dine og en tilfeldig stemme-ID. Den sender ID-en, badestedet og stjernene til Voltura Swim hos one.com. Andre ser gjennomsnittet og antall stemmer. Hvis du vil slette stemmen din, fjerner du den i appen før du sletter nettstedsdataene."],
      ["Posisjon og kart", "Med nettleserens tillatelse bruker appen posisjonen din til å vise badesteder i nærheten og plassere kartet. OpenStreetMap får forespørsler om området som vises. Veibeskrivelsen åpnes i Apple Kart eller Google Maps når du velger tjeneste."],
      ["Rapporter og drift", "Voltura mottar opplysningene du sender inn om et badested, på e-post. Appen bruker IP-baserte grenser for å motvirke misbruk av stemmer og rapporter. GitHub Pages drifter appen og one.com leverer katalogen. Disse tjenestene, kartserverne og eksterne bildeleverandører får IP-adressen din når nettleseren kobler til."],
    ],
    contact: "Spørsmål om personvern?",
  },
  pl: {
    title: "Prywatność",
    sections: [
      ["Na tym urządzeniu", "Voltura Swim zapisuje ustawienia, ulubione obiekty i informację o wyświetleniu przewodnika. Dane pozostają do czasu, aż Ty lub przeglądarka usuniecie dane witryny. Aplikacja zapisuje też pliki i ostatnio wczytany katalog basenów do przeglądania bez internetu."],
      ["Oceny", "Gdy głosujesz, przeglądarka zapisuje liczbę gwiazdek i losowy identyfikator głosu. Wysyła identyfikator, basen i ocenę do Voltura Swim w one.com. Publicznie widać średnią i liczbę głosów. Aby usunąć swój głos, zrób to w aplikacji przed wyczyszczeniem danych witryny."],
      ["Lokalizacja i mapy", "Za zgodą udzieloną w przeglądarce aplikacja używa Twojej lokalizacji, by pokazać pobliskie baseny i ustawić mapę. OpenStreetMap otrzymuje zapytania o wyświetlany obszar. Wskazówki dojazdu otwierają się w Mapach Apple lub Mapach Google, zależnie od wyboru."],
      ["Zgłoszenia i hosting", "Voltura otrzymuje e-mailem przesłane informacje o basenie. Limity oparte na adresie IP pomagają zapobiegać nadużyciom przy głosowaniu i zgłoszeniach. GitHub Pages udostępnia aplikację, a one.com katalog. Te usługi, serwery map i zewnętrzne serwisy ze zdjęciami otrzymują Twój adres IP, gdy przeglądarka nawiązuje połączenie."],
    ],
    contact: "Pytania dotyczące prywatności?",
  },
  fi: {
    title: "Tietosuoja",
    sections: [
      ["Tällä laitteella", "Voltura Swim tallentaa asetuksesi, suosikkisi ja tiedon siitä, oletko nähnyt esittelyn. Tiedot säilyvät, kunnes sinä tai selaimesi poistat sivuston tiedot. Sovellus tallentaa myös tiedostoja ja viimeksi ladatun uimapaikkaluettelon, jotta voit selata sitä ilman verkkoyhteyttä."],
      ["Arviot", "Kun annat arvion, selain tallentaa tähtimäärän ja satunnaisen äänestäjätunnisteen. Se lähettää tunnisteen, uimapaikan ja tähtimäärän Voltura Swimille one.comiin. Kaikki näkevät keskiarvon ja äänten määrän. Jos haluat poistaa äänesi, poista se sovelluksessa ennen sivustotietojen tyhjentämistä."],
      ["Sijainti ja kartat", "Selaimen luvalla sovellus käyttää sijaintiasi näyttääkseen lähistön uimapaikat ja kohdistaakseen kartan. OpenStreetMap saa pyyntöjä näytettävästä alueesta. Reittiohjeet avautuvat valintasi mukaan Applen Kartoissa tai Google Mapsissa."],
      ["Ilmoitukset ja verkkopalvelut", "Voltura saa uimapaikasta lähettämäsi tiedot sähköpostitse. IP-osoitteeseen perustuvat rajoitukset ehkäisevät äänten ja ilmoitusten väärinkäyttöä. GitHub Pages tarjoaa sovelluksen ja one.com luettelon. Nämä palvelut, karttapalvelimet ja ulkoiset kuvalähteet saavat IP-osoitteesi selaimen muodostaessa yhteyden."],
    ],
    contact: "Kysyttävää tietosuojasta?",
  },
  "pt-BR": {
    title: "Privacidade",
    sections: [
      ["Neste dispositivo", "O Voltura Swim salva suas configurações, seus favoritos e se você viu o tour. Esses dados ficam salvos até você ou seu navegador limpar os dados do site. O app também guarda arquivos e o último catálogo de piscinas carregado para consulta offline."],
      ["Avaliações", "Ao votar, seu navegador salva as estrelas e um identificador de voto aleatório. Ele envia o identificador, a piscina e as estrelas ao Voltura Swim na one.com. A média e o número de votos são públicos. Para apagar seu voto, remova-o no app antes de limpar os dados do site."],
      ["Localização e mapas", "Com a permissão do navegador, o app usa sua localização para mostrar piscinas próximas e posicionar o mapa. O OpenStreetMap recebe solicitações sobre a área exibida. As rotas abrem no Mapas da Apple ou no Google Maps, conforme sua escolha."],
      ["Relatos e hospedagem", "A Voltura recebe por e-mail os dados que você envia sobre uma piscina. Limites baseados no IP ajudam a evitar abusos em votos e relatos. O GitHub Pages hospeda o app, e a one.com fornece o catálogo. Esses serviços, os servidores de mapas e os sites de fotos externas recebem seu IP quando o navegador se conecta."],
    ],
    contact: "Dúvidas sobre privacidade?",
  },
  "pt-PT": {
    title: "Privacidade",
    sections: [
      ["Neste dispositivo", "O Voltura Swim guarda as tuas definições, os favoritos e se viste a visita guiada. Os dados ficam guardados até tu ou o navegador limparem os dados do site. A aplicação também guarda ficheiros e o último catálogo de piscinas carregado para consulta sem ligação."],
      ["Avaliações", "Ao votares, o navegador guarda as estrelas e um identificador de voto aleatório. Envia o identificador, a piscina e as estrelas para o Voltura Swim em one.com. A média e o número de votos são públicos. Para apagares o teu voto, remove-o na aplicação antes de limpares os dados do site."],
      ["Localização e mapas", "Com a permissão do navegador, a aplicação usa a tua localização para mostrar piscinas próximas e posicionar o mapa. O OpenStreetMap recebe pedidos relativos à área apresentada. As indicações abrem nos Mapas da Apple ou no Google Maps, conforme a opção que escolheres."],
      ["Comunicações e alojamento", "A Voltura recebe por e-mail os dados que envias sobre uma piscina. São usados limites baseados no IP para evitar abusos nos votos e nas comunicações. O GitHub Pages aloja a aplicação e a one.com disponibiliza o catálogo. Estes serviços, os servidores de mapas e os alojamentos externos de fotografias recebem o teu IP quando o navegador estabelece ligação."],
    ],
    contact: "Perguntas sobre privacidade?",
  },
  "zh-TW": {
    title: "隱私權",
    sections: [
      ["這部裝置上的資料", "Voltura Swim 會儲存你的設定、收藏，以及你是否看過導覽。這些資料會保留到你清除網站資料，或瀏覽器將其移除為止。應用程式也會保留檔案和上次載入的泳池目錄，供離線瀏覽。"],
      ["評分", "你評分時，瀏覽器會保留星級和隨機產生的投票識別碼，並將識別碼、泳池及星級傳給 one.com 上的 Voltura Swim。公開顯示的資料是平均評分和投票數。如要刪除投票，請在清除網站資料前先於應用程式中移除評分。"],
      ["位置與地圖", "取得瀏覽器權限後，應用程式會使用你的位置顯示附近泳池並調整地圖。OpenStreetMap 會收到顯示區域的地圖請求。路線會依你選擇的服務在 Apple 地圖或 Google 地圖中開啟。"],
      ["回報與網站代管", "你送出的泳池資訊會透過電子郵件送達 Voltura。應用程式會依據 IP 位址限制投票和回報次數，以防止濫用。GitHub Pages 代管應用程式，one.com 提供泳池目錄。瀏覽器連線時，這些服務、地圖伺服器和外部照片網站會收到你的 IP 位址。"],
    ],
    contact: "有隱私權相關問題？",
  },
};
