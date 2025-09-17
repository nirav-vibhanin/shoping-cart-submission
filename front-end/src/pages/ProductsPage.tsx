import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useGetProductsQuery, useDeleteProductMutation } from '@/features/products/productsApi';
import { toast } from 'react-hot-toast';
import { useAppSelector } from '@/app/hooks';
import { selectIsAuthenticated, selectIsAdmin } from '@/features/auth/authSlice';
import ProductCard from '@/components/products/ProductCard';
import Spinner from '@/components/common/Spinner';
import Pagination from '@/components/common/Pagination';

const DEFAULT_PAGE = 1;
const DEFAULT_SORT = 'newest';
const ITEMS_PER_PAGE = 12;

interface ProductFilters {
  page: number;
  category: string;
  searchQuery: string;
  sortBy: string;
}

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const isAuthenticated = useAppSelector(selectIsAuthenticated) || 
    (() => {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      return !!token;
    })();
  const isAdmin = useAppSelector(selectIsAdmin) || 
    (() => {
      const userFromLocal = localStorage.getItem('user');
      const userFromSession = sessionStorage.getItem('user');
      const user = userFromLocal ? JSON.parse(userFromLocal) : userFromSession ? JSON.parse(userFromSession) : null;
      return user?.role?.toLowerCase() === 'admin';
    })();
  
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();
  const [filters, setFilters] = useState<ProductFilters>(() => ({
    page: parseInt(searchParams.get('page') || `${DEFAULT_PAGE}`, 10) || DEFAULT_PAGE,
    category: searchParams.get('category') || '',
    searchQuery: searchParams.get('search') || '',
    sortBy: searchParams.get('sortBy') || DEFAULT_SORT
  }));
  
  const { page, category, searchQuery, sortBy } = filters;
  
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/products' } });
      return;
    }
  }, [isAuthenticated, navigate]);
  
  useEffect(() => {
    if (!isAuthenticated) return;
    
    const params = new URLSearchParams();
    
    if (page > DEFAULT_PAGE) params.set('page', page.toString());
    if (category) params.set('category', category);
    if (searchQuery) params.set('search', searchQuery);
    if (sortBy !== DEFAULT_SORT) params.set('sortBy', sortBy);
    
    const newParamsString = params.toString();
    const currentParamsString = searchParams.toString();
    
    if (newParamsString !== currentParamsString) {
      const timeoutId = setTimeout(() => {
        setSearchParams(params, { replace: true });
      }, 300);
      
      return () => clearTimeout(timeoutId);
    }
  }, [page, category, searchQuery, sortBy, searchParams, setSearchParams, isAuthenticated]);

  const { 
    data: response, 
    isLoading, 
    isError
  } = useGetProductsQuery({ 
    page, 
    limit: ITEMS_PER_PAGE,
    category: category || undefined,
    search: searchQuery || undefined
  }, {
    skip: !isAuthenticated
  });


  const productsData = response?.data || [];
  const totalItems = response?.total || 0;
  const totalPages = response?.totalPages || 1;



  const updateFilters = useCallback((updates: Partial<ProductFilters>) => {
    setFilters(prev => ({
      ...prev,
      ...updates,
      ...(updates.category || updates.searchQuery || updates.sortBy ? { page: 1 } : {})
    }));
  }, []);


  const handleEditProduct = (productId: string) => {
    navigate(`/admin/products/edit/${productId}`);
  };

  const handleDeleteProduct = async (productId: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(productId).unwrap();
        toast.success('Product deleted successfully');
      } catch (error) {
        toast.error('Failed to delete product');
      }
    }
  };

  const resetFilters = useCallback(() => {
    updateFilters({
      page: DEFAULT_PAGE,
      category: '',
      searchQuery: '',
      sortBy: DEFAULT_SORT
    });
  }, [updateFilters]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-4">
          <Spinner size="lg" />
          <p className="text-gray-600">Loading products...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border-l-4 border-red-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">
                Failed to load products. Please try again later.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Our Products</h1>
            <p className="mt-2 text-sm text-gray-600">
              Browse our wide selection of high-quality products
            </p>
          </div>
          {isAdmin && (
            <Link
              to="/admin/products/new"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <svg className="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              Create New Product
            </Link>
          )}
        </div>
      </div>

      <div className="mb-8 bg-white p-4 rounded-lg shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="w-full md:w-1/3">
            <label htmlFor="search" className="sr-only">Search</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                </svg>
              </div>
              <input
                id="search"
                type="text"
                placeholder="Search products..."
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                value={searchQuery}
                onChange={(e) => updateFilters({ searchQuery: e.target.value })}
              />
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            <div>
              <label htmlFor="category" className="sr-only">Category</label>
              <select
                id="category"
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                value={category}
                onChange={(e) => updateFilters({ category: e.target.value })}
              >
                <option value="">All Categories</option>
                <option value="electronics">Electronics</option>
                <option value="clothing">Clothing</option>
                <option value="home">Home & Living</option>
                <option value="beauty">Beauty</option>
                <option value="books">Books</option>
                <option value="sports">Sports & Outdoors</option>
              </select>
            </div>
            
            <div>
              <label htmlFor="sort" className="sr-only">Sort by</label>
              <select
                id="sort"
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                value={sortBy}
                onChange={(e) => updateFilters({ sortBy: e.target.value })}
              >
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
                <option value="name-desc">Name: Z to A</option>
              </select>
            </div>
          </div>
        </div>
      </div>


      {isError ? (
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-red-600">Error loading products</h3>
          <p className="mt-2 text-gray-600">Please try again later.</p>
        </div>
      ) : productsData.length === 0 ? (
            <div className="text-center py-16">
              <div className="max-w-md mx-auto">
                <svg
                  className="mx-auto h-16 w-16 text-gray-400 mb-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Products Found</h3>
                <p className="text-sm text-gray-600 mb-6">
                  {category || searchQuery 
                    ? "We couldn't find any products matching your criteria. Try adjusting your search or filter."
                    : "No products are available at the moment. Check back later for new arrivals!"
                  }
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  {(category || searchQuery) && (
                    <button
                      type="button"
                      className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                      onClick={() => resetFilters()}
                    >
                      <svg
                        className="-ml-1 mr-2 h-4 w-4"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                        />
                      </svg>
                      Reset Filters
                    </button>
                  )}
                  {isAdmin && (
                    <Link
                      to="/admin/products/new"
                      className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      <svg
                        className="-ml-1 mr-2 h-4 w-4"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                        />
                      </svg>
                      Add First Product
                    </Link>
                  )}
                </div>
              </div>
            </div>
      ) : (
        <>
          <div className="mb-8">
            <p className="text-sm text-gray-500 mb-4">
              Showing {productsData.length} of {totalItems} products
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {productsData.map((product: any) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onEdit={isAdmin ? () => handleEditProduct(product.id) : undefined}
                  onDelete={isAdmin ? () => handleDeleteProduct(product.id) : undefined}
                  isAdmin={isAdmin}
                  isDeleting={isDeleting}
                />
              ))}
            </div>
          </div>
          
          {totalPages > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={(newPage) => {
                  updateFilters({ page: newPage });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ProductsPage;
