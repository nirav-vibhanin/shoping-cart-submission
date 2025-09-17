import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { 
  selectIsAuthenticated,
  selectAuthLoading,
  selectCurrentUser,
  setCredentials
} from '@/features/auth/authSlice';
import { useAppDispatch, useAppSelector } from '@/app/hooks';

type Props = {
  children: React.ReactNode;
  requireAuth?: boolean;
  redirectTo?: string;
};

const ProtectedRoute: React.FC<Props> = ({ 
  children, 
  requireAuth = true,
  redirectTo = '/login'
}) => {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isLoading = useAppSelector(selectAuthLoading);
  const user = useAppSelector(selectCurrentUser);
  const [initialCheck, setInitialCheck] = useState(true);
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');
    
    if (token && userStr && userStr !== 'undefined') {
      try {
        const user = JSON.parse(userStr);
        if (user && typeof user === 'object' && user.id && user.email) {
          dispatch(setCredentials({
            user,
            accessToken: token,
            rememberMe: !!localStorage.getItem('token')
          }));
          setHasToken(true);
        }
      } catch (error) {
        console.error('Failed to parse user data:', error);
        localStorage.removeItem('user');
        sessionStorage.removeItem('user');
      }
    } else {
      setHasToken(false);
    }
    
    setInitialCheck(false);
  }, [location.pathname, dispatch]);

  if (!requireAuth) {
    if (isAuthenticated || hasToken) {
      const from = (location.state as any)?.from?.pathname;
      
      if (from) {
        return <Navigate to={from} state={{ from: null }} replace />;
      }
      
      if (user?.role === 'admin') {
        return <Navigate to="/admin/products" state={{ from: null }} replace />;
      } else {
        return <Navigate to="/" state={{ from: null }} replace />;
      }
    }
    return <>{children}</>;
  }

  if (initialCheck || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!isAuthenticated && !hasToken) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
