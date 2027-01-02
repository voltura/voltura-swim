// Individually verified complete current water inventories, with a second
// exact typed registry or an independently documented completed physical
// inventory. The visitor filter means a separate warm whirlpool, not
// massage jets, a bubble bench, or a recess in another named pool.
import {isDeepStrictEqual} from "node:util";

const inventory = [
  // Current municipal single adjustable 6 × 3.5 m pool; active LIPAS517272 reviewed, exactly one 21 m² basin, SHA256 329a0b380020628d47baa5e7bbeaf52eec963efd0f8d9f3b8168aee8366e0885.
  {section:"fi-konneveden-terapia-allas",website:"https://konnevesi.fi/vapaa-aika-ja-kulttuuri/vapaa-aika/sisaliikuntapaikat/terapia-allas/",address:"Maijankuja 2, 44300 Konnevesi",reservationOnly:true,poolCount:undefined,shapes:[[["Pääallas",6,null]]],
    url:"https://konnevesi.fi/vapaa-aika-ja-kulttuuri/vapaa-aika/sisaliikuntapaikat/terapia-allas/",checkedAt:"2027-01-02T08:18:00.000Z",digest:"ec10660038e241b62d3ab15a7f5a3f61d5cd810f1a94012e7c3c9ce15baf574c",
    note:"Konneveden kunnan allaskuvauksen ja aktiivisen LIPAS-rekisterin 517272 mukaan tässä ryhmille varattavassa allastilassa on yksi 6 × 3,5 metrin säädettävä terapia-allas. Erillistä lämmintä poreallasta ei ole. Tieto ei koske altaan mahdollisia hierontatoimintoja."},
  // Current active typed four exact, area256 matches independently documented completed engineering four incl 2018 renovation; exact native technical c36608ea… same named inventory.
  {"section":"fi-kiuruveden-uimahalli","website":"https://api.lipas.fi/v1/sports-places/505850","address":"Kuorevirrankatu 10, 74700 KIURUVESI","poolCount":undefined,"shapes":[[["Pääallas",25,"lap"],["Allas 2",8,null]]],"url":"https://api.lipas.fi/v2/sports-sites/505850","checkedAt":"2027-01-02T08:18:00.000Z","digest":"f8feb17629683eef626cf0f815856c600da65de2032fbae8e1268fb3f3c3c7ca","note":"Kiuruveden aktiivinen LIPAS 505850 kuvaa pää-, lasten-, kylmä- ja terapia-altaan, yhteensä 256 m². Uimahallin teknisessä inventaariossa on sama neljän altaan kokonaisuus ja vesihierontapisteet. Erillistä lämmintä poreallasta ei ole. Tieto ei kiistä altaiden hierontatoimintoja eikä muuta altaiden mittoja."},
  // Current municipality full three pools, repair primary explicitly therapy bubble points, DMO same three, active exact registry v2 a4e38c58… three typed.
  {"section":"fi-jamsan-uimahalli-koskikara","website":"https://jamsa.fi/ajankohtaista/tiedotteet/uimahalli-avoinna-myos-paasiaisena/","address":"Koskikarantie 1, 42300 JÄMSÄNKOSKI","poolCount":undefined,"shapes":[[["Pääallas",25,"lap"],["Allas 2",10.5,null],["Allas 3",7,null]]],"url":"https://jamsa.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahalli-koskikara/tietoa-uimahallista/","checkedAt":"2027-01-02T08:18:00.000Z","digest":"357ae2ed71cc8a91397bfd306418955fc1a5103335ef185a1aab38208140d0e6","note":"Jämsän kaupungin nykyinen Koskikaran allasluettelo ja aktiivinen LIPAS 505829 nimeävät kolme allasta: kunto-, terapia- ja lastenallas. Kaupungin huoltotiedote vahvistaa porepisteiden olevan terapia-altaassa, ei erillisessä lämpimässä porealtaassa. Tieto ei kiistä terapia-altaan poretoimintoja."},
  // Current municipal six named visitor basins and active LIPAS505988 seven typed incl slide catch (f0902f13…); independent completed UKTY inventory p164 exact same seven; preserve all dimensions.
  {"section":"fi-salon-uimahalli","website":"https://kohteet.visitsalo.fi/salon-uimahalli/","address":"Urheilupuisto 1, 24100 SALO","poolCount":undefined,"shapes":[[["Pääallas",25,"lap"],["Allas 2",25,"lap"],["Allas 3",13.5,null],["Allas 4",9,null]]],"url":"https://salo.fi/vapaa-aika-ja-matkailu/liikunta/sisaliikuntapaikat/uimahalli/allasosasto/","checkedAt":"2027-01-02T08:09:00.000Z","digest":"1a60a568104029ff77ed7b71cc8dd03a9356d23a49a8d65e4841b0a1213efb2a","note":"Salon kaupungin nykyisessä allasesittelyssä on lasten-, hyppy-, kilpa-, terapia-, viihde- ja kylmäallas. Aktiivinen LIPAS 505988 erottaa myös liukumäen pysäytysaltaan. Terapia- ja viihdealtaissa on hierontatoimintoja; erillistä lämmintä poreallasta ei ole. Tieto ei kiistä altaiden hieronta- tai virkistystoimintoja."},
  // Current municipal postrenovation six named including cold; active LIPAS505986 five older typed plus current explicit untyped cold, independent exact completed Kemppe 2026 project. Preserve all geometry/temps.
  {"section":"fi-tuusulan-uimahalli","website":"https://tuusula.fi/etusivu/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/","address":"Rykmentin puistotie 1, 04300 Tuusula","poolCount":undefined,"shapes":[[["Pääallas",25,"lap"],["Allas 2",15,null],["Allas 3",11,null],["Allas 4",10,null],["Allas 5",8,null],["Kylmäallas",null,null]]],"url":"https://tuusula.fi/etusivu/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/yleistietoa-uimahallista/","checkedAt":"2027-01-02T08:06:00.000Z","digest":"9e60366c743fdad5c4c56167ad72ed0b5e7121cd009dba8cee3c114427ca1064","note":"Tuusulan kunnan vuoden 2025–2026 peruskorjauksen jälkeinen allasesittely nimeää kunto-, hyppy-, terapia-, opetus-, kahluu- ja kylmäaltaan. Terapia-altaassa on niska- ja seinäporeet; erillistä lämmintä poreallasta ei ole. Tieto ei kiistä terapia-altaan poretoimintoja."},
  // Current exact 6 named basin owner, independent Dec14 2026 accredited sample list SHA2464698f… names all six, operator water treatment explicitly covers all six, completed Fira 2015 full works.
  {"section":"fi-rajamaen-uimahalli","website":"https://www.rajamaen-uh.fi/","address":"Kuntolanpolku 1, 05200 Rajamäki","poolCount":undefined,"shapes":[[["Pääallas",25,"lap"],["Allas 2",16.3,null],["Allas 3",11.5,null],["Allas 4",10.5,null],["Allas 5",9.8,null]]],"url":"https://www.rajamaen-uh.fi/altaat/","checkedAt":"2027-01-02T08:06:00.000Z","digest":"b778f7076fe5ad0f63e1f19522048189a33df1c30d4a84eab9bdcf011802c5d5","note":"Rajamäen nykyisessä kuuden altaan luettelossa on kunto-, lasten-, monitoimi-, lämminvesi-, kylmävesi- ja hyppyallas. Lämminvesiallas on isokokoinen liikunta-allas, jossa on hierontasuihkut ja vesiliikuntaa. Erillistä lämmintä poreallasta ei ole. Tieto ei kiistä lämminvesialtaan hierontatoimintoja."},
  // Current completed municipal repair statement, active LIPAS505970 exact three v2 0558ba… and v1 65d81e… named, no separate warm whirlpool.
  {section:"fi-sysman-uimahalli","website":"https://sysma.fi/","address":"Toivolantie 8, 19700 SYSMÄ","poolCount":undefined,"shapes":[[["Aikuisten allas",17,null],["Lastenallas",10,null],["Terapia-allas",null,"leisure"]]],"url":"https://sysma.fi/2026/11/24/sysman-kunnalle-50-000-euron-valtionavustus-uimahallin-peruskorjauksesta/","checkedAt":"2027-01-02T08:03:00.000Z","digest":"8cab751a8662b81f966826f3c78d783412dc7878729f510cd49af8133f5f1982","note":"Sysmän kunnan toteutuneen peruskorjauksen ja aktiivisen LIPAS 505970 mukaan uimahallissa on aikuisten 17 metrin allas, lasten 10 metrin allas ja lämmin terapia-allas, joka uusittiin vuonna 2022. Erillistä lämmintä poreallasta ei ole. Terapia-altaan muita toimintoja ei ole päätelty tästä."},
  // Current owner full three basins, independent active exact registry v1 fa73c5… explicit complete descriptions and 2023 completed-reopening source cited in exact review.
  {section:"fi-savitaipaleen-uimahalli","website":"https://www.savitaipale.fi/media/ajankohtaista/kuntatiedote-2-26.pdf?v=KIHXmRbjYp0WF5v_6t6RjGl5gnvwP60jIqgMZf6R2pg#page=4","address":"Peltoinlahdentie 15, 54800 Savitaipale","poolCount":undefined,"shapes":[[["Iso allas",20,"lap"],["Lastenallas",null,"leisure"],["Terapia-allas",null,"leisure"]]],"url":"https://savitaipale.fi/uimahalli","checkedAt":"2027-01-02T08:03:00.000Z","digest":"fb775fd3fb4ba3cfa7488d839182633d0364e8c13b9dd1f3085aa94504bd2b37","note":"Savitaipaleen nykyinen allasluettelo ja LIPAS 612085 nimeävät 20 metrin pääaltaan, sen yhteydessä olevan lastenaltaan ja terapia-altaan. Erillistä lämmintä poreallasta ei ole. Terapia-altaan muita ominaisuuksia ei ole päätelty tästä."},
  // Active LIPAS506025 v2 c96bf87d… explicitly all five typed incl cold one, municipal current therapy jets; independent completed technical full five in UKTY hallikortit p39.
  {section:"fi-ilmajoen-uimahalli","website":"https://api.lipas.fi/v1/sports-places/506025","address":"Urheilutie 2, 60800 ILMAJOKI","poolCount":undefined,"shapes":[[["Pääallas",25,"lap"],["Allas 2",10,null],["Allas 3",5,null],["Allas 4",5,null]]],"url":"https://ilmajoki.fi/harrasta-ja-viihdy/liikunta/virkistysuimala-pore/","checkedAt":"2027-01-02T08:03:00.000Z","digest":"edbcc49887d9882e491d89560fb77e3faaed03aaefd16ec257c1b9cd7ac9ab21","note":"Ilmajoen nykyinen Poreen allaskuvaus ja aktiivinen LIPAS 506025 erottavat pää-, opetus-, terapia-/monitoimi-, kahluu- ja kylmäaltaan. Terapia-altaassa on poretoimintoja. Erillistä lämmintä poreallasta ei ole; tieto ei kiistä terapia-altaan poreita."},
  // Current municipality, city tourism, independent 2012 completed full four-basin account and LIPAS505796 exact integrated main-pool recess (v1 d2ec4f…, active v2 19fc41…).
  {section:"fi-haapaveden-uimahalli","website":"https://haapavesi.fi/uimahalli","address":"Urheilutie 56, 86600 Haapavesi","poolCount":undefined,"shapes":[[["Pääallas",25,"lap"],["Allas 2",8,null],["Allas 3",7,null],["Kylmäallas",1.8,"leisure"]]],"url":"https://haapavesi.fi/uimahalli","checkedAt":"2027-01-02T08:03:00.000Z","digest":"bd445b986ce2ec4a6f697db183b7c4c948aac1721bfd225e824ca9e65e2ed6f8","note":"Haapaveden kunta ja nykyinen matkailusivu nimeävät neljä allasta: iso allas, lastenallas, terapia-allas ja kylmäallas. LIPASin 505796 kuvauksessa pääaltaan yhteydessä on poresyvennys, ei erillistä lämmintä poreallasta. Tämä tieto ei kiistä pääaltaan poretoimintoa."},
  // Current municipal inventory and regional municipal PTV same outdoor bathing basin, with 2025 completed renovation.
  // https://pohde.fi/hyvinvoinnin-tueksi/uinti-uimaharrastajat-vesiliikunta/ native 2027-01-02T07:38:14.841Z SHA256 8a14cf8faa910b3d578763ba3bfc39f50fa45b9bd285e7b8a0e7288b5ce840c9.
  // Active LIPAS98624 native 2027-01-02T07:38:14.932Z SHA256 c98de39b567e2bd195bc91b98c5d88a8e15f416074b489f70cfdff8fe335b411 exact one 55m outdoor pool.
  // Municipal actual reopening 16 Oct 2025 https://siikalatva.fi/tapahtuma/uudistetun-maauimalan-avajaiset/ native SHA256 45f1a5f324fe8a1288b06f4510f1c70d243f38c63e77a80af3d3e21896bb3df4.
  {section:"fi-keinonkankaan-maauimala",website:"https://www.suomi.fi/palvelut/palvelupiste/keinonkankaan-maauimala-rantsila-siikalatvan-kunta/900211d4-8a02-4c46-981d-3e813e17483f",address:"Teollisuustie 6, 92500 Rantsila",environment:"outdoor",
    poolCount:undefined,shapes:[[["Pääallas",55,null]]],
    url:"https://siikalatva.fi/vapaa-aika/liikuntapalvelut/uimapaikat/",checkedAt:"2027-01-02T07:38:13.402Z",digest:"62cb28e040b159e0730152f81243ee81fdce33bab5b0bbf90076efaeee456123",
    note:"Siikalatvan kunnan nykyisen uimapaikkakuvauksen ja aktiivisen LIPAS-rekisterin (98624) mukaan vuonna 2025 uudistetussa Keinonkankaan maauimalassa on yksi 55 metrin ulkoallas, joka toimii talvisin avantouintipaikkana. Erillistä lämmintä poreallasta ei ole. Tieto ei koske muita liikunta- tai mahdollisia yksityisiä palveluja."},
  // Current municipal inventory and published site-specific complete safety document name one therapy pool, with distinct
  // operator photo https://www.kihnio.fi/media/vapaa-aika-ja-hyvinvointi/liikunta/terapia-allas.jpeg SHA256 167c00cc4442fb86bfb02a4aeadb72ce1c14d721ab7a16e804b9300df63c70cd.
  // Safety PDF https://www.kihnio.fi/media/vapaa-aika-ja-hyvinvointi/liikunta/kihnion-terveyskeskuksen-uima-allastilojen-turvallisuusasiaskirja.pdf checked 2027-01-02T07:29:11.356Z native SHA256 e0529047e6d826657d128e03e54a4af69fbe84b29490f7ec902fdd75670a74a7.
  // Active exact LIPAS616997 has no typed count (not relied upon for count).
  {section:"fi-kihnion-terapia-allas",website:"https://www.kihnio.fi/fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/sisaliikuntapaikat",address:"Kivinevantie 11-13, 39820 Kihniö",
    poolCount:undefined,shapes:[[["Uima-allas",10,null]]],
    url:"https://www.kihnio.fi/fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/sisaliikuntapaikat",checkedAt:"2027-01-02T07:28:36.500Z",digest:"4158e6dfc1bfd11f8b30f7630f4a3aa5e4c866bd37e6e770cae7e2d30dec25f1",
    note:"Kihniön kunnan nykyisen terveyskeskuksen allaskuvauksen ja terapia-altaan turvallisuusasiakirjan mukaan uintivuorot järjestetään yhdessä 10 metrin terapia-altaassa, ei erillisessä lämpimässä porealtaassa. Tieto koskee vain tätä allasosastoa eikä muuta käyttöehtoja tai väitä mitään mahdollisista hierontatoiminnoista."},
  // Current municipal owner explicitly describes one 15×5m basin with bubble bath/neck massage points and countercurrent.
  // Active LIPAS505934 native https://api.lipas.fi/v2/sports-sites/505934 checked 2027-01-02T07:29:33.612Z
  // SHA256 2ad88e4e6e3182def8a674724d3866d62c49a2b4569c6b334469c0531364c0a3 exact one 75m² basin.
  {section:"fi-luumaen-palvelukeskuksen-allasosasto",website:"https://www.luumaki.fi/fi/palvelut/palvelukeskus/allasosasto",address:"Patteritie 7, 54500 Taavetti",
    poolCount:undefined,shapes:[[["Pääallas",15,null]]],
    url:"https://luumaki.fi/fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/liikuntapaikat/muut-liikuntapaikat",checkedAt:"2027-01-02T07:29:33.516Z",digest:"2ba21c653037192d6e8c05c8eba9599f056fabd42bd91c3cc492066fa89e5b53",
    note:"Mäntykodin allasosastossa on kunnan ja aktiivisen LIPAS-rekisterin (505934) mukaan yksi 15 × 5 metrin allas. Altaassa on porekylpy- ja niskahierontapisteet sekä vastavirtalaite. Erillistä lämmintä poreallasta ei ole. Tieto ei kiistä altaan hierontatoimintoja."},
  // Current owner describes main, teaching, therapy and paddling pools; separate cold pool corroborated by
  // https://saunahaaste.fi/maakunnat/pohjois-pohjanmaa checked 2027-01-02T07:22:12.791Z SHA256 e2b244ade4d89c82ab3a06a8bfcb7cbcf7ac8b1a1f96e651186b5912ea81beee.
  // Complete historical five-basin engineering inventory https://uimahalliportaali.fi/SwimmingHalls/Details/87 checked 2027-01-02T07:22:12.270Z SHA256 a1e5d9024b18aaf699308b6c486477202b1978271d2ca9beb975b8dc54b24a91.
  // All five historical basin areas sum to 530 m², unchanged in active LIPAS505916 native 2027-01-02T07:21:38.688Z SHA256 4df112c28ea1c2505787b2f6911f4ab9c42f34131cae16b491b425dd03e14e3b.
  // Do not infer current dimensions/temperatures from the historical engineering inventory.
  {section:"fi-nivalan-uimahalli-uikko",website:"https://liikunta.nivala.fi/liikuntakeskus-uikko/uimala/",address:"Kalliontie 59, 85500 Nivala",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Allas 2",10,null]]],
    url:"https://liikunta.nivala.fi/liikuntakeskus-uikko/uimala/",checkedAt:"2027-01-02T07:22:11.977Z",digest:"c7c7c10c4e971d16b4b54ff76127c1159cb5e8e769af2634a14108e1d9d0a86e",
    note:"Uikon nykyinen allasesittely, dokumentoitu viiden altaan kokonaisuus ja aktiivinen LIPAS-rekisteri (505916) vahvistavat pää-, opetus-, kahluu-, terapia- ja kylmäaltaiden kokonaisuuden. Terapia-altaassa on vesihierontapisteitä. Erillistä lämmintä poreallasta ei ole. Tieto ei ota kantaa altaiden nykyisiin lämpötiloihin."},
  // Current owner complete three physical pools, corroborated active LIPAS505898 exact three.
  // https://api.lipas.fi/v2/sports-sites/505898 checked 2027-01-02T07:19:28.157Z SHA256 8164ff96cd676af03a2ae65e4b6ee29f74e6265b420fdb2c60e05e3f6a73cc2f.
  {section:"fi-lylyn-pisara",website:"https://lylynpisara.fi/uimahalli-toholampi/",address:"Lylyntie 30, 69410 Sykäräinen",
    poolCount:undefined,shapes:[[["Pääallas",18,null],["Lastenallas",4.5,"leisure"],["Kylmävesiallas",null,"leisure"]]],
    url:"https://lylynpisara.fi/uimahalli-toholampi/",checkedAt:"2027-01-02T07:19:28.100Z",digest:"7434bf5b2e12f9c02e22eeea73b1c8e8bbcc2cad365093bf5294cfcbd7b9a868",
    note:"Lylyn Pisaran nykyisessä uimahallin esittelyssä ja aktiivisessa LIPAS-rekisterissä (505898) on kolme allasta: 18 metrin uima-allas, 4,5 metrin lastenallas ja kylmävesiallas. Erillistä lämmintä poreallasta ei ole. Tieto ei koske altaiden mahdollisia vesihierontatoimintoja."},
  // Current owner complete therapy-pool inventory and active LIPAS505923 exact three basins.
  // https://api.lipas.fi/v2/sports-sites/505923 checked 2027-01-02T07:17:31.801Z SHA256 bd777c93cd02a11081d5870a5baba43f5140978aaf7a329c9b76d6c2f005eb8c.
  {section:"fi-lehtimaen-opiston-uimahalli",website:"https://www.lehtimaenopisto.fi/palvelut/",address:"Opistotie 1, 63500 Lehtimäki",reservationOnly:true,
    poolCount:undefined,shapes:[[["Kuntouintiallas",null,"lap"],["Opetusallas",null,"teaching"],["Terapia-allas",null,"therapy"]]],
    url:"https://www.lehtimaenopisto.fi/kelan-kurssit-ja-terapia/avoterapiapalveluista-selkokielella/",checkedAt:"2027-01-02T07:17:31.534Z",digest:"3a5f5e1eed30a5caaed038b1c59863ab2ac842527c27631c3c265e6da4ed3f3d",
    note:"Opiston nykyisessä allasterapiakuvauksessa ja aktiivisessa LIPAS-rekisterissä (505923) on kolme allasta: kuntouinti-, opetus- ja terapia-allas. Erillistä lämmintä poreallasta ei ole. Tieto ei koske altaiden mahdollisia vesihierontatoimintoja eikä muuta nykyisiä käyttö- tai varausehtoja."},
  // Current hotel operator explicitly describes the sole 17 m pool and sauna;
  // independently active LIPAS505971 confirms exactly one basin (109 m²).
  // https://api.lipas.fi/v2/sports-sites/505971, checked 2027-01-02T07:02:19.970Z,
  // SHA256 6fe401dd1487fdc8e3b6508285d8caa2f823833a0c961640d498c53a295d0011.
  {section:"fi-taivalkosken-uimahalli",website:"https://tieraresort.fi/uimahalli/",address:"Taivalvaarantie 2, 93400 Taivalkoski",
    poolCount:undefined,shapes:[[[ "Uima-allas",17,"lap"]]],
    url:"https://tieraresort.fi/uimahalli/",checkedAt:"2027-01-02T07:01:20.250Z",digest:"a46c9f45bf17670c5a99c723d741ad6458f55fbb3500142870631725b7cf1cb8",
    note:"Tiera Resortin nykyinen uimahallin esittely ja aktiivinen LIPAS-liikuntapaikkarekisteri (505971) vahvistavat yhden 17 metrin uima-altaan. Uimahallissa ei ole erillistä lämmintä poreallasta. Saunaan pääsee uimalipun yhteydessä. Tieto koskee uimahallia, ei muita hotellipalveluja."},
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
  // City DMO exact 13 August 2026 https://visitkurikka.fi/esittelyssa-kurikan-uimahallit/ and independent active LIPAS505871 five typed.
  {section:"fi-kurikan-uimahalli-molskis",website:"https://api.lipas.fi/v1/sports-places/505871",address:"Keskuspuistikko 24, 61300 KURIKKA",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Allas 2",17,null],["Allas 3",10,null],["Allas 4",5,null]]],
    url:"https://visitkurikka.fi/aktiviteetit-ja-elamykset/kurikan-uimahalli-molskis/",checkedAt:"2027-01-01T16:38:44.446Z",digest:"7aaa9649ba511be9e0c0ee028bdeae5bcb5f1606b8f8d743c8211e891e20539c",
    note:"Kurikan kaupungin allasluettelo nimeää pää-, opetus-, kahluu-, monitoimi- ja kylmäaltaan. Monitoimialtaassa on hierontapisteet, porekaari ja liukumäki. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Completed rooftop physical layout https://fira.fi/referenssit/kivenlahden-hybridiarena/ and https://l-ark.fi/case/hybridiarena-hype/.
  {section:"fi-hype-sky-pool",website:"https://hypeareena.fi/fi/hype-sun-deck/hype-sky-pool",address:"Vanha Jorvaksentie 3, 02320 Espoo",environment:"outdoor",
    poolCount:undefined,shapes:[[["Kattoallas",null,null]],[["Kattoallas (talvikausi)",16,null]]],
    url:"https://hypeareena.fi/fi/hype-sun-deck/hype-sky-pool",checkedAt:"2027-01-01T16:38:44.355Z",digest:"1b6093390bfbab7c0dfe637c708854db96893cea4b11426efd63aa55b340ca58",
    note:"Kattoalueen ainoa uima-allas on maisema-allas, jonka yhteydessä on pihasauna ja talvella kylmäuintia. Tieto koskee samaa kattoallasta, ei takaa aukioloa tai veden lämpötilaa. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Completed renovation https://www.foreverclub.fi/toolo-uudistuu/ and current independent hotel https://finland.ihg.com/crowne-plaza-helsinki-hesperia/wellness/.
  {section:"fi-forever-toolo-uima-allas",website:"https://www.foreverclub.fi/toimipisteet/helsinki/toolo/",address:"Mannerheimintie 50, 00260 Helsinki",
    poolCount:undefined,shapes:[[["Pääallas",14,null]]],
    url:"https://www.foreverclub.fi/toimipisteet/helsinki/toolo/",checkedAt:"2027-01-01T16:38:45.553Z",digest:"849a3dc13a55ce02fe5fc246183b63b8a1c35e2ac4a09aabe9df813c6b13ba97",
    note:"Forever Töölössä on uima-allas ja uudistettujen pukutilojen erilliset kylmäaltaat. Tieto ei laajenna jäsenyys- tai hotelliasiakasehtoja. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Active LIPAS505859 explicit four indoor + two outdoor; current regional municipality PTV https://hyvinvointia.kymenhva.fi/palveluhakemisto/uimahallit/.
  {section:"fi-kotkan-uimala-katariina",website:"https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/kotkan-uimala-katariina/",address:"Puistotie 9-11, 48100 KOTKA",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"],["Terapia-allas",null,null],["Lasten allas",null,null],["Pienten lasten allas",null,null]],[["Pääallas",50,"lap"],["Allas 2",25,"lap"],["Allas 3",12,null],["Allas 4",10,null],["Allas 5",10,null]],[["Pääallas",25,"lap"],["Terapia-allas",12,null],["Lasten allas",null,null],["Pienten lasten allas",null,null]]],
    url:"https://www.suomi.fi/palvelut/palvelupiste/kotkan-uimala-katariina-kotkan-kaupunki/58c6ced4-76aa-4d78-b8a2-9bd44e2807bb",checkedAt:"2027-01-01T16:38:46.084Z",digest:"08e52ee4a6ea5561690c9160d255f3aed9fff25ff228c5915d6b46aaae79818e",
    note:"Kotkan kaupungin sisäallasluettelossa on kuntouinti-, terapia- ja kaksi lastenallasta. Terapia-altaassa on vesihierontaa. Tieto ei koske maauimalaa. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Active separate LIPAS98186 two, current Yle https://yle.fi/a/74-20255263.
  {section:"fi-katariinan-maauimala",website:"https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/kotkan-uimala-katariina/",address:"Puistotie 9-11, 48100 KOTKA",environment:"outdoor",
    poolCount:undefined,shapes:[[["Pääallas",50,"lap"]],[["Pääallas",50,"lap"],["Lastenallas",10,"leisure"]]],
    url:"https://hyvinvointia.kymenhva.fi/palveluhakemisto/uimahallit/",checkedAt:"2027-01-01T16:38:46.018Z",digest:"15e3d2ec93c2b9e34d4fce7aa824e6aef07274263ce37934b29fc5bccaca66d0",
    note:"Katariinan maauimalassa on erilliset 50 metrin uima-allas ja lastenallas. Tieto koskee tavallista kesäajan ulkoallasaluetta, ei vahvistus tulevasta aukiolosta. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Current city complete four categories including integrated massage in
  // multipurpose pool; independent technical registry 170 four typed
  // basins (325+126+65+285=801m²), native SHA
  // c63f5a77f1fe7a8a815c5aa27a827056a233c0d4730f4a2a9cd0b2d8f511c17c.
  // Active LIPAS506027 SHA dbad17df6617213197a115bc55c8075c2cd3e14e76b0cfc6794a97ca39ea253c
  // includes fourth pool temperature-only metadata and total801; the
  // older three stored length rows are not a conflicting basin count.
  // Do not infer temperature, water access, or future replacement inventory.
  {section:"fi-virkistysuimala-vesikko",website:"https://www.joensuu.fi/vapaa-aika/liikunta-ja-ulkoilupaikat/vesikko/",address:"Uimarintie 1, 80100 JOENSUU",
    poolCount:undefined,shapes:[[[ "Pääallas",25,"lap"],["Allas 2",13,null],["Allas 3",11,null]]],
    url:"https://www.joensuu.fi/vapaa-aika/liikunta-ja-ulkoilupaikat/vesikko/",checkedAt:"2027-01-02T04:26:26.213Z",digest:"e8c0ecf807d660d273e9f9ce9d79226f86d2cf6e3893666daf8175ad3fdd693a",
    note:"Joensuun kaupungin mukaan Vesikon nykyiset altaat ovat kuntouinti-, hyppy-, lasten- ja monitoimiallas. Monitoimialtaassa on vesiliukumäki ja hierontapisteitä. Tekninen allasluettelo vahvistaa neljä erillistä allastyyppiä. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tieto ei koske tulevaa Mehtimäen uimahallia. Tiedot tarkistettu 2.1.2027."},
  // Current Espoo complete five and completed engineering article:
  // https://betoni.com/lehti/2022/10/04/matinkylan-uusi-uimahalli/
  // exact named five in native body, SHA 898c94ed5c411210997ca94bb453249bab49630e5504c991487bf48b7ba1f280;
  // independently completed contractor already reviewed for tower scope.
  // Large 15x10m multipurpose/rehabilitation pool is not a separate whirlpool.
  {section:"fi-matinkylan-uimahalli",website:"https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit/matinkylan-uimahalli",address:"Tynnyritie 6, 02230 Espoo",
    poolCount:undefined,shapes:[[[ "Pääallas",50,"lap"],["Allas 2",6,null]],[["Iso allas",50,"lap"],["Opetusallas 14×10 m",14,"teaching"],["Monitoimi- ja kuntoutusallas 15×10 m",15,"leisure"],["Kahluuallas",null,"leisure"],["Kylmävesiallas",null,"leisure"]]],
    url:"https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit/matinkylan-uimahalli",checkedAt:"2027-01-02T04:28:49.352Z",digest:"439a701d688854ab6641f18acbc5dd74129cc42d00b4d68364a2ff991213d779",
    note:"Espoon kaupungin nykyinen allasluettelo ja valmistuneen hallin tekninen esittely nimeävät viisi allasta: iso uima-allas, opetusallas, monitoimi- ja kuntoutusallas (15 x 10 m), kahluuallas sekä kylmävesiallas. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tieto ei ota kantaa yksittäisiin hierontatoimintoihin. Tiedot tarkistettu 2.1.2027."},
  // Current outdoor owner exactly three, plus use of the separate indoor
  // diving pool. Completed AFRY architect explicitly distinguishes indoor
  // whirlpools from outdoor three: SHA d5a87a216f349d99cfca4db5c080a6e70de8e652c45126877537250ca319daf8.
  // 2026 announced repairs are outdoor tile work and indoor water circuits,
  // not a new basin design; no 2027 seasonal opening guarantee.
  {section:"fi-leppavaaran-maauimala",website:"https://www.espoo.fi/fi/liikunta-ja-luonto",address:"Veräjäpellonkatu 15, 02650 Espoo",environment:"outdoor",
    poolCount:undefined,shapes:[[[ "Pääallas",50,"lap"],["Monitoimiallas",20,"leisure"],["Kahluuallas",null,"leisure"]]],
    url:"https://www.espoo.fi/fi/liikunta-ja-luonto/ulkoliikuntapaikat/uimapaikat/leppavaaran-maauimala",checkedAt:"2027-01-02T04:30:42.581Z",digest:"9f524d9daa87ac4d9c5a73b861c50c2d5b94f1a2ead3afe54543e5fa39b1f2f9",
    note:"Espoon kaupungin ja valmistuneen kohteen suunnittelijan mukaan Leppävaaran maauimalassa on 50 metrin uima-allas, monitoimiallas ja kahluuallas. Maauimalan kävijät voivat myös käyttää sisäuimahallin hyppyallasta. Erillistä lämmintä poreallasta tai poreammetta ei ole maauimalan ulkoallasalueella; sisäuimahallin porealtaat ovat erillinen palvelu. Tieto ei vahvista tulevan kesän aukioloa. Tiedot tarkistettu 2.1.2027."},
  // Current municipal Nov24 and independent Ministry-supported post-expansion three outdoor typed https://www.uimahalliportaali.fi/SwimmingHalls/Details/18.
  {section:"fi-hyvinkaan-sveitsin-ulkouimala",website:"https://www.hyvinkaa.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/sveitsin-uimala/",address:"Teerimäenkatu 6, 05900 Hyvinkää",environment:"outdoor",
    poolCount:undefined,shapes:[[["Pääallas",50,"lap"],["Lastenallas",null,null],["Hyppyallas (1, 3, 5 ja 10 m)",null,null]],[["Pääallas",50,"lap"]]],
    url:"https://www.hyvinkaa.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/sveitsin-uimala/altaat-ja-tilat/",checkedAt:"2027-01-01T16:39:01.036Z",digest:"bc7cfa4706661978c9218906585aedfe6e3cdc5d1ea7ad1cdd6ab82aa2f8f8bf",
    note:"Sveitsin uimalan ulkoaltaat ovat pitkä uima-allas, lastenallas ja hyppyallas, jota käytetään myös talviuintiin. Tieto koskee ulkoallasaluetta; sisäuimalassa on erillinen poreallas. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Accredited two distinct water-sample sites August18 and current regional DMO https://visitsuupohja.fi/kohteet/sarvijoen-maauimala-jurva/.
  {section:"fi-sarvijoen-maauimala",website:"https://api.lipas.fi/v1/sports-places/98166",address:"Eemelintie 1, 66340 Sarvijoki",environment:"outdoor",aliases:["https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/maauimalat/sarvijoen-maauimala/"],
    poolCount:undefined,shapes:[[["Iso allas",12.05,"leisure"],["Pieni allas",8,"leisure"]]],
    url:"https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/maauimalat/sarvijoen-maauimala/",checkedAt:"2027-01-01T16:39:00.946Z",digest:"2019cd8213c5bd3be2c35922ecd705ba52ab34b4dc6cef84d14d7888e01478be",
    note:"Kurikan kaupungin mukaan Sarvijoen maauimalassa on iso ja pieni uima-allas. Tieto koskee tavallista kesäajan allasaluetta; ei vahvistus tulevasta aukiolosta. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Current city address14 + exact DMO name/address and 2024 pin62.717231,21.912113 (20m from active LIPAS98178 pin); native DMO SHA c1932c7300e48ff20770cfd6d0be3bb6c1c5ecea3b8923631190b2e3264a772a, 2.1.2027 04:06Z. Active LIPAS legacy address18, exact named single unheated painted-concrete basin, SHA63575b35bd531d4c87a445a002d2c504b9bc170a2387157fef71cf7e1c8ab086. Current municipal 2026 accredited sample of same basin; no nominal temperature or geometry transfer.
  {section:"fi-niemenkylan-maauimala",website:"https://api.lipas.fi/v1/sports-places/98178",address:"Uimalantie 14, 66300 Jurva",environment:"outdoor",aliases:["https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/maauimalat/niemenkylan-maauimala/"],
    poolCount:undefined,shapes:[[[ "Pääallas",15,null]]],
    url:"https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/maauimalat/niemenkylan-maauimala/",checkedAt:"2027-01-02T04:05:52.791Z",digest:"4deaa638302bde4b97d90b6e39071713e1e8e2e3d4bfc24b7de816c7fcb269b1",
    note:"Kurikan kaupungin ja LIPAS-liikuntapaikkarekisterin kuvaamassa Niemenkylän maauimalassa on yksi lämmittämätön ulkoallas. Kurikan kaupungin osoite on Uimalantie 14. Tieto koskee tavallista kesäajan allasaluetta, ei vahvistus tulevasta aukiolosta. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 2.1.2027."},
  // Current operator https://www.narvijoki.com/vapaa-ajanalue/ and independent active LIPAS98169 count1, Yle2026 https://yle.fi/a/74-20239128.
  {section:"fi-narvijoen-maauimala",website:"https://api.lipas.fi/v1/sports-places/98169",address:"Mäntylänkuja 36, 66370 Närvijoki",environment:"outdoor",aliases:["https://www.narvijoki.com/vapaa-ajanalue/"],
    poolCount:undefined,shapes:[[["Uima-allas",19,"leisure"]]],
    url:"https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/maauimalat/narvijoen-maauimala/",checkedAt:"2027-01-01T16:39:01.147Z",digest:"41d71ffec05c2c3ea364b6ec0deddd80b40e85568339bc6d17093fb0527f06a9",
    note:"Närvijoen maauimalassa on yksi 7 x 19 metrin uima-allas. Tieto koskee tavallista kesäajan allasaluetta, ei erikseen varattavia saunoja tai tulevaa aukioloa. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Current regional regulator https://korsholm.fi/boende-och-samhalle/vastkustens-miljoenhet/badvatten/bassangvatten and active LIPAS513031 count2.
  {section:"fi-sulvan-maauimala",website:"https://korsholm.fi/valfard/fritidsverksamhet/simstrander-och-friluftsbad/solf-friluftsbad",address:"Idrottsgränden 6, 65450 Solf",environment:"outdoor",
    poolCount:undefined,shapes:[[["Pääallas",18,null],["Allas 2",null,null]],[["Pääallas",18,null]]],
    url:"https://kenth.fi/2021/07/09/nyinvigning-av-solf-friluftsbad/",checkedAt:"2027-01-01T16:39:01.309Z",digest:"321de5aacd50b015ebe6eeac1b39c299e248c5a8c850ee8fc6fd599b2aa21e0a",
    note:"Vuoden 2021 valmistuneen kunnostuksen mukaan Sulvan ulkouimalassa on pää- ja lastenallas sekä liukumäet. Nykyinen viranomaisluettelo ja toiminta vahvistavat saman kohteen, eivät tulevan kesän aukioloa. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Current city DMO https://askola.fi/visitaskola/luontoon/uimaan/ and independent active LIPAS98173 count2.
  {section:"fi-monninkylan-maauimala",website:"https://askola.fi/vapaa-aika-ja-kulttuuri/liikunta/maauimala/",address:"Helkamäentie 32, 07230 Monninkylä",environment:"outdoor",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"]],[["Pääallas",25,"lap"],["Lastenallas",null,"leisure"]]],
    url:"https://visitkoillisuusimaa.fi/nostoartikkelit/vesien-aarella-koillis-uudellamaalla/",checkedAt:"2027-01-01T16:39:01.459Z",digest:"407872c225c8074700381504a3ed3d2f95d987b17e0a4c5c59a85d301d0bef0b",
    note:"Monninkylän maauimalassa on 25 metrin uima-allas, lastenallas ja hyppytorni. Tieto koskee tavallista kesäajan allasaluetta, ei vahvistus tulevasta aukiolosta. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // 2023 municipality brochure and independent current regulator Korsholm, active LIPAS98184 count1.
  {section:"fi-pirttikylan-maauimala",website:"https://www.narpes.fi/kultur-fritid-och-unga/idrott/portom-utomhusbassang/",address:"Skolvägen 2, 66270 Pörtom",environment:"outdoor",
    poolCount:undefined,shapes:[[["Pääallas",15,null]]],
    url:"https://www.narpes.fi/kultur-fritid-och-unga/idrott/portom-utomhusbassang/",checkedAt:"2027-01-01T16:39:01.844Z",digest:"c35c8fd1b0bacc3afd5fcaaa5ce9268b48a8e2466835fd39a93d7cfb5f6f0e2f",
    note:"Närpiön kaupungin mukaan Pirttikylän ulkouimalassa on yksi uima-allas sekä pukuhuoneet ja suihkut. Tieto koskee tavallista kesäajan allasaluetta; ei vahvistus tulevasta aukiolosta. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Independent current Jämi https://jami.fi/aktiviteetit/tekemista/kuninkaanlahteen-maauimala/ and active LIPAS98182 comment explicitly two basins despite administrative count1.
  {section:"fi-kuninkaanlahteen-maauimala",website:"https://www.sfcsatakunta.fi/",address:"Kuninkaanlähteentie 393, 38700 Kankaanpää",environment:"outdoor",
    poolCount:undefined,shapes:[[["Pääallas",25,"lap"]]],
    url:"https://www.kankaanpaa.fi/kulttuuri-liikunta-ja-nuoriso/liikunta/uimarannat/",checkedAt:"2027-01-01T16:39:02.139Z",digest:"3c9fe841c95f7582c5444661657c9b76c3649a9d1d8c1d3b02f55f597ba1d838",
    note:"Kankaanpään kaupungin mukaan Kuninkaanlähteen maauimalassa on 25 metrin uima-allas, matala lastenallas ja vesiliukumäki. Tieto koskee tavallista kesäajan allasaluetta, ei vahvistus tulevasta aukiolosta. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Active independent LIPAS98189 2026-11-23 count1; approved future same-basin relining plan 1 April–31 May2027 https://maaseutuverkosto.fi/projects/kyron-maauimalan-uima-altaan-pvc-mattopinnoitus-alustahuopineen-ja-pohjatoineen/.
  {section:"fi-kyron-maauimala",website:"https://kyronseudunkylayhdistys.yhdistysavain.fi/maauimala/",address:"Ollilantie 12, 21800 KYRÖ",environment:"outdoor",through:"2027-03-31",
    poolCount:undefined,shapes:[[["Pääallas",50,"lap"]]],
    url:"https://www.poytya.fi/voi-hyvin/liikunta/muut-liikuntapaikat/",checkedAt:"2027-01-01T16:45:54.746Z",digest:"beac9ba34973e055bde30881ee46346252b5fa1137fcf1f0844c5a13d1b5e50b",
    note:"Pöytyän kunnan nykyisen tilaluettelon mukaan Kyrön maauimalassa on yksi 30 x 50 metrin uima-allas sekä sauna-, pesu- ja pukutilat. Tieto koskee nykyistä rakennettua allasaluetta ennen keväälle 2027 suunniteltua perusparannusta; ei vahvistus tulevasta aukiolosta tai työn valmistumisesta. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 1.1.2027."},
  // Current owner-supplied Visit Finland DataHub listing explicitly names
  // Harjavallan kaupunki at Yhdyskatu 2 and a comprehensive six-basin
  // inventory; independent installed supplier Punta confirms the same
  // exact six and integrated multipurpose massage.
  // https://www.punta.fi/harjavallan-moderni-liikunta-ja-uimahalli-ihastuttaa/
  // native 2027-01-02T05:17:23.532Z SHA0d9a8f591f808d3bcad0319c4144b2a2d3d2175c13e26c8fdd26566b03c9b10b.
  // Active LIPAS508586 (2013) at the same address confirms identity only;
  // current city venue page native 05:17:34.040Z SHA6db4eebb4f3d7105c58aa843d75d338036be045910b3766cba497649fab3f474.
  {section:"fi-harjavallan-uimahalli",website:"https://www.harjavalta.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-uimahalli/",address:"Yhdyskatu 2, 29200 Harjavalta",
    poolCount:undefined,shapes:[[[ "Iso allas",null,"lap"],["Monitoimiallas",null,"leisure"]]],
    url:"https://www.visitfinland.com/en/product/0f8f693a-0479-4981-9568-c6f8fb0abcdc/harjavalta-sports-and-swimming-hall/",checkedAt:"2027-01-02T05:16:56.312Z",digest:"15fa0999d89c9d78f0df4433ed7e29181b42dd9f55019dc3f0542742806d0cb9",
    note:"Harjavallan kaupungin ajantasainen Visit Finland -esittely ja hallin toteutuneiden kalusteiden toimittajan kohde-esittely nimeävät kuusi allasta: kuntouinti-, monitoimi-, opetus-, tenava-, kylmävesi- ja liukumäen pysäytysallas. Monitoimialtaan hierontapisteet kuuluvat samaan altaaseen. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tiedot tarkistettu 2.1.2027."},
  // 146: exact redeveloped Kämp public/member wet facilities. The current
  // FAQ calls the 10 m vitality basin the swimming pool (max 1.2 m):
  // https://kampspa.com/faq native 2027-01-02T07:39:58.434Z
  // SHA90f52824a5cb3755b7351ebe5b6fbb56171f528bf82463d46574eea67b5bf343.
  // Installed Pool4You pool and cold plunge in independently authored
  // actual completed Oct 2026 SpaBusiness project coverage, native
  // https://www.spabusiness.com/wellness-news/Kamp-Spa-unveils-Finnish-inspired-wellness-concept-in-Helsinki-by-Raison-dEtre/363798
  // 07:39:58.578Z SHAb0db05c235fcedb068c44a5bc08c754654951b43ed3cd91cbab915f6be641370.
  // Independent Oct 9, 2026 firsthand actual new swimming pool + cold plunge:
  // https://www.timeout.com/helsinki/things-to-do/best-spas-in-helsinki
  // 07:39:58.624Z SHA2ec4da87cb56adc94d884f91bba03297a5c015215d2a708230cdab8a59dfb755.
  // No claim about integrated hydro-massage, water temperature or adjacent hotel.
  {section:"fi-kamp-spa",website:"https://kampspa.com/opening-hours",address:"Pohjoisesplanadi 29, 00100 Helsinki",reservationOnly:true,
    poolCount:undefined,shapes:[[["Virkistysallas",10,"leisure"],["Kylmäallas",null,"leisure"]]],
    exactPools:[{name:"Virkistysallas",kind:"leisure",length:10,depthMaximum:1.2},{name:"Kylmäallas",kind:"leisure"}],
    measurementsPrior:{url:"https://kampspa.com/faq",checkedAt:"2027-01-01T02:25:58.615Z"},
    url:"https://kampspa.com/about",checkedAt:"2027-01-02T07:40:11.752Z",digest:"c3e7047b72a8eb52c006217d1839119f7cb71fbb116a9f4c42d54758a4e512cd",
    note:"Kämp Span vuonna 2026 uudistetun allasosaston ajantasaisessa esittelyssä ja riippumattomissa toteutuneen kylpylän kuvauksissa on kaksi erillistä allasta: 10 metrin virkistys-/uima-allas ja kylmäallas. Erillistä lämmintä poreallasta tai poreammetta ei ole tässä rajatussa allasosastossa. Tämä ei sulje pois virkistysaltaan sisäisiä vesihierontatoimintoja. Tiedot tarkistettu 2.1.2027."},
];

// Only separately named omitted basins proven by the same completed
// inventories. Do not assign nominal temperature or dimensions.
const separateNamedInventorySections = {
  "fi-harjavallan-uimahalli":[["Opetusallas",null,"teaching"],["Tenava-allas",null,"leisure"],["Kylmävesiallas",null,"leisure"],["Liukumäen pysäytysallas",null,"leisure"]],
  "fi-seinajoen-uimahalli":[["Kylmäallas",null,"leisure"]],
  "fi-oriveden-uimahalli":[["Kylmävesiallas",null,"leisure"]],
  "fi-outokummun-uimahalli":[["Kylmäallas",null,"leisure"]],
  "fi-huittisten-uimahalli":[["Kahluuallas",null,"leisure"]],
  "fi-hollolan-uimahalli":[["Kaariallas",null,"leisure"],["Kylmäallas",null,"leisure"]],
  "fi-suonenjoen-uimahalli":[["Monitoimiallas",null,"leisure"],["Kylmäallas",null,"leisure"]],
};

const bySection=new Map(inventory.map(r=>[r.section,r]));
const makeEntry=r=>({url:r.url,sectionId:r.section,checkedAt:r.checkedAt,digest:r.digest,
  negativeProofThrough:r.through??"2027-06-30",amenities:{hotTub:false},amenityNotes:{hotTub:r.note}});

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
  {section:"fi-ilmajoen-uimahalli",name:"Ilmajoen uimahalli",code:"145",environment:"indoor",address:bySection.get("fi-ilmajoen-uimahalli").address,website:bySection.get("fi-ilmajoen-uimahalli").website,entries:[]},
  {section:valkeala.section,name:"Valkealatalon uimahalli",code:"286",environment:"indoor",
    address:valkeala.address,website:valkeala.website,entries:[]},
  {section:raahe.section,name:"Kuntokeidas Vesipekka",code:"678",environment:"indoor",
    address:raahe.address,website:raahe.website,entries:[]},
  {section:alajarvi.section,name:"Alajärven uimahalli",code:"005",environment:"indoor",
    address:alajarvi.address,website:alajarvi.website,entries:[]},
  {section:wintteri.section,name:"Wintterin uimahalli",code:"895",environment:"indoor",
    address:wintteri.address,website:wintteri.website,entries:[]},
  ...[["fi-sarvijoen-maauimala","Sarvijoen maauimala","301"],["fi-pirttikylan-maauimala","Pirttikylän maauimala","545"],["fi-kuninkaanlahteen-maauimala","Kuninkaanlähteen maauimala","214"]].flatMap(([section,name,code])=>{
    const r=bySection.get(section);
    return [r.website,...(r.aliases??[])].map(website=>({section,name,code,
      environment:r.environment,address:r.address,website,entries:[]}));
  }),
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
  if(!r||key!=="hotTub"||negativeEnd!==(r.through??"2027-06-30")||entry.sectionId!==section.id||
    entry.url!==r.url||entry.digest!==r.digest||entry.checkedAt!==r.checkedAt||
    section.environment!==(r.environment??"indoor")||Boolean(section.reservationOnly)!==Boolean(r.reservationOnly)||
    (section.website!==r.website&&!r.aliases?.includes(section.website))||
    section.address!==r.address||section.poolCount!==r.poolCount)return false;
  if(r.exactPools&&(!isDeepStrictEqual(section.pools,r.exactPools)||!isDeepStrictEqual(section.sources.poolMeasurements,r.measurementsPrior)))return false;
  const pools=section.pools?.map(p=>[p.name,p.length??null,p.kind??null]);
  if(!pools||section.pools.some(p=>(p.quantity??1)!==1))return false;
  const extra=separateNamedInventorySections[section.id];
  const shapes=extra?[...r.shapes,...r.shapes.map(shape=>[...shape,...extra])]:r.shapes;
  return shapes.some(shape=>pools.length===shape.length&&
    shape.every(expected=>pools.some(p=>isDeepStrictEqual(p,expected))));
}
