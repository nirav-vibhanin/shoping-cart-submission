import React from 'react';
import { useAppSelector } from '@/app/hooks';
import { selectIsAdmin } from '@/features/auth/authSlice';

interface ConditionalLayoutProps {
  children: React.ReactNode;
}

const ConditionalLayout: React.FC<ConditionalLayoutProps> = ({ children }) => {
  const isAdmin = useAppSelector(selectIsAdmin);

  if (isAdmin) {
    return (
      <div className="flex h-screen bg-gray-100">
        <div className="w-64 bg-gray-800 text-white flex flex-col h-full">
          <div className="p-4">
            <h2 className="text-xl font-bold">Admin Panel</h2>
          </div>
          <nav className="mt-4 flex-1">
            <a href="/admin/products" className="block px-4 py-2 hover:bg-gray-700">Manage Products</a>
            <a href="/admin/orders" className="block px-4 py-2 hover:bg-gray-700">Manage Orders</a>
          </nav>
        </div>
        <div className="flex-1 overflow-auto">
          <div className="p-6">
            {children}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <nav className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <a href="/" className="text-xl font-bold">E-Commerce</a>
            <div className="flex space-x-4">
              <a href="/products" className="text-gray-600 hover:text-gray-900">Products</a>
              <a href="/cart" className="text-gray-600 hover:text-gray-900">Cart</a>
            </div>
          </div>
        </div>
      </nav>
      <main className="flex-grow">
        {children}
      </main>
      <footer className="bg-gray-800 text-white py-6">
        <div className="container mx-auto px-4 text-center">
          <p>&copy; 2024 E-Commerce Store. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default ConditionalLayout;
