/**
 * @fileoverview Reusable, search-backed location autocomplete input that emits a
 * structured {@link LocationValue}. Shared across job-posting creation, the
 * company profile/header, job comparison, the Kanban posting filter, and the
 * applicant profile; callers pass `inputClassName` to match their surface.
 */

import { useEffect, useState } from 'react';
import type { LocationAutocompleteOption } from '@/api/locations';
import type { LocationValue } from '@/models/location';
import { formatLocation } from '@/utils/formatLocation';
import { useLocationAutocomplete } from './useLocationAutocomplete';

interface LocationAutocompleteInputProps {
  id?: string;
  value?: LocationValue;
  onChange: (location: LocationValue) => void;
  placeholder?: string;
  inputClassName?: string;
}

/** Search-backed city/address field that emits a structured location value. */
export function LocationAutocompleteInput({
  id,
  value,
  onChange,
  placeholder = 'Search for a city or address',
  inputClassName = 'w-full rounded-md border py-2 pr-9 pl-3 text-sm',
}: LocationAutocompleteInputProps) {
  const [inputValue, setInputValue] = useState(formatLocation(value) ?? '');
  const [isMenuEnabled, setIsMenuEnabled] = useState(false);
  const { options, isLoading, hasError, lastCompletedQuery, clearOptions, resetError, search } =
    useLocationAutocomplete();
  const showOptions =
    isMenuEnabled && options.length > 0 && inputValue.trim() === lastCompletedQuery;

  useEffect(() => {
    setInputValue(formatLocation(value) ?? '');
  }, [value]);

  const handleInputChange = (nextValue: string) => {
    setInputValue(nextValue);
    onChange(nextValue.trim() ? nextValue : null);
    resetError();
    setIsMenuEnabled(nextValue.trim().length >= 2);
    search(nextValue);
  };

  const handleSelect = (option: LocationAutocompleteOption) => {
    setInputValue(option.label);
    clearOptions();
    setIsMenuEnabled(false);
    onChange({
      city: option.city,
      country: option.country,
    });
  };

  const handleFocus = () => {
    if (options.length > 0) {
      setIsMenuEnabled(true);
      return;
    }

    if (inputValue.trim().length >= 2) {
      setIsMenuEnabled(true);
      search(inputValue);
    }
  };

  return (
    <div className="relative">
      <div className="relative">
        <input
          id={id}
          value={inputValue}
          onChange={event => handleInputChange(event.target.value)}
          onFocus={handleFocus}
          onBlur={() => window.setTimeout(() => setIsMenuEnabled(false), 120)}
          className={inputClassName}
          placeholder={placeholder}
          autoComplete="off"
        />
        {isLoading && (
          <span
            aria-hidden="true"
            className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin rounded-full border-2 border-[#3B71CA]/30 border-t-[#3B71CA]"
          />
        )}
      </div>

      {showOptions && (
        <div className="border-border absolute z-50 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border bg-white p-1 shadow-lg">
          {options.map(option => (
            <button
              key={option.id}
              type="button"
              onMouseDown={event => event.preventDefault()}
              onClick={() => handleSelect(option)}
              className="hover:bg-sand flex w-full flex-col rounded-md px-3 py-2 text-left text-sm"
            >
              <span className="font-medium text-[#121212]">{option.label}</span>
              {option.secondaryText && (
                <span className="text-xs text-[#616161]">{option.secondaryText}</span>
              )}
            </button>
          ))}
        </div>
      )}

      {hasError && (
        <p className="mt-1 text-xs text-[#616161]">
          Location suggestions are unavailable right now.
        </p>
      )}
    </div>
  );
}
