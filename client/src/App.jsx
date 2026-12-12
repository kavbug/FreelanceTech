import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import BrowseJobsPage from './pages/BrowseJobsPage';
import JobDetailsPage from './pages/JobDetailsPage';
import FindFreelancersPage from './pages/FindFreelancersPage';
import FreelancerPublicProfilePage from './pages/FreelancerPublicProfilePage';

import SeekerDashboardPage from './pages/SeekerDashboardPage';
import EditSeekerProfilePage from './pages/EditSeekerProfilePage';
import SeekerApplicationsPage from './pages/SeekerApplicationsPage';
import SeekerSavedJobsPage from './pages/SeekerSavedJobsPage';

import PosterDashboardPage from './pages/PosterDashboardPage';
import EditPosterProfilePage from './pages/EditPosterProfilePage';
import PostJobPage from './pages/PostJobPage';
import ManageJobsPage from './pages/ManageJobsPage';
import PosterApplicationsPage from './pages/PosterApplicationsPage';

import ProjectsListPage from './pages/ProjectsListPage';
import ProjectDetailsPage from './pages/ProjectDetailsPage';
import ReviewsPage from './pages/ReviewsPage';
import NotificationsPage from './pages/NotificationsPage';
import SettingsPage from './pages/SettingsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              borderRadius: '12px',
              background: '#292D32',
              color: '#FFFFFF',
              fontSize: '13px',
            },
          }}
        />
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
      </BrowserRouter>
    </AuthProvider>
  );
}
