import {createHash} from "node:crypto";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const url="https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/";
const checkedAt="2026-12-31T15:51:00Z";
const summerScope="Kaupungin julkaisema kesä–elokuun yleisövuorojen hinnasto";
const nextSeason="Sauna ei ole tässä hinnassa avoinna ympäri vuoden. Tarkista ensi kesän yleisövuorot ja hinnat kaupungin sivulta.";
const records=[
  {id:"fi-lillonkarin-rantasauna-rauma",name:"Lillonkarin rantasauna",operator:"Rauman kaupunki",address:"Lillonkarintie 57 A, 26910 Unaja",
    start:"Lillonkarin rantasauna sijaitsee",next:"Mantereenpään rantasauna",digest:"6a28e7d88ef94c423651d03e2fa7d27736c4e07ffb6d4f98900661654235eb5a",
    old:{title:"Yleisövuorot",prices:["Maksuton"],terms:["Yleisövuorot kesä–elokuussa tiistaisin ja torstaisin klo 18–21 ja sunnuntaisin klo 16–20.","Recheck before summer 2027 season."]},
    terms:["Yleisövuorot kesä–elokuussa tiistaisin ja torstaisin klo 18–21 ja sunnuntaisin klo 16–20."]},
  {id:"fi-noitajarven-rantasauna-rauma",name:"Noitajärven rantasauna",operator:"",address:"Noitajärventie 80, Vermuntila",
    start:"Noitajärven rantasauna sijaitsee",next:"Pitkäjärven rantasauna",digest:"6384d82963c46cf72f08e75405f849c6d55eec9339a6e78d85b5fde86cf6fc44",
    old:{title:"Yleisövuorot kesä–elokuussa",prices:["Kertamaksu 2 €","Alle 10-vuotiaat ilmaiseksi","Aikuisen passi 30 €","Perhepassi 40 €"],terms:["Yleisövuorot kesä–elokuussa ti ja to klo 18–21, su klo 14–18.","Käteismaksu."]},
    terms:["Yleisövuorot kesä–elokuussa ti ja to klo 18–21, su klo 14–18.","Käteismaksu. Ranta ja sauna voivat olla yksityisvuokralla muina päivinä."]},
  {id:"fi-pitkajarven-rantasauna-rauma",name:"Pitkäjärven rantasauna",operator:"",address:"Kuusmontie 13, Vasarainen",
    start:"Pitkäjärven rantasauna sijaitsee",next:"Tenhonperän rantasauna",digest:"aec12ef9fb4f6cacb112e931ad108820fcdba648d191403d78a236f3369f68fb",
    old:{title:"Yleisövuorot kesä–elokuussa",prices:["Maksuton"],terms:["Yleisövuorot kesä–elokuussa ti ja to klo 18–20.30, su klo 14–18."]},
    terms:["Yleisövuorot kesä–elokuussa ti ja to klo 18–20.30, su klo 14–18.","Uimaranta ei ole yleisessä käytössä yksityisvarauksen aikana."]},
  {id:"fi-tenhonperan-rantasauna-rauma",name:"Tenhonperän rantasauna",operator:"",address:"Santperäntie 88, Rauma",
    start:"Tenhonperän rantasauna sijaitsee",next:null,digest:"6eee79905ce49a6cce6c02a4371d21314e74df6c3446da37826c4bc8f37f2e81",
    old:{title:"Yleisövuorot kesä–elokuussa",prices:["Yleisövuoro maksuton"],terms:["Yleisövuorot kesä–elokuussa ti ja to 18–20.30, su 16–18.30. Tarkista ennen kesäkautta 2027."]},
    terms:["Yleisövuorot kesä–elokuussa ti ja to klo 18–20.30, su klo 16–18.30."]},
];
export function raumaSummerSaunaProof(html,id){
  const n=records.find(r=>r.id===id);
  if(!n)return false;
  const p=nordicPageFingerprint(html,url);
  if(p.canonical!==url||p.title!=="Uimapaikat ja rantasaunat - Rauman kaupunki"||!p.headings.includes("Uimapaikat ja rantasaunat")||
      !p.text.includes("Kaupungilla on seitsemän rantasaunaa, joissa on yleisövuoroja kesä-elokuussa. Poikkeuksena Lapin rantasauna, joka on auki läpi vuoden."))return false;
  const i=p.text.indexOf(n.start);
  if(i<0||p.text.indexOf(n.start,i+1)!==-1)return false;
  const end=n.next?p.text.indexOf(n.next,i+n.start.length):p.text.length;
  if(end<=i)return false;
  return createHash("sha256").update(p.text.slice(i,end).trim()).digest("hex")===n.digest;
}
// Renew the actual current published generic summer price without claiming
// that the coming year's season dates or today's opening are confirmed.
export const raumaSummerSaunaTickets=records.map(n=>({
  section:n.id,owner:n.name,name:n.name,operator:n.operator,code:"684",website:url,address:n.address,environment:"indoor",
  url,checkedAt,offers:[n.old],verify:html=>raumaSummerSaunaProof(html,n.id),
  updated:[{title:"Yleisövuorot kesä–elokuussa",scope:summerScope,prices:n.old.prices,terms:[...n.terms,nextSeason]}],
}));
