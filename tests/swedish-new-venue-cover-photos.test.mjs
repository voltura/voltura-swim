import assert from 'node:assert/strict';
import test from 'node:test';
import reviewed from '../data/reviewed-photos.json' with { type: 'json' };
import { applyReviewedPhotos } from '../scripts/reviewed-photos.mjs';
import { missingVenuePhotos } from '../scripts/check-new-venue-photos.mjs';

const ids = ['kramforsviken-bastu','lannalodge-beach-club','lannalodge-spa','badcenter-norrkoping','folkbastu-castor-pollux','folkbastu-eldhasten','lilla-sauna-sodermalm','badkompaniet-arsta','monas-gashaga-lidingo'];
test('exact Swedish venue covers are credited, distinct, and do not alter other section data', () => {
  const venues = ids.map(id => ({id, sections:[{id, photos:[], openingHours:[], amenities:{}}]}));
  const unrelated = {id:'unrelated',sections:[{id:'unrelated',photos:[],amenities:{}}]};
  const all = [...venues, unrelated], prior = structuredClone(all);
  assert.equal(applyReviewedPhotos(all), ids.length);
  assert.equal(new Set(venues.map(v=>v.sections[0].photos[0].url)).size,ids.length);
  for(const venue of venues) {
    const photo = venue.sections[0].photos[0];
    assert.equal(photo.cover,true);
    assert.equal(photo.url,reviewed[venue.id][0].url);
    assert.ok(photo.publisher && photo.caption && photo.source.startsWith('https://'));
    assert.ok(photo.url.startsWith('https://'));
    assert.equal(Object.hasOwn(photo,'license'),false);
  }
  assert.deepEqual(missingVenuePhotos([],venues,reviewed),[]);
  assert.deepEqual(all.map(v=>({...v,sections:v.sections.map(s=>({...s,photos:[]}))})),prior);
  assert.equal(applyReviewedPhotos(all),0);
});
test('Bohusgården and two indoor school-site aerial covers keep photo identity and credit exact', () => {
  const venues = [
    {id:'bohusgarden',sections:[{id:'bohusgarden-spa',photos:[]},{id:'bohusgarden-poolomrade',photos:[]}]},
    {id:'hede-simhall',sections:[{id:'hede-simhall',photos:[]}]},
    {id:'skogs-simhall',sections:[{id:'skogs-simhall',photos:[]}]},
  ];
  const original = structuredClone(venues);
  assert.equal(applyReviewedPhotos(venues),4);
  assert.deepEqual(missingVenuePhotos([],venues,reviewed),[]);
  assert.equal(new Set(venues.flatMap(v=>v.sections.map(s=>s.photos[0].url))).size,4);
  for(const s of venues[0].sections) {
    assert.equal(s.photos[0].source,'https://bohusgarden.se/sv/spa');
    assert.equal(s.photos[0].publisher,'Bohusgården Hotell & Konferens');
  }
  for(const v of venues.slice(1)) {
    const p=v.sections[0].photos[0];
    assert.match(p.source,/^https:\/\/minkarta\.lantmateriet\.se\//);
    assert.match(p.caption,/bassängen ligger inomhus/);
    assert.equal(p.license.name,'CC BY 4.0');
    assert.match(p.url,/^https:\/\/swim\.voltura\.se\/photos\//);
  }
  assert.deepEqual(venues.map(v=>({...v,sections:v.sections.map(s=>({...s,photos:[]}))})),original);
  assert.equal(applyReviewedPhotos(venues),0);
});
