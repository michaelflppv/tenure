/** @fileoverview Global UI hook that fires a callback when the Escape key is pressed. */

import { useEffect } from 'react';

/**
 * Invokes `handler` when the Escape key is pressed. The keydown listener is only
 * attached while `active` is true so dismissed overlays do not pay for global
 * event handling.
 *
 * @param handler - Callback fired on an Escape keypress.
 * @param active - Whether the listener should currently be attached.
 */
export function useEscapeKey(handler: () => void, active: boolean) {
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handler();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [handler, active]);
}
