import { useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router';
import { useVerifySession } from '../hooks/useCheckout';
import { useAuth, useCompletePlanChoice } from '../hooks/useAuth';
import { Spinner } from '@/components/ui/spinner';

// ── Icons ─────────────────────────────────────────────────────────────────────

function CheckIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-12 w-12"
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-12 w-12"
      aria-hidden="true"
    >
      <circle cx={12} cy={12} r={10} />
      <line x1={12} y1={8} x2={12} y2={12} />
      <line x1={12} y1={16} x2="12.01" y2={16} />
    </svg>
  );
}

// ── Sub-views ─────────────────────────────────────────────────────────────────

/** Displayed while verifying the session with the backend. */
function VerifyingView() {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div className="bg-sand flex h-20 w-20 items-center justify-center rounded-full">
        <Spinner size={32} />
      </div>
      <h1 className="font-serif text-2xl font-semibold text-[#121212]">Confirming your payment…</h1>
      <p className="max-w-sm text-sm text-[#616161]">
        We're securely verifying your transaction. This only takes a moment.
      </p>
    </div>
  );
}

/** Displayed when payment is confirmed and fulfillment succeeded. */
function SuccessView({ dashboardPath }: { dashboardPath: string }) {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#3B71CA]/10 text-[#3B71CA]">
        <CheckIcon />
      </div>
      <h1 className="font-serif text-2xl font-semibold text-[#121212]">Payment confirmed!</h1>
      <p className="max-w-sm text-sm text-[#616161]">
        Your purchase has been activated. It may take a few seconds for your dashboard to reflect
        the changes.
      </p>
      <Link
        to={dashboardPath}
        className="mt-2 rounded-full bg-[#18181b] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#18181b]/90"
      >
        Back to dashboard
      </Link>
    </div>
  );
}

/** Displayed when session verification fails. */
function ErrorView({ message, dashboardPath }: { message: string; dashboardPath: string }) {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-red-600">
        <AlertIcon />
      </div>
      <h1 className="font-serif text-2xl font-semibold text-[#121212]">Something went wrong</h1>
      <p className="max-w-sm text-sm text-[#616161]">{message}</p>
      <div className="mt-2 flex gap-3">
        <Link
          to={dashboardPath}
          className="border-border hover:bg-sand rounded-full border px-5 py-2.5 text-sm font-medium text-[#121212] transition-colors"
        >
          Back to dashboard
        </Link>
        <a
          href="mailto:support@tenure.app"
          className="rounded-full bg-[#18181b] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#18181b]/90"
        >
          Contact support
        </a>
      </div>
    </div>
  );
}

/**
 * Displayed when running in WEBHOOK strategy mode — there is no `session_id`
 * in the URL and fulfillment happens asynchronously via the webhook.
 * Auto-redirects to the user's dashboard after a short delay.
 */
function WebhookPendingView({ dashboardPath }: { dashboardPath: string }) {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => navigate(dashboardPath), 5000);
    return () => clearTimeout(timer);
  }, [navigate, dashboardPath]);

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div className="bg-sand flex h-20 w-20 items-center justify-center rounded-full">
        <Spinner size={32} />
      </div>
      <h1 className="font-serif text-2xl font-semibold text-[#121212]">Processing your payment…</h1>
      <p className="max-w-sm text-sm text-[#616161]">
        Your purchase is being processed in the background. You'll be redirected to your dashboard
        shortly.
      </p>
      <p className="text-xs text-[#616161]">Redirecting in a few seconds…</p>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

/**
 * Payment success landing page.
 *
 * Behaviour depends on which verification strategy is active:
 *
 * **SUCCESS_URL strategy** (`session_id` present in URL):
 * The frontend received a `?session_id=cs_xxx` query param from Stripe's
 * redirect. This page immediately calls the backend's `/verify-session`
 * endpoint to confirm the payment and trigger order fulfillment server-side.
 * Shows a loading spinner during verification, a success confirmation on
 * fulfillment, or an error view if verification fails.
 *
 * **WEBHOOK strategy** (`session_id` absent):
 * Fulfillment is handled asynchronously by Stripe's webhook. The page shows
 * a "processing" message and auto-redirects to the dashboard after 5s.
 */
export default function PaymentSuccess() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');

  const { data, isLoading, isError, error } = useVerifySession(sessionId);
  const { mutate: completePlanChoice } = useCompletePlanChoice();

  // A user who upgrades directly from /choose-plan never clicks "Continue with
  // Free" — mark the plan-choice gate seen once the session verifies so they
  // aren't bounced back to /choose-plan afterwards.
  useEffect(() => {
    if (data) completePlanChoice();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const dashboardPath =
    user?.userRole === 'Applicant' ? '/applicant/subscription' : '/company/subscription';

  // ── WEBHOOK strategy: no session_id in URL ────────────────────────────────
  if (!sessionId) {
    return (
      <PageShell>
        <WebhookPendingView dashboardPath={dashboardPath} />
      </PageShell>
    );
  }

  // ── SUCCESS_URL strategy: verify the session ──────────────────────────────
  if (isLoading) {
    return (
      <PageShell>
        <VerifyingView />
      </PageShell>
    );
  }

  if (isError || !data) {
    const message =
      error instanceof Error
        ? error.message
        : 'We could not verify your payment. Please contact support if charges were applied.';
    return (
      <PageShell>
        <ErrorView message={message} dashboardPath={dashboardPath} />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <SuccessView dashboardPath={dashboardPath} />
    </PageShell>
  );
}

// ── Layout wrapper ────────────────────────────────────────────────────────────

function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-background flex min-h-screen items-center justify-center p-6">
      <div className="border-border w-full max-w-md rounded-lg border bg-white p-10">
        {children}
      </div>
    </div>
  );
}
