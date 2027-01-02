import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishTdSeatingReviews159,readSwedishTdSeating159} from "../scripts/swedish-td-seating159.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const r=swedishTdSeatingReviews159[0];
const wet="Inomhusdörr Lätt att upptäcka: ja Fri vändyta: minst 150 cm i diameter, lutning förekommer inte Fri dörrbredd: 87 cm Dörren öppnas: manuellt, utåt Inomhusmiljö Fri vändyta: under 130 cm i diameter, lutning förekommer inte Belysning: jämn, bländfri Ljudmiljö: svårt att uppfatta tal Sittplats Sitthöjd: 54 cm Armstöd på båda sidor: saknas Rehabbassäng Ledstråk från omklädningsrum till bassäng: saknas Bassängkanten är lätt att upptäcka: ja Vattenyta i nivå med golv: nej Trappa för att komma i och ur bassäng: ja Personlyft: saknas Bildgalleri Bildgalleri Bildgalleri Bildgalleri";
const cafe="Inomhusmiljö Fri vändyta mellan sittande personer: under 130 cm i diameter, lutning förekommer inte Belysning: jämn, bländfri Ljudmiljö: svårt att uppfatta tal Matsedel: tydlig, utställning av maträtter Sittplats Sitthöjd: 46 cm Armstöd på båda sidor: saknas Bord Bordshöjd: 75 cm Höj- och sänkbart bord: nej Benutrymme på djupet: 50 cm Disk Lätt att upptäcka: ja Diskhöjd: 89 cm Höj- och sänkbar disk: nej Benutrymme på djupet: 0 cm Käpp- och kryckhållare: saknas Teleslinga eller annan teknisk lösning vid disk: saknas Ledstråk: saknas Kortläsare är: lätt att nå Bildgalleri Bildgalleri Bildgalleri Bildgalleri";
test("TD exact wet-room seating must match exact measured venue panels, not reception furniture",async()=>{
 const actual=await readSwedishTdSeating159(r.url,"",async(u,h,paths)=>{assert.equal(u,r.url);assert.equal(h,"");assert.deepEqual(paths,[["Bassängrum"],["Servering - i simhallen"]]);return [wet,cafe]});assert.equal(actual.digest,r.digest);
 for(const panels of [[cafe,wet],[wet.replace("Sittplats Sitthöjd: 54 cm","No seating"),cafe],[wet,cafe.replace("Bordshöjd: 75 cm","Bordshöjd: 70 cm")],[wet],["",cafe]])await assert.rejects(readSwedishTdSeating159(r.url,"",async()=>panels));
 await assert.rejects(readSwedishTdSeating159("https://invalid.test/","",async()=>[wet,cafe]));
});
test("TD Rådahallen and Husby ordinary seating affect only exact destinations and preserve independent negatives",async()=>{
 const hs=swedishAmenityReviews.find(x=>x.facilityId==="husbybadet"&&x.key==="relaxArea");assert.ok(hs);
 for(const item of [r,hs]){
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=item.destination;
 const s={id:item.sectionId,name:sName,address,environment,reservationOnly,website:item.website,amenities:{},hours:[],pools:[{name:"Pool"}],visit:{notes:[],links:[]},sources:{}};
 const sibling={...structuredClone(s),id:"another-pool"};
 const f={id:item.facilityId,name,operator,municipalityCode,sections:[s,sibling]},prior=structuredClone(f);
 const a=reviewedFilterArticles([item],swedishAmenityArticle,"swedishAmenities");
 await a.refreshSweden([f],new Map(),assert.fail,async()=>undefined,"2027-01-02T14:00:00Z","2027-01-02");assert.equal(s.amenities.relaxArea?.available,true);delete s.amenities.relaxArea;assert.deepEqual(f,prior);
 const old={available:false,source:{url:"https://example.test/other",checkedAt:"2027-01-02T14:00:00Z"}};s.amenities.relaxArea=old;await a.refreshSweden([f],new Map(),assert.fail,async()=>undefined,"2027-01-02T14:00:00Z","2027-01-02");assert.deepEqual(s.amenities.relaxArea,old);
 }
});

