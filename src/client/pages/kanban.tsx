import { useEffect } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';
import { TopNavBar } from '../components/layout/TopNavBar';
import { useAuth, useLogout } from '../hooks/useAuth';
import { useHasCompletedPlanChoice } from '../hooks/useCheckout';
import { usePlanChoiceRedirect } from '../hooks/usePlanChoiceRedirect';
import { useBoardStore } from '../store/boardStore';
import { UserRole } from '../models/auth';

export default function KanbanPage() {
  const { user, isLoading } = useAuth();
  const { mutate: logout } = useLogout();
  const isGuest = !isLoading && !user;
  const isCompany = !isLoading && user && user.userRole === UserRole.Company;
  const { hasCompletedPlanChoice, isLoading: isPlanChoiceLoading } =
    useHasCompletedPlanChoice(!!user);
  const [searchParams, setSearchParams] = useSearchParams();
  const setSearchFilters = useBoardStore(s => s.setSearchFilters);
  const selectApplication = useBoardStore(s => s.selectApplication);
  const location = useLocation();
  /* A caller (e.g. an interview invitation) may navigate here with router state
     asking a specific application's detail panel to open on arrival. */
  const requestedApplicationId =
    (location.state as { applicationId?: string } | null)?.applicationId ?? null;

  /* Open the requested application if one was passed, otherwise close any detail
     panel left open in the persisted store so a plain visit lands on the board. */
  useEffect(() => {
    selectApplication(requestedApplicationId);
  }, [requestedApplicationId, selectApplication]);

  /* This route sits outside PrivateRoute (guests can browse it), so the mandatory
     plan-choice gate is enforced here instead. Guests (no user) are unaffected. */
  usePlanChoiceRedirect(user, hasCompletedPlanChoice, isPlanChoiceLoading);

  /* Pre-fill the job search panel when arriving from the landing page hero search. */
  useEffect(() => {
    const q = searchParams.get('q');
    if (q) {
      setSearchFilters({ query: q });
      setSearchParams(
        prev => {
          prev.delete('q');
          return prev;
        },
        { replace: true },
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isCompany) {
    return (
      <div
        className="flex h-dvh flex-col overflow-hidden"
        style={{ paddingTop: 'calc(var(--nav-height) + env(safe-area-inset-top, 0px))' }}
      >
        <TopNavBar variant="opaque" />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
          <h1 className="font-display text-2xl font-semibold text-[#111111]">
            Switch to an applicant account
          </h1>
          <p className="max-w-md text-sm text-[rgba(17,17,17,0.6)]">
            You are currently logged in with a Company account. To browse live jobs and track applications, please sign in with an Applicant account.
          </p>
          <div className="mt-2 flex gap-3">
            <button
              type="button"
              onClick={() => logout()}
              className="rounded-sm bg-[#111111] px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
            >
              Log out
            </button>
            <Link
              to="/company/profile"
              className="border-border hover:bg-sand rounded-sm border px-4 py-2 text-sm font-medium transition-colors"
            >
              Go to Company Profile
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex h-dvh flex-col overflow-hidden"
      style={{ paddingTop: 'calc(var(--nav-height) + env(safe-area-inset-top, 0px))' }}
    >
      <TopNavBar variant="opaque" />

      {isGuest && (
        <div className="border-border bg-sand text-smoke flex shrink-0 items-center justify-center gap-3 border-b px-6 py-2 text-xs">
          <span>Browse live job postings — sign up to start tracking your applications.</span>
          <Link
            to="/register"
            className="text-ink font-semibold underline-offset-2 hover:underline"
          >
            Sign up
          </Link>
          <Link to="/login" className="underline-offset-2 hover:underline">
            Sign in
          </Link>
        </div>
      )}

      <KanbanBoard />
    </div>
  );
}
