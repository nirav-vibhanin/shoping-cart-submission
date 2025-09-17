import { baseApi } from '@/app/api/baseApi';
import { Order } from './ordersApi';

export interface AdminOrder extends Order {
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export interface AdminOrdersResponse {
  data: AdminOrder[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface OrderStats {
  totalOrders: number;
  statusCounts: Array<{
    status: string;
    count: string;
  }>;
  totalRevenue: number;
}

export interface UpdateOrderStatusRequest {
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
}

export const adminOrdersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminOrders: builder.query<AdminOrdersResponse, {
      page?: number;
      limit?: number;
      status?: string;
      search?: string;
    }>({
      query: (params) => ({
        url: '/admin/orders',
        params,
      }),
      providesTags: ['Orders'],
      transformResponse: (response: { success: boolean; data: AdminOrdersResponse }) => response.data,
    }),
    
    getAdminOrderById: builder.query<AdminOrder, string>({
      query: (id) => `/admin/orders/${id}`,
      providesTags: ['Orders'],
      transformResponse: (response: { success: boolean; data: AdminOrder }) => response.data,
    }),
    
    updateOrderStatus: builder.mutation<AdminOrder, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `/admin/orders/${id}/status`,
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: ['Orders'],
      transformResponse: (response: { success: boolean; data: AdminOrder }) => response.data,
    }),
    
    getOrderStats: builder.query<OrderStats, void>({
      query: () => '/admin/orders/stats',
      providesTags: ['Orders'],
      transformResponse: (response: { success: boolean; data: OrderStats }) => response.data,
    }),
  }),
});

export const {
  useGetAdminOrdersQuery,
  useGetAdminOrderByIdQuery,
  useUpdateOrderStatusMutation,
  useGetOrderStatsQuery,
} = adminOrdersApi;
