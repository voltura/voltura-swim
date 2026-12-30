import { httpsUrl } from "./html";
import { marketInfo } from "./markets";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { revealMapSurface } from "./map-scroll";
import type { DirectoryResult, Point } from "./directory";
import type { Facility, Section } from "./model";
import { icon } from "./icons";
import { updateLocationStatus } from "./location-status";
import { facilityOperatorLogo } from "./operator-branding";

export type SwimMap = ReturnType<typeof createMap>;

type MarkerStatus = { kind: string; label: string; hours: string; cover?: { url: string; key: string } };
type MapLocation = { section: Section; location: Point; status: MarkerStatus; detailUrl: string };
type ClusterLocation = MapLocation & { pin: L.Marker };
const primaryPulseDuration = 650;
const primaryPulseCount = 3;
const poolIcon = (kind: string, nearby: boolean) => L.divIcon({ className: `pool-marker ${kind}${nearby ? " nearby" : ""}`,
  iconSize: nearby ? [44, 44] : [25, 30], iconAnchor: nearby ? [22, 33] : [12, 27] });

function clusterList(locations: MapLocation[]) {
  const list = document.createElement("ul");
  list.className = "pool-cluster-list";
  for (const { section, status, detailUrl } of locations) {
    const row = document.createElement("li");
    const link = document.createElement("a");
    link.href = detailUrl;
    link.dataset.nav = "detail";
    link.dataset.mapSection = section.id;
    link.className = "pool-popup-title";
    link.textContent = section.name;
    const badge = document.createElement("span");
    badge.className = "badge " + status.kind;
    badge.textContent = status.label;
    row.append(link, badge);
    list.append(row);
  }
  return list;
}

function createClusters(map: L.Map, markers: L.LayerGroup, label: (count: number) => string,
  primaryLocation?: () => L.LatLng | undefined) {
  const layer = L.layerGroup().addTo(map);
  const clusters = new Map<string, { marker: L.Marker; locations: ClusterLocation[] }>();
  const clusterBySection = new Map<string, L.Marker>();
  let locations: ClusterLocation[] = [];
  let ungroupedZoom: number | undefined;
  let openList: { key: string; popup: L.Popup } | undefined;

  function activate(key: string) {
    const cluster = clusters.get(key)!;
    const bounds = L.latLngBounds(cluster.locations.map(item => item.location));
    const center = bounds.getCenter();
    const zoom = map.getZoom();
    if (zoom < map.getMaxZoom() && !bounds.getSouthWest().equals(bounds.getNorthEast())) {
      const restoreFocus = document.activeElement === cluster.marker.getElement();
      const first = cluster.locations[0];
      map.setView(center, Math.min(map.getMaxZoom(), zoom + 2), { animate: false });
      if (restoreFocus) (clusterBySection.get(first.section.id) ?? first.pin).getElement()?.focus({ preventScroll: true });
      return;
    }

    const popup = L.popup({ maxWidth: 280 }).setLatLng(cluster.marker.getLatLng()).setContent(clusterList(cluster.locations)).openOn(map);
    openList = { key, popup };
    const element = popup.getElement();
    if (document.activeElement === cluster.marker.getElement()) {
      element?.querySelector<HTMLAnchorElement>(".pool-cluster-list a")?.focus({ preventScroll: true });
    }
  }

  map.on("popupclose", ({ popup }: L.PopupEvent) => {
    if (popup !== openList?.popup) return;
    const marker = clusters.get(openList.key)?.marker;
    openList = undefined;
    const active = document.activeElement;
    if (active === document.body || popup.getElement()?.contains(active)) marker?.getElement()?.focus({ preventScroll: true });
  });

  const render = () => {
    clusterBySection.clear();
    const bounds = primaryLocation ? map.getBounds() : undefined;
    const primary = primaryLocation?.();
    const primaryCenter = primary && map.latLngToContainerPoint(primary).subtract([0, 13]);
    const grouping = ungroupedZoom === undefined || map.getZoom() < ungroupedZoom;
    const groups: { anchor: L.Point; locations: ClusterLocation[] }[] = [];
    for (const location of locations) {
      if (bounds && !bounds.contains(location.location)) {
        if (markers.hasLayer(location.pin)) markers.removeLayer(location.pin);
        continue;
      }
      const anchor = map.project(location.location);
      const group = grouping ? groups.find(candidate => candidate.anchor.distanceTo(anchor) <= 48) : undefined;
      if (group) group.locations.push(location);
      else groups.push({ anchor, locations: [location] });
    }

    const activeKeys = new Set<string>();
    for (const group of groups) {
      const { locations: members } = group;
      if (members.length === 1) {
        const { pin } = members[0];
        if (!markers.hasLayer(pin)) markers.addLayer(pin);
        continue;
      }
      for (const { pin } of members) markers.removeLayer(pin);
      const key = JSON.stringify(members.map(item => item.section.id));
      activeKeys.add(key);
      // Keep circles at the separated group anchors. Zooming still uses the group's center.
      const count = members.length;
      const size = count >= 100 ? 48 : count >= 10 ? 42 : 36;
      let location: L.LatLngExpression = members[0].location;
      if (primaryCenter) {
        const anchor = map.latLngToContainerPoint(location);
        const radius = size / 2;
        const gap = radius + 18;
        const offset = anchor.subtract(primaryCenter);
        if (Math.abs(offset.x) < gap && Math.abs(offset.y) < gap) {
          const dx = offset.x < 0 ? -gap : gap;
          const dy = offset.y < 0 ? -gap : gap;
          const viewport = map.getSize();
          const candidates = [L.point(dx, 0), L.point(-dx, 0), L.point(0, dy), L.point(0, -dy)].map(delta => primaryCenter.add(delta))
            .filter(point => point.x >= radius && point.x <= viewport.x - radius && point.y >= radius && point.y <= viewport.y - radius);
          const clear = candidates.find(point => groups.every(other => other === group ||
            point.distanceTo(map.latLngToContainerPoint(other.locations[0].location)) >= radius + 24));
          const shifted = clear ?? candidates[0];
          if (shifted) location = map.containerPointToLatLng(shifted);
        }
      }
      let cluster = clusters.get(key);
      if (cluster) {
        cluster.locations = members;
        if (!cluster.marker.getLatLng().equals(location)) cluster.marker.setLatLng(location);
      } else {
        const text = label(count);
        const marker = L.marker(location, {
          title: text,
          icon: L.divIcon({ className: "pool-cluster", html: String(count), iconSize: [size, size] }),
        }).addTo(layer);
        marker.getElement()?.setAttribute("aria-label", text);
        marker.getElement()?.addEventListener("keydown", event => {
          if (event.key !== " " && event.key !== "Enter") return;
          event.preventDefault();
          activate(key);
        });
        marker.on("click", () => activate(key));
        cluster = { marker, locations: members };
        clusters.set(key, cluster);
      }
      for (const { section } of members) clusterBySection.set(section.id, cluster.marker);
    }
    for (const [key, { marker }] of clusters) {
      if (activeKeys.has(key)) continue;
      layer.removeLayer(marker);
      clusters.delete(key);
    }

    if (!openList) return;
    const { key, popup } = openList;
    const cluster = clusters.get(key);
    if (!cluster) {
      popup.remove();
      return;
    }
    const list = clusterList(cluster.locations);
    const focused = document.activeElement;
    const section = focused instanceof HTMLElement && popup.getElement()?.contains(focused) ? focused.dataset.mapSection : undefined;
    popup.setLatLng(cluster.marker.getLatLng()).setContent(list);
    if (section) [...list.querySelectorAll("a")].find(link => link.dataset.mapSection === section)?.focus({ preventScroll: true });
  };
  map.on(primaryLocation ? "moveend resize" : "zoomend", render);
  return {
    markerFor(section: string) { return clusterBySection.get(section); },
    update(next: ClusterLocation[], openingZoom?: number) {
      locations = next;
      ungroupedZoom = openingZoom;
      render();
    },
  };
}

function poolPopup(facility: Facility, section: Section, status: MarkerStatus, detailUrl: string, directions: string) {
  const popup = document.createElement("div");
  popup.className = "pool-popup";
  const detail = document.createElement("a");
  detail.href = detailUrl;
  detail.dataset.nav = "detail";
  detail.dataset.mapSection = section.id;
  detail.className = "pool-popup-title";
  detail.textContent = section.name;
  if (status.cover && httpsUrl(status.cover.url) !== "#") {
    detail.dataset.cover = status.cover.url;
    detail.dataset.thumbnail = status.cover.key;
  }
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

// Measure the actual translated text before spending the remaining map space on a photo.
function fitPopupCover(popup: L.Popup, size: L.Point) {
  const frame = popup.getElement();
  const link = frame?.querySelector<HTMLAnchorElement>(".pool-popup-title[data-cover]");
  if (!frame || !link || !link.dataset.cover) return;
  const updateLayout = () => {
    const focused = document.activeElement;
    popup.update();
    if (focused instanceof HTMLElement && frame.contains(focused)) focused.focus({ preventScroll: true });
  };
  const previous = link.querySelector<HTMLImageElement>("img");
  const image = previous ?? document.createElement("img");
  image.alt = "";
  image.decoding = "async";
  image.referrerPolicy = "no-referrer";
  image.className = "pool-popup-cover";
  image.dataset.thumbnail = link.dataset.thumbnail;
  link.prepend(image);
  const fits = () => frame.offsetHeight + 64 <= size.y && frame.offsetWidth + 32 <= size.x;
  image.classList.toggle("landscape", size.x >= 540);
  if (!fits()) image.classList.remove("landscape");
  if (!fits() || (!image.classList.contains("landscape") && link.scrollWidth > link.clientWidth + 1)) {
    image.remove();
    if (previous) updateLayout();
    return;
  }
  if (!previous) {
    image.onerror = () => {
      image.remove();
      delete link.dataset.cover;
      if (frame.contains(link)) updateLayout();
    };
    image.src = link.dataset.cover;
  }
  updateLayout();
}

function updatePoolMarker(point: L.Marker, popup: HTMLElement, location: Point, label: string, kind: string, priorKind: string, nearby: boolean) {
  const active = document.activeElement;
  const marker = point.getElement();
  const markerFocused = marker === active;
  const content = point.getPopup()?.getContent();
  const focusSelector = content instanceof HTMLElement && content.contains(active)
    ? active?.matches(".pool-popup-title") ? ".pool-popup-title" : ".directions"
    : undefined;
  point.options.title = label;
  point.options.alt = label;
  if (kind !== priorKind) {
    // Leaflet clears the marker contents when it changes the icon.
    const halo = marker?.querySelector(".facility-pin-halo");
    point.setIcon(poolIcon(kind, nearby));
    if (halo) point.getElement()?.append(halo);
  }
  if (!point.getLatLng().equals(location)) point.setLatLng(location);
  point.setPopupContent(popup);
  if (focusSelector) popup.querySelector<HTMLElement>(focusSelector)?.focus({ preventScroll: true });
  if (markerFocused) point.getElement()?.focus({ preventScroll: true });
}

function addFullscreenToggle(map: L.Map, surface: HTMLDialogElement, labels: { open: string; close: string }) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "icon-button fullscreen-toggle map-fullscreen-toggle";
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
  controls: { fullscreen: { open: string; close: string }; locateLabel: string; locatePending: string; locateError: string;
    zoom: { in: string; out: string }; leafletAbout: string; closePopup: string;
    requestLocation: (complete: (found: boolean) => void) => void; primarySectionId?: string;
    clusterLabel?: (count: number) => string }) {
  const { primarySectionId } = controls;
  const map = L.map(container, { scrollWheelZoom: false, zoomAnimation: false, zoomControl: false }).setView([...marketInfo.centre], 11);
  L.control.zoom({ zoomInTitle: controls.zoom.in, zoomOutTitle: controls.zoom.out }).addTo(map);
  const attributionPrefix = map.attributionControl.options.prefix;
  if (typeof attributionPrefix === "string") {
    const leafletAttribution = document.createElement("template");
    leafletAttribution.innerHTML = attributionPrefix;
    leafletAttribution.content.querySelector("a")?.setAttribute("title", controls.leafletAbout);
    map.attributionControl.setPrefix(leafletAttribution.innerHTML);
  }
  let currentPopup: L.Popup | undefined;
  map.on("popupclose", () => { currentPopup = undefined; });
  map.on("resize", () => { if (currentPopup) fitPopupCover(currentPopup, map.getSize()); });
  map.on("popupopen", ({ popup }) => {
    currentPopup = popup;
    fitPopupCover(popup, map.getSize());
    popup.getElement()?.querySelector(".leaflet-popup-close-button")?.setAttribute("aria-label", controls.closePopup);
  });
  // The marker and popup controls have button roles. Leaflet handles Enter
  // on keypress but leaves Space to scroll the page.
  container.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "Escape") {
      // Leaflet also listens on document and may consume Escape after a
      // popup has closed. Leave the second press for the native dialog.
      if (currentPopup || surface.matches(":modal")) event.stopPropagation();
      if (currentPopup) {
        event.preventDefault();
        currentPopup.remove();
      }
      return;
    }
    const target = event.target;
    if (!(target instanceof HTMLElement) || event.key !== " " && event.key !== "Enter") return;
    if (target.matches(".leaflet-popup-close-button") && event.key === " ") {
      event.preventDefault();
      target.click();
      return;
    }
    if (!target.matches(".pool-marker, .user-location-marker")) return;
    event.preventDefault();
    target.click();
    currentPopup?.getElement()?.querySelector<HTMLElement>(".pool-popup-title, .leaflet-popup-close-button")
      ?.focus({ preventScroll: true });
  });
  const restorePinFocus = (point: L.Marker) => {
    point.on("popupclose", ({ popup }) => {
      if (popup.getElement()?.contains(document.activeElement) || document.activeElement === document.body) {
        point.getElement()?.focus({ preventScroll: true });
      }
    });
  };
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
  const primaryLocation = primarySectionId ? () => markerBySection.get(primarySectionId)?.point.getLatLng() : undefined;
  const clusters = controls.clusterLabel ? createClusters(map, markers, controls.clusterLabel, primaryLocation) : undefined;
  let primaryPulseStartedAt: number | undefined;
  let primaryPinObserver: IntersectionObserver | undefined;
  let userLocation: L.Marker | undefined;
  let lastFramingKey = "";
  let openingZoom: number | undefined;
  let markerSignature = "";
  const locateControl = document.createElement("div");
  locateControl.className = "map-location-control";
  if (primarySectionId) locateControl.classList.add("map-location-detail");
  const locate = document.createElement("button");
  locate.type = "button";
  locate.className = "icon-button map-location-toggle";
  locate.title = controls.locateLabel;
  locate.setAttribute("aria-label", controls.locateLabel);
  locate.innerHTML = icon("nearby", 22);
  if (primarySectionId) locate.append(controls.locateLabel);
  const locateMessage = document.createElement("span");
  locateMessage.className = "map-location-message";
  locateMessage.setAttribute("role", "status");
  locateMessage.hidden = true;
  locateControl.append(locate, locateMessage);
  L.DomEvent.disableClickPropagation(locateControl);
  function syncLocationControl() {
    const positionVisible = Boolean(userLocation && map.getBounds().contains(userLocation.getLatLng()));
    const marker = userLocation?.getElement();
    if (marker) marker.tabIndex = positionVisible ? 0 : -1;
    locate.hidden = positionVisible;
  }
  const fitPadding = L.point(28, 28);
  const maxFitZoom = 14;
  function fit(bounds: L.LatLngBounds) {
    map.fitBounds(bounds, { maxZoom: maxFitZoom, padding: fitPadding, animate: false });
  }
  map.on("moveend resize", syncLocationControl);
  function syncDetailMarkers() {
    const bounds = map.getBounds();
    for (const [id, { point }] of markerBySection) {
      if (id === primarySectionId || bounds.contains(point.getLatLng())) markers.addLayer(point);
      else if (markers.hasLayer(point)) markers.removeLayer(point);
    }
  }
  if (primarySectionId && !clusters) map.on("moveend resize", syncDetailMarkers);
  locate.addEventListener("click", () => {
    locateMessage.hidden = true;
    const restoreFocus = document.activeElement === locate;
    const showLocation = (found: boolean) => {
      if (!locateControl.isConnected) return;
      // The control can lose focus when disabled during acquisition.
      const returnFocus = restoreFocus && (document.activeElement === locate || document.activeElement === document.body);
      if (!found || !userLocation) {
        updateLocationStatus(locateMessage, controls.locateError, "warning");
        locateMessage.hidden = false;
        if (returnFocus) locate.focus({ preventScroll: true });
        return;
      }
      const pool = primarySectionId && markerBySection.get(primarySectionId)?.point;
      if (pool) {
        fit(L.latLngBounds([pool.getLatLng(), userLocation.getLatLng()]));
      } else {
        map.setView(userLocation.getLatLng(), Math.max(map.getZoom(), 12), { animate: false });
      }
      if (returnFocus) userLocation.getElement()?.focus({ preventScroll: true });
    };
    if (userLocation) showLocation(true);
    else {
      updateLocationStatus(locateMessage, controls.locatePending, "info");
      locateMessage.hidden = false;
      controls.requestLocation(showLocation);
    }
  });
  const control = new L.Control({ position: "bottomleft" });
  control.onAdd = () => locateControl;
  control.addTo(map);
  return {
    primarySectionId,
    update(results: DirectoryResult[], position: Point | undefined, positionLabel: string, link: (result: DirectoryResult, section: Section) => string, directions: string,
      describe: (result: DirectoryResult, section: Section) => MarkerStatus, locating = false, framingSections?: ReadonlySet<string>,
      displayName: (name: string) => string = name => name) {
      const positionChanged = Boolean(position) !== Boolean(userLocation);
      locate.disabled = locating && !position;
      if (position) {
        locateMessage.hidden = true;
        if (!userLocation) {
          userLocation = L.marker(position, { alt: positionLabel, zIndexOffset: 1000, autoPanOnFocus: !primarySectionId,
            icon: L.divIcon({ className: "user-location-marker", iconSize: [18, 18], iconAnchor: [9, 9] }) }).addTo(map);
          const description = document.createElement("span");
          description.textContent = positionLabel;
          restorePinFocus(userLocation);
          userLocation.bindTooltip(description).bindPopup(description.cloneNode(true) as HTMLElement);
          userLocation.getElement()?.setAttribute("aria-label", positionLabel);
        } else userLocation.setLatLng(position);
      } else {
        userLocation?.remove();
        userLocation = undefined;
      }
      syncLocationControl();
      const items = results.flatMap(result => result.sections.flatMap(section => {
        const { id, address, location } = section;
        if (!location) return [];
        const { facility } = result;
        const area = displayName(section.name);
        // An area such as “Motionssim” cannot identify its venue on a map.
        const name = facility.sections.length > 1 && !area.toLowerCase().includes(facility.name.toLowerCase())
          ? facility.name + " · " + area : area;
        const status = describe(result, section);
        const detailUrl = link(result, section);
        const payload = JSON.stringify([id, name, address, location, status, facility.operator, detailUrl, directions]);
        return [{ facility, section: { ...section, name }, location, status, detailUrl, payload }];
      })).sort((a, b) => a.section.id.localeCompare(b.section.id));
      const framing = framingSections ? items.filter(item => framingSections.has(item.section.id)) : items;
      const framingKey = JSON.stringify(framing.map(item => [item.section.id, item.location]));
      const signature = JSON.stringify(items.map(item => item.payload));
      if (signature === markerSignature && framingKey === lastFramingKey && (primarySectionId || !positionChanged)) return;
      markerSignature = signature;
      const visibleIds = new Set(items.map(item => item.section.id));
      for (const [id, { point }] of markerBySection) {
        if (visibleIds.has(id)) continue;
        markers.removeLayer(point);
        markerBySection.delete(id);
      }
      for (const { facility, section, location, status, detailUrl, payload } of items) {
        const existing = markerBySection.get(section.id);
        if (existing?.payload === payload) continue;
        const label = `${section.name} · ${status.label}`;
        const popup = poolPopup(facility, section, status, detailUrl, directions);
        const nearby = Boolean(primarySectionId && section.id !== primarySectionId);
        const point = existing?.point ?? L.marker(location, { title: label, alt: label, icon: poolIcon(status.kind, nearby),
          zIndexOffset: section.id === primarySectionId ? 500 : 0 });
        if (existing) {
          updatePoolMarker(point, popup, location, label, status.kind, existing.kind, nearby);
          if (currentPopup && point.getPopup() === currentPopup) fitPopupCover(currentPopup, map.getSize());
        }
        else {
          restorePinFocus(point);
          point.on("add", () => {
            const element = point.getElement();
            if (!element) return;
            element.setAttribute("aria-label", point.options.title ?? "");
            element.dataset.mapSection = section.id;
          }).bindPopup(popup, { autoPanPadding: [16, 16], maxWidth: 250 });
          if (!nearby) point.addTo(markers);
        }
        markerBySection.set(section.id, { point, kind: status.kind, payload });
        const element = point.getElement();
        if (element) {
          element.title = label;
          element.setAttribute("aria-label", label);
          element.dataset.mapSection = section.id;
        }
      }
      const bounds = L.latLngBounds(framing.map(item => item.location));
      if (!primarySectionId && position && (!bounds.isValid() || bounds.pad(0.35).contains(position))) bounds.extend(position);
      const needsFit = (framingKey !== lastFramingKey || !primarySectionId && positionChanged) && bounds.isValid();
      if (primarySectionId && needsFit) {
        openingZoom = Math.min(maxFitZoom, map.getBoundsZoom(bounds, false, fitPadding.multiplyBy(2)));
      }
      if (clusters) {
        const otherPins = items.filter(item => item.section.id !== primarySectionId)
          .map(item => ({ ...item, pin: markerBySection.get(item.section.id)!.point }));
        clusters.update(otherPins, openingZoom);
      }
      if (needsFit) fit(bounds);
      lastFramingKey = framingKey;
      if (primarySectionId && !clusters) syncDetailMarkers();
    },
    revealOnPage() {
      revealMapSurface(surface, primarySectionId
        ? () => markerBySection.get(primarySectionId)?.point.getElement()?.getBoundingClientRect()
        : undefined);
    },
    highlightPrimaryPin(startedAt?: number) {
      primaryPulseStartedAt = startedAt;
      const marker = primarySectionId && markerBySection.get(primarySectionId)?.point.getElement();
      const pulseLength = primaryPulseDuration * primaryPulseCount;
      if (!marker || startedAt !== undefined && performance.now() - startedAt >= pulseLength) return;
      // On phones the map can open below the fold. Start when the pin is in view.
      primaryPinObserver = new IntersectionObserver(([entry], observer) => {
        if (entry.intersectionRatio < 0.75) return;
        observer.disconnect();
        const now = performance.now();
        primaryPulseStartedAt ??= now;
        const elapsed = now - primaryPulseStartedAt;
        if (elapsed >= pulseLength) return;
        const halo = document.createElement("span");
        halo.className = "facility-pin-halo";
        halo.setAttribute("aria-hidden", "true");
        marker.append(halo);
        const pulse = halo.animate([{ transform: "scale(1)", opacity: 0.85 }, { transform: "scale(2.2)", opacity: 0 }],
          { duration: primaryPulseDuration, iterations: primaryPulseCount, easing: "ease-out" });
        pulse.currentTime = elapsed;
        pulse.onfinish = () => halo.remove();
      }, { threshold: 0.75 });
      primaryPinObserver.observe(marker);
    },
    viewport() {
      const { lat, lng } = map.getCenter();
      return { center: [lat, lng] as Point, zoom: map.getZoom(), primaryPulseStartedAt };
    },
    focusedSection() {
      const active = document.activeElement;
      return active instanceof HTMLElement && container.contains(active) ? active.dataset.mapSection : undefined;
    },
    restoreViewport(viewport: { center: Point; zoom: number }, section?: string) {
      map.setView(viewport.center, viewport.zoom, { animate: false });
      if (section) (clusters?.markerFor(section) ?? markerBySection.get(section)?.point)?.getElement()?.focus({ preventScroll: true });
    },
    resize() { map.invalidateSize(); },
    destroy() { primaryPinObserver?.disconnect(); surface.close(); map.remove(); },
  };
}
