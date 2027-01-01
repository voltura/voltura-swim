const origin="https://rjukanbadet.no";
export const rjukanAccessUrl=origin+"/fasiliteter";
const title="Fasiliteter – Rjukanbadet | Rjukanbadet";
export const rjukanAccessProof="Rjukanbadet er tilrettelagt for rullestolbrukere med stolheis til velværebasseng, utebassenget og idrettsbassenget. Det er også egen tilrettelagt garderobe med toalettheis, stellebord og utlån av rullestol.";
const norm=text=>text.normalize("NFC").replace(/\s+/gu," ").trim();
export function rjukanAccessEvidence(requested,data){
  if(requested!==rjukanAccessUrl||data?.title!==title||data.canonical!==origin+"/"||
    data.sectionCount!==1||data.headingCount!==1||data.site!==true||typeof data.text!=="string"||
    data.text.length>15000||!norm(data.text).includes("Tilgjengelighet "+rjukanAccessProof))
    throw Error("Rjukanbadet accessibility source changed");
  return Buffer.from(JSON.stringify([requested,data.title,data.canonical,norm(data.text)]));
}
export async function readRjukanAccess(requested,fetchImpl=globalThis.fetch){
  if(requested!==rjukanAccessUrl||fetchImpl!==globalThis.fetch)throw Error("Rjukanbadet live accessibility source unavailable");
  const {chromium}=await import("playwright");
  const browser=await chromium.launch({headless:true,timeout:15000});
  try {
    const page=await browser.newPage({serviceWorkers:"block",locale:"nb-NO",timezoneId:"Europe/Oslo"});
    await page.route("**/*",route=>{
      const r=route.request(),u=new URL(r.url());
      const allowed=r.resourceType()==="document"?r.frame()===page.mainFrame()&&r.url()===requested:
        u.origin===origin&&["script","stylesheet","xhr","fetch"].includes(r.resourceType());
      return allowed&&r.method()==="GET"?route.continue():route.abort();
    });
    const response=await page.goto(requested,{waitUntil:"domcontentloaded",timeout:16000});
    if(response?.status()!==200||response.url()!==requested||response.request().redirectedFrom()||
      response.headers().refresh!==undefined||!/^text\/html\b/iu.test(response.headers()["content-type"]??""))
      throw Error("Unverified Rjukanbadet accessibility response");
    await page.getByText("Rjukanbadet er tilrettelagt for rullestolbrukere",{exact:false}).first().waitFor({state:"visible",timeout:12000});
    const data=await page.evaluate(()=>{
      const main=document.querySelector("main"),norm=s=>s.normalize("NFC").replace(/\s+/gu," ").trim();
      const sections=[...document.querySelectorAll("main section")].filter(s=>s.getClientRects().length&&s.innerText.includes("rullestolbrukere"));
      const headings=sections[0]?[...sections[0].querySelectorAll("h2,h3")].filter(h=>h.getClientRects().length&&h.innerText==="Tilgjengelighet"):[];
      const text=norm(main?.innerText??"");
      return {title:document.title,canonical:document.querySelector("link[rel=canonical]")?.href,sectionCount:sections.length,
        headingCount:headings.length,text:sections[0]?.innerText,site:text.includes("Svaddeveien 6, 3660 Rjukan")&&text.includes("Et kommunalt foretak i Tinn kommune")};
    });
    if(page.url()!==requested)throw Error("Rjukanbadet accessibility location changed");
    return rjukanAccessEvidence(requested,data);
  } finally {await browser.close();}
}
