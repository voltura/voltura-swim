import {load} from "cheerio";
import {readSourceResponse} from "./source-response.mjs";

export const hotelNorgeWebsite="https://www.scandichotels.com/en/hotels/hotel-norge-by-scandic/the-pool-spa";
export const hotelNorgeAdmissionUrl="https://booking.gastroplanner.no/vivaspa/t";
const title="Viva Spa :: Gastroplanner";
const norm=s=>s.normalize("NFC").replace(/\s+/gu," ").trim();
const hotelProofs=["In The Pool & Spa at Hotel Norge which is run by Viva Spa","The spa department is open to both resident and external guests.","Here you can order access to The Pool & Spa"];
export const hotelNorgeAdmissionProofs=[
  "Velkommen til Viva Spa",
  "Pris for hotellets gjester Hverdager: NOK 195 per person Helger: NOK 250 per person",
  "Pris for eksterne gjester Alle dager: NOK 690 per person",
  "2 timers tilgang til spafasiliteter",
  "08:00–10:00 | Barn i alderen 5–15 år har gratis adgang i følge med en betalende voksen.",
  "Inngangsprisen gjelder også for voksne som kun skal holde oppsyn med barna.",
  "Fra kl. 10:00 | Aldersgrense 16 år.",
  "spaet og garderobene stenger kl. 20:00.",
  "Ved mer enn 30 minutters forsinkelse kan plassen din bli tilbudt andre gjester."
];
function reject(){throw Error("Hotel Norge / Viva Spa public admission source changed");}
const hidden=($,n)=>$(n).closest("[hidden],[inert],[aria-hidden=true i],s,strike,del,template").length||
  [n,...$(n).parents().toArray()].some(x=>/(?:display\s*:\s*none|visibility\s*:\s*hidden|line-through)/iu.test($(x).attr("style")??""));
export function hotelNorgeAdmissionEvidence(requested,html,data){
  if(requested!==hotelNorgeAdmissionUrl||typeof html!=="string"||html.length>12000000||data?.title!==title||
    data.sectionCount!==1||data.site!==true||typeof data.text!=="string"||data.text.length>4000)reject();
  const $=load(html),main=$("main"),h=main.find("h1"),links=main.find("a[href]").filter((_,n)=>
    ($(n).attr("href")??"").trim()===requested);
  if($("title").length!==1||norm($("title").text())!=="The Pool & Spa | Scandic Hotels"||
    $("link[rel=canonical]").length!==1||$("link[rel=canonical]").attr("href")!==hotelNorgeWebsite||
    main.length!==1||h.length!==1||norm(h.text())!=="The Pool & Spa"||hidden($,h[0])||
    links.length!==1||hidden($,links[0])||norm(links.text())!==hotelProofs[2]||$("meta[http-equiv=refresh i]").length)reject();
  $("script,style,template,nav,[hidden],[inert],[aria-hidden=true i],s,strike,del").remove();
  $("[style]").filter((_,n)=>hidden($,n)).remove();
  if(!hotelProofs.every(proof=>norm(main.text()).includes(proof)))reject();
  const text=norm(data.text);
  if(!text.includes(hotelNorgeAdmissionProofs[0])||!hotelNorgeAdmissionProofs.slice(1).every(p=>text.includes(p)))reject();
  // Only the visible public product terms, verified against the hotel's
  // explicit operator link, are retained. The form is never interacted with.
  return Buffer.from(JSON.stringify([hotelNorgeWebsite,hotelProofs,requested,title,text]));
}
export async function readHotelNorgeAdmission(requested,fetchImpl=globalThis.fetch){
  if(requested!==hotelNorgeAdmissionUrl||fetchImpl!==globalThis.fetch)reject();
  const hotel=await fetch(hotelNorgeWebsite,{redirect:"manual",signal:AbortSignal.timeout(12000)});
  if(hotel.status!==200||hotel.url!==hotelNorgeWebsite||hotel.headers.has("refresh")||
    !/^text\/html\b/iu.test(hotel.headers.get("content-type")??""))reject();
  const html=await readSourceResponse(hotel,"html");
  const {chromium}=await import("playwright"),browser=await chromium.launch({headless:true,timeout:15000});
  try{
    const p=await browser.newPage({locale:"nb-NO",timezoneId:"Europe/Oslo",serviceWorkers:"block"});
    const origin=new URL(requested).origin;
    await p.route("**/*",route=>{
      const r=route.request(),u=new URL(r.url());
      const allowed=r.resourceType()==="document"?r.frame()===p.mainFrame()&&r.url()===requested:
        u.origin===origin&&["script","stylesheet","xhr","fetch"].includes(r.resourceType());
      return allowed&&r.method()==="GET"?route.continue():route.abort();
    });
    const res=await p.goto(requested,{waitUntil:"domcontentloaded",timeout:16000});
    if(res?.status()!==200||res.url()!==requested||res.request().redirectedFrom()||res.headers().refresh!==undefined||
      !/^text\/html\b/iu.test(res.headers()["content-type"]??""))reject();
    await p.getByText("Pris for eksterne gjester",{exact:true}).waitFor({state:"visible",timeout:15000});
    const data=await p.evaluate(()=>{
      const visible=n=>n.getClientRects().length&&getComputedStyle(n).visibility==="visible"&&
        !n.closest("[hidden],[inert],[aria-hidden=true i]");
      const sections=[...document.querySelectorAll(".alert.alert-info")].filter(n=>visible(n)&&n.innerText.includes("Pris for eksterne gjester"));
      const h=[...document.querySelectorAll("h1,h2,h3,h4,h5,legend,b,strong")].filter(n=>visible(n)&&n.innerText.trim()==="Velkommen til Viva Spa");
      return {title:document.title,sectionCount:sections.length,site:!!sections[0]?.innerText.includes("Velkommen til Viva Spa")||h.length===1,
        text:sections[0]?.innerText};
    });
    if(p.url()!==requested)reject();
    return hotelNorgeAdmissionEvidence(requested,html,data);
  }finally{await browser.close();}
}
