import assert from "node:assert/strict";
import { load } from "cheerio";

// Cheerio's HTML5 parser gives source offsets. Use it only to locate nodes;
// never serialize the DOM and accidentally normalize unrelated evidence.
function document(html) {
  assert.ok(typeof html==="string"&&html.length,"raw official HTML is required");
  return load(html,{sourceCodeLocationInfo:true});
}

function locate($,selector) {
  assert.ok(typeof selector==="string"&&selector.length,"an exact HTML selector is required");
  const matches=$(selector);
  assert.equal(matches.length,1,"raw HTML selector must match exactly one element: "+selector);
  const node=matches[0];
  const loc=node.sourceCodeLocation;
  assert.ok(loc?.startTag&&loc.endTag,"raw HTML element needs explicit start and end tags: "+selector);
  return {node,loc};
}

function splice(html,start,end,replacement) {
  const changed=html.slice(0,start)+replacement+html.slice(end);
  assert.notEqual(changed,html,"raw HTML mutation must change the input");
  return changed;
}

function position(loc,where) {
  if(where==="before") return loc.startOffset;
  if(where==="after") return loc.endOffset;
  if(where==="prepend") return loc.startTag.endOffset;
  if(where==="append") return loc.endTag.startOffset;
  throw Error("unknown raw HTML placement: "+where);
}

export function insertOfficialMarkup(html,{anchor,where,markup}) {
  assert.ok(typeof markup==="string"&&markup.trim(),"raw HTML insertion needs nonempty markup");
  const {loc}=locate(document(html),anchor);
  const offset=position(loc,where);
  return splice(html,offset,offset,markup);
}

export function hideOfficialRoot(html,{selector,mode="hidden"}) {
  const {node,loc}=locate(document(html),selector);
  for(let n=node;n;n=n.parent) {
    const attrs=n.attribs??{};
    assert.ok(!Object.hasOwn(attrs,"hidden")&&!Object.hasOwn(attrs,"inert")&&attrs["aria-hidden"]?.toLowerCase()!=="true"&&
      !/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test(attrs.style??""),
    "raw proof is already hidden: "+selector);
  }
  if(mode==="ancestor") {
    const original=html.slice(loc.startOffset,loc.endOffset);
    return splice(html,loc.startOffset,loc.endOffset,"<div hidden>"+original+"</div>");
  }
  const attributes={hidden:" hidden",inert:" inert","aria-hidden":' aria-hidden="true"'};
  assert.ok(Object.hasOwn(attributes,mode),"unknown proof hiding mode: "+mode);
  assert.ok(!Object.hasOwn(node.attribs,mode),"raw proof already has "+mode+" attribute: "+selector);
  const offset=loc.startTag.endOffset-1;
  assert.equal(html[offset],">","raw start tag is not explicitly closed");
  return splice(html,offset,offset,attributes[mode]);
}

export function moveOfficialRoot(html,{selector,anchor,where}) {
  const $=document(html),{loc}=locate($,selector);
  const target=position(locate($,anchor).loc,where);
  assert.ok(target<loc.startOffset||target>loc.endOffset,
    "proof destination must be outside the original element and genuinely move it");
  const old=html.slice(loc.startOffset,loc.endOffset);
  const remaining=html.slice(0,loc.startOffset)+html.slice(loc.endOffset);
  const offset=target<loc.startOffset?target:target-old.length;
  const changed=splice(remaining,offset,offset,old);
  assert.notEqual(changed,html,"raw proof relocation must change the input");
  return changed;
}

export function replaceOfficialHref(html,{selector,previousHref,nextHref}) {
  const {node,loc}=locate(document(html),selector);
  assert.equal(node.name,"a","href mutation requires an anchor element");
  assert.ok(typeof previousHref==="string"&&previousHref.length,"expected original href is required");
  assert.ok(typeof nextHref==="string"&&nextHref.length,"replacement href is required");
  assert.equal(node.attribs.href,previousHref,"anchor had unexpected original href: "+selector);
  assert.notEqual(nextHref,previousHref,"replacement href must differ");
  const range=loc.startTag.attrs?.href;
  assert.ok(range,"anchor needs an explicit raw href attribute");
  const raw=html.slice(range.startOffset,range.endOffset);
  const match=raw.match(/^(href\s*=\s*)(?:"([^"]*)"|'([^']*)'|([^\s"'<>`=]+))$/iu);
  assert.ok(match,"unable to identify the raw href value: "+selector);
  const quote=match[2]!==undefined?'"':match[3]!==undefined?"'":"";
  const encoded=nextHref.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")
    .replaceAll('"',"&quot;").replaceAll("'","&#39;");
  const safeValue=quote?encoded:encoded.replace(/[\s`=]/gu,character=>"&#"+character.codePointAt(0)+";");
  const start=range.startOffset+match[1].length+quote.length;
  const end=range.endOffset-quote.length;
  return splice(html,start,end,safeValue);
}

// Excluding the failed record from generated output does not count as
// preservation. Requiring a distinct, newly stamped sibling also catches
// a parser fixture that broke every operator page or never triggered a run.
export function assertOfficialReplayIsolation({prior,result,targetId,siblingId,siblingCheckedAt}) {
  assert.notEqual(targetId,siblingId,"target and healthy sibling must differ");
  assert.ok(Number.isFinite(Date.parse(siblingCheckedAt)),"expected new sibling timestamp is required");
  const one=(catalogue,id)=>{
    const rows=catalogue.facilities.filter(f=>f.id===id);
    assert.equal(rows.length,1,"expected one venue in replay: "+id);
    return rows[0];
  };
  const expected=one(prior,targetId);
  assert.deepEqual(one(result,targetId),expected,"failed source must preserve the entire target venue");
  const stamp=catalogue=>{
    const facility=one(catalogue,siblingId);
    assert.equal(facility.sections.length,1,"select a section explicitly before using this single-section assertion");
    return facility.sections[0].sources.hours.checkedAt;
  };
  assert.notEqual(stamp(prior),siblingCheckedAt,"assertion needs an actual sibling advance");
  assert.equal(stamp(result),siblingCheckedAt,"independent healthy sibling must advance");
}
