import { addDays } from "../src/availability.ts";
import { clockRanges, dateOf, lines, weekdays } from "./swedish-timetable.mjs";
import { normal } from "./stockholm.mjs";

const fullHeader = "Veckodag|Aspenbadet|Vendelbadet";
const holidayHeading = "#svid12_452a0c1f18b8cf0db50caf47";
const roles = new Map([["aspenbadet",1],["vendelbadet",2],["bjorkangsbadet",0]]);

export function tierpChristmas($, venue, today) {
  const column = roles.get(venue.id);
  if (column === undefined || venue.environment === "outdoor") return new Map();
  const marker = $("main " + holidayHeading).filter((_, node) => /^Jullov,/iu.test(normal($(node).text())));
  if (!marker.length) return new Map();
  const fall = $("main h2").toArray().flatMap(node => {
    const m = normal($(node).text()).match(/^Öppettider hösten (20\d{2})$/iu);
    return m ? [Number(m[1])] : [];
  });
  const title = normal(marker.text()).match(/^Jullov,\s*(\d{1,2}) december\s*[-–]\s*(\d{1,2}) januari$/iu);
  if (marker.length !== 1 || fall.length !== 1 || !title) throw new Error("Unclear Tierp Christmas edition");
  const year = fall[0];
  const from = dateOf(title[1] + " december", today, year);
  const to = dateOf(title[2] + " januari", today, year + 1);
  if (!from || !to || to > addDays(from, 31)) throw new Error("Invalid Tierp Christmas date span");
  const site = marker.parent();
  const output = new Map();
  if (column === 0) {
    const text = lines($, site.find("p")).filter(line => /^Björkängsbadet har öppet fredag/iu.test(line));
    const breakText = text[0]?.match(/^Björkängsbadet har öppet fredag (\d{1,2}) december kl\.\s*[\d.:]+[-–][\d.:]+ och (\d{1,2}) december kl\.\s*[\d.:]+[-–][\d.:]+,\s*sedan är det julstängt och åter öppet (\p{L}+) (\d{1,2}) januari[.]$/iu);
    const last = breakText && dateOf(breakText[2] + " december", today, year);
    const next = breakText && dateOf(breakText[4] + " januari", today, year + 1);
    if (text.length !== 1 || !last || !next || !new Date(next).getTime() ||
      addDays(last, 2) !== from || next > to || weekdays[(new Date(next).getUTCDay()+6)%7] !== breakText[3].toLowerCase().replace(/en$/u,"")) {
      throw new Error("Unclear Björkäng Christmas closure");
    }
    for (let d=addDays(last,1); d<next; d=addDays(d,1)) output.set(d,[]);
    return output;
  }
  const paragraphs = lines($, site.find("p"));
  const cutoffProof = column === 1 ? /^Aspenbadet stänger kassorna och bassängerna (\d+) min före utsatt tid[.]$/iu
    : /^Vendelbadet stänger kassan och bassängen stänger (\d+) min före utsatt tid[.]$/iu;
  const cutoffs = paragraphs.flatMap(line => {
    const m = line.match(cutoffProof);
    return m ? [Number(m[1])] : [];
  });
  const tables = site.find("table").toArray().map(node =>
    $(node).find("tr").toArray().map(row => $(row).children("th,td").toArray().map(cell => lines($,$(cell)))))
    .flatMap(rows => {
      const header = rows.map(row => row.map(cell => cell.join(" ")).join("|"));
      const index = header.indexOf(fullHeader);
      if (index < 0 || index > 1 || header.lastIndexOf(fullHeader) !== index) return [];
      if (index === 1 && !header[0].startsWith("Kollar du i mobilen?")) return [];
      return [rows.slice(index)];
    });
  if (cutoffs.length !== 1 || !(cutoffs[0] > 0 && cutoffs[0] <= 60) || tables.length !== 1) {
    throw new Error("Unclear Tierp Christmas pool or cutoff");
  }
  let expected = from;
  for (const cells of tables[0].slice(1)) {
    const label = cells[0]?.join(" ") ?? "";
    const match = label.match(/^(\p{L}+(?:\s+jul)?) (\d{1,2}) (december|januari)$/iu);
    const date = match && dateOf(match[2] + " " + match[3],today,year + Number(match[3].toLowerCase() === "januari"));
    if (cells.length !== 3 || date !== expected || date > to) throw new Error("Unclear Tierp Christmas row");
    const day = weekdays[(new Date(date).getUTCDay()+6)%7];
    if (weekdays.includes(match[1].toLowerCase()) && day !== match[1].toLowerCase()) throw new Error("Wrong Tierp Christmas weekday");
    const text = cells[column];
    if (text.length === 1 && /^stängt$/iu.test(text[0])) {
      output.set(date,[]);
    } else {
      const blocks = text.filter(line => !/^\(Kvällssimskolan startar\b/iu.test(line)).map(line => {
        const m = line.match(/^(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})(?:\s+(Bad|Endast motionss?im|Kvällssimskola så bassängen är stängd[.]?))?$/iu);
        const clocks = m && clockRanges(m[1]);
        if (clocks?.length !== 1) throw new Error("Unclear Tierp public Christmas interval");
        return { clock: clocks[0], school: /kvällssimskola/iu.test(m[2] ?? ""), lap: /motions/iu.test(m[2] ?? "") };
      });
      if (!blocks.length || blocks.some((block,i) => i>0 && block.clock.start < blocks[i-1].clock.end)) {
        throw new Error("Overlapping or missing Tierp Christmas time bands");
      }
      const close = blocks.at(-1).clock.end - cutoffs[0];
      output.set(date,blocks.flatMap(({clock,school,lap}) =>
        !school && Math.min(clock.end,close) > clock.start
          ? [{start:clock.start,end:Math.min(clock.end,close),...(lap && {note:"Endast motionssim"})}]
          : []));
    }
    expected = addDays(expected,1);
  }
  if (expected !== addDays(to,1)) throw new Error("Incomplete Tierp Christmas dates");
  return output;
}

