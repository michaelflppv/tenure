/**
 * @fileoverview FAQ accordion section for the Tenure public landing page.
 */

import { useState, useId } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FOCUS_RING_CLS } from '@/lib/utils';
import { EASING_STANDARD, SECTION_LABEL_CLS } from '@/components/landing/types';

interface FaqItem {
  readonly question: string;
  readonly answer: string;
}

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: 'Is Tenure free for applicants?',
    answer:
      'Yes, for the first 6 months. Create your board, track every application, and access AI job digests at no cost.',
  },
  {
    question: 'What does the Pro plan include for companies?',
    answer:
      'Unlimited job postings, full pipeline analytics for your team, and AI-powered summaries on every incoming application.',
  },
  {
    question: 'Is my data private?',
    answer:
      'Your application board is visible only to you. Company pipelines are accessible only to your team.',
  },
  {
    question: 'Do I need to install anything?',
    answer:
      'No. Tenure runs entirely in the browser. Sign up and start tracking in under a minute.',
  },
];

/**
 * Single expandable FAQ row with ARIA accordion semantics.
 *
 * @param item - The question/answer pair to render.
 */
function FaqRow({ item }: { item: FaqItem }) {
  const [open, setOpen] = useState(false);
  const disabled = useReducedMotion() ?? false;
  const uid = useId();
  const buttonId = `faq-btn-${uid}`;
  const panelId = `faq-panel-${uid}`;

  return (
    <div className="border-border border-t">
      <button
        id={buttonId}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(v => !v)}
        className={`flex w-full cursor-pointer items-center justify-between py-6 text-left ${FOCUS_RING_CLS}`}
      >
        <span className="font-display text-ink pr-8 text-sm font-medium tracking-wide">
          {item.question}
        </span>
        <motion.span
          aria-hidden="true"
          animate={{ rotate: open ? 45 : 0 }}
          transition={{
            duration: disabled ? 0 : 0.2,
            ease: EASING_STANDARD,
          }}
          className="font-display text-ink shrink-0 text-xl font-light select-none"
        >
          +
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            role="region"
            aria-labelledby={buttonId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              duration: disabled ? 0 : 0.25,
              ease: EASING_STANDARD,
            }}
            style={{ overflow: 'hidden' }}
          >
            <p className="text-smoke max-w-[65ch] pb-6 text-sm leading-relaxed">{item.answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Renders the FAQ accordion on the Tenure landing page.
 *
 * @returns The FAQ section element.
 */
export function FaqSection() {
  return (
    <section className="px-8 py-24 sm:px-14">
      {/* Section label */}
      <p className={`${SECTION_LABEL_CLS} mb-16`}>FAQ</p>

      <div className="max-w-3xl">
        {FAQ_ITEMS.map(item => (
          <FaqRow key={item.question} item={item} />
        ))}
        {/* Closing border on the last item */}
        <div className="border-border border-t" />
      </div>
    </section>
  );
}
