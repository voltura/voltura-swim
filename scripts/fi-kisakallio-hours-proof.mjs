import {load} from "cheerio";

const id="fi-rantasauna-lohja";
const url="https://kauppa.kolmekampusta.fi/tuote/rantasauna-kk-yleisovuorot/";
const seasonPass="https://kauppa.kolmekampusta.fi/tuote/kisakallion-talviuinnin-kausikortti/";
const title="Avantouinti ja rantasauna (yleisövuorot)";
const collapse=text=>text.replace(/\s+/gu," ").trim();
const shape=nodes=>nodes.toArray().map(e=>e.name+":"+(e.attribs.class??"")).join(" ");
const operational=/suljett|kiinni|peru[tu]|muuttun|poikkeus|aukiolo|closed|closure|cancell|exception|opening.hours/iu;
const qualified=/rantasauna|avantouin|talviuin|kylmäuin/iu;
const visible=($,n)=>!n.parents().add(n).toArray().some(el=>$(el).is("[hidden],[inert],[aria-hidden=true i]")||
  /display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(el).attr("style")??""));

// The single product's description contains the timetable. The same page
// includes a changing storefront of unrelated products and prices. Keep all
// content outside the exact grid; validate the cards before discarding only
// the unrelated ones, and retain both named local winter-water product cards.
export function kisakallioHoursDocument(html,review) {
  if(review?.id!==id||review.url!==url)throw Error("Wrong Kisakallio hours proof");
  const $=load(html),product=$("#product-88195.product"),heading=$("main h1"),description=product.find(".woocommerce-tabs > #tab-description");
  const grid=$("#tk-storefront-1.hth-block-surface > .ub-product-grid"),catalog=$("#tk-storefront-1.hth-block-surface");
  if(product.length!==1||heading.length!==1||collapse(heading.text())!==title||!visible($,heading)||
    description.length!==1||!visible($,description)||catalog.length!==1||grid.length!==1||!visible($,grid)||
    product.find("#tk-storefront-1").length||$("head link[rel=canonical]").length!==1||$("head link[rel=canonical]").attr("href")!==url||
    !description.find("h3").toArray().some(e=>collapse($(e).text())==="Yleisövuorot 3.10.2026 – 31.3.2027")||
    !description.find("p").toArray().some(e=>collapse($(e).text())==="Tervetuloa nauttimaan kylmäuinnista 3.10.2026-28.3.2027 Kisakallion rantasaunoille."))
    throw Error("Kisakallio exact winter product identity or season changed");
  const original=grid.children(),keep=new Map();
  if(original.length<2||original.length>500||collapse(grid.clone().children().remove().end().text()))
    throw Error("Kisakallio storefront grid changed");
  for(const node of original.toArray()){
    const card=$(node),link=card.children("a.ub-product-card-link"),image=link.children(".ub-product-image-wrap"),body=link.children(".ub-product-body");
    const name=body.children("h3.ub-product-title"),campus=image.find(".ub-campus-badge-label"),href=link.attr("href");
    if(!card.is("article.ub-product-card")||card.children().length!==1||link.length!==1||!href||
      shape(link.children())!=="div:ub-product-image-wrap div:ub-product-body"||name.length!==1||
      !["h3:ub-product-title","h3:ub-product-title div:ub-product-price","h3:ub-product-title div:ub-product-date"].includes(shape(body.children()))||
      !["img:ub-product-image div:ub-campus-badges","img:ub-product-image span:ub-ext-overlay div:ub-campus-badges",
        "img:ub-product-image span:ub-ext-overlay span:ub-new-ribbon div:ub-campus-badges"].includes(shape(image.children()))||
      campus.length===0||campus.toArray().some(el=>!["Pajulahti","Kisakallio","Mäkelänrinne"].includes(collapse($(el).text())))||
      card.find("p,section,aside,h1,h2,h4,h5,h6,[role=alert],[role=status],.notice,.alert,iframe,form").length||
      [card,link,image,body].some(n=>collapse(n.clone().children().remove().end().text()))||operational.test(collapse(card.text())))
      throw Error("Kisakallio storefront card changed");
    const relevant=href===url||href===seasonPass;
    if(relevant){
      const expected=href===url?title:"Kisakallion talviuinnin kausikortti";
      if(keep.has(href)||collapse(name.text())!==expected||collapse(campus.text())!=="Kisakallio"||!visible($,name))
        throw Error("Kisakallio winter-water product card changed");
      keep.set(href,card);
    }else if(qualified.test(collapse(name.text()))&&campus.toArray().some(el=>collapse($(el).text())==="Kisakallio"))
      throw Error("New Kisakallio winter-water product needs review");
  }
  if(keep.size!==2)throw Error("Missing Kisakallio winter-water product card");
  // Retain original target-card markup and every other page region. Only
  // unrelated products are discarded, and the two retained cards are sorted.
  for(const node of original.toArray())if(![...keep.values()].some(n=>n.get(0)===node))$(node).remove();
  for(const key of [url,seasonPass])grid.append(keep.get(key));
  // The generic winter proof excludes navigation and footer; here an
  // outside-product opening-hours notice must also invalidate the proof.
  $("nav,footer").each((_,e)=>{e.name="section";});
  return $.html();
}
