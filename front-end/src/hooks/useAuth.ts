import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
  useGetProfileQuery, 
  useLogoutMutation 
} from '@/features/auth/authApi';
import { 
  setCredentials, 
  logout as logoutAction, 
  setLoading, 
  setError 
} from '@/features/auth/authSlice';
import { RootState } from '@/app/store';

export const useAuth = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { user, token, isAuthenticated, isLoading: authLoading } = useSelector(
    (state: RootState) => state.auth
  );
  
  const { data: userData, isLoading: isUserLoading, error: userError } = useGetProfileQuery(undefined, {
    skip: !token,
  });
  
  const [logoutApi, { isLoading: isLoggingOut }] = useLogoutMutation();
  
  useEffect(() => {
    if (userData && token) {
      dispatch(setCredentials({ user: userData, accessToken: token }));
    }
  }, [userData, token, dispatch]);
  
  useEffect(() => {
    if (authLoading || isUserLoading) {
      dispatch(setLoading(true));
    } else {
      dispatch(setLoading(false));
      
      if (userError) {
        const error = (userError as any)?.data?.message || 'Authentication failed';
        dispatch(setError(error));
        
        if (token) {
          handleLogout();
        }
      }
    }
  }, [authLoading, isUserLoading, userError, token, dispatch]);
  
  const isAdmin = user?.role === 'admin';
  
  const login = (token: string) => {
    localStorage.setItem('token', token);
  };
  
  const handleLogout = async () => {
    try {
      try {
        await logoutApi().unwrap();
      } catch (apiError) {
        console.warn('Logout API call failed, proceeding with client-side cleanup', apiError);
      }
      
      dispatch(logoutAction());
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
      
      navigate('/login', { replace: true });
      
      window.location.reload();
    } catch (error) {
      console.error('Logout failed:', error);
      dispatch(logoutAction());
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
      navigate('/login', { replace: true });
    }
  };
  
  const hasRole = (role: string | string[]) => {
    if (!user?.role) return false;
    if (Array.isArray(role)) {
      return role.includes(user.role);
    }
    return user.role === role;
  };
  
  return {
    user,
    token,
    isAuthenticated,
    isAdmin,
    isLoading: authLoading || isUserLoading || isLoggingOut,
    error: userError,
    login,
    logout: handleLogout,
    hasRole,
  };
};

export default useAuth;
