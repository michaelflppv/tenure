/**
 * @fileoverview Shared animated TENURE wordmark renderer.
 */

import type { CSSProperties } from 'react';
import { motion } from 'framer-motion';
import type { MotionProps } from 'framer-motion';

const TENURE_WORDMARK_CHARS = Array.from('TENURE');

interface TenureWordmarkProps {
  ariaLabel?: string;
  className?: string;
  charClassName?: string;
  charStyle?: CSSProperties;
  keyPrefix: string;
  getCharMotionProps: (char: string, index: number) => MotionProps;
}

/**
 * Renders the TENURE wordmark as individually animated characters.
 *
 * @param props - Wordmark rendering props.
 * @param props.ariaLabel - Accessible label for the complete wordmark.
 * @param props.className - Optional class list for the wordmark wrapper.
 * @param props.charClassName - Optional class list for each character.
 * @param props.charStyle - Optional inline style applied to each character.
 * @param props.keyPrefix - Stable key namespace for this wordmark instance.
 * @param props.getCharMotionProps - Factory for character-specific motion props.
 * @returns The animated TENURE wordmark element.
 */
export function TenureWordmark({
  ariaLabel = 'Tenure',
  className,
  charClassName,
  charStyle,
  keyPrefix,
  getCharMotionProps,
}: TenureWordmarkProps) {
  return (
    <div className={className} aria-label={ariaLabel}>
      {TENURE_WORDMARK_CHARS.map((char, index) => (
        <motion.span
          key={`${keyPrefix}-${char}-${index}`}
          {...getCharMotionProps(char, index)}
          className={charClassName}
          style={charStyle}
        >
          {char}
        </motion.span>
      ))}
    </div>
  );
}
