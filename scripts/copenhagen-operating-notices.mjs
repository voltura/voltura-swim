import { load } from "cheerio";

const base="https://svoemkbh.kk.dk/";
const targets=new Map([
  ["dk-sundby-bad",{name:"Sundby Bad",path:"sundby-bad",address:"Sundbyvestervej 50, 2300 København S",sections:1}],
  ["dk-oebro-hallen",{name:"Øbro-Hallen",path:"oebro-hallen",address:"Gunnar Nu Hansens Plads 3, 2100 København Ø",sections:2}]
]);
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const reviewed="2026-12-31";
const closedText="Sundby Bad er lukket grundet skadedyr. Operatøren har endnu ikke oplyst en genåbningsdato.";
const babyText="Babybassinet er desværre ude af drift.";
const bookedBabyPool=base+"svoemmeanlaeg/svoemmehaller/oebro-hallen/babybassin";
const towerText="5 og 10 m springtårnet er lukket, mens det afventer sikkerhedsgodkendelse. Meddelelsen omfatter ikke 1- og 3 m-vipperne.";
const oldTower="1 og 3m vipper, (5 og 10m springtårn lukket pga. afventende sikkerhedsgodkendelse)";
const hidden="[hidden],[inert],[aria-hidden=true i],s,del,strike,template";
const plain=value=>value.replace(/\s+/gu," ").trim();
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const visible=($,node)=>!$(node).closest(hidden).length&&!$(node).parents().addBack().filter("[style]").toArray().some(el=>
  /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(el).attr("style")));
function need(ok,why){if(!ok)throw Error("Copenhagen operating notice needs review: "+why);}
export function readCopenhagenOperatingNotice(html,source,facility,section) {
  const t=targets.get(facility.id);
  if(!t)return;
  const stamp=Date.parse(source?.checkedAt),today=Number.isFinite(stamp)?local.format(new Date(stamp)):"";
  if(today<reviewed)return; // historic captures did not include this operating-notice edition.
  const english=base+"swimming-facilities/swimming-centres/"+t.path;
  const danish=base+"svoemmeanlaeg/svoemmehaller/"+t.path;
  need(facility.name===t.name&&facility.operator==="Københavns Kommune"&&facility.municipalityCode==="101"&&
    facility.sections.length===t.sections&&facility.sections[0]===section&&section.id===facility.id&&section.name===t.name&&
    section.address===t.address&&section.environment==="indoor"&&section.website===english&&[english,danish].includes(source.url),"wrong destination");
  const $=load(html);
  need($("title").length===1&&plain($("title").text())===t.name+" | SvømKBH"&&$("main h1").length===1&&
    plain($("main h1").text())===t.name&&visible($,$("main h1")[0])&&$("link[rel=canonical]").length===1&&
    $("link[rel=canonical]").attr("href")===danish&&!$("meta[http-equiv=refresh i],[role=alert]").length,"wrong municipal article");
  const headings=$("main h2").filter((_,e)=>plain($(e).text())==="Driftsinfo");
  need(headings.length===1&&visible($,headings[0]),"missing visible Driftsinfo");
  const block=headings.next("div.field--name-text");
  need(block.length===1&&visible($,block[0])&&block.children().toArray().every(n=>$(n).is("p")&&visible($,n)),"changed operating notice block");
  const lines=block.children("p").toArray().map(n=>plain($(n).text()));
  const normal=same(lines,["Normal drift"]);
  if(facility.id==="dk-sundby-bad") {
    const closure=same(lines,["Sundby bad er lukket grundet skadedyr",
      "Vi kender endnu ikke længden på lukningen. Vi opdaterer hjemmesiden når vi har nyt.",
      "Vi henviser til den netop åbnede Ørestad Svømmehal"]);
    need(closure||normal,"Sundby closure or explicit normal operation changed");
    return {venue:facility.id,source,today,closed:closure};
  }
  const babyClosed=same(lines,[babyText]);
  need(babyClosed||normal,"Øbro status changed");
  const f=$("main h2,main h3").filter((_,e)=>plain($(e).text())==="Faciliteter"),list=f.next("ul");
  need(f.length===1&&visible($,f[0])&&list.length===1&&visible($,list[0]),"missing visible facilities list");
  const tower=list.children("li").toArray().filter(e=>plain($(e).text())===oldTower&&visible($,e));
  need(tower.length<=1,"ambiguous spring tower notice");
  return {venue:facility.id,source,today,babyClosed,towerClosed:tower.length===1};
}
const managed=(n,text,status)=>n?.url===status.source.url&&n.text===text&&n.ongoing===true;
function ownNotice(status,text,existing,extras={}) {
  return {url:status.source.url,from:existing?.from??status.today,ongoing:true,text,...extras};
}
export function applyCopenhagenOperatingNotice(section,status,confirmedHours=false) {
  if(!status)return;
  // A stale publisher run must not undo newer independently verified status.
  if(section.sources.status?.checkedAt&&Date.parse(section.sources.status.checkedAt)>Date.parse(status.source.checkedAt))return;
  if(status.venue==="dk-sundby-bad"){
    const owned=managed(section.closure,closedText,status);
    if(status.closed){
      need(!section.closure||owned,"independent Sundby closure");
      section.closure=ownNotice(status,closedText,owned?section.closure:undefined);
      section.sources={...section.sources,status:status.source};
    }else if(owned&&confirmedHours){
      // Only a positively verified municipal "Normal drift" and a usable
      // current-week table can retire this specific managed closure.
      delete section.closure;
      section.sources={...section.sources,status:status.source};
    }
    return;
  }
  const original=section.notices??[];
  const baby=original.find(n=>managed(n,babyText,status));
  const tower=original.find(n=>managed(n,towerText,status));
  const keep=original.filter(n=>!managed(n,babyText,status)&&!managed(n,towerText,status));
  if(status.babyClosed){
    // The verified self-service babyswimming offering refers to the
    // separately booked baby pool, which is currently unavailable. Do not
    // erase that standing evidence or infer a closure of ordinary pools.
    // A separately verified programme must not be masked by this one
    // pool outage, even if it is in the same catalogue section.
    const fact=section.amenities.babysim;
    const independent=fact?.available===true&&fact.source?.url&&fact.source.url!==bookedBabyPool&&
      (!fact.validTo||status.today<=fact.validTo);
    keep.push(ownNotice(status,babyText,baby,independent?{}:{unavailableAmenities:["babysim"]}));
  }
  else if(baby&&!confirmedHours)keep.push(baby);
  // A removed facilities note is not proof of a safety approval.
  // Never infer that the 5/10 m tower reopened from an absent sentence.
  if(status.towerClosed)keep.push(ownNotice(status,towerText,tower,{unavailableAmenities:["divingTower"]}));
  else if(tower)keep.push(tower);
  section.notices=keep;
  section.sources={...section.sources,status:status.source};
}
