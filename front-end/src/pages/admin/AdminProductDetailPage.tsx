import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetProductQuery, useDeleteProductMutation } from '@/features/products/productsApi';
import { toast } from 'react-hot-toast';
import Spinner from '@/components/common/Spinner';
import DeleteConfirmationModal from '@/components/common/DeleteConfirmationModal';
import { FiArrowLeft, FiEdit2, FiTrash2, FiEye, FiPackage, FiDollarSign, FiTag, FiTrendingUp } from 'react-icons/fi';
import { useState } from 'react';
import { getProductImageUrl } from '@/utils/imageUtils';

const AdminProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    productId: string | null;
    productName: string | null;
  }>({
    isOpen: false,
    productId: null,
    productName: null
  });

  const { data: product, isLoading, isError } = useGetProductQuery(id || '');
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();

  const handleEditProduct = () => {
    if (product) {
      navigate(`/admin/products/edit/${product.id}`);
    }
  };

  const handleDeleteProduct = () => {
    if (product) {
      setDeleteModal({
        isOpen: true,
        productId: product.id || '',
        productName: product.name
      });
    }
  };

  const confirmDelete = async () => {
    if (!deleteModal.productId) return;
    
    try {
      await deleteProduct(deleteModal.productId).unwrap();
      toast.success('Product deleted successfully');
      setDeleteModal({ isOpen: false, productId: null, productName: null });
      navigate('/admin/products');
    } catch (error) {
      console.error('Error deleting product:', error);
      toast.error('Failed to delete product');
    }
  };

  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, productId: null, productName: null });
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/admin/products')}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <FiArrowLeft className="mr-2" />
            Back to Products
          </button>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={handleEditProduct}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <FiEdit2 className="mr-2" />
            Edit Product
          </button>
          
          <button
            onClick={handleDeleteProduct}
            className="inline-flex items-center px-4 py-2 border border-red-300 text-sm font-medium rounded-md shadow-sm text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
          >
            <FiTrash2 className="mr-2" />
            Delete Product
          </button>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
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
                <FiTag className="mr-1" />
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
                  <FiPackage className="mr-1" />
                  In Stock ({product.stock} available)
                </span>
              ) : (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                  <FiPackage className="mr-1" />
                  Out of Stock
                </span>
              )}
            </div>

            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Description</h3>
              <p className="text-gray-600">{product.description}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Product Information</h3>
        <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-center">
            <FiEye className="h-5 w-5 text-gray-400 mr-3" />
            <div>
              <dt className="text-sm font-medium text-gray-500">Product ID</dt>
              <dd className="mt-1 text-sm text-gray-900">{product.id}</dd>
            </div>
          </div>
          <div className="flex items-center">
            <FiPackage className="h-5 w-5 text-gray-400 mr-3" />
            <div>
              <dt className="text-sm font-medium text-gray-500">Category</dt>
              <dd className="mt-1 text-sm text-gray-900 capitalize">{product.category}</dd>
            </div>
          </div>
          <div className="flex items-center">
            <FiTrendingUp className="h-5 w-5 text-gray-400 mr-3" />
            <div>
              <dt className="text-sm font-medium text-gray-500">Stock</dt>
              <dd className="mt-1 text-sm text-gray-900">{product.stock} units</dd>
            </div>
          </div>
          <div className="flex items-center">
            <FiDollarSign className="h-5 w-5 text-gray-400 mr-3" />
            <div>
              <dt className="text-sm font-medium text-gray-500">Original Price</dt>
              <dd className="mt-1 text-sm text-gray-900">${originalPrice.toFixed(2)}</dd>
            </div>
          </div>
          <div className="flex items-center">
            <FiTag className="h-5 w-5 text-gray-400 mr-3" />
            <div>
              <dt className="text-sm font-medium text-gray-500">Discount</dt>
              <dd className="mt-1 text-sm text-gray-900">{discountValue}%</dd>
            </div>
          </div>
          <div className="flex items-center">
            <div className="h-5 w-5 rounded-full bg-gray-400 mr-3"></div>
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
          </div>
        </dl>
      </div>

      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={closeDeleteModal}
        onConfirm={confirmDelete}
        title="Delete Product"
        message="Are you sure you want to delete this product? This action cannot be undone."
        itemName={deleteModal.productName || undefined}
        isLoading={isDeleting}
      />
    </div>
  );
};

export default AdminProductDetailPage;
