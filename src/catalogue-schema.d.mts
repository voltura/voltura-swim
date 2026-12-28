import type { Catalog } from "./model";

export function validInstant(value: unknown): value is string;
export function isCatalogue(data: unknown, minimumFacilities?: number): data is Catalog;
