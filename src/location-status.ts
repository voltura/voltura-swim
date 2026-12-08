import { escape as e } from "./html.ts";
import { icon } from "./icons.ts";

type Tone = "info" | "warning";

export function locationStatusContent(message: string, tone?: Tone) {
  return message ? `${tone ? icon(tone, 19) : ""}<span>${e(message)}</span>` : "";
}

export function updateLocationStatus(element: HTMLElement, message: string, tone?: Tone) {
  if (element.textContent === message && element.dataset.locationStatus === tone) return;
  if (tone) element.dataset.locationStatus = tone;
  else delete element.dataset.locationStatus;
  element.innerHTML = locationStatusContent(message, tone);
}
