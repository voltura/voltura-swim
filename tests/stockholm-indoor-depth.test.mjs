import assert from "node:assert/strict";
import test from "node:test";
import { cityIndoorDepthNotes } from "../scripts/stockholm.mjs";

test("Stockholm depth evidence is exact-venue, bounded and rejects conflicting measurements", () => {
  const item = {id:"husbybadet",environment:"indoor",url:"https://motionera.stockholm/trana-gymma-simma/husbybadet/"};
  const rows = ["25-metersbassäng. Djup 1,2–4 meter, temperatur 27 grader.",
    "Undervisningsbassäng. Djup 0,7–0,95 meter, temperatur 29 grader."];
  assert.deepEqual(cityIndoorDepthNotes(item,"Husbybadet",rows),
    ["25-metersbassängen: 1,2–4 m djup.", "Undervisningsbassängen: 0,7–0,95 m djup."]);
  assert.deepEqual(cityIndoorDepthNotes(item,"Husbybadet",[...rows,rows[0].replace("1,2–4","1,5–4")]),
    ["Undervisningsbassängen: 0,7–0,95 m djup."]);
  assert.deepEqual(cityIndoorDepthNotes({...item,url:item.url.replace("husbybadet","hogdalens-simhall")},"Husbybadet",rows),[]);
  assert.deepEqual(cityIndoorDepthNotes(item,"Högdalens simhall",rows),[]);
});
