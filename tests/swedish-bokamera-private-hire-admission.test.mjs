import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { collectBokameraPrivateHire, kristinebergOfficial, kristinebergOperator, bullAugustOfficial, kristinebergHirePage, bullAugustHirePage } from "../scripts/bokamera-private-hire-admission.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";

const rules = JSON.parse(await readFile(new URL("../data/admission-sources.json",import.meta.url),"utf8"));
const kid="kristinebergs-simhall",bid="arholma-osterhamn-bastu",kr=rules[kid][0],br=rules[bid][0];
const context="@context",type="@type",key="@id",ctx="https://schema.org";
const page=(url,title,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+url+'"></head><body>'+body+'</body></html>';
const municipal=page(kristinebergOfficial,"Kristinebergs simhall",'<h1>Kristinebergs simhall</h1><p>Simhallen i Kristineberg drivs av Kristineberg fritid ekonomisk förening.</p><a>0953-205 10</a>');
const local=page(kristinebergOperator,"Fritidscentra | underjordskyrkan.se",'<p>Förutom verksamheten med Underjordskyrkan och Thornégården driver Kristineberg Fritid Ekonomiska Förening också fritidscentrat, där finns simhall, sporthall och gym. I simhallen finns både bubbelpool och klättervägg.</p><p>För information om öppettider eller uthyrning, kontakta simhallen på 0953-20510.</p>');
const bull=page(bullAugustOfficial,"Bastu – BULL-AUGUST GÅRD",'<h1>Bastu</h1><p>Bastun ligger på östra sidan av ön, mindre än en kilometers promenad från Bull-August. Varje sällskap ansvarar för att sätta igång bastuugnen och den tar ungefär 45 minuter att värma upp. Ved finns i vedboden intill och vatten till aggregatet finns på plats. Det finns ingen dusch vid bastun – en traditionell bastu avslutas med ett svalkande dopp i havet. Lämna bastun i städat skick efter ert bastubad.</p><script src="https://bullaugustbastu.bokamera.se/embed/v3"></script>');
const kroot=new URL(kristinebergHirePage).origin,broot=new URL(bullAugustHirePage).origin;
const provider=(origin,name,kind,street,locality,extras)=>({[context]:ctx,[type]:kind,[key]:origin+"/#business",name,address:{streetAddress:street,addressLocality:locality,addressCountry:"SE"},...extras});
const kb=provider(kroot,"Simhallen Kriberg","MedicalBusiness","Skolvägen 7","Kristineberg",{telephone:"0953-20510"});
const bb=provider(broot,"Bull-August Gård AB","LocalBusiness","Arholma Södra Byväg 8","Arholma",{sameAs:["https://bullaugust.com"]});
const service=(origin,id,name,slug,description,price)=>{const url=origin+"/sv/book/services/"+slug+"-"+id+"/availabletimes";return {item:{[type]:"Service",[key]:origin+"/#service-"+id,provider:{[key]:origin+"/#business"},name,url,description,...(price!==undefined&&{offers:[{[type]:"Offer",seller:{[key]:origin+"/#business"},url,price,priceCurrency:"SEK",availability:"https://schema.org/InStock"}]})}}};
const ki=[service(kroot,81239,"Hyra Simhall 1 timme ","hyra-simhall-1-timme","Hyra simhall hel timme, bokas 1 tim/bokning, för bokning 2 tim eller mer görs ny bokning för varje timme. Pris: 750:- för första timmen, 250:- för varje timme därutöver, medlem i föreningen 100:- rabatt/tillfälle"),service(kroot,84134,"Hyra Sporthall","hyra-sporthall","Hyra sporthall, 250:-")];
const bi=[[116024,1],[116026,2],[116027,3]].map(([id,h])=>service(broot,id,"Boka bastu - "+h+"h","boka-bastu-"+h+"h","Bokning av bastu i "+h+"h. Bastun ligger på östra sidan av ön, mindre än en kilometers promenad från Bull-August. Varje sällskap ansvarar för att själva tända bastuaggregatet och det tar ca 45 min att värma upp. Ved finns i vedboden intill och vatten till aggregatet finns på plats. Det finns ingen dusch vid bastun – ett svalkande dopp i havet.",h*200));
const cat=(origin,business,items)=>page(origin+"/sv/book/services","Boka tjänster hos "+business.name+" | "+business.name,
  '<script type="application/ld+json">'+JSON.stringify(business)+'</script><script type="application/ld+json">'+JSON.stringify({[context]:ctx,[type]:"ItemList",name:"Tjänster",numberOfItems:items.length,itemListElement:items})+'</script>');
const source=(overrides={})=>async u=>{const pages={[kristinebergOfficial]:municipal,[kristinebergOperator]:local,[bullAugustOfficial]:bull,[kristinebergHirePage]:cat(kroot,kb,ki),[bullAugustHirePage]:cat(broot,bb,bi),[kroot+"/"]:"<html><title>Simhallen Kriberg</title></html>",...overrides};assert.ok(Object.hasOwn(pages,u),"unexpected or transactional URL");return pages[u]};

test("Kristineberg exact registered provider and independent official identity scope private whole-pool first/additional hours",async()=>{
 const a = await collectBokameraPrivateHire(kr,source());
 assert.deepEqual(a.prices,["Hyra simhallen, första timmen – 750 kr","Varje ytterligare timme – 250 kr"]);
 assert.match(a.terms.join(" "),/hela simhallen.*inte ordinarie allmänbad.*100 kr rabatt per tillfälle/);
 await assert.rejects(collectBokameraPrivateHire(kr,source({[kristinebergOfficial]:municipal.replace("0953-205 10","0953-000 00")})),/operator/);
 await assert.rejects(collectBokameraPrivateHire(kr,source({[kristinebergHirePage]:cat(kroot,{...kb,telephone:"99999"},ki)})),/provider/);
 const swapped=structuredClone(ki);swapped[0].item.description=swapped[1].item.description;
 await assert.rejects(collectBokameraPrivateHire(kr,source({[kristinebergHirePage]:cat(kroot,kb,swapped)})),/tariff/);
});

test("Bull-August exact sauna products preserve per-booking prices, sea-dip scope, and reject unrelated seller or unavailable offer",async()=>{
 const a=await collectBokameraPrivateHire(br,source());
 assert.deepEqual(a.prices,["1 timme – 200 kr per bokning","2 timmar – 400 kr per bokning","3 timmar – 600 kr per bokning"]);
 assert.match(a.terms.join(" "),/eget sällskap.*inte entré per person.*45 minuter.*havsdopp.*inte garanti/);
 await assert.rejects(collectBokameraPrivateHire(br,source({[bullAugustOfficial]:bull.replace("bullaugustbastu.bokamera.se","different.example.test")})),/provider/);
 for(const modify of [list=>list[0].item.offers[0].priceCurrency="EUR",list=>list[1].item.offers[0].availability="https://schema.org/OutOfStock",list=>list[0].item.offers[0].seller[key]="https://different.example.test",list=>list[0].item.description=list[0].item.description.replace("45 min","15 min"),list=>list.push({...list[0]})]){
  const list=structuredClone(bi);modify(list);await assert.rejects(collectBokameraPrivateHire(br,source({[bullAugustHirePage]:cat(broot,bb,list)})),/tariff|scope|unique/);
 }
});

test("private hire collection rejects cross-facility attachment and does not request actual booking times",async()=>{
 const venues=[{id:kid,sections:[{id:kid}]},{id:bid,sections:[{id:bid}]},{id:"wrong",sections:[{id:bid}]}];
 const errors=[],calls=[];
 const attempt=async(label,run)=>{try{return await run()}catch(e){errors.push(e.message)}};
 const fetchOfficial=async u=>{calls.push(u);return source()(u)};
 await refreshAdmission(venues,rules,new Map(),fetchOfficial,attempt,"2027-01-01T08:30:00Z","2027-01-01");
 assert.equal(venues[0].sections[0].admission[0].prices.length,2);
 assert.equal(venues[1].sections[0].admission[0].prices.length,3);
 assert.equal(venues[2].sections[0].admission,undefined);
 assert.ok(errors.some(x=>x.includes("Incorrect BokaMera")));
 assert.ok(calls.every(u=>!u.includes("availabletimes")));
});
