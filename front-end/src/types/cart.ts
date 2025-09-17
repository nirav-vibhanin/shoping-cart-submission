import { Product } from './';

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  price: number;
  discount?: number;
  inStock: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartResponse {
  id: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AddToCartDto {
  productId: string;
  quantity: number;
}

export interface UpdateCartItemDto {
  quantity: number;
}

export interface RemoveFromCartDto {
  productId: string;
}
