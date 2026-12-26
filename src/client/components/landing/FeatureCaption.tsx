/** @fileoverview Caption for one Tenure landing feature story. */

import { Link } from 'react-router';
import { FOCUS_RING_CLS } from '@/lib/utils';
import type { FeatureStory } from '@/components/landing/types';

/**
 * Index, title, description, optional alue-prop bullets, and the
 * CTA plus optional documentation action.
 *
 * @param props - Caption props.
 * @param props.story - Feature story data.
 * @param props.href - Auth-resolved CTA destination.
 * @returns The feature caption block.
 */
export function FeatureCaption({ story, href }: { story: FeatureStory; href: string }) {
  return (
    <div>
      <div className="flex items-baseline gap-4">
        <span className="font-display text-smoke text-sm tracking-widest">{story.number}</span>
        <h3 className="text-ink font-serif text-3xl tracking-tight sm:text-4xl lg:text-5xl">
          {story.title}
        </h3>
      </div>
      {/* Actions on their own row directly under the title — an identical
          position for every feature, applicant or company. */}
      <div className="mt-5 flex flex-wrap items-center gap-5">
        <Link
          to={href}
          className={`font-display border-ink text-ink border-b pb-0.5 text-xs tracking-widest uppercase transition-opacity hover:opacity-60 ${FOCUS_RING_CLS}`}
        >
          {story.cta} →
        </Link>
        {story.docHref && (
          <a
            href={story.docHref}
            target="_blank"
            rel="noreferrer"
            className={`font-display bg-charcoal text-paper inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs tracking-widest uppercase transition-opacity hover:opacity-90 ${FOCUS_RING_CLS}`}
          >
            Documentation ↓
          </a>
        )}
      </div>
      <p
        className={`text-smoke mt-5 text-sm leading-snug ${story.highlights ? 'max-w-2xl' : 'max-w-md'}`}
      >
        {story.description}
      </p>
      {story.highlights && (
        <ul className="mt-4 grid max-w-2xl grid-cols-1 gap-x-6 gap-y-1.5 sm:grid-cols-2">
          {story.highlights.map(point => (
            <li key={point} className="text-smoke flex gap-2.5 text-[13px] leading-snug">
              <span aria-hidden className="bg-ink mt-1 h-1.5 w-1.5 shrink-0 rounded-full" />
              {point}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
