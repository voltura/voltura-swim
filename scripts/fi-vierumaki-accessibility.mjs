import {createHash} from "node:crypto";
import {load} from "cheerio";

// The pool's public content component is supplied through Nuxt state.
// Read only that exact page, component and accessibility list, not the
// rest of the serialized application state, which may contain secrets.
const canonical = "https://vierumaki.fi/liikuntapalveluiden-paasivu/liikuntatilat-ja-liikuntapaikat/uimahalli";
const title = "Uimahalli & kylpylä";
const componentName = "Uimahalli Hyvä tietää teksti";

export function vierumakiAccessibilityFingerprint(html,url){
  if(url!==canonical || typeof html!=="string" || Buffer.byteLength(html)>3_000_000) throw Error("Unexpected Vierumäki accessibility page");
  const $=load(html), node=$("script#__NUXT_DATA__[type='application/json']");
  if(node.length!==1 || node.text().length>150_000 || $("title").text().trim()!==title+" - Vierumäki") throw Error("Wrong Vierumäki public pool page");
  let a;try{a=JSON.parse(node.text());}catch{throw Error("Invalid Vierumäki page state");}
  if(!Array.isArray(a)||a.length>5000) throw Error("Unexpected pool page state size");
  const get=i=>{
    if(!Number.isInteger(i)||i<0||i>=a.length) throw Error("Invalid public page reference");
    return a[i];
  };
  const obj=i=>{const v=get(i);if(!v||typeof v!=="object"||Array.isArray(v))throw Error("Unexpected public page object");return v;};
  const ary=i=>{const v=get(i);if(!Array.isArray(v)||v.length>100)throw Error("Unexpected public page list");return v;};
  const str=i=>{const v=get(i);if(typeof v!=="string"||v.length>12000)throw Error("Unexpected public page text");return v;};
  const wrapper=ary(0);
  if(wrapper.length!==2||wrapper[0]!=="ShallowReactive")throw Error("Unknown Vierumäki page root");
  const root=obj(wrapper[1]);
  if(str(root.path)!==new URL(canonical).pathname)throw Error("Wrong Vierumäki page path");
  const pinia=ary(root.pinia);
  if(pinia.length!==2||pinia[0]!=="Reactive")throw Error("Wrong Vierumäki public state wrapper");
  const content=obj(obj(pinia[1]).content);
  if(str(content.title)!==title)throw Error("Wrong Vierumäki pool title");
  const components=ary(content.data).map(obj).filter(c=>str(c.contentType)==="imageHalfTextHalf"&&Number.isInteger(c.text)&&c.text>=0)
    .map(c=>obj(c.text)).filter(c=>str(c.contentType)==="wysiwygBlock").map(c=>obj(c.fields))
    .filter(c=>str(c.entryName)===componentName);
  if(components.length!==1)throw Error("Missing or ambiguous Vierumäki pool accessibility block");
  const doc=obj(components[0].content);
  if(str(doc.nodeType)!=="document")throw Error("Wrong Vierumäki public accessibility document");
  const parts=ary(doc.content).map(obj);
  let textNodes=0;
  const text=(x,depth=0)=>{
    if(depth>6||++textNodes>1200)throw Error("Vierumäki text expansion exceeds limit");
    if(str(x.nodeType)==="text")return x.value===undefined?"":str(x.value);
    let joined="";
    for(const i of ary(x.content)){
      joined+=text(obj(i),depth+1);
      if(joined.length>24000)throw Error("Vierumäki public guidance exceeds text limit");
    }
    return joined;
  };
  const heading=parts.filter(p=>str(p.nodeType)==="heading-4"&&text(p).trim()==="Hyvä tietää:");
  const matches=parts.map((p,i)=>({p,i})).filter(({p})=>str(p.nodeType)==="paragraph"&&text(p).trim()==="ESTEETTÖMYYS");
  if(heading.length!==1||matches.length!==1)throw Error("Missing or ambiguous published accessibility heading");
  const p=parts[matches[0].i+1];
  if(!p||str(p.nodeType)!=="unordered-list"||parts.indexOf(heading[0])>=matches[0].i)throw Error("Missing accessibility list in pool guidance");
  const rows=ary(p.content).map(obj).map(item=>{
    if(str(item.nodeType)!=="list-item")throw Error("Unexpected accessibility list item");
    return text(item).normalize("NFC").replace(/\s+/gu," ").trim();
  });
  if(rows.length!==3||rows.some(r=>!r))throw Error("Incomplete current pool accessibility list");
  return {digest:createHash("sha256").update(JSON.stringify([canonical,title,componentName,rows])).digest("hex"),rows};
}
