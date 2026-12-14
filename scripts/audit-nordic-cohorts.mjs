import { parseArgs } from "node:util";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { validateMarketCatalogue } from "./market-catalogue.mjs";
import { buildNordicCohortReport, cohortCsv, nordicMarkets } from "./nordic-cohort-audit.mjs";

const {values} = parseArgs({options:{
  market:{type:"string"},at:{type:"string"},snapshot:{type:"string"},release:{type:"string"},format:{type:"string",default:"json"},
  days:{type:"string",default:"7"},
}});
const {market,at,snapshot,release,format,days} = values;
if (!nordicMarkets.includes(market) || !/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?Z$/u.test(at??"") ||
    Boolean(snapshot) === Boolean(release) || !["json","csv","rows-csv"].includes(format) ||
    release&&!/^\d{8}T\d{9}Z$/u.test(release)) {
  throw new Error("Usage: node scripts/audit-nordic-cohorts.mjs --market ax|dk|fi|is|no --at UTC-ISO-time (--snapshot PATH | --release ID) [--format json|csv|rows-csv] [--days 1–31]");
}
let bytes;
if(snapshot) bytes=await readFile(snapshot);
else {
  const url="https://voltura.se/swim/data/"+market+"/releases/"+release+"/catalog.v1.json";
  const response=await fetch(url,{signal:AbortSignal.timeout(15000),redirect:"error"});
  if(!response.ok) throw new Error("HTTP "+response.status+" for "+url);
  bytes=Buffer.from(await response.arrayBuffer());
}
const catalogue=JSON.parse(bytes.toString("utf8"));
validateMarketCatalogue(market,catalogue);
const sha256=createHash("sha256").update(bytes).digest("hex");
const report=buildNordicCohortReport(market,catalogue,{at,days:Number(days),snapshot:(release?release+":":"sha256:")+sha256});
process.stdout.write(format==="json"?JSON.stringify(report,null,2)+"\n":cohortCsv(report,format==="rows-csv"));
