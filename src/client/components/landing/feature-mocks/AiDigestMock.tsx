/** @fileoverview Static landing mock of the application News & AI Summary digest. */

export function AiDigestMock() {
  return (
    <div className="bg-paper h-full w-full p-5 sm:p-6">
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        {/* Company + role header */}
        <div className="flex items-center gap-3">
          <div className="bg-sand text-ink flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-base font-semibold">
            M
          </div>
          <div className="min-w-0">
            <p className="font-display text-ink truncate text-sm font-bold">
              Microsoft <span className="text-smoke">·</span> Senior Software Engineer
            </p>
            <p className="text-smoke text-[11px]">Application · Interview stage</p>
          </div>
        </div>

        {/* Company news */}
        <div>
          <p className="font-display text-smoke mb-2 text-[11px] tracking-widest uppercase">
            Company News
          </p>
          <div className="flex flex-col">
            <div className="border-border flex flex-col gap-1 border-b pb-2.5">
              <div className="flex items-center gap-2 text-[11px]">
                <span className="text-smoke tabular-nums">Jun 24, 2026</span>
                <span className="text-smoke/60">·</span>
                <span className="font-display text-smoke tracking-widest uppercase">Reuters</span>
              </div>
              <p className="text-ink text-xs leading-snug font-medium">
                Microsoft expands Copilot across Azure with new enterprise AI tooling
              </p>
            </div>
            <div className="flex flex-col gap-1 pt-2.5">
              <div className="flex items-center gap-2 text-[11px]">
                <span className="text-smoke tabular-nums">Jun 19, 2026</span>
                <span className="text-smoke/60">·</span>
                <span className="font-display text-smoke tracking-widest uppercase">The Verge</span>
              </div>
              <p className="text-ink text-xs leading-snug font-medium">
                Cloud division posts record quarter, lifting full-year revenue guidance
              </p>
            </div>
          </div>
        </div>

        {/* AI summary — focal point */}
        <div className="border-border bg-sand rounded-lg border p-3">
          <div className="mb-2 flex items-center gap-2">
            <span className="font-display text-ink text-[11px] tracking-widest uppercase">
              AI Summary
            </span>
            <span className="font-display border-border bg-paper text-smoke rounded-full border px-2 py-0.5 text-[11px] font-medium tracking-wide uppercase">
              AI Generated
            </span>
          </div>
          <p className="text-smoke text-xs leading-relaxed">
            Microsoft is doubling down on enterprise AI, embedding Copilot deeper into Azure and
            shipping new developer tooling this quarter. Cloud growth beat expectations and raised
            full-year guidance, signalling continued investment in engineering teams. Expect
            interview questions on scaling distributed systems and shipping AI features responsibly.
          </p>
          <p className="text-smoke mt-2 text-[11px] leading-relaxed italic">
            Generated from ingested news articles. Updated as new articles are added.
          </p>
        </div>
      </div>
    </div>
  );
}
