import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { DirectoryResult, Point } from "./directory";
import type { Facility, Section } from "./model";
import { icon } from "./icons";
import { facilityOperatorLogo } from "./operator-branding";

export type SwimMap = ReturnType<typeof createMap>;

type MarkerStatus = { kind: string; label: string; hours: string };
const poolIcon = (kind: string) => L.divIcon({ className: `pool-marker ${kind}`, iconSize: [25, 30], iconAnchor: [12, 27] });

function poolPopup(facility: Facility, section: Section, status: MarkerStatus, detailUrl: string, directions: string) {
  const popup = document.createElement("div");
  popup.className = "pool-popup";
  const detail = document.createElement("a");
  detail.href = detailUrl;
  detail.dataset.nav = "detail";
  detail.dataset.mapSection = section.id;
  detail.className = "pool-popup-title";
  detail.textContent = section.name;
  popup.append(detail);
  if (facility.operator) {
    const operator = document.createElement("span");
    operator.className = "popup-operator";
    operator.innerHTML = facilityOperatorLogo(facility);
    popup.append(operator);
  }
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
  return popup;
}

function updatePoolMarker(point: L.Marker, popup: HTMLElement, location: Point, label: string, kind: string, priorKind: string) {
  const active = document.activeElement;
  const markerFocused = point.getElement() === active;
  const content = point.getPopup()?.getContent();
  const focusSelector = content instanceof HTMLElement && content.contains(active)
    ? active?.matches(".pool-popup-title") ? ".pool-popup-title" : ".directions"
    : undefined;
  point.options.title = label;
  point.options.alt = label;
  if (kind !== priorKind) point.setIcon(poolIcon(kind));
  if (!point.getLatLng().equals(location)) point.setLatLng(location);
  point.setPopupContent(popup);
  if (focusSelector) popup.querySelector<HTMLElement>(focusSelector)?.focus({ preventScroll: true });
  if (markerFocused) point.getElement()?.focus({ preventScroll: true });
}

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
  controls: { fullscreen: { open: string; close: string }; locateLabel: string; locateError: string;
    requestLocation: (complete: (found: boolean) => void) => void; fitPoolAndLocation: boolean }) {
  const map = L.map(container, { scrollWheelZoom: false, zoomAnimation: false }).setView([59.33, 18.02], 11);
  addFullscreenToggle(map, surface, controls.fullscreen);
  const attribution = '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
  const base = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution, maxZoom: 19, minZoom: 4, referrerPolicy: "strict-origin-when-cross-origin",
  });
  let errors = 0;
  base.on("loading", () => { errors = 0; onError(false); });
  base.on("tileerror", () => { if (++errors >= 3) onError(true); });
  base.addTo(map);
  const markers = L.layerGroup().addTo(map);
  const markerBySection = new Map<string, { point: L.Marker; kind: string; payload: string }>();
  let userLocation: L.Marker | undefined;
  let lastIds = "";
  let markerSignature = "";
  const locateControl = document.createElement("div");
  locateControl.className = "map-location-control";
  const locate = document.createElement("button");
  locate.type = "button";
  locate.className = "icon-button map-location-toggle";
  locate.title = controls.locateLabel;
  locate.setAttribute("aria-label", controls.locateLabel);
  locate.innerHTML = icon("nearby", 22);
  const locateMessage = document.createElement("span");
  locateMessage.className = "map-location-message";
  locateMessage.setAttribute("role", "status");
  locateMessage.hidden = true;
  locateMessage.textContent = controls.locateError;
  locateControl.append(locate, locateMessage);
  L.DomEvent.disableClickPropagation(locateControl);
  locate.addEventListener("click", () => {
    locateMessage.hidden = true;
    const restoreFocus = document.activeElement === locate;
    controls.requestLocation(found => {
      if (!locateControl.isConnected) return;
      if (!found || !userLocation) {
        locateMessage.hidden = false;
        if (restoreFocus) locate.focus({ preventScroll: true });
        return;
      }
      if (!controls.fitPoolAndLocation) {
        map.setView(userLocation.getLatLng(), Math.max(map.getZoom(), 12), { animate: false });
      }
      if (restoreFocus) userLocation.getElement()?.focus({ preventScroll: true });
    });
  });
  const control = new L.Control({ position: "bottomleft" });
  control.onAdd = () => locateControl;
  control.addTo(map);
  return {
    update(results: DirectoryResult[], position: Point | undefined, positionLabel: string, link: (id: string, area?: string) => string, directions: string,
      describe: (result: DirectoryResult, section: Section) => MarkerStatus, locating = false) {
      const positionChanged = Boolean(position) !== Boolean(userLocation);
      const positionMovedOut = controls.fitPoolAndLocation && position && userLocation &&
        !userLocation.getLatLng().equals(position) && !map.getBounds().contains(position);
      locate.disabled = locating;
      locate.hidden = Boolean(position);
      if (position) {
        locateMessage.hidden = true;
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
      const items = results.flatMap(result => result.sections.flatMap(section => {
        const { id, name, address, location } = section;
        if (!location) return [];
        const { facility } = result;
        const status = describe(result, section);
        const detailUrl = link(facility.id, facility.sections.length > 1 ? id : undefined);
        const payload = JSON.stringify([id, name, address, location, status, facility.operator, detailUrl, directions]);
        return [{ facility, section, location, status, detailUrl, payload }];
      })).sort((a, b) => a.section.id.localeCompare(b.section.id));
      const signature = JSON.stringify(items.map(item => item.payload));
      if (signature === markerSignature && !positionChanged && !positionMovedOut) return;
      markerSignature = signature;
      const bounds = L.latLngBounds([]);
      const visibleIds = new Set(items.map(item => item.section.id));
      for (const [id, { point }] of markerBySection) {
        if (visibleIds.has(id)) continue;
        markers.removeLayer(point);
        markerBySection.delete(id);
      }
      for (const { facility, section, location, status, detailUrl, payload } of items) {
        bounds.extend(location);
        const existing = markerBySection.get(section.id);
        if (existing?.payload === payload) continue;
        const label = `${section.name} · ${status.label}`;
        const popup = poolPopup(facility, section, status, detailUrl, directions);
        const point = existing?.point ?? L.marker(location, { title: label, alt: label, icon: poolIcon(status.kind) });
        if (existing) updatePoolMarker(point, popup, location, label, status.kind, existing.kind);
        else point.bindPopup(popup, { autoPanPadding: [16, 16], maxWidth: 250 }).addTo(markers);
        markerBySection.set(section.id, { point, kind: status.kind, payload });
        const element = point.getElement();
        if (element) {
          element.title = label;
          element.setAttribute("aria-label", label);
          element.dataset.mapSection = section.id;
        }
      }
      const ids = [...visibleIds].join("|");
      if (position && (controls.fitPoolAndLocation || !bounds.isValid() || bounds.pad(0.35).contains(position))) bounds.extend(position);
      if ((ids !== lastIds || positionChanged || positionMovedOut) && bounds.isValid()) {
        map.fitBounds(bounds, { maxZoom: 14, padding: [28, 28], animate: false });
      }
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
      if (section) markerBySection.get(section)?.point.getElement()?.focus({ preventScroll: true });
    },
    resize() { map.invalidateSize(); },
    destroy() { surface.close(); map.remove(); },
  };
}
