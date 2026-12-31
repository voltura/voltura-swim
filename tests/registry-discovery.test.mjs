import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { crc32, deflateRawSync } from "node:zlib";
import { parseOverpass, parseRegister, query, reconcile, scan, sheetXml } from "../scripts/registry-discovery.mjs";

const columns = {A:"Navn",B:"Anleggsnummer",C:"Anleggsstatus",F:"Drifter",I:"Anleggskategori",J:"Anleggstype",M:"Lengdegrad",N:"Breddegrad",O:"Kommune"};
const record = {A:"ADO  arena stupebasseng",B:"49808.0",C:"Eksisterende",F:"BERGEN KOMMUNE",I:"Svømme- og stupeanlegg",
  J:"Stupebasseng (inne)",M:"5.338808170936371",N:"60.38517133707987",O:"Bergen"};
const xml = "<worksheet><sheetData>" + [columns,record].map((row,i) => "<row>" + Object.entries(row)
  .map(([k,v])=>'<c r="' + k + (i+1) + '"><is><t>' + v + "</t></is></c>").join("") + "</row>").join("") + "</sheetData></worksheet>";
const facility = {id:"no-ado-arena",name:"AdO arena",municipality:"Bergen",sections:[{location:[60.385,5.338]}]};
const osm = {type:"node",id:13533781690,lat:60.108428,lon:19.9452583,
  tags:{leisure:"water_park",name:"Äventyrsbadet Mariebad",phone:"discard",website:"untrusted",sauna:"yes"}};

test("XLSX reader extracts only first sheet and verifies its checksum", () => {
  const name = Buffer.from("xl/worksheets/sheet1.xml"), body = deflateRawSync(xml);
  const local = Buffer.alloc(30), index = Buffer.alloc(46), end = Buffer.alloc(22);
  local.writeUInt32LE(0x04034b50);
  local.writeUInt16LE(name.length,26);
  index.writeUInt32LE(0x02014b50);
  index.writeUInt16LE(8,10);
  index.writeUInt32LE(crc32(xml),16);
  index.writeUInt32LE(body.length,20);
  index.writeUInt16LE(name.length,28);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(1,10);
  end.writeUInt32LE(local.length+name.length+body.length,16);
  const archive = () => Buffer.concat([local,name,body,index,name,end]);
  assert.equal(sheetXml(archive()),xml);
  index.writeUInt32LE(0,16);
  assert.throws(()=>sheetXml(archive()),/Corrupt/);
  assert.throws(()=>sheetXml(Buffer.alloc(10)),/Unexpected/);
});

test("Anleggsregisteret recognizes a Bergen basin and fails closed on schema or search changes", () => {
  const [r] = parseRegister(xml);
  assert.equal(r.name,"ADO arena stupebasseng");
  assert.equal(r.id,"anlegg-49808");
  assert.deepEqual(r.location,[Number(record.N),Number(record.M)]);
  assert.throws(()=>parseRegister(xml.replace("Breddegrad","Latitude")),/columns/);
  assert.throws(()=>parseRegister(xml.replace("Eksisterende","Nedlagt")),/record/);
  assert.throws(()=>parseRegister(xml.replace(record.I,"Fotballanlegg")),/record/);
});

test("Anleggsregisteret ignores non-existing statuses returned despite the export filter", () => {
  const active = xml.match(/<row>.*?<\/row>/gu)[1];
  const inactive = ["Nedlagt", "Ikke realisert", "Planlagt", "", "Unknown"].map((status,i) =>
    active.replace("Eksisterende",status).replace("49808.0",String(100+i)));
  const mixed = xml.replace("</sheetData>",inactive.join("")+"</sheetData>");
  assert.deepEqual(parseRegister(mixed),parseRegister(xml));
  assert.throws(()=>parseRegister(mixed.replace("49808.0","invalid")),/record/);
  assert.throws(()=>parseRegister(mixed.replaceAll(record.I,"Fotballanlegg")),/record/);
});

test("Overpass excludes Åland from Finland, rejects incomplete results and uses stable OSM URLs", () => {
  assert.match(query("fi"),/AX.+;-\(.+area\.ax/u);
  assert.doesNotMatch(query("ax"),/FI/u);
  assert.throws(()=>query("invalid"));
  for (const bad of [{remark:"timeout",elements:[osm]},{elements:[]},{elements:Array(3001).fill(osm)}])
    assert.throws(()=>parseOverpass(bad));
  const [r] = parseOverpass({elements:[osm]});
  assert.equal(r.url,"https://www.openstreetmap.org/node/13533781690");
  assert.deepEqual(r.clues,{sauna:"yes"});
  assert.equal(r.phone,undefined);
});

test("co-located basins and ambiguous names stay reviewable, private or unknown sites require access research", () => {
  const [row] = parseRegister(xml);
  const [match,close,far,privateSite,missing] = reconcile([row,{...row,name:"Other"},
    {...row,location:[62,6]},{...row,location:[62,6],clues:{access:"private"}},{...row,name:"Other",location:null}],[facility]);
  assert.equal(match.classification,"likely-listed");
  assert.equal(match.matchedFacility,facility.id);
  assert.equal(close.classification,"possible-duplicate");
  assert.equal(far.classification,"potential-new");
  assert.equal(privateSite.classification,"investigate-access");
  assert.equal(missing.classification,"investigate-access");
  const [ambiguous] = reconcile([row],[facility,{...facility,id:"another"}]);
  assert.equal(ambiguous.classification,"possible-duplicate");
  assert.equal(ambiguous.nearby.length,2);
});

test("weekly cache rematches a new catalogue, retains last good on errors and observes cooldown", async t => {
  await mkdir("reports",{recursive:true});
  const out = await mkdtemp(join("reports","registry-test-"));
  t.after(()=>rm(out,{recursive:true,force:true}));
  const catalogue = join(out,"input.json");
  const seed = name => writeFile(catalogue,JSON.stringify({market:"no",facilities:[{...facility,name}]}));
  await seed("AdO arena");
  const now = Date.parse("2026-12-12T10:00:00Z");
  let calls = 0;
  const loaders = {register:async()=>{ if (calls++) throw Error("offline"); return parseRegister(xml); },
    osm:async()=>parseOverpass({elements:[osm]})};
  const run = days => scan({market:"no",out,catalogue,loaders,now:now+days*86400000});
  const first = await run(0);
  assert.equal(first.candidates[0].classification,"likely-listed");
  await seed("Other");
  assert.equal((await run(1)).candidates[0].classification,"possible-duplicate");
  assert.equal(calls,1);
  const failed = await run(7);
  assert.equal(failed.sources[0].error,"offline");
  assert.equal(failed.sources[0].checkedAt,first.sources[0].checkedAt);
  assert.equal(failed.sources[1].error,undefined);
  assert.equal(failed.candidates.length,2);
  await run(7.5);
  assert.equal(calls,2);
  const saved = JSON.parse(await readFile(join(out,"registry-no.json"),"utf8"));
  assert.equal(saved.candidates.length,2);
  await assert.rejects(scan({market:"ax",out,catalogue,loaders}),/Wrong catalogue/);
});
