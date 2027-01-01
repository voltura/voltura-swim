// Two reviewed admission routes. Each municipality's
// currently published tariff explicitly sits alongside its spring 2027
// operating information; do not carry a tariff with a stated 2026 expiry.
// Rautalampi's ordinary rates were independently corroborated by the
// approved municipal 26.11.2025 §119 decision and its exact PDF (no sunset):
// https://rautalampi.cloudnc.fi/fi-FI/Toimielimet/Hyvinvointilautakunta/Kokous_26112025/Uimahallin_ja_kuntosalien_maksut_ja_taks(33215)
// The PDF also lists two discount groups omitted from the current public
// page; don't extend the discount beyond what the venue currently lists.
// Prices below are from the live public venue pages, not third-party data.
export const finnishMunicipalSpringTickets = [
  {
    section:"fi-leivonmaen-uimahalli",owner:"Leivonmäen uimahalli",operator:"Joutsa",code:"172",
    name:"Leivonmäen uimahalli",website:"https://www.joutsa.fi/vapaa-aika/liikuntapaikat/",
    address:"Leivonmäentie 6, 41770 Leivonmäki",environment:"indoor",
    url:"https://www.joutsa.fi/vapaa-aika/liikuntapaikat/",checkedAt:"2027-01-01T00:12:39.780Z",
    digest:"647593f5d57c2210924a99acf654ec584a591b7aef918262f0a65c17fa242bd2",
    evidence:[
      "Leivonmäen uimahalli sijaitsee aivan kylän keskustassa, Kurkiauran koulun yhteydessä.",
      "Aukioloajat 4.1.2027 alkaen.",
      "Kurkiauran liikunta- ja kuntosalin asiakkaat voivat käyttää uimahallin pukuhuone ja suihkutilaa. Saunamaksu 2 €.",
      "Uimahallin hinnasto, maksutavat käteinen, ePassi ja SmartumPay. Kertaliput: aikuiset 4,50 € opiskelijat, eläkeläiset, työttömät ja lapset 4-16 v. 2,50 € alle 4 v. lapset maksutta Sarjaliput (10 krt): aikuiset 36,00 € opiskelijat, eläkeläiset, työttömät ja lapset 4-16 v. 21,00 €",
    ],
    offers:[{title:"Uimahallin hinnasto",prices:[
      "Aikuiset 4,50 €","Opiskelijat, eläkeläiset, työttömät ja lapset 4–16 v. 2,50 €",
      "Alle 4-vuotiaat maksutta","Sarjalippu 10 krt: aikuiset 36 €, opiskelijat/eläkeläiset/työttömät/lapset 4–16 v. 21 €",
    ],terms:["Maksutavat käteinen, ePassi ja SmartumPay.","Saunamaksu 2 € (liikunta- ja kuntosalin asiakkaille)."]}],
    updated:[
      {title:"Uimahallin kerta- ja sarjaliput",prices:[
        "Aikuiset 4,50 €","Opiskelijat, eläkeläiset, työttömät ja lapset 4–16 v. 2,50 €",
        "Alle 4-vuotiaat maksutta","10 kerran sarjaliput aikuiset 36 €, alennusryhmät 21 €",
      ],terms:["Maksutavat käteinen, ePassi ja SmartumPay."]},
      {title:"Saunamaksu",scope:"Kurkiauran liikunta- ja kuntosalin asiakkaat, ei uintilippu",prices:["2 €"],terms:["Liikunta- ja kuntosalin asiakkaat voivat käyttää uimahallin puku- ja suihkutiloja."]},
    ],
  },
  {
    section:"fi-rautalammin-uimahalli",owner:"Rautalammin uimahalli",operator:"Rautalampi",code:"686",
    name:"Rautalammin uimahalli",website:"https://api.lipas.fi/v1/sports-places/508202",
    address:"Koulutie 14, 77700 Rautalampi",environment:"indoor",
    url:"https://www.rautalampi.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/",checkedAt:"2027-01-01T00:12:40.318Z",
    digest:"a4302e1a82502cad1c1a6f0182deb80e640d4096805539da6d9086dfdee8e42f",
    evidence:[
      "Rautalammin uimahalli","Uimahalli suljettu pe 19.2.2027 Wanhojen tanssien vuoksi.",
      "Hinnasto Aikuiset kertalippu 4 € Aikuiset 10 kerran sarjalippu 32 € Lapset / alle 18-v. /liikuntavammaiset kertalippu 3 € Eläkeläiset / työttömät / opiskelijat kertalippu 3 € Erityisryhmien 10 kerran sarjalippu 21 €",
      "Pelkkä sauna 2 euroa/saunakerta.","Kuusi vuotiaat ja nuoremmat lapset pääsevät maksutta uimaan maksavan aikuisen kanssa.",
      "Uimahalli: Kaikukortilla max 30 kertaa vuodessa.",
      "Eritysuimakortin hinta on 55 euroa/vuosi.",
      "Tilaus käyttövuoro on 1,5 tuntia; tilauskäyttö sisältää saunan.",
      "Yhdistyksille 57 € Koululais- ja eläkeläisryhmille 47 € Yrityksille 77 € Yksityisille 67 €",
      "Ryhmien suurin sallittu koko 50 henkilöä",
    ],
    offers:[{title:"Uinnin kertaliput",prices:[
      "Aikuiset 4 €","Lapset, alle 18-vuotiaat ja vammaiset 3 €",
      "Eläkeläiset, työttömät ja opiskelijat 3 €","Pelkkä sauna 2 €",
    ],terms:["Alle 7-vuotiaat maksutta maksavan aikuisen seurassa."]}],
    updated:[
      {title:"Uinnin kerta- ja sarjaliput",prices:[
        "Aikuiset 4 €","Alle 18-vuotiaat ja liikuntavammaiset 3 €","Eläkeläiset, työttömät ja opiskelijat 3 €",
        "10 kerran sarjalippu aikuiset 32 €, erityisryhmät 21 €","Pefletti 0,50 €",
      ],terms:["Alle 7-vuotiaat maksutta maksavan aikuisen seurassa.","Kaikukortilla enintään 30 käyntiä vuodessa; maksu käteisellä tai kortilla.","Avanto ei ole osa uimahallin palvelua."]},
      {title:"Pelkkä sauna",scope:"Sauna ilman uintia",prices:["2 € / kerta"],terms:[]},
      {title:"Erityisuimakortti",scope:"Hakemuksen perusteella myönnettävä kortti",prices:["55 € / vuosi"],terms:["Voimassa vuoden ostohetkestä; hakemus uusitaan vuosittain. Hakemukseen liitetään kriteerit todentava liite."]},
      {title:"Uimahallin tilauskäyttö",scope:"Yksityis- ja ryhmävaraus, 1,5 h sis. saunan",prices:[
        "Yhdistykset 57 €","Koululais- ja eläkeläisryhmät 47 €","Yritykset 77 €","Yksityiset 67 €","Ohjatut kuntoutusryhmät voimassa oleva kertamaksu/henkilö",
      ],terms:["Enintään 50 henkilöä; tilausvuoro ei ole tavallinen yleisöuintilippu."]},
    ],
  },
];
