import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CartItem } from '../cart/entities/cart.entity';
import { Product } from '../products/entities/product.entity';
import { User } from '../users/entities/user.entity';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
    @InjectRepository(CartItem)
    private cartItemRepository: Repository<CartItem>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async createOrder(userId: string, createOrderDto: CreateOrderDto) {
    const cartItems = await this.cartItemRepository.find({
      where: { userId },
      relations: ['product'],
    });

    if (cartItems.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    let totalAmount = 0;
    let totalItems = 0;

    for (const cartItem of cartItems) {
      if (cartItem.product.stock < cartItem.quantity) {
        throw new BadRequestException(
          `Insufficient stock for product: ${cartItem.product.name}`,
        );
      }
      
      const originalPrice = typeof cartItem.product.price === 'string' 
        ? parseFloat(cartItem.product.price) 
        : cartItem.product.price;
      const discount = typeof cartItem.product.discount === 'string' 
        ? parseFloat(cartItem.product.discount) 
        : (cartItem.product.discount || 0);
      const discountedPrice = discount > 0 ? originalPrice * (1 - discount / 100) : originalPrice;
      
      totalAmount += discountedPrice * cartItem.quantity;
      totalItems += cartItem.quantity;
    }

    const order = this.orderRepository.create({
      userId,
      totalAmount: Math.round(totalAmount * 100) / 100,
      totalItems,
      status: OrderStatus.PENDING,
      shippingAddress: createOrderDto.shippingAddress,
      notes: createOrderDto.notes,
    });

    const savedOrder = await this.orderRepository.save(order);

    const orderItems = [];
    for (const cartItem of cartItems) {
      const originalPrice = typeof cartItem.product.price === 'string' 
        ? parseFloat(cartItem.product.price) 
        : cartItem.product.price;
      const discount = typeof cartItem.product.discount === 'string' 
        ? parseFloat(cartItem.product.discount) 
        : (cartItem.product.discount || 0);

      const orderItem = this.orderItemRepository.create({
        orderId: savedOrder.id,
        productId: cartItem.productId,
        quantity: cartItem.quantity,
        price: originalPrice,
        discount,
      });

      const savedOrderItem = await this.orderItemRepository.save(orderItem);
      orderItems.push(savedOrderItem);

      await this.productRepository.update(cartItem.productId, {
        stock: cartItem.product.stock - cartItem.quantity,
      });
    }

    await this.cartItemRepository.delete({ userId });

    return await this.orderRepository.findOne({
      where: { id: savedOrder.id },
      relations: ['orderItems', 'orderItems.product'],
    });
  }

  async getOrders(userId: string) {
    return await this.orderRepository.find({
      where: { userId },
      relations: ['orderItems', 'orderItems.product'],
      order: { createdAt: 'DESC' },
    });
  }

  async getOrderById(userId: string, orderId: string) {
    const order = await this.orderRepository.findOne({
      where: { id: orderId, userId },
      relations: ['orderItems', 'orderItems.product'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async updateOrderStatus(orderId: string, status: OrderStatus) {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    await this.orderRepository.update(orderId, { status });
    return await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['orderItems', 'orderItems.product'],
    });
  }

  async getAllOrders(options: {
    page: number;
    limit: number;
    status?: OrderStatus;
    search?: string;
  }) {
    const { page, limit, status, search } = options;
    const skip = (page - 1) * limit;

    const queryBuilder = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.orderItems', 'orderItems')
      .leftJoinAndSelect('orderItems.product', 'product')
      .orderBy('order.createdAt', 'DESC');

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (search) {
      queryBuilder.andWhere(
        '(user.name ILIKE :search OR user.email ILIKE :search OR order.id::text ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    const [orders, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    const totalPages = Math.ceil(total / limit);

    return {
      data: orders,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async getOrderByIdForAdmin(orderId: string) {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['user', 'orderItems', 'orderItems.product'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async getOrderStats() {
    const totalOrders = await this.orderRepository.count();
    
    const statusCounts = await this.orderRepository
      .createQueryBuilder('order')
      .select('order.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('order.status')
      .getRawMany();

    const totalRevenue = await this.orderRepository
      .createQueryBuilder('order')
      .select('SUM(order.totalAmount)', 'total')
      .where('order.status != :cancelled', { cancelled: OrderStatus.CANCELLED })
      .getRawOne();

    return {
      totalOrders,
      statusCounts,
      totalRevenue: parseFloat(totalRevenue?.total || '0'),
    };
  }
}