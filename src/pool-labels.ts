import { translate, type Language } from "./i18n.ts";

// Each column is a UI language. Both Portuguese locales share the pool vocabulary.
const column = {
  sv: 0, en: 1, da: 2, nb: 3, fi: 4, is: 5, de: 6, fr: 7, es: 8, it: 9, nl: 10,
  pl: 11, "pt-PT": 12, "pt-BR": 12, ja: 13, "zh-TW": 14,
} satisfies Record<Language, number>;

type Row = readonly [sv: string, en: string, da: string, nb: string, fi: string, is: string,
  de: string, fr: string, es: string, it: string, nl: string, pl: string, pt: string, ja: string, zhTW: string];

const terms = {
  lappoSharedShoreSaunas: ["Strandbastur – allmän sommarbastu", "Seaside saunas – public summer sessions", "Strandsaunaer – offentlige sommertider", "Strandbadstuer – offentlige sommertider", "Rantasaunat – yleiset kesävuorot", "Sánur við strönd – almennir sumartímar", "Strandsaunen – öffentliche Sommerzeiten", "Saunas en bord de mer – séances publiques d’été", "Saunas junto al mar – sesiones públicas de verano", "Saune sul mare – sessioni pubbliche estive", "Sauna’s aan zee – openbare zomersessies", "Sauny nad morzem – ogólnodostępne sesje letnie", "Saunas à beira-mar – sessões públicas de verão", "海辺のサウナ – 夏季一般利用", "海濱三溫暖 – 夏季開放時段"],
  lappoPrivateHarbourSaunas: ["Hamnbastur – privat bokning", "Harbour saunas – private booking", "Havnesaunaer – privat booking", "Havnebadstuer – privat bestilling", "Satamasaunat – yksityisvaraus", "Hafnarsánur – einkabókun", "Hafensaunen – private Buchung", "Saunas du port – réservation privée", "Saunas del puerto – reserva privada", "Saune del porto – prenotazione privata", "Havensauna’s – privéreservering", "Sauny portowe – prywatna rezerwacja", "Saunas do porto – reserva privada", "港のサウナ – 貸切予約", "港邊三溫暖 – 私人預約"],
  woodTubs: ["Vedeldade badtunnor", "Wood-fired hot tubs", "Brændefyrede vildmarksbade", "Vedfyrte badestamper", "Puulämmitteiset kylpytynnyrit", "Viðarkyntir heitir pottar", "Holzbeheizte Badefässer", "Bains nordiques chauffés au bois", "Tinas calientes de leña", "Tinozze riscaldate a legna", "Houtgestookte hottubs", "Balie opalane drewnem", "Tinas aquecidas a lenha", "薪で沸かす露天風呂", "柴燒熱水浴桶"],
  walking: ["Gångbassäng", "Walking pool", "Gangbassin", "Gåbasseng", "Kävelyallas", "Göngulaug", "Gehbecken", "Bassin de marche", "Piscina para caminar", "Vasca per camminare", "Loopbad", "Basen do chodzenia", "Piscina para caminhada", "歩行用プール", "步行池"],
  roomTemp: ["Rumstempererad pool", "Room-temperature pool", "Bassin med stuetemperatur", "Romtemperert basseng", "Huoneenlämpöinen allas", "Laug við stofuhita", "Becken mit Zimmertemperatur", "Bassin à température ambiante", "Piscina a temperatura ambiente", "Piscina a temperatura ambiente", "Bad op kamertemperatuur", "Basen o temperaturze pokojowej", "Piscina à temperatura ambiente", "室温のプール", "室溫泳池"],
  shoreSauna: ["Strandbastu", "Lakeside sauna", "Sauna ved søen", "Badstue ved innsjøen", "Rantasauna", "Gufubað við vatnið", "Sauna am See", "Sauna au bord du lac", "Sauna junto al lago", "Sauna sul lago", "Sauna aan het meer", "Sauna nad jeziorem", "Sauna à beira do lago", "湖畔のサウナ", "湖畔三溫暖"],
  winterSauna: ["Vinterbastu", "Winter sauna", "Vintersauna", "Vinterbadstue", "Talvisauna", "Vetrargufubað", "Wintersauna", "Sauna d’hiver", "Sauna de invierno", "Sauna invernale", "Wintersauna", "Sauna zimowa", "Sauna de inverno", "冬季サウナ", "冬季三溫暖"],
  coldSource: ["Kallkälla", "Cold spring", "Kold kilde", "Kald kilde", "Kylmälähde", "Köld lind", "Kalte Quelle", "Source froide", "Manantial frío", "Sorgente fredda", "Koude bron", "Zimne źródło", "Nascente fria", "冷泉", "冷泉"],
  saltCave: ["Saltgrotta", "Salt cave", "Saltgrotte", "Saltgrotte", "Suolaluola", "Salthellir", "Salzgrotte", "Grotte de sel", "Cueva de sal", "Grotta di sale", "Zoutgrot", "Grota solna", "Gruta de sal", "塩の洞窟", "鹽洞"],
  meditation: ["Meditationspool", "Meditation pool", "Meditationsbassin", "Meditasjonsbasseng", "Meditaatioallas", "Hugleiðslulaug", "Meditationsbecken", "Bassin de méditation", "Piscina de meditación", "Piscina per meditazione", "Meditatiebad", "Basen medytacyjny", "Piscina de meditação", "瞑想プール", "冥想池"],
  covered: ["Under tak", "Covered", "Overdækket", "Overbygd", "Katettu", "Undir þaki", "Überdacht", "Sous abri", "Bajo techo", "Al coperto", "Overdekt", "Pod zadaszeniem", "Com cobertura", "屋根付き", "有頂棚"],
  entranceFloor: ["Entréplan", "Entrance level", "Indgangsplan", "Inngangsplan", "Sisääntulokerros", "Inngangshæð", "Eingangsebene", "Niveau de l’entrée", "Planta de entrada", "Piano d’ingresso", "Entreeverdieping", "Poziom wejścia", "Piso de entrada", "入口階", "入口樓層"],
  springWater: ["Källvatten", "Spring water", "Kildevand", "Kildevann", "Lähdevesi", "Lindarvatn", "Quellwasser", "Eau de source", "Agua de manantial", "Acqua di sorgente", "Bronwater", "Woda źródlana", "Água de nascente", "湧き水", "泉水"],
  extra: ["Ytterligare", "Additional", "Ekstra", "Ekstra", "Lisäallas", "Auka", "Zusätzlich", "Supplémentaire", "Adicional", "Aggiuntiva", "Extra", "Dodatkowy", "Adicional", "追加", "額外"],
  compact: ["Liten", "Small", "Lille", "Lite", "Pieni", "Lítil", "Klein", "Petit", "Pequeña", "Piccola", "Klein", "Mały", "Pequena", "小型", "小型"],
  roofTerrace: ["Takterrass", "Roof terrace", "Tagterrasse", "Takterrasse", "Kattoterassi", "Þakverönd", "Dachterrasse", "Toit-terrasse", "Terraza en la azotea", "Terrazza sul tetto", "Dakterras", "Taras na dachu", "Terraço na cobertura", "屋上テラス", "屋頂露臺"],
  carbonBath: ["Kolsyrebad", "Carbon dioxide bath", "Kulsyrebad", "Kullsyrebad", "Hiilihappokylpy", "Kolsýrubað", "Kohlensäurebad", "Bain carbogazeux", "Baño carbónico", "Bagno carbonico", "Koolzuurbad", "Kąpiel kwasowęglowa", "Banho carbónico", "炭酸浴", "碳酸浴"],
  level4: ["Våning 4", "Floor 4", "Etage 4", "Etasje 4", "4. kerros", "4. hæð", "Etage 4", "Niveau 4", "Planta 4", "Piano 4", "Verdieping 4", "Poziom 4", "Piso 4", "4階", "4樓"],
  hotWater: ["Hett vatten", "Hot water", "Hedt vand", "Varmt vann", "Kuuma vesi", "Heitt vatn", "Heißwasser", "Eau chaude", "Agua caliente", "Acqua calda", "Heet water", "Gorąca woda", "Água quente", "高温", "熱水"],
  warmWater: ["Varmt vatten", "Warm water", "Varmt vand", "Varmt vann", "Lämmin vesi", "Hlýtt vatn", "Warmes Wasser", "Eau chaude", "Agua templada", "Acqua calda", "Warm water", "Ciepła woda", "Água morna", "温水", "溫水"],
  littleKids: ["För små barn", "For toddlers", "Til småbørn", "For små barn", "Taaperoille", "Fyrir smábörn", "Für Kleinkinder", "Pour tout-petits", "Para los más pequeños", "Per i più piccoli", "Voor peuters", "Dla maluchów", "Para crianças pequenas", "幼児向け", "幼兒適用"],
  besideTeaching: ["Vid undervisningsbassängen", "By the teaching pool", "Ved undervisningsbassinet", "Ved kursbassenget", "Opetusaltaan vieressä", "Við kennslulaugina", "Am Lehrschwimmbecken", "Près du bassin d’apprentissage", "Junto a la piscina de enseñanza", "Accanto alla vasca didattica", "Bij het lesbad", "Obok basenu do nauki", "Junto à piscina de aprendizagem", "指導用プールの隣", "教學池旁"],
  pool: ["Bassäng", "Pool", "Bassin", "Basseng", "Allas", "Laug", "Becken", "Bassin", "Piscina", "Vasca", "Bad", "Basen", "Piscina", "プール", "水池"],
  main: ["Huvudbassäng", "Main pool", "Hovedbassin", "Hovedbasseng", "Pääallas", "Aðallaug", "Hauptbecken", "Bassin principal", "Piscina principal", "Vasca principale", "Hoofdbad", "Basen główny", "Piscina principal", "メインプール", "主池"],
  kids: ["Barnbassäng", "Children’s pool", "Børnebassin", "Barnebasseng", "Lastenallas", "Barnalaug", "Kinderbecken", "Bassin pour enfants", "Piscina infantil", "Vasca per bambini", "Kinderbad", "Basen dla dzieci", "Piscina infantil", "子供用プール", "兒童池"],
  therapy: ["Terapibassäng", "Therapy pool", "Terapibassin", "Terapibasseng", "Terapia-allas", "Meðferðarlaug", "Therapiebecken", "Bassin thérapeutique", "Piscina terapéutica", "Vasca terapeutica", "Therapiebad", "Basen terapeutyczny", "Piscina terapêutica", "療法用プール", "水療池"],
  swim: ["Simbassäng", "Swimming pool", "Svømmebassin", "Svømmebasseng", "Uima-allas", "Sundlaug", "Schwimmbecken", "Bassin de natation", "Piscina de natación", "Vasca per il nuoto", "Zwembad", "Basen pływacki", "Piscina de natação", "水泳用プール", "游泳池"],
  bubble: ["Bubbelpool", "Whirlpool", "Spabad", "Boblebad", "Poreallas", "Iðulaug", "Whirlpool", "Bain à remous", "Piscina de hidromasaje", "Vasca idromassaggio", "Bubbelbad", "Basen z hydromasażem", "Piscina de hidromassagem", "ジャグジー", "氣泡池"],
  teach: ["Undervisningsbassäng", "Teaching pool", "Undervisningsbassin", "Opplæringsbasseng", "Opetusallas", "Kennslulaug", "Lehrschwimmbecken", "Bassin d’apprentissage", "Piscina de enseñanza", "Vasca didattica", "Lesbad", "Basen do nauki pływania", "Piscina de aprendizagem", "水泳指導用プール", "教學池"],
  splash: ["Plaskbassäng", "Paddling pool", "Soppebassin", "Plaskebasseng", "Kahluuallas", "Vaðlaug", "Planschbecken", "Pataugeoire", "Piscina de chapoteo", "Piscina bassa", "Peuterbad", "Brodzik", "Piscina rasa infantil", "水遊びプール", "戲水池"],
  sport: ["Idrottsbassäng", "Sports pool", "Sportsbassin", "Idrettsbasseng", "Urheiluallas", "Íþróttalaug", "Sportbecken", "Bassin sportif", "Piscina deportiva", "Vasca sportiva", "Sportbad", "Basen sportowy", "Piscina desportiva", "スポーツプール", "運動池"],
  wave: ["Vågbassäng", "Wave pool", "Bølgebassin", "Bølgebasseng", "Aaltoallas", "Öldulaug", "Wellenbecken", "Piscine à vagues", "Piscina de olas", "Piscina a onde", "Golfslagbad", "Basen z falami", "Piscina de ondas", "波のプール", "造浪池"],
  dive: ["Hoppbassäng", "Diving pool", "Springbassin", "Stupebasseng", "Hyppyallas", "Dýfingalaug", "Sprungbecken", "Bassin de plongeon", "Piscina de saltos", "Vasca per tuffi", "Springbad", "Basen do skoków", "Piscina de saltos", "飛び込みプール", "跳水池"],
  train: ["Träningsbassäng", "Training pool", "Træningsbassin", "Treningsbasseng", "Harjoitusallas", "Æfingalaug", "Trainingsbecken", "Bassin d’entraînement", "Piscina de entrenamiento", "Vasca di allenamento", "Trainingsbad", "Basen treningowy", "Piscina de treino", "練習用プール", "訓練池"],
  relax: ["Relaxpool", "Relaxation pool", "Velværebassin", "Velværebasseng", "Rentoutumisallas", "Slökunarlaug", "Entspannungsbecken", "Bassin de détente", "Piscina de relajación", "Vasca relax", "Ontspanningsbad", "Basen relaksacyjny", "Piscina de relaxamento", "リラクゼーションプール", "休閒池"],
  cold: ["Kallvattenbassäng", "Cold plunge pool", "Koldtvandsbassin", "Kaldkulp", "Kylmäallas", "Köld laug", "Kaltwasserbecken", "Bassin froid", "Piscina de agua fría", "Vasca fredda", "Koud dompelbad", "Basen z zimną wodą", "Piscina de água fria", "水風呂", "冷水池"],
  race: ["Tävlingsbassäng", "Competition pool", "Konkurrencebassin", "Konkurransebasseng", "Kilpa-allas", "Keppnislaug", "Wettkampfbecken", "Bassin de compétition", "Piscina de competición", "Vasca da gara", "Wedstrijdbad", "Basen zawodniczy", "Piscina de competição", "競泳用プール", "競賽池"],
  family: ["Familjebassäng", "Family pool", "Familiebassin", "Familiebasseng", "Perheallas", "Fjölskyldulaug", "Familienbecken", "Bassin familial", "Piscina familiar", "Piscina per famiglie", "Familiebad", "Basen rodzinny", "Piscina familiar", "ファミリープール", "親子池"],
  hot: ["Het bassäng", "Hot pool", "Hedt bassin", "Varmkulp", "Kuuma allas", "Heit laug", "Heißwasserbecken", "Bassin chaud", "Piscina caliente", "Vasca calda", "Heetwaterbad", "Gorący basen", "Piscina quente", "高温浴槽", "熱水池"],
  warm: ["Varmvattenbassäng", "Warm-water pool", "Varmtvandsbassin", "Varmtvannsbasseng", "Lämminvesiallas", "Hlý laug", "Warmwasserbecken", "Bassin d’eau chaude", "Piscina de agua templada", "Vasca di acqua calda", "Warmwaterbad", "Basen z ciepłą wodą", "Piscina de água morna", "温水プール", "溫水池"],
  outdoor: ["Utomhusbassäng", "Outdoor pool", "Udendørs bassin", "Utebasseng", "Ulkoallas", "Útilaug", "Außenbecken", "Bassin extérieur", "Piscina exterior", "Piscina all’aperto", "Buitenbad", "Basen zewnętrzny", "Piscina exterior", "屋外プール", "室外泳池"],
  indoor: ["Inomhusbassäng", "Indoor pool", "Indendørs bassin", "Innebasseng", "Sisäallas", "Innilaug", "Innenbecken", "Bassin intérieur", "Piscina cubierta", "Piscina coperta", "Binnenbad", "Basen kryty", "Piscina interior", "屋内プール", "室內泳池"],
  play: ["Lekbassäng", "Play pool", "Legebassin", "Lekebasseng", "Leikkiallas", "Leiklaug", "Spielbecken", "Bassin ludique", "Piscina de juegos", "Vasca giochi", "Speelbad", "Basen do zabawy", "Piscina lúdica", "遊び用プール", "遊戲池"],
  baby: ["Babybassäng", "Baby pool", "Babybassin", "Babybasseng", "Vauva-allas", "Ungbarnalaug", "Babybecken", "Bassin pour bébés", "Piscina para bebés", "Vasca per neonati", "Babybad", "Basen dla niemowląt", "Piscina para bebés", "乳児用プール", "嬰兒池"],
  lap: ["Motionsbassäng", "Lap pool", "Motionsbassin", "Mosjonsbasseng", "Kuntouintiallas", "Sundbrautalaug", "Bahnenbecken", "Bassin de nage", "Piscina de nado", "Vasca per nuoto libero", "Banenbad", "Basen do pływania", "Piscina para natação", "コースプール", "泳道池"],
  large: ["Stora bassängen", "Large pool", "Stort bassin", "Stort basseng", "Iso allas", "Stóra laugin", "Großes Becken", "Grand bassin", "Piscina grande", "Vasca grande", "Groot bad", "Duży basen", "Piscina grande", "大プール", "大型池"],
  small: ["Lilla bassängen", "Small pool", "Lille bassin", "Lite basseng", "Pieni allas", "Litla laugin", "Kleines Becken", "Petit bassin", "Piscina pequeña", "Vasca piccola", "Klein bad", "Mały basen", "Piscina pequena", "小プール", "小型池"],
  medium: ["Mellanbassäng", "Medium pool", "Mellemstort bassin", "Mellomstort basseng", "Keskikokoinen allas", "Miðlaugin", "Mittleres Becken", "Bassin moyen", "Piscina mediana", "Vasca media", "Middelgroot bad", "Średni basen", "Piscina média", "中プール", "中型池"],
  toddler: ["Småbarnsbassäng", "Toddler pool", "Småbørnsbassin", "Småbarnsbasseng", "Taaperoallas", "Smábarnalaug", "Kleinkinderbecken", "Bassin pour tout-petits", "Piscina para los más pequeños", "Vasca per i più piccoli", "Peuterbad", "Basen dla maluchów", "Piscina para crianças pequenas", "幼児用プール", "幼兒池"],
  multi: ["Multibassäng", "Multipurpose pool", "Multibassin", "Flerbruksbasseng", "Monitoimiallas", "Fjölnotalaug", "Mehrzweckbecken", "Bassin polyvalent", "Piscina multiusos", "Vasca polifunzionale", "Multifunctioneel bad", "Basen wielofunkcyjny", "Piscina multiusos", "多目的プール", "多功能池"],
  activity: ["Aktivitetsbassäng", "Activity pool", "Aktivitetsbassin", "Aktivitetsbasseng", "Liikunta-allas", "Hreyfilaug", "Aktivbecken", "Bassin d’activités", "Piscina de actividades", "Vasca per attività", "Activiteitenbad", "Basen do ćwiczeń", "Piscina de atividades", "アクティビティプール", "活動池"],
  massage: ["Massagepool", "Massage pool", "Massagebassin", "Massasjebasseng", "Hieronta-allas", "Nuddlaug", "Massagebecken", "Bassin de massage", "Piscina de masajes", "Vasca massaggiante", "Massagebad", "Basen z masażem", "Piscina de massagem", "マッサージプール", "按摩池"],
  rehab: ["Rehabbassäng", "Rehabilitation pool", "Genoptræningsbassin", "Rehabiliteringsbasseng", "Kuntoutusallas", "Endurhæfingarlaug", "Rehabecken", "Bassin de rééducation", "Piscina de rehabilitación", "Vasca riabilitativa", "Revalidatiebad", "Basen rehabilitacyjny", "Piscina de reabilitação", "リハビリ用プール", "復健池"],
  leisure: ["Rekreationsbassäng", "Leisure pool", "Morskabsbassin", "Fritidsbasseng", "Virkistysallas", "Afþreyingarlaug", "Freizeitbecken", "Bassin de loisirs", "Piscina recreativa", "Vasca ricreativa", "Recreatiebad", "Basen rekreacyjny", "Piscina de lazer", "レジャープール", "休憩池"],
  park: ["Vattenland", "Water park", "Vandland", "Badeland", "Vesipuisto", "Vatnsleikjagarður", "Wasserpark", "Parc aquatique", "Parque acuático", "Parco acquatico", "Waterpark", "Park wodny", "Parque aquático", "ウォーターパーク", "水上樂園"],
  adventure: ["Äventyrsbassäng", "Adventure pool", "Eventyrbassin", "Eventyrbasseng", "Elämysallas", "Ævintýralaug", "Erlebnisbecken", "Bassin aventure", "Piscina de aventuras", "Piscina avventura", "Avonturenbad", "Basen przygodowy", "Piscina de aventura", "アドベンチャープール", "探險池"],
  floor: ["Höj- och sänkbart golv", "Adjustable floor", "Hæve-sænkebund", "Hev- og senkebunn", "Nostopohja", "Stillanlegur botn", "Hubboden", "Fond mobile", "Fondo móvil", "Fondo mobile", "Beweegbare bodem", "Ruchome dno", "Fundo móvel", "可動床", "可調池底"],
  sea: ["Havsvattenbassäng", "Seawater pool", "Havvandsbassin", "Sjøvannsbasseng", "Merivesiallas", "Sjávarlaug", "Meerwasserbecken", "Bassin d’eau de mer", "Piscina de agua de mar", "Piscina di acqua marina", "Zeewaterbad", "Basen z wodą morską", "Piscina de água do mar", "海水プール", "海水池"],
  spring: ["Varm källa", "Hot spring", "Varm kilde", "Varm kilde", "Kuuma lähde", "Heit uppspretta", "Heiße Quelle", "Source chaude", "Fuente termal", "Sorgente termale", "Warmwaterbron", "Gorące źródło", "Fonte termal", "温泉", "溫泉"],
  springs: ["Varma källor", "Hot springs", "Varme kilder", "Varme kilder", "Kuumat lähteet", "Heitar uppsprettur", "Heiße Quellen", "Sources chaudes", "Fuentes termales", "Sorgenti termali", "Warmwaterbronnen", "Gorące źródła", "Fontes termais", "温泉群", "溫泉群"],
  beach: ["Strandbassäng", "Beach pool", "Strandbassin", "Strandbasseng", "Ranta-allas", "Strandlaug", "Strandbecken", "Bassin de plage", "Piscina de playa", "Piscina a spiaggia", "Strandbad", "Basen plażowy", "Piscina de praia", "ビーチプール", "沙灘池"],
  heated: ["Uppvärmd", "Heated", "Opvarmet", "Oppvarmet", "Lämmitetty", "Upphituð", "Beheizt", "Chauffé", "Climatizada", "Riscaldata", "Verwarmd", "Podgrzewany", "Aquecida", "加温", "加熱"],
  mineral: ["Mineralpool", "Mineral pool", "Mineralbassin", "Mineralbasseng", "Mineraalivesiallas", "Steinefnalaug", "Mineralbecken", "Bassin minéral", "Piscina mineral", "Vasca minerale", "Mineraalbad", "Basen mineralny", "Piscina mineral", "鉱泉プール", "礦物池"],
  icehole: ["Isvak", "Ice hole", "Våge", "Isråk", "Avanto", "Vök", "Eisloch", "Trou dans la glace", "Agujero en el hielo", "Buca nel ghiaccio", "Wak", "Przerębel", "Abertura no gelo", "氷の穴", "冰洞"],
  roof: ["Takpool", "Rooftop pool", "Tagpool", "Takbasseng", "Kattoallas", "Þaklaug", "Dachpool", "Piscine sur le toit", "Piscina en la azotea", "Piscina sul tetto", "Dakzwembad", "Basen na dachu", "Piscina na cobertura", "屋上プール", "屋頂泳池"],
  summer: ["Endast sommartid", "Summer only", "Kun om sommeren", "Kun om sommeren", "Vain kesäisin", "Aðeins á sumrin", "Nur im Sommer", "En été uniquement", "Solo en verano", "Solo in estate", "Alleen in de zomer", "Tylko latem", "Só no verão", "夏季限定", "僅限夏季"],
  lagoon: ["Lagun", "Lagoon", "Lagune", "Lagune", "Laguuni", "Lón", "Lagune", "Lagon", "Laguna", "Laguna", "Lagune", "Laguna", "Lagoa", "ラグーン", "潟湖"],
  book: ["Bokningsbar", "Bookable", "Kan bookes", "Kan bestilles", "Varattava", "Bókanlegt", "Buchbar", "Sur réservation", "Se puede reservar", "Prenotabile", "Te boeken", "Do rezerwacji", "Reservável", "予約可能", "可預約"],
  run: ["Vattenlöpning", "Aqua jogging", "Vandløbstræning", "Vannløping", "Vesijuoksu", "Vatnshlaup", "Aquajogging", "Course aquatique", "Carrera acuática", "Corsa in acqua", "Aquajoggen", "Bieganie w wodzie", "Corrida na água", "水中ランニング", "水中慢跑"],
  kidzone: ["Barnområde", "Children’s area", "Børneområde", "Barneområde", "Lasten alue", "Barnasvæði", "Kinderbereich", "Espace enfants", "Zona infantil", "Area bambini", "Kinderzone", "Strefa dla dzieci", "Zona infantil", "子供エリア", "兒童區"],
  nature: ["Naturbassäng", "Natural pool", "Naturbassin", "Naturbasseng", "Luonnonvesiallas", "Náttúrulaug", "Naturbecken", "Bassin naturel", "Piscina natural", "Piscina naturale", "Natuurbad", "Basen naturalny", "Piscina natural", "天然プール", "天然池"],
  current: ["Motström", "Counter-current", "Modstrøm", "Motstrøm", "Vastavirta", "Mótstraumur", "Gegenstrom", "Contre-courant", "Contracorriente", "Controcorrente", "Tegenstroom", "Przeciwprąd", "Contracorrente", "逆流", "逆流"],
  depth: ["Djup", "Depth", "Dybde", "Dybde", "Syvyys", "Dýpt", "Tiefe", "Profondeur", "Profundidad", "Profondità", "Diepte", "Głębokość", "Profundidade", "深さ", "深度"],
  big: ["Stor", "Large", "Stort", "Stort", "Suuri", "Stór", "Groß", "Grand", "Grande", "Grande", "Groot", "Duży", "Grande", "大型", "大型"],
  little: ["Liten", "Small", "Lille", "Lite", "Pieni", "Lítil", "Klein", "Petit", "Pequeña", "Piccola", "Klein", "Mały", "Pequena", "小型", "小型"],
  salt: ["Saltvattenbassäng", "Saltwater pool", "Saltvandsbassin", "Saltvannsbasseng", "Suolavesiallas", "Saltvatnslaug", "Salzwasserbecken", "Bassin d’eau salée", "Piscina de agua salada", "Piscina di acqua salata", "Zoutwaterbad", "Basen ze słoną wodą", "Piscina de água salgada", "塩水プール", "鹽水池"],
  slidePool: ["Rutschkanans landningsbassäng", "Slide landing pool", "Rutsjebanebassin", "Skliebasseng", "Liukumäen alastuloallas", "Rennibrautarlaug", "Rutschenlandebecken", "Bassin de réception du toboggan", "Piscina de llegada del tobogán", "Vasca di arrivo dello scivolo", "Glijbaanbad", "Basen lądowania zjeżdżalni", "Piscina de chegada do escorrega", "スライダー着水プール", "滑水道落水池"],
  seasonal: ["Årstidsbassäng", "Seasonal pool", "Årstidsbassin", "Sesongbasseng", "Kausiallas", "Árstíðalaug", "Saisonbecken", "Bassin saisonnier", "Piscina de temporada", "Vasca stagionale", "Seizoensbad", "Basen sezonowy", "Piscina sazonal", "季節プール", "季節池"],
  jets: ["Massagestrålar", "Massage jets", "Massagedyser", "Massasjedyser", "Hierontasuihkut", "Nuddstútar", "Massagedüsen", "Jets massants", "Chorros de masaje", "Getti massaggianti", "Massagestralen", "Dysze masujące", "Jatos de massagem", "マッサージジェット", "按摩水柱"],
  split: ["Delbar", "Divisible", "Kan opdeles", "Kan deles", "Jaettava", "Skiptanleg", "Teilbar", "Divisible", "Divisible", "Divisibile", "Deelbaar", "Z możliwością podziału", "Divisível", "分割可能", "可分隔"],
  deepwater: ["Djupt vatten", "Deep water", "Dybt vand", "Dypt vann", "Syvä vesi", "Djúpt vatn", "Tiefwasser", "Eau profonde", "Agua profunda", "Acqua profonda", "Diep water", "Głęboka woda", "Água profunda", "深水", "深水"],
  shallow: ["Grunt vatten", "Shallow water", "Lavt vand", "Grunt vann", "Matala vesi", "Grunnt vatn", "Flachwasser", "Eau peu profonde", "Agua poco profunda", "Acqua bassa", "Ondiep water", "Płytka woda", "Água rasa", "浅水", "淺水"],
  geo: ["Geotermisk bassäng", "Geothermal pool", "Geotermisk bassin", "Geotermisk basseng", "Geoterminen allas", "Jarðhitalaug", "Geothermalbecken", "Bassin géothermique", "Piscina geotérmica", "Piscina geotermica", "Geothermisch bad", "Basen geotermalny", "Piscina geotérmica", "地熱プール", "地熱池"],
  seated: ["Sittpool", "Seated pool", "Siddebassin", "Sittebasseng", "Istuma-allas", "Setlaug", "Sitzbecken", "Bassin avec sièges", "Piscina con asientos", "Vasca con sedute", "Zitbad", "Basen z siedziskami", "Piscina com assentos", "座浴槽", "坐浴池"],
  upper: ["Övre", "Upper", "Øvre", "Øvre", "Ylempi", "Efri", "Oben", "Supérieur", "Superior", "Superiore", "Boven", "Górny", "Superior", "上段", "上層"],
  lower: ["Nedre", "Lower", "Nedre", "Nedre", "Alempi", "Neðri", "Unten", "Inférieur", "Inferior", "Inferiore", "Onder", "Dolny", "Inferior", "下段", "下層"],
  old: ["Gammal", "Old", "Gammel", "Gammel", "Vanha", "Gömul", "Alt", "Ancien", "Antigua", "Vecchia", "Oud", "Stary", "Antiga", "旧", "舊"],
  newpool: ["Ny", "New", "Ny", "Ny", "Uusi", "Ný", "Neu", "Nouveau", "Nueva", "Nuova", "Nieuw", "Nowy", "Nova", "新", "新"],
  area: ["Badområde", "Bathing area", "Badeområde", "Badeområde", "Uima-alue", "Baðsvæði", "Badebereich", "Zone de baignade", "Zona de baño", "Area balneare", "Zwemzone", "Kąpielisko", "Zona de banhos", "入浴エリア", "游泳區"],
  temp: ["Tempererad", "Temperature-controlled", "Tempereret", "Temperert", "Lämpösäädelty", "Hitastýrð", "Temperiert", "Tempéré", "Climatizada", "A temperatura controllata", "Op temperatuur gehouden", "Regulowana temperatura", "Climatizada", "水温調整あり", "恆溫"],
  playzone: ["Vattenlek", "Water play area", "Vandleg", "Vannlek", "Vesileikkialue", "Vatnsleiksvæði", "Wasserspielbereich", "Jeux d’eau", "Juegos de agua", "Giochi d’acqua", "Waterspeelzone", "Wodne zabawy", "Jogos de água", "水遊び場", "戲水區"],
  infinity: ["Infinitypool", "Infinity pool", "Infinitypool", "Evighetsbasseng", "Äärettömyysallas", "Útsýnislaug", "Infinitypool", "Piscine à débordement", "Piscina infinita", "Piscina a sfioro", "Overloopzwembad", "Basen bez krawędzi", "Piscina infinita", "インフィニティプール", "無邊際泳池"],
  slides: ["Vattenrutschkana", "Water slide", "Vandrutsjebane", "Vannsklie", "Vesiliukumäki", "Vatnsrennibraut", "Wasserrutsche", "Toboggan aquatique", "Tobogán acuático", "Scivolo d’acqua", "Waterglijbaan", "Zjeżdżalnia wodna", "Escorrega aquático", "ウォータースライダー", "滑水道"],
  special: ["För personer med särskilda behov", "For people with special needs", "For personer med særlige behov", "For personer med spesielle behov", "Erityistarpeita varten", "Fyrir fólk með sérþarfir", "Für Menschen mit besonderen Bedürfnissen", "Pour personnes à besoins particuliers", "Para personas con necesidades especiales", "Per persone con esigenze speciali", "Voor mensen met speciale behoeften", "Dla osób ze szczególnymi potrzebami", "Para pessoas com necessidades especiais", "特別な配慮が必要な方用", "供有特殊需求者使用"],
  mostly: ["Främst bokade aktiviteter", "Mainly booked activities", "Primært bookede aktiviteter", "Hovedsakelig bestilte aktiviteter", "Pääasiassa varattua toimintaa", "Aðallega bókuð starfsemi", "Überwiegend gebuchte Aktivitäten", "Principalement des activités réservées", "Principalmente actividades reservadas", "Principalmente attività prenotate", "Vooral geboekte activiteiten", "Głównie zajęcia z rezerwacją", "Sobretudo atividades reservadas", "主に予約活動用", "主要供預約活動使用"],
  reserved: ["Bokade aktiviteter", "Booked activities", "Bookede aktiviteter", "Bestilte aktiviteter", "Varatut toiminnot", "Bókuð starfsemi", "Gebuchte Aktivitäten", "Activités réservées", "Actividades reservadas", "Attività prenotate", "Geboekte activiteiten", "Zajęcia z rezerwacją", "Atividades reservadas", "予約活動用", "預約活動"],
  school: ["Skola och förening", "School and club use", "Skole og forening", "Skole og klubb", "Koulu- ja seurakäyttö", "Skólar og félög", "Schul- und Vereinssport", "Écoles et clubs", "Escuelas y clubes", "Scuole e associazioni", "Scholen en clubs", "Szkoły i kluby", "Escolas e clubes", "学校・団体用", "學校及社團使用"],
  planned: ["Planerad", "Planned", "Planlagt", "Planlagt", "Suunnitteilla", "Fyrirhuguð", "Geplant", "En projet", "Prevista", "In progetto", "Gepland", "Planowany", "Planeada", "計画中", "規劃中"],
  women: ["Damavdelning", "Women’s section", "Dameafdeling", "Dameavdeling", "Naisten osasto", "Kvennadeild", "Damenbereich", "Section femmes", "Zona de mujeres", "Sezione donne", "Damesafdeling", "Strefa dla kobiet", "Área feminina", "女性エリア", "女性區"],
  men: ["Herravdelning", "Men’s section", "Herreafdeling", "Herreavdeling", "Miesten osasto", "Karladeild", "Herrenbereich", "Section hommes", "Zona de hombres", "Sezione uomini", "Herenafdeling", "Strefa dla mężczyzn", "Área masculina", "男性エリア", "男性區"],
  adults: ["Vuxna", "Adults", "Voksne", "Voksne", "Aikuiset", "Fullorðnir", "Erwachsene", "Adultes", "Adultos", "Adulti", "Volwassenen", "Dorośli", "Adultos", "大人", "成人"],
  year: ["Året runt", "Year-round", "Hele året", "Hele året", "Ympäri vuoden", "Allt árið", "Ganzjährig", "Toute l’année", "Todo el año", "Tutto l’anno", "Het hele jaar", "Cały rok", "Todo o ano", "通年", "全年"],
  pools: ["Bassänger", "Pools", "Bassiner", "Bassenger", "Altaat", "Laugar", "Becken", "Bassins", "Piscinas", "Vasche", "Baden", "Baseny", "Piscinas", "プール", "多個水池"],
  outdoors: ["Utomhusbassänger", "Outdoor pools", "Udendørs bassiner", "Utebassenger", "Ulkoaltaat", "Útilaugar", "Außenbecken", "Bassins extérieurs", "Piscinas exteriores", "Piscine all’aperto", "Buitenbaden", "Baseny zewnętrzne", "Piscinas exteriores", "屋外プール", "室外泳池群"],
  indoors: ["Inomhusbassänger", "Indoor pools", "Indendørs bassiner", "Innebassenger", "Sisäaltaat", "Innilaugar", "Innenbecken", "Bassins intérieurs", "Piscinas cubiertas", "Piscine coperte", "Binnenbaden", "Baseny kryte", "Piscinas interiores", "屋内プール", "室內泳池群"],
  bubbles: ["Bubbelpooler", "Whirlpools", "Spabade", "Boblebad", "Porealtaat", "Iðulaugar", "Whirlpools", "Bains à remous", "Piscinas de hidromasaje", "Vasche idromassaggio", "Bubbelbaden", "Baseny z hydromasażem", "Piscinas de hidromassagem", "ジャグジー", "按摩池區"],
  warmPools: ["Varmvattenbassänger", "Warm-water pools", "Varmtvandsbassiner", "Varmtvannsbassenger", "Lämminvesialtaat", "Hlýjar laugar", "Warmwasserbecken", "Bassins d’eau chaude", "Piscinas de agua templada", "Vasche di acqua calda", "Warmwaterbaden", "Baseny z ciepłą wodą", "Piscinas de água morna", "温水プール", "溫水池區"],
  kidsPools: ["Barnbassänger", "Children’s pools", "Børnebassiner", "Barnebassenger", "Lastenaltaat", "Barnalaugar", "Kinderbecken", "Bassins pour enfants", "Piscinas infantiles", "Vasche per bambini", "Kinderbaden", "Baseny dla dzieci", "Piscinas infantis", "子供用プール", "兒童池區"],
  teaches: ["Undervisningsbassänger", "Teaching pools", "Undervisningsbassiner", "Opplæringsbassenger", "Opetusaltaat", "Kennslulaugar", "Lehrschwimmbecken", "Bassins d’apprentissage", "Piscinas de enseñanza", "Vasche didattiche", "Lesbaden", "Baseny do nauki pływania", "Piscinas de aprendizagem", "水泳指導用プール", "教學池區"],
  kidlagoon: ["Barnlagun", "Children’s lagoon", "Børnelagune", "Barnelagune", "Lasten laguuni", "Barnalón", "Kinderlagune", "Lagon pour enfants", "Laguna infantil", "Laguna per bambini", "Kinderlagune", "Laguna dla dzieci", "Lagoa infantil", "子供用ラグーン", "兒童潟湖"],
  hall: ["Simhall", "Swimming hall", "Svømmehal", "Svømmehall", "Uimahalli", "Sundhöll", "Schwimmhalle", "Piscine couverte", "Piscina cubierta", "Piscina coperta", "Zwemhal", "Pływalnia", "Piscina coberta", "屋内水泳場", "游泳館"],
  hallNr: ["Hall", "Hall", "Hal", "Hall", "Halli", "Salur", "Halle", "Hall", "Pabellón", "Sala", "Hal", "Hala", "Sala", "ホール", "館"],
  fitness: ["Motionssim", "Lap swimming", "Motionssvømning", "Mosjonssvømming", "Kuntouinti", "Æfingasund", "Bahnenschwimmen", "Nage en couloirs", "Nado libre", "Nuoto libero", "Banenzwemmen", "Pływanie rekreacyjne", "Natação livre", "コース遊泳", "泳道游泳"],
  saunas: ["Bastuavdelning", "Sauna area", "Saunaområde", "Badstueområde", "Saunamaailma", "Gufubaðssvæði", "Saunabereich", "Espace sauna", "Zona de saunas", "Area saune", "Saunagedeelte", "Strefa saun", "Área de saunas", "サウナエリア", "桑拿區"],
  wood: ["Vedeldad strandbastu", "Wood-fired lakeside sauna", "Brændefyret strandsauna", "Vedfyrt strandbadstue", "Puulämmitteinen rantasauna", "Viðarkynt strandgufubað", "Holzbeheizte Ufersauna", "Sauna au feu de bois au bord de l’eau", "Sauna de leña junto al agua", "Sauna a legna sulla riva", "Houtgestookte sauna aan het water", "Sauna nad wodą opalana drewnem", "Sauna a lenha à beira de água", "湖畔の薪サウナ", "湖畔柴燒桑拿"],
  electric: ["Eldriven strandbastu", "Electric lakeside sauna", "Elektrisk strandsauna", "Elektrisk strandbadstue", "Sähkölämmitteinen rantasauna", "Rafkynt strandgufubað", "Elektrische Ufersauna", "Sauna électrique au bord de l’eau", "Sauna eléctrica junto al agua", "Sauna elettrica sulla riva", "Elektrische sauna aan het water", "Sauna elektryczna nad wodą", "Sauna elétrica à beira de água", "湖畔の電気サウナ", "湖畔電熱桑拿"],
  climb: ["Klätterbassäng", "Climbing pool", "Klatrebassin", "Klatrebasseng", "Kiipeilyallas", "Klifurlaug", "Kletterbecken", "Bassin d’escalade", "Piscina de escalada", "Vasca per arrampicata", "Klimbad", "Basen wspinaczkowy", "Piscina de escalada", "クライミングプール", "攀岩池"],
  float: ["Flytzon", "Floating zone", "Flydezone", "Flytsone", "Kellunta-alue", "Flotsvæði", "Schwebebereich", "Zone de flottaison", "Zona de flotación", "Zona galleggiamento", "Drijfzone", "Strefa unoszenia się", "Zona de flutuação", "フローティングエリア", "漂浮區"],
  slope: ["Sluttande botten", "Sloping floor", "Skrå bund", "Skråbunn", "Kalteva pohja", "Hallandi botn", "Schräger Boden", "Fond incliné", "Fondo inclinado", "Fondo inclinato", "Hellende bodem", "Pochyłe dno", "Fundo inclinado", "傾斜床", "傾斜池底"],
  jungle: ["Djungelbad", "Jungle pool", "Junglebassin", "Jungelbasseng", "Viidakkoallas", "Frumskógarlaug", "Dschungelbad", "Bassin jungle", "Piscina de la selva", "Piscina a tema giungla", "Junglebad", "Basen dżungla", "Piscina da selva", "ジャングルプール", "叢林池"],
  public: ["Allmän bassäng", "Public pool", "Offentligt bassin", "Folkebadbasseng", "Yleisöallas", "Almenningslaug", "Öffentliches Becken", "Bassin public", "Piscina pública", "Piscina pubblica", "Openbaar bad", "Basen publiczny", "Piscina pública", "一般用プール", "公共泳池"],
  roman: ["Romersk bassäng", "Roman pool", "Romersk bassin", "Romersk basseng", "Roomalainen allas", "Rómversk laug", "Römisches Becken", "Bassin romain", "Piscina romana", "Vasca romana", "Romeins bad", "Basen rzymski", "Piscina romana", "ローマ式浴槽", "羅馬浴池"],
  youth: ["Ungdomsbassäng", "Youth pool", "Ungdomsbassin", "Ungdomsbasseng", "Nuorisoallas", "Unglingalaug", "Jugendbecken", "Bassin pour jeunes", "Piscina juvenil", "Vasca per ragazzi", "Jeugdbad", "Basen młodzieżowy", "Piscina juvenil", "青少年用プール", "青少年池"],
  circulate: ["Cirkulerande vatten", "Circulating water", "Cirkulerende vand", "Sirkulerende vann", "Kiertovesi", "Hringrásarvatn", "Umlaufwasser", "Eau en circulation", "Agua circulante", "Acqua in circolo", "Circulerend water", "Woda w obiegu", "Água em circulação", "循環水", "循環水"],
  level1: ["Våning 1", "Floor 1", "Etage 1", "Etasje 1", "1. kerros", "1. hæð", "Etage 1", "Niveau 1", "Planta 1", "Piano 1", "Verdieping 1", "Poziom 1", "Piso 1", "1階", "1樓"],
  steel: ["Stålbassäng", "Steel pool", "Stålbassin", "Stålbasseng", "Teräsallas", "Stállaug", "Stahlbecken", "Bassin en acier", "Piscina de acero", "Vasca in acciaio", "Stalen bad", "Basen stalowy", "Piscina de aço", "鋼製プール", "鋼製泳池"],
  new: ["Nya halldelen", "New wing", "Ny haldel", "Ny halldel", "Uusi halliosa", "Ný álma", "Neuer Hallenteil", "Nouvelle aile", "Ala nueva", "Nuova ala", "Nieuwe vleugel", "Nowe skrzydło", "Ala nova", "新館", "新館"],
  smaller: ["Mindre bassäng", "Smaller pool", "Mindre bassin", "Mindre basseng", "Pienempi allas", "Minni laug", "Kleineres Becken", "Bassin plus petit", "Piscina más pequeña", "Vasca più piccola", "Kleiner bad", "Mniejszy basen", "Piscina menor", "小さめのプール", "較小的池"],
  larger: ["Större bassäng", "Larger pool", "Større bassin", "Større basseng", "Suurempi allas", "Stærri laug", "Größeres Becken", "Bassin plus grand", "Piscina más grande", "Vasca più grande", "Groter bad", "Większy basen", "Piscina maior", "大きめのプール", "較大的池"],
  long: ["Långbana", "Long course", "Langbane", "Langbane", "Pitkä rata", "Langbraut", "Langbahn", "Grand bassin", "Piscina larga", "Vasca lunga", "Lange baan", "Długi tor", "Piscina longa", "長水路", "長水道"],
  short: ["Kortbana", "Short course", "Kortbane", "Kortbane", "Lyhyt rata", "Stuttbraut", "Kurzbahn", "Petit bassin", "Piscina corta", "Vasca corta", "Korte baan", "Krótki tor", "Piscina curta", "短水路", "短水道"],
  whole: ["Hela bassängen", "Entire pool", "Hele bassinet", "Hele bassenget", "Koko allas", "Öll laugin", "Ganzes Becken", "Bassin entier", "Piscina entera", "Intera vasca", "Hele bad", "Cały basen", "Piscina inteira", "プール全体", "全池"],
  sensory: ["Sensomotorik", "Sensory and motor skills", "Sansemotorik", "Sansemotorikk", "Sensomotoriikka", "Skynhreyfingar", "Sensomotorik", "Sensorimotricité", "Sensomotricidad", "Sensomotricità", "Sensomotoriek", "Sensomotoryka", "Sensoriomotricidade", "感覚運動", "感覺動作"],
  cave: ["Grottbassäng", "Cave pool", "Grottebassin", "Grottebasseng", "Luola-allas", "Hellislaug", "Grottenbecken", "Bassin grotte", "Piscina en cueva", "Vasca in grotta", "Grotbad", "Basen jaskiniowy", "Piscina em gruta", "洞窟プール", "洞穴池"],
  age05: ["0–5 år", "Ages 0–5", "0–5 år", "0–5 år", "0–5 vuotta", "0–5 ára", "0–5 Jahre", "0–5 ans", "0–5 años", "0–5 anni", "0–5 jaar", "0–5 lat", "0–5 anos", "0～5歳", "0–5歲"],
  persons14: ["14 personer", "14 people", "14 personer", "14 personer", "14 henkilöä", "14 manns", "14 Personen", "14 personnes", "14 personas", "14 persone", "14 personen", "14 osób", "14 pessoas", "14人", "14人"],
  bounded: ["Avgränsat område", "Enclosed area", "Afgrænset område", "Avgrenset område", "Rajattu alue", "Afmarkað svæði", "Abgegrenzter Bereich", "Zone délimitée", "Zona delimitada", "Area delimitata", "Afgebakend gebied", "Wydzielony obszar", "Zona delimitada", "区画エリア", "限定區域"],
  cool: ["Svalare", "Cooler", "Køligere", "Kjøligere", "Viileämpi", "Kaldara", "Kühler", "Plus frais", "Más fría", "Più fresca", "Koeler", "Chłodniejszy", "Mais fresca", "低めの水温", "較涼"],
  greenhouse: ["I växthus", "In a greenhouse", "I drivhus", "I drivhus", "Kasvihuoneessa", "Í gróðurhúsi", "Im Gewächshaus", "Sous serre", "En invernadero", "In serra", "In een kas", "W szklarni", "Em estufa", "温室内", "溫室內"],
  steam: ["Ångande bassäng", "Steaming pool", "Dampende bassin", "Dampende basseng", "Höyryävä allas", "Rjúkandi laug", "Dampfendes Becken", "Bassin fumant", "Piscina humeante", "Vasca fumante", "Dampend bad", "Parujący basen", "Piscina fumegante", "湯気の立つ浴槽", "蒸氣熱池"],
  rock: ["Klippbassäng", "Rock pool", "Klippebassin", "Klippebasseng", "Kallioallas", "Klettalaug", "Felsenbecken", "Bassin rocheux", "Piscina de roca", "Vasca nella roccia", "Rotsbad", "Basen skalny", "Piscina de rocha", "岩風呂", "岩石池"],
  tidal: ["Tidvattenbassäng", "Tidal pool", "Tidevandsbassin", "Tidevannsbasseng", "Vuorovesiallas", "Sjávarfallalaug", "Gezeitenbecken", "Bassin de marée", "Piscina de mareas", "Vasca di marea", "Getijdenbad", "Basen pływowy", "Piscina de maré", "潮だまり", "潮汐池"],
  levels: ["Två nivåer", "Two levels", "To niveauer", "To nivåer", "Kaksi tasoa", "Tvö þrep", "Zwei Ebenen", "Deux niveaux", "Dos niveles", "Due livelli", "Twee niveaus", "Dwa poziomy", "Dois níveis", "2段式", "雙層"],
  forest: ["Skogsbassäng", "Forest pool", "Skovbassin", "Skogsbasseng", "Metsäallas", "Skógarlaug", "Waldbecken", "Bassin forestier", "Piscina del bosque", "Piscina nel bosco", "Bosbad", "Basen leśny", "Piscina na floresta", "森のプール", "森林池"],
  above: ["Ovanför simbassängen", "Above the swimming pool", "Over svømmebassinet", "Ovenfor svømmebassenget", "Uima-altaan yläpuolella", "Ofan við sundlaugina", "Oberhalb des Schwimmbeckens", "Au-dessus du bassin de natation", "Sobre la piscina de natación", "Sopra la piscina", "Boven het zwembad", "Powyżej basenu pływackiego", "Acima da piscina", "水泳プールの上方", "游泳池上方"],
  hotter: ["Varmare badtunna", "Hotter tub", "Varmere kar", "Varmere badestamp", "Kuumempi palju", "Heitari pottur", "Heißeres Badefass", "Bain plus chaud", "Baño más caliente", "Vasca più calda", "Heter bad", "Cieplejsza balia", "Banho mais quente", "高温の浴槽", "較熱浴池"],
  floating: ["Flytande", "Floating", "Flydende", "Flytende", "Kelluva", "Fljótandi", "Schwimmend", "Flottant", "Flotante", "Galleggiante", "Drijvend", "Pływający", "Flutuante", "水上浮遊式", "漂浮式"],
  shore: ["På stranden", "On shore", "På bredden", "På land", "Rannalla", "Á landi", "Am Ufer", "Sur la rive", "En la orilla", "Sulla riva", "Aan de oever", "Na brzegu", "Na margem", "岸辺", "岸邊"],
  stream: ["Naturlig badbäck", "Natural bathing stream", "Naturligt badevandløb", "Naturlig badebekk", "Luonnon uimapaikka purossa", "Náttúrulegur baðlækur", "Natürlicher Badebach", "Ruisseau de baignade naturel", "Arroyo natural para bañarse", "Ruscello naturale balneabile", "Natuurlijke zwembeek", "Naturalny strumień kąpielowy", "Ribeiro natural para banhos", "天然の入浴用小川", "天然戲水溪"],
  lakebath: ["Sammanhängande bad i Laugarvatn med olika djup och temperaturer", "Linked baths extending into Laugarvatn with varying depths and temperatures", "Forbundne bade i Laugarvatn med forskellig dybde og temperatur", "Sammenhengende bad i Laugarvatn med ulik dybde og temperatur", "Laugarvatnin yhdistetyt altaat, vaihtelevat syvyydet ja lämpötilat", "Samtengdar laugar í Laugarvatni með mismunandi dýpi og hita", "Verbundene Becken im Laugarvatn mit unterschiedlicher Tiefe und Temperatur", "Bassins reliés dans le Laugarvatn, profondeurs et températures variables", "Baños conectados en Laugarvatn de distinta profundidad y temperatura", "Vasche collegate nel Laugarvatn con profondità e temperature diverse", "Verbonden baden in Laugarvatn met verschillende diepten en temperaturen", "Połączone baseny w Laugarvatn o różnej głębokości i temperaturze", "Banhos ligados no Laugarvatn com temperaturas e profundidades diferentes", "ラウガルヴァトン湖に延びる深さと水温の異なる連結浴槽", "延伸至 Laugarvatn 湖的相連浴池，深度及水溫各異"],
  lake: ["Sjövattenbassäng", "Lake water pool", "Søvandsbassin", "Basseng med innsjøvann", "Järvivesiallas", "Vatn úr stöðuvatni", "Seewasserbecken", "Bassin d’eau de lac", "Piscina con agua de lago", "Piscina con acqua di lago", "Bad met meerwater", "Basen z wodą jeziorną", "Piscina com água do lago", "湖水プール", "湖水池"],
  thermal: ["Termalpool", "Thermal pool", "Termalbassin", "Termalbasseng", "Terminen allas", "Hveralaug", "Thermalbecken", "Bassin thermal", "Piscina termal", "Vasca termale", "Thermaalbad", "Basen termalny", "Piscina termal", "温泉プール", "溫泉池"],
  pirate: ["Piratskepp", "Pirate ship", "Piratskib", "Piratskip", "Merirosvolaiva", "Sjóræningjaskip", "Piratenschiff", "Bateau pirate", "Barco pirata", "Nave pirata", "Piratenschip", "Statek piracki", "Navio pirata", "海賊船", "海盜船"],
  bySauna: ["Vid bastun", "By the sauna", "Ved saunaen", "Ved badstuen", "Saunan vieressä", "Við gufubaðið", "An der Sauna", "Près du sauna", "Junto a la sauna", "Accanto alla sauna", "Bij de sauna", "Obok sauny", "Junto à sauna", "サウナ横", "桑拿旁"],
  round: ["Rund", "Round", "Rundt", "Rundt", "Pyöreä", "Hringlaga", "Rund", "Rond", "Redonda", "Rotonda", "Rond", "Okrągły", "Redonda", "円形", "圓形"],
  fresh: ["Sötvattenbassäng", "Freshwater pool", "Ferskvandsbassin", "Ferskvannsbasseng", "Makean veden allas", "Ferskvatnslaug", "Süßwasserbecken", "Bassin d’eau douce", "Piscina de agua dulce", "Piscina di acqua dolce", "Zoetwaterbad", "Basen słodkowodny", "Piscina de água doce", "淡水プール", "淡水池"],
  japan: ["Japansk stil", "Japanese style", "Japansk stil", "Japansk stil", "Japanilaistyylinen", "Japanskur stíll", "Japanischer Stil", "Style japonais", "Estilo japonés", "Stile giapponese", "Japanse stijl", "Styl japoński", "Estilo japonês", "和風", "日式"],
  clover: ["Klöverform", "Clover shape", "Kløverform", "Kløverform", "Apilanmuotoinen", "Smáralaga", "Kleeblattform", "Forme de trèfle", "Forma de trébol", "A trifoglio", "Klavervorm", "Kształt koniczyny", "Forma de trevo", "クローバー形", "三葉草形"],
  cinema: ["Poolbio", "Pool cinema", "Poolbiograf", "Bassengkino", "Allaselokuvateatteri", "Bíó í laug", "Poolkino", "Cinéma aquatique", "Cine acuático", "Cinema in piscina", "Zwembadbioscoop", "Kino w basenie", "Cinema na piscina", "プールシネマ", "水上電影院"],
  garden: ["I trädgården", "In the garden", "I haven", "I hagen", "Puutarhassa", "Í garðinum", "Im Garten", "Dans le jardin", "En el jardín", "In giardino", "In de tuin", "W ogrodzie", "No jardim", "庭園内", "花園內"],
  cellar: ["I potatiskällaren", "In the potato cellar", "I kartoffelkælderen", "I potetkjelleren", "Perunakellarissa", "Í kartöflukjallaranum", "Im Kartoffelkeller", "Dans la cave à pommes de terre", "En la bodega de patatas", "Nella cantina delle patate", "In de aardappelkelder", "W piwnicy na ziemniaki", "Na cave das batatas", "じゃがいも貯蔵庫内", "馬鈴薯地窖內"],
  playroom: ["Lekrum", "Playroom", "Legerum", "Lekerom", "Leikkihuone", "Leikherbergi", "Spielzimmer", "Salle de jeux", "Sala de juegos", "Sala giochi", "Speelkamer", "Pokój zabaw", "Sala de jogos", "プレイルーム", "遊戲室"],
  terrace: ["Terrass", "Terrace", "Terrasse", "Terrasse", "Terassi", "Verönd", "Terrasse", "Terrasse", "Terraza", "Terrazza", "Terras", "Taras", "Terraço", "テラス", "露台"],
  swirl: ["Virvelbassäng", "Vortex pool", "Hvirvelbassin", "Virvelbasseng", "Pyörreallas", "Hringiðulaug", "Strudelbecken", "Bassin à tourbillon", "Piscina de remolinos", "Vasca a vortice", "Kolkenbad", "Basen wirowy", "Piscina de redemoinho", "渦流プール", "漩渦池"],
  openroof: ["Öppningsbart tak", "Retractable roof", "Oplukkeligt tag", "Åpningsbart tak", "Avattava katto", "Opnanlegt þak", "Öffnungsfähiges Dach", "Toit ouvrant", "Techo retráctil", "Tetto apribile", "Schuifdak", "Otwierany dach", "Teto retrátil", "開閉式屋根", "開合式屋頂"],
  outpart: ["Utomhusdel", "Outdoor section", "Udendørs del", "Utedel", "Ulko-osa", "Útihluti", "Außenbereich", "Partie extérieure", "Zona exterior", "Parte esterna", "Buitengedeelte", "Część zewnętrzna", "Zona exterior", "屋外部分", "室外部分"],
  other: ["Övriga bassänger", "Other pools", "Andre bassiner", "Andre bassenger", "Muut altaat", "Aðrar laugar", "Weitere Becken", "Autres bassins", "Otras piscinas", "Altre vasche", "Overige baden", "Pozostałe baseny", "Outras piscinas", "その他のプール", "其他泳池"],
  adjust: ["Justerbar längd", "Adjustable length", "Justerbar længde", "Justerbar lengde", "Säädettävä pituus", "Stillanleg lengd", "Verstellbare Länge", "Longueur réglable", "Longitud ajustable", "Lunghezza regolabile", "Verstelbare lengte", "Regulowana długość", "Comprimento ajustável", "長さ調整可", "長度可調"],
  still: ["Stilla vatten", "Still water", "Stille vand", "Stille vann", "Tyyni vesi", "Kyrrt vatn", "Ruhiges Wasser", "Eau calme", "Agua tranquila", "Acqua calma", "Rustig water", "Spokojna woda", "Água calma", "静水", "靜水"],
  marked: ["Banmarkeringar", "Lane markings", "Banemarkeringer", "Banemerking", "Ratamerkinnät", "Brautamerkingar", "Bahnmarkierungen", "Marquage des couloirs", "Carriles señalizados", "Corsie segnate", "Baanmarkeringen", "Oznaczenia torów", "Pistas marcadas", "コース表示", "泳道標線"],
  bubbleJets: ["Bubblor", "Bubbles", "Bobler", "Bobler", "Poreita", "Loftbólur", "Sprudel", "Bulles", "Burbujas", "Bolle", "Bubbels", "Bąbelki", "Bolhas", "気泡", "氣泡"],
  pond: ["Baddamm", "Swimming pond", "Badesø", "Badedam", "Uimalampi", "Baðtjörn", "Badeteich", "Étang de baignade", "Estanque de baño", "Laghetto balneabile", "Zwemvijver", "Staw kąpielowy", "Lago de banho", "遊泳池", "游泳水塘"],
  middle: ["Mellersta", "Middle", "Midterste", "Midtre", "Keskimmäinen", "Miðja", "Mitte", "Central", "Central", "Centrale", "Middelste", "Środkowy", "Central", "中段", "中層"],
  flow: ["Strömbassäng", "Current pool", "Strømbassin", "Strømbasseng", "Virtausallas", "Straumlaug", "Strömungsbecken", "Bassin à courant", "Piscina con corriente", "Vasca con corrente", "Stroombad", "Basen z prądem", "Piscina com corrente", "流水プール", "流水池"],
  sofa: ["Soffpool", "Pool with sofa seating", "Sofabassin", "Sofabasseng", "Sohva-allas", "Sófalaug", "Sofabecken", "Bassin avec banquette", "Piscina con sofá", "Vasca con divano", "Sofabad", "Basen z kanapą", "Piscina com sofá", "ソファ付きプール", "沙發池"],
  lanes: ["Banor", "Lanes", "Baner", "Baner", "Radat", "Brautir", "Bahnen", "Couloirs", "Carriles", "Corsie", "Banen", "Tory", "Pistas", "コース", "泳道"],
  tub: ["Badtunna", "Hot tub", "Varmt kar", "Badestamp", "Palju", "Heitur pottur", "Badefass", "Bain chaud", "Baño caliente", "Vasca calda", "Warm bad", "Gorąca balia", "Banho quente", "温浴槽", "熱水浴池"],
  lounge: ["Loungepool", "Lounge pool", "Loungepool", "Loungebasseng", "Oleskeluallas", "Hvíldarlaug", "Loungebecken", "Bassin lounge", "Piscina de descanso", "Vasca lounge", "Loungebad", "Basen wypoczynkowy", "Piscina de descanso", "ラウンジプール", "休憩池"],
  oasis: ["Oasbassäng", "Oasis pool", "Oasebassin", "Oasebasseng", "Keidasallas", "Vinjarlaug", "Oasenbecken", "Bassin oasis", "Piscina oasis", "Piscina oasi", "Oasebad", "Basen oaza", "Piscina oásis", "オアシスプール", "綠洲池"],
  panorama: ["Panoramapool", "Panoramic pool", "Panoramabassin", "Panoramabasseng", "Panoraama-allas", "Útsýnislaug", "Panoramabecken", "Piscine panoramique", "Piscina panorámica", "Piscina panoramica", "Panoramabad", "Basen panoramiczny", "Piscina panorâmica", "展望プール", "景觀池"],
  splashes: ["Plaskbassänger", "Paddling pools", "Soppebassiner", "Plaskebassenger", "Kahluualtaat", "Vaðlaugar", "Planschbecken", "Pataugeoires", "Piscinas de chapoteo", "Piscine basse", "Peuterbaden", "Brodziki", "Piscinas infantis rasas", "水遊びプール", "戲水池區"],
  multis: ["Multibassänger", "Multipurpose pools", "Multibassiner", "Flerbruksbassenger", "Monitoimialtaat", "Fjölnotalaugar", "Mehrzweckbecken", "Bassins polyvalents", "Piscinas multiusos", "Vasche polifunzionali", "Multifunctionele baden", "Baseny wielofunkcyjne", "Piscinas multiusos", "多目的プール", "多功能池區"],
  less: ["Mindre", "Smaller", "Mindre", "Mindre", "Pienemmät", "Minni", "Kleiner", "Plus petits", "Más pequeñas", "Più piccole", "Kleiner", "Mniejsze", "Menores", "小さめ", "較小"],
  adventures: ["Äventyrsbassänger", "Adventure pools", "Eventyrbassiner", "Eventyrbassenger", "Elämysaltaat", "Ævintýralaugar", "Erlebnisbecken", "Bassins aventure", "Piscinas de aventuras", "Piscine avventura", "Avonturenbaden", "Baseny przygodowe", "Piscinas de aventura", "アドベンチャープール", "探險池區"],
  therapies: ["Terapibassänger", "Therapy pools", "Terapibassiner", "Terapibassenger", "Terapia-altaat", "Meðferðarlaugar", "Therapiebecken", "Bassins thérapeutiques", "Piscinas terapéuticas", "Vasche terapeutiche", "Therapiebaden", "Baseny terapeutyczne", "Piscinas terapêuticas", "療法用プール", "水療池區"],
  teachZone: ["Undervisningsdel", "Teaching area", "Undervisningsområde", "Opplæringsområde", "Opetusalue", "Kennslusvæði", "Lehrbereich", "Zone d’apprentissage", "Zona de enseñanza", "Zona didattica", "Leszone", "Strefa nauki pływania", "Zona de aprendizagem", "水泳指導エリア", "教學區"],
  activities: ["Aktivitetsbassänger", "Activity pools", "Aktivitetsbassiner", "Aktivitetsbassenger", "Liikunta-altaat", "Hreyfilaugar", "Aktivbecken", "Bassins d’activités", "Piscinas de actividades", "Vasche per attività", "Activiteitenbaden", "Baseny do ćwiczeń", "Piscinas de atividades", "アクティビティプール", "活動池區"],
  babyZone: ["Babyområde", "Baby area", "Babyområde", "Babyområde", "Vauvojen alue", "Ungbarnasvæði", "Babybereich", "Espace bébés", "Zona de bebés", "Area neonati", "Babyzone", "Strefa niemowląt", "Zona para bebés", "乳児エリア", "嬰兒區"],
  toddlerZone: ["Småbarnsområde", "Toddler area", "Småbørnsområde", "Småbarnsområde", "Taaperoalue", "Smábarnasvæði", "Kleinkinderbereich", "Espace tout-petits", "Zona para los más pequeños", "Area per i più piccoli", "Peuterzone", "Strefa maluchów", "Zona para crianças pequenas", "幼児エリア", "幼兒區"],
  relaxes: ["Relaxpooler", "Relaxation pools", "Velværebassiner", "Velværebassenger", "Rentoutumisaltaat", "Slökunarlaugar", "Entspannungsbecken", "Bassins de détente", "Piscinas de relajación", "Vasche relax", "Ontspanningsbaden", "Baseny relaksacyjne", "Piscinas de relaxamento", "リラクゼーションプール", "休閒池區"],
  toddlers: ["Småbarnsbassänger", "Toddler pools", "Småbørnsbassiner", "Småbarnsbassenger", "Taaperoaltaat", "Smábarnalaugar", "Kleinkinderbecken", "Bassins pour tout-petits", "Piscinas para los más pequeños", "Vasche per i più piccoli", "Peuterbaden", "Baseny dla maluchów", "Piscinas para crianças pequenas", "幼児用プール", "幼兒池區"],
  plays: ["Lekbassänger", "Play pools", "Legebassiner", "Lekebassenger", "Leikkialtaat", "Leiklaugar", "Spielbecken", "Bassins ludiques", "Piscinas de juegos", "Vasche giochi", "Speelbaden", "Baseny do zabawy", "Piscinas lúdicas", "遊び用プール", "遊戲池區"],
  champagne: ["Champagnebubblor", "Champagne bubbles", "Champagnebobler", "Champagnebobler", "Samppanjakuplat", "Kampavínsbólur", "Champagnerblasen", "Bulles de champagne", "Burbujas de champán", "Bolle di champagne", "Champagnebubbels", "Bąbelki szampana", "Bolhas de champanhe", "シャンパンバブル", "香檳氣泡"],
  rebuilt: ["Ombyggd", "Rebuilt", "Ombygget", "Ombygd", "Uudelleen rakennettu", "Endurbyggð", "Umgebaut", "Reconstruit", "Reconstruida", "Ricostruita", "Herbouwd", "Przebudowany", "Reconstruída", "改築", "重建"],
  laundry: ["Tvättbassäng", "Laundry pool", "Vaskebassin", "Vaskebasseng", "Pesuallas", "Þvottalaug", "Waschbecken", "Bassin de lavage", "Lavadero", "Vasca per il bucato", "Wasbad", "Basen do prania", "Tanque de lavagem", "洗濯池", "洗衣池"],
  sheep: ["Fårbassäng", "Sheep pool", "Fårebassin", "Sauebasseng", "Lammasallas", "Fjárlaug", "Schafbecken", "Bassin des moutons", "Piscina de ovejas", "Vasca delle pecore", "Schapenbad", "Basen dla owiec", "Piscina das ovelhas", "羊の池", "羊池"],
  tourists: ["Turistbassäng", "Tourists’ pool", "Turistbassin", "Turistbasseng", "Matkailija-allas", "Ferðamannalaug", "Touristenbecken", "Bassin des touristes", "Piscina de turistas", "Vasca dei turisti", "Toeristenbad", "Basen turystów", "Piscina dos turistas", "観光客用プール", "遊客池"],
  cascade: ["Kaskadbassäng", "Cascade pool", "Kaskadebassin", "Kaskadebasseng", "Vesiputousallas", "Fossalaug", "Kaskadenbecken", "Bassin des cascades", "Piscina de cascadas", "Vasca delle cascate", "Watervalbad", "Basen kaskadowy", "Piscina de cascatas", "滝のプール", "瀑布池"],
  valley: ["Dalbassäng", "Valley pool", "Dalbassin", "Dalbasseng", "Laaksoallas", "Dalalaug", "Talbecken", "Bassin de la vallée", "Piscina del valle", "Vasca della valle", "Dalbad", "Basen w dolinie", "Piscina do vale", "谷のプール", "山谷池"],
  onsen: ["Onsenbad", "Onsen bath", "Onsen-bad", "Onsen-bad", "Onsen-kylpy", "Onsen-bað", "Onsen-Bad", "Bain onsen", "Baño onsen", "Bagno onsen", "Onsenbad", "Kąpiel onsen", "Banho onsen", "温泉風呂", "溫泉浴池"],
  fire: ["Eldbassäng", "Fire pool", "Ildbassin", "Ildbasseng", "Tuliallas", "Eldlaug", "Feuerbecken", "Bassin de feu", "Piscina de fuego", "Vasca del fuoco", "Vuurbad", "Basen ognia", "Piscina de fogo", "火のプール", "火池"],
  ice: ["Isbassäng", "Ice pool", "Isbassin", "Isbasseng", "Jääallas", "Íslaug", "Eisbecken", "Bassin de glace", "Piscina de hielo", "Vasca del ghiaccio", "IJsbad", "Basen lodowy", "Piscina de gelo", "氷のプール", "冰池"],
  exercise: ["Motion och simundervisning", "Fitness and swimming lessons", "Motion og læring", "Mosjon og svømmeopplæring", "Kuntouinti ja uimaopetus", "Hreyfing og sundkennsla", "Sport und Schwimmunterricht", "Natation et apprentissage", "Ejercicio y aprendizaje", "Allenamento e lezioni di nuoto", "Bewegen en zwemles", "Trening i nauka pływania", "Exercício e aulas de natação", "運動と水泳指導", "運動與游泳教學"],
  heatedPools: ["Uppvärmda bassänger", "Heated pools", "Opvarmede bassiner", "Oppvarmede bassenger", "Lämmitetyt altaat", "Upphitaðar laugar", "Beheizte Becken", "Bassins chauffés", "Piscinas climatizadas", "Vasche riscaldate", "Verwarmde baden", "Baseny podgrzewane", "Piscinas aquecidas", "温水プール", "溫水泳池"],
} satisfies Record<string, Row>;

const ui = { in: "indoor", out: "outdoor", spa: "spa", sauna: "sauna", tower: "divingTower", relaxZone: "relaxArea" } as const;
type Part = keyof typeof terms | keyof typeof ui | `=${string}`;

// Exact, complete labels only. "=" marks literal measurements, numbers and proper names.
// Never replace fragments of operator prose or mutate names used as programme identifiers.
const labels = new Map<string, readonly Part[]>();
function register(parts: readonly Part[], ...names: string[]) {
  for (const name of names) labels.set(normalize(name), parts);
}
function normalize(name: string) {
  return name.normalize("NFC").replaceAll("\u00ad", "").trim().replace(/\s+/gu, " ").toLowerCase();
}

register(["=Prosecco", "pools", "out"], "Proseccopooler, utomhus");
register(["springs", "out"], "Varma källor, utomhus");
register(["springs", "in"], "Varma källor inomhus");
register(["massage", "out"], "Massagepool utomhus");
register(["woodTubs"], "Vedeldade badtunnor");
register(["=Tårtan"], "Tårtan");
register(["=Champagne", "pool"], "Champagnepoolen");
register(["bubble", "relaxZone"], "Bubbelpoolen i relaxavdelningen");
register(["cold"], "Kallkar");
register(["cold", "=Bastuoas"], "Kallkar i Bastuoas");
register(["cold", "roofTerrace"], "Kallbadstunna på takterrassen");
register(["bubbles", "relaxZone"], "Bubbelpooler i relaxavdelningen");
register(["bubble", "relaxZone"], "Bubbelpool i relaxen");
register(["newpool", "therapy"], "Nya terapibassängen");
register(["bubbles", "in"], "Jacuzzier inomhus");
register(["spring", "still", "out"], "Stilla varm källa utomhus");
register(["bubbles", "in"], "Bubbelpooler inomhus");
register(["=Twin", "massage", "out"], "Twinmassagepool utomhus");
register(["bubble", "park"], "Bubbelpool i äventyrsbadet");
register(["bubble", "relaxZone"], "Bubbelpool i Relaxen");
register(["cold", "out", "relaxZone"], "Kallpool utomhus i Relaxen");
register(["heated", "spa", "out"], "Uppvärmt spabad utomhus");
register(["cold", "=Värmekällan"], "Kallpoolen i Värmekällan");
register(["cold", "relaxZone"], "Kallpool i relaxavdelningen");
register(["cold", "in"], "Kallpool inomhus");
register(["spring", "out", "=Hokasjön"], "Varm källa utomhus vid Hokasjön");
register(["massage", "warmWater", "out", "covered"], "Varm hydromassagepool utomhus under tak");
register(["tub", "out"], "Varmt utekar");
register(["bubble", "in"], "Inomhusjacuzzi");
register(["splash", "in"], "Plaskpool inomhus");
register(["bubble", "=Rooftop"], "Jacuzzi på Rooftop");
register(["cold", "entranceFloor"], "Kallbad (entréplan)");
register(["cold", "out"], "Kallvattenpool utomhus");
register(["cold"], "Kalldip");
register(["bubble", "level4"], "Bubbelpool på plan 4");
register(["meditation"], "Meditationspool");
register(["kids", "splash"], "Barnbassängen med plaskdel");
register(["=Trippelpool"], "Trippelpool");
register(["=Lundbybadet", "outdoor"], "Lundbybadets utomhusbad");
register(["cold", "relaxZone"], "Kallpool i Relaxen");
register(["spring", "=River Relax"], "Varma källan i River Relax");
register(["=Det Grunda", "warm"], "Det Grunda, varmpool");
register(["=Det Djupa", "warm"], "Det Djupa, varmpool");
register(["bubble", "out"], "Jacuzzi utomhus");
register(["outdoor", "extra"], "Ytterligare utomhuspool");
register(["infinity", "spa"], "Infinitypool i Spa");
register(["saltCave", "spa"], "Saltgrotta i Spa");
register(["=Lilla Söderhavet"], "Lilla Söderhavet");
register(["cold", "relaxZone"], "Kallbadet (relax)");
register(["icehole", "=Ritual", "spa"], "Isvak i ritualspaet");
register(["=Vinhuset", "outdoor"], "Vinhusets utomhuspool");
register(["outdoor", "summer"], "Separat utomhuspool sommartid");
register(["massage"], "Massagepool");
register(["bubble", "out", "relaxZone"], "Bubbelpool utomhus i Relaxen");
register(["indoor", "still", "relaxZone"], "Stilla pool inomhus i Relaxen");
register(["roomTemp"], "Rumstempererad pool");
register(["springs"], "Varma källor");
register(["=Diamantpoolen"], "Diamantpoolen");
register(["compact", "seated", "out"], "Liten sittpool utomhus");
register(["bubble", "park"], "Bubbelpool i upplevelsebadet");
register(["cold", "=Romerska badet"], "Kallbassäng i Romerska badet");
register(["cold", "springWater"], "Kallbad med källvatten");
register(["roof", "out"], "Takpool utomhus");
register(["coldSource"], "Kallkälla");
register(["massage"], "Hydromassagebad");
register(["splash", "out"], "Plaskpool vid sommarbadet");
register(["forest"], "Skogspoolen");
register(["=Blompoolen"], "Blompoolen");
register(["=Djävulens gryta"], "Djävulens gryta");
register(["ice"], "Ispoolen");
register(["=Himmelspoolen"], "Himmelspoolen");
register(["climb"], "Klätterbassängen");
register(["massage"], "Massagepoolen");
register(["indoor", "still"], "Stilla inomhuspool");
register(["ice"], "Iskallbad");
register(["bubble", "out"], "Utomhusjacuzzi");
register(["coldSource", "in"], "Kalla källan inomhus");
register(["cold", "bySauna", "out"], "Kallbadet vid utebastun");
register(["carbonBath"], "Kolsyrebadet");
register(["=Bergrumsbadet"], "Bergrumsbadet");
register(["bubble", "out", "relaxZone", "=18+"], "Bubbelpool utomhus (relax 18+)");
register(["=Valkealatalo", "shoreSauna"], "Valkealatalon rantasauna");
register(["lappoSharedShoreSaunas"], "Strandbastur – allmän sommarbastu");
register(["lappoPrivateHarbourSaunas"], "Hamnbastur – privat bokning");
register(["=Laivaranta", "winterSauna"], "Laivarannan talvisauna");
register(["walking"], "Kävelyallas");
register(["bubble", "out"], "Utomhus bubbelpool");
register(["=Aqua", "pool"], "Aquabassängen");
register(["=Aqua Nova", "outdoor"], "Aqua Novas utebassäng");
register(["=Arena", "pool"], "Arenabassängen");
register(["=Badgallerian", "warm"], "Badgallerians varmbassäng");
register(["=Bråhögsbadets", "outdoor"], "Bråhögsbadets friluftsbad");
register(["=Bubblan", "family"], "Familjedelen Bubblan");
register(["=Champagne", "indoor"], "Champagnepool inomhus");
register(["=Champagne", "outdoor"], "Champagnepool, utomhus");
register(["=Champagne", "pool"], "Champagnepool");
register(["=Curman", "warm"], "Curmans varma pool");
register(["=Delsbo", "outdoor"], "Utebadet i Delsbo");
register(["=Ekbacksbadet", "out"], "Ekbacksbadet utomhus");
register(["=Eriksdalsbadets", "outdoors"], "Eriksdalsbadets utomhusbassänger");
register(["=Fagerstahallens", "outdoor"], "Fagerstahallens utomhusbad");
register(["=Ferðamannapollur", "tourists", "=2017", "rebuilt", "=2023"], "Ferðamannapollur (Tourists pool, 2017, rebuilt 2023)");
register(["=Fjárpollur", "sheep", "=1935"], "Fjárpollur (Sheep pool, 1935)");
register(["=Fjärran Höjderbadets", "outdoor"], "Fjärran Höjderbadets utebad");
register(["=Flintholm", "hall"], "Flintholm Svømmehal");
register(["=Flintholm", "spa"], "Flintholm Kurbad");
register(["=Frederiksberg", "hall"], "Frederiksberg Svømmehal");
register(["=Frederiksberg", "spa"], "Frederiksberg Kurbad");
register(["=Galtarhryggslaug", "nature"], "Galtarhryggslaug (náttúrulaug)");
register(["=Giljaböðin", "geo", "=×2", "=30–41 °C"], "Giljaböðin — two geothermal pools, 30–41°C");
register(["=Gladsaxe", "outdoor"], "Gladsaxe Friluftsbad");
register(["=Himlabadets", "outdoor"], "Himlabadets utebad");
register(["=Hjortviken Pool Club", "out"], "Hjortviken Pool Club utomhus");
register(["=Hyvinkään Sveitsin", "outdoor"], "Hyvinkään Sveitsin ulkouimala");
register(["=Inkariket", "playzone"], "Leklandskapet Inkariket");
register(["=Jacuzzi", "in"], "Jacuzzi inomhus");
register(["=Kapelluddens", "outdoors"], "Kapelluddens utomhuspooler");
register(["=Karlskrona", "hall"], "Karlskrona simhall");
register(["=Karlskrona", "hall", "warmWater"], "Karlskrona varmbadhus");
register(["=Karlsrobadets", "outdoor"], "Karlsrobadets utomhusbad");
register(["=Katariinan", "outdoor"], "Katariinan maauimala");
register(["=Keravan", "outdoor"], "Keravan maauimala");
register(["=Klosterbadet", "salt"], "Klosterbadet, saltvattenpool");
register(["=Kuldi", "cold"], "Kuldi cold plunge");
register(["=Köllerna", "park"], "Köllerna upplevelsebad");
register(["=Laugarás Lagoon", "=38–40 °C", "levels"], "Laugarás Lagoon (38-40 °C, two-level)");
register(["=Leppävaaran", "outdoor"], "Leppävaaran maauimala");
register(["=Lindin", "pool", "=1"], "Lindin laug 1");
register(["=Lindin", "pool", "=2"], "Lindin laug 2");
register(["=Lugnets", "outdoor"], "Lugnets utebad");
register(["=Lundbybadet", "outdoor"], "Lundbybadet utomhusbad");
register(["=Midgårdsbadet", "outdoor"], "Midgårdsbadet utomhusbad");
register(["=Nossebrobadets", "outdoor"], "Nossebrobadets utebad");
register(["=Odenbadets", "outdoor"], "Odenbadets utebad");
register(["=PAM’s", "outdoor"], "PAM’s, utomhuspool");
register(["=Pite Havsbad", "outdoor"], "Pite Havsbad utomhuspool");
register(["=Rosenkällan", "outdoor"], "Rosenkällan, utomhuspool");
register(["=Rödeby", "outdoor"], "Rödeby utebad");
register(["=Sagopool", "middle"], "Mellan Sagopool");
register(["=Sagopool", "upper"], "Övre Sagopool");
register(["=Sjön", "outdoor"], "Sjön (utomhuspool)");
register(["=Spacebowl", "pool"], "Spacebowlbassängen");
register(["=Stora Blå", "out"], "Stora Blå utomhus");
register(["=Stora Blå", "warm"], "Stora Blå, varmbassäng");
register(["=Stödehusets", "outdoor"], "Stödehusets utebad");
register(["=The Treat Club", "indoor"], "The Treat Club, inomhuspool");
register(["=The Treat Garden", "outdoor"], "The Treat Garden, utomhuspool");
register(["=Tinnis", "outdoor"], "Tinnis utomhusbad");
register(["=Tjärnen", "indoor"], "Tjärnen (inomhuspool)");
register(["=Tommolansalmi", "electric"], "Tommolansalmen sähkölämmitteinen rantasauna");
register(["=Tommolansalmi", "wood"], "Tommolansalmen puulämmitteinen rantasauna");
register(["=Tornkällan", "indoor"], "Tornkällan, inomhuspool");
register(["=Trollhättans", "outdoor"], "Trollhättans utebad");
register(["=Ugglebadet", "out"], "Ugglebadet utomhus");
register(["=Vaken", "cold"], "Vaken (kallbad)");
register(["=Valbobadets", "outdoor"], "Valbobadets utomhusbad");
register(["=Varmbadhuset", "pools"], "Varmbadhusets bassänger");
register(["=Vatnaveröld", "park"], "Vatnaveröld vatnsleikjagarður");
register(["=Vendelbadet", "outdoor"], "Vendelbadet utomhusbad");
register(["=Vestbad", "outdoor"], "Vestbad Friluftsbad");

register(["=Viikinkisauna", "saunas"], "Viikinkisaunan Saunamaailma");
register(["=Vilanbadets", "outdoor"], "Vilanbadets utomhusbad");
register(["=Väggabadets", "outdoor"], "Väggabadets utebad");
register(["activities"], "Aktivitetsbassängerna");
register(["activity"], "Aktivitetsbasseng", "Liikunta-allas", "Jumppa-allas", "Exercise pool", "Aktivitetsbassin", "Aktivitetsbassängen", "Aktivitetsbassäng", "Aktivitetsbadet", "Aktivitetspoolen", "Aktivitetspool");
register(["activity", "play"], "Aktivitets- och lekbassäng");
register(["adventure"], "Elämysallas", "Äventyrsbassängen", "Äventyrsbassäng", "Äventyrspool", "Upplevelsepoolen", "Upplevelsedelen");
register(["adventure", "age05"], "Eventyrland 0-5 år");
register(["adventure", "heated"], "Uppvärmd äventyrspool");
register(["adventure", "kids"], "Äventyrsbassäng för barn");
register(["adventure", "little", "littleKids"], "Litet äventyrsbad för små barn", "Litet småbarnsäventyr för små barn");
register(["adventure", "pirate"], "Äventyrsbassäng med piratskepp");
register(["adventure", "splash"], "Äventyrsplask", "Äventyrsplasken");
register(["adventure", "littleKids"], "Äventyrsdel för de små barnen", "Äventyrsdel för små barn");
register(["adventures"], "Äventyrsbassänger");
register(["area"], "Baddel");
register(["area", "=Klambragil"], "Baðsvæði við Klambragil");
register(["baby"], "Babybasseng", "Vauva-allas", "Babybassin", "BabyBassin", "Babypool", "Bebispoolen", "Babybassäng");
register(["baby", "kids"], "Baby- og barnebasseng");
register(["baby", "splash"], "Babybassin/soppebassin", "Babyplask");
register(["baby", "therapy"], "Baby- og terapibassin");
register(["baby", "therapy", "hallNr", "=1"], "Baby- og terapibassin hal1");
register(["baby", "warm"], "Baby/varmtvandsbassin", "Baby- og varmtvandsbassin");
register(["babyZone"], "Babyland");
register(["beach"], "Strandbassinet", "Strandbredsbassinet", "Strandbassängen", "Strandpoolen", "Beachpoolen", "Strandbad");
register(["beach", "lower"], "Lower Beach Pool");
register(["beach", "upper"], "Upper Beach Pool");
register(["bubble"], "Boblebad", "Poreallas", "Spabad", "Iðulaug", "Bubbelpool", "Bubbelpoolen");
register(["bubble", "adults"], "Vuxenbubbelpool");
register(["bubble", "big"], "Stora bubbelpoolen");
register(["bubble", "warmWater"], "Varm bubbelpool");
register(["bubble", "in"], "Innendørs boblebad", "Boblebad inne", "Bubbelpool inomhus");
register(["bubble", "out"], "Utendørs boblebad", "Boblestamp ute", "Boblebad ute", "Udendørs spabad", "Udendørs jacuzzi", "Bubbelpool utomhus");
register(["bubble", "park"], "Bubbelpool vid äventyrsbadet");
register(["bubble", "persons14"], "Spa bad 14 prs");
register(["bubble", "spa"], "Spabad wellness");
register(["bubble", "besideTeaching"], "Boblebasseng ved kursbassenget");
register(["bubbles"], "Porealtaat", "Bubbelpooler", "Bubbelpoolerna");
register(["bubbles", "heated", "out"], "Uppvärmda bubbelpooler utomhus");
register(["bubbles", "out"], "Bubbelpooler utomhus");
register(["bubbles", "park"], "Bubbelpoolerna i äventyrsbadet");
register(["cascade"], "Kaskadebassin");
register(["cave"], "Grottebassin");
register(["climb"], "Klatrebasseng");
register(["cold"], "Kaldkulp", "Kaldtvannskulp", "Kaldvasstamp", "Cold Plunge Pool", "Kylmäallas", "Kylmävesiallas", "Kylmä allas", "Kylmäkaivo", "Kylmäallas (cold plunge)", "Koldtvandsbassin", "Koldtvandsbrønd", "Kaldur pottur", "Cold pool", "Cold plunge pool", "Köld laug", "Kallvattenpool", "Kallvattenbassäng", "Kallbad", "Kallpool", "Kallbassäng");
register(["cold", "=4–6 °C"], "Kaldur pottur 4–6°C");
register(["cold", "cellar"], "Kallbassäng i potatiskällaren");
register(["cold", "hot"], "Kylmä-kuuma-allas");
register(["cold", "out"], "Kaldkulp ute", "Ulkokylmäallas");
register(["cold", "sea"], "Kaldur sjávarpottur");
register(["cold", "=~12 °C"], "Kaldur pottur (~12 °C)");
register(["cold", "=~5 °C"], "Kaldur pottur (~5 °C)");
register(["dive"], "Stupebasseng", "Hyppyallas", "Springbassin", "Udspringsbassin", "Vippebassin", "Springdybet", "Hoppbassäng", "Hoppbassängen", "Dykbassäng", "Badbassäng för hopp");
register(["dive", "=1/3/5/10 m"], "Hyppyallas (1, 3, 5 ja 10 m)");
register(["dive", "=15×25 m"], "Hyppyallas 15×25 m");
register(["dive", "depth", "=2,5 m"], "Hyppyallas (syvyys 2,5 m)");
register(["dive", "in"], "Stupebasseng inne");
register(["dive", "play"], "Hopp- och lekbassängen");
register(["dive", "run"], "Hyppy- ja vesijuoksuallas");
register(["exercise"], "Motion og læring");
register(["family"], "Familiebasseng", "Familiebassin", "Familjebadet", "Familjebassäng", "Familjebassängen", "Familjepoolen", "Familjebad");
register(["family", "warmWater"], "Familiebassin (varmt)");
register(["family", "kidsPools"], "Familje- och barnbassänger");
register(["family", "slides"], "Familjebassäng med vattenrutschkana");
register(["fire"], "Ildbassin");
register(["fitness"], "Motionssim");
register(["float"], "Flytsonen");
register(["pool", "floating"], "Flotlaug");
register(["flow"], "Vesivirta", "Strömbassäng");
register(["forest"], "Forest pool");
register(["fresh"], "Sötvattenbassängen");
register(["geo"], "Jarðhitalaug");
register(["geo", "floating"], "Floating geothermal pools");
register(["geo", "tub"], "Jarðhitapottar");
register(["hall"], "Simhallen");
register(["heatedPools"], "Opvarmede bassiner");
register(["hot"], "Varmekulp", "Varmkulp", "Kuuma allas", "Heit baðlaug");
register(["hot", "shore"], "On-shore hot pools");
register(["hotter"], "Heitari pottur");
register(["hotter", "=40–42 °C"], "Heitari pottur 40–42°C");
register(["ice"], "Isbassin");
register(["icehole"], "Avanto");
register(["indoor"], "Innendørs svømmebasseng", "Innendørsbasseng", "Innebasseng", "Indendørs bassin", "Innilaug", "Innisundlaug", "Inomhuspool", "Inomhusbassäng", "Inomhuspoolen", "Indoor Pool", "Inomhusbassängen", "Indoor swimming pool");
register(["indoor", "=10 m"], "10 m innilaug");
register(["indoor", "=10×25 m"], "Innilaug 10 x 25 m");
register(["indoor", "=12,5 m"], "12,5 m innilaug");
register(["indoor", "=12.5 m"], "12.5 m innilaug");
register(["indoor", "=12.5×7 m"], "Innilaug 12.5 x 7 m");
register(["indoor", "=12×8 m"], "12 x 8 m innilaug");
register(["indoor", "=16,67 m"], "16,67 m innilaug");
register(["indoor", "=16,6 m"], "16,6 m innilaug");
register(["indoor", "=18 m"], "18 m innilaug");
register(["indoor", "=25 m"], "25 m innilaug");
register(["indoor", "=50 m"], "50 m innilaug");
register(["indoor", "=Jetstream"], "Inomhusbassäng med jetstream");
register(["indoor", "big"], "Stora inomhuspoolen");
register(["indoor", "champagne"], "Inomhuspool med champagnebubblor");
register(["indoor", "clover"], "Klöverformad inomhuspool");
register(["indoor", "current"], "Inomhuspool med motström");
register(["indoor", "heated"], "Heated indoor pool", "Uppvärmd inomhuspool");
register(["indoor", "japan", "still"], "Japansk stilla inomhuspool");
register(["indoor", "little"], "Lilla inomhuspoolen");
register(["indoor", "long"], "Indendørs langbane");
register(["indoor", "short"], "Indendørs kortbane");
register(["indoor", "temp"], "Tempererad inomhuspool");
register(["indoors"], "Inomhuspooler");
register(["infinity"], "Infinitypool", "Horisontpoolen", "Infinitypoolen");
register(["infinity", "warmWater"], "Varm infinitypool");
register(["infinity", "=Mälaren"], "Infinitypool vid Mälaren");
register(["infinity", "cinema"], "Infinitypool med poolbio");
register(["infinity", "in"], "Infinitypool inomhus");
register(["infinity", "out"], "Infinitypool utomhus");
register(["jungle"], "Jungelland", "Djungelbadet", "Djungellandet", "Djungelpool");
register(["kidlagoon"], "Barnelagune", "Barnlagunen", "Barnlagun");
register(["kids"], "Barnebasseng", "Lastenallas", "Lasten allas", "Børnebassin", "Børnebassinet", "Barnalaug", "Barnbassäng", "Barnbassängen", "Barnpool", "Barnpoolen", "barnbassäng", "Barnbadet", "Barnbad", "Children’s pool");
register(["kids", "=9×7"], "Børnebassin 9x7");
register(["kids", "=Pliske Plaske"], "Børnebassin / Pliske Plaske");
register(["kids", "=Regnbågsbassängen"], "Barnbassäng (regnbågsbassängen)");
register(["kids", "adventure"], "Barnbassäng i upplevelsedelen");
register(["kids", "baby", "splash"], "Børnebassin/baby-plaskebassin");
register(["kids", "big"], "Stort børnebassin");
register(["kids", "deepwater"], "Djupa barnpoolen");
register(["kids", "hallNr", "=1"], "Børnebassin hal1");
register(["kids", "heated"], "Børne-/opvarmet bassin");
register(["kids", "heated", "splash"], "Opvarmet børnebassin/soppeområde");
register(["kids", "in", "depth", "=45 cm"], "Innisundlaug barna (45 cm djúp)");
register(["kids", "leisure"], "Børne- og morskabsbassin");
register(["kids", "out"], "Udendørs børnebassin");
register(["kids", "pirate"], "Barnbassäng vid piratskeppet");
register(["kids", "play"], "BørneLegeBassin");
register(["kids", "playzone"], "Barnpool och vattenlek");
register(["kids", "relax"], "Barna- og hvíldarlaug");
register(["kids", "shallow"], "Grunda barnpoolen");
register(["kids", "slides"], "Barnbassäng med rutschkana", "Barnpool med rutschkanor");
register(["kids", "slides", "little"], "Børnebassin med lille rutsjebane");
register(["kids", "splash"], "Barne- og plaskebasseng");
register(["kids", "teach"], "Lasten- ja opetusallas", "Barn- och undervisningsbassäng", "Barn- och undervisningsbassängen");
register(["kidsPools"], "Børnebassin(er)", "Barnbassänger", "Barnpoolerna");
register(["kidsPools", "play"], "Barn- och lekbassänger");
register(["kidzone"], "Lastenmaa", "Barnlandet", "Barnlandskapet", "Barnlandskap");
register(["kidzone", "splash"], "Børneområde/soppebassin");
register(["lagoon"], "Lón", "Lagunen");
register(["lagoon", "cool"], "Kaldara lón");
register(["lagoon", "dive"], "Hopplagun", "Hopplagunen");
register(["lagoon", "family"], "Familjebadets badlagun");
register(["lagoon", "warmWater"], "Lämmin vesilaguuni");
register(["lagoon", "park"], "Lagun och äventyrsbad");
register(["lagoon", "=~900 m²"], "Baðlón (~900 m²)");
register(["lake"], "Bassäng med sjövatten");
register(["lakebath"], "Baths extending into Laugarvatn lake (interconnected, varied depth/temp)");
register(["lap"], "Mosjonsbasseng", "Lengdebasseng", "Kuntouintiallas", "Rata-allas", "Kuntoallas", "Motionsbassäng", "Motionsbassängen", "Lap pool", "Motionsbassin");
register(["lap", "=25 m"], "Motionsbassin 25m");
register(["lap", "adjust", "=23/25/50 m"], "Motionsbassäng (justerbar till 23, 25 eller 50 meter)");
register(["lap", "heated"], "Uppvärmd motionsbassäng");
register(["lap", "swim"], "Motions-/simbassängen");
register(["lap", "tower"], "Motionsbassäng med hopptorn");
register(["lap", "train"], "Motions- och träningsbassängen");
register(["large"], "Stor-bassenget", "Stort basseng", "Iso allas", "Suuri allas", "Stort bassin", "Det store bassin", "Stora bassängen", "Stora poolen", "Stora badet");
register(["large", "=25 m"], "Det store 25 m bassin");
register(["large", "=28–34 °C"], "Stóra laugin (28–34°C)");
register(["large", "swim", "dive"], "Det store svømme- og springbassin");
register(["larger", "=530 m²"], "Stærri laug (530 m²)");
register(["leisure"], "Virkistysallas", "Viihdeallas", "Virkistysallas (vitality pool)", "Morskabsbassin", "Rekreationsbassängen", "Nöjesbassängen", "Rekreationsbassäng", "Vitalitypool");
register(["leisure", "=220 m²"], "Morskabsbassinet 220m2");
register(["leisure", "warmWater"], "Warm vitality pool");
register(["leisure", "therapy"], "Virkistys- ja terapia-allas");
register(["lounge"], "Loungepool", "Lounge pool", "Lounge Pool");
register(["main"], "Hovedbasseng", "Hovudbasseng", "Pääallas", "Aðallaug", "Huvudbassäng", "Main pool");
register(["main", "=25 m"], "Hovedbassin 25 meter");
register(["main", "=Gamla Laugin", "=1891", "=38–40 °C"], "Main pool (Gamla Laugin, 1891, 38-40 °C)");
register(["main", "lanes", "=25 m"], "Pääaltaan 25 m radat");
register(["main", "lanes", "=50 m"], "Pääaltaan 50 m radat");
register(["main", "out"], "Aðallaug úti", "Aðalútisundlaug");
register(["massage"], "Hieronta-allas", "Hydromassagepool");
register(["massage", "hotWater"], "Heitur nudd­pottur");
register(["massage", "leisure"], "Vesihieronta- ja virkistysallas");
register(["massage", "park"], "Massagepool i äventyrsbadet");
register(["massage", "relaxZone"], "Massagepool i relaxavdelningen");
register(["massage", "round"], "Rund massagepool");
register(["medium"], "Mellom-bassenget", "Mellanbassängen", "Mellanbassäng", "Mellanpoolen", "Mellanstora bassängen");
register(["mineral"], "Mineraalivesiallas", "Mineralpool");
register(["multi"], "Monitoimiallas", "Multibassin", "Multibassäng", "Multibassängen", "Kombibassäng");
register(["multi", "=1"], "Multibassäng 1");
register(["multi", "=2"], "Multibassäng 2");
register(["multi", "=25 m"], "25 m bassin (multibassin)");
register(["multi", "big"], "Stora multibassängen");
register(["multi", "little"], "Lilla multibassängen");
register(["multi", "rehab", "=15×10 m"], "Monitoimi- ja kuntoutusallas 15×10 m");
register(["multis"], "Multibassänger");
register(["nature"], "Luonnonvesiallas", "Náttúrulaugin");
register(["nature", "above"], "Náttúrulaugin ofan við sundlaugina");
register(["nature", "hotWater"], "Heit náttúrulaug");
register(["nature", "hotWater", "=×5"], "Heitar náttúrulaugar (5)");
register(["nature", "splash", "kids"], "Náttúrulaug og vaðlaug fyrir börn");
register(["oasis"], "Keidasallas");
register(["onsen"], "Onsen-bad");
register(["other"], "Övriga bassänger");
register(["outdoor"], "Utebasseng", "Utendørsbasseng", "Outdoor Pool", "Ulkoallas", "Udendørs bassin", "Udendørs swimmingpool", "Udendørsbassin", "Útilaug", "Útisundlaug", "Utomhuspool", "Utomhusbassäng", "Utomhusbassängen", "Utomhuspoolen", "Utebassängen", "Utepool", "Utomhusbadet", "Utebadet", "Outdoor swimming pool");
register(["outdoor", "=1"], "Útilaug 1");
register(["outdoor", "=12,5 m"], "12,5 m útilaug");
register(["outdoor", "=18 m"], "18 m útilaug");
register(["outdoor", "=2"], "Útilaug 2", "Andra utomhuspoolen");
register(["outdoor", "=25 m"], "25 m udendørs bassin", "25 m útilaug");
register(["outdoor", "=50 m"], "Utendørs 50-metersbasseng", "50 m útilaug", "50-metersbassängen utomhus");
register(["outdoor", "big"], "Stora utomhusbassängen", "Stora utomhuspoolen", "Stor utomhuspool");
register(["outdoor", "bySauna"], "Utomhuspool vid bastun");
register(["outdoor", "heated"], "Lämmitetty ulkoallas", "Uppvärmd utomhuspool", "Uppvärmd utomhusbassäng", "Uppvärmd utebassäng");
register(["outdoor", "japan", "still"], "Japansk stilla utomhuspool");
register(["outdoor", "kidzone"], "Utebassäng med barndel");
register(["outdoor", "little"], "Lítil útilaug", "Lítil útisundlaug", "Lilla utomhusbassängen", "Lilla utomhuspoolen");
register(["outdoor", "openroof"], "Utomhusbassäng med öppningsbart tak");
register(["outdoor", "park"], "Utebassäng i äventyrsbadet");
register(["outdoor", "slides"], "Utomhuspool med vattenrutschbana");
register(["outdoor", "splash"], "Utomhusbassäng med plaskdel");
register(["outdoor", "summer"], "Utomhuspool (sommartid)", "Sommarbadet");
register(["outdoor", "temp"], "Tempererad utomhusbassäng", "Tempererad utomhuspool");
register(["outdoor", "temp", "garden", "summer"], "Tempererad utomhuspool i trädgården (sommartid)");
register(["outdoor", "temp", "tower"], "Tempererad utomhusbassäng med hopptorn");
register(["outdoor", "terrace"], "Terrassens utomhusbassäng");
register(["outdoor", "year"], "Helårsbasseng ute", "Helårs utebasseng");
register(["outdoors"], "Utomhuspooler", "Utomhusbassänger", "Utepooler");
register(["outdoors", "heated"], "Uppvärmda utomhuspooler");
register(["outdoors", "heated", "=×3"], "Tre uppvärmda utomhusbad");
register(["outdoors", "heated", "=×4"], "Fyra uppvärmda utomhuspooler");
register(["outdoors", "japan"], "Japanska utomhusbad");
register(["outdoors", "less"], "Mindre utomhusbassänger");
register(["outdoors", "temp"], "Tempererade utomhuspooler", "Tempererade utomhusbassänger");
register(["panorama"], "Panorama-allas");
register(["park"], "Vandland", "Badeland", "Äventyrsbadet", "Äventyrsbad", "Upplevelsebad", "Vattenlandet", "Badland", "Badlandskapet", "Vesipuisto");
register(["park", "=Mini"], "Minivattenlandet");
register(["park", "kidlagoon"], "Äventyrsbad med barnlagun");
register(["park", "lagoon"], "Äventyrsbad och lagun");
register(["park", "pools", "slides"], "Vattenland med bassänger och rutschkanor");
register(["park", "slides"], "Badlandet och vattenrutschkanorna", "Äventyrsbad och vattenrutschkanor");
register(["park", "splash"], "Äventyrsbad och plaskbassäng");
register(["play"], "Lekebasseng", "Legebassin", "Lekbassäng", "Lekbassängen", "Vattenlekbassäng", "Lekpool");
register(["play", "=12×6"], "Legebassin 12x6");
register(["play", "big"], "Stora lekbassängen");
register(["play", "leisure"], "Leg- og morskabsbassin");
register(["play", "little"], "Lilla lekbassängen");
register(["play", "round"], "Rund lekbassäng");
register(["play", "splash"], "Lek- och plaskbassängen");
register(["play", "teach"], "Lek- och undervisningsbassäng");
register(["plays", "little", "big"], "Lilla och stora lekbassängen");
register(["plays", "temp"], "Tempererade lekbassänger");
register(["playzone"], "Leklandet", "Lekland", "Vattenlek");
register(["playzone", "splash"], "Lek- och plaskhörnan");
register(["pond"], "Baddamm");
register(["pool"], "Basseng", "Bassäng", "Badbassäng", "Bassängen", "Bassin", "Allas", "Laug", "Pool");
register(["pool", "=1"], "Allas 1");
register(["pool", "=10 m"], "Bassäng 10 m");
register(["pool", "=12,5 m"], "12,5 m basseng");
register(["pool", "=12.5 m"], "12.5 m basseng", "12.5 m laug");
register(["pool", "=12.5×12.5 m"], "12.5×12.5 m laug");
register(["pool", "=16,67 m"], "16,67 m laug");
register(["pool", "=16.66 m"], "16.66 m basseng");
register(["pool", "=16.68×8.00 m"], "16.68×8.00 m laug");
register(["pool", "=16.6 m"], "16.6 m basseng");
register(["pool", "=16 m"], "16-metersbassäng");
register(["pool", "=17,5 m"], "17,5-metersbassängen");
register(["pool", "=2"], "Allas 2");
register(["pool", "=20 m"], "20 m laug");
register(["pool", "=21 m"], "21 m bassin");
register(["pool", "=25 m"], "25 m basseng", "25-metersbasseng", "25-meters basseng", "25 m allas", "25 metrin allas", "25 m bassin", "25 meter bassin", "25m bassin", "25-meterbassin", "25-meters bassin", "25 meters bassin", "25-meter bassin", "25 m laug", "25-metersbassäng", "25-metersbassängen", "En 25-metersbassäng", "25–metersbassäng", "25-meters bassäng");
register(["pool", "=25 m", "=1"], "25-metersbassäng 1");
register(["pool", "=25 m", "=2"], "25-metersbassäng 2", "Andra 25-metersbassängen");
register(["pool", "=25 m", "=25×12.5"], "25m bassin 25x12.5");
register(["pool", "=25 m", "hallNr", "=1"], "25 m bassin hal1");
register(["pool", "=25 m", "marked"], "25-metersbassängen med banmarkeringar");
register(["pool", "=25 m", "newpool"], "Nya 25:an");
register(["pool", "=25 m", "newpool", "mostly"], "Nya 25-metersbassängen (främst bokade aktiviteter)");
register(["pool", "=25 m", "old"], "Gamla 25:an");
register(["pool", "=25 m", "planned"], "Planerad 25-metersbassäng");
register(["pool", "=25 m", "temp"], "Tempererad 25-metersbassäng");
register(["pool", "=3"], "Allas 3", "Tredje bassin");
register(["pool", "=4"], "Allas 4");
register(["pool", "=4 m"], "4 m basseng");
register(["pool", "=5"], "Allas 5");
register(["pool", "=50 m"], "50 m basseng", "50-metersbasseng", "50 m allas", "50 m bassin", "50 meter bassin", "50-meter bassin", "50-meterbassin", "50 m laug", "50-metersbassäng", "50-metersbassängen");
register(["pool", "=50 m", "hallNr", "=2"], "50 m bassin hal2");
register(["pool", "=50 m", "lap", "play"], "50-metersbassäng avsedd för motionssim och lek");
register(["pool", "=50 m", "split"], "50 m bassin (opdeles)", "Delbar 50-metersbassäng");
register(["pool", "=50 m", "year"], "Året-runt-öppen 50-metersbassäng");
register(["pool", "=75 m"], "75 m bassin");
register(["pool", "=8×16 m"], "8×16 m laug");
register(["pool", "adults"], "Aikuisten allas");
register(["pool", "circulate"], "Kiertovesiallas");
register(["pool", "deepwater"], "Dybvandsbassin", "Djuppoolen");
register(["pool", "floor"], "Hev og senk-basseng", "Nostopohja-allas", "Badbassäng med höj- och sänkbart golv");
register(["pool", "heated"], "Uppvärmd pool", "Uppvärmda bassängen");
register(["pool", "jets"], "Pool med massagestrålar");
register(["pool", "outpart"], "Pool med utomhusdel");
register(["pool", "playroom"], "Lekrummets bassäng");
register(["pool", "round"], "Rundbassängen");
register(["pool", "shallow"], "Lågvattenbassäng");
register(["pool", "slides"], "Bassäng med vattenrutschkana");
register(["pool", "temp"], "Tempererad bassäng");
register(["pool", "tower"], "Bassäng med hopptorn", "Hopptornsbassängen");
register(["pool", "whole", "=25 m"], "Hele bassinet (25 m)");
register(["pools", "=25 m"], "25-metersbassänger");
register(["pools", "less", "=×3"], "Tre mindre bassänger");
register(["pools", "round"], "Runda poolerna");
register(["public"], "Folkebadbasseng");
register(["race"], "Konkurransebasseng", "Konkurrencebassin", "Tävlingsbassäng", "Tävlingsbassängen");
register(["race", "=25 m"], "25 meter konkurrencebassin", "25m konkurrencebassin", "25 m keppnislaug", "Tävlingsbassängen 25 meter");
register(["race", "lap"], "Tävlings- och motionsbassäng");
register(["race", "train"], "Tävlings- och träningsbassäng");
register(["rehab"], "Rehabbassäng", "Rehabbassängen");
register(["relax"], "Velværebasseng", "Velverebasseng", "Wellness Pool", "Wellnessbassin", "Velværebassin", "Wellnesspool", "Relaxpool", "Relaxpoolen", "Relaxbad");
register(["relax", "warmWater"], "Varm relaxpool");
register(["relax", "heated"], "Uppvärmd relaxpool");
register(["relax", "in", "out"], "Relaxpool med inne- och utomhusdel");
register(["relax", "shallow"], "Grund relaxpool");
register(["relax", "warm"], "Relax-varmtvandsbassin", "Helsebassin/varmtvandsbassin");
register(["relaxZone"], "Trivseldelen");
register(["relaxes", "terrace"], "Relaxpooler på takterrassen");
register(["rock", "lower"], "Lower Rock Pool");
register(["rock", "upper"], "Upper Rock Pool");
register(["roman"], "Roomalainen allas");
register(["roman", "in"], "Romerska simhallen");
register(["roof"], "Kattoallas", "Takpool");
register(["roof", "heated"], "Uppvärmd takpool");
register(["run"], "Vesijuoksuallas");
register(["salt"], "Saltvandsbassin", "Saltkar", "Saltvattenbassängen", "Saltvattensbassäng");
register(["salt", "=25 m"], "25-meters saltvattensbassäng");
register(["salt", "slides"], "Saltvattenspool med vattenrutschkana");
register(["sauna", "book", "=I"], "Tilaussauna I");
register(["sea"], "Merivesiallas", "Havbassin", "Sjóböð", "Havsbassäng");
register(["sea", "bounded", "=Øresund"], "Afgrænset søbad i Øresund");
register(["sea", "cold"], "Ocean Plunge Pool");
register(["sea", "men"], "Havsvattenbassäng på herravdelningen");
register(["sea", "out"], "Havbassenget ute", "Utomhuspool med havsvatten");
register(["sea", "women"], "Havsvattenbassäng på damavdelningen");
register(["seasonal"], "Årstidsbassin", "Årstidernes bassin");
register(["seasonal", "cold"], "Årstidskar/koldtvandsbassin");
register(["seasonal", "out"], "Udendørs årstidsbassin");
register(["seated"], "Setlaug", "Sittpool");
register(["seated", "warmWater"], "Uppvärmd pool med sittplatser");
register(["seated", "warmWater", "out"], "Varm sittpool utomhus");
register(["seated", "hotWater", "shallow"], "Heit grunn setlaug");
register(["sensory", "play"], "Sansemotorik-/legeområde bassin");
register(["slidePool"], "Rutsjebanebassin", "Rennibrautarlaug", "Lendingarlaug rennibrautar", "Rutschkanebassäng", "Nedslagsbassäng för vattenrutschkana", "Rutschbanans landningsbassäng");
register(["small"], "Lillebassenget", "Pieni allas", "Lille bassin", "Det lille bassin", "Lilla bassängen", "Liten bassäng", "Lillpoolen");
register(["small", "littleKids"], "Liten pool för de minsta barnen");
register(["smaller"], "Pienempi allas", "Mindre bassäng");
register(["smaller", "=330 m²"], "Minni laug (330 m²)");
register(["smaller", "splash"], "Mindre bassäng och splashområde");
register(["sofa"], "Soffpool");
register(["spa"], "Spa");
register(["spa", "=Oasen"], "Spa i Oasen");
register(["spa", "jets"], "Spa med massagedyser");
register(["spa", "pool"], "Spaets bassäng");
register(["spa", "saunas"], "Spa & saunamaailma");
register(["splash"], "Plaskebasseng", "Kahluuallas", "Splash Pool", "Soppebassin", "Plaskelandet", "Vaðlaug", "Buslulaug", "Plaskbassäng", "Plaskbassängen", "Plaskpool", "Plaskdamm", "Plaskpoolen", "Plasken", "Plaskdammen", "plaskdamm", "Plaskpölen");
register(["splash", "=1"], "Vaðlaug 1");
register(["splash", "=2"], "Vaðlaug 2");
register(["splash", "=2×7"], "Soppebassin 2x7");
register(["splash", "warmWater"], "Warm paddling pool");
register(["splash", "in"], "Plaskebasseng inne", "Vaðlaug innandyra");
register(["splash", "kids"], "Lasten kahluuallas", "Barnavaðlaug", "Barnplask", "Barnplaskbassängen");
register(["splash", "out"], "Vaðlaug utandyra");
register(["splash", "out", "summer"], "Kesäisin avoinna oleva ulkokahluuallas");
register(["splash", "slides", "little"], "Vaðlaug með barnarennibraut");
register(["splash", "littleKids"], "Plaskebasseng for de minste", "Plaskbassäng för de minsta");
register(["splash", "littleKids", "out", "summer"], "Plaskdamm för de små barnen utomhus (bara öppen på sommaren)");
register(["splashes"], "Vaðlaugar");
register(["splashes", "heated", "out"], "Vaðlaugar (heitar, utanhúss)");
register(["sport"], "Idrettsbasseng", "Sportsbassin", "Sportbassängen");
register(["sport", "in"], "Idrettsbasseng inne");
register(["spring"], "Hot Spring Bath", "Varm källa", "Varma källan");
register(["spring", "big"], "Large hot spring");
register(["spring", "in"], "Varm källa inomhus");
register(["spring", "little"], "Small hot spring");
register(["spring", "old"], "Old Hot Spring");
register(["spring", "out"], "Varm källa utomhus", "Varma utomhuskällan", "Varm utomhuskälla", "Varmkälla utomhus");
register(["springs", "japan"], "Japanska varma källor");
register(["springs", "out"], "Varma källor utomhus", "Varma utomhuskällor");
register(["springs", "=×2"], "Två varma källor");
register(["springs", "=×3"], "Tre varma källor");
register(["steam", "=1"], "Steaming pool 1");
register(["steam", "=2"], "Steaming pool 2");
register(["steam", "=3"], "Steaming pool 3");
register(["steel", "=25 m", "new"], "25 m teräsallas (uusi halliosa)");
register(["stream"], "Náttúrulegur baðlækur");
register(["swim"], "Svømmebasseng", "Symjebasseng", "Uima-allas", "Swimming pool", "Svømmebassin", "Sundlaug", "Simbassäng", "Simbassängen", "Simbassängsdel", "Simbasseng");
register(["swim", "=25 m"], "25 meter svømmebassin", "Svømmebassin 25m", "25 m sundlaug");
register(["swim", "=25×12"], "Svømmebassin 25x12");
register(["swim", "=50 m"], "Simbassängen 50 meter");
register(["swim", "=Bråte skole"], "Svømmebasseng ved Bråte skole");
register(["swim", "big"], "Stora simbassängen");
register(["swim", "current"], "Simbassäng med motström");
register(["swim", "dive"], "Svømmebasseng med stupeområde");
register(["swim", "greenhouse"], "Sundlaug í gróðurhúsi");
register(["swim", "in"], "Inomhuspool för simning");
register(["swim", "level1"], "Ensimmäisen kerroksen uima-allas");
register(["swim", "race", "=25 m"], "25 m svømme-/konkurrence bassin");
register(["swim", "temp"], "Tempererad simbassäng");
register(["swim", "tower"], "Simbassäng med hopptorn");
register(["swirl"], "Virvelbasseng");
register(["swirl", "slides"], "Virvelbassäng med rutschkana");
register(["teach"], "Opplæringsbasseng", "Kursbasseng", "Undervisningsbasseng", "Opetusallas", "Undervisningsbassin", "Øvebassin", "Øvelsesbassin", "Undervisningsbassäng", "Undervisningsbassängen", "undervisningsbassäng", "Övningsbassäng", "Övningsbassängen", "Teaching pool", "Læringsbassin");
register(["teach", "=1"], "Undervisningsbassäng 1");
register(["teach", "=14×10 m"], "Opetusallas 14×10 m");
register(["teach", "=17 m"], "Undervisningsbassängen 17 meter");
register(["teach", "=2"], "Undervisningsbassäng 2");
register(["teach", "=8×16 m"], "Opetusallas 8×16 m");
register(["teach", "beach"], "Opplæringsbasseng med strandsone");
register(["teach", "in"], "Opplæringsbasseng inne");
register(["teach", "kids"], "Undervisnings-/børnebassin", "Kennslulaug / barnalaug", "Undervisnings- och barnbassäng");
register(["teach", "out", "summer"], "Undervisningsbassäng utomhus (bara öppen under sommaren)");
register(["teach", "play"], "Undervisnings- och lekbassängen");
register(["teach", "rehab"], "Undervisnings- och rehabbassäng", "Undervisnings- och rehabbassängen");
register(["teach", "reserved"], "Undervisningsbassängen (bokade aktiviteter)");
register(["teach", "splash"], "Undervisnings- og soppebassin");
register(["teach", "=×2"], "Undervisningsbassin x2");
register(["teachZone"], "Undervisningsdel");
register(["teaches"], "Undervisningsbassänger");
register(["teaches", "therapies", "=×2"], "Två undervisnings- och rehabbassänger");
register(["teaches", "=×2"], "Två undervisningsbassänger");
register(["therapies"], "Terapibassänger");
register(["therapy"], "Terapibasseng", "Terapibadet", "Terapia-allas", "Terapibassängen", "Terapibassäng", "Terapipool", "Terapibassin");
register(["therapy", "=10×17 m"], "Terapia-allas 10×17 m");
register(["therapy", "floor"], "Terapibasseng med hev- og senkebunn", "Terapibassäng (höj- och sänkbar)");
register(["therapy", "slope"], "Terapibasseng med skråbunn");
register(["therapy", "teach"], "Terapi- og opplæringsbasseng");
register(["thermal"], "Termalpoolen");
register(["tidal"], "Tidal Pool");
register(["toddler"], "Småbarnsbasseng", "Tenava-allas", "Taaperoallas", "Pienten lasten allas", "Småbørnsbassin", "Småbarnsbassäng", "Småbarnsbassängen", "Småbarnspool");
register(["toddlerZone"], "Småbarnsområdet");
register(["toddlers"], "Småbarnspoolerna");
register(["train"], "Treningsbasseng", "Træningsbassin", "Träningsbassängen", "Träningsbassäng");
register(["train", "school"], "Träningsbassäng (skola och förening)");
register(["tub"], "Heitur pottur", "Badtunna", "Hot tub", "Badekulp");
register(["=Paanu Relax Spa"], "Paanu Relax Spa");
register(["tub", "=2"], "Annar heitur pottur");
register(["tub", "=38 °C"], "Heitur pottur 38 °C");
register(["tub", "=38–40 °C"], "Heitur pottur 38–40°C");
register(["tub", "=40 °C"], "Heitur pottur 40 °C");
register(["tub", "=40–42 °C"], "Heitur pottur 40–42°C");
register(["tub", "book"], "Varattava palju");
register(["tub", "out"], "Ulkopalju");
register(["tub", "out", "=1"], "Utestamp 1");
register(["tub", "out", "=2"], "Utestamp 2");
register(["tub", "out", "=3"], "Utestamp 3");
register(["valley"], "Dalbassin");
register(["warm"], "Varmtvannsbasseng", "Varmebasseng", "Varmtvassbasseng", "Lämminvesiallas", "Varmtvandsbassin", "Varmtvandsbassinet", "Varmtvandspool", "Varmvattenbassäng", "Varmvattenbassängen", "Varmbassäng", "Varmbassängen", "Varmpool", "Varmpoolen", "Varmbad", "Varmvattenpoolen", "Varm pool", "Varmbadet");
register(["warm", "=1"], "Varmvattenbassäng 1");
register(["warm", "=2"], "Varmvattenbassäng 2");
register(["warm", "big"], "Stort varmtvandsbassin");
register(["warm", "bubbleJets"], "Varmbassäng med bubblor");
register(["warm", "in"], "Varmtvandsbassin inde", "Varm inomhuspool", "Varm inomhusbassäng");
register(["warm", "kids"], "Varmtvands-/børnebassin");
register(["warm", "little"], "Lille varmtvandsbassin", "Liten varm bassäng");
register(["warm", "out"], "Outdoor Warm Pool", "Varmtvandsbassin ude", "Varm utomhuspool");
register(["warm", "park"], "Varmpool i vattenlandet");
register(["warm", "relaxZone"], "Varmvattenpool i relaxen");
register(["warm", "spa"], "Wellness varmtvandsbassin", "Varmtvandsbassin i wellness");
register(["warm", "special"], "Varmvattenbassängen (för personer med särskilda behov)");
register(["warm", "teach"], "Varmtvanns- og opplæringsbasseng");
register(["warm", "terrace", "out"], "Uteterrassens varmpool");
register(["warmPools"], "Varmtvandsbassin(er)", "Varmvattenbassänger", "Varmbassänger");
register(["warmPools", "family", "dive"], "Varmpooler i familje- och hoppdelen");
register(["warmPools", "out"], "Varma utomhuspooler");
register(["wave"], "Bølgebasseng", "Bølgjebasseng", "Bølgebassin", "Öldulaug", "Vågbassängen", "Vågbassäng", "Vågpoolen", "Vågpool");
register(["youth"], "Nuorisoallas");
register(["=Åkerbobadets", "outdoor"], "Åkerbobadets utomhusbad");
register(["=Österåsbadets", "outdoor"], "Österåsbadets utebad");
register(["=Øbro-Hallen", "spa"], "Øbro-Hallens Kurbad");
register(["=Þvottapollur", "laundry", "=~1890"], "Þvottapollur (Laundry pool, c.1890)");

// Swedish attractions use these names on site. Keep them out of automatic
// translation even if a cached dictionary supplies a literal translation.
const attractionNames = new Set([
  "Miniäventyret", "Drakpool", "Piratvika", "Croco Island", "Salongsbadet", "Lilla Havet", "Knattelandet",
  "Trollbassängen", "Ägget", "Trollgölen", "Simmet", "Baltiska havet", "Nordsjön", "Bottenviken", "Plaskan",
  "Mareldspoolen", "Karamellstranden", "Pluppbassängen", "Mjörn", "Färgen", "Stjärnlagunen", "Delfinen",
  "Sälen", "Krabban", "Pigges lagun", "Tossepoolen", "Stranden", "Stora och Lilla Tjärn", "Kupolbassängen",
  "Safarifloden", "Örnagrottan", "Flötet", "Vågen", "Vassen", "Märlan", "Uttern", "Lilla Viken",
].map(normalize));

// English labels also occur in Icelandic, Swedish, Finnish and Norwegian feeds.
const importedEnglish = new Set([
  "Wellness Pool",
  "Cold Plunge Pool",
  "Hot Spring Bath",
  "Outdoor Warm Pool",
  "Outdoor Pool",
  "Swimming pool",
  "Exercise pool",
  "Warm vitality pool",
  "Splash Pool",
  "Cold pool",
  "Giljaböðin — two geothermal pools, 30–41°C",
  "Steaming pool 1",
  "Steaming pool 2",
  "Steaming pool 3",
  "Cold plunge pool",
  "Þvottapollur (Laundry pool, c.1890)",
  "Fjárpollur (Sheep pool, 1935)",
  "Ferðamannapollur (Tourists pool, 2017, rebuilt 2023)",
  "Lounge Pool",
  "Upper Rock Pool",
  "Lower Rock Pool",
  "Ocean Plunge Pool",
  "Tidal Pool",
  "Old Hot Spring",
  "Upper Beach Pool",
  "Lower Beach Pool",
  "Laugarás Lagoon (38-40 °C, two-level)",
  "Forest pool",
  "Large hot spring",
  "Small hot spring",
  "Baths extending into Laugarvatn lake (interconnected, varied depth/temp)",
  "Heated indoor pool",
  "Main pool (Gamla Laugin, 1891, 38-40 °C)",
  "Warm paddling pool",
  "Kuldi cold plunge",
  "Floating geothermal pools",
  "On-shore hot pools",
  "Indoor Pool",
].map(normalize));

// Native builds consume the same reviewed vocabulary as the website.
export function poolLabelKeys() {
  return new Set([...labels.keys(), ...attractionNames]);
}

export function poolLabel(name: string, locale: Language, source: Language) {
  const key = normalize(name);
  if (locale === source && !importedEnglish.has(key)) return;
  if (source === "sv" && attractionNames.has(key)) return name;
  const parts = labels.get(key);
  if (!parts) {
    // Support new lengths and numbered pools without stripping qualifications.
    const numbered = /^(?:allas|bassin|basseng|bassäng|laug|pool) (\d+)$/u.exec(key);
    if (numbered) return terms.pool[column[locale]] + " · " + numbered[1];
    const measured = /^(\d+(?:[.,]\d+)?)(?:\s*m |[-–]meters?-?)(bassäng(?:en)?|bassin|basseng|allas|laug|pool)$/u.exec(key);
    return measured ? terms.pool[column[locale]] + " · " + measured[1] + " m" : undefined;
  }
  return parts.map(part => {
    if (part.startsWith("=")) return part.slice(1);
    if (Object.hasOwn(ui, part)) return translate(locale, ui[part as keyof typeof ui]);
    return terms[part as keyof typeof terms][column[locale]];
  }).join(" · ");
}
