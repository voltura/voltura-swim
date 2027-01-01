import {createHash} from "node:crypto";
import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

export const kastrupSaunaOperatorUrl="https://taarnby.gomember.com/om-saunaen";
const revealDigest="4009527b06902e2fcd3c2ce78c0652caf43bda1783d1577198d0c3919782c607";
const invisible="[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i]";
const fail=()=>{throw Error("Kastrup sauna public article changed");};

// The named portal streams the title and article into separate public main
// boundaries. Project only these two exact fragments, without executing JS.
export function projectKastrupSaunaArticle(html,url){
 const $=load(html),main=$("main#main-content");
 const name=$('header a[href="/"] > span.sr-only');
 if(url!==kastrupSaunaOperatorUrl||main.length!==1||$("main").length!==1||
    $("head > title").length!==1||$("head > title").text().trim()!=="Om saunaen"||
    $("head link[rel~=canonical i],head meta[http-equiv=refresh i]").length||
    name.length!==1||name.text().trim()!=="Tårnby Kommune - Kastrup Lystbadehavns Sauna"||
    name.closest(invisible).length||main.closest(invisible).length)fail();
 const fragments=[];
 for(const n of [0,1]){
  const boundary=$('template[id="B:'+n+'"]'),source=$('body > div[hidden][id="S:'+n+'"]');
  if(boundary.length!==1||boundary.closest(main).length!==1||
     !boundary.parent().is("div.relative.z-10")||boundary.parent().children().length!==1||
     boundary.closest(invisible).length||source.length!==1||$('[id="S:'+n+'"]').length!==1||
     source.is("[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i]")||
     source.find(invisible+",template,script,style").length||
     source.children().length!==1||$(source).find("[style]").toArray().some(el=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(el).attr("style")??"")))fail();
  fragments.push(source);
 }
 const [heading,body]=fragments,rich=body.find("section .cms-richtext"),h2=heading.find("h2");
 if(h2.length!==1||h2.text().trim()!=="Om saunaen"||$("h2").length!==1||
    body.children("section").length!==1||rich.length!==1||
    rich.children("p").length!==10||rich.children().length!==10||
    rich.children().eq(4).text().trim()!=="Tilgængelighed"||
    rich.children().eq(6).text().trim()!=="Badebro")fail();
 const q=load("<html><head><title>Om saunaen</title></head><body><main></main></body></html>");
 q("main").append(h2.toString()).append(rich.toString());
 return nordicPageFingerprint(q.html(),url);
}
export function kastrupSaunaOperatorArticle(html,url){
 const $=load(html),scripts=$("body > script:not([src])");
 const first=scripts.filter((_,el)=>$(el).text().trim().endsWith('$RC("B:0","S:0")'));
 const second=scripts.filter((_,el)=>$(el).text().trim()==='$RC("B:1","S:1")');
 if(first.length!==1||second.length!==1||
    createHash("sha256").update(first.text().trim()).digest("hex")!==revealDigest)fail();
 return projectKastrupSaunaArticle(html,url);
}
