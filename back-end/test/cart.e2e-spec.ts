import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AppModule } from './../src/app.module';
import { User } from '../src/users/entities/user.entity';
import { Product } from '../src/products/entities/product.entity';
import { Cart } from '../src/cart/entities/cart.entity';
import { CartItem } from '../src/cart/entities/cart-item.entity';

describe('CartController (e2e)', () => {
  let app: INestApplication;
  let userRepository: Repository<User>;
  let productRepository: Repository<Product>;
  let cartRepository: Repository<Cart>;
  let cartItemRepository: Repository<CartItem>;
  let authToken: string;
  let userId: string;
  let productId: string;
  let cartItemId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: '.env.test',
        }),
        TypeOrmModule.forRootAsync({
          imports: [ConfigModule],
          useFactory: (configService: ConfigService) => ({
            type: 'postgres',
            host: configService.get('DB_HOST', 'localhost'),
            port: +configService.get<number>('DB_PORT', 5432),
            username: configService.get('DB_USERNAME', 'postgres'),
            password: configService.get('DB_PASSWORD', 'postgres'),
            database: 'test_' + (configService.get('DB_NAME') || 'shopping_cart'),
            entities: [__dirname + '/../src/**/*.entity{.ts,.js}'],
            synchronize: true,
            dropSchema: true, // Drop and recreate schema for tests
          }),
          inject: [ConfigService],
        }),
        JwtModule.registerAsync({
          imports: [ConfigModule],
          useFactory: async (configService: ConfigService) => ({
            secret: configService.get('JWT_SECRET', 'test-secret'),
            signOptions: { expiresIn: '1h' },
          }),
          inject: [ConfigService],
        }),
        AppModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Get repository instances
    userRepository = moduleFixture.get<Repository<User>>(getRepositoryToken(User));
    productRepository = moduleFixture.get<Repository<Product>>(getRepositoryToken(Product));
    cartRepository = moduleFixture.get<Repository<Cart>>(getRepositoryToken(Cart));
    cartItemRepository = moduleFixture.get<Repository<CartItem>>(getRepositoryToken(CartItem));

    // Create test user
    const user = userRepository.create({
      email: 'test@example.com',
      password: 'password123',
      role: 'customer',
      firstName: 'Test',
      lastName: 'User',
    });
    await userRepository.save(user);
    userId = user.id;

    // Create test product
    const product = productRepository.create({
      name: 'Test Product',
      description: 'Test Description',
      price: 100,
      stock: 10,
      isActive: true,
    });
    await productRepository.save(product);
    productId = product.id;

    // Create cart for user
    const cart = cartRepository.create({
      userId: user.id,
    });
    await cartRepository.save(cart);

    // Get auth token
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'test@example.com',
        password: 'password123',
      });
    
    authToken = response.body.access_token;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /cart', () => {
    it('should add item to cart', async () => {
      const response = await request(app.getHttpServer())
        .post('/cart')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          productId,
          quantity: 2,
        })
        .expect(201);

      expect(response.body).toHaveProperty('items');
      expect(response.body.items).toHaveLength(1);
      expect(response.body.items[0].productId).toBe(productId);
      expect(response.body.items[0].quantity).toBe(2);
      expect(response.body.subtotal).toBe(200); // 2 * 100
      expect(response.body.tax).toBe(20); // 200 * 0.1
      expect(response.body.total).toBe(220); // 200 + 20
      expect(response.body.totalItems).toBe(2);

      // Save cart item ID for later tests
      cartItemId = response.body.items[0].id;
    });

    it('should return 400 for invalid quantity', async () => {
      await request(app.getHttpServer())
        .post('/cart')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          productId,
          quantity: 0, // Invalid quantity
        })
        .expect(400);
    });

    it('should return 404 for non-existent product', async () => {
      await request(app.getHttpServer())
        .post('/cart')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          productId: 'non-existent-id',
          quantity: 1,
        })
        .expect(404);
    });
  });

  describe('GET /cart', () => {
    it('should return cart contents', async () => {
      const response = await request(app.getHttpServer())
        .get('/cart')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('items');
      expect(response.body.items).toHaveLength(1);
      expect(response.body.items[0].productId).toBe(productId);
      expect(response.body.items[0].quantity).toBe(2);
    });
  });

  describe('PUT /cart/:id', () => {
    it('should update cart item quantity', async () => {
      const response = await request(app.getHttpServer())
        .put(`/cart/${cartItemId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          quantity: 3,
        })
        .expect(200);

      expect(response.body.items[0].quantity).toBe(3);
      expect(response.body.subtotal).toBe(300); // 3 * 100
      expect(response.body.tax).toBe(30); // 300 * 0.1
      expect(response.body.total).toBe(330); // 300 + 30
      expect(response.body.totalItems).toBe(3);
    });

    it('should return 400 for invalid quantity', async () => {
      await request(app.getHttpServer())
        .put(`/cart/${cartItemId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          quantity: -1, // Invalid quantity
        })
        .expect(400);
    });
  });

  describe('DELETE /cart/:id', () => {
    it('should remove item from cart', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/cart/${cartItemId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.items).toHaveLength(0);
      expect(response.body.subtotal).toBe(0);
      expect(response.body.tax).toBe(0);
      expect(response.body.total).toBe(0);
      expect(response.body.totalItems).toBe(0);
    });

    it('should return 404 for non-existent cart item', async () => {
      await request(app.getHttpServer())
        .delete('/cart/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });

  describe('DELETE /cart', () => {
    it('should clear the cart', async () => {
      // Add an item first
      await request(app.getHttpServer())
        .post('/cart')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          productId,
          quantity: 1,
        });

      // Clear the cart
      await request(app.getHttpServer())
        .delete('/cart')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(204);

      // Verify cart is empty
      const response = await request(app.getHttpServer())
        .get('/cart')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.body.items).toHaveLength(0);
      expect(response.body.totalItems).toBe(0);
    });
  });
});
