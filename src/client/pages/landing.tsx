/**
 * @fileoverview Public landing page for the Tenure platform.
 */

import { useState } from 'react';
import { Audience } from '@/components/landing/types.ts';
import { TopNavBar } from '../components/layout/TopNavBar';
import { Footer } from '../components/layout/Footer';
import { HeroSection } from '@/components/landing/HeroSection';
import { ProblemSection } from '@/components/landing/ProblemSection';
import { ManifestoSection } from '@/components/landing/ManifestoSection';
import { FeatureSection } from '@/components/landing/FeatureSection';
import { PricingSection } from '@/components/landing/PricingSection';
import { FaqSection } from '@/components/landing/FaqSection';
import { CtaSection } from '@/components/landing/CtaSection';
import { LandingChapter } from '@/components/landing/LandingChapter';

/** Public landing page — no authentication required. */
export default function LandingPage() {
  const [audience, setAudience] = useState<Audience>(Audience.Applicant);

  return (
    <>
      <TopNavBar variant="opaque" />
      {/* overflow-x-clip contains off-screen entrance transforms (x-translate
          on not-yet-in-view sections) without breaking sticky positioning. */}
      <main className="overflow-x-clip">
        <HeroSection audience={audience} onAudienceChange={setAudience} />
        <LandingChapter label="The Problem">
          <ProblemSection />
        </LandingChapter>
        <LandingChapter label="Why Tenure">
          <ManifestoSection />
        </LandingChapter>
        <LandingChapter label="Features" id="features">
          <FeatureSection audience={audience} onAudienceChange={setAudience} />
        </LandingChapter>
        <LandingChapter label="Pricing" id="pricing">
          <PricingSection audience={audience} onAudienceChange={setAudience} />
        </LandingChapter>
        <LandingChapter label="FAQ">
          <FaqSection />
        </LandingChapter>
        <LandingChapter label="Get Started">
          <CtaSection />
        </LandingChapter>
      </main>
      <Footer />
    </>
  );
}
