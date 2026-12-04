import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { load } from "cheerio";
import { stockholmLongCourseBody } from "../src/stockholm-long-course.ts";

const catalogue = JSON.parse(await readFile(new URL("../public/data/catalog.v1.json", import.meta.url), "utf8"));

test("the Stockholm guide distinguishes Eriksdal's areas and the covered Nälsta pool", () => {
  const page = load(stockholmLongCourseBody(catalogue, "sv", path => "/sv/" + path));
  assert.equal(page('section[aria-labelledby="long-course-indoor"] h3 a[href="/sv/bad/eriksdalsbadet/?area=eriksdalsbadet"]').length, 1);
  assert.equal(page('section[aria-labelledby="long-course-outdoor"] h3 a[href="/sv/bad/eriksdalsbadet/?area=eriksdalsbadets-utomhusbassanger"]').length, 1);
  assert.equal(page('section[aria-labelledby="long-course-covered"] h3 a[href^="/sv/bad/nalstabadet/"]').length, 1);
  assert.equal(page('h3 a[href^="/sv/bad/medley-vilundabadet/"]').length, 0);
});

test("the guide links to a stable 50 m timetable and avoids dated timetable PDFs", () => {
  const page = load(stockholmLongCourseBody(catalogue, "en", path => "/" + path));
  assert.equal(page('.long-course-links a[href="https://www.medley.se/taby-simhall/bassangschema/"]').length, 1);
  assert.equal(page('.long-course-links a[href$=".pdf"]').length, 0);
});
