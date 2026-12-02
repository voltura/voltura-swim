import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { DirectoryResult, Point } from "./directory";
import type { Section } from "./model";
import { icon } from "./icons";
import { facilityOperatorLogo } from "./operator-branding";

export type SwimMap = ReturnType<typeof createMap>;

function addFullscreenToggle(map: L.Map, surface: HTMLDialogElement, labels: { open: string; close: string }) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "icon-button map-fullscreen-toggle";
  button.setAttribute("aria-controls", surface.id);
  L.DomEvent.disableClickPropagation(button);

  let fullscreen = false;
  let scroll: [number, number] = [0, 0];
  const updateToggle = () => {
    const label = fullscreen ? labels.close : labels.open;
    button.title = label;
    button.setAttribute("aria-label", label);
    button.setAttribute("aria-expanded", String(fullscreen));
    button.innerHTML = icon(fullscreen ? "exitFullscreen" : "fullscreen", 22);
  };
  const setFullscreen = (expanded: boolean) => {
    fullscreen = expanded;
    if (expanded) scroll = [window.scrollX, window.scrollY];
    surface.close();
    surface.classList.toggle("is-fullscreen", expanded);
    if (expanded) surface.showModal();
    else {
      surface.show();
      window.scrollTo(...scroll);
    }
    updateToggle();
    map.invalidateSize({ animate: false });
    button.focus({ preventScroll: true });
  };

  button.addEventListener("click", () => setFullscreen(!fullscreen));
  surface.addEventListener("cancel", event => {
    if (!fullscreen) return;
    event.preventDefault();
    setFullscreen(false);
  });
  updateToggle();
  const control = new L.Control({ position: "topright" });
  control.onAdd = () => button;
  control.addTo(map);
}

export function createMap(container: HTMLElement, surface: HTMLDialogElement, onError: (failed: boolean) => void,
  fullscreenLabels: { open: string; close: string }) {
  const map = L.map(container, { scrollWheelZoom: false, zoomAnimation: false }).setView([59.33, 18.02], 11);
  addFullscreenToggle(map, surface, fullscreenLabels);
  const attribution = '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
  const base = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution, maxZoom: 19, minZoom: 4, referrerPolicy: "strict-origin-when-cross-origin",
  });
  let errors = 0;
  base.on("loading", () => { errors = 0; onError(false); });
  base.on("tileerror", () => { if (++errors >= 3) onError(true); });
  base.addTo(map);
  const markers = L.layerGroup().addTo(map);
  const markerBySection = new Map<string, L.Marker>();
  let userLocation: L.Marker | undefined;
  let lastIds = "";
  let markerSignature = "";
  return {
    update(results: DirectoryResult[], position: Point | undefined, positionLabel: string, link: (id: string, area?: string) => string, directions: string,
      describe: (result: DirectoryResult, section: Section) => { kind: string; label: string; hours: string }) {
      const positionChanged = Boolean(position) !== Boolean(userLocation);
      if (position) {
        if (!userLocation) {
          userLocation = L.marker(position, { title: positionLabel, alt: positionLabel, zIndexOffset: 1000,
            icon: L.divIcon({ className: "user-location-marker", iconSize: [18, 18], iconAnchor: [9, 9] }) }).addTo(map);
          const description = document.createElement("span");
          description.textContent = positionLabel;
          userLocation.bindTooltip(description).bindPopup(description.cloneNode(true) as HTMLElement);
          userLocation.getElement()?.setAttribute("aria-label", positionLabel);
        } else userLocation.setLatLng(position);
      } else {
        userLocation?.remove();
        userLocation = undefined;
      }
      const items = results.flatMap(result => result.sections.map(section => ({ result, section, status: describe(result, section) })));
      const signature = JSON.stringify([directions, items.map(({ result, section, status }) =>
        [section.id, section.location, status, result.facility.operator, link(result.facility.id, section.id)])]);
      if (signature === markerSignature && !positionChanged) return;
      markerSignature = signature;
      markers.clearLayers();
      markerBySection.clear();
      const bounds = L.latLngBounds([]);
      for (const { result: { facility }, section, status } of items) {
          if (!section.location) continue;
          bounds.extend(section.location);
          const point = L.marker(section.location, { title: section.name + " · " + status.label, alt: section.name + " · " + status.label,
            icon: L.divIcon({ className: `pool-marker ${status.kind}`, iconSize: [25, 30], iconAnchor: [12, 27] }) });
          const popup = document.createElement("div");
          const detail = document.createElement("a");
          detail.href = link(facility.id, facility.sections.length > 1 ? section.id : undefined);
          detail.dataset.nav = "detail";
           detail.dataset.mapSection = section.id;
          detail.textContent = section.name;
          const operator = document.createElement("span");
          operator.className = "popup-operator";
          operator.innerHTML = facilityOperatorLogo(facility);
          popup.className = "pool-popup";
          detail.className = "pool-popup-title";
          popup.append(detail);
          if (facility.operator) popup.append(operator);
          const statusLine = document.createElement("span");
          statusLine.className = "badge " + status.kind;
          statusLine.textContent = status.label;
          popup.append(statusLine);
          if (status.hours) {
            const hours = document.createElement("p");
            hours.className = "pool-popup-hours";
            hours.textContent = status.hours;
            popup.append(hours);
          }
          if (section.address) {
            const address = document.createElement("p");
            address.textContent = section.address;
            popup.append(address);
          }
          const button = document.createElement("button");
          button.type = "button";
          button.className = "button directions";
          button.dataset.directions = facility.id;
          button.dataset.area = section.id;
          button.innerHTML = icon("directions", 16);
          button.append(directions);
          popup.append(button);
          point.bindPopup(popup, { autoPanPadding: [16, 16], maxWidth: 250 }).addTo(markers);
           markerBySection.set(section.id, point);
           const element = point.getElement();
           if (element) {
             element.setAttribute("aria-label", `${section.name} · ${status.label}`);
             element.dataset.mapSection = section.id;
           }
      }
      const ids = results.flatMap(result => result.sections.map(section => section.id)).sort().join("|");
      if (position && (!bounds.isValid() || bounds.pad(0.35).contains(position))) bounds.extend(position);
      if ((ids !== lastIds || positionChanged) && bounds.isValid()) map.fitBounds(bounds, { maxZoom: 14, padding: [28, 28], animate: false });
      lastIds = ids;
    },
    viewport() {
      const { lat, lng } = map.getCenter();
      return { center: [lat, lng] as Point, zoom: map.getZoom() };
    },
    focusedSection() {
      const active = document.activeElement;
      return active instanceof HTMLElement && container.contains(active) ? active.dataset.mapSection : undefined;
    },
    restoreViewport(viewport: { center: Point; zoom: number }, section?: string) {
      map.setView(viewport.center, viewport.zoom, { animate: false });
      if (section) markerBySection.get(section)?.getElement()?.focus({ preventScroll: true });
    },
    resize() { map.invalidateSize(); },
    destroy() { surface.close(); map.remove(); },
  };
}
