
import React, { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import { Loader2 } from "lucide-react";

const HomePage = lazy(() => import("@/pages/HomePage"));
const DirectoryPage = lazy(() => import("@/pages/DirectoryPage"));
const ProfilePage = lazy(() => import("@/pages/ProfilePage"));
const EventsPage = lazy(() => import("@/pages/EventsPage"));
const EventDetailsPage = lazy(() => import("@/pages/EventDetailsPage"));
const CreateEventPage = lazy(() => import("@/pages/CreateEventPage"));
const JobsPage = lazy(() => import("@/pages/JobsPage"));
const PostJobPage = lazy(() => import("@/pages/PostJobPage"));
const CommunityPage = lazy(() => import("@/pages/CommunityPage"));
const LoginPage = lazy(() => import("@/pages/LoginPage"));
const RegisterPage = lazy(() => import("@/pages/RegisterPage"));
const AdminPage = lazy(() => import("@/pages/AdminPage"));
const NewsPage = lazy(() => import("@/pages/NewsPage"));
const NewsArticlePage = lazy(() => import("@/pages/NewsArticlePage"));
const NotificationsPage = lazy(() => import("@/pages/NotificationsPage"));
const SurveyPage = lazy(() => import("@/pages/SurveyPage"));
const ElectionsPage = lazy(() => import("@/pages/ElectionsPage"));
const ElectionDetailsPage = lazy(() => import("@/pages/ElectionDetailsPage"));
const ProtectedRoute = lazy(() => import("@/components/auth/ProtectedRoute"));
const AdminRoute = lazy(() => import("@/components/auth/AdminRoute"));
const JobDetailsPage = lazy(() => import("@/pages/JobDetailsPage"));

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route path="/events" element={<EventsPage />} />
    <Route path="/events/:id" element={<EventDetailsPage />} />
    <Route path="/news" element={<NewsPage />} />
    <Route path="/news/:id" element={<NewsArticlePage />} />
    <Route path="/jobs/:id" element={<JobDetailsPage />} />

    <Route path="/directory" element={<ProtectedRoute><DirectoryPage /></ProtectedRoute>} />
    <Route path="/profile/:id" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
    <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
    <Route path="/jobs" element={<ProtectedRoute><JobsPage /></ProtectedRoute>} />
    <Route path="/jobs/post" element={<ProtectedRoute><PostJobPage /></ProtectedRoute>} />
    <Route path="/community" element={<ProtectedRoute><CommunityPage /></ProtectedRoute>} />
    <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
    <Route path="/surveys" element={<ProtectedRoute><SurveyPage /></ProtectedRoute>} />
    <Route path="/elections" element={<ProtectedRoute><ElectionsPage /></ProtectedRoute>} />
    <Route path="/elections/:id" element={<ProtectedRoute><ElectionDetailsPage /></ProtectedRoute>} />
    
    <Route path="/admin" element={<AdminRoute><AdminPage /></AdminRoute>} />
    <Route path="/events/create" element={<AdminRoute><CreateEventPage /></AdminRoute>} />
  </Routes>
);

export default AppRoutes;
