import {load} from "cheerio";
import {createHash} from "node:crypto";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

// Native owner-authored pool questionnaire (rather than the adjoining AI
// summaries) exact physical rows plus current resort photograph of the full
// single rectangular pool, confirmed against the earlier aerial footprint.
// Public Show more disclosure was opened headlessly and each measurement row
// was visible. The questionnaire's schedule is stale and not imported; neither surface
// area divided by length nor water temperature is treated as width or value.
// Regional DMO identity https://gotland.com/companies/slite-strandbar/
// normalized SHA256 2d8500cc9b2db94eb0f47f7784656998042849b14408f10f36c381eeb1621648.
// Current exact operator start article SHA256 743d6908b651092a61fca566fca2d6337e3c243a25e14c27b7fd2f3d38c9d780;
// earlier aerial https://www.slitestrand.se/media/1462/dji_0017.jpg SHA256
// b9a28bc45c239e919c8bcb2316c10e754028f3d9b7efe930a185c3936b4f5248.
// Current pool season page normalized SHA256 d1de0862ec2a32d4937e51de58b07b15eb6905a91d3c9d283a79df3daae271cb.
export const sliteGeometry154={
 id:"slite-strand-resort-pool",name:"Poolen på Strandbaren – Slite Strand Resort",operator:"Slite Strand Resort",municipalityCode:"0980",
 website:"https://www.slitestrand.se/aktiviteter/poolen-paa-strandbaren/",address:"Strandvägen 4",
 url:"https://www.travelmyth.com/Slite/Hotels/Slite-Strand-resort_tmid1220891",
 title:"Slite Strand resort - Slite - travelmyth.com",
 questionnaireDigest:"53827c5a8dfe7ab28c98ea5f4528568933000705f43b70d045e770ea9942fcc2",
 owner:"https://www.slitestrand.se/start/",ownerTitle:"På Gotlands östra kust med utsikt över hav och skärgård - Slite Strand Resort",
 photo:"https://www.slitestrand.se/media/1793/poolen-pa-slite-strand.jpeg",
 photoBytes:2709060,photoDigest:"5e3c85423e986477514fa6628e4b95897111538f17b675cec8f9369b05472bfa",
 checkedAt:"2027-01-02T11:11:52.095Z",validTo:"2027-12-31",length:18,depth:[0.1,1.4]
};
const r=sliteGeometry154;
const norm=t=>t.normalize("NFC").replace(/\s+/gu," ").trim();
const blocked=n=>n.is("[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike")||
 /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu.test(n.attr("style")??"");
const visible=($,n)=>!n.add(n.parents()).toArray().some(x=>blocked($(x)));
const exactly=(node,text)=>node.length===1&&norm(node.text())===text;
export function verifySliteQuestionnaire154(html){
 if(typeof html!=="string"||html.length>4_000_000)throw Error("Invalid questionnaire response");
 const $=load(html),canonical=$('head link[rel~="canonical" i]');
 const header=$('div.CategoryInfo_lastUpdated__q_t8F').filter((_,e)=>norm($(e).text())==="Answers last updated by Slite Strand resort");
 const owner=header.closest("div.CategoriesList_categoryItem__MqOfd");
 const label=owner.children("div.CategoryInfo_titleContainer__0YPNW");
 const control=owner.children("span.CategoryInfo_showMoreButton__KqQSc");
 const panels=owner.children("div.CollectionQuestionnaire_contentContainer__03Dur"),panel=panels.filter(".CollectionQuestionnaire_hidden__NpOgm");
 if(canonical.length!==1||canonical.attr("href")!==r.url||!exactly($("head > title"),r.title)||
    !exactly($("h1"),"Slite Strand resort")||!exactly($(".TopSection_addressText__Fm_gR").filter((_,e)=>norm($(e).text())===r.address),r.address)||
    header.length!==1||owner.length!==1||!exactly(label,"Pool")||!visible($,header)||!visible($,owner)||
    panels.length!==2||panel.length!==1||!exactly(control,"Show more...")||!visible($,control)||
    owner.children("div.CategoryInfo_questionnaireHeader__pdaa2").length!==1||
    norm(panels.not(panel).text())!==""||!visible($,panel))
   throw Error("Wrong public owner pool questionnaire");
 const answers=[["Location of the pool:","Outdoor pool"],["Pool surface size:","144 m2"],["Pool minimum depth:","0,1 m"],["Pool maximum depth:","1,4 m"],["Pool maximum length:","18 m"]];
 for(const [q,a] of answers){
   const rows=panel.children("div.QuestionnaireText_container__Xhwt6").filter((_,e)=>exactly($(e).children("span.QuestionnaireText_question__vP_ZP"),q));
   if(rows.length!==1||!exactly(rows.children("span.QuestionnaireText_answer__ObJWS"),a)||
      rows.children().length!==2||!visible($,rows)||rows.children().toArray().some(e=>!visible($,$(e))))
     throw Error("Changed owner questionnaire measurement: "+q);
 }
 return true;
}
export function verifySliteCurrentPool154(ownerHtml,seasonHtml){
 const $=load(ownerHtml),main=nordicPageFingerprint(ownerHtml,r.owner),season=nordicPageFingerprint(seasonHtml,r.website);
 const picture=$("main article figure.articleImg img[src='/media/1793/poolen-pa-slite-strand.jpeg']");
 if(main.title!==r.ownerTitle||main.canonical!==r.owner||picture.length!==1||!visible($,picture)||
    !norm(picture.closest("article").text()).includes("Uteservering på bryggan, pool, vedbastu")||
    season.canonical!==r.website||season.title!=="Poolen på Strandbaren - Slite Strand Resort"||
    !["För att bada i poolen måste du boka och betala för en fast solsäng.","Vi har begränsat antal badande i vår pool till dom 14 fasta solsängar vi har runt poolen"].every(x=>season.text.includes(x)))
   throw Error("Changed Slite current pool footprint context");
 return true;
}
export function verifySlitePhoto154(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length!==r.photoBytes||bytes[0]!==255||bytes[1]!==216||
    createHash("sha256").update(bytes).digest("hex")!==r.photoDigest)
   throw Error("Changed Slite complete pool photograph");
 return true;
}
const matches=(f,s)=>f?.id===r.id&&f.name===r.name&&f.operator===r.operator&&f.municipalityCode===r.municipalityCode&&
 Array.isArray(f.sections)&&f.sections.length===1&&s?.id===r.id&&s.name===r.name&&s.address===r.address&&s.website===r.website&&s.environment==="outdoor"&&s.reservationOnly===true&&
 s.pools?.length===1&&s.pools[0].name==="Utomhuspool"&&s.pools[0].kind==="leisure"&&(s.pools[0].quantity??1)===1;
const own=s=>s?.sources?.poolMeasurements?.url===r.url&&Number.isFinite(Date.parse(s.sources.poolMeasurements.checkedAt))&&
 Date.parse(s.sources.poolMeasurements.checkedAt)>=Date.parse(r.checkedAt)&&s.pools?.[0]?.length===r.length&&
 JSON.stringify(s.pools[0].depth)===JSON.stringify(r.depth)&&s.pools[0].width===undefined&&s.pools[0].swimLength===undefined;
const other=s=>s&&(!own(s)&&(s.sources?.poolMeasurements||["length","depth","width","swimLength"].some(k=>s.pools?.[0]?.[k]!==undefined)));
export function sliteGeometryRoute154(f,s,today){return matches(f,s)&&today<=r.validTo?r.url:undefined;}
export async function refreshSliteGeometry154(facilities,previous,fetchOfficial,trySource,stamp,today){
 const now=Date.parse(stamp),first=Date.parse(r.checkedAt);
 if(!Number.isFinite(now)||now<first)return false;
 const f=facilities.find(f=>f.id===r.id),s=f?.sections?.[0];
 if(!matches(f,s)||!s.sources)return false;
 const p=s.pools[0],candidate=previous?.get(s.id),old=matches(f,candidate)?candidate:undefined;
 const remove=()=>{if(!own(s))return false;delete p.length;delete p.depth;delete s.sources.poolMeasurements;return true};
 if(today>r.validTo)return remove();
 if(other(s)||other(old)||[s,old].filter(own).some(v=>Date.parse(v.sources.poolMeasurements.checkedAt)>now))return false;
 const at=[s,old].filter(own).map(v=>v.sources.poolMeasurements.checkedAt).filter(t=>Date.parse(t)<=now).sort().at(-1)??r.checkedAt;
 let verified=at;
 if(now-Date.parse(at)>=7*86400000){
   let mismatch=false;
   const result=await trySource(r.url,async()=>{
     const [a,b,c,photo]=await Promise.all([fetchOfficial(r.url),fetchOfficial(r.owner),fetchOfficial(r.website),fetchOfficial(r.photo,"bytes")]);
     try{verifySliteQuestionnaire154(a);verifySliteCurrentPool154(b,c);verifySlitePhoto154(photo);return true;}
     catch{mismatch=true;throw Error("Changed Slite pool geometry evidence; review current footprint");}
   });
   if(mismatch)return remove();
   if(result===true)verified=stamp;
   else if(!own(s)&&!own(old))return false;
 }
 p.length=r.length;p.depth=[...r.depth];s.sources.poolMeasurements={url:r.url,checkedAt:verified};
 return true;
}
