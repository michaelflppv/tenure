/** @fileoverview Global UI hook that fires a callback on pointer interactions outside a referenced element. */

import { useEffect } from 'react';
import type { RefObject } from 'react';

/**
 * Invokes `handler` whenever a pointerdown occurs outside the element held by
 * `ref`. The listener is only attached while `active` is true so dismissed
 * overlays do not pay for global event handling.
 *
 * @param ref - Reference to the element whose interior interactions are ignored.
 * @param handler - Callback fired on an outside pointer interaction.
 * @param active - Whether the listener should currently be attached.
 */
export function useOutsideClick(
  ref: RefObject<HTMLElement | null>,
  handler: () => void,
  active: boolean,
) {
  useEffect(() => {
    if (!active) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) handler();
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [ref, handler, active]);
}
