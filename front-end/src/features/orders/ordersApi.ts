import { baseApi } from '@/app/api/baseApi';

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: number;
  discount: number;
  createdAt: string;
  updatedAt: string;
  product: {
    id: string;
    name: string;
    price: string;
    image: string | null;
    discount: string | null;
    stock: number;
    isActive: boolean;
    category: string;
  };
}

export interface Order {
  id: string;
  userId: string;
  totalAmount: string;
  totalItems: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  shippingAddress: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  orderItems: OrderItem[];
}

export interface CreateOrderRequest {
  shippingAddress?: string;
  notes?: string;
}

export const ordersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getOrders: builder.query<Order[], void>({
      query: () => '/orders',
      providesTags: ['Orders'],
      transformResponse: (response: { success: boolean; data: Order[] }) => response.data,
    }),
    
    getOrderById: builder.query<Order, string>({
      query: (id) => `/orders/${id}`,
      providesTags: ['Orders'],
      transformResponse: (response: { success: boolean; data: Order }) => response.data,
    }),
    
    createOrder: builder.mutation<Order, CreateOrderRequest>({
      query: (body) => ({
        url: '/orders',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Orders', 'Cart'],
      transformResponse: (response: { success: boolean; data: Order }) => response.data,
    }),
  }),
});

export const {
  useGetOrdersQuery,
  useGetOrderByIdQuery,
  useCreateOrderMutation,
} = ordersApi;