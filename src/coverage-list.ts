import { escape as e } from "./html.ts";

export function coverageRow(base: string, code: string, name: string, url: string, countLabel: string, details = "", arms = `${code}.png`) {
  return `<li><a href="${e(url)}">
    <span class="coverage-place">${arms ? `<img src="${base}arms/${arms}" width="30" height="32" loading="lazy" decoding="async" alt="">` : ""}<span>${e(name)}</span></span>
    <span class="coverage-meta"><span class="coverage-count">${e(countLabel)}</span>${details}</span>
  </a></li>`;
}
