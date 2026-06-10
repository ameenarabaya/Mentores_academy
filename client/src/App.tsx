import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import PrivateRoute from './components/PrivateRoute';

// Lazy-loaded pages
const LoginPage = lazy(() => import('./pages/LoginPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const StudentsPage = lazy(() => import('./pages/StudentsPage'));
const AddStudentPage = lazy(() => import('./pages/AddStudentPage'));
const StudentProfilePage = lazy(() => import('./pages/StudentProfilePage'));
const EditStudentPage = lazy(() => import('./pages/EditStudentPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const CoachesPage = lazy(() => import('./pages/CoachesPage'));
const ArchivePage = lazy(() => import('./pages/ArchivePage'));
const AuditLogsPage = lazy(() => import('./pages/AuditLogsPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const Layout = lazy(() => import('./components/layout/Layout'));

const PageLoader: React.FC = () => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      bgcolor: 'background.default',
    }}
  >
    <CircularProgress size={48} sx={{ color: 'primary.main' }} />
  </Box>
);

const App: React.FC = () => {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public route */}
        <Route path="/login" element={<LoginPage />} />

        {/* Redirect root to dashboard */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Protected routes */}
        <Route element={<PrivateRoute />}>
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/students" element={<StudentsPage />} />
            <Route path="/students/add" element={<AddStudentPage />} />
            <Route path="/students/:id" element={<StudentProfilePage />} />
            <Route path="/students/:id/edit" element={<EditStudentPage />} />
            <Route path="/profile" element={<ProfilePage />} />

            {/* Admin-only routes */}
            <Route element={<PrivateRoute requiredRole="SUPER_ADMIN" />}>
              <Route path="/coaches" element={<CoachesPage />} />
              <Route path="/archive" element={<ArchivePage />} />
              <Route path="/audit-logs" element={<AuditLogsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
};

export default App;
