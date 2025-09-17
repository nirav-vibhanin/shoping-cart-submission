import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface User {
  id: string;
  email: string;
  name: string;
  isAdmin: boolean;
  role: 'customer' | 'admin';
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const loadAuthState = () => {
  try {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');
    
    if (!token || !userStr) {
      return { token: null, user: null };
    }
    
    if (userStr === 'undefined' || userStr.trim() === '') {
      console.warn('Invalid user data in storage');
      return { token: null, user: null };
    }
    
    let user;
    try {
      user = JSON.parse(userStr);
      if (!user || typeof user !== 'object' || !user.id || !user.email) {
        throw new Error('Invalid user data structure');
      }
    } catch (e) {
      console.warn('Failed to parse user data from storage, clearing auth data');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
      return { token: null, user: null };
    }
    
    if (typeof token !== 'string' || !user || typeof user !== 'object') {
      return { token: null, user: null };
    }
    
    return { token, user };
    
  } catch (error) {
    console.error('Failed to load auth state from storage:', error);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    return { token: null, user: null };
  }
};

const { token: initialToken, user: initialUser } = loadAuthState();

const initialState: AuthState = {
  user: initialUser,
  token: initialToken,
  isAuthenticated: !!initialToken,
  isLoading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: {
      reducer: (
        state,
        { payload }: PayloadAction<{ user: User; accessToken: string; rememberMe?: boolean }>
      ) => {
        if (!payload.accessToken || !payload.user) {
          console.error('Invalid credentials provided to setCredentials:', payload);
          return;
        }
        
        state.user = payload.user;
        state.token = payload.accessToken;
        state.isAuthenticated = true;
        state.error = null;
      },
      prepare: (payload: { user: User; accessToken: string; rememberMe?: boolean }) => {
        if (!payload.accessToken || !payload.user) {
          console.error('Cannot set credentials: missing token or user');
          return { payload };
        }
        
        try {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          sessionStorage.removeItem('token');
          sessionStorage.removeItem('user');
          
          const storage = payload.rememberMe ? localStorage : sessionStorage;
          storage.setItem('token', payload.accessToken);
          storage.setItem('user', JSON.stringify(payload.user));
          
        } catch (error) {
          console.error('Error storing auth data:', error);
        }
        
        return { payload };
      }
    },
    clearCredentials: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = null;
      
      const authKeys = ['token', 'user', 'auth_token', 'auth_user', 'session'];
      
      authKeys.forEach(key => {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
      });
      
      document.cookie.split(';').forEach(cookie => {
        const [name] = cookie.split('=');
        document.cookie = `${name}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;`;
      });
    },
    setUser: (state, { payload }: PayloadAction<User>) => {
      state.user = payload;
      state.isAuthenticated = true;
      localStorage.setItem('user', JSON.stringify(payload));
    },
    setLoading: (state, { payload }: PayloadAction<boolean>) => {
      state.isLoading = payload;
    },
    setError: (state, { payload }: PayloadAction<string | null>) => {
      state.error = payload;
    },
  },
});

export const { 
  setCredentials, 
  clearCredentials,
  logout, 
  setUser, 
  setLoading, 
  setError 
} = authSlice.actions;

export default authSlice.reducer;

export const selectCurrentUser = (state: { auth: AuthState }) => state.auth.user;
export const selectIsAuthenticated = (state: { auth: AuthState }) => state.auth.isAuthenticated;
export const selectIsAdmin = (state: { auth: AuthState }) => state.auth.user?.role === 'admin';
export const selectAuthLoading = (state: { auth: AuthState }) => state.auth.isLoading;
export const selectAuthError = (state: { auth: AuthState }) => state.auth.error;
