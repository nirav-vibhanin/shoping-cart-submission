import { Link, useNavigate } from 'react-router-dom';
import { FiEye, FiEdit2, FiTrash2, FiShoppingCart } from 'react-icons/fi';
import { Product } from '@/types';
import { useAddToCartMutation } from '@/features/cart/cartApi';
import { useAppSelector } from '@/app/hooks';
import { selectIsAuthenticated } from '@/features/auth/authSlice';
import { toast } from 'react-hot-toast';
import { getProductImageUrl } from '@/utils/imageUtils';

interface ProductWithId extends Product {
  _id?: string;
}

interface ProductCardProps {
  product: ProductWithId;
  onEdit?: () => void;
  onDelete?: (productId: string) => Promise<void>;
  isAdmin: boolean;
  isDeleting?: boolean;
}

const ProductCard = ({
  product,
  onEdit,
  onDelete,
  isAdmin,
  isDeleting = false
}: ProductCardProps) => {
  const navigate = useNavigate();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const [addToCart, { isLoading: isAddingToCart }] = useAddToCartMutation();
  
  const handleEdit = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onEdit) {
      onEdit();
    } else {
      navigate(`/admin/products/edit/${product.id}`);
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onDelete) {
      await onDelete(product.id);
    }
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    console.log('Add to Cart button clicked!', { productId: product.id, isAuthenticated, inStock });
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast.error('Please log in to add items to cart');
      navigate('/login');
      return;
    }
    
    if (!inStock) {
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

  const handleView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isAdmin) {
      navigate(`/admin/products/view/${id}`);
    } else {
      navigate(`/products/${id}`);
    }
  };
  
  const id = product.id || '';
  const { name, price, image, discount, stock, rating = 0 } = product;
  const inStock = stock > 0;

  const handleCardClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    
    console.log('Card clicked, target:', target, 'closest button:', target.closest('button'));
    
    if (
      target.closest('button') || 
      target.closest('a') || 
      target.tagName === 'BUTTON' || 
      target.tagName === 'A' ||
      target.closest('[role="button"]') ||
      target.closest('.add-to-cart-button') ||
      target.closest('[data-action="add-to-cart"]') ||
      target.hasAttribute('data-action') ||
      target.closest('[data-action]')
    ) {
      console.log('Click on interactive element, not navigating');
      return;
    }
    
    console.log('Navigating to product detail');
    if (isAdmin) {
      navigate(`/admin/products/view/${id}`);
    } else {
      navigate(`/products/${id}`);
    }
  };
  
  const originalPrice = typeof price === 'string' ? parseFloat(price) : price;
  const discountValue = typeof discount === 'string' ? parseFloat(discount) : (discount || 0);
  const discountedPrice = discountValue > 0 ? originalPrice * (1 - discountValue / 100) : originalPrice;
  
  const imageUrl = getProductImageUrl(image);

  return (
    <div 
      className="group relative bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300 cursor-pointer"
      onClick={handleCardClick}
    >
      <div className="aspect-w-1 aspect-h-1 w-full overflow-hidden rounded-t-lg bg-gray-200 relative">
        <Link to={isAdmin ? `/admin/products/view/${id}` : `/products/${id}`}>
          <img
            src={imageUrl}
            alt={name}
            className="h-48 w-full object-cover object-center group-hover:opacity-90 transition-opacity duration-300"
          />
        </Link>
        
        {discountValue > 0 && (
          <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full z-10">
            -{discountValue}%
          </div>
        )}
        
        {!inStock && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-20">
            <span className="text-white font-medium text-sm bg-red-500 px-3 py-1 rounded-full">
              Out of Stock
            </span>
          </div>
        )}
        
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 z-30">
          <div className="flex gap-2">
            <button 
              onClick={handleView}
              data-action="view"
              className="p-2 rounded-full bg-white text-gray-700 hover:bg-indigo-600 hover:text-white transition-colors"
              title="View details"
            >
              <FiEye className="w-5 h-5" />
            </button>
            {isAdmin && (
              <>
                <button 
                  onClick={handleEdit}
                  data-action="edit"
                  className="p-2 rounded-full bg-white text-blue-600 hover:bg-blue-600 hover:text-white transition-colors"
                  title="Edit product"
                >
                  <FiEdit2 className="w-5 h-5" />
                </button>
                <button 
                  onClick={handleDelete}
                  disabled={isDeleting}
                  data-action="delete"
                  className={`p-2 rounded-full bg-white text-red-600 hover:bg-red-600 hover:text-white transition-colors ${isDeleting ? 'opacity-50 cursor-not-allowed' : ''}`}
                  title="Delete product"
                >
                  <FiTrash2 className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
      
      <div className="p-4">
        <h3 className="text-sm font-medium text-gray-900">
          <Link to={isAdmin ? `/admin/products/view/${id}` : `/products/${id}`} className="hover:text-indigo-600 transition-colors">
            {name}
          </Link>
        </h3>
        <div className="mt-2 flex items-center">
          {discountValue > 0 ? (
            <>
              <p className="text-sm text-gray-900 font-medium">${discountedPrice.toFixed(2)}</p>
              <p className="ml-2 text-sm text-gray-500 line-through">${originalPrice.toFixed(2)}</p>
              <span className="ml-2 text-xs font-medium text-red-600">{discountValue}% off</span>
            </>
          ) : (
            <p className="text-sm text-gray-900 font-medium">${originalPrice.toFixed(2)}</p>
          )}
        </div>
        <div className="mt-2 flex items-center">
          {[0, 1, 2, 3, 4].map((star) => (
            <svg
              key={star}
              className={`h-4 w-4 ${star < Math.round(rating || 0) ? 'text-yellow-400' : 'text-gray-300'}`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
          <span className="ml-1 text-xs text-gray-500">({rating?.toFixed(1) || 0})</span>
          <span className="ml-2 text-lg font-bold text-gray-900">
            ${originalPrice.toFixed(2)}
          </span>
        </div>
        
        
        <div className="mt-2">
          {inStock ? (
            <p className="text-xs text-green-600">In Stock</p>
          ) : (
            <p className="text-xs text-red-600">Out of Stock</p>
          )}
        </div>

        {!isAdmin && (
          <div className="mt-3 relative z-40">
            <button
              onClick={handleAddToCart}
              disabled={!inStock || isAddingToCart}
              data-action="add-to-cart"
              className={`add-to-cart-button w-full flex items-center justify-center px-3 py-2 text-sm font-medium rounded-md transition-colors relative z-50 ${
                inStock && !isAddingToCart
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              <FiShoppingCart className="mr-2 h-4 w-4" />
              {isAddingToCart ? 'Adding...' : inStock ? 'Add to Cart' : 'Out of Stock'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
