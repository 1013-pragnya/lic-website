import { Navigate, Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/AdminLayout';
import Login from './pages/admin/Login';
import ResetPassword from './pages/admin/ResetPassword';
import Dashboard from './pages/admin/Dashboard';
import HeroSection from './pages/admin/HeroSection';
import AboutSection from './pages/admin/AboutSection';
import PlansCRUD from './pages/admin/PlansCRUD';
import BenefitsCRUD from './pages/admin/BenefitsCRUD';
import TestimonialsCRUD from './pages/admin/TestimonialsCRUD';
import RealEstateCRUD from './pages/admin/RealEstateCRUD';
import GalleryManagement from './pages/admin/GalleryManagement';
import ContactInfo from './pages/admin/ContactInfo';
import SocialLinks from './pages/admin/SocialLinks';
import QuotesList from './pages/admin/QuotesList';
import Settings from './pages/admin/Settings';
import ServicesCRUD from './pages/admin/ServicesCRUD';
import PartnersCRUD from './pages/admin/PartnersCRUD';
import MediaLibrary from './pages/admin/MediaLibrary';

// The whole admin area. Kept in one file so it loads once and is never sent to visitors.
export default function AdminApp() {
  return (
    <Routes>
      <Route path="login" element={<Login />} />
      <Route path="reset-password" element={<ResetPassword />} />
      <Route element={
        <ProtectedRoute>
          <ErrorBoundary>
            <AdminLayout />
          </ErrorBoundary>
        </ProtectedRoute>
      }>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="hero" element={<HeroSection />} />
        <Route path="about" element={<AboutSection />} />
        <Route path="plans" element={<PlansCRUD />} />
        <Route path="services" element={<ServicesCRUD />} />
        <Route path="partners" element={<PartnersCRUD />} />
        <Route path="benefits" element={<BenefitsCRUD />} />
        <Route path="media" element={<MediaLibrary />} />
        <Route path="testimonials" element={<TestimonialsCRUD />} />
        <Route path="real-estate" element={<RealEstateCRUD />} />
        <Route path="gallery" element={<GalleryManagement />} />
        <Route path="contact" element={<ContactInfo />} />
        <Route path="socials" element={<SocialLinks />} />
        <Route path="quotes" element={<QuotesList />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
