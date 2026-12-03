import type { Catalog } from "./model";

export function isCatalogue(data: unknown, minimumFacilities?: number): data is Catalog;
