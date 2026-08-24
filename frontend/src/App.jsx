import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';

import ResidentDashboard from './pages/resident/Dashboard';
import NewComplaint from './pages/resident/NewComplaint';
import ResidentComplaintDetail from './pages/resident/ComplaintDetail';
import ResidentNotices from './pages/resident/Notices';

import AdminDashboard from './pages/admin/Dashboard';
import AdminComplaints from './pages/admin/Complaints';
import AdminComplaintDetail from './pages/admin/ComplaintDetail';
import AdminNotices from './pages/admin/Notices';
import AdminSettings from './pages/admin/Settings';

import Layout from './components/Layout';
import LoadingSpinner from './components/LoadingSpinner';

const RootRedirect = () => {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="center-spinner"><LoadingSpinner /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;
  return <Navigate to="/resident/dashboard" replace />;
};

function App() {
  return (
    <Router>
      <Toaster position="top-right" toastOptions={{
        style: {
          background: '#fff',
          color: '#1a1a2e',
          borderRadius: '12px',
          boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.1)',
        },
      }} />
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Resident Routes */}
        <Route path="/resident" element={<ProtectedRoute role="RESIDENT"><Layout /></ProtectedRoute>}>
          <Route path="dashboard" element={<ResidentDashboard />} />
          <Route path="complaints/new" element={<NewComplaint />} />
          <Route path="complaints/:id" element={<ResidentComplaintDetail />} />
          <Route path="notices" element={<ResidentNotices />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute role="ADMIN"><Layout /></ProtectedRoute>}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="complaints" element={<AdminComplaints />} />
          <Route path="complaints/:id" element={<AdminComplaintDetail />} />
          <Route path="notices" element={<AdminNotices />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
