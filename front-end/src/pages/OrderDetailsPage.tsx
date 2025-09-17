import { useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import { useGetOrderByIdQuery } from '@/features/orders/ordersApi';
import { format } from 'date-fns';
import Spinner from '@/components/common/Spinner';
import { getOrderItemImageUrl } from '@/utils/imageUtils';

const OrderDetailsPage = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  
  const { 
    data: order, 
    isLoading, 
    isError 
  } = useGetOrderByIdQuery(orderId || '', { skip: !orderId || !isAuthenticated });
  
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/orders/${orderId}` } });
    }
  }, [isAuthenticated, navigate, orderId]);
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Spinner size="lg" />
      </div>
    );
  }
  
  if (isError || !order) {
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
                Failed to load order details. Please try again later.
              </p>
            </div>
          </div>
        </div>
        <div className="mt-6 text-center">
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }
  
  const formattedDate = format(new Date(order.createdAt), 'MMMM d, yyyy');
  
  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Order #{order.id.substring(0, 8).toUpperCase()}
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Ordered on <time dateTime={order.createdAt}>{formattedDate}</time>
            </p>
            <div className={`mt-4 inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${
              order.status === 'delivered' ? 'bg-green-100 text-green-800' :
              order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
              'bg-yellow-100 text-yellow-800'
            }`}>
              {order.status.charAt(0) + order.status.slice(1).toLowerCase()}
            </div>
          </div>
          
          <div className="mt-10 border-t border-b border-gray-200">
            <div className="py-10">
              <h2 className="sr-only">Order summary</h2>
              
              <div className="space-y-10">
                {order.orderItems.map((item) => (
                  <div key={item.id} className="flex">
                    <div className="flex-shrink-0">
                      <img
                        src={getOrderItemImageUrl(item.product.image)}
                        alt={item.product.name}
                        className="w-20 h-20 rounded-md object-center object-cover sm:w-40 sm:h-40"
                      />
                    </div>
                    
                    <div className="ml-4 flex-1 flex flex-col sm:ml-6">
                      <div>
                        <h4 className="font-medium text-gray-900">
                          {item.product.name}
                        </h4>
                        <p className="mt-1 text-sm text-gray-500">
                          {item.product.category}
                        </p>
                        <p className="mt-1 text-sm font-medium text-gray-900">
                          ${parseFloat(item.product.price).toFixed(2)} × {item.quantity}
                        </p>
                      </div>
                      
                      <div className="mt-4 flex-1 flex items-end">
                        <p className="text-sm font-medium text-gray-900">
                          ${(parseFloat(item.product.price) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <dl className="mt-10 space-y-6 text-sm font-medium text-gray-500">
                <div className="flex justify-between">
                  <dt>Subtotal</dt>
                  <dd className="text-gray-900">${parseFloat(order.totalAmount).toFixed(2)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Shipping</dt>
                  <dd className="text-gray-900">$0.00</dd>
                </div>
                <div className="flex justify-between border-t border-gray-200 pt-6 text-gray-900">
                  <dt className="text-base">Total</dt>
                  <dd className="text-base">${parseFloat(order.totalAmount).toFixed(2)}</dd>
                </div>
              </dl>
            </div>
          </div>
          
          <div className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-2">
            <div>
              <h2 className="text-lg font-medium text-gray-900">Shipping Address</h2>
              <div className="mt-4 text-sm text-gray-500">
                <p>{order.shippingAddress || 'No shipping address provided'}</p>
              </div>
            </div>
            
            <div>
              <h2 className="text-lg font-medium text-gray-900">Payment Information</h2>
              <div className="mt-4 text-sm text-gray-500">
                <p>Payment Method: Credit Card</p>
                <p className="mt-2">
                  Payment Status:{' '}
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Paid
                  </span>
                </p>
              </div>
            </div>
          </div>
          
          <div className="mt-10 border-t border-gray-200 pt-10">
            <Link
              to="/orders"
              className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
            >
              &larr; Back to orders
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsPage;
