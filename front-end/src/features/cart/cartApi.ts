import { baseApi } from '@/app/api/baseApi';

export interface CartItem {
  id: string;
  userId: string;
  productId: string;
  quantity: number;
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

export interface CartResponse {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
}

export interface AddToCartRequest {
  productId: string;
  quantity: number;
}

export const cartApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCartItems: builder.query<CartResponse, void>({
      query: () => '/cart',
      providesTags: ['Cart'],
      transformResponse: (response: { success: boolean; data: CartResponse }) => response.data,
    }),
    
    addToCart: builder.mutation<CartItem, AddToCartRequest>({
      query: (body) => ({
        url: '/cart',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Cart'],
      transformResponse: (response: { success: boolean; data: CartItem }) => response.data,
    }),
    
    updateCartItem: builder.mutation<CartItem, { id: string; quantity: number }>({
      query: ({ id, quantity }) => ({
        url: `/cart/${id}`,
        method: 'PUT',
        body: { quantity },
      }),
      invalidatesTags: ['Cart'],
      transformResponse: (response: { success: boolean; data: CartItem }) => response.data,
    }),
    
    removeFromCart: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/cart/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Cart'],
      transformResponse: (response: { success: boolean; data: { message: string } }) => response.data,
    }),
    
    clearCart: builder.mutation<{ message: string }, void>({
      query: () => ({
        url: '/cart',
        method: 'DELETE',
      }),
      invalidatesTags: ['Cart'],
      transformResponse: (response: { success: boolean; data: { message: string } }) => response.data,
    }),
  }),
});

export const {
  useGetCartItemsQuery,
  useAddToCartMutation,
  useUpdateCartItemMutation,
  useRemoveFromCartMutation,
  useClearCartMutation,
} = cartApi;