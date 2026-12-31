const url="https://rjukanbadet.no/priser",origin="https://rjukanbadet.no";
const checkedAt="2026-12-31T15:58:00Z";
const title="Priser og medlemskap – Rjukanbadet | Rjukanbadet";
const proofs=["Enkeltbillett gir 3 timer i anlegget","Helgepriser gjelder også i høytider og skoleferier.",
  "Voksen kr 195 (helg: kr 205)","Student / Honnør kr 145 (helg: kr 175) Gyldig bevis må fremvises",
  "Barn 3–18 år kr 135 (helg: kr 160)","Barn 2–3 år kr 75","Barn 0–2 år kr 25"];
export const rjukanPriceReview={
  sectionId:"no-rjukanbadet",destination:["Rjukanbadet","Rjukanbadet","4026","Rjukanbadet","Svaddevegen 6, 3660 Rjukan","mixed",false],
  website:"https://rjukanbadet.no/",url,checkedAt,from:checkedAt,rjukanPrice:true,
  digest:"dabc0173ce1153d08e566646ee6e738b1c936ee180211699ebd6a179274ca3fe",proofs,
  offer:{title:"Drop-in priser",scope:"Enkeltbillett · 3 timer · ordinær / helg, høytid og skoleferie",prices:["Voksen 195 / 205 kr","Student / honnør 145 / 175 kr","Barn 3–18 år 135 / 160 kr","Barn 2–3 år 75 kr · barn 0–2 år 25 kr"],
    terms:["Gyldig bevis for student/honnør. Helgepris gjelder også ved høytider og skoleferier. Avklar aldersgrensene ved overlapp med betjeningen."]},
};
const normalize=value=>value.normalize("NFC").replace(/\s+/gu," ").trim();
export function rjukanPriceEvidence(requested,data) {
  if(requested!==url||data?.title!==title||data.canonical!==origin+"/"||data.sectionCount!==1||data.heading!=="Drop-in priser"||
      data.site!==true||typeof data.text!=="string"||data.text.length>12000)
    throw Error("Rjukanbadet ticket identity changed");
  const text=normalize(data.text);
  if(!text.startsWith("ENKELTBESØK Drop-in priser")||!proofs.every(proof=>text.includes(proof)))
    throw Error("Rjukanbadet ticket conditions changed");
  // No raw page or user/account data is retained. The whole visible ticket
  // section protects against new conditions, even when the amounts match.
  return Buffer.from(JSON.stringify([url,data.title,data.canonical,data.heading,text]));
}
export async function readRjukanPrice(requested,fetchImpl=globalThis.fetch) {
  if(requested!==url||fetchImpl!==globalThis.fetch)throw Error("Rjukanbadet live ticket proof unavailable");
  const {chromium}=await import("playwright");
  const browser=await chromium.launch({headless:true,timeout:15000});
  try {
    const page=await browser.newPage({serviceWorkers:"block",locale:"nb-NO",timezoneId:"Europe/Oslo"});
    await page.route("**/*",route=>{
      const r=route.request(),u=new URL(r.url());
      const allowed=r.resourceType()==="document"?r.frame()===page.mainFrame()&&r.url()===url:
        u.origin===origin&&["script","stylesheet","xhr","fetch"].includes(r.resourceType());
      return allowed&&r.method()==="GET"?route.continue():route.abort();
    });
    const response=await page.goto(url,{waitUntil:"domcontentloaded",timeout:16000});
    if(response?.status()!==200||response.url()!==url||response.request().redirectedFrom()||
      response.headers().refresh!==undefined||!/^text\/html\b/iu.test(response.headers()["content-type"]??""))
      throw Error("Unverified Rjukanbadet ticket response");
    await page.locator("main section#drop-in").waitFor({state:"visible",timeout:12000});
    const data=await page.evaluate(()=>{
      const s=document.querySelector("main section#drop-in"),main=document.querySelector("main");
      const norm=x=>x.normalize("NFC").replace(/\s+/gu," ").trim();
      const pageText=norm(main?.innerText??"");
      return {title:document.title,canonical:document.querySelector("link[rel=canonical]")?.href,
        sectionCount:document.querySelectorAll("main section#drop-in").length,heading:s?.querySelector("h2")?.innerText,
        text:s?.innerText,site:pageText.includes("Svaddeveien 6, 3660 Rjukan")&&pageText.includes("Et kommunalt foretak i Tinn kommune")};
    });
    if(page.url()!==url)throw Error("Rjukanbadet ticket location changed");
    return rjukanPriceEvidence(requested,data);
  } finally {await browser.close();}
}
