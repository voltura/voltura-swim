import { finnishTicketReviews } from "./fi-reviewed-tickets.mjs";

const old = finnishTicketReviews.find(row => row.section === "fi-yrjonkatu");
const url = "https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/liikunta/yrjonkadun-uimahalli/hinnasto";

// The city has already posted the new rates; the council's approved 2027
// tariff is effective January 1. Do not apply those rates before that day.
export const yrjonkatu2027Ticket = {
  ...old, owner:"Yrjönkadun uimahalli",operator:"Helsingin kaupunki",
  previousUrl:old.url,url,through:undefined,from:"2027-01-01",
  checkedAt:"2026-12-31T16:54:50.375Z",
  digest:"0addeacce9690794188443b973c925eef0464dc31cefd91ee33cf9436c5e4479",
  evidence:[
    "1. kerros (uima-allastila) Tuote Hinta aikuiset Hinta alennusryhmät* Kertakäynti (2 h) 6,60 € 3,30 €",
    "10 käyntikertaa 52 € 26 € 1 kk (30 päivää) 52 € 26 € 4 kk (120 päivää) 120 € 60 €",
    "Arkipäivätuote 6 kk (182 päivää)** 60 € 60 € Erityisuimakortti (365 päivää)*** 62 € 62 €",
    "68 v. täyttäneet ma–pe 11–15**** 0 € 0€",
    "2. kerros Tuote Hinta aikuiset Hinta alennusryhmät* Kertakäynti (2 h) 22 € 15 € Lisätunti (1 h) 13 € 13 €",
    "2. krs höyrysauna, puulämmitteinen sauna ja infrapunasauna 1. krs uinti ja saunat",
    "Kolmasosa lipuista myydään kassalta ja kaksi kolmasosaa ennakkomyynnin kautta.",
  ],
  updated:[
    {title:"Kertalippu ja uintituotteet 1.1.2027 alkaen",scope:"Ensimmäinen kerros",prices:["Aikuiset 6,60 € / 2 h","Alennusryhmät 3,30 € / 2 h","10 käyntiä tai 30 päivää 52/26 € (aikuinen/alennus)","120 päivää 120/60 €","Arkipäivätuote 6 kk 60 €","Erityisuimakortti 365 päivää 62 €","Istumahyttilisä 2 €"],terms:["Sisältää uinnin, ensimmäisen kerroksen saunat ja lukittavan pukukaapin.","68 vuotta täyttäneet ma–pe klo 11–15 maksutta; sotaveteraanit, lotat ja omaishoitajat maksutta.","Alennusryhmät: 7–17-vuotiaat, opiskelijat, työttömät, eläkeläiset, varus- ja siviilipalveluksessa olevat, vammaiset sekä tilapäistä suojelua hakeneet ja päätöksen saaneet.","Sarja- ja kausituotteisiin 4 € Helsinki liikkuu -asiakaskortti; erityisuimakortti hakemuksesta helsinkiläisille vammaisille ja pitkäaikaissairaille."]},
    {title:"Toisen kerroksen kertalippu 1.1.2027 alkaen",scope:"Erillinen 2. kerroksen lippu, sisältää myös ensimmäisen kerroksen uinnin ja saunat.",prices:["Aikuiset 22 € / 2 h","Alennusryhmät 15 € / 2 h","Lisätunti 13 €"],terms:["Sisältää lepohytin, pyyhkeen, kylpytakin, pefletin sekä höyry-, puulämmitteisen ja infrapunasaunan.","Sotaveteraanit, lotat ja omaishoitajat maksutta.","Kolmasosa lipuista kassalta ja kaksi kolmasosaa ennakkomyynnissä."]},
  ],
};
