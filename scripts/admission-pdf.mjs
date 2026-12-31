import { getDocumentProxy } from "unpdf";
import { normal } from "./stockholm.mjs";

const money = /^(\d+(?: \d{3})*(?:[.,]\d{1,2})?)\s*(?:kr|kronor|:-)?$/iu;
const free = /^(?:gratis|fri entré)$/iu;

export async function readAdmissionPdf(bytes, table) {
  // PDF.js may transfer/detach the buffer. A cached fetch can be shared by
  // multiple venue and tariff readers, so each parser needs its own view.
  const document = await getDocumentProxy(Uint8Array.from(bytes));
  try {
    const page = await document.getPage(table.page);
    const { items } = await page.getTextContent();
    return admissionTableRows(items.filter(item => item.str?.trim()).map(item => ({
      text: normal(item.str), x: item.transform[4], y: item.transform[5],
    })), table);
  } finally {
    await document.loadingTask.destroy();
  }
}

export function admissionTableRows(items, table) {
  if (table.requiredText && items.filter(item => item.text === table.requiredText).length !== 1) {
    throw new Error("Missing unique admission PDF facility scope");
  }
  const starts = table.start ? items.filter(item => item.text === table.start) : [];
  if (table.start && starts.length !== 1) throw new Error("Missing unique admission PDF heading: " + table.start);
  const top = starts[0]?.y ?? Infinity;
  const ends = table.end ? items.filter(item => item.text === table.end && item.y < top) : [];
  if (table.end && !ends.length) throw new Error("Missing end of admission PDF table: " + table.end);
  const bottom = Math.max(...ends.map(item => item.y));
  const labelPattern = new RegExp(table.labels, "iu");
  const context = table.context && new RegExp(table.context, "iu");
  const inRange = (x, [left, right]) => x >= left && x <= right;
  if (table.columnHeading && items.filter(item => item.text === table.columnHeading &&
      inRange(item.x, table.amountX) && item.y > top).length !== 1) {
    throw new Error("Missing unique admission PDF tariff column: " + table.columnHeading);
  }
  const labelCells = items.filter(item => item.y < top && item.y > bottom && inRange(item.x, table.labelX));
  const labels = (table.joinLabelFragments ? labelCells
    .filter(item => !labelCells.some(other => other.x < item.x && Math.abs(other.y - item.y) <= 2))
    .map(item => ({ ...item, text: labelCells.filter(other => Math.abs(other.y - item.y) <= 2)
      .sort((a, b) => a.x - b.x).map(other => other.text).join(" ") }))
    : labelCells).filter(item => labelPattern.test(item.text)).sort((a, b) => b.y - a.y);
  // Some official PDF tables wrap the audience in a second printed line.
  // Read only the reviewed continuation immediately below the label at the
  // same column, and require it to contain no separate amount.
  const continuation = table.labelContinuation;
  const continued = continuation && new RegExp(continuation.first, "u");
  const continuationText = continuation && new RegExp(continuation.next, "u");
  const prices = new Map();
  for (const label of labels) {
    const row = items.filter(item => Math.abs(item.y - label.y) <= 2);
    if (context && !row.some(item => context.test(item.text))) continue;
    const amounts = row.filter(item => inRange(item.x, table.amountX));
    let fullLabel = label.text;
    if (continued?.test(fullLabel)) {
      const tails = labelCells.filter(item => Math.abs(item.x - label.x) <= 2 &&
        label.y - item.y > 2 && label.y - item.y <= continuation.maxGap);
      if (tails.length !== 1 || !continuationText.test(tails[0].text) ||
          items.some(item => Math.abs(item.y - tails[0].y) <= 2 && inRange(item.x, table.amountX))) {
        throw new Error("Missing unique admission PDF label continuation");
      }
      fullLabel += " " + tails[0].text;
    }
    if (amounts.length !== 1 || prices.has(fullLabel)) throw new Error("Ambiguous admission PDF row: " + fullLabel);
    const amount = amounts[0].text;
    const paid = amount.match(money)?.[1];
    if (!paid && !free.test(amount)) throw new Error("Unreadable admission PDF amount: " + label.text);
    prices.set(fullLabel, `${fullLabel} – ${paid ? paid.replace(/[.,]00$/u, "") + " kr" : amount}`);
  }
  if (prices.size !== table.count) throw new Error("Incomplete admission PDF table");
  return [...prices.values()];
}
