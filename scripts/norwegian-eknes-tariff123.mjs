import {isDeepStrictEqual} from "node:util";
const url="https://drammensbadet.no/eknes-svommehall/";
const singles=["Fra 18 år 143 kr","Honnør eller student 80 kr","Barn og ungdom 6–17 år 70 kr","Barn 3–5 år 40 kr","Barn 0–2 år gratis"];
const previous={url,checkedAt:"2026-12-31T23:15:24.342Z",title:"Priser",scope:"Enkeltbillett i 2027",prices:singles,terms:[]};
// Exact current operator 2027 table. Only this verified tariff may be
// rechecked when other historical pool/visitor proofs on the page differ.
export const eknesTariff123={
  sectionId:"no-eknes-svommehall",website:url,
  destination:["Eknes svømmehall","Eknes svømmehall","3301","Eknes svømmehall","Gamle Riksvei 246 B, 3055 Krokstadelva","indoor",false],
  url,checkedAt:"2027-01-01T21:36:24.736Z",until:"2027-12-30T23:00:00Z",
  digest:"02f638ab537ec93e999573d8aff3336b09b09cae7618c86c408c205e1d3d669e",
  proofs:["Priser 2027 Enkeltbillett: Voksen fra 18 år: 143 kr Honnør/Student: 80 kr Barn/ungdom 6 – 17 år: 70 kr Barn 3 – 5 år: 40 kr Små barn 0 – 2 år: GRATIS",
    "Klippekort (10 klipp): Voksen fra 18 år: 1100 kr Honnør/Student: 580 kr Barn/ungdom 6 – 17 år: 480 kr Barn 3 – 5 år: 280 kr",
    "Sesongkort (20 uker) Voksen fra 18 år: 2920 kr Honnør/Student: 1930 kr Barn/ungdom 6 – 17 år: 1680 kr Barn 3 – 5 år: 960 kr",
    "Honnørbillett fra 67 år"],
  previous,
  previousAlternatives:[{url,checkedAt:"2026-12-29T10:45:49.307Z",title:"Priser og billetter",scope:"Enkeltbillett 2026",prices:["Voksen fra 16 år 138 kr · barn 4–15 år 69 kr · barn under 4 år gratis · honnør fra 67 år 74 kr"],terms:[]}],
  offer:{title:"Priser",scope:"Enkeltbillett, 10 klipp og sesongkort i 2027",
    prices:[...singles,"10 klipp: voksen 1 100 kr · honnør/student 580 kr · barn og ungdom 6–17 år 480 kr · barn 3–5 år 280 kr",
      "Sesongkort (20 uker): voksen 2 920 kr · honnør/student 1 930 kr · barn og ungdom 6–17 år 1 680 kr · barn 3–5 år 960 kr"],
    terms:["Honnørbillett fra 67 år."]}
};
export const isEknesTariff123=rule=>isDeepStrictEqual(rule,eknesTariff123);
