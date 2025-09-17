import { baseApi } from '@/app/api/baseApi';
import type {
  Product,
  ProductsResponse,
} from '@/types/product';

export const productsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createProduct: builder.mutation<Product, FormData>({
      query: (formData) => {
        return {
          url: '/products',
          method: 'POST',
          body: formData,
          prepareHeaders: (headers: Headers) => {
            return headers;
          },
        };
      },
      transformResponse: (response: any) => {
        if (response.success && response.data) {
          return response.data;
        }
        return response;
      },
      invalidatesTags: [{ type: 'Products', id: 'LIST' }],
    }),
    
    updateProduct: builder.mutation<Product, { id: string; data: FormData | Partial<Product> }>({
      query: ({ id, data }) => {
        return {
          url: `/products/${id}`,
          method: 'PUT',
          body: data,
          prepareHeaders: (headers: Headers) => {
            if (!(data instanceof FormData)) {
              headers.set('Content-Type', 'application/json');
            }
            
            return headers;
          },
        };
      },
      transformResponse: (response: any) => {
        if (response.success && response.data) {
          return response.data;
        }
        return response;
      },
      invalidatesTags: (_, __, { id }) => [
        { type: 'Products' as const, id },
        { type: 'Products' as const, id: 'LIST' },
      ],
    }),
    
    getProducts: builder.query<ProductsResponse, { page?: number; limit?: number; search?: string; category?: string; minPrice?: number; maxPrice?: number; inStock?: boolean; isActive?: boolean }>({
      query: ({ page = 1, limit = 10, search, category, minPrice, maxPrice, inStock, isActive }) => ({
        url: '/products',
        params: { page, limit, search, category, minPrice, maxPrice, inStock, isActive },
      }),
      transformResponse: (response: any) => {
        if (response.success && response.data) {
          return response.data;
        }
        return response;
      },
      providesTags: (result: any) => {  
        const tags = [{ type: 'Products' as const, id: 'LIST' }];
        if (result?.data) {
          tags.push(...result.data.map(({ id }: { id: string }) => ({ type: 'Products' as const, id: id || 'unknown' })));
        }
        return tags;
      },
    }),
    
    getProduct: builder.query<Product, string>({
      providesTags: (_, __, id) => [{ type: 'Products' as const, id }],
      query: (id) => ({
        url: `/products/${id}`,
      }),
      transformResponse: (response: any) => {
        if (response.success && response.data) {
          return response.data;
        }
        return response;
      },
    }),
    
    deleteProduct: builder.mutation<{ message: string }, string>({
      invalidatesTags: (_, __, id) => [
        { type: 'Products' as const, id },
        { type: 'Products' as const, id: 'LIST' },
      ],
      query: (id) => ({
        url: `/products/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: any) => {
        if (response.success && response.data) {
          return response.data;
        }
        return response;
      },
    }),
  }),
  overrideExisting: false,
});

export const {
  useCreateProductMutation,
  useUpdateProductMutation,
  useGetProductsQuery,
  useGetProductQuery,
  useDeleteProductMutation,
} = productsApi;
