/**
 * @fileoverview Location autocomplete provider integration.
 */

import { config } from '../config.js';
import { AppError } from '../types/errors.js';

export interface LocationAutocompleteOption {
  id: string;
  label: string;
  city?: string;
  country?: string;
  secondaryText?: string;
}

/** Subset of fields read from a Geoapify autocomplete feature. */
interface GeoapifyFeature {
  properties?: {
    place_id?: string;
    datasource?: {
      sourcename?: string;
      attribution?: string;
    };
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    state?: string;
    country?: string;
  };
}

function providerTimeoutSignal() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  return { signal: controller.signal, clear: () => clearTimeout(timeout) };
}

/** Maps a Geoapify feature to option shape, or null if it lacks a usable city/country. */
function mapGeoapifyFeature(feature: GeoapifyFeature): LocationAutocompleteOption | null {
  const properties = feature.properties;
  if (!properties) return null;

  const city = properties.city ?? properties.town ?? properties.village ?? properties.municipality;
  const label = [city, properties.country].filter(Boolean).join(', ');
  if (!city || !properties.country || !label) return null;

  const option: LocationAutocompleteOption = {
    id: properties.place_id ?? label,
    label,
  };

  option.city = city;
  option.country = properties.country;

  option.secondaryText = properties.country;

  return option;
}

/** Queries the Geoapify autocomplete API and maps results to option shape. */
async function autocompleteWithGeoapify(
  query: string,
  limit: number,
): Promise<LocationAutocompleteOption[]> {
  const params = new URLSearchParams({
    text: query,
    limit: String(limit),
    format: 'geojson',
    type: 'city',
    apiKey: config.geoapifyApiKey,
  });
  const timeout = providerTimeoutSignal();

  try {
    const response = await fetch(`https://api.geoapify.com/v1/geocode/autocomplete?${params}`, {
      signal: timeout.signal,
    });
    if (!response.ok) {
      throw new AppError('EXTERNAL_API_ERROR', `Geoapify returned HTTP ${response.status}`, 502);
    }

    const payload = (await response.json()) as { features?: GeoapifyFeature[] };
    return (payload.features ?? []).map(mapGeoapifyFeature).filter((item) => item !== null);
  } catch (err) {
    if (err instanceof AppError) throw err;
    const message = err instanceof Error ? err.message : 'Unknown error';
    throw new AppError('EXTERNAL_API_ERROR', `Geoapify request failed: ${message}`, 502);
  } finally {
    timeout.clear();
  }
}

/** Returns location suggestions for `query`, or an empty list if no provider is configured. */
export async function autocompleteLocations(
  query: string,
  limit = 6,
): Promise<LocationAutocompleteOption[]> {
  if (config.geoapifyApiKey) {
    return autocompleteWithGeoapify(query, limit);
  }

  return [];
}
