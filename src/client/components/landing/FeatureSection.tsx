/**
 * @fileoverview Feature showcase for the Tenure landing page. Pinned
 * horizontal gallery where vertical scroll advances the feature panels left to
 * right, with a vertical-stack fallback for reduced-motion and small screens.
 */

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Audience, SECTION_LABEL_CLS } from '@/components/landing/types.ts';
import type { FeatureStory } from '@/components/landing/types';
import { AudienceTabSwitcher } from '@/components/landing/AudienceTabSwitcher';
import { FeatureCaption } from '@/components/landing/FeatureCaption';
import { FeatureVisual } from '@/components/landing/FeatureVisual';
import { useAuth } from '@/hooks/useAuth';
import { LANDING_HREFS, resolveLandingHref } from '@/components/landing/routes';
import type { LandingHrefOptions } from '@/components/landing/routes';

/** Feature stories displayed for applicants. */
const APPLICANT_STORIES: FeatureStory[] = [
  {
    id: 'kanban',
    number: '01',
    title: 'Kanban Job Board',
    description:
      'Track every application through four pipeline stages — Saved, Applied, Interview, and Offer. See your entire job search at a glance.',
    cta: 'Open the Board',
  },
  {
    id: 'comparison',
    number: '02',
    title: 'Job Comparison',
    description:
      'Compare multiple job postings side by side — salary, location, stage — so you can prioritise where to focus your energy.',
    cta: 'Compare Postings',
  },
  {
    id: 'digest',
    number: '03',
    title: 'News & AI Summary',
    description:
      'Before every interview, Tenure surfaces the latest company news with an AI-generated summary directly on your application card.',
    cta: 'See AI Digest',
  },
];

/** Feature stories displayed for companies. */
const COMPANY_STORIES: FeatureStory[] = [
  {
    id: 'postings',
    number: '01',
    title: 'Job Posting & Import',
    description:
      "Publish new job postings or import existing ones. Reach active candidates through Tenure's applicant matching system.",
    cta: 'Manage Postings',
  },
  {
    id: 'pipeline',
    number: '02',
    title: 'Applications Management',
    description:
      'Review and advance incoming applications through a structured pipeline — from first review to offer — with full visibility into each applicant.',
    cta: 'Open Pipeline',
  },
  {
    id: 'analytics',
    number: '03',
    title: 'Analytics Dashboard',
    description:
      'Your hiring intelligence command center: every view, save, application, and offer across all active postings, turned into the conversion and market signals that decide where to invest.',
    highlights: [
      'See exactly where candidates drop off, and fix the postings that leak them.',
      "Benchmark every posting's pay against the live market median.",
      'Rank active postings by view-to-apply conversion to double down on what works.',
      'Track funnel conversion and time-to-apply across all roles, from 30 days to 12 months.',
    ],
    docHref: '/tenure-analytics-dashboard.pdf',
    cta: 'View Analytics',
  },
];

/** Per-story auth-aware href map. */
const STORY_HREFS: Record<string, LandingHrefOptions> = {
  kanban: LANDING_HREFS.applicantBoard,
  comparison: LANDING_HREFS.applicantCompare,
  digest: LANDING_HREFS.applicantRegistration,
  postings: LANDING_HREFS.companyPostings,
  pipeline: LANDING_HREFS.companyPostings,
  analytics: LANDING_HREFS.companyAnalytics,
};

/**
 * Shared per-story render: the feature mock on top and its caption below, in a
 * flex-col-reverse column so DOM/reading order stays sensible.
 *
 * @param props - Panel props.
 * @param props.story - Feature story to render.
 * @param props.href - Auth-resolved CTA destination for the story.
 * @param props.reduced - Whether prefers-reduced-motion suppresses transforms.
 * @param props.className - Column container classes (layout-specific).
 * @param props.captionMarginClass - Top-margin class applied to the caption row.
 * @returns The story panel element.
 */
function FeatureStoryPanel({
  story,
  href,
  reduced,
  className,
  captionMarginClass,
}: {
  story: FeatureStory;
  href: string;
  reduced: boolean;
  className: string;
  captionMarginClass: string;
}) {
  return (
    <div className={className}>
      <div className={captionMarginClass}>
        <FeatureCaption story={story} href={href} />
      </div>
      <FeatureVisual story={story} reduced={reduced} />
    </div>
  );
}

interface GalleryProps {
  stories: FeatureStory[];
  hrefs: Record<string, string>;
  activeTab: Audience;
  onTabChange: (tab: Audience) => void;
  reduced: boolean;
}

/** Shared switcher props so both layouts present an identical control. */
const SWITCHER_PROPS = {
  layoutId: 'feature-tab-indicator',
  activeColor: '#121212',
  inactiveColor: '#616161',
  indicatorColor: '#18181b',
  orientation: 'horizontal',
} as const;

/**
 * Pinned horizontal feature gallery: the section is tall, its inner viewport
 * pins, and vertical scroll progress drives the panel track left to right.
 *
 * @param props - Gallery props (active stories, hrefs, audience tab, reduced).
 * @returns The pinned horizontal gallery section.
 */
function HorizontalGallery({ stories, hrefs, activeTab, onTabChange, reduced }: GalleryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  const panelCount = stories.length;
  /** Slide the track one viewport per panel (vw units, robust to track width). */
  const x = useTransform(scrollYProgress, [0, 1], ['0vw', `-${(panelCount - 1) * 100}vw`]);

  return (
    <section ref={sectionRef} className="relative" style={{ height: `${panelCount * 100}vh` }}>
      <div className="sticky top-0 flex h-screen flex-col overflow-hidden">
        {/* Header — section label and audience switcher */}
        <div className="flex shrink-0 items-end justify-between gap-4 px-8 pt-[calc(var(--nav-height)+2rem)] pb-4 sm:px-14">
          <p className={SECTION_LABEL_CLS}>Features</p>
          <AudienceTabSwitcher
            activeTab={activeTab}
            onTabChange={onTabChange}
            {...SWITCHER_PROPS}
          />
        </div>

        {/* Scroll progress through the gallery */}
        <div className="bg-border mx-8 h-px shrink-0 sm:mx-14">
          <motion.div
            className="bg-charcoal h-full origin-left"
            style={{ scaleX: scrollYProgress }}
          />
        </div>

        {/* Horizontal panel track */}
        <div className="relative flex-1 overflow-hidden">
          <motion.div className="flex h-full" style={{ x }}>
            {stories.map((story, i) => (
              <div
                key={i}
                className="flex h-full w-screen shrink-0 items-center justify-center px-8 sm:px-14"
              >
                <FeatureStoryPanel
                  story={story}
                  href={hrefs[story.id]}
                  reduced={reduced}
                  className="flex w-full max-w-3xl flex-col-reverse"
                  captionMarginClass="mt-5"
                />
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/**
 * Vertical-stack fallback used for reduced-motion and small screens, where
 * scroll-jacked horizontal motion would be disorienting or impractical.
 *
 * @param props - Gallery props (active stories, hrefs, audience tab, reduced).
 * @returns The stacked feature section.
 */
function VerticalGallery({ stories, hrefs, activeTab, onTabChange, reduced }: GalleryProps) {
  return (
    <section className="px-8 py-24 sm:px-14">
      <div className="mx-auto w-full max-w-5xl">
        <div className="border-border flex flex-col gap-6 border-b pb-8 sm:flex-row sm:items-end sm:justify-between">
          <p className={SECTION_LABEL_CLS}>Features</p>
          <AudienceTabSwitcher
            activeTab={activeTab}
            onTabChange={onTabChange}
            {...SWITCHER_PROPS}
          />
        </div>
        <div className="mt-16 flex flex-col gap-28">
          {stories.map((story, i) => (
            <FeatureStoryPanel
              key={i}
              story={story}
              href={hrefs[story.id]}
              reduced={reduced}
              className="flex flex-col-reverse"
              captionMarginClass="mt-8"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Feature showcase section. Uses a pinned horizontal gallery on wide screens
 * (scroll drives the panels sideways) and a vertical stack as the reduced-motion
 * and small-screen fallback.
 *
 * @returns The landing feature showcase section.
 */
export function FeatureSection({
  audience,
  onAudienceChange,
}: {
  audience: Audience;
  onAudienceChange: (audience: Audience) => void;
}) {
  const reduced = useReducedMotion() ?? false;
  const { user } = useAuth();

  /** Horizontal scroll-jacking is reserved for wide pointer-friendly screens. */
  const [isWide, setIsWide] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsWide(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const stories = audience === Audience.Applicant ? APPLICANT_STORIES : COMPANY_STORIES;

  /** Pre-resolve all hrefs so the captions receive a plain string. */
  const hrefs: Record<string, string> = Object.fromEntries(
    [...APPLICANT_STORIES, ...COMPANY_STORIES].map(s => [
      s.id,
      resolveLandingHref(user, STORY_HREFS[s.id]),
    ]),
  );

  const Gallery = isWide && !reduced ? HorizontalGallery : VerticalGallery;

  return (
    <Gallery
      stories={stories}
      hrefs={hrefs}
      activeTab={audience}
      onTabChange={onAudienceChange}
      reduced={reduced}
    />
  );
}
