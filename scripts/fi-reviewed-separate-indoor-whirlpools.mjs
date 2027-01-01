// Individually verified complete current water inventories, with a second
// exact typed registry or an independently documented completed physical
// inventory. The visitor filter means a separate warm whirlpool, not
// massage jets, a bubble bench, or a recess in another named pool.
import {isDeepStrictEqual} from "node:util";

const inventory = [
  // https://www.muurame.fi/tutustu-muuramen-uuteen-monitoimitaloon/; 2024-10-29 completed expansion added multifunction and cold; current Uinti.info same four. Older LIPAS505907 only two before expansion, not relied on.
  {section:"fi-muuramen-uimahalli",website:"https://www.muurame.fi/palvelut/uimahalli-kuntosali-aallotar/",address:"Nisulantie 5, 40950 Muurame",
    poolCount:4,shapes:[[["Kuntouintiallas",25,"lap"],["Lastenallas",8,"leisure"],["Monitoimiallas",8,"leisure"],["Kylmäallas",2,"leisure"]]],
    url:"https://www.muurame.fi/palvelut/uimahallin-esittely/",checkedAt:"2027-01-01T15:38:06.648Z",digest:"bd0bcc82aa18b1ae67935eae1c5472e7558add9fb4352210f3cd24665c379332",
    note:"Muuramen nykyinen allasluettelo ja kunnan 29.10.2024 valmistuneen laajennuksen esittely nimeävät neljä allasta: kuntouintiallas, lastenallas, hierontapisteillä varustettu monitoimiallas ja kylmäallas. Monitoimialtaassa on neljä hierontapistettä. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Sotkamo owner https://www.sotkamo.fi/vapaa-aika-ja-liikunta/liikuntapalvelut/liikuntapaikat/vuokatti-areena/; active LIPAS505966 2024-09-12 exact three.
  {section:"fi-vuokatin-uimahalli",website:"https://api.lipas.fi/v1/sports-places/505966",address:"Opistontie 1, 88610 Vuokatti",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Allas 2",10,null],["Allas 3",5,null]]],
    url:"https://vuokattiareena.fi/uimahalli/",checkedAt:"2027-01-01T15:41:35.210Z",digest:"c3e784fcef7b7bce1640243e0bf978f5317bce915be774c8bf55d805619b3313",
    note:"Vuokatti Areenan nykyisessä allasesittelyssä on 25 metrin uima-allas, monitoimiallas ja vauva-allas. Monitoimialtaassa on vesihierontaa ja vesiliukumäki. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // City tourism five, current city facility page plus city PTV 9d3ece9e-af68-4c6a-84ec-4433e8c7e279; active LIPAS505811 2024-09-11 exact five, includes separate paddling.
  {section:"fi-huittisten-uimahalli",website:"https://www.huittinen.fi/vapaa-aika/liikuntapalvelut/uimahalli/",address:"Särkimyskoskenkatu 1, 32700 Huittinen",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Allas 2",10,null],["Allas 3",8.4,null],["Kylmäallas",null,null]]],
    url:"https://myhuittinen.fi/artikkeli/kesavinkit-uimiseen-huittisissa",checkedAt:"2027-01-01T15:41:34.642Z",digest:"11c5518431d4d298690ce70990b1608cbfc40e4f388a7b2930d13597f0831250",
    note:"Huittisten kesällä 2026 julkaisema allasluettelo nimeää viisi allasta: kunto-, virkistys-, lasten-, kylmä- ja kahluuallas. Virkistysaltaassa on hierontapisteitä. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Post-renovation supplier https://www.promisti.fi/prominentin-ratkaisut-mukana-hollolan-peruskorjatussa-uimahallissa/; active LIPAS505806 2026-07-06 four.
  {section:"fi-hollolan-uimahalli",website:"https://hollola.fi/vapaa-aika/liikunta/uimahalli/",address:"Terveystie 8, 15870 HOLLOLA",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Allas 2",17,null]]],
    url:"https://hollola.fi/vapaa-aika/liikunta/uimahalli/",checkedAt:"2027-01-01T15:43:24.474Z",digest:"d1e284022d39fd63c73f56857acab9d2b69b98faf6f8cf87babc64f620905418",
    note:"Hollolan nykyisen halliesittelyn ja vuoden 2026 peruskorjauksen jälkeen julkaistujen allastietojen perusteella hallissa on uimarata-allas, lastenallas, kaariallas ja kylmäallas. Kaarialtaan vastavirtalaitteet hierovat. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Active LIPAS529736 2024-09-11 four typed exact.
  {section:"fi-haapajarven-uimahalli",website:"https://www.haapajarvi.fi/uimahalli",address:"Ståhlberginkatu 10, 85800 Haapajärvi",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Monitoimiallas",null,null],["Lastenallas",null,null],["Taaperoallas",null,null]]],
    url:"https://www.haapajarvi.fi/uimahalli",checkedAt:"2027-01-01T15:44:32.910Z",digest:"58460dc097df84fa3b847f9f0419b6c505f33118fba5cff67438f4b886acc4c3",
    note:"Haapajärven kaupungin mukaan hallissa ovat kuntouintiallas, monitoimiallas, lastenallas ja taaperoallas. Monitoimialtaassa on hierontapisteitä. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Active LIPAS505835 2026-09-21 three; exact Uimaan.fi https://uimaan.fi/uimapaikka/kankaanpaan-uimahalli/ confirms.
  {section:"fi-kankaanpaan-uimahalli",website:"https://www.kankaanpaa.fi/kulttuuri-liikunta-ja-nuoriso/liikunta/uimahalli/",address:"Jämintie 10, 38700 Kankaanpää",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Allas 2",11.5,null],["Allas 3",10,null]]],
    url:"https://www.kankaanpaa.fi/kulttuuri-liikunta-ja-nuoriso/liikunta/uimahalli/",checkedAt:"2027-01-01T15:44:32.957Z",digest:"8461cf3453434e4987eef0f653dd54d40293b665357e08bcaac0c04307b132a5",
    note:"Kankaanpään kaupungin mukaan Jämintien uimahallissa on 25 metrin iso allas, monitoimiallas ja pikkuallas. Monitoimialtaassa on liukumäki ja hierovia suihkuja. Tieto ei koske Kunnonlähteen erillistä kylpylää. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Active LIPAS505999 2024-09-11 five; city PTV 492a455d-b59a-4c1d-8638-8943ae18de71 updated 2026-11-05, exact five.
  {section:"fi-haukiputaan-uimahalli-vesi-jatuli",website:"https://www.ouka.fi/uimahallit/uimahalli-vesi-jatuli",address:"Jokelantie 20, 90830 Haukipudas",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Allas 2",17,null],["Allas 3",12,null],["Allas 4",6,null],["Kylmävesiallas",null,"leisure"]],[["Pääallas",25,"lap"],["Allas 2",17,null],["Allas 3",12,null],["Allas 4",6,null]]],
    url:"https://www.ouka.fi/uimahallit/uimahalli-vesi-jatuli",checkedAt:"2027-01-01T15:45:10.413Z",digest:"37ae041ef7e81fba5e5dbbaeb2090b221559f067f818f3823bf51371cbb57603",
    note:"Oulun kaupungin mukaan Vesi-Jatulissa on pääallas, opetusallas, monitoimiallas, kahluuallas ja kylmävesiallas. Monitoimialtaassa on vesiporepenkki sekä vesi- ja niskahierontasuihkut. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Active LIPAS505949 2025-08-13 exact five basin types; regional authority https://pohde.fi/hyvinvoinnin-tueksi/uimahallit/ same.
  {section:"fi-raatin-uimahalli",website:"https://www.ouka.fi/uimahallit/raatin-uimahalli",address:"Raatintie 2, 90100 OULU",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Allas 2",25,"lap"],["Allas 3",10,null],["Allas 4",8,null],["Kylmäallas",0.9,null]]],
    url:"https://www.ouka.fi/uimahallit/raatin-uimahalli",checkedAt:"2027-01-01T15:45:10.431Z",digest:"a387d22ca5c471e5f9752d913bb6092fc52f298a735453aa2b3a5ad51b8ce8d5",
    note:"Oulun kaupungin mukaan Raatissa on neljä uima-allasta: kaksi 25 metrin allasta sekä lasten- ja opetusallas. Lisäksi on erillinen kylmäallas. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Completed 2025-01-14 city announcement and Tilapalvelut three rooms/four pools https://www.ouka.fi/tilapalvelut/linnanmaan-uimahalli; current PTV bc0c0c2c-5774-48a9-9013-843405ad379a, supplier Ecophon. LIPAS618913 has no typed basins; not relied on.
  {section:"fi-linnanmaan-uimahalli",website:"https://www.ouka.fi/uimahallit/linnanmaan-uimahalli",address:"Virkakuja 1, 90570",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Monitoimiallas",null,"leisure"],["Opetusallas",null,"teaching"],["Lastenallas",null,"leisure"]],[["Pääallas",25,"lap"],["Monitoimiallas",null,"leisure"],["Opetusallas",null,"teaching"],["Kahluuallas",null,"leisure"]]],
    url:"https://www.ouka.fi/uimahallit/linnanmaan-uimahalli",checkedAt:"2027-01-01T15:45:10.384Z",digest:"bba37c3779e49cb94ec04f125dbc3ab6314859e20d0dfd421eb364258ac47664",
    note:"Linnanmaan uimahallissa on kaupungin nykyisen allasesittelyn ja vuoden 2025 valmistumistietojen mukaan neljä allasta: kunto-, monitoimi-, opetus- ja lastenallas. Monitoimialtaassa on vesihierontapisteitä. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Independent accredited lab report 26-13322 dated 2026-12-17 exact five named samples Kaatronkatu1: https://suonenjoki.fi/wp-content/uploads/2026/12/Allasvesitutkimus-Lintharjun-Liikuntakeskus-091226.pdf SHA256 8ee4af4ef755234808b5f8e019ffe06b4f4e659df487123e76e9173c6c910ea5. Old incomplete LIPAS608046 not used.
  {section:"fi-suonenjoen-uimahalli",website:"https://suonenjoki.fi/vapaa-aika/liikunta/lintharjun-liikuntakeskus/uimahalli/",address:"Kaatronkatu 1, 77600 SUONENJOKI",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Allas 2",10,null]]],
    url:"https://suonenjoki.fi/vapaa-aika/liikunta/lintharjun-liikuntakeskus/uimahalli/",checkedAt:"2027-01-01T15:46:23.542Z",digest:"df94e6059209f7e65bbebd93c5540b15b66bce3d3cc33bd0fcf0414198137075",
    note:"Suonenjoen nykyisen allasesittelyn ja 9.12.2026 otettujen allasvesinäytteiden perusteella Lintharjun uimahallissa on viisi allasta: pääallas, monitoimiallas, opetusallas, kylmäallas ja pienten allas. Hallissa on hierovia suihkuja. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Active LIPAS608872 2022-11-28 four exact dimensions, post-opening.
  {section:"fi-orimattilan-uimahalli",website:"https://orimattila.fi/vapaa-aika-ja-hyvinvointi/liikuntapalvelut/liikuntapaikat/sisaliikuntapaikat/uimahalli/",address:"Opintie 7b, 16300 Orimattila",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Allas 2",13.5,null],["Allas 3",12.9,null],["Allas 4",8.9,null]]],
    url:"https://orimattila.fi/vapaa-aika-ja-hyvinvointi/liikuntapalvelut/liikuntapaikat/sisaliikuntapaikat/uimahalli/",checkedAt:"2027-01-01T15:47:40.938Z",digest:"4e2e73173ba2cb17ab082bf787b17bd66f942bddea2ffb5bc4cc6fbed9cc76fe",
    note:"Orimattilan kaupungin mukaan hallissa on iso allas, opetusallas, tenava-allas ja monitoimiallas. Monitoimialtaassa on neljä porepistettä ja kaksi niskasuihkua. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // City 2025 property strategy pp34–35 post-2024 renovation; current owner plus active LIPAS505925 2024-09-11 exact four.
  {section:"fi-oriveden-uimahalli",website:"https://orivesi.fi/asukkaalle/liikunta/uimahalli/",address:"Koulutie 3, 35300 Orivesi",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Allas 2",8,null],["Allas 3",4.5,null]]],
    url:"https://orivesi.fi/asukkaalle/liikunta/uimahalli/",checkedAt:"2027-01-01T15:47:40.524Z",digest:"61cff9a0bfd412d1eb0a19133194bd867587b6713ac89c671a2ecade74208127",
    note:"Oriveden kaupungin nykyinen uimahalliesittely nimeää 25 metrin kuntoaltaan, lastenaltaan, terapia-altaan ja kylmävesialtaan. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Active LIPAS505929 2024-09-11 exact four; current municipal operating site corroborates exact venue.
  {section:"fi-outokummun-uimahalli",website:"https://www.outokummunkaupunki.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/uimahalli/",address:"Outolamminkatu 1, 83500 Outokumpu",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Allas 2",7,null],["Allas 3",7,null]]],
    url:"https://www.suomi.fi/palvelut/palvelupiste/uimahalli-outokummun-kaupunki/eefed5aa-bcff-4fc1-be84-44179ac17e6b",checkedAt:"2027-01-01T15:47:40.647Z",digest:"a71e76a17830c7dd10d28d0a94aa883008aca069e4890786f650244383c8ba9e",
    note:"Outokummun kaupungin 1.9.2026 päivittämä allasluettelo nimeää 25 metrin uintialtaan, terapia-altaan, lastenaltaan ja kylmäaltaan sekä liukumäen. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Current city PTV ea197243-5c87-438f-9da3-9fa093072280 confirms therapy bubble section; active LIPAS510581 2024-09-12 three named types; children/paddling grouped.
  {section:"fi-someron-uimahalli-loiske",website:"https://www.somero.fi/vapaa-aika-ja-matkailu/someron-uimahalli-loiske/",address:"Kiiruuntie 6, 31400 Somero",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Allas 2",9.8,null],["Allas 3",9,null]]],
    url:"https://www.somero.fi/vapaa-aika-ja-matkailu/someron-uimahalli-loiske/allastilat-ja-virtuaalivesijumppa/",checkedAt:"2027-01-01T15:48:38.497Z",digest:"09f98592b1a746ce5833c3f73ad6cc445ec8f5a79a5a80969b89166b0dfe7c07",
    note:"Someron nykyinen allasesittely nimeää ison altaan, lastenaltaan (erillisellä kahluualtaalla) ja terapia-altaan. Terapia-altaassa on porenurkka ja porepotero. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Current city-authored regional profile https://hyvinvointia.kymenhva.fi/palveluhakemisto/uimahallit-3/ confirms integrated main-pool bubble area; active LIPAS506014 2026-11-26 two matched basins.
  {section:"fi-valkealatalon-uimahalli",website:"https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/sisaliikunta/kouvolan-uimahallit/valkealatalon-uimahalli/",address:"Toikkalantie 5, 45370 Valkeala",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Allas 2",9,null]]],
    url:"https://www.suomi.fi/palvelut/palvelupiste/valkealatalon-uimahalli-kouvolan-kaupunki/36277c1d-b3a3-47e5-92ff-0d37c8d0658a",checkedAt:"2027-01-01T15:48:38.269Z",digest:"66c471578a779ae5d6311f051e25609c525e2e70db2eebcf78e71de3195a82ef",
    note:"Kouvolan kaupungin nykyisessä halliesittelyssä Valkealatalossa on iso allas ja lastenallas. Ison altaan yhteydessä ovat niskahierontasuihkut ja porealue. Tieto koskee sisäuimahallia, ei rantasaunaa. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Active LIPAS529636 2025-12-22 five exact types/address; public city Asio facility inventory corroborates.
  {section:"fi-uimahalli-lahde",website:"https://www.oulainen.fi/uimahalli-lahde",address:"Uimarinkatu 2, 86300 Oulainen",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Monitoimiallas",null,null],["Lastenallas",null,null],["Taaperoallas",null,null],["Kylmäkaivo",null,null]]],
    url:"https://www.oulainen.fi/uimahalli-lahde",checkedAt:"2027-01-01T15:57:09.051Z",digest:"91f7baa490c57c516647f449b29c2e4e09a3697c36c823c979d176bdc1c7d2ae",
    note:"Oulaisten kaupungin nykyinen allasluettelo nimeää 25 metrin kuntouintialtaan, omassa tilassaan olevan monitoimialtaan, lastenaltaan, taaperoaltaan ja kylmäkaivon. Monitoimialtaassa on hierontapisteitä. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // City PTV 7824df40-a6a2-4f5d-9ed7-c9e653cac3ee explicitly six, active505948 2026-02-23 six exact same address.
  {section:"fi-kuntokeidas-vesipekka",website:"https://api.lipas.fi/v1/sports-places/505948",address:"Uimahallintie 8, 92100 Raahe",
    aliases:["https://www.liikkuvaraahe.fi/kuntokeidas-vesipekka/kuntokeidas-vesipekka"],
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Allas 2",25,"lap"],["Allas 3",25,"lap"],["Allas 4",10,null],["Allas 5",4,null]]],
    url:"https://www.visitraahe.fi/kuntokeidas-vesipekka",checkedAt:"2027-01-01T15:57:09.088Z",digest:"f07c3ea29c6027292e5f9bbdfa60f9b4344f93d05d1179709b1ee55bcc9c41b2",
    note:"Raahen kaupungin matkailuesittelyn ja kaupungin kuuden altaan palvelukuvauksen mukaan Vesipekassa on kunto- ja syväallas, monitoimiallas, lastenaltaat ja kylmäallas. Monitoimialtaassa on hierontapisteitä. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Signed operator 2022 annual report p1 https://kangasalanuimahalli.fi/wp-content/uploads/Kangasalan_Uimahalli_Oyn_vuosikertomus_2022.pdf SHA256 f115425ee93f1c9b915bfd9c74288f393f0d05ce5f41ba6e29534496c26bfa5b confirms seven incl completed Dec2018 waterfall. Current spring2027 classes confirm both warm exercise pools. Incomplete LIPAS505868 not relied on as full inventory.
  {section:"fi-kangasalan-uimahalli-kuohu",website:"https://kangasalanuimahalli.fi/",address:"Kirkkojärventie 4, 36200 Kangasala",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Allas 2",15,null],["Allas 3",11,null],["Allas 4",11,null],["Allas 5",5,null]]],
    url:"https://kangasalanuimahalli.fi/uimahalli/",checkedAt:"2027-01-01T15:56:42.190Z",digest:"97be975d58a287a013b3b4e65490e8fc4fc16c04e47d0abe6001e8ac395c94b7",
    note:"Kuohun nykyisen allasluettelon ja vuoden 2022 allekirjoitetun vuosikertomuksen mukaan hallissa on seitsemän allasta: kuntouinti-, hyppy-, opetus-, kahluu-, kylmä-, monitoimi- ja vesiputousallas. Kahdessa viimeksi mainitussa altaassa on hierontapisteitä ja ne ovat myös vesiliikuntakäytössä. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Active LIPAS505904 2026-10-19 exact three, city PTV 53b4a521-5712-4ab0-bc16-3fe565362971 names same three.
  {section:"fi-meri-porin-uimahalli",website:"https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/meri-porin-uimahalli/",address:"Mustalammentie 14, 28800 Pori",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Allas 2",12.5,null],["Allas 3",10,null]]],
    url:"https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/meri-porin-uimahalli/",checkedAt:"2027-01-01T15:58:06.572Z",digest:"12d3820637ec3fc155bedf5eda919b58026c371b1a4d31ad0b2964a3c93a944e",
    note:"Porin kaupungin nykyisen teknisen allasluettelon mukaan Meri-Porin uimahallissa on 25 metrin uima-allas, opetusallas ja kahluuallas sekä vesiliukumäki. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Active LIPAS505849 2024-09-11 four typed exact.
  {section:"fi-kirkkonummen-uimahalli",website:"https://kirkkonummi.fi/uimahalli/",address:"Gesterbyntie 41, 02400 Kirkkonummi",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Allas 2",12,null],["Allas 3",9,null]]],
    url:"https://kirkkonummi.fi/uimahalli/tilat-ja-kayttovuorot/",checkedAt:"2027-01-01T15:58:06.073Z",digest:"57b580a977e51c39cb3a32e08be0fbdb73029a1bd7827a9653b85af83de194a3",
    note:"Kirkkonummen kunnan nykyisen allastaulukon mukaan hallissa on iso allas, opetusallas, terapia-allas ja kahluuallas. Opetusaltaassa on porepohja; terapia-altaassa on kuusi hierontapistettä. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Active LIPAS506030 2024-09-11 exact four at Savonmäentie7; city PTV 93cff91d-94b8-484f-80ba-78f95a78491a same four.
  {section:"fi-vaajakosken-uimahalli-wellamo",website:"https://www.jyvaskyla.fi/liikunta",address:"Savonmäentie 7, 40800 Vaajakoski",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Allas 2",11,null],["Allas 3",10,null]]],
    url:"https://www.jyvaskyla.fi/liikunta/liikuntapaikat/uimahallit/wellamo/wellamon-altaat-ja-muut-tilat",checkedAt:"2027-01-01T15:58:05.495Z",digest:"74212b9ee87af128654bc7b9b53336bd09d1c3fb311d4fd0c95ff8318a3bc375",
    note:"Jyväskylän kaupungin nykyinen Wellamon allasluettelo nimeää 25 metrin altaan, monitoimialtaan, lastenaltaan ja kylmäaltaan. Monitoimialtaassa on kolme vesihierontapistettä. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},

  // City exact PTV https://www.suomi.fi/palvelut/palvelupiste/alajarven-uimahalli-alajarven-kaupunki/f604b94a-0f6b-41c7-8b8a-8c8b2819549c 07519cff292699d18932a82738c7b62c56a7310a722d2369aedf6917becdc49f explicitly four separate basins. Active LIPAS508188 2024-09-11 comment explicitly counts diving recess within main; the fifth registry record is size accounting only. Yle completed 2013 https://yle.fi/a/3-6769833.
  {section:"fi-alajarven-uimahalli",website:"https://alajarvi.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/",address:"Urheilutie 2, 62900 Alajärvi",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Allas 2",9,null],["Allas 3",9,null],["Allas 4",8,null],["Allas 5",5,null]]],
    url:"https://alajarvi.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/allastietoa/",checkedAt:"2027-01-01T15:44:33.946Z",digest:"42574597a599d538a0792cd376b51104517338534deb554ecf1330beaab0233a",
    note:"Alajärven kaupungin allasluettelo nimeää neljä erillistä allasta: kuntouintiallas (hyppyallas on sen osa), opetusallas, terapia-allas ja kahluuallas. Terapia-altaassa on hieronta- ja porepisteitä. LIPAS luetteloi hyppyosan erikseen pinta-alan laskentaa varten. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Completed February 2025 municipal Wintteri https://uusikaupunki.fi/fi/uutiset/uudenkaupungin-suurin-investointi-monitoimijatalo-wintteri-valmistunut-toiminta-kaynnistyy c60030200be0f5f2dcbdc66348962ed7602ceca60cae19ad612210ef4950ccb3; independent as-built supplier https://pool4youpro.fi/referenssi/wintteri/ 67ea64e2f648726e5be04394d8e15288f0b5ace9389fe3b6b43e3dd2be419693 exact basin inventory. Current city identifies slide landing separately.
  {section:"fi-wintterin-uimahalli",website:"https://uusikaupunki.fi/fi/uimahalli?p=liikunta",address:"Pohjoistullitie 3, 23500 Uusikaupunki",
    poolCount:undefined,shapes:[[["Rata-allas",25,"lap"],["Hyppyallas",null,"diving"],["Opetusallas",null,null],["Kahluuallas",null,null],["Monitoimiallas",null,null],["Kylmävesiallas",null,null]]],
    url:"https://www.uudenkaupunginwintteri.fi/tilat-ja-palvelut/liikuntatilat/uimahalli",checkedAt:"2027-01-01T16:11:05.994Z",digest:"0363e31397a4346f269a54c96228529ee06ef22071b8b13c391c7bf25a1289a2",
    note:"Wintterin nykyinen allasluettelo ja vuoden 2025 valmistuneen hallin teknisen toimittajan tiedot nimeävät rata-, hyppy-, opetus-, kahluu-, monitoimi- ja kylmäaltaan sekä liukumäen. Monitoimialtaassa on hierontapisteet ja vastavirta; liukumäellä on oma jarruallas. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Active LIPAS v2 621903 updated 2026-12-16 exact swimming-pool-count 1, length12, Sairaalantie4. Current municipal booking scheme is one named pool unit, not wider health-care facility.
  {section:"fi-heinaveden-allasosasto",website:"https://www.heinavesi.fi/vapaa-aika-ja-kulttuuri/liikunta/allas-osaston-varaus/",address:"Sairaalantie 4, 79700 Heinävesi",reservationOnly:true,
    poolCount:undefined,shapes:[[["Pääallas",12,null]]],
    url:"https://www.suomi.fi/palvelut/palvelupiste/palvelukeskuksen-uima-allas-heinaveden-kunta/7697a709-d64e-40cb-be8f-b602bcfeb7a8",checkedAt:"2027-01-01T16:10:51.411Z",digest:"f7623790ee5729abd113caff27dd1d38433f391f10223d624f7e39efda9d9e97",
    note:"Heinäveden kunnan ja LIPASin mukaan palvelukeskuksen varattavassa allastilassa on yksi 12 metrin uima-allas. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tieto koskee varattavaa allastilaa, ei terveydenhuollon muita tiloja; allasvaraus vähintään kahdelle. Tiedot tarkistettu 1.1.2027."},
  // Current full pool/sauna inventory https://www.stgeorgehelsinki.com/hotel/faq 75a579135ba7b99edca7ae2669b968d0b6f5396e953a633db15eb58086ab40cc; operator private inventory exact 8m and cold dip and independent 2018 opening overview https://www.roseandivyjournal.com/stories/2018/11/11/escape-to-helsinki-stay-at-st-george-hotel 1d0aec7297b49bb099ab4e810fd1d67441d29709846fa54316b1a1465203cbb2.
  {section:"fi-st-george-care",website:"https://www.stgeorgehelsinki.com/care/spa-and-gym",address:"Lönnrotinkatu 4, 00120 Helsinki",reservationOnly:true,
    poolCount:undefined,shapes:[[["Uima-allas",8,"leisure"],["Kylmäallas",null,"leisure"]]],
    url:"https://www.stgeorgehelsinki.com/care/spa-and-gym",checkedAt:"2027-01-01T16:11:06.901Z",digest:"94d5eb9024df4ebe28875429d637c43e2f17ed04251b9139f1b6d941cb70d353",
    note:"St. George Caren nykyisen palveluvalikoiman mukaan kylpylässä on tavallinen lämmin 8 metrin uima-allas ja erillinen kylmäallas. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tieto ei laajenna kylpylän nykyisiä varaus- tai jäsenyysehtoja. Tiedot tarkistettu 1.1.2027."},
  // City engineering complete three circuits and named basins https://www.seinajoki.fi/kulttuuri-ja-liikunta/liikunta/liikunta-ja-ulkoilupaikat/liikuntahallit-ja-uimahalli/uimahalli-urheilutalo/tilat/uimahallin-tilat/veden-puhdistus/ e7dad77a0cf150cb2d0acd8555a41258e10dd85b3dcb572303aa2f1f5acfda94. Older incomplete registry not relied on.
  {section:"fi-seinajoen-uimahalli",website:"https://www.seinajoki.fi/kulttuuri-ja-liikunta/liikunta/liikunta-ja-ulkoilupaikat/liikuntahallit-ja-uimahalli/uimahalli-urheilutalo/",address:"Kirkkokatu 15, 60100 Seinäjoki",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Allas 2",12,null],["Allas 3",12,null],["Allas 4",12,null],["Allas 5",10,null]]],
    url:"https://www.seinajoki.fi/kulttuuri-ja-liikunta/liikunta/liikunta-ja-ulkoilupaikat/liikuntahallit-ja-uimahalli/uimahalli-urheilutalo/tilat/uimahallin-tilat/",checkedAt:"2027-01-01T16:17:55.680Z",digest:"035f8baf271c84d172012eda907aad2330c8a57f0c1e3559984426953b630349",
    note:"Seinäjoen kaupungin allasluettelo ja vedenpuhdistuksen kolmen vesikierron kuvaus nimeävät ison altaan, hyppy-, opetus-, monitoimi-, tenava- ja kylmäaltaan sekä liukumäen jarrualtaan. Monitoimialtaassa on kaksi vesihieronta-asemaa ja kaksi niskahierontasuihkua. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
];

// Only separately named omitted basins proven by the same completed
// inventories. Do not assign nominal temperature or dimensions.
const separateNamedInventorySections = {
  "fi-seinajoen-uimahalli":[["Kylmäallas",null,"leisure"]],
  "fi-oriveden-uimahalli":[["Kylmävesiallas",null,"leisure"]],
  "fi-outokummun-uimahalli":[["Kylmäallas",null,"leisure"]],
  "fi-huittisten-uimahalli":[["Kahluuallas",null,"leisure"]],
  "fi-hollolan-uimahalli":[["Kaariallas",null,"leisure"],["Kylmäallas",null,"leisure"]],
  "fi-suonenjoen-uimahalli":[["Monitoimiallas",null,"leisure"],["Kylmäallas",null,"leisure"]],
};

const bySection=new Map(inventory.map(r=>[r.section,r]));
const makeEntry=r=>({url:r.url,sectionId:r.section,checkedAt:r.checkedAt,digest:r.digest,
  negativeProofThrough:"2027-06-30",amenities:{hotTub:false},amenityNotes:{hotTub:r.note}});

export function withReviewedSeparateIndoorWhirlpool(review) {
  const r=bySection.get(review.section);
  return r?{...review,entries:[...review.entries,makeEntry(r),
    ...(separateNamedInventorySections[r.section]?[{url:r.url,sectionId:r.section,
      checkedAt:r.checkedAt,digest:r.digest,namedPhysicalInventory:true}]:[])]}:review;
}

const valkeala=bySection.get("fi-valkealatalon-uimahalli");
const raahe=bySection.get("fi-kuntokeidas-vesipekka");
const alajarvi=bySection.get("fi-alajarven-uimahalli");
const wintteri=bySection.get("fi-wintterin-uimahalli");
export const reviewedSeparateIndoorWhirlpoolAdditionalReviews=[
  {section:valkeala.section,name:"Valkealatalon uimahalli",code:"286",environment:"indoor",
    address:valkeala.address,website:valkeala.website,entries:[]},
  {section:raahe.section,name:"Kuntokeidas Vesipekka",code:"678",environment:"indoor",
    address:raahe.address,website:raahe.website,entries:[]},
  {section:alajarvi.section,name:"Alajärven uimahalli",code:"005",environment:"indoor",
    address:alajarvi.address,website:alajarvi.website,entries:[]},
  {section:wintteri.section,name:"Wintterin uimahalli",code:"895",environment:"indoor",
    address:wintteri.address,website:wintteri.website,entries:[]},
];

// The exact Raahe historic seed owner site and current registry identity
// denote this same named indoor venue. No other review gains a site alias.
export function reviewedSeparateIndoorWhirlpoolSiteAlias(review,section) {
  return review.section===raahe.section&&review.website===raahe.website&&
    section.id===raahe.section&&section.environment==="indoor"&&!section.reservationOnly&&
    section.address===raahe.address&&raahe.aliases.includes(section.website)&&
    review.entries.some(e=>e.url===raahe.url&&e.digest===raahe.digest&&e.sectionId===raahe.section);
}

export function matchesReviewedSeparateIndoorWhirlpool(section,entry,key,negativeEnd) {
  const r=bySection.get(section.id);
  if(!r||key!=="hotTub"||negativeEnd!=="2027-06-30"||entry.sectionId!==section.id||
    entry.url!==r.url||entry.digest!==r.digest||entry.checkedAt!==r.checkedAt||
    section.environment!=="indoor"||Boolean(section.reservationOnly)!==Boolean(r.reservationOnly)||
    (section.website!==r.website&&!r.aliases?.includes(section.website))||
    section.address!==r.address||section.poolCount!==r.poolCount)return false;
  const pools=section.pools?.map(p=>[p.name,p.length??null,p.kind??null]);
  if(!pools||section.pools.some(p=>(p.quantity??1)!==1))return false;
  const extra=separateNamedInventorySections[section.id];
  const shapes=extra?[...r.shapes,...r.shapes.map(shape=>[...shape,...extra])]:r.shapes;
  return shapes.some(shape=>pools.length===shape.length&&
    shape.every(expected=>pools.some(p=>isDeepStrictEqual(p,expected))));
}
