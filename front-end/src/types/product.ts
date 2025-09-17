export interface Product {
  id?: string; // Optional for backward compatibility
  _id: string; // MongoDB _id
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  inStock: boolean;
  isActive: boolean;
  discount: number;
  image: string;
  rating?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductsResponse {
  data: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SingleProductResponse {
  success: boolean;
  data: Product;
}

export type CreateProductRequest = Omit<Product, 'id' | 'createdAt' | 'updatedAt'> & {
  image?: File;
};

export type UpdateProductRequest = Partial<Omit<Product, 'id' | 'createdAt' | 'updatedAt'>> & {
  id: string;
  image?: File;
};

export interface ProductFormValues {
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  discount: number;
  image?: File | null;
}
