// cheerio-select 2 and css-select 5 still expect isTag on their DomUtils adapter.
// Keep the patched traversal code and supply the original type guard from domhandler.
export * from "domutils-upstream";
export { isTag } from "domhandler";
