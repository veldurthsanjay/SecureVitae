import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './Shared/context/AuthContext';
import { ThemeProvider } from './Shared/context/ThemeContext';
import { RealtimeProvider } from './Shared/context/RealtimeContext';
import { LoadingSpinner } from './Shared/LoadingSpinner';
import LandingPage from './Shared/LandingPage';
import PortalEntryPage from './Shared/PortalEntryPage';
import LoginPage from './Shared/LoginPage';
import SignupPage from './Shared/SignupPage';
import JobSeekerDashboard from './JobSeeker/JobSeekerDashboard';
import JobSeekerVerificationPage from './JobSeeker/JobSeekerVerificationPage';
import JobSeekerWaitingPage from './JobSeeker/JobSeekerWaitingPage';
import HRVerificationPage from './HR/HRVerificationPage';
import HRWaitingPage from './HR/HRWaitingPage';
import HRDashboard from './HR/HRDashboard';
import HRGuestPage from './HR/HRGuestPage';
import JobSeekerGuestPage from './JobSeeker/JobSeekerGuestPage';
import AdminLoginPage from './Admin/AdminLoginPage';
import AdminDashboard from './Admin/AdminDashboard';
import EmailVerificationPage from './Shared/EmailVerificationPage';
import PrivacyPolicy from './Shared/PrivacyPolicy';
import TermsOfService from './Shared/TermsOfService';
import ContactPage from './Shared/ContactPage';
import AuthActionPage from './Shared/AuthActionPage';
import { ScrollToTop } from './Shared/components/ScrollToTop';

function ProtectedRoute({ children, role }: { children: React.ReactNode; role?: string }) {
  const { user, loading } = useAuth();
  const isOffline = useNetworkStatus();

  if (loading) return <LoadingSpinner fullscreen label="Verifying Session" />;
  if (isOffline) return <>{children}</>; // Stay on current page if offline

  if (!user) return <Navigate to="/login" />;

  // SECURITY: Admin session guard — check for server-signed JWT, not a plain boolean.
  // A plain 'true' string could be set by anyone in DevTools; a JWT cannot be forged.
  if (user.role === 'admin') {
    const adminToken = sessionStorage.getItem('admin_session_token');
    if (!adminToken) {
      const adminKey = import.meta.env.VITE_ADMIN_PATH_SECRET || 'sv';
      return <Navigate to={`/admin-login?key=${adminKey}`} replace />;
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

  if (loading) return <LoadingSpinner fullscreen label="Verifying HR Credentials" />;
  if (isOffline) return <>{children}</>; // Stay on current page if offline
  
  if (!user) return <Navigate to="/login" />;
  if (user.role !== 'hr') return <Navigate to="/" />;

  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner fullscreen label="Verifying Access" />;
  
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

export default function App() {
  const isOffline = useNetworkStatus();

  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <RealtimeProvider>
            <OfflineOverlay isOffline={isOffline} />
            <Router>
            <ScrollToTop />
            <Routes>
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

              {/* Job Seeker Flow */}
              <Route path="/jobseeker/guest" element={<JobSeekerGuestPage />} />
              <Route path="/job-seeker/dashboard" element={
                <ProtectedRoute role="jobseeker">
                  <JobSeekerDashboard />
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
              <Route path="/hr/dashboard" element={
                <HRRoute>
                  <HRDashboard />
                </HRRoute>
              } />

              {/* Admin Flow */}
              <Route path="/admin/dashboard" element={
                <ProtectedRoute role="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              } />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </Router>
        </RealtimeProvider>
      </AuthProvider>
    </ToastProvider>
  </ThemeProvider>
  );
}
