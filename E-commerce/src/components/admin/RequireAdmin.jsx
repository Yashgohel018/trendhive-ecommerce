// src/components/admin/RequireAdmin.jsx
// Route guard — redirects unauthenticated visitors to /admin/login
import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';

const RequireAdmin = ({ children }) => {
  const { adminUser } = useAdminAuth();
  const location = useLocation();

  useEffect(() => {
    if (adminUser) {
      sessionStorage.setItem('trendhive_admin_active_tab', 'true');
    }
  }, [adminUser]);

  if (!adminUser) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
};

export default RequireAdmin;
