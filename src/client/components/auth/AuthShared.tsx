/** @fileoverview Shared styling constants and field primitives for the auth forms. */

import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import { EASING_STANDARD } from '@/components/landing/types';

export const INPUT_CLASS =
  'w-full h-12 px-4 bg-white border border-border rounded-lg ' +
  'text-[#121212] text-sm placeholder:text-[#616161]/60 ' +
  'focus:outline-none focus:border-[#18181b] transition-colors duration-150';

export const LABEL_CLASS = 'block text-[10px] tracking-[0.15em] uppercase text-[#616161] mb-2';

export const SUBMIT_BTN_CLS =
  'flex h-12 w-full items-center justify-center rounded-full bg-[#18181b] text-sm tracking-[0.15em] text-white uppercase transition-colors duration-200 hover:bg-[#18181b]/90 disabled:cursor-not-allowed disabled:opacity-40';

/**
 * Renders the decorative underline used by auth form cross-links.
 *
 * @returns The animated underline element.
 */
export function LinkUnderline() {
  return (
    <span
      aria-hidden
      className="absolute bottom-0 left-0 h-px w-0 bg-[#18181b] transition-[width] duration-200 ease-out group-hover:w-full"
    />
  );
}

interface AuthFieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  index: number;
  children: ReactNode;
}

/**
 * Wraps an auth form control with label, animation, and validation error text.
 *
 * @param props - Field wrapper props.
 * @param props.label - Human-readable label text.
 * @param props.htmlFor - Identifier of the associated form control.
 * @param props.error - Optional validation message.
 * @param props.index - Display index used for animation staggering.
 * @param props.children - Form control rendered inside the wrapper.
 * @returns The labelled auth field element.
 */
export function AuthField({ label, htmlFor, error, index, children }: AuthFieldProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4, ease: EASING_STANDARD }}
    >
      <label htmlFor={htmlFor} className={LABEL_CLASS}>
        {label}
      </label>
      <div className="mt-2">{children}</div>
      <AnimatePresence>
        {error && (
          <motion.p
            key="field-error"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-1 overflow-hidden text-[11px] text-red-600"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
