import { isDeepStrictEqual as same } from "node:util";
import { finnishTicketTables } from "./fi-ticket-tables.mjs";
import { tampereChildPass } from "./fi-tampere-child-pass.mjs";

const url = "https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/uimahallien-ja-maauimalan-hinnasto";
const checkedAt = "2027-01-01T00:06:08.706Z";
const digest = "d254cfa3bfc49b86318f6a4631b1d4a956f4a9ef668e9fad85bfa8f234c3d789";
const evidence = [
  "Hinnasto on voimassa 1.1.2027 alkaen.",
  "Maauimalan liput käyvät vain maauimalaan.",
  "Uimahallien kausilipulla ei pääse maauimalaan.",
  "Uimahallien kausilippu, aikuiset, nuoret ja seniorit 156,85 €",
  "Uimahallien kausilippu, lapset, 4–16-vuotiaat 49,00 €",
  "Uimahallien kausilippu ja uusi ranneke, aikuiset, nuoret ja seniorit 168,20 €",
  "Uimahallien kausilippu ja uusi ranneke, lapset, 4–16-vuotiaat 60,35 €",
  "Uimahallin kertalippu ennakkoon 7,50 € Uimahallin kertalippu kassalla 9,75 €",
  "Uimahallin kertalippu ennakkoon 2,65 € Uimahallin kertalippu kassalla 3,15 €",
  "Uimahallin kertalippu ennakkoon 3,85 € Uimahallin kertalippu kassalla 5,20 €",
  "Uimahallin kertalippu kassalla 5,40 €",
  "Uimahallin päiväuinti ma–pe kello 9–15 (ei arkipyhinä) maksutta",
  "Uimahallin kertalippu muina aikoina ennakkoon 4,65 € Uimahallin kertalippu muina aikoina kassalla 6,25 €",
  "Uimahallin perhelippu 23,80 €",
  "Maauimalan kausilippu 62,40 € Maauimalan kausilippu ja uusi ranneke 73,75 €",
  "Maauimalan kertalippu ennakkoon 6,00 € Maauimalan kertalippu kassalla 7,50 €",
  "Maauimalan kertalippu ennakkoon 1,85 € Maauimalan kertalippu kassalla 2,50 €",
  "Maauimalan kertalippu ennakkoon 3,10 € Maauimalan kertalippu kassalla 3,70 €",
  "Maauimalan kertalippu ennakkoon 3,70 € Maauimalan kertalippu kassalla 4,55 €",
  "Maauimalan kertalippu kassalla 4,55 €",
  "Lapset ja nuoret, alle 18-vuotiaat touko- ja syyskuussa maksutta.",
  "Uimahalliin ja maauimalaan 18 vuotta täyttäneen aikuisen kanssa maksutta",
  "Avustaja pääsee ilman pääsymaksua uimahalliin ja maauimalaan",
  "Avustajan ikäraja uimahalleissa ja maauimalassa on 15 vuotta.",
  "Uintikeskuksen ja maauimalan altaiden yhdistelmälippu 13,15 €",
  "Uintikeskuksen ja maauimalan altaiden yhdistelmälippu 8,75 €",
  "Uintikeskuksen ja maauimalan altaiden yhdistelmälippu 7,55 €",
  "Uintikeskuksen ja maauimalan altaiden yhdistelmälippu 7,25 €",
  "Uintikeskuksen ja maauimalan altaiden yhdistelmälippu 4,40 €",
];
const current = { url, checkedAt, digest, evidence, from: "2027-01-01" };
const prices = [
  "Aikuiset 25–64 v. ennakkoon 7,50 €, kassalla 9,75 €",
  "Lapset 4–16 v. ennakkoon 2,65 €, kassalla 3,15 €",
  "Alle 4-vuotiaat 18 vuotta täyttäneen aikuisen kanssa maksutta",
  "Nuoret 17–24 v. ennakkoon 3,85 €, kassalla 5,20 €",
  "Opiskelijat kassalla 5,40 €",
  "Seniorit 65+ ennakkoon 4,65 €, kassalla 6,25 €; ma–pe klo 9–15 maksutta (ei arkipyhinä)",
  "Perhelippu la–su (1–2 aikuista ja 1–3 lasta 4–16 v.) 23,80 €",
];
const ordinaryTerms = [
  "Liput käyvät Hervannan, Pyynikin ja Tesoman uimahalleissa sekä Tampereen uintikeskuksessa, eivät maauimalassa.",
  "Perhe- ja opiskelijalippuja ei voi ostaa verkkokaupasta.",
  "Avustaja maksutta EU:n vammaiskortilla (A-merkintä) tai näkyvällä apuvälineellä; avustajan ikäraja 15 v., altailla uimataitoinen.",
  "Alle 9-vuotiaalla ja uimataidottomalla on oltava täysi-ikäinen valvoja, jolla on oma lippu.",
];
const combined = {title:"Uintikeskuksen ja maauimalan yhdistelmälippu",scope:"Molempien uintipaikkojen yhteinen kertalippu",prices:["Aikuiset 25–64 v. 13,15 €","Seniorit 65+ 8,75 €","Opiskelijat 7,55 €","Nuoret 17–24 v. 7,25 €","Lapset 4–16 v. 4,40 €"],terms:["Myynnissä uintikeskuksen kassalla. Maauimalan altaiden käyttö päättyy viimeistään uintikeskuksen sulkeutuessa; kulku vain uintikeskuksen portin kautta."]};
const bare = ({url:_url,checkedAt:_at,...row}) => row;
function indoorRows(section) {
  const local = section==="fi-hervannan-uimahalli" ? ["Hervannan kuntosalin käyttö sisältyy uintimaksuun."] : [];
  return [
    { title: "Uimahallien kertaliput 1.1.2027 alkaen", prices, terms: [...ordinaryTerms, ...local] },
    { title: "Uimahallien henkilökohtainen kausilippu", prices: [
      "Aikuiset, nuoret ja seniorit 156,85 €; uudella rannekkeella 168,20 €",
      "4–16-vuotiaat 49 €; uudella rannekkeella 60,35 €",
    ], terms: [
      "Voimassa 360 päivää ostopäivästä, yksi käynti päivässä; ostettavissa uimahallien kassoilta.",
      "Lippu käy neljässä sisäuimahallissa, ei maauimalassa. Ei siirrettävissä toiselle.",
      "Kaupungin erillisen tiedotteen 30.12.2026 mukaan lasten kausilipun ikäraja määräytyy ostohetkellä; lipun voi käyttää loppuun, vaikka täyttäisi 17 vuotta. "+tampereChildPass[0].url,
    ] },
    ...(section==="fi-tampereen-uintikeskus"?[combined]:[]),
  ];
}

// The official 2027 tariff consolidates the earlier, separately checked child
// season ticket. Retire only that exact supplement in the same scope; preserve
// any unrelated rows, reject a changed or newer official tariff/supplement.
function consolidateIndoor(section, at, old, child, updated) {
  if (!Array.isArray(section.admission)) return false;
  const prior = section.admission.filter(r=>r.url===url);
  const optionalChild = section.admission.filter(r=>r.url===child.url);
  const fresh = [...prior,...optionalChild].every(r=>Number.isFinite(Date.parse(r.checkedAt))&&Date.parse(r.checkedAt)<Date.parse(at));
  const owned = [old.offers,old.updated,old.seedOffers,updated].filter(Boolean).some(rows=>same(prior.map(bare),rows));
  if(!fresh||!prior.length||!owned||(optionalChild.length&&!same(optionalChild.map(bare),child.offers)))return false;
  const ownedRows=new Set([...prior,...optionalChild]);
  section.admission=section.admission.flatMap(row=>row===prior[0]
    ? updated.map(value=>({...structuredClone(value),url,checkedAt:at})) : ownedRows.has(row)?[]:[row]);
  return true;
}
export const tampere2027IndoorTickets = tampereChildPass.map(child => {
  const old = finnishTicketTables.find(item=>item.section===child.section);
  const updated=indoorRows(child.section);
  return {
    section: old.section, owner: old.owner, operator: old.operator, code: old.code,
    name: old.name, website: old.website, address: old.address, environment: old.environment,
    ...current, offers:old.updated??old.offers, updated,
    correctAdmission(section, at){return consolidateIndoor(section,at,old,child,updated);},
  };
});
export const tampere2027OutdoorTicket = {
  section:"fi-tampereen-maauimala",owner:"Tampereen Maauimala",operator:"Tampere",code:"837",
  name:"Tampereen Maauimala",website:"https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/tampereen-maauimala",
  address:"Joukahaisenkatu 7 B, 33540",environment:"outdoor",
  previousUrl:"https://www.tampere.fi/en/sports-and-exercise/sports-and-exercise-facilities/swimming-pools-and-outdoor-swimming-pool/entrance-fees-swimming-pools-and-outdoor-swimming-pool",
  ...current,
  offers:[{title:"Maauimalan sisäänpääsymaksut (hinnasto 1.1.2026 alkaen)",prices:[
    "Aikuiset 25–64 v. ennakkoon 6,00 €, kassalla 7,50 €",
    "Lapset 4–16 v. ennakkoon 1,85 €, kassalla 2,50 €",
    "Nuoret 17–24 v. ennakkoon 3,10 €, kassalla 3,70 €",
    "Opiskelijat 4,55 €","Seniorit 65+ ennakkoon 3,70 €, kassalla 4,55 €",
    "Alle 4-vuotiaat maksutta aikuisen seurassa","Kausilippu 62,40 €",
  ],terms:["Hinnasto voimassa 1.1.2026 alkaen; tarkista ennen kesäkautta 2027.","Alle 18-vuotiaat maksutta maauimalassa toukokuussa ja syyskuussa."]}],
  updated:[
    {title:"Maauimalan sisäänpääsymaksut 1.1.2027 alkaen",scope:"Maauimala, ei sisäuintikeskus",prices:[
      "Aikuiset 25–64 v. ennakkoon 6,00 €, kassalla 7,50 €",
      "Lapset 4–16 v. ennakkoon 1,85 €, kassalla 2,50 €",
      "Nuoret 17–24 v. ennakkoon 3,10 €, kassalla 3,70 €","Opiskelijat kassalla 4,55 €",
      "Seniorit 65+ ennakkoon 3,70 €, kassalla 4,55 €",
      "Alle 18-vuotiaat touko- ja syyskuussa maksutta",
      "Alle 4-vuotiaat 18 vuotta täyttäneen aikuisen seurassa maksutta",
    ],terms:[
      "Kertalippuja myydään maauimalan avaamisen jälkeen verkossa ja kassalla; opiskelijalippuja vain kassalla.",
      "Maauimalan liput käyvät vain maauimalaan. Sisäuintikeskukseen tarvitaan erillinen yhdistelmälippu uintikeskuksen kassalta.",
      "Avustaja maksutta EU:n vammaiskortilla (A-merkintä) tai näkyvällä apuvälineellä; ikäraja 15 v., altailla uimataitoinen.",
      "Alle 9-vuotiaalla ja uimataidottomalla on oltava täysi-ikäinen valvoja, jolla on oma lippu.",
    ]},
    {title:"Maauimalan henkilökohtainen kausilippu",scope:"Yksi maauimakausi, yksi käynti päivässä",prices:[
      "Kaikki ikäryhmät 62,40 €; uudella rannekkeella 73,75 €",
    ],terms:["Myynnissä uimahallien kassoilta ja maauimalan avaamisen jälkeen sen kassalla, ei verkkokaupassa.","Lippu ei käy sisäuimahalleissa."]},
    combined,
  ],
};

// The 2 January native article recheck (SHA256
// 13cb19968a5e41908302dcb33cdb003f788d7c294d8d687da6eadccdf9aa2e06)
// verifies that two separate products in the same tariff apply to these
// exact halls only, not the other Tampere facilities.
const product155At="2027-01-02T11:51:22.442Z";
const product155={
  "fi-hervannan-uimahalli":{
    evidence:"Hervannan uimahallissa voi vuokrata uima-asun tai pyyhkeen: Uima-asun vuokra 4,95 € Pyyhkeen vuokra 4,95 €",
    row:{title:"Uima-asun ja pyyhkeen vuokrat",scope:"Hervannan uimahalli, erilliset välinevuokrat",prices:["Uima-asun vuokra 4,95 €","Pyyhkeen vuokra 4,95 €"],terms:[]}
  },
  "fi-tampereen-uintikeskus":{
    evidence:"Tampereen uintikeskuksen kuntosali Kertalippu ennakkoon 3,00 € Kertalippu kassalta 6,00 € 10 kerran sarjalippu 30,05 € 10 kerran sarjalippu ja uusi ranneke 41,40 €",
    row:{title:"Tampereen uintikeskuksen kuntosaliliput",scope:"Erilliset kuntosaliliput, eivät uintilippuja",prices:["Kertalippu ennakkoon 3 €","Kertalippu kassalta 6 €","10 kerran sarjalippu 30,05 €","10 kerran sarjalippu uudella rannekkeella 41,40 €"],terms:[]}
  }
};
export const tampere155AdditionalProducts=tampere2027IndoorTickets.filter(item=>product155[item.section]).map(item=>{
  item.retiredAt=product155At;
  const {correctAdmission:_correct,retiredAt:_retired,...identity}=item;
  const product=product155[item.section];
  return {...identity,checkedAt:product155At,evidence:[...identity.evidence,product.evidence],
    offers:item.updated,updated:[...item.updated,product.row]};
});
