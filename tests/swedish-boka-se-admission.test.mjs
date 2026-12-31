import test from "node:test";
import assert from "node:assert/strict";
import { refreshAdmission } from "../scripts/admission.mjs";
import { bokaSeAdmission } from "../scripts/boka-se-admission.mjs";
import sources from "../data/admission-sources.json" with {type:"json"};
const collect = async (id, pages, rules = sources[id]) => {
  const section = { id };
  await refreshAdmission([{ name: id, sections: [section] }], { [id]: rules }, new Map(),
    u => Promise.resolve(pages[u] ?? ""), async (_label, run) => { try { return await run(); } catch { return undefined; } },
    "2026-12-31T11:07:24Z", "2026-12-31");
  return section.admission ?? [];
};
const card = (name,duration,price,description="") => '<article class="article"><h4>'+name+'</h4><div class="article-info">' +
  '<i class="bi-clock" aria-hidden="true"></i><span>'+duration+'</span><i class="bi-cash" aria-hidden="true"></i><span>'+price+',00 SEK inkl. moms</span></div><p class="sr-only">'+description+'</p></article>';
const category = (rule,cards) => '<section class="category" id="'+rule.categoryId+'"><div><h3>'+rule.categoryHeading+'</h3></div>'+cards.join("")+'</section>';
const canonical = '<link rel="canonical" href="https://boka.se/bjornrikeskiclub">';
test("official linked Boka account parses only its named price categories, respecting group totals and duration",async()=>{
  const id="bjornbadet",rules=sources[id], [adults,children,family,adult3]=rules;
  const adultCards=[275,495,740,990,"1 238","1 485","1 732"].map((amount,i)=>card("Entré "+(i+1)+(i===0?" vuxen":" vuxna")+" - 2 h","120 min",amount));
  const childCards=[190,342].map((amount,i)=>card("Entré "+(i+1)+" barn - upp till 15 år, 2 h","120 min",amount));
  const familyCards=[[2,1,665],[2,2,837],[2,3,995],[1,1,415],[1,2,585],[1,3,760],[4,2,"1 314"],[5,8,"2 605"],[6,2,"1 837"],[8,5,"2 700"]].map(([a,b,amount])=>card("Familjepaket "+a+(a===1?" vuxen":" vuxna")+" &amp; "+b+" barn, 2 h","120 min",amount,"Inträde för barn upp till 15 år."));
  // The actual provider has one large family offer without an explicit age;
  // it must not be assigned the age restrictions of other cards.
  familyCards.push(card("Familjepaket 7 vuxna &amp; 7 barn","120 min","2 900"));
  const adult3Cards=[385,690,"1 040","1 385"].map((amount,i)=>card("Entré "+(i+1)+(i===0?" vuxen":" vuxna")+" - 3 h","180 min",amount));
  const html=canonical+category(adults,adultCards)+category(children,childCards)+category(family,familyCards)+category(adult3,adult3Cards);
  const pages={ [adults.advertisedAt]:'<a href="'+adults.url+'">Se lediga tider</a>', [adults.url]:html};
  const entries=await collect(id,pages);
  assert.deepEqual(entries.map(row=>row.prices.length),[7,2,10,4]);
  assert.match(entries[0].prices[0],/1 vuxen - 2 h – 120 min – 275,00 SEK/);
  assert.match(entries[2].prices[0],/2 vuxna & 1 barn, 2 h – 120 min – 665,00 SEK/);
  assert(!entries[2].prices.some(line=>line.includes("7 vuxna & 7 barn")));
  assert.throws(()=>bokaSeAdmission(html.replace("https://boka.se/bjornrikeskiclub","https://boka.se/other"),adults),/canonical/);
  assert.throws(()=>bokaSeAdmission(html.replace("120 min","180 min"),adults),/duration/);
  assert.throws(()=>bokaSeAdmission(html.replace("upp till 15 år.","under 10 år."),family),/Unexpected card/);
  assert.deepEqual(await collect(id,{...pages,[adults.advertisedAt]:"<p>No current booking link</p>"}),[]);
});
test("club open house and RBU trial admissions do not imply unrestricted public access",async()=>{
  let id="langbrohallen",rules=sources[id].slice(-1),url=rules[0].url;
  const html="<main><h1>Öppet hus – simma, lek och träna i Långbrohallen</h1><p>Öppet hus är ett tillfälle per vecka där alla barn och ungdomar upp till 20 år är välkomna att träna simning.</p><p>Öppet hus kostar inget och ingen föranmälan behövs.</p><p>Fredagar kl. 17.00–18.00</p><p>Gratis, ingen anmälan</p></main>";
  assert.deepEqual((await collect(id,{[url]:html},rules))[0].terms,["Fredagar kl. 17.00–18.00","Gratis, ingen anmälan"]);
  assert.deepEqual(await collect(id,{[url]:html.replace("Långbrohallen","annan simhall")},rules),[]);
  id="sundinska-vreten";rules=sources[id];url=rules[0].url;
  const rbu='<article><div class="prose"><p>Sundinska Vreten har två varmbassänger.</p><p>Vill du komma och bada med oss? Varmt välkommen att komma och prova på 2ggr utan kostnad. Kontakta oss innan du kommer, kontaktuppgifter finns hos föreningen.</p><p>Kostnad: Medlemskap i RBU Västerås</p></div></article>';
  assert.deepEqual((await collect(id,{[url]:rbu},rules))[0].terms,["Vill du komma och bada med oss? Varmt välkommen att komma och prova på 2ggr utan kostnad.","Kostnad: Medlemskap i RBU Västerås"]);
  assert.deepEqual(await collect(id,{[url]:rbu.replace("Medlemskap i RBU Västerås","Ordinarie dagsentré")},rules),[]);
});
