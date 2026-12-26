/**
 * @fileoverview Branded page chrome shared by the standalone password-recovery routes.
 */

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

import { TopNavBar } from '@/components/layout/TopNavBar';
import { EASING_STANDARD } from '@/components/landing/types';

interface AuthPageShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}

/**
 * Renders the opaque-nav layout, animated header, and centered card used by the
 * forgot-password and reset-password routes, mirroring the unified auth page.
 *
 * @param props - Shell props.
 * @param props.eyebrow - Small bracketed section label above the title.
 * @param props.title - Serif page title.
 * @param props.subtitle - Supporting line beneath the title.
 * @param props.children - Form content rendered inside the card.
 * @returns The branded auth-recovery page element.
 */
export function AuthPageShell({ eyebrow, title, subtitle, children }: AuthPageShellProps) {
  return (
    <div className="bg-background text-ink flex min-h-dvh flex-col">
      <TopNavBar variant="opaque" />

      <main
        className="flex flex-1 flex-col items-center justify-center px-4 pb-16"
        style={{ paddingTop: 'calc(var(--nav-height) + 3rem)' }}
      >
        <div className="mb-10 w-full max-w-115 text-center">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASING_STANDARD }}
            className="text-smoke mb-6 text-[10px] tracking-[0.2em] uppercase"
          >
            {eyebrow}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6, ease: EASING_STANDARD }}
            className="font-serif text-4xl leading-tight tracking-tight text-[#121212] sm:text-5xl"
          >
            {title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.6, ease: EASING_STANDARD }}
            className="text-smoke mt-4 text-base"
          >
            {subtitle}
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5, ease: EASING_STANDARD }}
          className="border-border w-full max-w-115 rounded-lg border bg-white p-8"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
