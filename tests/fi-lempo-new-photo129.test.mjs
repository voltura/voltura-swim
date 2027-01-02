import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import reviewed from '../data/reviewed-photos.json' with {type:'json'};
import {applyReviewedPhotos} from '../scripts/reviewed-photos.mjs';
import {facilityThumbnails,gallery} from '../src/photos.ts';
import {isCatalogue} from '../src/catalogue-schema.mjs';
const id='fi-lempoisten-uimala-ja-avanto-lempaala';
test('current municipal Lempoisten photos remain exact, credited and only exterior cover',()=>{
 const cat=JSON.parse(readFileSync(new URL('../public/pilots/fi/catalog.v1.json',import.meta.url)));cat.facilities=cat.facilities.filter(f=>f.id===id);assert.equal(cat.facilities.length,1);
 const facility=cat.facilities[0],s=facility.sections[0];s.photos=[];const prior=structuredClone(s);
 assert.equal(applyReviewedPhotos([facility],{[id]:reviewed[id]}),2);assert.equal(s.photos.length,2);assert.ok(isCatalogue(cat));
 assert.deepEqual({...s,photos:[]},prior);assert.equal(gallery(facility).length,2);assert.equal(facilityThumbnails([facility]).get(id).url,s.photos[0].url);
 assert.equal(s.photos[0].cover,true);assert.equal(s.photos[1].cover,false);for(const photo of s.photos){assert.equal(photo.publisher,'Lempäälän kunta');assert.ok(photo.source.includes('/saunat/lempoisten-uimala/'));assert.ok(photo.caption.includes('2026'));assert.equal(photo.license,undefined);}
});
