import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetProductQuery } from '@/features/products/productsApi';
import { useAddToCartMutation } from '@/features/cart/cartApi';
import { useAppSelector } from '@/app/hooks';
import { selectIsAdmin, selectIsAuthenticated } from '@/features/auth/authSlice';
import { toast } from 'react-hot-toast';
import Spinner from '@/components/common/Spinner';
import { FiArrowLeft, FiShoppingCart, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { getProductImageUrl } from '@/utils/imageUtils';

const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isAdmin = useAppSelector(selectIsAdmin);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  
  const { data: product, isLoading, isError } = useGetProductQuery(id || '');
  const [addToCart, { isLoading: isAddingToCart }] = useAddToCartMutation();

  const handleEditProduct = () => {
    if (product) {
      navigate(`/admin/products/edit/${product.id}`);
    }
  };

  const handleAddToCart = async () => {
    if (!product) return;
    
    if (!isAuthenticated) {
      toast.error('Please log in to add items to cart');
      navigate('/login');
      return;
    }
    
    if (!product.stock || product.stock <= 0) {
      toast.error('Product is out of stock');
      return;
    }

    try {
      await addToCart({
        productId: product.id || product._id || '',
        quantity: 1,
      }).unwrap();
      toast.success('Product added to cart!');
      navigate('/cart');
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to add product to cart');
    }
  };

  const handleDeleteProduct = () => {
    if (product) {
      if (window.confirm(`Are you sure you want to delete "${product.name}"?`)) {
        toast.success('Delete functionality will be implemented');
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError || !product) {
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
                Product not found or failed to load.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const originalPrice = typeof product.price === 'string' ? parseFloat(product.price) : product.price;
  const discountValue = typeof product.discount === 'string' ? parseFloat(product.discount) : (product.discount || 0);
  const discountedPrice = discountValue > 0 ? originalPrice * (1 - discountValue / 100) : originalPrice;
  const inStock = product.stock > 0;

  const imageUrl = getProductImageUrl(product.image);

  return (
    <div className="container mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <FiArrowLeft className="mr-2" />
        Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="aspect-w-1 aspect-h-1 w-full overflow-hidden rounded-lg bg-gray-200">
            <img
              src={imageUrl}
              alt={product.name}
              className="h-96 w-full object-cover object-center"
            />
          </div>
          
          {discountValue > 0 && (
            <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
              {discountValue}% OFF
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
            <p className="mt-2 text-sm text-gray-600">Category: {product.category}</p>
          </div>

          <div className="flex items-center space-x-4">
            {discountValue > 0 ? (
              <>
                <span className="text-3xl font-bold text-gray-900">
                  ${discountedPrice.toFixed(2)}
                </span>
                <span className="text-xl text-gray-500 line-through">
                  ${originalPrice.toFixed(2)}
                </span>
                <span className="text-sm font-medium text-red-600">
                  Save ${(originalPrice - discountedPrice).toFixed(2)}
                </span>
              </>
            ) : (
              <span className="text-3xl font-bold text-gray-900">
                ${originalPrice.toFixed(2)}
              </span>
            )}
          </div>

          <div className="flex items-center">
            {inStock ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                In Stock ({product.stock} available)
              </span>
            ) : (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                Out of Stock
              </span>
            )}
          </div>

          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Description</h3>
            <p className="text-gray-600">{product.description}</p>
          </div>

          <div className="flex space-x-4">
            {isAdmin ? (
              <>
                <button
                  onClick={handleEditProduct}
                  className="flex-1 inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  <FiEdit2 className="mr-2" />
                  Edit Product
                </button>
                
                <button
                  onClick={handleDeleteProduct}
                  className="inline-flex items-center justify-center px-6 py-3 border border-red-300 text-base font-medium rounded-md shadow-sm text-red-700 bg-white hover:bg-red-50"
                >
                  <FiTrash2 className="mr-2" />
                  Delete
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={handleAddToCart}
                  disabled={!inStock || isAddingToCart}
                  className={`flex-1 inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white ${
                    inStock && !isAddingToCart
                      ? 'bg-indigo-600 hover:bg-indigo-700' 
                      : 'bg-gray-400 cursor-not-allowed'
                  }`}
                >
                  <FiShoppingCart className="mr-2" />
                  {isAddingToCart ? 'Adding...' : inStock ? 'Add to Cart' : 'Out of Stock'}
                </button>
              </>
            )}
          </div>

          <div className="border-t pt-6">
            <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-medium text-gray-500">Product ID</dt>
                <dd className="mt-1 text-sm text-gray-900">{product.id}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Category</dt>
                <dd className="mt-1 text-sm text-gray-900 capitalize">{product.category}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Stock</dt>
                <dd className="mt-1 text-sm text-gray-900">{product.stock} units</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Status</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    product.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {product.isActive ? 'Active' : 'Inactive'}
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
