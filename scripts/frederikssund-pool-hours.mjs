
import {createHash} from "node:crypto";
import {load} from "cheerio";

const url = "https://idraet.frederikssund.dk/Svoemmehaller/Aabningstider";
const holidayUrl = "https://idraet.frederikssund.dk/Svoemmehaller/Saerlige-aabningstider";
const from = "2026-12-11", until = "2027-01-10";
const clock = new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const ordinaryTitle = "Åbningstider sæson 2026/27";
const holidayTitle = "Svømmehallernes særlige åbningstider i juleferien, uge 52 og 53, 2026";
const mainWeek = [
  [[360,480],[720,900]],[[360,480],[960,1260]],[[360,480],[720,900]],
  [[360,480],[960,1260]],[[360,480],[720,1140]],[[480,900]],[[480,900]],
];
const secondWeek = [[[360,480],[900,1200]],[],[[360,720],[900,1200]],[],[[360,480]],[[450,750]],[[480,810]]];
const names = ["Frederikssund svømmehal","Slangerup Svømmehal"];
const ids = ["dk-frederikssund-svoemmehal","dk-slangerup-svoemmehal"];
const namePatterns = [/frederikssund\s+svømmehal/iu,/slangerup\s+svømmehal/iu];
const ordinaryProofs = ["4b39478f25633a82e4d4a54b4659d6fc6605cacab749c057d05cf8042ceddc7b","8e54620eaa1da89e455d557a69f8028880e19b8d06a117071d2fe7cac3f23d7a"];
const holidayProofs = ["18f0dc03911762463644f8790b78da848fbfe0cd5091460950773c568550e571","f7aca94f504f0230f74fea7412cfc20f890abd1a05faac95a9879fdc21dfcd84"];
const visible = "template,script,style,noscript,[hidden],[aria-hidden=true i],[style*='display:none' i],[style*='display: none' i]";
const semantic = "h1,h2,h3,h4,h5,h6,p,li,caption,th,td,br";
const clean = v => v.replace(/\s+/gu," ").trim();
const fail = part => { throw Error("Frederikssund public swim "+part+" changed; re-review"); };
const hash = value => createHash("sha256").update(clean(value)).digest("hex");

const projection = ($,nodes) => nodes.map(node=>{
  const clone=$(node).clone();
  clone.find(semantic).each((_, n)=>{$(n).prepend(" \u241e ").append(" \u241e ");});
  return node.name+" "+clean(clone.text());
}).join(" \u241f ");

function scopes(html,title) {
  const $=load(html??""); $(visible).remove();
  const main=$("main"), head=main.find("h1"), content=head.parent();
  if (main.length!==1 || head.length!==1 || clean(head.text())!==title || content.parent().get(0)!==main.get(0)) fail("page identity or edition");
  const children=content.children().toArray();
  const residual=clean(main.clone().children().remove().end().text()+" "+content.clone().children().remove().end().text());
  if(residual) fail("unwrapped notice");
  return {$,main,content,children,text:node=>clean($(node).text())};
}

function siblingOnly(text,index){
  return namePatterns[1-index].test(text)&&!namePatterns[index].test(text);
}

export function frederikssundEdition(html,index,holiday=false) {
  const {$,main,content,children,text}=scopes(html,holiday?holidayTitle:ordinaryTitle);
  const scopedCommon=node=> !$(node).is("aside,article,section,div,[role=alert]") || !siblingOnly(text(node),index);
  const external=main.children().toArray().filter(node=>node!==content.get(0)&&scopedCommon(node));
  // The municipal layout can render an operational alert alongside main.
  // Limit this to direct, explicit notice siblings in main's own container;
  // navigation, headers, and broad body-level content are not this schedule.
  const adjacent=main.siblings("aside,[role=alert],.notice-banner,.alert-banner").not("nav,[role=navigation]")
    .toArray().filter(node=>text(node)&&scopedCommon(node));
  external.push(...adjacent);
  if(!holiday) {
    const labels=[...names.map(n=>n+" (fra 10. august 2026)"),"Ferier og helligdage"];
    const [first,second,tail]=labels.map(label=>{
      const match=children.flatMap((node,i)=>node.name==="h2"&&text(node)===label?[i]:[]);
      if(match.length!==1) fail("venue boundaries");
      return match[0];
    });
    if(!(first<second&&second<tail))fail("venue order");
    const slices=[children.slice(first,second),children.slice(second,tail)];
    if(slices[1-index].slice(1).some(node=>namePatterns[index].test(text(node))))fail("cross-venue notice");
    // All reviewed common material stays bound. Explicit notices naming only
    // the other hall can be ignored in a sibling's separate main wrapper.
    return hash(projection($,[...children.slice(0,first),...slices[index],...children.slice(tail).filter(scopedCommon),...external]));
  }
  const tables=content.children("table");
  if(tables.length!==1)fail("holiday table");
  const rows=tables.find("tr").toArray();
  const positions=names.map(name=>{
    const matches=rows.flatMap((r,i)=>{
      const h=$(r).children("th").toArray();
      return h.length===2&&text(h[0])==="Dato"&&text(h[1])===name?[i]:[];
    });
    if(matches.length!==1)fail("holiday venue boundaries");
    return matches[0];
  });
  const [first,second]=positions;
  if(first!==0||second<=first||tables.find("table").length)fail("holiday venue order");
  const sections=[rows.slice(first,second),rows.slice(second)];
  if(sections[1-index].slice(1).some(node=>namePatterns[index].test(text(node))))fail("cross-venue holiday notice");
  // Include non-row structural notices in the table rather than trusting rows
  // alone if a caption or prose callout is inserted.
  const tableRemainder=tables.clone();tableRemainder.find("tr").remove();
  const shared=children.filter(node=>node!==tables.get(0)&&scopedCommon(node));
  return hash(projection($,[...shared,...external,...sections[index]])+" "+clean(tableRemainder.text()));
}

const holidayDates = [
  ["2026-12-21","2026-12-21",360,900],["2026-12-22","2026-12-22",600,1020],["2026-12-23","2026-12-23",600,900],
  ["2026-12-24","2026-12-27",540,780],["2026-12-28","2026-12-29",360,900],["2026-12-30","2026-12-30",600,1020],
  ["2026-12-31","2026-12-31",540,780],["2027-01-01","2027-01-01"],["2027-01-02","2027-01-03",480,900],
];
const slangerupDates = [
  ["2026-12-21","2026-12-27"],["2026-12-28","2026-12-29",450,750],["2026-12-30","2027-01-01"],
];

const span = ([start,end],kind,holiday) => {
  const early=!holiday&&start===360&&end===480;
  return {start,end:end-(kind==="entry"?(early?30:45):(early?15:30))};
};
const labels = {swim:"Offentlig svømning",entry:"Sidste indgang"};
const kinds = Object.keys(labels);
export const frederikssundPools = ids.map((id,index)=>({
  id,url,extraUrl:holidayUrl,shareEvidence:true,
  extra:({sharedPage})=>sharedPage(holidayUrl),
  parse(html,source,candidate,holidayHtml) {
    const at=new Date(source?.checkedAt??"");
    const day=Number.isFinite(at.getTime())?clock.format(at):"";
    if(candidate!==id||source?.url!==url||day<from||day>until)fail("venue or review window");
    if(frederikssundEdition(html,index)!==ordinaryProofs[index]||
       frederikssundEdition(holidayHtml,index,true)!==holidayProofs[index])fail("visible ordinary or holiday edition");
    const week=index===0?mainWeek:secondWeek;
    return {
      hours:kinds.map(kind=>({
        kind,label:labels[kind],source,validFrom:from,validTo:until,
        week:week.map(slots=>slots.map(slot=>span(slot,kind,false))),
        ...(kind==="swim"?{facilityOnly:true}:{}),
        notes:kind==="entry"?["Indgang normalt senest 45 minutter før lukketid. I ordinære tidsrum kl. 06.00–08.00 er sidste indgang kl. 07.30."]:
          ["Gælder offentlig svømning i hallen, ikke bestemte bassiner, baner eller wellness. Gæster kaldes til omklædning 30 minutter før hallens lukketid (kl. 07.45 i ordinære tidsrum kl. 06.00–08.00)."],
      })),
      exceptions:[...(index===0?holidayDates:slangerupDates).flatMap(([startDate,endDate,start,end])=>
        kinds.map(kind=>({kind,label:labels[kind],from:startDate,to:endDate,intervals:start===undefined?[]:[span([start,end],kind,true)]}))),
        ...(index===1?[{from:"2027-01-02",to:"2027-01-03",unconfirmed:true}]:[])],
      hoursSupplement:{...source,url:holidayUrl},
    };
  },
}));
