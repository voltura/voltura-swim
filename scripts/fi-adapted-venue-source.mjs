import {createHash} from "node:crypto";
import {load} from "cheerio";
import {extractText} from "unpdf";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

const hash=value=>createHash("sha256").update(JSON.stringify(value)).digest("hex");
const norm=value=>typeof value==="string"?value.normalize("NFC").replace(/\s+/gu," ").trim():"";
const nearby=(a,b)=>Array.isArray(a)&&a.length===2&&a.every((x,i)=>Number.isFinite(x)&&Math.abs(x-b[i])<0.000001);
const registryPrefix="https://vammaiskortti.fi/Vammaiskorttikohteet/";
const registryRows=["Esteetön pysäköintimahdollisuus","Esteetön sisäänpääsy ja kulku tilasta toiseen","Esteetön wc",
  "Vammaiskortilla avustaja maksutta","Vammaiskortin A-merkinnällä avustaja maksutta"];

// The Disability Card Office states that each provider submits its own
// accommodations; card acceptance or an accessible toilet alone does not
// prove accessible movement. LIPAS is the municipal sports register of the
// University of Jyväskylä, CC BY 4.0. In each case preserve the exact scope
// and corroborate today's venue identity/continued facilities independently.
export const adaptedAccessSpecs={
  "fi-piispalan-uimahalli":{
    name:"Piispalan uimahalli",owner:"Kannonkoski",code:"216",address:"Kurssitie 40, 43300 Kannonkoski",
    website:"https://api.lipas.fi/v1/sports-places/505942",point:[63.0137729584069,25.1802567322519],environment:"indoor",kind:"operator-public-building-route-html",
    url:"https://piispala.fi/piispala-info/",primaryTitle:"Piispala-info - Piispala",primaryHeading:"Piispala-info",
    primaryEvidence:["Pysäköintipaikat sijaitsevat lähellä toimintarakennuksia sekä majoitusrakennuksia. Sisäänkäynnit on katettu ja valaistu. Sisäänkäyntien kynnysten korkeus vaihtelee tilasta riippuen: osa tiloista on kynnyksettömiä, mutta osassa tiloista kynnyksen korkeus on 2cm. Ovien edessä on tasaista tilaa, ovet aukeavat kunnolla ja kulkuaukon leveydet ovat vähintään 90cm. Ovissa ei ole ovenavauspainikkeita.",
      "Hissillä tai luiskan kautta on kulku kaikkiin muihin tiloihin, paitsi toimintarakennuksen yläkerran matalaan saliin (toinen isompi sali täysin esteetön) sekä päärakennuksen yläkerran kuntosaliin. Portaissa on käsijohteet ja hyvä valaistus.",
      "Yleisissä tiloissa valaistus on riittävä. Pintamateriaalit ovat heijastamattomia, lattiamateriaalit eivät ole liukkaita. Av-välineistö on käytettävissä pyörätuolikorkeudelta. Yleisistä tiloista löytyy invaWC:t. Kalusteet ovat keveitä ja siirrettäviä.",
      "Sydäniskuri sijaitsee PiiSpa rakennuksen aulassa. Vastaanoton ollessa suljettu, pääsy sydäniskurin luokse jäähallin kautta. PiiSpa kartalla rakennus nro 1."],
    supplement:"https://visitjyvaskyla.fi/esteeton-keski-suomi/tekemista-esteettomasti/",secondaryTitle:"Nähtävää ja koettavaa esteettömästi – Visit Jyväskylä Region",secondaryHeading:"Nähtävää ja koettavaa esteettömästi",
    evidence:["Kannonkosken Nuorisokeskus Piispalassa pääsee polskimaan esteettömässä uimahallissa sekä tutustumaan Pieneläinkoti Pihkan asukkaisiin."],
    operatorUrl:"https://piispala.fi/liikuntatilat/",operatorTitle:"Liikuntatilat - Piispala",operatorHeading:"Liikuntatilat",sportsHeading:"PiiSpan liikuntatilat",
    operatorEvidence:["Uimahalli monipuolisine altaineen palvelee uinnissa, uimahypyissä, sukelluksessa, uinnin harjoittelussa, vesijumpissa, vesiseikkailuissa ja kuntoutuksessa."],
    note:"Piispalan mukaan yleisiin sisätiloihin on hissi- tai luiskayhteys kahden erikseen nimetyn muun liikuntatilan ulkopuolella. Sisäänkäyntien kulkuaukot ovat vähintään 90 cm; kynnykset ovat 0–2 cm ja ovissa ei ole avauspainikkeita. Visit Jyväskylä Region nimeää nimenomaan Piispalan uimahallin esteettömäksi. Tieto koskee yleisten tilojen kulkureittiä, ei vahvistettua esteetöntä altaaseen menoa, pukuhuonetta tai allasnostinta. Varmista tarvitsemasi järjestelyt toimijalta.",
  },
  "fi-aurajarvi-sastamala":{
    name:"Aurajärvi",owner:"Äetsän Kunto 81 ry",code:"790",address:"Aurajärventie 757, 32740 Sastamala",
    website:"https://www.aetsankunto81.fi/aurajarven-rantasauna/",point:[61.33105,22.61039],environment:"indoor",kind:"completed-men-sauna-doors-html",
    url:"https://aetsankunto81.fi/aurajarven-rantasauna/",
    primaryTitle:"Aurajärven rantasauna – Äetsän Kunto 81 ry",primaryHeading:"Aurajärven rantasauna",
    primaryEvidence:["Kevään 2025 aikana Aurajärven rantasaunan käyttövesijärjestelmä on uusittu sekä ns miesten puolen sauna peruskorjattu. Hanke on saanut EU:n maaseuturahoitusta Leader-ryhmältä Joutsenten Reitti."],
    supplement:"https://maaseutuverkosto.fi/projects/aurajarven-rantasaunan-toisen-saunan-ja-koko-rakennuksen-kayttovesijarjestelman-peruskorjaus/",
    secondaryTitle:"Aurajärven rantasaunan toisen saunan ja koko rakennuksen käyttövesijärjestelmän peruskorjaus - Maaseutuverkosto",
    secondaryHeading:"Aurajärven rantasaunan toisen saunan ja koko rakennuksen käyttövesijärjestelmän peruskorjaus",
    evidence:["Hanke toteutettiin ajalla 21.2. - 25.5.2025. Hankkeen aikana uusittiin Aurajärven rantasaunan käyttövesijärjestelmä ja vesiö. Lisäksi ns miesten saunan ja pesuhuoneen lattiat laatoitettiin uudelleen. Saunaan lisättiin eristettä seiniin ja kattoon energiatehokkuuden parantamiseksi sekä panelointiin seinät ja katto uudelleen. Lauteet uusittiin hyödyntäen vanhoja lauderunkoja. Kiukaan taustan palomuuri laatoitettiin ja hankittiin uusi kiuas. Uusittiin sekä saunan ja pesuhuoneen että pesuhuoneen ja pukuhuoneen väliset ovet esteettömiksi. Lisäksi uusittiin saunan valaistus ja lisättiin kaiteita turvallisuuden parantamiseksi.",
      "Hankkeen tuloksena Aurajärven rantasaunan käyttövesijärjestelmä uusittiin ja ns miesten sauna remontoitiin nykyaikaiseksi ja turvalliseksi samalla saunan energiatehokkuutta parantaen. Esteettömyyttä parannettiin vaihtamalla saunan ja pesuhuoneen sekä pesuhuoneen ja pukuhuoneen väliset ovet leveämmiksi."],
    note:"Miesten saunaosaston puku- ja pesutilan sekä pesutilan ja saunan väliset ovet levennettiin keväällä 2025 ja turvallisuutta lisättiin kaiteilla. Äetsän Kunto 81 ry vahvistaa nykyisellä sivullaan miesten saunaosaston toteutuneen remontin. Varmista juuri sinulle sopiva kulkureitti ja tilojen nykyinen saatavuus ylläpitäjältä; naisten tilojen, koko rakennuksen tai veteenmenon esteettömyyttä ei ole tällä tiedolla vahvistettu.",
  },
  "fi-usva-spa-helsinki":{
    name:"USVA Spa by Terhen",owner:"Terhen",code:"091",address:"Mannerheimintie 5, 00100 Helsinki",
    website:"https://usvaspa.fi/",point:null,environment:"indoor",kind:"hotel-spa-lift-html",
    url:"https://www.nh-collection.com/en/hotel/nh-collection-helsinki-grand-hansa/services",
    primaryTitle:"Services NH Collection Helsinki Grand Hansa - Helsinki",primaryHeading:"Services & Installations: NH Collection Helsinki Grand Hansa",
    primaryEvidence:["USVA is located on basement level 1, hotel guests can access the spa area directly via the lifts. USVA Wellness Club members can enter through the Kaivopiha entrance.","Wheelchair accessible elevators"],
    supplement:"https://www.nhcollectionhelsinki.com/palvelut/",secondaryTitle:"Palvelut | NH Collection Helsinki Grand Hansa",secondaryHeading:"Palvelut",
    evidence:["USVA sijaitsee kellarikerroksessa 1. Hotellivieraat pääsevät spahan suoraan hisseillä. USVA Wellness Clubin jäsenet pääsevät span tiloihin Kaivopihan sisäänkäynnin kautta."],
    operatorUrl:"https://usvaspa.fi/info/",operatorTitle:"Info - USVA Spa",operatorHeading:"Info",
    operatorEvidence:["USVA by Terhen, located at KaivopihaNH Collection Helsinki Grand HansaMannerheimintie 5, 00100Helsinki, Finland","Day Spa + Gym access: €39"],
    note:"Hotellin mukaan USVA sijaitsee kellarikerroksessa, ja hotellivieraat pääsevät spahan suoraan hissillä. NH Collection ilmoittaa hotellissa olevan pyörätuolille soveltuvia hissejä. Varmista juuri sinulle sopiva hissireitti hotellilta. Päivävieraan esteetöntä reittiä tai pääsyä sauna-, pesu- tai allastiloihin ei tällä tiedolla vahvisteta.",
  },
  "fi-solbackan-uima-allas":{
    name:"Solbackan uima-allas",owner:"Fastighets Ab Sibbo Solbacka",code:"753",address:"Massbyntie 101, 01150 Söderkulla",
    website:"https://www.solbacka.fi/",point:[60.2979834691274,25.297428707877998],environment:"indoor",reservationOnly:true,
    kind:"municipal-pool-ladder-html",available:false,negativeProofThrough:"2027-04-02",
    url:"https://www.sipoo.fi/fi/vapaa-aika-ja-nuoret/liikunta/ohjatut-liikuntaryhmat/",
    primaryTitle:"Ohjatut liikuntaryhmät - Sipoo - Sibbo",primaryHeading:"Ohjatut liikuntaryhmät",
    poolHeading:"Solbackan uima-allas (Massbyntie 101)",
    primaryEvidence:["Huom! Jyrkät tikkaat altaaseen, joten ei sovellu liikuntarajoitteisille.","Syyskausi 7.9.2026-27.11.2026 Kevätkausi 11.1.2027-2.4.2027"],
    supplement:"https://www.solbacka.fi/uima-allas",secondaryTitle:"Uima-allas | solbacka",
    evidence:["Uimahalli vuokrataan ryhmille, joilla on oma vetäjä ja valvoja. Eripituiset käyttöoikeussopimukset ovat mahdollisia. Ne voivat vaihdella yhdestä tunnista monta viikkotuntia käsittäviin vuosisopimuksiin.","Uima-allas on 4,8x20 metriä ja soveetuu 20 hengelle. Syvyys vaihtelee matalan pään 1,2 metristä, syvään pään 2,0 metriin. Keskiosa on 1,5 metriä syvä. Vedenlämpötila on 28 astetta."],
    note:"Sipoon kunnan kevään 2027 vesijumppatiedon mukaan altaaseen johtavat jyrkät tikkaat, eikä allas siksi sovellu liikuntarajoitteisille. Tämä koskee altaaseen pääsyä, ei muita rakennuksen tiloja tai kaikkia vammaryhmiä. Kunnan ohjelma on voimassa 2.4.2027 asti; varmista myöhempi tilanne suoraan tilan ylläpitäjältä.",
  },
  "fi-scandic-aulangon-kylpyla":{
    name:"Scandic Aulangon kylpylä",owner:"",code:"109",address:"Aulangontie 93, 13220 Hämeenlinna",
    website:"https://www.scandichotels.com/fi/hotellit/scandic-aulanko/kylpyla",point:[61.02266341180704,24.44277758239621],
    environment:"mixed",kind:"dated-spa-lobby-route-html",
    url:"https://www.vihreat.fi/puoluekokous-2025-esteettomyys/",
    primaryTitle:"Puoluekokous 2025 - esteettömyys - Vihreät",primaryHeading:"Puoluekokous 2025 – esteettömyys",
    primaryEvidence:["Hotellin sisäänkäynnissä on portaiden yhteydessä luiska (kuva hotellin sivuilta). Hotellin aula on rakennuksen 3. kerroksessa. Kulku kokoussaliin on 2. kerroksen kautta. Kerroksia yhdistää kaksi hissiä: aulasta tullessa ensimmäisen vapaa kulkuaukko on 890 mm ja korin syvyys 1550 mm, vapaa leveys 1230 mm, jälkimmäisessä vapaa kulkuaukko on 800 mm ja korin syvyys 1200 mm sekä vapaa leveys 850 mm. 2. kerroksesta saavutaan yhdyskäytävän kautta kylpylän aulaan, josta pääsee luiskaa pitkin kokouksen ilmoittautumisaulaan.",
      "Kokoussali eli Aulanko-areena on hotellin lisäsiivessä (ajo Aulangonkujan kautta), jossa sijaitsee hotellin kylpylä. Lisäsiiven parkkialueelta pääsee kokoukseen suoraan tarvitsematta kulkea hotellin sisätilojen kautta."],
    supplement:"https://www.scandichotels.com/fi/hotellit/scandic-aulanko/erityistarpeet",
    secondaryTitle:"Esteettömyys Scandic Aulanko -hotellissa",secondaryHeading:"Esteettömyys Scandic Aulanko -hotellissa",
    evidence:["Pääsisäänkäynnillä on tuloramppi tai hissi pyörätuolille.","Käytettävissä on vähintään yksi hissi, jonka oven leveys on 80 cm"],
    operatorTitle:"Kylpylä Scandic Aulanko | Scandic Hotels",operatorHeading:"Kylpylä Scandic Aulanko",
    operatorEvidence:["liikunnan ja tapahtumien monitoimimaailma Aulanko Areena.","kylpylän vastaanoton yhteydessä sijaitsevaa golfsimulaattoria."],
    note:"Vuoden 2025 esteettömyysohje kuvaa kulun hotellin sisäänkäynnin luiskalta hissien kautta 2. kerroksen yhdyskäytävää pitkin kylpylän aulaan. Hissien oviaukot olivat 89 ja 80 cm. Scandicin nykyinen sivu vahvistaa hotellin pyörätuolille soveltuvan sisäänkäyntiluiskan tai hissin ja vähintään 80 cm hissin oviaukon. Varmista nykyinen reitti ja hissien toimivuus hotellilta. Esteetöntä pääsyä allas-, pesu- tai saunatiloihin ei tällä tiedolla vahvisteta.",
  },
  "fi-kylpyla-scandic-laajavuori":{
    name:"Kylpylä Scandic Laajavuori",owner:"",code:"179",address:"Laajavuorentie 30, 40740 Jyväskylä",
    website:"https://www.scandichotels.com/fi/hotellit/scandic-laajavuori/kylpyla",point:[62.2597232806606,25.6986562930026],
    environment:"indoor",kind:"municipal-manager-pdf",
    url:"https://www.jyvaskyla.fi/sites/default/files/2025-11/vammaisneuvoston_poytakirja_28.10.2025.pdf",
    primaryDigest:"6c93186cda0a2a145771c72a8fa2d0f74c411cb99c9bc4f6f2c8e8cd01c938e1",
    supplement:"https://www.scandichotels.com/fi/hotellit/scandic-laajavuori/kylpyla",
    secondaryTitle:"Scandic Laajavuoren kylpylä Jyväskylässä | Scandic Hotels",secondaryHeading:"Scandic Laajavuoren kylpylä",
    evidence:["800 m2 allasosastolta löytyy erilaisia altaita kuntouintialtaasta hemmottelevaan lämpimään vesilaguuni altaaseen ja porealtaisiin."],
    note:"Jyväskylän vammaisneuvoston 28.10.2025 pöytäkirjaan kirjatussa hotellin johtajan 25.9.2025 vastauksessa kerrotaan, että kylpylän esteettömyyspukuhuoneita parannettiin kesällä 2025 ja tehtiin uusia kulkuaukkoja. Tieto koskee kylpylän pukuhuoneiden kulkua, ei esteetöntä pääsyä altaisiin tai kaikkiin saunoihin. Varmista nykyiset kulkureitit ja tarvitsemiesi apuvälineiden saatavuus kylpylästä.",
  },
  "fi-riihimaen-maauimala":{
    name:"Riihimäen maauimala",owner:"Riihimäki",code:"694",address:"Salpausseläntie 16, 11100 Riihimäki",
    website:"https://www.riihimaki.fi/ela-ja-voi-hyvin/liikunta/ulkoliikuntapaikat/maauimala/",point:[60.7416146574165,24.7684653288837],
    environment:"outdoor",kind:"dated-outdoor-level-html",
    url:"https://yle.fi/a/74-20138837",
    primaryTitle:"Hyviä uutisia uimareille: liki kaksi vuotta remontissa ollut Riihimäen uimahalli avataan helmikuun lopussa | Kanta-Häme | Yle",
    primaryHeading:"Hyviä uutisia uimareille: liki kaksi vuotta remontissa ollut Riihimäen uimahalli avataan helmikuun lopussa",
    primaryPublished:"2025-01-23T17:08:55+02:00",
    primaryEvidence:["Uimalan hissi on siirretty ja hissillä pääsee myös maauimalan tasolle, jonne on rakennettu ensi kesänä maauimalassa käyttöön otettava sauna."],
    supplement:"https://www.epressi.com/tiedotteet/kaupungit-ja-kunnat/riihimaen-maauimala-aukeaa-3.-kesakuuta.html",
    secondaryTitle:"Riihimäen maauimala aukeaa 3. kesäkuuta - ePressi",secondaryHeading:"Riihimäen maauimala aukeaa 3. kesäkuuta",
    evidence:["Riihimäen kaupunki 1.6.2026, 13:15","Maauimalan tasolle rakennettu sauna on sekasauna ja saunominen tapahtuu uimapuku tai pyyhe päällä.","Maauimala sijaitsee osoitteessa Salpausseläntie 16 (siirry Riihimäen karttapalveluun)."],
    seasonalClosure:{from:"2026-12-31",to:"2027-01-31",text:"Maauimalan kesäkausi 2026 päättyi 16.8. Talvikaudella uimahalli palvelee erikseen. Kauden 2027 aukioloa ei ole julkaistu.",url:"https://www.riihimaki.fi/ela-ja-voi-hyvin/liikunta/ulkoliikuntapaikat/maauimala/"},
    note:"Ylen 23.1.2025 valmistunutta perusparannusta koskevassa uutisessa hissi on siirretty ja sillä pääsee maauimalan tasolle. Riihimäen kaupungin 1.6.2026 tiedote vahvistaa maauimalan ja sille rakennetun saunan käyttöönoton. Tämä koskee kulkua maauimalan tasolle, ei ulkoaltaisiin siirtymistä, saunan sisätiloja tai WC-/suihkutiloja. Varmista hissin nykyinen toimivuus ja kesäkauden 2027 aukiolo kaupungilta; maauimala on talvikaudella suljettu.",
  },
  "fi-villa-vihta-ikaalinen":{
    name:"Villa Vihta",owner:"Saunaseura Löylynlyöjät ry",code:"143",address:null,
    website:"https://www.saunafestivaalit.fi/villa-vihta/yleiset-vuorot",point:[61.77929,23.04471],
    environment:"indoor",kind:"club-history-html",
    url:"https://www.saunafestivaalit.fi/historiaa",
    primaryTitle:"Historiaa · Saunaseura Löylynlyöjät Ry",primaryHeading:"Historiaa",
    primaryEvidence:["Villa Vihta on Saunaseura Löylynlyöjät ry:n omistama, talkoovoimin rakennettu ja ylläpidetty sauna kauniilla Kyrösjärven rannalla. Sauna avattiin yleisölle 1.7.2020. Saunamme tuhoutui osittain kesän 2023 tulipalossa. Kokonainen vuosi saunaa remontoitiin. Villa Vihta avattiin komeasti pe 19.7.2024 kaikelle yleisölle saunafestareiden yhteydessä.",
      "Villa Vihta sijaitsee Toivolansaaren leirialueella, mutta on täysin irrallinen toimija.",
      "Villa Vihdasta löytyy iso, liki 30 paikkainen saunatila, naisille ja miehille omat isot pukuhuoneet ja suihkutilat sekä vessat (myös inva-wc). Yleistä tilaa on käytävä ja avokeittiö/ kokoustila/tupa."],
    supplement:"https://www.saunafestivaalit.fi/villa-vihta/yleiset-vuorot",
    secondaryTitle:"Yleiset vuorot · Saunaseura Löylynlyöjät Ry",secondaryHeading:"VILLA VIHDAN YLEISET VUOROT",
    evidence:["VILLA VIHDAN YLEISET VUOROT","tervetuloa saunomaan"],
    note:"Saunaseura Löylynlyöjien nykyisessä historiakuvauksessa kerrotaan, että tulipalon jälkeen 19.7.2024 uudelleen avatussa Villa Vihdan saunarakennuksessa on inva-WC. Esteetöntä kulkua saunahuoneeseen, lauteille tai veteen ei ole vahvistettu; tarkista tarvitsemasi järjestelyt toimijalta. Tieto ei koske erillistä Toivolansaaren leirintäaluetta.",
  },
  "fi-nokian-kylpylahotelli-eden":{
    name:"Nokian kylpylähotelli Eden",owner:"",code:"536",address:"Paratiisikatu 2, 37120 Nokia",
    website:"https://www.scandichotels.com/fi/hotellit/scandic-eden-nokia/kylpyla",point:[61.4678827382423,23.5309348766811],
    environment:"mixed",kind:"municipal-spa-access-html",
    url:"https://visitnokia.fi/kohteet/scandic-eden-nokia/",
    primaryTitle:"Scandic Eden Nokia - Visit Nokia",primaryHeading:"Scandic Eden Nokia",
    primaryPublished:"2025-04-20T06:01:00+00:00",
    primaryEvidence:["Liikkuminen on helppoa hotellissa, ravintoloissa sekä kylpylän pesu- ja saunatiloissa.","Altaaseen pääsee helposti pyörätuolilla.","Paratiisikatu 2, 37120 Nokia"],
    providerLink:"http://www.scandichotels.fi/hotellit/suomi/nokia/scandic-eden-nokia",
    supplement:"https://www.palmuasema.fi/esteeton-kylpylaloma-scandic-eden-nokiassa/",
    secondaryTitle:"Esteetön kylpyläloma Scandic Eden Nokiassa | Palmuasema",
    secondaryPublished:"2021-02-21T13:26:20+00:00",
    evidence:["Allasosaston isoin allas syveni rantamaisen loivasti siten, että veteen oli helppo mennä myös pyörätuolilla.","Reunassa ei ole minkäänlaista kynnystä","Muihin altaisiin ei ole esteetöntä pääsyä ja esimerkiksi porealtaisiin on portaita.","Saunoja oli naisten puolella kolme: Höyrysauna, tavallinen sauna ja hemmottelusauna. Kaikkiin pääsi myös suihkupyörätuolilla."],
    operatorTitle:"Scandic Eden Nokia Kylpylä | Scandic Hotels",
    operatorEvidence:["Rentoudu kylpylän kolmessa porealtaassa","Kylpylän aukioloajat ja info"],
    note:"Visit Nokian vuonna 2025 julkaistun kohdetiedon mukaan allas sekä kylpylän pesu- ja saunatilat ovat pyörätuolilla saavutettavissa. Helmikuun 2021 esteettömyyskuvauksessa pääaltaan sisäänmeno oli loiva ja kynnyksetön, naisten kolmeen saunaan pääsi suihkupyörätuolilla, mutta muihin altaisiin ei ollut esteetöntä kulkua ja porealtaisiin oli portaita. Selvitä nykyinen veteen siirtyminen, apuvälineiden saatavuus ja muiden altaiden kulku henkilökunnalta; ei takaa itsenäistä käyttöä.",
  },
  "fi-runnin-kylpyla":{
    name:"Runnin kylpylä",owner:"",code:"140",address:"Runnintie 407, 74595 Runni",
    website:"https://spahotelrunni.fi/",point:[63.58975264615897,26.85730833572756],
    environment:"indoor",kind:"municipal-tourism-provider-html",
    url:"https://www.iisalmijatienoot.fi/fi_FI/majoitu/rentoudu-hotellissa/spahotelrunniisalmi-spa-hotel-runni-iisalmi",
    primaryTitle:"Spa Hotel Runni, Iisalmi, Kokous-ja Hyvinvointihotelli - Iisalmi ja tienoot",
    primaryHeading:"Kokous -ja Hyvinvointihotelli Spa Hotel Runni Iisalmessa",
    primaryEvidence:["Pääovilla ja hotellin sisätiloissa ei ole kynnyksiä. Hotellihuoneiden, kylpylän ja kuntosalin ovet ovat tavallisia ulospäin aukeavia ovia.","Isoon uima-altaaseen on neljä leveää porrasta, muuten spa-osastolla ei ole portaita.","ALtaan ympäröi tukikaiteet ja se on loiveneva."],
    providerLink:"https://spahotelrunni.fi/majoitus-kylpylahotelli-hotelli/kylpylahotelli/",
    supplement:"https://spahotelrunni.fi/",secondaryTitle:"Spa Hotel Runni",
    evidence:["Spa Hotel Runnin kylpyläosasto kutsuu sinut virkistävälle uinnille ja rentoutumaan vesihieronta-altaisiin","Kylpyläosaston yhteydessä voit nauttia Hydrohex vesijumpasta sekä porealtaista."],
    note:"Iisalmen matkailun toimijan omalla kohde-esittelyllä ilmoitetaan kylpyläosaston olevan portaaton lukuun ottamatta neljää leveää porrasta isoon altaaseen. Altaassa on tukikaiteet ja loiveneva pohja. Varmista henkilökunnalta altaaseen siirtymiseen tarvittava apu ja mahdolliset apuvälineet; itsenäistä pyörätuolilla veteen pääsyä ei ole vahvistettu. Erillisen savusaunan pääsy- ja lippuehdot ovat erillisiä.",
  },
  "fi-koivurannan-saunalautta-oulu":{
    name:"Koivurannan saunalautta",owner:"KS-Lautta Oy",code:"564",address:"Kasarmintie 31, 90230 Oulu",
    website:"https://koivurannansaunalautta.fi/",point:[65.01851,25.52415],environment:"indoor",kind:"boat-operator-product-html",
    url:"https://koivurannansaunalautta.johku.com/fi_FI/risteily-ja-saunatila/risteily",
    primaryTitle:"Risteily kesällä / saunatila talvella - Risteily, Sauna Oulu, Saunalautta, saunalauttaristeily, saunatila, saunatilat - Koivurannan Saunalautan verkkokauppa",
    primaryHeading:"Risteily kesällä / saunatila talvella",
    primaryEvidence:["Koivurannan Saunalautta on seikkailu ja elämys.","Tiedustelut KS-Lautta Oy","Y-tunnus: 3496433-4"],
    rows:[["Sijainti","OuluKasarmintie 51 kohdalla, 90230 Oulu"],["Varustelu","Takka, sisäsauna, julkinen sauna, wc"],["Saavutettavuus","Pääsy pyörätuolilla, soveltuu lapsille"]],
    supplement:"https://koivurannansaunalautta.fi/",
    secondaryTitle:"Koivurannan Saunalautta - Perinteisen puusaunan lämpö ympäri vuoden Oulujoen upeassa maisemassa.",
    evidence:["Koivurannan Saunalautta on seikkailu ja elämys.","RISTEILYILLÄ, SAUNATILANA, JA SAUNAVUOROILLA","Risteily Varaa Yleinen Sauna Tutustu"],
    publicLink:"https://koivurannansaunalautta.fi/palvelut/yleinen-sauna/",
    note:"KS-Lautta Oy ilmoittaa saman Koivurannan Saunalautan risteily- ja saunatilatuotteelle pyörätuolilla pääsyn. Julkisia saunavuoroja järjestetään samalla lautalla, mutta tuotetieto ei vahvista kaikkien kulkusiltojen, saunalauteiden, pukutilojen tai veteen siirtymisen esteettömyyttä. Varmista lauttaan nousun olosuhteet, avustajan tarve ja sopiva vuoro toimijalta ennen vierailua.",
  },
  "fi-viola-kodin-uima-allas":{
    name:"Viola-kodin uima-allas",owner:"Viola-kotiyhdistys ry",code:"837",address:"Juhlatalonkatu 4, 33100 Tampere",
    website:"https://api.lipas.fi/v1/sports-places/525517",point:[61.5036731341063,23.765166111684],
    environment:"indoor",reservationOnly:true,kind:"club-programme-html",
    url:"https://snary.org/uncategorized/syksyn-vesijumppaa-tampereella/",
    primaryTitle:"Syksyn vesijumppaa Tampereella – Suomen Nuoret Amputoidut ry",
    primaryHeading:"Syksyn vesijumppaa Tampereella",primaryPublished:"2025-11-06T18:13:44+02:00",
    primaryEvidence:["Paikka: Viola-koti, Juhlatalonkatu 4, Tampere. Viola-kodin kellarikerros.","Tiloihin pääsee esteettömästi, myös puku- /pesu-/saunatiloihin sekä altaalle jossa on allashissi."],
    supplement:"https://tatu.fi/uintipaikat/",secondaryTitle:"(Uimakoulut) Uimakoulut - Uintipaikat | TaTU Tampere",
    evidence:["Viola-Koti Juhlatalonkatu 4, 33100 Tampere","TaTU-Nalle on saanut aivan uuden uintipaikan Viola-Kodista alkaen tammikuusta 2026. Uintipaikasta löytyy yksi uima-allas"],
    note:"Suomen Nuoret Amputoidut ry:n 6.11.2025 julkaisemassa Viola-kodin allasryhmän ohjeessa ilmoitettiin esteetön kulku kellarikerroksen puku-, pesu- ja saunatiloihin sekä altaalle, jossa oli allashissi. TaTU:n nykyinen uintipaikkasivu vahvistaa samassa osoitteessa olevan yhden käytössä olevan altaan. Kohde toimii varattavilla vuoroilla; varmista nykyinen allashissin toimivuus ja avustajan tarve vuoron järjestäjältä. Ei yleistä vapaata sisäänpääsyä.",
  },
  "fi-neva-lylyn-sauna-karvia":{
    name:"Neva-Lylyn sauna",owner:"Karvian kunta",code:"230",address:"Alkkiantie 1454, 39990 Karvia",
    website:"https://karvia.fi/wp-content/uploads/2025/06/Matkailukansio.pdf",
    point:[62.1950967,22.8426354],environment:"mixed",kind:"lipas-neva",available:false,
    url:"https://api.lipas.fi/v2/sports-sites/620484",
    supplement:"https://willikarvia.fi/kohde/neva-lyly/",
    evidence:["Neva-Lyly on Karvian Alkkiassa sijaitseva järvi","Alueelta löytyy myös sauna ja ulkohuussi."],
    note:"Karvian kunnan LIPAS-liikuntapaikkarekisterin 26.6.2026 kohdetiedon mukaan saunaan ei ole esteetöntä pääsyä. Samassa kohdetiedossa ilmoitetaan saunan vieressä olevan esteetön ulkokäymälä ja kaivo. Tieto koskee saunarakennuksen sisäänpääsyä; ei arvioi koko alueen kulkureittiä, lauteita tai veteen siirtymistä. Varmista olosuhteet ennen käyntiä.",
  },
  "fi-tykkimaen-sauna-kouvola":{
    name:"Tykkimäen Sauna",owner:"Reporanka Oy",code:"286",address:"Kuumakuja 10, 45200 Kouvola",
    website:"https://tykkimaensauna.fi/",point:null,environment:"mixed",kind:"municipal-tourism-interview-html",
    url:"https://www.visitkouvola.fi/kohde/tykkimaen-sauna/",
    primaryTitle:"Tykkimäen Sauna - VisitKouvola",primaryHeading:"Tykkimäen Sauna",
    primaryEvidence:["Kuumakuja 10, 45200 Kouvola","Kokonaan tai osittain esteetön tila","ison sauna lisäksi myös tunnelmallisen Saunalautan kiuas."],
    supplement:"https://saunologia.fi/saunapaikka-arvio-tykkimaen-sauna/",
    secondaryTitle:"Saunakohdearvio Tykkimäen Sauna – Kouvostoliiton banja on kuuma ja komia – Saunologia.fi",
    secondaryPublished:"2017-09-07T05:00:12+00:00",
    evidence:["Saunaan pääsee pyörätuolilla avustajan kanssa, paikalla myös esteetön WC.","Kiitos Viljami Taimistolle, Emilialle ja toveri Sandströmille haastatteluista"],
    operatorEvidence:["Kuumakuja 10, 45200 Kouvola","Tykkimäen Sauna on avoinna vuoden jokaisena päivänä."],
    note:"Kouvolan matkailun nykyisessä kohdetiedossa Tykkimäen Sauna on merkitty kokonaan tai osittain esteettömäksi. Vuoden 2017 paikan päällä tehdyssä sauna-arviossa ja toimijahaastattelussa vahvistettiin pääsaunaan pääsy pyörätuolilla avustajan kanssa ja esteetön WC. Varmista nykyiset järjestelyt toimijalta; itsenäistä kulkua, lauteille tai veteen siirtymistä tai saunalauttojen esteettömyyttä ei ole vahvistettu.",
  },
  "fi-keravan-uimahalli":{
    name:"Keravan uimahalli",owner:"Keravan kaupunki",code:"245",address:"Tuusulantie 45, 04200 Kerava",
    website:"https://www.kerava.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/",
    point:[60.408474561798,25.0920862796141],kind:"lipas-v1",url:"https://api.lipas.fi/v1/sports-places/505842",
    supplement:"https://www.kerava.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/uimahallin-altaat/",
    evidence:["Uimahallissa on kaksi saunallista ryhmäpukuhuonetta, joita voi varata käyttöön maksutta uimahallin kassalta."],
    note:"LIPAS-liikuntapaikkarekisterin vuoden 2023 esteettömyystiedoissa erillispukuhuoneet, pesuhuoneet ja saunat soveltuvat liikuntaesteisille. Uimahallin nykyinen sivu vahvistaa varattavat saunalliset ryhmäpukuhuoneet (maksuton varaus kassalta). Altaaseen siirtymisen apuvälineitä ei ole vahvistettu; kysy henkilökunnalta. Ei koske viereistä maauimalaa.",
  },
  "fi-someron-uimahalli-loiske":{
    name:"Someron uimahalli Loiske",owner:"Somero",code:"761",address:"Kiiruuntie 6, 31400 Somero",
    website:"https://www.somero.fi/vapaa-aika-ja-matkailu/someron-uimahalli-loiske/",
    point:[60.629689736745746,23.51056601867107],kind:"lipas-v2",url:"https://api.lipas.fi/v2/sports-sites/510581",
    supplement:"https://www.somero.fi/vapaa-aika-ja-matkailu/someron-uimahalli-loiske/allastilat-ja-virtuaalivesijumppa/",
    evidence:["Saunat Naiset: 2 saunaa pesutiloissa Miehet: 2 saunaa pesutiloissa","Kiiruuntie 6, 31400 Somero"],
    note:"LIPAS-liikuntapaikkarekisteri (2024) merkitsee kaksi Loiskeen neljästä saunasta esteettömiksi; kaupungin nykyinen allastilasivu vahvistaa neljä saunaa. Varmista soveltuva sauna ja kulku altaaseen henkilökunnalta — allasnostinta ei ole vahvistettu.",
  },
  "fi-lapuan-virkistysuimala-sateenkaari":{
    name:"Lapuan Virkistysuimala Sateenkaari",owner:"Lapua",code:"408",address:"Urheilukatu 6, 62100 Lapua",
    website:"https://api.lipas.fi/v1/sports-places/505883",
    point:[62.9669642759393,23.0109490128543],kind:"registry",
    url:registryPrefix+"virkistysuimala-sateenkaari/",
    registryName:"Virkistysuimala Sateenkaari",registryTown:"Lapua",registryLink:"https://www.lapua.fi/?id=4487",
    supplement:"https://lapua.fi/kulttuuri-vapaa-aika-ja-matkailu/liikuntapalvelut/virkistysuimala-sateenkaari/",
    evidence:["Virkistysuimala Sateenkaari","Urheilukatu 6, 62100 Lapua"],
    note:"Vammaiskortin kohdetietoihin Sateenkaaren toimija on ilmoittanut esteettömän sisäänpääsyn ja kulun tilasta toiseen, esteettömän wc:n sekä pysäköinnin. Kaupungin nykyinen sivu vahvistaa kyseessä olevan Urheilukatu 6:n uimala. Altaaseen siirtymistä ei ole vahvistettu; kysy mahdollisista apuvälineistä. Ei koske tulevaa uutta uimahallia.",
  },
  "fi-lapland-hotels-saagan-kylpyla":{
    name:"Lapland Hotels Saagan kylpylä",owner:"",code:"273",address:"Iso-Ylläksentie 42, 95980 Ylläsjärvi",
    website:"https://www.laplandhotels.com/fi/hotellit-ja-kohteet/yllas/lapland-hotels-saaga/kylpyla",
    point:[67.551132854415,24.25077600583224],kind:"registry",
    url:registryPrefix+"lapland-hotels-saagan-kylpyla/",
    registryName:"Lapland Hotels Saaga spa",registryTown:"Ylläsjärvi",
    registryLink:"https://www.laplandhotels.com/FI/lapin-hotellit/yllas/lapland-hotels-saaga.html",
    supplement:"https://yllas.fi/retki/lapland-hotels-saaga-kylpyla/",
    evidence:["Lapland Hotels Saaga sijaitsee tunturin puurajan läheisyydessä","Kuntosalin käyttö sisältyy kylpylälipun hintaan."],
    note:"Lapland Hotels Saaga span Vammaiskorttiin ilmoittamissa tiedoissa on esteetön sisäänpääsy ja kulku tilasta toiseen, esteetön wc sekä pysäköinti. Ylläksen matkailun nykyisessä kylpyläkuvauksessa linkitetään sama toimijan kylpyläsivu. Tämä ei vahvista allasnostinta tai jokaisen altaan saavutettavuutta – tarkista tarvittavat apuvälineet kylpylältä.",
  },
  "fi-saunaravintola-kaarna-kaarina":{
    name:"Saunaravintola Kaarna",owner:"Saunaravintola Kaarna",code:"202",address:"Uimarannantie 58, 20780 Kaarina",
    website:"https://saunaravintolakaarna.fi/sauna/",point:null,environment:"mixed",kind:"municipal-award-html",
    url:"https://www.epressi.com/tiedotteet/kulttuuri-ja-taide/kaarina-paivana-juhlitaan-kulttuuria-seka-jaetaan-erilaisia-huomionosoituksia-2.html",
    primaryTitle:"Kaarina-päivänä juhlitaan kulttuuria sekä jaetaan erilaisia huomionosoituksia - ePressi",
    primaryHeading:"Kaarina-päivänä juhlitaan kulttuuria sekä jaetaan erilaisia huomionosoituksia",
    primaryEvidence:["Kaarinan kaupunki 18.11.2026, 08:00","Saunaravintola Kaarnan tilat ja kulkuväylät ovat esteettömät ja hyvin toimivat aina parkkialueelta sisään asti",
      "Saunaravintolan yhteydessä oleva esteetön sauna ja laituri mahdollistavat myös saunomisen ja merellisten maisemien ihastelun eri tavoin vammaisille."],
    supplement:"https://kaarina.fi/fi/uutiset/kaarina-paivaa-juhlistettiin-perinteisin-menoin",
    evidence:["Kaarina-päivän juhlassa keskiviikkona 25.11.2026","Krykä-palkinto on Kaarinan vammaisneuvoston jakama palkinto",
      "Saunaravintola Kaarna ystävällisestä ja avuliaasta asiakaspalvelusta sekä tilojen ja kulkuväylien esteettömyydestä."],
    operatorEvidence:["Hovirinnan rannalla Kaarnan yleinen sauna","36 hengen sekasauna"],
    note:"Kaarinan kaupungin 18.11.2026 tiedotteen ja vammaisneuvoston 25.11.2026 myöntämän Krykä-palkinnon perusteella Kaarnassa on esteettömät kulkuväylät pysäköintialueelta, sauna ja laituri. Esteetöntä lauteille tai veteen siirtymistä ei ole erikseen vahvistettu; kysy tarvittavista apuvälineistä. Tieto koskee Kaarnan saunaravintolaa, ei erillistä uimaseuran talviuintipaikkaa.",
  },
  "fi-veittijarven-sauna-ylojarvi":{
    name:"Veittijärven sauna",owner:"Ylöjärven Avantouimarit ry",code:"980",address:"Viljakkalantie 140, 33480 Ylöjärvi",
    website:"https://www.ylojarvenavantouimarit.fi/",point:[61.58225,23.59583],kind:"signed-letter-html",
    url:"https://ylojarvenuutiset.fi/2023/12/30/veittijarven-saunan-avaamisesta-kiitos-talkoolaisille-avantouimarit-velkataakan-alla/",
    primaryTitle:"Hattu päästä ja kumarrus talkoolaisille Veittijärven saunan valmistumisesta – Lopputulemana Ylöjärven avantouimarit on kuitenkin korviaan myöten veloissa - Lukijalta - Ylöjärven Uutiset",
    primaryHeading:"Hattu päästä ja kumarrus talkoolaisille Veittijärven saunan valmistumisesta – Lopputulemana Ylöjärven avantouimarit on kuitenkin korviaan myöten veloissa",
    primaryPublished:"2023-12-30T05:00:12+00:00",
    primaryEvidence:["Ylöjärven avantouimareiden turhaan siirretty ja uudelleen rakennettu sauna avataan talviuimareille loppiaisena 2024.",
      "Kulkureitit on rakennettu esteettömiksi, ovet ovat leveitä ja WC on inva-varusteinen.",
      "Saunaan on hankittu paineilmalla nostettava lauteen osa pyörätuolia käyttäville.",
      "Esimerkiksi laiturille rakennettavaa henkilönostinta ei tässä vaiheessa ollut mahdollista hankkia.",
      "Kimmo Itvola Ylöjärven avantouimarit ry, puheenjohtaja"],
    supplement:"https://www.ylojarvenavantouimarit.fi/yhteystiedot/",
    evidence:["Ylöjärven Avantouimarit ry","Osoite: Viljakkalantie 140, 33480 Ylöjärvi"],
    note:"Puheenjohtaja vahvisti 30.12.2023 julkaistussa kirjoituksessaan, että loppiaisena 2024 avatussa saunassa on esteettömät kulkureitit, leveät ovet, inva-WC ja paineilmatoiminen nostettava laudeosa pyörätuolia käyttäville. Tieto koskee silloista rakennusta, ei joulukuussa 2026 avattua kolmatta saunaa. Laiturin henkilönostin jäi 2023 hankkimatta; nykyistä veteen siirtymistä ei ole vahvistettu. Varmista laudeosan toimivuus toimijalta.",
  },
  "fi-saunaravintola-kaihu-mikkeli":{
    name:"Saunaravintola Kaihu",owner:"Osuuskauppa Suur-Savo",code:"491",address:"Pursialankatu 5, 50100 Mikkeli",
    website:"https://mikkelipuisto.fi/saunaravintola-kaihu/",point:null,environment:"mixed",kind:"operator-list-html",
    url:"https://www.raflaamo.fi/sv/nyheter/237-esteeton-liikkuminen-ravintoloissamme-mikkelissa",
    primaryTitle:"Esteetön liikkuminen ravintoloissamme Mikkelissä | Raflaamo.fi",
    primaryHeading:"Esteetön liikkuminen ravintoloissamme Mikkelissä",
    primaryEvidence:["Saunaravintola Kaihu Myös Mikkelipuistossa sijaitsevaan Saunaravintola Kaihuun sekä puku- ja pesutiloihin on esteetön kulku.",
      "Suihkutiloissa on seinästä avautuva suihkutuoli.","Toiseen saunaan mahtuu myös pyörätuolilla lattiatasolle.","Louge barissa on esteetön wc.",
      "Kesäisin avoinna olevalle Kaihu Rooftop kattoterassille ei ole esteetöntä kulkua, vaan toiseen kerrokseen mennään portaita pitkin."],
    supplement:"https://mikkelipuisto.fi/saunaravintola-kaihu/",
    operatorLink:"https://www.raflaamo.fi/fi/ravintola/mikkeli/saunaravintola-kaihu/sivu/varaa-yksityistilaisuus",
    evidence:["Saunat USVA ja KAISLA", "sales.suur-savo@sok.fi","Avustaja pääsee aina maksutta saunomaan"],
    note:"Toimijan Raflaamo-esteettömyyskuvauksen mukaan Kaihun sisäänkäynti sekä puku- ja pesutilat ovat esteettömät; suihkussa on avattava istuin. Toiseen saunaan pääsee pyörätuolilla lattiatasolle, lounge-baarissa on esteetön wc. Katolla oleva Rooftop-terassi on portaiden takana eikä ole esteetön. Altaaseen tai avantoon siirtymistä tai esteettömiä lauteita ei ole vahvistettu; kysy henkilökunnalta.",
  },
  "fi-uusi-sauna-helsinki":{
    name:"Uusi Sauna",owner:"",code:"091",address:"Välimerenkatu 10, Helsinki",
    website:"https://uusisauna.fi/",point:[60.15936,24.91812],kind:"interview-html",
    url:"https://sauna.fi/pyoratuolilla-saunaan-helpommin-sanottu-kuin-tehty-sauna-lehti/",
    primaryTitle:"Pyörätuolilla saunaan – helpommin sanottu kuin tehty | Sauna-lehti",
    primaryHeading:"Pyörätuolilla saunaan — helpommin sanottu kuin tehty",
    primaryPublished:"2024-08-02T12:29:21+00:00",
    primaryEvidence:["sisäänkäynnissä ei ole portaita ja sauna- ja ravintolatilat ovat yhdessä tasossa, myös sisäpihan patio.",
      "kaikkiin kolmeen saunaan kyllä pääsee pyörätuolilla – mutta vain lattiatasoon","esteettömille lauteille, kertoo Kimmo Helistö Uudelta Saunalta."],
    supplement:"https://uusisauna.fi/",
    evidence:["Välimerenkatu 10","Miesten ja naisten puulämmitteisten saunojen lauteilla","Sähkölämmitteisessä sekasaunassa"],
    note:"Uuden Saunan yrittäjä Kimmo Helistö kertoi Suomen Saunaseuran haastattelussa 2.8.2024, että sisäänkäynti on portaaton, sauna- ja ravintolatilat sekä patio samassa tasossa ja kaikki kolme saunahuonetta saavutettavissa pyörätuolilla lattiatasoon asti. Lauteille ei ole esteetöntä siirtymisratkaisua. Nykyinen toimijan sivu vahvistaa saman osoitteen ja saunatilat. Varmista tarvitsemasi järjestelyt toimijalta; tieto ei tarkoita pyörätuolilla esteetöntä lauteilla saunomista.",
  },
  "fi-saaristokylpyla-kasnas":{
    name:"Saaristokylpylä Kasnäs",owner:"",code:"322",address:"Kasnäsvägen 1294, 25930 Kasnäs",
    website:"https://www.kasnas.com/fi/spa/kylpylae",point:[59.92219161282716,22.40891131899997],kind:"municipal-pdf",
    url:"https://www.kimitoon.fi/wp-content/uploads/2023/08/Anpassad-motion-2023_5-2.pdf",
    primaryDigest:"1979245809a0d79852fbe770506560b328c622a159dd5d0d5aaca9ac1fd6f854",
    supplement:"https://www.kimitoon.fi/fritid-och-kultur/idrott-motion/motion/anpassad-motion/",
    evidence:["Orkidéernas vattengymnastik, arr. Kimitoöns kommun Fredagar 9.30-10.15 och 10.30-11.15 i Kasnäs badhus.",
      "Riktat till pensionärer. Passar också dig som behöver hjälpmedel. Ingen förhandsanmälan."],
    operatorEvidence:["Kasnäsin kylpylä palvelee ympäri vuoden, tervetuloa nauttimaan."],
    note:"Kemiönsaaren kunnan vuoden 2023 soveltavan liikunnan oppaassa (s. 6) kylpylän sisäänpääsy on esteetön ja altaaseen johtaa kaiteellinen porras. Kunnan syksyn 2026 soveltavan liikunnan ohjelma vahvistaa Kasnäsin vesijumpan soveltuvan myös apuvälineitä tarvitseville. Ei vahvistettua allasnostinta tai pyörätuolista veteen siirtymistä; varmista tarpeesi kylpylältä. Ohjelman vuoden 2027 ajat eivät ole vahvistettuja.",
  },
  "fi-jarvela-lieto":{
    name:"Järvelä",owner:"Villa Järvelä Oy",code:"423",address:null,point:null,environment:"mixed",available:false,
    website:"https://www.jarvela.fi/j%C3%A4rvel%C3%A4-in-english",kind:"municipal-html",
    url:"https://www.lieto.fi/kohde/jarvela/",supplement:"https://www.jarvela.fi/yhteystiedot",
    primaryEvidence:["Järvelän avanto ja Villa Järvelä","Järveläntie 133","Haasteellinen maasto ja vanhat rakennukset eivät valitettavasti mahdollista esteettömyyttä alueella."],
    evidence:["Avanto- ja saunapalvelut Järvelässä","Villa Järvelä Oy","Järveläntie 133"],
    note:"Liedon kaupunki ilmoittaa, ettei Järvelän alue ole esteetön vaikeakulkuisen maaston ja vanhojen rakennusten vuoksi. Tämä ei ole arvio yksittäisistä apuvälineistä tai kaikista toimintarajoitteista. Henkilökunta auttaa mahdollisuuksien mukaan; varmista tarvitsemasi järjestelyt toimijalta ennen vierailua.",
  },
};

export function adaptedAccessSectionMatches(id,section){
  const r=adaptedAccessSpecs[id];
  return Boolean(r&&section&&section.id===id&&section.name===r.name&&(section.address??null)===r.address&&section.website===r.website&&section.environment===(r.environment??"indoor")&&
    (r.point?nearby(section.location,r.point):section.location==null)&&(!section.closure||r.seasonalClosure&&Object.keys(section.closure).length===Object.keys(r.seasonalClosure).length&&Object.entries(r.seasonalClosure).every(([k,v])=>section.closure[k]===v))&&!section.nonPublicAccess&&Boolean(section.reservationOnly)===Boolean(r.reservationOnly)&&!section.memberSwimming);
}
export function adaptedAccessMatches(id,facility,section){
  const r=adaptedAccessSpecs[id];
  // The current municipal destination refresh returns an empty operator for
  // this one exact address/point/unchanged facts source, although both the
  // reviewed seed and active club identify the proprietor. Reject any other
  // operator or changed location; do not make a generic missing-owner alias.
  const ownerMatches=facility?.operator===r?.owner||id==="fi-aurajarvi-sastamala"&&r?.kind==="completed-men-sauna-doors-html"&&
    facility?.operator===""&&section?.sources?.facts?.url===r.website;
  return Boolean(r&&facility?.id===id&&facility.name===r.name&&ownerMatches&&facility.municipalityCode===r.code&&
    !facility.upcoming&&adaptedAccessSectionMatches(id,section));
}

function visible($,node){
  return node.length===1&&!node.closest("[hidden],[inert],[aria-hidden=true i],s,del,strike,template").length&&
    !node.parents("[style]").addBack("[style]").toArray().some(el=>/(?:display\s*:\s*none|visibility\s*:\s*hidden|line-through)/iu.test($(el).attr("style")??""));
}
function registryProof(text,r){
  nordicPageFingerprint(text,r.url); // rejects unavailable/blocked documents
  const $=load(text),card=$("main article.location-card#content"),head=card.children("header"),list=card.children("ul.location-card__list"),a=card.find(".location-card__link a[href]");
  const canonical=$("head link[rel~=canonical i]"),title=$("head > title");
  const rows=list.children("li").toArray().map(el=>norm($(el).text()));
  if(canonical.length!==1||canonical.attr("href")!==r.url||title.length!==1||norm(title.text())!==r.registryName+" – Vammaiskortti"||
    !visible($,card)||!visible($,head)||!visible($,list)||!visible($,a)||head.find("h2").length!==1||
    norm(head.find("h2").text())!==r.registryName||norm(head.text())!==r.registryName+" "+r.registryTown||
    a.attr("href")!==r.registryLink||card.children().length!==3||
    list.children().length!==registryRows.length||rows.length!==registryRows.length||
    rows.some((row,i)=>row!==registryRows[i]||!visible($,list.children("li").eq(i))))throw Error("Disability Card venue adaptations changed");
  return hash([r.url,r.registryName,r.registryTown,r.registryLink,rows,norm(card.text())]);
}
function lipasProof(text,r){
  if(typeof text!=="string"||text.length>500000)throw Error("Unexpected LIPAS accessibility response");
  const j=JSON.parse(text),location=j.location;
  if(r.kind==="lipas-neva"){
    const features=location?.geometries?.features,geometry=features?.[0]?.geometry;
    const recreation=j.activities?.["outdoor-recreation-facilities"];
    const access=norm(recreation?.accessibility?.fi),alts=Array.isArray(recreation?.images)?
      recreation.images.map(image=>norm(image?.["alt-text"]?.fi)):[];
    const toilet="Saunan vieressä on esteetön ulkokäymälä ja kaivo.";
    if(j["lipas-id"]!==620484||j.name!=="Neva-Lylyn saunatupa (avoin)"||j.status!=="active"||
      j.owner!=="city"||j.type?.["type-code"]!==302||location?.city?.["city-code"]!==230||
      location.address!=="Alkkiantie 1454"||location["postal-code"]!=="39750"||location["postal-office"]!=="Karvia"||
      features?.length!==1||geometry?.type!=="Point"||!nearby(geometry.coordinates,[r.point[1],r.point[0]])||
      j["event-date"]!=="2026-06-26T12:53:59.710Z"||access!=="Saunaan ei ole esteetöntä pääsyä."||
      alts.filter(alt=>alt===toilet).length!==1)throw Error("Neva-Lyly sauna accessibility or location changed");
    return hash([j["event-date"],access,toilet]);
  }
  if(r.kind==="lipas-v1"){
    const info=norm(j.properties?.infoFi),phrase="Erillispukuhuoneet, pesuhuoneet ja saunat soveltuvat liikuntaesteisille ja ovat varattavissa käyttöön avustajan kanssa tai itsenäisesti.";
    const p=location?.coordinates?.wgs84;
    if(j.sportsPlaceId!==505842||j.name!==r.name||j.type?.typeCode!==3110||j.owner!=="Kunta"||
      location?.city?.cityCode!==245||location.address!=="Tuusulantie 45"||location.postalCode!=="04200"||
      !nearby([p?.lat,p?.lon],r.point)||!Number.isFinite(Date.parse(j.lastModified))||
      !info.includes(phrase)||j.properties?.accessibilityInfo!=="Kohteeseen on tehty esteettömyyskartoitus")
      throw Error("Kerava LIPAS adaptation or identity changed");
    return hash([j.lastModified,info,j.properties.accessibilityInfo]);
  }
  const p=location?.geometries?.features,geometry=p?.[0]?.geometry,saunas=j.saunas;
  if(j["lipas-id"]!==510581||j.name!==r.name||j.status!=="active"||j.owner!=="city"||j.type?.["type-code"]!==3110||
    location?.city?.["city-code"]!==761||location.address!=="Kiiruuntie 6"||location["postal-code"]!=="31400"||
    p?.length!==1||geometry?.type!=="Point"||!nearby(geometry.coordinates,[r.point[1],r.point[0]])||
    !Number.isFinite(Date.parse(j["event-date"]))||!Array.isArray(saunas)||saunas.length!==4||
    saunas.some(s=>s.type!=="sauna")||saunas.filter(s=>s["accessible?"]===true).length!==2)
    throw Error("Somero LIPAS sauna adaptations or identity changed");
  return hash([j["event-date"],saunas.map(s=>[s.type,s["accessible?"]??null])]);
}
export function adaptedAccessPairFingerprint(id,url,data){
  const r=adaptedAccessSpecs[id];
  if(!r||url!==r.url||!data||typeof data.primary!=="string"||typeof data.secondary!=="string"||
    data.primary.length>3_000_000||data.secondary.length>3_000_000)throw Error("Unexpected adapted venue proof");
  let first;
  if(r.kind==="municipal-html"){
    const primary=nordicPageFingerprint(data.primary,r.url),$=load(data.primary);
    if(primary.canonical!==r.url||!r.primaryEvidence.every(v=>primary.text.includes(v))||
      !primary.headings.includes("Järvelän avanto ja Villa Järvelä")||
      !$("main a[href]").toArray().some(el=>el.attribs.href==="https://www.jarvela.fi/"&&visible($,$(el))))
      throw Error("Järvelä's municipal accessibility statement or exact venue changed");
    first=primary.digest;
  }else if(r.kind==="operator-public-building-route-html"){
    const primary=nordicPageFingerprint(data.primary,r.url),$=load(data.primary);
    if(primary.canonical!==r.url||primary.title!==r.primaryTitle||!primary.headings.includes(r.primaryHeading)||
       !r.primaryEvidence.every(v=>primary.text.includes(v)&&visible($,$("p").filter((_,el)=>norm($(el).text())===v))))
      throw Error("Piispala exact current public indoor route and limitations changed");
    first=hash([primary.canonical,primary.title,r.primaryHeading,r.primaryEvidence]);
  }else if(r.kind==="completed-men-sauna-doors-html"){
    const primary=nordicPageFingerprint(data.primary,r.url),$=load(data.primary);
    if(primary.canonical!==r.url||primary.title!==r.primaryTitle||
       !visible($,$("h2").filter((_,el)=>norm($(el).text())===r.primaryHeading))||
       !r.primaryEvidence.every(v=>visible($,$("p").filter((_,el)=>norm($(el).text())===v))))
      throw Error("Aurajärvi current exact club or completed men's sauna corroboration changed");
    first=hash([primary.canonical,primary.title,r.primaryHeading,r.primaryEvidence]);
  }else if(r.kind==="hotel-spa-lift-html"){
    const primary=nordicPageFingerprint(data.primary,r.url),$=load(data.primary);
    if(primary.canonical!==r.url||primary.title!==r.primaryTitle||!primary.headings.includes(r.primaryHeading)||
       !visible($,$("p").filter((_,el)=>norm($(el).text())===r.primaryEvidence[0]))||
       !visible($,$("li").filter((_,el)=>norm($(el).text())===r.primaryEvidence[1])))
      throw Error("USVA precise hotel guest route or elevator adaptation changed");
    first=hash([primary.canonical,primary.title,r.primaryHeading,r.primaryEvidence]);
  }else if(r.kind==="municipal-pool-ladder-html"){
    const primary=nordicPageFingerprint(data.primary,r.url),$=load(data.primary),heading=$("h4").filter((_,el)=>norm($(el).text())===r.poolHeading);
    if(primary.canonical!==r.url||primary.title!==r.primaryTitle||!primary.headings.includes(r.primaryHeading)||
       !visible($,heading)||!visible($,heading.next("p"))||norm(heading.next("p").text())!==r.primaryEvidence[0]||
       !visible($,$("p").filter((_,el)=>norm($(el).text())===r.primaryEvidence[1])))
      throw Error("Solbacka current pool-specific ladder or programme scope changed");
    first=hash([primary.canonical,primary.title,r.primaryHeading,r.poolHeading,r.primaryEvidence]);
  }else if(r.kind==="dated-spa-lobby-route-html"){
    const primary=nordicPageFingerprint(data.primary,r.url),$=load(data.primary);
    if(primary.canonical!==r.url||primary.title!==r.primaryTitle||
       !visible($,$("h2").filter((_,el)=>norm($(el).text())===r.primaryHeading))||
       !r.primaryEvidence.every(v=>primary.text.includes(v)&&visible($,$("p").filter((_,el)=>norm($(el).text())===v))))
      throw Error("Aulanko dated physical lobby route changed");
    first=hash([primary.canonical,primary.title,r.primaryHeading,r.primaryEvidence]);
  }else if(r.kind==="dated-outdoor-level-html"){
    const primary=nordicPageFingerprint(data.primary,r.url),$=load(data.primary),dated=$('head meta[property="article:published_time"]');
    if(primary.canonical!==r.url||primary.title!==r.primaryTitle||!primary.headings.includes(r.primaryHeading)||dated.length!==1||
       dated.attr("content")!==r.primaryPublished||!r.primaryEvidence.every(v=>primary.text.includes(v)&&visible($,$("p").filter((_,el)=>norm($(el).text())===v))))
      throw Error("Riihimäki completed outdoor level elevator or precise historical date changed");
    first=hash([primary.canonical,primary.title,r.primaryPublished,r.primaryEvidence]);
  }else if(r.kind==="club-history-html"){
    const primary=nordicPageFingerprint(data.primary,r.url),$=load(data.primary);
    if(primary.canonical!==""&&primary.canonical!==r.url||primary.title!==r.primaryTitle||
       !primary.headings.includes(r.primaryHeading)||!r.primaryEvidence.every(v=>primary.text.includes(v)&&visible($,$("p").filter((_,el)=>norm($(el).text())===v))))
      throw Error("Villa Vihta operator post-rebuild adaptation or exact venue changed");
    first=hash([r.url,primary.title,r.primaryEvidence]);
  }else if(r.kind==="municipal-spa-access-html"){
    const primary=nordicPageFingerprint(data.primary,r.url),$=load(data.primary),dated=$('head meta[property="article:published_time"]');
    if(primary.canonical!==r.url||primary.title!==r.primaryTitle||!primary.headings.includes(r.primaryHeading)||
       dated.length!==1||dated.attr("content")!==r.primaryPublished||!r.primaryEvidence.every(v=>primary.text.includes(v))||
       !$("a[href]").toArray().some(el=>el.attribs.href===r.providerLink&&visible($,$(el)))||
       typeof data.operator!=="string"||data.operator.length>3_000_000)
      throw Error("Eden municipality exact spa access or dated venue changed");
    const operator=nordicPageFingerprint(data.operator,r.website);
    if(operator.canonical!==r.website||operator.title!==r.operatorTitle||!r.operatorEvidence.every(v=>operator.text.includes(v)))
      throw Error("Eden current exact operator spa changed");
    first=hash([primary.canonical,primary.title,r.primaryPublished,r.primaryEvidence,r.providerLink,operator.canonical,operator.title,r.operatorEvidence]);
  }else if(r.kind==="municipal-tourism-provider-html"){
    const primary=nordicPageFingerprint(data.primary,r.url),$=load(data.primary);
    if(primary.canonical!==r.url||primary.title!==r.primaryTitle||!primary.headings.includes(r.primaryHeading)||
       !r.primaryEvidence.every(v=>primary.text.includes(v))||
       !$("a[href]").toArray().some(el=>el.attribs.href===r.providerLink&&visible($,$(el))))
      throw Error("Runni exact provider's spa adaptations or identity changed");
    first=hash([primary.canonical,primary.title,r.primaryEvidence,r.providerLink]);
  }else if(r.kind==="municipal-tourism-interview-html"){
    const primary=nordicPageFingerprint(data.primary,r.url),$=load(data.primary);
    if(primary.canonical!==r.url||primary.title!==r.primaryTitle||!primary.headings.includes(r.primaryHeading)||
       !r.primaryEvidence.every(v=>primary.text.includes(v))||typeof data.operator!=="string"||data.operator.length>3_000_000||
       !$("a[href]").toArray().some(el=>el.attribs.href==="https://www.tykkimaensauna.fi/"&&visible($,$(el))))
       throw Error("Tykkimäki current municipal partial accessibility or venue changed");
    const operator=nordicPageFingerprint(data.operator,r.website);
    if(operator.canonical!==r.website||operator.title!=="Tykkimäen Sauna | Tervetuloa viihtymään"||
       !r.operatorEvidence.every(v=>operator.text.includes(v)))throw Error("Tykkimäki current operator changed");
    first=hash([primary.digest,operator.digest]);
  }else if(r.kind==="municipal-award-html"){
    const primary=nordicPageFingerprint(data.primary,r.url);
    if(primary.canonical!==r.url||primary.title!==r.primaryTitle||!primary.headings.includes(r.primaryHeading)||
      !r.primaryEvidence.every(v=>primary.text.includes(v))||typeof data.operator!=="string"||data.operator.length>3_000_000)
      throw Error("Kaarna municipal accessibility award wording changed");
    const operator=nordicPageFingerprint(data.operator,r.website);
    if(operator.canonical!==r.website||operator.title!=="Sauna | Saunaravintola Kaarna"||
       !r.operatorEvidence.every(p=>operator.text.includes(p)))throw Error("Kaarna exact current sauna changed");
    first=hash([primary.digest,operator.digest]);
  }else if(r.kind==="signed-letter-html"){
    const primary=nordicPageFingerprint(data.primary,r.url),$=load(data.primary),dated=$('head meta[property="article:published_time"]');
    const article=$("main article#post-126002.category-lukijalta.status-publish"),content=article.find(".entry-content"),rows=content.children("p");
    if(primary.canonical!==r.url||primary.title!==r.primaryTitle||!primary.headings.includes(r.primaryHeading)||
      dated.length!==1||dated.attr("content")!==r.primaryPublished||!visible($,article)||!visible($,content)||rows.length!==7||
      rows.toArray().some(el=>!visible($,$(el))))throw Error("Veittijärvi signed letter identity changed");
    // Omit newspaper's identified inline advertisements and changing
    // unrelated recommendations; pin every visible paragraph in the signed letter.
    const fragments=rows.toArray().map(el=>$.html(el)).join("");
    const projected=nordicPageFingerprint("<title>"+r.primaryTitle+"</title><main>"+fragments+"</main>",r.url);
    if(!r.primaryEvidence.every(v=>projected.text.includes(v)))throw Error("Veittijärvi written access limitations changed");
    first=hash([primary.canonical,primary.title,r.primaryPublished,projected.digest]);
  }else if(r.kind==="operator-list-html"){
    const primary=nordicPageFingerprint(data.primary,r.url);
    const sections=[...primary.text.matchAll(/Saunaravintola Kaihu Myös Mikkelipuistossa.+?(?= Suur-Savon Leipomo Lounaskahvila)/gu)];
    if(primary.canonical!==r.url||primary.title!==r.primaryTitle||!primary.headings.includes(r.primaryHeading)||
      sections.length!==1||!r.primaryEvidence.every(v=>sections[0][0].includes(v)))
      throw Error("Kaihu operator accessibility section or limitations changed");
    first=primary.digest;
  }else if(r.kind==="interview-html"){
    const primary=nordicPageFingerprint(data.primary,r.url),$=load(data.primary),dated=$('head meta[property="article:published_time"]');
    if(primary.canonical!==r.url||primary.title!==r.primaryTitle||!primary.headings.includes(r.primaryHeading)||
      dated.length!==1||dated.attr("content")!==r.primaryPublished||!r.primaryEvidence.every(v=>primary.text.includes(v)))
      throw Error("Uusi Sauna proprietor interview or its limitations changed");
    first=hash([primary.digest,r.primaryPublished]);
  }else if(r.kind==="boat-operator-product-html"){
    const primary=nordicPageFingerprint(data.primary,r.url),$=load(data.primary);
    if(primary.canonical!==r.url||primary.title!==r.primaryTitle||!primary.headings.includes(r.primaryHeading)||
      !r.primaryEvidence.every(v=>primary.text.includes(v)))throw Error("Koivuranta operator or exact product changed");
    const rows=r.rows.map(([label,value])=>{
      const row=$(".product-content-inforow").filter((_,el)=>norm($(el).children(".product-content-infolabel").text())===label),
        val=row.children(".product-content-infovalue");
      if(!visible($,row)||!visible($,val)||row.children().length!==2||norm(val.text())!==value)
        throw Error("Koivuranta product accessibility row changed");
      return [label,value];
    });
    first=hash([r.url,primary.title,primary.canonical,r.primaryEvidence,rows]);
  }else if(r.kind==="club-programme-html"){
    const primary=nordicPageFingerprint(data.primary,r.url),$=load(data.primary);
    const dates=$('time[datetime]').toArray().filter(el=>$(el).attr("datetime")===r.primaryPublished);
    if(primary.canonical!==r.url||primary.title!==r.primaryTitle||!primary.headings.includes(r.primaryHeading)||
       !r.primaryEvidence.every(v=>primary.text.includes(v))||!dates.length||!dates.some(el=>visible($,$(el))))
      throw Error("Viola-koti dated adapted water exercise or facility changed");
    first=hash([primary.digest,r.primaryPublished]);
  }else if(r.kind==="municipal-manager-pdf"){
    // The signed 2025 city council minutes record the manager's dated
    // confirmation of completed changing-room adaptations, not a future plan.
    // Pin the complete reviewed document text; PDF metadata may vary.
    // Retain neither raw PDF nor participant data.
    if(data.primary!==r.primaryDigest)throw Error("Laajavuori signed manager response changed");
    first=hash([r.url,r.primaryDigest]);
  }else if(r.kind==="municipal-pdf"){
    // The authority's 2023 physical access guide has reviewed exact bytes.
    // PDF pages are never retained in the catalogue or a fixture. Current
    // municipal adapted exercise and operator spa identity are independent.
    if(data.primary!==r.primaryDigest||typeof data.operator!=="string"||data.operator.length>3_000_000)
      throw Error("Kasnäs physical access guide or operator missing");
    const operator=nordicPageFingerprint(data.operator,r.website);
    if(operator.title!=="Kasnäs"||operator.canonical!==""&&operator.canonical!==r.website||
       !r.operatorEvidence.every(p=>operator.text.includes(p)))throw Error("Kasnäs current spa operator changed");
    first=hash([r.primaryDigest,operator.digest]);
  }else first=r.kind==="registry"?registryProof(data.primary,r):lipasProof(data.primary,r);
  const secondary=nordicPageFingerprint(data.secondary,r.supplement);
  if(r.kind==="municipal-pdf"&&(secondary.canonical!==r.supplement||secondary.title!=="Anpassad motion - Kimitoön"||!secondary.headings.includes("Anpassad motion"))||
     r.kind==="interview-html"&&(secondary.title!=="Uusi Sauna Helsingin Jätkäsaaressa"||secondary.canonical!==""&&secondary.canonical!==r.supplement)||
     r.kind==="signed-letter-html"&&(secondary.title!=="Yhteystiedot - Ylöjärven Avantouimarit ry"||secondary.canonical!==r.supplement||!secondary.headings.includes("Yhteystiedot"))||
     r.kind==="municipal-award-html"&&(secondary.title!=="Kaarina-päivää juhlistettiin perinteisin menoin | Kaarina"||secondary.canonical!==r.supplement||!secondary.headings.includes("Kaarina-päivää juhlistettiin perinteisin menoin"))||
     !r.evidence.every(v=>secondary.text.includes(v)))throw Error("Adapted venue current official evidence changed");
  if(r.kind==="lipas-neva"&&(secondary.canonical!==r.supplement||secondary.title!=="Neva-Lyly - Willi Karvia"||
    !secondary.headings.includes("Neva-Lyly")))throw Error("Neva-Lyly current local tourism identity changed");
  if(r.kind==="operator-public-building-route-html"){
    const $=load(data.secondary);
    if(secondary.canonical!==r.supplement||secondary.title!==r.secondaryTitle||!secondary.headings.includes(r.secondaryHeading)||
       !r.evidence.every(v=>visible($,$("p").filter((_,el)=>norm($(el).text())===v)))||
       typeof data.operator!=="string"||data.operator.length>3_000_000)
      throw Error("Piispala independent exact accessible swimming hall statement changed");
    const operator=nordicPageFingerprint(data.operator,r.operatorUrl),op=load(data.operator);
    if(operator.canonical!==r.operatorUrl||operator.title!==r.operatorTitle||!operator.headings.includes(r.operatorHeading)||
       !visible(op,op("h3").filter((_,el)=>norm(op(el).text())===r.sportsHeading))||
       !r.operatorEvidence.every(v=>operator.text.includes(v)&&visible(op,op("p").filter((_,el)=>norm(op(el).text())===v)))||
       operator.text.indexOf(r.sportsHeading)>operator.text.indexOf(r.operatorEvidence[0]))
      throw Error("Piispala exact PiiSpa swimming hall continuity changed");
    return hash([first,secondary.canonical,secondary.title,r.secondaryHeading,r.evidence,operator.canonical,operator.title,r.operatorHeading,r.sportsHeading,r.operatorEvidence]);
  }
  if(r.kind==="completed-men-sauna-doors-html"){
    const $=load(data.secondary),report=$("main article.projects.status-publish.hanke_hanketilanne-paattynyt div#step10.project-loppuraportti");
    if(secondary.canonical!==r.supplement||secondary.title!==r.secondaryTitle||!secondary.headings.includes(r.secondaryHeading)||
       report.length!==1||!r.evidence.every(v=>secondary.text.includes(v)&&visible($,report.find("p").filter((_,el)=>norm($(el).text())===v))))
      throw Error("Aurajärvi completed men's sauna report changed");
    return hash([first,secondary.canonical,secondary.title,r.secondaryHeading,r.evidence]);
  }
  if(r.kind==="hotel-spa-lift-html"){
    const $=load(data.secondary);
    if(secondary.canonical!==r.supplement||secondary.title!==r.secondaryTitle||!secondary.headings.includes(r.secondaryHeading)||
       !r.evidence.every(v=>visible($,$("p").filter((_,el)=>norm($(el).text())===v)))||
       typeof data.operator!=="string"||data.operator.length>3_000_000)
      throw Error("USVA exact Finnish hotel guest route changed");
    const operator=nordicPageFingerprint(data.operator,r.operatorUrl),op=load(data.operator);
    if(operator.canonical!==r.operatorUrl||operator.title!==r.operatorTitle||!operator.headings.includes(r.operatorHeading)||
       !r.operatorEvidence.every(v=>visible(op,op("p").filter((_,el)=>norm(op(el).text())===v))))
      throw Error("USVA current dedicated same-site day spa changed");
    return hash([first,secondary.canonical,secondary.title,r.secondaryHeading,r.evidence,operator.canonical,operator.title,r.operatorHeading,r.operatorEvidence]);
  }
  if(r.kind==="municipal-pool-ladder-html"){
    const $=load(data.secondary);
    if(secondary.canonical!==r.supplement||secondary.title!==r.secondaryTitle||
       !r.evidence.every(v=>visible($,$("p").filter((_,el)=>norm($(el).text())===v))))
      throw Error("Solbacka exact current rented pool changed");
    return hash([first,secondary.canonical,secondary.title,r.evidence]);
  }
  if(r.kind==="dated-spa-lobby-route-html"){
    const $=load(data.secondary);
    if(secondary.canonical!==r.supplement||secondary.title!==r.secondaryTitle||!secondary.headings.includes(r.secondaryHeading)||
       !r.evidence.every(v=>secondary.text.includes(v)&&visible($,$("li").filter((_,el)=>norm($(el).text())===v)))||
       typeof data.operator!=="string"||data.operator.length>3_000_000)
      throw Error("Aulanko current accessible entrance or lift not corroborated");
    const operator=nordicPageFingerprint(data.operator,r.website);
    if(operator.canonical!==r.website||operator.title!==r.operatorTitle||!operator.headings.includes(r.operatorHeading)||
       !r.operatorEvidence.every(v=>operator.text.includes(v)))throw Error("Aulanko current exact spa changed");
    return hash([first,secondary.canonical,secondary.title,r.secondaryHeading,r.evidence,operator.canonical,operator.title,r.operatorHeading,r.operatorEvidence]);
  }
  if(r.kind==="municipal-manager-pdf"){
    const $=load(data.secondary);
    if(secondary.canonical!==r.supplement||secondary.title!==r.secondaryTitle||!secondary.headings.includes(r.secondaryHeading)||
       !visible($,$("h1").filter((_,el)=>norm($(el).text())===r.secondaryHeading))||
       !r.evidence.every(v=>$("p").toArray().some(el=>visible($,$(el))&&norm($(el).text()).includes(v))))
      throw Error("Laajavuori current spa identity changed");
    return hash([first,secondary.canonical,secondary.title,r.secondaryHeading,r.evidence]);
  }
  if(r.kind==="dated-outdoor-level-html"){
    const $=load(data.secondary);
    if(secondary.canonical!==r.supplement||secondary.title!==r.secondaryTitle||!secondary.headings.includes(r.secondaryHeading)||
       !visible($,$("h1").filter((_,el)=>norm($(el).text())===r.secondaryHeading))||
       !r.evidence.slice(1).every(v=>$("p").toArray().some(el=>visible($,$(el))&&norm($(el).text()).includes(v))))
      throw Error("Riihimäki municipal 2026 reopening and exact outdoor level changed");
    return hash([first,secondary.canonical,secondary.title,r.secondaryHeading,r.evidence]);
  }
  if(r.kind==="club-history-html"){
    const $=load(data.secondary);
    if(secondary.canonical!==""&&secondary.canonical!==r.supplement||secondary.title!==r.secondaryTitle||
       !secondary.headings.includes(r.secondaryHeading)||!visible($,$("h1").filter((_,el)=>norm($(el).text())===r.secondaryHeading)))
      throw Error("Villa Vihta current public sauna venue changed");
    // Current public identity is independent of holiday and tariff editions.
    return hash([first,r.supplement,secondary.title,r.secondaryHeading,r.evidence]);
  }
  if(r.kind==="municipal-tourism-interview-html"){
    const $=load(data.secondary),dated=$('head meta[property="article:published_time"]');
    if(secondary.canonical!==r.supplement||secondary.title!==r.secondaryTitle||
       dated.length!==1||dated.attr("content")!==r.secondaryPublished)
       throw Error("Tykkimäki dated historical interview changed");
  }
  if(r.kind==="boat-operator-product-html"){
    const $=load(data.secondary);
    if(secondary.canonical!==r.supplement||secondary.title!==r.secondaryTitle||
       !$("a[href]").toArray().some(el=>el.attribs.href===r.publicLink&&visible($,$(el))))
      throw Error("Koivuranta current public sauna venue changed");
    // Only the stable named product rows and operator identity are reviewed.
    // The booking calendar and weekly schedules have separate provenance.
    return hash([first,secondary.canonical,secondary.title,r.evidence,r.publicLink]);
  }
  if(r.kind==="municipal-spa-access-html"){
    const $=load(data.secondary),dated=$('head meta[property="article:published_time"]');
    if(secondary.canonical!==r.supplement||secondary.title!==r.secondaryTitle||dated.length!==1||
       dated.attr("content")!==r.secondaryPublished)
      throw Error("Eden dated firsthand exact pool access limitations changed");
    return hash([first,secondary.canonical,secondary.title,r.secondaryPublished,r.evidence]);
  }
  if(r.kind==="municipal-tourism-provider-html"){
    if(secondary.canonical!==r.supplement||secondary.title!==r.secondaryTitle)
      throw Error("Runni current exact operator changed");
    return hash([first,secondary.canonical,secondary.title,r.evidence]);
  }
  if(r.kind==="club-programme-html"&&(secondary.canonical!==r.supplement||secondary.title!==r.secondaryTitle))
      throw Error("Viola-koti current pool identity changed");
  if(r.kind==="operator-list-html"){
    const $=load(data.secondary);
    if(secondary.canonical!==r.supplement||secondary.title!=="Saunaravintola KAIHU | Mikkelipuisto"||
       !$("main a[href]").toArray().some(el=>el.attribs.href===r.operatorLink&&visible($,$(el))))
      throw Error("Kaihu exact current operator link changed");
  }
  // For Saaga the independent tourism product must link the exact current
  // operator spa, not merely identify an accessible hotel or gym.
  if(id==="fi-lapland-hotels-saagan-kylpyla"){
    const $=load(data.secondary);
    if(!$("a[href]").toArray().some(el=>el.attribs.href===r.website&&visible($,$(el))))throw Error("Saaga spa link changed");
  }
  return hash([first,secondary.digest]);
}
export async function readAdaptedAccessPair(id,url,fetchImpl){
  const r=adaptedAccessSpecs[id];
  if(!r||url!==r.url)throw Error("Unexpected adapted venue URL");
  const read=async(target,type)=>{
    const response=await fetchSourceResponse(target,{headers:{accept:type},signal:AbortSignal.timeout(12000)},fetchImpl);
    if(response.status!==200||response.url!==target||response.headers.has("refresh")||
      response.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!==type){
      await response.body?.cancel();throw Error("Unexpected adapted venue source at "+target);
    }
    if(type==="application/pdf"){
      const bytes=await readSourceResponse(response,"bytes");
      if(bytes.length>1_500_000||bytes.length<5||Buffer.from(bytes.subarray(0,5)).toString()!=="%PDF-")
        throw Error(r.kind==="municipal-pdf"?"Unexpected Kasnäs access document":"Unexpected adapted venue access document");
      if(r.kind==="municipal-manager-pdf"){
        const {text,totalPages}=await extractText(new Uint8Array(bytes),{mergePages:false});
        if(totalPages!==4||!Array.isArray(text)||text.length!==4||text.some(p=>!norm(p)))
          throw Error("Unexpected Laajavuori signed minutes pages");
        return hash(text.map(norm));
      }
      return createHash("sha256").update(bytes).digest("hex");
    }
    return readSourceResponse(response,"html");
  };
  return {primary:await read(r.url,["municipal-pdf","municipal-manager-pdf"].includes(r.kind)?"application/pdf":r.kind.startsWith("lipas")?"application/json":"text/html"),
    secondary:await read(r.supplement,"text/html"),...(["operator-public-building-route-html","hotel-spa-lift-html","dated-spa-lobby-route-html","municipal-spa-access-html","municipal-pdf","municipal-award-html","municipal-tourism-interview-html"].includes(r.kind)?{operator:await read(r.operatorUrl??r.website,"text/html")}:{} )};
}


// The two observations per review were completed at these times; never
// advance the initial proof timestamp on an offline catalogue build.
const reviewed={
  "fi-piispalan-uimahalli":["2027-01-01T14:33:42.065Z","d57f077060b43b80f2eb9940365343d665892b10c1c08204c771c6ece96f3a01"],
  "fi-aurajarvi-sastamala":["2027-01-01T14:04:39.880Z","f489ff96476da1831b0595018b8ebcdf11f1703d8f1d51050b8f8175981d8679"],
  "fi-usva-spa-helsinki":["2027-01-01T13:51:36.383Z","f82591a44c33ea5dd44604b9281b9fb181c3a2b01612f14116cda0600f136c8e"],
  "fi-solbackan-uima-allas":["2027-01-01T13:35:16.613Z","9651b7ceb4708d88e136229a367334321a196ff20d4a617015594548194426ef"],
  "fi-scandic-aulangon-kylpyla":["2027-01-01T13:27:40.068Z","d293ea2e048f51c54e501e2f36b84a9c0bcb71046959c6c56204cc2a394490ff"],
  "fi-kylpyla-scandic-laajavuori":["2027-01-01T13:23:05.595Z","3ec7d498ff94e2c1e5160bfb3c334e7566196549566d0c90f8e63402b59c7116"],
  "fi-riihimaen-maauimala":["2027-01-01T13:07:59.746Z","06f22dff0abf6425582ee9029a06eff557e8ee7788bced0b425130bad50eda51"],
  "fi-villa-vihta-ikaalinen":["2027-01-01T13:03:20.670Z","d2f3cab208cb874e85ec7af574891a9c3eb1f96c736d849f38ae5da5560d80e2"],
  "fi-nokian-kylpylahotelli-eden":["2027-01-01T10:24:24.000Z","ca08d180be6a6385ded45c30fea6d7c5011fa4e65d93d60b51a67d084778a9a5"],
  "fi-runnin-kylpyla":["2027-01-01T10:22:33.361Z","140dc42dfb88f308bfada646f284d80637bd4f5192b874ac388d0a45cab2d5f3"],
  "fi-koivurannan-saunalautta-oulu":["2027-01-01T10:10:13.008Z","636d9ec562e30a11d1a4a9a74ab0b7e7e8a050059d351bce535b51dfce0ece60"],
  "fi-viola-kodin-uima-allas":["2027-01-01T10:05:51.095Z","d5c3c910cea1bc53f321f2bccfd1c29819647e41f9489a8078026ddbab15dc8d"],
  "fi-neva-lylyn-sauna-karvia":["2027-01-01T09:51:23.213Z","bacfb421dd3ae67aab52542f2d498d6a03c9f1ac62ec1823a5b1d338180deb64"],
  "fi-tykkimaen-sauna-kouvola":["2027-01-01T09:30:14.471Z","0b7031d1ec0881d6e6a00a2d0fded2c8b187da0a05b0150d15abad9e625cadac"],
  "fi-saunaravintola-kaarna-kaarina":["2027-01-01T09:02:44.892Z","730d31a5001025fe16dd39de5c3be5c6bd4ec9e8e52261101342d8a22d290c40"],
  "fi-veittijarven-sauna-ylojarvi":["2027-01-01T09:00:32.411Z","7c2fca890a1fb0d41d76149e114f573cd04bc80f9a0621444e5bbd211ffff9c8"],
  "fi-saunaravintola-kaihu-mikkeli":["2027-01-01T08:58:03.126Z","0f549e511f7d5b9b3e3b72559281bfbc8e4be0fee7e4b96f3450c2fadbffa7be"],
  "fi-uusi-sauna-helsinki":["2027-01-01T08:55:10.003Z","d36350b8d4d51328d3657a064e0a21682579a3cc15f24949c8f428dd0f86b707"],
  "fi-saaristokylpyla-kasnas":["2027-01-01T08:52:31.253Z","e29c3f261a890ee4dfadb1f1e3da42ca0dab46ba9a404b6604df60f0139fb3f4"],
  "fi-jarvela-lieto":["2027-01-01T08:23:55.987Z","f339dbe4b9003b07a6cccc10b2909ce6c4b2761f2d1c29016be84d2fcce96c88"],
  "fi-keravan-uimahalli":["2027-01-01T08:13:08.075Z","179ab6547b275fd0965e5a45cd3cfa8a969e3d570de18f2f445338ce2bf7f0d1"],
  "fi-someron-uimahalli-loiske":["2027-01-01T08:13:08.784Z","de80c234c8e1e204e8ea24938a125eda3ef7f4647d67e17251c0fdcca476e685"],
  "fi-lapuan-virkistysuimala-sateenkaari":["2027-01-01T08:13:25.807Z","9088e13367a7b64bbe1efee10f48981a0d383645514d10c7798a077249704ef7"],
  "fi-lapland-hotels-saagan-kylpyla":["2027-01-01T08:13:26.556Z","61981ad624beafb8567d33489f515c303a5d9677a953c94d97f9d95930328860"],
};
export const adaptedAccessReviews=Object.entries(adaptedAccessSpecs).map(([id,r])=>({
  section:id,name:r.name,code:r.code,environment:r.environment??"indoor",address:r.address,website:r.website,adaptedAccess:true,...(r.reservationOnly&&{reservationOnly:true}),
  entries:[{url:r.url,checkedAt:reviewed[id][0],digest:reviewed[id][1],adaptedAccessPair:id,
    amenities:{accessible:r.available??true},amenityNotes:{accessible:r.note},
    ...(r.negativeProofThrough&&{sectionId:id,negativeProofThrough:r.negativeProofThrough})}],
}));
