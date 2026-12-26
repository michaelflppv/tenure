/**
 * @fileoverview API client for location search/autocomplete.
 */

import { api } from '@/lib/apiClient';
import type { LocationObject } from '@/models/location';

export interface LocationAutocompleteOption extends LocationObject {
  id: string;
  label: string;
  secondaryText?: string;
}

interface LocationAutocompleteResponse {
  data: unknown[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getString(record: Record<string, unknown>, key: string) {
  const value = record[key];
  return typeof value === 'string' ? value : undefined;
}

function normalizeLocationOption(raw: unknown): LocationAutocompleteOption | null {
  if (!isRecord(raw)) return null;

  const id = getString(raw, 'id');
  const city = getString(raw, 'city');
  const country = getString(raw, 'country');
  const label = getString(raw, 'label') ?? [city, country].filter(Boolean).join(', ');

  if (!label) return null;

  return {
    id: id ?? label,
    label,
    city,
    country,
    secondaryText: getString(raw, 'secondaryText'),
  };
}

export async function fetchLocationAutocomplete(query: string) {
  const trimmedQuery = query.trim();
  if (trimmedQuery.length < 2) return [];

  const response = await api.get<LocationAutocompleteResponse>(
    `/locations/autocomplete?query=${encodeURIComponent(trimmedQuery)}`,
  );

  return response.data.map(normalizeLocationOption).filter(option => option !== null);
}
