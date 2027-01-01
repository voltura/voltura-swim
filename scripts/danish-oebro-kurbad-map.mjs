import {load}from "cheerio";
import {fetchNordicSource}from "./nordic-source-resilience.mjs";
import {readNordicVisitorDocument}from "./nordic-visitor-document.mjs";

export const oebroKurbadPage="https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/oebro-hallen/kurbad";
const path="/sites/default/files/2024-01/Kort%20over%20Kurbadets%20faciliteter-v2.pdf";
export const oebroKurbadMap=new URL(path,oebroKurbadPage).href;

// A municipal map may remain available after replacement, so only renew
// the exact PDF while the current named public spa still links it.
export function requireOebroKurbadMapLink(html){
 const $=load(html),link=$("article .paragraph--type--download-files .file--application-pdf a[href]").filter((_,e)=>$(e).attr("href")===path);
 if($("head > title").length!==1||$("head > title").text().trim()!=="Kurbad | SvømKBH"||
    $("head > link[rel~=canonical i]").length!==1||$("head > link[rel~=canonical i]").attr("href")!==oebroKurbadPage||
    $("base,head meta[http-equiv=refresh i]").length||link.length!==1||
    link.attr("type")!=="application/pdf"||link.text().trim()!=="Kort over Kurbadets faciliteter-v2.pdf"||
    link.closest("[hidden],[inert],[disabled],[aria-hidden=true i],template").length||
    link.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??"")))throw Error("Changed Øbro Kurbad map link");
}
export async function readOebroKurbadMap(url,fetchImpl=fetch){
 if(url!==oebroKurbadMap)throw Error("Wrong Øbro Kurbad map URL");
 requireOebroKurbadMapLink(await fetchNordicSource(oebroKurbadPage,{fetchImpl,retries:0}));
 return readNordicVisitorDocument(url,fetchImpl);
}
