import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './Shared/context/AuthContext';
import { ThemeProvider } from './Shared/context/ThemeContext';
import { LoadingSpinner } from './Shared/LoadingSpinner';
import { DashboardSkeleton } from './Shared/components/DashboardSkeleton';
import { ScrollToTop } from './Shared/components/ScrollToTop';
import { ErrorBoundary } from './Shared/components/ErrorBoundary';
import { useAnalytics } from './Shared/hooks/useAnalytics';
import { FloatingSupportWidget } from './Shared/components/FloatingSupportWidget';
import { HelmetProvider } from 'react-helmet-async';
import { PostHogProvider } from './Shared/components/PostHogProvider';


const LandingPage = lazy(() => import('./Shared/LandingPage'));
const SEOJobPage = lazy(() => import('./Shared/SEOJobPage'));
const LoginPage = lazy(() => import('./Shared/LoginPage'));
const SignupPage = lazy(() => import('./Shared/SignupPage'));
const JobSeekerDashboard = lazy(() => import('./JobSeeker/JobSeekerDashboard'));
const JobSeekerVerificationPage = lazy(() => import('./JobSeeker/JobSeekerVerificationPage'));
const JobSeekerWaitingPage = lazy(() => import('./JobSeeker/JobSeekerWaitingPage'));
const HRVerificationPage = lazy(() => import('./HR/HRVerificationPage'));
const HRWaitingPage = lazy(() => import('./HR/HRWaitingPage'));
const HRDashboard = lazy(() => import('./HR/HRDashboard'));
const HRGuestPage = lazy(() => import('./HR/HRGuestPage'));
const JobSeekerGuestPage = lazy(() => import('./JobSeeker/JobSeekerGuestPage'));
const AdminLoginPage = lazy(() => import('./Admin/AdminLoginPage'));
const AdminDashboard = lazy(() => import('./Admin/AdminDashboard'));
const EmailVerificationPage = lazy(() => import('./Shared/EmailVerificationPage'));
const PrivacyPolicy = lazy(() => import('./Shared/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./Shared/TermsOfService'));
const ContactPage = lazy(() => import('./Shared/ContactPage'));
const AuthActionPage = lazy(() => import('./Shared/AuthActionPage'));
const NotFoundPage = lazy(() => import('./Shared/NotFoundPage'));
const PublicVerificationProfile = lazy(() => import('./Shared/PublicVerificationProfile'));

function ProtectedRoute({ children, role }: { children: React.ReactNode; role?: string }) {
  const { user, loading } = useAuth();
  const isOffline = useNetworkStatus();

  if (loading) return <DashboardSkeleton />;
  if (isOffline) return <>{children}</>;

  if (!user) return <Navigate to="/login" />;

  if (user.role === 'admin') {
    const adminToken = sessionStorage.getItem('admin_session_token');
    const adminKey = sessionStorage.getItem('admin_path_secret') || '';
    if (!adminToken) {
      return <Navigate to={adminKey ? `/admin-login?key=${adminKey}` : "/admin-login"} replace />;
    }
    try {
      const payload = JSON.parse(atob(adminToken.split('.')[1]));
      if (!payload.exp || Date.now() / 1000 > payload.exp || payload.role !== 'admin') {
        sessionStorage.removeItem('admin_session_token');
        return <Navigate to={adminKey ? `/admin-login?key=${adminKey}` : "/admin-login"} replace />;
      }
    } catch (e) {
      sessionStorage.removeItem('admin_session_token');
      return <Navigate to={adminKey ? `/admin-login?key=${adminKey}` : "/admin-login"} replace />;
    }
  }

  if (!user.isEmailVerified && user.role !== 'admin') return <Navigate to="/verify-email" />;

  // If user has no role, they MUST go to the LandingPage to pick one
  if (!user.role) {
    if (window.location.pathname !== '/') {
      return <Navigate to="/" />;
    }
  } else if (role && user.role !== role) {
    // If they have a role but are on the wrong path, redirect them to their dashboard
    if (user.role === 'hr') return <Navigate to="/hr/dashboard" />;
    if (user.role === 'jobseeker') return <Navigate to="/job-seeker/dashboard" />;
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" />;
  }

  return <>{children}</>;
}

function HRRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const isOffline = useNetworkStatus();

  if (loading) return <DashboardSkeleton />;
  if (isOffline) return <>{children}</>; // Stay on current page if offline
  
  if (!user) return <Navigate to="/login" />;
  if (user.role !== 'hr') return <Navigate to="/" />;
  if (!user.isEmailVerified) return <Navigate to="/verify-email" />;

  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <DashboardSkeleton />;
  
  if (user) {
    if (!user.role) {
      if (window.location.pathname !== '/') {
        return <Navigate to="/" />;
      }
      return <>{children}</>;
    }
    
    // Redirect to dashboard if they already have everything set up
    if (user.isEmailVerified || user.role === 'admin') {
      if (user.role === 'hr') return <Navigate to="/hr/dashboard" />;
      if (user.role === 'jobseeker') return <Navigate to="/job-seeker/dashboard" />;
      if (user.role === 'admin') {
        // Only redirect admin to dashboard if JWT session token exists
        if (sessionStorage.getItem('admin_session_token')) {
          return <Navigate to="/admin/dashboard" replace />;
        }
      }
    }
  }

  return <>{children}</>;
}

import { OfflineOverlay } from './Shared/OfflineOverlay';
import { useNetworkStatus } from './Shared/hooks/useNetworkStatus';
import { ToastProvider } from './Shared/context/ToastContext';

// Inner component so it can use router hooks (must be inside <Router>)
function AnalyticsTracker() {
  useAnalytics();
  return null;
}

function ConditionalSupportWidget() {
  const { user } = useAuth();
  const location = useLocation();
  
  // If the user is logged in, hide the AI bot so it doesn't distract them inside the dashboard.
  if (user) return null;
  
  const path = location.pathname;
  // Only show on guest pages and informational/SEO pages (landing page has its own inline widget in the footer).
  const isGuestPage = path === '/jobseeker/guest' || path === '/hr/guest';
  const isSeoJobPage = path.startsWith('/jobs/');
  const isInfoPage = path === '/privacy' || path === '/terms' || path === '/contact';

  if (isGuestPage || isSeoJobPage || isInfoPage) {
    return <FloatingSupportWidget />;
  }

  return null;
}

export default function App() {
  const isOffline = useNetworkStatus();

  return (
    <PostHogProvider>
      <HelmetProvider>
      <ErrorBoundary>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
                <OfflineOverlay isOffline={isOffline} />
                <Router>
                  <ScrollToTop />
                  <AnalyticsTracker />
                  <Suspense fallback={<DashboardSkeleton />}>
                    <Routes>
                      {/* SEO Programmatic Pages */}
                      <Route path="/jobs/:role/:location" element={<SEOJobPage />} />

                      {/* Auth Action URL (Handles Firebase Email Links) */}
                    <Route path="/auth/action" element={<AuthActionPage />} />

                    {/* Public Routes - Guarded against logged-in users */}
                    <Route path="/" element={
                      <PublicRoute>
                        <LandingPage />
                      </PublicRoute>
                    } />

                    <Route path="/login" element={
                      <PublicRoute>
                        <LoginPage />
                      </PublicRoute>
                    } />
                    <Route path="/signup" element={
                      <PublicRoute>
                        <SignupPage />
                      </PublicRoute>
                    } />
                    <Route path="/verify-email" element={<EmailVerificationPage />} />
                    <Route path="/admin-login" element={<AdminLoginPage />} />
                    <Route path="/privacy" element={<PrivacyPolicy />} />
                    <Route path="/terms" element={<TermsOfService />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/verify/:userId" element={<PublicVerificationProfile />} />

                    {/* Job Seeker Flow */}
                    <Route path="/jobseeker/guest" element={<JobSeekerGuestPage />} />
                    <Route path="/job-seeker/dashboard/*" element={
                      <ProtectedRoute role="jobseeker">
                        <Suspense fallback={<DashboardSkeleton />}>
                          <JobSeekerDashboard />
                        </Suspense>
                      </ProtectedRoute>
                    } />
                    <Route path="/jobseeker/verify" element={
                      <ProtectedRoute role="jobseeker">
                        <JobSeekerVerificationPage />
                      </ProtectedRoute>
                    } />
                    <Route path="/jobseeker/waiting" element={
                      <ProtectedRoute role="jobseeker">
                        <JobSeekerWaitingPage />
                      </ProtectedRoute>
                    } />

                    {/* HR Flow */}
                    <Route path="/hr/guest" element={<HRGuestPage />} />
                    <Route path="/hr/verify" element={
                      <ProtectedRoute role="hr">
                        <HRVerificationPage />
                      </ProtectedRoute>
                    } />
                    <Route path="/hr/waiting" element={
                      <ProtectedRoute role="hr">
                        <HRWaitingPage />
                      </ProtectedRoute>
                    } />
                    <Route path="/hr/dashboard/*" element={
                      <HRRoute>
                        <Suspense fallback={<DashboardSkeleton />}>
                          <HRDashboard />
                        </Suspense>
                      </HRRoute>
                    } />

                    {/* Admin Flow */}
                    <Route path="/admin/dashboard" element={
                      <ProtectedRoute role="admin">
                        <AdminDashboard />
                      </ProtectedRoute>
                    } />

                    {/* 404 — Not Found */}
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                  <ConditionalSupportWidget />
                </Suspense>
              </Router>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
      </ErrorBoundary>
    </HelmetProvider>
  </PostHogProvider>
  );
}
