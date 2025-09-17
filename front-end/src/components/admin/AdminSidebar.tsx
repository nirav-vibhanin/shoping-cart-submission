import { NavLink, useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '@/app/hooks';
import { logout } from '@/features/auth/authSlice';
import { useLogoutMutation } from '@/features/auth/authApi';
import { FiLogOut } from 'react-icons/fi';
import { toast } from 'react-hot-toast';

const AdminSidebar = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const [logoutApi] = useLogoutMutation();

  const handleLogout = async () => {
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
      
      navigate('/login', { replace: true });
      
      toast.success('Logged out successfully');
      window.location.reload();
    } catch (error) {
      console.error('Logout failed:', error);
      toast.error('An error occurred during logout');
    }
  };

  return (
    <div className="w-64 bg-gray-800 text-white flex flex-col h-full">
      <div className="p-4">
        <h2 className="text-xl font-bold">Admin Panel</h2>
        {user && (
          <p className="text-sm text-gray-300 mt-1">
            {user.email || user.name}
          </p>
        )}
      </div>
      <nav className="mt-4 flex-1">
        <NavLink
          to="/admin/products/new"
          className={({ isActive }) =>
            `block px-4 py-2 hover:bg-gray-700 ${isActive ? 'bg-gray-700' : ''}`
          }
        >
          Create Product
        </NavLink>
        <NavLink
          to="/admin/products"
          className={({ isActive }) =>
            `block px-4 py-2 hover:bg-gray-700 ${isActive ? 'bg-gray-700' : ''}`
          }
        >
          Manage Products
        </NavLink>
        <NavLink
          to="/admin/orders"
          className={({ isActive }) =>
            `block px-4 py-2 hover:bg-gray-700 ${isActive ? 'bg-gray-700' : ''}`
          }
        >
          Manage Orders
        </NavLink>
      </nav>
      
      <div className="p-4 border-t border-gray-700">
        <button
          onClick={handleLogout}
          className="w-full flex items-center px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-700 rounded-md transition-colors"
        >
          <FiLogOut className="mr-2" />
          Logout
        </button>
      </div>
    </div>
  );
};

export default AdminSidebar;
