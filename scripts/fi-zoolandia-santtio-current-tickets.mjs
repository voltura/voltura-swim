const zooUrl="https://zoolandia.fi/savusauna/";
const santtioUrl="https://www.suomi.fi/services/servicepoint/santtion-talviuintipaikka-city-of-uusikaupunki/7a28e8e5-da27-42a5-a506-e2ff682e43c8";
// Two current exact sources re-confirm previous independently owned offers.
// The Santtio cutoff is a conservative winter-season review date, not a
// statement about summer access. Neither offer updates hours or facilities.
export const winterCurrentTickets=[
  {
    section:"fi-zoolandian-savusauna-lieto",owner:"Zoolandian savusauna ja lankkusauna",operator:"Eläinmaa Zoolandia Oy",code:"423",
    name:"Zoolandian savusauna ja lankkusauna",website:zooUrl,address:"Eläintarhantie 51, 21360 Lieto as.",environment:"mixed",url:zooUrl,
    checkedAt:"2027-01-01T14:20:56.581Z",digest:"b69dfd45882aaecaaf4772a10f03532566a4e0f33bd614109b8242d9e9b24843",
    evidence:["Savusaunan yleisövuorot: Talviuintikausi 4.11.2026-25.3.2027 keskiviikkoisin ja torstaisin kello 17-21","Hinnat Aikuinen 16,50€ Lapsi 10,50€ ( 3-12v. )"],
    offers:[{title:"Talviuinti ja yleinen sauna",prices:["Aikuinen 16,50 €","Lapsi 3–12 v 10,50 €"],terms:[]}],
    through:"2027-03-25",
    matchesExactSection:s=>s.sources?.facts?.url===zooUrl&&s.location==null&&s.reservationOnly==null&&s.closure==null,
  },
  {
    section:"fi-santtion-talviuintipaikka-uusikaupunki",owner:"Santtion talviuintipaikka",operator:"Uudenkaupungin kaupunki",code:"895",
    name:"Santtion talviuintipaikka",website:"https://uudenkaupunginvesi.fi/fi/kohteet/santtion-laiturin-avanto",address:"Kalalokkikuja 14, 23500 Uusikaupunki",environment:"outdoor",url:santtioUrl,
    checkedAt:"2027-01-01T14:22:37.508Z",digest:"5256a2a416d0d40239a723dc21d6f4ad5b30a57df407c80e49fbad33505c177d",
    evidence:["Santtio winter swimming spot offers the opportunity for cold water swimming in natural waters during the winter season.","The winter swimming spot is free of charge for everyone and does not require a separate reservation.","Kalalokkikuja 14 23500 Uusikaupunki","Text edited by: City of Uusikaupunki Updated: 15/12/2026"],
    offers:[{title:"Talviuinti",prices:["Maksuton"],terms:["Ei ennakkovarausta."]}],
    through:"2027-04-16",
    matchesExactSection:s=>s.sources?.facts?.url==="https://api.lipas.fi/v2/sports-sites/612386"&&s.reservationOnly==null&&s.closure==null&&
      s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-[60.80919832012793,21.394659247908407][i])<0.000001),
  },
];
