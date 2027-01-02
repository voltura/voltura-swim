// Current direct owner articles observed Jan 2. Jessheim's ordinary prices
// changed (also checked in the owner's public English price table). Molde's
// day ticket values are unchanged; only the dated receipt is renewed. No
// claim that an undated web table is an adopted year-long municipal tariff.
const jessheimUrl="https://www.jessheimbadet.no/priser/";
const moldeUrl="https://www.moldebadet.no/priser/";
export const jessheimTariffObserved140="2027-01-02T04:59:23.993Z";
export const moldeTariffObserved140="2027-01-02T04:59:01.248Z";
const jessheimPrior={url:jessheimUrl,checkedAt:"2027-01-01T06:46:00.637Z",title:"Priser",scope:"Enkeltbillett",
  prices:["Hverdager 155 kr for voksne, 110 kr for barn 3–17 år og gratis for barn 0–2 år","Helg og helligdager 185 kr for voksne, 120 kr for barn 3–17 år og 75 kr for barn 0–2 år"],
  terms:["På hverdager kl. 10–14 utenom ferier og helligdager er prisen 130 kr for voksne og 95 kr for barn 3–17 år."]};
const moldePrior={url:moldeUrl,checkedAt:"2027-01-01T07:16:06.701Z",title:"Priser",scope:"Dagsbillett med én inngang og én utgang",
  prices:["Voksen 227 kr","Barn 10–17 år, honnør eller student 200 kr","Barn 3–9 år 180 kr","Barn 0–2 år 93 kr","Morgensvømming 170 kr","Familie på fire med én eller to foresatte og barn under 18 år 670 kr"],
  terms:["Barn under 10 år må ha med en svømmedyktig og badende voksen over 18 år.","Alle må opp av vannet 30 minutter før stenging."]};
const moldeSeed={url:moldeUrl,checkedAt:"2026-12-12T11:48:54.061Z",title:"Priser og billetter",scope:"Dagsbillett · én inngang og én utgang",
  prices:["Voksen 227 kr · 10–17 år, honnør og student 200 kr","Barn 3–9 år 180 kr · 0–2 år 93 kr · morgensvømming 170 kr","Familie på fire med én eller to foresatte og barn under 18 år 670 kr"],
  terms:["Barn under 10 år må ha med en svømmedyktig og badende voksen over 18 år. Alle skal opp av vannet 30 minutter før stenging."]};
export const jessheimCurrentTariff140={
  sectionId:"no-jessheimbadet",website:"https://www.jessheimbadet.no/",url:jessheimUrl,checkedAt:jessheimTariffObserved140,
  until:"2027-03-31T22:00:00Z",destination:["Jessheimbadet","Jessheimbadet","3209","Jessheimbadet","Aktivitetsveien 11, 2050 Jessheim","indoor",false],
  digest:"efac4ad8f001032f890f8d4bc9b6b8da46133123133f01cc806bdc1caae6f0cf",
  // English operator article https://www.jessheimbadet.no/en/prices/
  // 04:59:23.774Z reviewed digest e3837ad9d1fa9844744a92f23d7161792e33732fbd4cbe21d6ada9af0bc262ee independently corroborates the exact table.
  proofs:["Enkeltbilletter Hverdager Formiddagspris (man-fre)* Helg og helligdager Ledsager** Småbarn (0-2 år) Gratis Gratis Gratis - Barn (3-17 år) 75 75 120 Gratis Honnør/Student 135 - - Gratis Voksen 160 135 195 Gratis",
    "Formiddagspris er fra 06-14 på hverdager. (Unntatt ferie og helligdager)","Familiebilletter Helg og helligdager 1 voksen + 2 barn 395 2 voksne + 1 barn 455 2 voksne + 2 barn 540 + 1 barn 95",
    "Andre billetter Tilskuerbillett** Dusj og Badstue* Småbarn (0-2 år) - - Barn (3-17 år) 95 - Honnør/Student 95 - Voksen 95 135 Familie 95 -",
    "Klippekort 12 klipp 25 klipp Småbarn (0-2 år) - - Barn (3-17 år) 700 1250 Honnør/Student - 2500 Voksen 1650 3300 Familie - -",
    "Periodebilletter Månedlig (30 dager) Årlig Småbarn (0-2 år) - - Barn (3-17 år) 480 1875 Honnør/Student 550 4000 Voksen 650 5200 1 voksen + 2 barn 1580 9875 2 voksne + 1 barn 1820 11375 2 voksne + 2 barn 2160 13500 + 1 barn 340 -"],
  previous:jessheimPrior,previousAlternatives:[{...jessheimPrior,checkedAt:"2026-12-30T04:58:13.982Z"}],
  offer:{title:"Gjeldende priser",scope:"Enkeltbading, helgefamilie, klippe-/periodekort og separate billetter uten bassengadgang",
    prices:["Hverdager: voksen 160 kr · barn 3–17 år 75 kr · honnør/student 135 kr",
      "Formiddagspris på hverdager kl. 06–14: voksen 135 kr · barn 3–17 år 75 kr (ikke ferie/helligdager)",
      "Helg/helligdager: voksen 195 kr · barn 3–17 år 120 kr · barn 0–2 år gratis alle dager",
      "Familie helg/helligdager: 1 voksen + 2 barn 395 kr · 2 voksne + 1 barn 455 kr · 2 voksne + 2 barn 540 kr · +1 barn 95 kr",
      "Separat tilskuerbillett uten bassengadgang: 95 kr · voksen dusj og badstue uten bassengadgang: 135 kr",
      "12/25 klipp: barn 700/1 250 kr · voksen 1 650/3 300 kr · honnør/student, 25 klipp 2 500 kr",
      "Måneds-/årskort: barn 480/1 875 kr · honnør/student 550/4 000 kr · voksen 650/5 200 kr",
      "Familiens måneds-/årskort: 1 voksen + 2 barn 1 580/9 875 kr · 2 voksne + 1 barn 1 820/11 375 kr · 2 voksne + 2 barn 2 160/13 500 kr · ekstra barn måned 340 kr"],
    terms:["Gyldig ledsagerbevis ved hvert besøk: ledsager har gratis adgang, ikke personen som innehar ledsagerbeviset. Honnør/studentpris utenom hverdager er ikke oppgitt.",
      "Familieprisene i tabellen for enkeltbesøk er bare oppgitt for helg/helligdager.",
      "Tilskuerbilletten gir tilgang til garderobe og kaféområde; dusj/badstuebilletten gir tilgang til garderobe, dusj og badstue. Ingen av disse gir adgang til basseng.",
      "Klippekort er personlige og gyldige i 2 år. Periodebilletter er personlige, månedskort 30 dager og årskort 365 dager fra kjøpsdato. Obligatorisk gjenbrukbart armbånd 100 kr til periodebillett.",
      "Klippekortdelen har fortsatt en eldre fotnote om 10–14; enkeltbillettabellen oppgir uttrykkelig formiddagspris kl. 06–14. Avklar eventuelle særvilkår for klippekort med badet."]}
};
const moldeOffer={title:moldePrior.title,scope:moldePrior.scope,prices:moldePrior.prices,terms:moldePrior.terms};
export const moldeCurrentTariff140={
  sectionId:"no-moldebadet",website:"https://www.moldebadet.no/",url:moldeUrl,checkedAt:moldeTariffObserved140,
  until:"2027-03-31T22:00:00Z",destination:["Moldebadet","Moldebadet","1506","Moldebadet","Gideonvegen 1, 6412 Molde","indoor",false],
  digest:"23a7fd9cebcc75fc94c83551b256e64c579779218f2998b74309bdff10e6579c",
  proofs:["En dagsbillett gir adgang til én inngang og én utgang i løpet av dagen.","Barn 0-2 år 93 Barn 3-9 år 180 Barn 10-17 år/ honnør / student 200 Voksen 227 Gjest som ikke bader 76 Morgensvømming 170 Ledsager 18+ 0 Familiebillett* 670 kr","1 eller 2 foresatte, og 2 eller 3 barn under 18 år","Barn under 10 år har kun adgang med svømmedyktig og badende voksen over 18 år.","Alle badende må være oppe av bassenget 30 minutter før stengetid."],
  previous:moldePrior,previousAlternatives:[{...moldePrior,checkedAt:"2026-12-30T04:22:20.895Z"},moldeSeed,{...moldeSeed,checkedAt:"2026-12-17T03:16:10.306Z"}],
  offer:moldeOffer
};
export function matchesJessheimVisitorEdition140(rule,digest,checkedAt){
  return rule.sectionId==="no-jessheimbadet"&&rule.url===jessheimUrl&&!rule.offer&&
    rule.digest==="3d17f88ec217a5b3474e981dce24d3e662a42042d0cf3e3a7022fa54991b9d9a"&&
    rule.note==="Vis gyldig ledsagerbevis ved hvert besøk. Ledsageren får gratis inngang."&&
    digest===jessheimCurrentTariff140.digest&&Date.parse(checkedAt)>=Date.parse(jessheimTariffObserved140);
}
