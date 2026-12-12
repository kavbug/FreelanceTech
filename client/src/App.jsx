import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import CommandPalette from './components/CommandPalette';
import { ScrollProgressBar } from './components/MotionPrimitives';
import { LoadingSpinner } from './components/FeedbackStates';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));
const BrowseJobsPage = lazy(() => import('./pages/BrowseJobsPage'));
const JobDetailsPage = lazy(() => import('./pages/JobDetailsPage'));
const FindFreelancersPage = lazy(() => import('./pages/FindFreelancersPage'));
const FreelancerPublicProfilePage = lazy(() => import('./pages/FreelancerPublicProfilePage'));

const SeekerDashboardPage = lazy(() => import('./pages/SeekerDashboardPage'));
const EditSeekerProfilePage = lazy(() => import('./pages/EditSeekerProfilePage'));
const SeekerApplicationsPage = lazy(() => import('./pages/SeekerApplicationsPage'));
const SeekerSavedJobsPage = lazy(() => import('./pages/SeekerSavedJobsPage'));

const PosterDashboardPage = lazy(() => import('./pages/PosterDashboardPage'));
const EditPosterProfilePage = lazy(() => import('./pages/EditPosterProfilePage'));
const PostJobPage = lazy(() => import('./pages/PostJobPage'));
const ManageJobsPage = lazy(() => import('./pages/ManageJobsPage'));
const PosterApplicationsPage = lazy(() => import('./pages/PosterApplicationsPage'));

const ProjectsListPage = lazy(() => import('./pages/ProjectsListPage'));
const ProjectDetailsPage = lazy(() => import('./pages/ProjectDetailsPage'));
const ReviewsPage = lazy(() => import('./pages/ReviewsPage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function ScrollToTopOnRoute() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
      }
    };
    const onOpenCustom = () => setCommandOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('ft:open-command', onOpenCustom);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('ft:open-command', onOpenCustom);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <ScrollToTopOnRoute />
            <ScrollProgressBar />
            <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  borderRadius: '14px',
                  background: 'var(--bg-card-solid)',
                  color: 'var(--text-main)',
                  border: '1px solid var(--border-strong)',
                  boxShadow: 'var(--shadow-card)',
                  fontSize: '13px',
                },
              }}
            />
            <Suspense
              fallback={
                <div className="min-h-screen ambient-canvas flex items-center justify-center">
                  <LoadingSpinner label="Loading FreelanceTech..." />
                </div>
              }
            >
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/jobs" element={<BrowseJobsPage />} />
                <Route path="/jobs/:id" element={<JobDetailsPage />} />
                <Route path="/freelancers" element={<FindFreelancersPage />} />
                <Route path="/freelancers/:id" element={<FreelancerPublicProfilePage />} />

                {/* Job Seeker Routes */}
                <Route
                  path="/seeker/dashboard"
                  element={
                    <ProtectedRoute roles={['job_seeker']}>
                      <SeekerDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/seeker/profile"
                  element={
                    <ProtectedRoute roles={['job_seeker']}>
                      <EditSeekerProfilePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/seeker/saved-jobs"
                  element={
                    <ProtectedRoute roles={['job_seeker']}>
                      <SeekerSavedJobsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/seeker/applications"
                  element={
                    <ProtectedRoute roles={['job_seeker']}>
                      <SeekerApplicationsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/seeker/projects"
                  element={
                    <ProtectedRoute roles={['job_seeker']}>
                      <ProjectsListPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/seeker/reviews"
                  element={
                    <ProtectedRoute roles={['job_seeker']}>
                      <ReviewsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Job Poster Routes */}
                <Route
                  path="/poster/dashboard"
                  element={
                    <ProtectedRoute roles={['job_poster']}>
                      <PosterDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/poster/profile"
                  element={
                    <ProtectedRoute roles={['job_poster']}>
                      <EditPosterProfilePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/poster/post-job"
                  element={
                    <ProtectedRoute roles={['job_poster']}>
                      <PostJobPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/poster/jobs"
                  element={
                    <ProtectedRoute roles={['job_poster']}>
                      <ManageJobsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/poster/jobs/:id/edit"
                  element={
                    <ProtectedRoute roles={['job_poster']}>
                      <PostJobPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/poster/applications"
                  element={
                    <ProtectedRoute roles={['job_poster']}>
                      <PosterApplicationsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/poster/projects"
                  element={
                    <ProtectedRoute roles={['job_poster']}>
                      <ProjectsListPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/poster/reviews"
                  element={
                    <ProtectedRoute roles={['job_poster']}>
                      <ReviewsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Shared Authenticated Routes */}
                <Route
                  path="/projects/:id"
                  element={
                    <ProtectedRoute roles={['job_seeker', 'job_poster', 'admin']}>
                      <ProjectDetailsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/notifications"
                  element={
                    <ProtectedRoute roles={['job_seeker', 'job_poster', 'admin']}>
                      <NotificationsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/settings"
                  element={
                    <ProtectedRoute roles={['job_seeker', 'job_poster', 'admin']}>
                      <SettingsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Routes */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute roles={['admin']}>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />

                {/* 404 */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
