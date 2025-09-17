import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiShoppingCart, FiUser, FiLogOut, FiPackage, FiMenu, FiX } from 'react-icons/fi';
import { useLogoutMutation } from '@/features/auth/authApi';
import { logout, selectCurrentUser, selectIsAuthenticated, selectIsAdmin } from '@/features/auth/authSlice';
import { useGetCartItemsQuery } from '@/features/cart/cartApi';
import { toast } from 'react-hot-toast';
import { useState, useEffect, useCallback } from 'react';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAdmin = useSelector(selectIsAdmin);
  
  const { data: cart } = useGetCartItemsQuery(undefined, { 
    skip: !isAuthenticated 
  });
  
  const totalCartItems = cart?.items?.reduce((total, item) => total + item.quantity, 0) || 0;
  
  const [token, setToken] = useState<string | null>(null);
  
  useEffect(() => {
    const storedToken = localStorage.getItem('token') || sessionStorage.getItem('token');
    setToken(storedToken);
    
    const handleStorageChange = () => {
      const newToken = localStorage.getItem('token') || sessionStorage.getItem('token');
      setToken(newToken);
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);
  
  const isUserAuthenticated = isAuthenticated || !!token;
  const [logoutApi] = useLogoutMutation();

  const handleLogout = useCallback(async () => {
    try {
      try {
        await logoutApi().unwrap();
      } catch (apiError) {
        console.warn('Logout API call failed, proceeding with client-side cleanup', apiError);
      }
      
      dispatch(logout());
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
      
      setMobileMenuOpen(false);
      
      navigate('/login', { replace: true });
      
      toast.success('Logged out successfully');
      
      window.location.reload();
    } catch (error) {
      console.error('Logout failed:', error);
      toast.error('An error occurred during logout');
    }
  }, [dispatch, logoutApi, navigate]);
  
  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <nav className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link to="/" className="flex-shrink-0 flex items-center">
              <span className="text-xl font-bold text-indigo-600">E-Commerce</span>
            </Link>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              <Link
                to="/products"
                className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                  location.pathname === '/products'
                    ? 'border-indigo-500 text-gray-900'
                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                }`}
              >
                Products
              </Link>
              {isAdmin && (
                <Link
                  to="/admin/products"
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                    location.pathname.startsWith('/admin')
                      ? 'border-indigo-500 text-gray-900'
                      : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                  }`}
                >
                  <FiPackage className="h-5 w-5 mr-1" />
                  Manage Products
                </Link>
              )}
            </div>
          </div>
          <div className="hidden sm:ml-6 sm:flex sm:items-center">
            {isUserAuthenticated ? (
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  <FiUser className="h-5 w-5 text-gray-500 mr-2" />
                  <span className="text-sm font-medium text-gray-700">
                    {user?.name}
                  </span>
                </div>
                <Link
                  to="/orders"
                  className="block px-4 py-2 text-base font-medium text-gray-900 hover:bg-gray-100"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Your Orders
                </Link>
                <Link
                  to="/cart"
                  className="flex items-center px-4 py-2 text-base font-medium text-gray-900 hover:bg-gray-100 group"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <div className="relative mr-3">
                    <FiShoppingCart className="h-6 w-6 text-gray-400 group-hover:text-gray-500" />
                    {totalCartItems > 0 && (
                      <span className="absolute -top-2 -right-2 bg-indigo-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                        {totalCartItems}
                      </span>
                    )}
                  </div>
                  Cart
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors duration-200"
                >
                  <FiLogOut className="h-5 w-5 mr-1" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex space-x-4">
                <Link
                  to="/login"
                  className={`text-sm font-medium ${
                    location.pathname === '/login'
                      ? 'text-indigo-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className={`text-sm font-medium ${
                    location.pathname === '/register'
                      ? 'text-indigo-600'
                      : 'text-indigo-600 hover:text-indigo-700'
                  }`}
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
          <div className="-mr-2 flex items-center sm:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              type="button"
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-500 hover:text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
              aria-controls="mobile-menu"
              aria-expanded="false"
            >
              <span className="sr-only">Open main menu</span>
              {mobileMenuOpen ? (
                <FiX className="block h-6 w-6" aria-hidden="true" />
              ) : (
                <FiMenu className="block h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="sm:hidden" id="mobile-menu">
          <div className="pt-2 pb-3 space-y-1">
            <Link
              to="/products"
              onClick={closeMobileMenu}
              className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${
                location.pathname === '/products'
                  ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                  : 'border-transparent text-gray-600 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-800'
              }`}
            >
              Products
            </Link>
            {isAdmin && (
              <Link
                to="/admin/products"
                onClick={closeMobileMenu}
                className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${
                  location.pathname.startsWith('/admin')
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                    : 'border-transparent text-gray-600 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-800'
                }`}
              >
                <FiPackage className="inline-block h-5 w-5 mr-2" />
                Manage Products
              </Link>
            )}
          </div>
          <div className="pt-4 pb-3 border-t border-gray-200">
            {isUserAuthenticated ? (
              <>
                <div className="flex items-center px-4">
                  <div className="flex-shrink-0">
                    <FiUser className="h-10 w-10 rounded-full text-gray-400" />
                  </div>
                  <div className="ml-3">
                    <div className="text-base font-medium text-gray-800">{user?.name}</div>
                    <div className="text-sm font-medium text-gray-500">{user?.email}</div>
                  </div>
                </div>
                <div className="mt-3 space-y-1">
                  <button
                    onClick={() => {
                      closeMobileMenu();
                      handleLogout();
                    }}
                    className="block w-full text-left px-4 py-2 text-base font-medium text-gray-500 hover:text-gray-800 hover:bg-gray-100"
                  >
                    Sign out
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-1">
                <Link
                  to="/login"
                  onClick={closeMobileMenu}
                  className={`block w-full text-left px-4 py-2 text-base font-medium ${
                    location.pathname === '/login'
                      ? 'text-indigo-700 bg-indigo-50'
                      : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'
                  }`}
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  onClick={closeMobileMenu}
                  className={`block w-full text-left px-4 py-2 text-base font-medium ${
                    location.pathname === '/register'
                      ? 'text-indigo-700 bg-indigo-50'
                      : 'text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50'
                  }`}
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
