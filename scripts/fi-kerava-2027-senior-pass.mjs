const website="https://www.kerava.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/";
const url="https://www.kerava.fi/liikunta-ja-ulkoilu/yli-70-vuotiaiden-liikuntaetu-keravan-uimahalliin-ja-kuntosaleille-saa-jatkoa/";
const publicPrices=["Uinti, aikuiset 6,80 €","Alennusryhmät 3,40 €","Aamu-uinti (ma, ke, to, pe klo 6–8) 4,70 €",
 "Perhelippu uinti (1–2 aikuista ja 1–3 lasta) 15,60 €","Kuntosali (sisältää uinnin) aikuiset 7,80 €, alennusryhmät 4,20 €",
 "Uinti 10x aikuiset 61,40 €, alennusryhmät 29 €"];
const baseTerms=["Alennusryhmät: lapset 7–17 vuotta, eläkeläiset, opiskelijat, erityisryhmät, varusmiehet, työttömät.",
 "Alle 7-vuotiaat veloituksetta aikuisen seurassa.","Kymmenen kerran uintirannekkeet käyvät Keravan, Tuusulan ja Järvenpään uimahalleissa."];
const publicOffer={title:"Kertakäynti",prices:publicPrices,terms:baseTerms};
const renewedPublicOffer={...publicOffer,terms:[...baseTerms,"Sarjarannekkeen ja vuosikortin oston yhteydessä veloitetaan 8,30 €:n rannekemaksu."]};

// A new, dated resident benefit is distinct from the ordinary public tariff.
// Its free visits must not be re-dated or generalized to all customers, nor
// published before the municipality's starting date of January 2, 2027.
export const keravaSenior2027Pass={
 section:"fi-keravan-uimahalli",owner:"Keravan uimahalli",operator:"Keravan kaupunki",code:"245",
 name:"Keravan uimahalli",website,address:"Tuusulantie 45, 04200 Kerava",environment:"indoor",url,
 checkedAt:"2027-01-01T00:47:08.425Z",from:"2027-01-02",through:"2027-12-31",
 digest:"b0155d9c0cd7e68343c46bae93cd84d80dd1e67661ee4d45fb42793d4db97e7a",
 evidence:[
  "17.12.2026",
  "Ranneke oikeuttaa 12 uinti- ja kuntosaliharjoittelukertaan Keravan uimahallissa. Etua jatketaan vuonna 2027.",
  "Ranneke myönnetään vuoden 2027 aikana 70-vuotta täyttäville, tai sitä vanhemmille, eli vuonna 1957 ja sitä aiemmin syntyneille keravalaisille. Saat edun käyttöösi uimahallin kassalta 2.1.2027 alkaen.",
  "Ranneke on henkilökohtainen ja sen voi lunastaa kerran vuodessa. Rannekkeen haltijan kotipaikkakunnan tulee olla Kerava.",
  "Mikäli sinulla ei ole ranneketta, saat sen maksutta kassalta.",
 ],
 supplementalAdmission:{url:website,offers:[renewedPublicOffer]},
 alternateSupplementalAdmissions:[{url:website,offers:[publicOffer]}],
 offers:[{
  title:"Keravalaisten 70 vuotta täyttäneiden liikuntaetu 2027",
  scope:"Vain Keravalla asuvat vuonna 1957 tai aiemmin syntyneet, 2.1.2027 alkaen.",
  prices:["12 uinti- ja kuntosalikäyntiä maksutta Keravan uimahallissa"],
  terms:["Henkilökohtainen, lunastetaan kerran vuonna 2027 uimahallin kassalta henkilöllisyystodistusta vastaan.",
    "Käynnit ladataan aiemmalle rannekkeelle; jos ranneketta ei ole, sen saa maksutta.",
    "Ei yleinen maksuton sisäänpääsy eikä etu muiden kuntien uimahalleissa."],
 }],
};
