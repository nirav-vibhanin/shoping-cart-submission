import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const getToken = (): string | null => {
  try {
    return localStorage.getItem('token') || sessionStorage.getItem('token');
  } catch (error) {
    console.error('Error accessing storage:', error);
    return null;
  }
};

const baseQuery = fetchBaseQuery({
  baseUrl: '/api/v1',
  prepareHeaders: (headers, { endpoint }) => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token') || getToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    headers.set('Accept', 'application/json');
    headers.set('X-Requested-With', 'XMLHttpRequest');
    
    if (!endpoint?.includes('createProduct') && !endpoint?.includes('updateProduct')) {
      headers.set('Content-Type', 'application/json');
    }
    
    return headers;
  },
  credentials: 'include',
  mode: 'cors',
  paramsSerializer: (params) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([_, value]) => value !== undefined && value !== null && value !== '')
    );
    
    return new URLSearchParams({
      ...cleanParams,
      _t: Date.now().toString()
    }).toString();
  }
});

const baseQueryWithAuth = async (args: any, api: any, extraOptions: any) => {
  const result = await baseQuery(args, api, extraOptions);
  
  if (result.error?.status === 401) {
    
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    
    const isPublicEndpoint = ['/auth/login', '/auth/register', '/login', '/register'].some(path => 
      typeof args === 'string' ? args.includes(path) : args.url?.includes(path)
    );
    
    if (!isPublicEndpoint && !window.location.pathname.includes('/login')) {
      const returnUrl = window.location.pathname + window.location.search;
      window.location.href = `/login?returnUrl=${encodeURIComponent(returnUrl)}`;
    }
  }
  
  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Auth', 'Products', 'Cart', 'Orders', 'Users'],
  endpoints: () => ({}),
});

export default baseApi;
