import {load} from "cheerio";
import {saunaHours} from "./fi-sauna-hours.mjs";
const normalize=text=>text.replace(/\s+/gu," ").trim();
const controls=new Set(["Sulje näkymä","Henkilö Vähennä","Henkilö Määrä","Henkilö Lisää","Edellinen kuukausi","Avaa kalenteri","Seuraava kuukausi"]);
const month=/^(?:tammi|helmi|maalis|huhti|touko|kesä|heinä|elo|syys|loka|marras|joulu)kuu 20\d{2}$/u;
// Eräluvat sells a fee rather than exclusive timed access. Its moving
// calendar is purchase UI, not sauna opening evidence. Remove ONLY an
// exact, structurally verified calendar containing date labels and controls;
// a new text notice, date-specific status or changed UI fails closed.
export function normalizeWildernessCalendar(html){
  const $=load(html),calendar=$(".css-1e49h6i");
  if(calendar.length!==1||calendar.children(".css-y9kqut").length!==1||
      calendar.children(".css-12kpgdm").length!==1||
      calendar.find("[title],[alt],[role=alert],[role=status],.notice,.alert").length)
    throw Error("Eräluvat fee calendar changed");
  const headings=calendar.find("h2").toArray().map(e=>normalize($(e).text()));
  const grid=calendar.children(".css-12kpgdm");
  const weeks=grid.find("h3").toArray().map(e=>normalize($(e).text()));
  const days=grid.find("h4").toArray().map(e=>normalize($(e).text()));
  const labels=new Set(calendar.find("[aria-label]").toArray().map(e=>$(e).attr("aria-label")));
  if(headings.length!==2||headings[0]!=="Valitse lupien määrä"||!month.test(headings[1])||
      weeks.length<1||weeks.length>54||weeks.length!==calendar.find("h3").length||
      days.length<1||days.length>371||days.length!==calendar.find("h4").length||
      !weeks.every(t=>/^Viikko (?:[1-9]|[1-4]\d|5[0-3])(?: \(20\d{2}\))?$/u.test(t))||
      !days.every(t=>/^(?:ma|ti|ke|to|pe|la|su) (?:[1-9]|[12]\d|3[01])\.(?:[1-9]|1[0-2])\.$/u.test(t))||
      labels.size!==controls.size||![...labels].every(t=>controls.has(t)))
    throw Error("Eräluvat fee-calendar labels changed");
  const residue=calendar.clone();residue.find("style,script,noscript,svg,h2,h3,h4").remove();
  if(normalize(residue.text())!=="Henkilö") throw Error("Eräluvat fee calendar contains a new notice");
  calendar.replaceWith("<section>Vahvistettu saunamaksun kalenteri</section>");
  return $.html();
}
const specs=[
  {id:"fi-hannukuru-sauna-enontekio",name:"Hannukuru Sauna",code:"047",environment:"indoor",
    url:"https://www.eraluvat.fi/kohteet/hannukurun-saunamaksu-1219/tuotteet/sauna-61",
    proof:"3581a775cebc1a0aec429a7d57d248e8e0ae0576ed2c5d92438101c213c4d1f5",
    prior:"7e05635d17f5a0469857c488be7daf5352a5ce7b0b1ba2a303ea1b5c535808ed",
    notes:["Metsähallituksen maksullinen avoin omatoimisauna, aina avoinna. Tunnin sekavuoro alkaa klo 12, sitä seuraa naisten ja sitten miesten vuoro; kolmen tunnin sykli ja tarkemmat seinäohjeet. Ei yksityisvarauksia. Saunaa ja pesuvettä lämmitetään itse puilla. Ei juoksevaa vettä eikä sähköä. Kohde ei ole saavutettavissa kelirikkoaikana; tarkista vaativan retkireitin olosuhteet. Veden aukioloa ei ole vahvistettu."]},
  {id:"fi-valvatin-sauna-perho",name:"Valvatin sauna",code:"584",environment:"mixed",
    url:"https://www.eraluvat.fi/kohteet/valvatin-saunamaksu-1284/tuotteet/sauna-61",
    proof:"10fc5110318d252fb71f597f22569953d1940056a42f252f530c09558e98f8f4",
    prior:"81b286e9437ef2c095523b6c5b83294c7acaeb8646b608e5b6feef60462e269c",
    notes:["Metsähallituksen maksullinen avoin omatoimisauna, aina avoinna. Yhteiskäytössä; sesonkina sovi vuoroista muiden kanssa. Ei yksityisvarausta. Sauna ja pesuvesi lämmitetään itse puilla; pesuvesi porakaivosta, ei juoksevaa vettä eikä sähköä. Ei vahvistettua uintimahdollisuutta."]},
];
export function wildernessSaunaPool(spec,proof=spec.proof){
  const base=saunaHours({...spec,proof,through:"2027-01-31",
    sessions:[{label:"Avoin omatoimisauna (saunamaksu)",times:"0-24 0-24 0-24 0-24 0-24 0-24 0-24",notes:spec.notes}],
    normal:["2026-12-31","2027-01-01","2027-01-06"]});
  return {...base,parse(html,source,key){return base.parse(normalizeWildernessCalendar(html),source,key);}};
}
export const wildernessSaunaSpecs=specs;
export const wildernessSaunaPools=specs.map(spec=>wildernessSaunaPool(spec));
