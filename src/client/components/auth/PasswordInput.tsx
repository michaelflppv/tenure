/**
 * @fileoverview Shared password input for authentication forms.
 */

import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import type { UseFormRegisterReturn } from 'react-hook-form';

interface PasswordInputProps {
  id: string;
  autoComplete: string;
  registration: UseFormRegisterReturn;
  className: string;
}

/**
 * Renders a password field with local show/hide behavior.
 *
 * @param props - Password input props.
 * @param props.id - DOM id for the input element.
 * @param props.autoComplete - Browser autocomplete hint for the password field.
 * @param props.registration - React Hook Form registration return value.
 * @param props.className - Base class list applied to the input.
 * @returns The password input element.
 */
export function PasswordInput({ id, autoComplete, registration, className }: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <input
        {...registration}
        id={id}
        type={isVisible ? 'text' : 'password'}
        placeholder="••••••••"
        autoComplete={autoComplete}
        className={`${className} pr-12`}
      />
      <button
        type="button"
        onClick={() => setIsVisible(prev => !prev)}
        aria-label={isVisible ? 'Hide password' : 'Show password'}
        className="absolute top-1/2 right-3 -translate-y-1/2 text-[#616161] transition-colors duration-150 hover:text-[#121212]"
      >
        {isVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}
