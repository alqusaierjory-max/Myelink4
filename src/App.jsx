import React from 'react';
import { createBrowserRouter, RouterProvider, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

import Onboarding from './pages/Onboarding';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword'; 
import VerifyAccount from './pages/VerifyAccount';
import PatientDashboard from './pages/PatientDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Chatbot from './pages/Chatbot';
import SelectTests from './pages/SelectTests';
import ShapeTest from './pages/ShapeTest';
import MobilityTest from './pages/MobilityTest';
import PinchingTest from './pages/PinchingTest';
import PerformanceAnalysis from './pages/PerformanceAnalysis';
import ProgressHistory from './pages/ProgressHistory';
import HealthProfile from './pages/HealthProfile';
import NotFound from './pages/NotFound';
import Support from './pages/Support';
// Notification placeholder
import Notifications from './pages/Notifications';

import { ProtectedRoute, PublicRoute, AdminRoute } from './components/ProtectedRoute';
import PageWrapper from './components/PageWrapper';
import OfflineBanner from './components/OfflineBanner';
import { ToastProvider } from './contexts/ToastContext';

const AnimatedLayout = () => {
  const location = useLocation();
  return (
    <div className="mobile-container overflow-hidden">
      <AnimatePresence mode="wait">
        <PageWrapper key={location.pathname}>
          <Outlet />
        </PageWrapper>
      </AnimatePresence>
    </div>
  );
};

const router = createBrowserRouter([
  {
    element: <AnimatedLayout />,
    errorElement: <div className="mobile-container"><NotFound /></div>,
    children: [
      {
        element: <PublicRoute />,
        children: [
          { path: "/", element: <Onboarding /> },
          { path: "/login", element: <Login /> },
          { path: "/register", element: <Register /> },
          { path: "/forgot-password", element: <ForgotPassword /> },
          { path: "/verify", element: <VerifyAccount /> },
        ]
      },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "/dashboard", element: <PatientDashboard /> },
          { path: "/chatbot", element: <Chatbot /> },
          { path: "/select-tests", element: <SelectTests /> },
          { path: "/test/shape", element: <ShapeTest /> },
          { path: "/test/mobility", element: <MobilityTest /> },
          { path: "/test/pinching", element: <PinchingTest /> },
          { path: "/analysis", element: <PerformanceAnalysis /> },
          { path: "/progress", element: <ProgressHistory /> },
          { path: "/profile", element: <HealthProfile /> },
          { path: "/notifications", element: <Notifications /> },
          { path: "/support", element: <Support /> },
        ]
      },
      {
        element: <AdminRoute />,
        children: [
          { path: "/admin", element: <AdminDashboard /> },
        ]
      },
      {
        path: "*",
        element: <NotFound />
      }
    ]
  }
]);

import { LanguageProvider } from './contexts/LanguageContext';

export default function App() {
  return (
    <LanguageProvider>
      <ToastProvider>
        <OfflineBanner />
        <RouterProvider router={router} />
      </ToastProvider>
    </LanguageProvider>
  );
}
