import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartItem } from './entities/cart.entity';
import { Product } from '../products/entities/product.entity';
import { AddToCartDto } from './dto/add-to-cart.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem)
    private cartItemRepository: Repository<CartItem>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async getCartItems(userId: string) {
    const cartItems = await this.cartItemRepository.find({
      where: { userId },
      relations: ['product'],
    });

    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cartItems.reduce((sum, item) => {
      const originalPrice = typeof item.product.price === 'string' 
        ? parseFloat(item.product.price) 
        : item.product.price;
      const discount = typeof item.product.discount === 'string' 
        ? parseFloat(item.product.discount) 
        : (item.product.discount || 0);
      const discountedPrice = discount > 0 ? originalPrice * (1 - discount / 100) : originalPrice;
      return sum + (discountedPrice * item.quantity);
    }, 0);

    return {
      items: cartItems,
      totalItems,
      totalPrice: Math.round(totalPrice * 100) / 100,
    };
  }

  async addToCart(userId: string, addToCartDto: AddToCartDto) {
    const { productId, quantity } = addToCartDto;

    // Check if product exists and is active
    const product = await this.productRepository.findOne({
      where: { id: productId, isActive: true },
    });

    if (!product) {
      throw new NotFoundException('Product not found or inactive');
    }

    if (product.stock < quantity) {
      throw new BadRequestException('Insufficient stock');
    }

    // Check if item already exists in cart
    const existingCartItem = await this.cartItemRepository.findOne({
      where: { userId, productId },
    });

    if (existingCartItem) {
      // Update quantity
      const newQuantity = existingCartItem.quantity + quantity;
      
      if (product.stock < newQuantity) {
        throw new BadRequestException('Insufficient stock');
      }

      await this.cartItemRepository.update(existingCartItem.id, {
        quantity: newQuantity,
      });

      // Return updated cart item
      return await this.cartItemRepository.findOne({
        where: { id: existingCartItem.id },
        relations: ['product'],
      });
    } else {
      // Create new cart item
      const cartItem = this.cartItemRepository.create({
        userId,
        productId,
        quantity,
      });

      const savedItem = await this.cartItemRepository.save(cartItem);

      // Return cart item with product details
      return await this.cartItemRepository.findOne({
        where: { id: savedItem.id },
        relations: ['product'],
      });
    }
  }

  async updateCartItem(userId: string, cartItemId: string, quantity: number) {
    const cartItem = await this.cartItemRepository.findOne({
      where: { id: cartItemId, userId },
      relations: ['product'],
    });

    if (!cartItem) {
      throw new NotFoundException('Cart item not found');
    }

    if (cartItem.product.stock < quantity) {
      throw new BadRequestException('Insufficient stock');
    }

    await this.cartItemRepository.update(cartItemId, { quantity });

    return await this.cartItemRepository.findOne({
      where: { id: cartItemId },
      relations: ['product'],
    });
  }

  async removeFromCart(userId: string, cartItemId: string) {
    const cartItem = await this.cartItemRepository.findOne({
      where: { id: cartItemId, userId },
    });

    if (!cartItem) {
      throw new NotFoundException('Cart item not found');
    }

    await this.cartItemRepository.remove(cartItem);
    return { message: 'Item removed from cart successfully' };
  }

  async clearCart(userId: string) {
    await this.cartItemRepository.delete({ userId });
    return { message: 'Cart cleared successfully' };
  }
}