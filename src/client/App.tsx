import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { RootLayout } from './components/layout/RootLayout';
import { CompanyLayout } from './components/layout/CompanyLayout';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PrivateRoute } from './components/auth/PrivateRoute';
import { AuthPromptDialog } from '@/components/kanban/AuthPromptDialog';
import { UpgradePromptDialog } from '@/components/upgrade/UpgradePromptDialog';
import { UserRole } from './models/auth';
import { TooltipProvider } from '@/components/ui/tooltip';

const AuthPage = lazy(() => import('./pages/auth'));
const ChoosePlanPage = lazy(() => import('./pages/choose-plan'));
const ForgotPasswordPage = lazy(() => import('./pages/forgot-password'));
const ResetPasswordPage = lazy(() => import('./pages/reset-password'));
const LandingPage = lazy(() => import('./pages/landing'));
const CreateJobPosting = lazy(() => import('./pages/create-job-posting'));
const CompanyOverviewPage = lazy(() => import('./pages/company-profile'));
const CompanyPostingsPage = lazy(() => import('./pages/company-postings'));
const CompanyAnalyticsPage = lazy(() => import('./pages/company-analytics'));
const CompanySubscriptionPage = lazy(() => import('./pages/company-subscription'));
const KanbanPage = lazy(() => import('./pages/kanban'));
const ApplicantProfile = lazy(() => import('./pages/applicant-profile'));
const ApplicantSubscriptionPage = lazy(() => import('./pages/subscription'));
const PaymentSuccess = lazy(() => import('./pages/payment-success'));
const JobComparisonPage = lazy(() => import('./pages/job-comparison'));
const PublicCompanyProfilePage = lazy(() => import('./pages/public-company-profile'));
const JobDetailPage = lazy(() => import('./pages/job-detail'));
const NotFoundPage = lazy(() => import('./pages/not-found'));

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <TooltipProvider>
          <BrowserRouter>
            <Suspense>
              <Routes>
                {/* Standalone routes — no RootLayout header, manage their own nav */}
                <Route path="/" element={<LandingPage />} />
                <Route path="login" element={<AuthPage defaultTab="login" />} />
                <Route path="register" element={<AuthPage defaultTab="register" />} />
                <Route path="choose-plan" element={<ChoosePlanPage />} />
                <Route path="forgot-password" element={<ForgotPasswordPage />} />
                <Route path="reset-password" element={<ResetPasswordPage />} />

                {/* Public — guests can browse with limited functionality. Renders its own
                    ApplicantTopNav and is a full-screen shell, so it stays outside RootLayout. */}
                <Route path="applicant" element={<KanbanPage />} />

                {/* Company shell — minimal top bar + header + router-driven tabs.
                    Lives outside RootLayout so it owns its own (minimal) top navigation. */}
                <Route element={<PrivateRoute allowedRoles={[UserRole.Company]} />}>
                  <Route element={<CompanyLayout />}>
                    <Route path="company/profile" element={<CompanyOverviewPage />} />
                    <Route path="company/postings" element={<CompanyPostingsPage />} />
                    <Route path="company/analytics" element={<CompanyAnalyticsPage />} />
                    <Route path="company/subscription" element={<CompanySubscriptionPage />} />
                    <Route path="create-job-posting" element={<CreateJobPosting />} />
                    <Route path="company/postings/:id/edit" element={<CreateJobPosting />} />
                  </Route>
                </Route>

                <Route element={<RootLayout />}>
                  {/* Public, guest-aware — guests get a read-only comparison demo. */}
                  <Route path="applicant/compare" element={<JobComparisonPage />} />

                  <Route element={<PrivateRoute allowedRoles={[UserRole.Applicant]} />}>
                    <Route path="applicant/profile" element={<ApplicantProfile />} />
                    <Route path="applicant/subscription" element={<ApplicantSubscriptionPage />} />
                    <Route path="companies/:companyId" element={<PublicCompanyProfilePage />} />
                    <Route path="jobs/:postingId" element={<JobDetailPage />} />
                  </Route>

                  <Route element={<PrivateRoute />}>
                    <Route path="payment-success" element={<PaymentSuccess />} />
                  </Route>
                </Route>

                {/* Catch-all — any unmatched URL renders the 404 page instead of a blank screen. */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
            {/* Global auth gate — shown for in-board gated actions and protected-route bounces. */}
            <AuthPromptDialog />
            {/* Global upgrade gate — shown for Free-tier feature limits across kanban, analytics, and comparison. */}
            <UpgradePromptDialog />
          </BrowserRouter>
          <Toaster position="bottom-right" richColors />
        </TooltipProvider>
      </ErrorBoundary>
    </QueryClientProvider>
  );
}

export default App;
