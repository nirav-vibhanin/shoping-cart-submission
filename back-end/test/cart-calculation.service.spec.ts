import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartCalculationService } from '../src/cart/services/cart-calculation.service';
import { Product } from '../src/products/entities/product.entity';
import { Cart } from '../src/cart/entities/cart.entity';
import { CartItem } from '../src/cart/entities/cart-item.entity';

describe('CartCalculationService', () => {
  let service: CartCalculationService;
  let productRepository: Repository<Product>;

  const mockProductRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CartCalculationService,
        {
          provide: getRepositoryToken(Product),
          useValue: mockProductRepository,
        },
      ],
    }).compile();

    service = module.get<CartCalculationService>(CartCalculationService);
    productRepository = module.get<Repository<Product>>(getRepositoryToken(Product));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateAndCalculateCart', () => {
    it('should return empty cart when no items', async () => {
      const cart = { items: [] } as Cart;
      const result = await service.validateAndCalculateCart(cart);
      
      expect(result).toEqual({
        subtotal: 0,
        tax: 0,
        total: 0,
        totalItems: 0,
        items: [],
      });
    });

    it('should calculate cart totals correctly', async () => {
      const product1 = {
        id: '1',
        name: 'Test Product 1',
        price: 10,
        stock: 5,
        isActive: true,
      } as Product;

      const product2 = {
        id: '2',
        name: 'Test Product 2',
        price: 20,
        stock: 3,
        isActive: true,
      } as Product;

      const cart = {
        items: [
          { productId: '1', quantity: 2, price: 10, productName: 'Test Product 1' } as CartItem,
          { productId: '2', quantity: 1, price: 20, productName: 'Test Product 2' } as CartItem,
        ],
      } as Cart;

      mockProductRepository.findOne
        .mockResolvedValueOnce(product1)
        .mockResolvedValueOnce(product2);

      const result = await service.validateAndCalculateCart(cart);

      // Subtotal: (2 * 10) + (1 * 20) = 40
      // Tax: 40 * 0.1 = 4
      // Total: 40 + 4 = 44
      expect(result.subtotal).toBe(40);
      expect(result.tax).toBe(4);
      expect(result.total).toBe(44);
      expect(result.totalItems).toBe(3);
      expect(result.items).toHaveLength(2);
    });

    it('should throw error for insufficient stock', async () => {
      const product = {
        id: '1',
        name: 'Test Product',
        price: 10,
        stock: 1,
        isActive: true,
      } as Product;

      const cart = {
        items: [
          { productId: '1', quantity: 2, price: 10, productName: 'Test Product' } as CartItem,
        ],
      } as Cart;

      mockProductRepository.findOne.mockResolvedValue(product);

      await expect(service.validateAndCalculateCart(cart)).rejects.toThrow(
        'Insufficient stock for Test Product. Only 1 available',
      );
    });

    it('should throw error for inactive product', async () => {
      const product = {
        id: '1',
        name: 'Inactive Product',
        price: 10,
        stock: 5,
        isActive: false,
      } as Product;

      const cart = {
        items: [
          { productId: '1', quantity: 1, price: 10, productName: 'Inactive Product' } as CartItem,
        ],
      } as Cart;

      mockProductRepository.findOne.mockResolvedValue(product);

      await expect(service.validateAndCalculateCart(cart)).rejects.toThrow(
        'Product Inactive Product is no longer available',
      );
    });
  });

  describe('validateStockForCheckout', () => {
    it('should not throw for valid stock levels', async () => {
      const product = {
        id: '1',
        name: 'Test Product',
        stock: 5,
      } as Product;

      const cart = {
        items: [
          { productId: '1', quantity: 3, productName: 'Test Product' } as CartItem,
        ],
      } as Cart;

      mockProductRepository.findOne.mockResolvedValue(product);

      await expect(service.validateStockForCheckout(cart)).resolves.not.toThrow();
    });

    it('should throw for insufficient stock', async () => {
      const product = {
        id: '1',
        name: 'Test Product',
        stock: 2,
      } as Product;

      const cart = {
        items: [
          { productId: '1', quantity: 3, productName: 'Test Product' } as CartItem,
        ],
      } as Cart;

      mockProductRepository.findOne.mockResolvedValue(product);

      await expect(service.validateStockForCheckout(cart)).rejects.toThrow(
        'Insufficient stock for Test Product. Only 2 available',
      );
    });
  });

  describe('updateProductStock', () => {
    it('should decrease stock when adding to cart', async () => {
      const product = {
        id: '1',
        name: 'Test Product',
        stock: 5,
        save: jest.fn().mockResolvedValue({}),
      } as unknown as Product;

      const cart = {
        items: [
          { productId: '1', quantity: 2, productName: 'Test Product' } as CartItem,
        ],
      } as Cart;

      mockProductRepository.findOne.mockResolvedValue(product);

      await service.updateProductStock(cart, false);
      
      expect(product.stock).toBe(3); // 5 - 2 = 3
      expect(product.save).toHaveBeenCalled();
    });

    it('should increase stock when removing from cart', async () => {
      const product = {
        id: '1',
        name: 'Test Product',
        stock: 5,
        save: jest.fn().mockResolvedValue({}),
      } as unknown as Product;

      const cart = {
        items: [
          { productId: '1', quantity: 2, productName: 'Test Product' } as CartItem,
        ],
      } as Cart;

      mockProductRepository.findOne.mockResolvedValue(product);

      await service.updateProductStock(cart, true);
      
      expect(product.stock).toBe(7); // 5 + 2 = 7
      expect(product.save).toHaveBeenCalled();
    });
  });
});
