import {createHash} from "node:crypto";
import {load} from "cheerio";
import {dateIn,hoursEntry} from "./finnish-pool-hours-shared.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {readSourceResponse} from "./source-response.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {finnishPreviousProgramme} from "./finnish-year-end-hours.mjs";

const id="fi-pieksamaen-uimahalli",name="Pieksämäen uimahalli";
const url="https://sport.pieksamaki.fi/liikuntapaikat/uimahalli/aukioloajat/";
const image="https://sport.pieksamaki.fi/wp-content/uploads/2026/12/Nayttokuva-2026-12-30-173245.png";
const imageDigest="832eeb796dc57a13ca4b6c9bd2042eadccf0bc2a9136f9d485cc618da49ba45f";
const reviewed="2026-12-31",through="2027-05-01";
const articleDigest="426c9a676822a6568ebd6262bf04dcaf346c87a09f76c0c0e358d07ab3026763";
const expectedRows=[
  ["","LIPUNMYYNTI","ALLASOSASTO"],
  ["31.12.2026 Uudenvuodenaatto","12:00-17:00","12:00 – 18:00"],
  ["1.1.2027 Uusivuosi","SULJETTU","SULJETTU"],
  ["5.1.2027","12:00-17:00","06:00-18:00"],
  ["6.1.2027 Loppiainen","SULJETTU","SULJETTU"],
  ["25.3.2027","12:00 – 17:00","12:00 – 18:00"],
  ["26.3.2027 Pitkäperjantai","SULJETTU","SULJETTU"],
  ["29.3.2027","12.00-17.00","12:00-18.00"],
  ["30.4.2027 Vappuaatto","12.00-17.00","12.00-18.00"]
];
const plain=text=>text.replace(/\s+/gu," ").trim();
const interval=(start,end)=>({start,end});
const prepaid="Uimahalliin tarvitaan ennalta ostettu lipputuote lipunmyynnin ollessa suljettuna.";
const early=(end)=>[{start:360,end:720,restricted:true,note:prepaid},interval(720,end)];
const swim=[ [interval(720,1110)],early(1110),[interval(720,1110)],[interval(720,1170)],
  early(1110),[interval(720,1050)],[interval(720,1050)] ];
const sale=[1080,1080,1080,1140,1080,1020,1020].map(end=>[interval(720,end)]);
const ordinarySpecial=[interval(720,1050)],saleSpecial=[interval(720,1020)];
const dated=[
  ["2026-12-31",ordinarySpecial,saleSpecial],["2027-01-01",[],[]],
  ["2027-01-05",early(1050),saleSpecial],["2027-01-06",[],[]],
  ["2027-03-25",ordinarySpecial,saleSpecial],["2027-03-26",[],[]],
  ["2027-03-28",null,null],["2027-03-29",ordinarySpecial,saleSpecial],
  ["2027-04-30",ordinarySpecial,saleSpecial],["2027-05-01",null,null]
];
function programme(source){
  return {
    hours:[{...hoursEntry("Yleisöuinti","swim",swim,reviewed,through,source),
      notes:["Uintiaika päättyy 30 minuuttia ennen allasosaston sulkemista.",prepaid]},
      {...hoursEntry("Lipunmyynti","entry",sale,reviewed,through,source),notes:[prepaid]}],
    exceptions:dated.flatMap(([day,pool,tickets])=>[["swim",pool],["entry",tickets]].map(([kind,intervals])=>({
      from:day,to:day,kind,...(intervals===null?{unconfirmed:true}:{intervals})
    }))),
    hoursSupplement:{url:image,checkedAt:source.checkedAt}
  };
}
function need(ok,why){if(!ok)throw Error("Pieksämäki spring timetable needs review: "+why);}
export function pieksamakiSpringRoute(original,now) {
  if(original?.id!==id || dateIn({checkedAt:now})<reviewed)return original;
  return {id,url,extraUrl:image,through,reviewedFrom:reviewed,
    matches(f,s) {
      return f.id===id&&f.name===name&&f.operator==="Pieksämäki"&&f.municipalityCode==="593"&&f.sections.length===1&&
        s.id===id&&s.name===name&&s.website==="https://www.sportpieksamaki.fi/liikuntapaikat/uimahalli/"&&
        s.address==="Opintie 3, 76100 PIEKSÄMÄKI"&&s.environment==="indoor"&&!f.upcoming&&!s.memberSwimming&&
        !s.reservationOnly&&!s.nonPublicAccess&&!s.closure&&s.sources?.hours?.url===url;
    },
    async readPages({fetchImpl,canStartSource,priorPage}){
      const cached=await priorPage?.(url);
      if(typeof cached!=="string"&&!canStartSource())throw Error("Pieksämäki article deferred");
      const html=typeof cached==="string"?cached:await fetchNordicSource(url,{fetchImpl});
      if(!canStartSource())throw Error("Pieksämäki spring image deferred");
      const response=await fetchImpl(new URL(image), {redirect:"manual",headers:{"User-Agent":"VolturaSwim/1.0 (+https://swim.voltura.se)"},signal:AbortSignal.timeout(12000)});
      if(response.status!==200 || !/^image\/png(?:;|$)/iu.test(response.headers.get("content-type")??"") || response.url&&response.url!==image){
        await response.body?.cancel();throw Error("Pieksämäki spring source image changed");
      }
      const bytes=await readSourceResponse(response,"bytes");
      return [html,createHash("sha256").update(bytes).digest("hex")];
    },
    parse(html,source,key,hash) {
      const day=dateIn(source);
      need(key===id&&source.url===url&&day>=reviewed&&day<=through&&hash===imageDigest,"image edition or date");
      need(reviewedArticleFingerprint(html,url).digest===articleDigest,"official article");
      const $=load(html),scope=$("section.main-wrapper .content"),img=scope.find(`img[src="${image}"]`);
      const hidden="[hidden],[inert],[aria-hidden=true i],template,script,style,[style*='display:none'],[style*='display: none'],[style*='visibility:hidden']";
      need(scope.length===1&&img.length===1&&img.parent().is("a")&&img.parent().attr("href")===image&&
        !img.closest(hidden).length&&img.attr("class")==="aligncenter wp-image-12113 size-full"&&
        img.attr("width")==="741"&&img.attr("height")==="522"&&
        img.attr("srcset")===image+" 741w, "+image.replace(".png","-300x211.png")+" 300w"&&
        !$("[role=alert],meta[http-equiv=refresh i]").length,"visible reviewed image identity");
      const table=scope.find("table").filter((_,e)=>$(e).text().includes("31.12.2026"));
      const rows=table.find("tr").toArray().map(r=>$(r).children("th,td").toArray().map(c=>plain($(c).text())));
      need(table.length===1&&!table.closest(hidden).length&&JSON.stringify(rows)===JSON.stringify(expectedRows),"dated exceptions table");
      return programme(source);
    },
    ownsPrevious(s,result,now) {
      const source=s.sources?.hours,extra=s.sources?.hoursSupplement;
      if(s.closure||s.holidays?.length||s.sources?.specialHours||source?.url!==url||
         !Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)>+new Date(now)||
         s.hours.some(h=>h.source?.url!==url||h.source?.checkedAt!==source.checkedAt))return false;
      const prior=finnishPreviousProgramme(s);
      return prior==="01d37f3eb9d1f6853add65817193ad362bdfc7a9ff42d6fbe9ef6e70c0d2f635"&&!extra ||
        prior===finnishPreviousProgramme(result)&&extra?.url===image&&extra.checkedAt===source.checkedAt;
    },
  };
}
