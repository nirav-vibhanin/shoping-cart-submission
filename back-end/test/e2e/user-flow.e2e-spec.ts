import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as request from 'supertest';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AppModule } from '../../src/app.module';
import { User } from '../../src/users/entities/user.entity';
import { Product } from '../../src/products/entities/product.entity';
import { Cart } from '../../src/cart/entities/cart.entity';

describe('User Flow (e2e)', () => {
  let app: INestApplication;
  let userRepository: Repository<User>;
  let productRepository: Repository<Product>;
  let cartRepository: Repository<Cart>;
  let authToken: string;
  let userId: string;
  let productId: string;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [
        AppModule,
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: process.env.DB_HOST || 'localhost',
          port: parseInt(process.env.DB_PORT || '5432', 10),
          username: process.env.DB_USERNAME || 'postgres',
          password: process.env.DB_PASSWORD || 'postgres',
          database: 'test_shopping_cart_flow',
          entities: [__dirname + '/../../src/**/*.entity{.ts,.js}'],
          synchronize: true,
          dropSchema: true, // Drop and recreate schema for tests
        }),
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Get repository instances
    userRepository = moduleFixture.get<Repository<User>>(getRepositoryToken(User));
    productRepository = moduleFixture.get<Repository<Product>>(getRepositoryToken(Product));
    cartRepository = moduleFixture.get<Repository<Cart>>(getRepositoryToken(Cart));

    // Create test user
    const user = userRepository.create({
      email: 'testuser@example.com',
      password: 'password123',
      firstName: 'Test',
      lastName: 'User',
      role: 'customer',
    });
    await userRepository.save(user);
    userId = user.id;

    // Create test products
    const product1 = productRepository.create({
      name: 'Test Product 1',
      description: 'Test Description 1',
      price: 100,
      stock: 10,
      isActive: true,
    });

    const product2 = productRepository.create({
      name: 'Test Product 2',
      description: 'Test Description 2',
      price: 200,
      stock: 5,
      isActive: true,
    });

    await productRepository.save([product1, product2]);
    productId = product1.id;

    // Login to get auth token
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'testuser@example.com',
        password: 'password123',
      });
    
    authToken = response.body.access_token;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Complete User Flow', () => {
    it('should allow a user to browse products, add to cart, update cart, and checkout', async () => {
      // 1. Browse products
      const productsResponse = await request(app.getHttpServer())
        .get('/products')
        .expect(200);
      
      expect(productsResponse.body).toBeInstanceOf(Array);
      expect(productsResponse.body.length).toBeGreaterThan(0);

      // 2. Add product to cart
      const addToCartResponse = await request(app.getHttpServer())
        .post('/cart')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          productId,
          quantity: 2,
        })
        .expect(201);
      
      const cartItemId = addToCartResponse.body.items[0].id;
      expect(addToCartResponse.body.items).toHaveLength(1);
      expect(addToCartResponse.body.totalItems).toBe(2);

      // 3. View cart
      const viewCartResponse = await request(app.getHttpServer())
        .get('/cart')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);
      
      expect(viewCartResponse.body.items).toHaveLength(1);
      expect(viewCartResponse.body.totalItems).toBe(2);

      // 4. Update cart item
      await request(app.getHttpServer())
        .put(`/cart/${cartItemId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          quantity: 3,
        })
        .expect(200);
      
      // 5. Verify cart update
      const updatedCartResponse = await request(app.getHttpServer())
        .get('/cart')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);
      
      expect(updatedCartResponse.body.items[0].quantity).toBe(3);
      expect(updatedCartResponse.body.totalItems).toBe(3);
      expect(updatedCartResponse.body.subtotal).toBe(300); // 3 * 100

      // 6. Remove item from cart
      await request(app.getHttpServer())
        .delete(`/cart/${cartItemId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);
      
      // 7. Verify empty cart
      const emptyCartResponse = await request(app.getHttpServer())
        .get('/cart')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);
      
      expect(emptyCartResponse.body.items).toHaveLength(0);
      expect(emptyCartResponse.body.totalItems).toBe(0);
    });

    it('should prevent adding more items than available in stock', async () => {
      // Get product stock
      const product = await productRepository.findOne({ where: { id: productId } });
      const initialStock = product.stock;

      // Try to add more items than in stock
      await request(app.getHttpServer())
        .post('/cart')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          productId,
          quantity: initialStock + 1, // More than available
        })
        .expect(400);
    });

    it('should handle concurrent cart updates correctly', async () => {
      // This test simulates concurrent updates to the cart
      const product1 = (await productRepository.find())[0];
      const product2 = (await productRepository.find())[1];

      // Add initial items to cart
      await request(app.getHttpServer())
        .post('/cart')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          productId: product1.id,
          quantity: 1,
        });

      await request(app.getHttpServer())
        .post('/cart')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          productId: product2.id,
          quantity: 1,
        });

      // Get cart items
      const cartResponse = await request(app.getHttpServer())
        .get('/cart')
        .set('Authorization', `Bearer ${authToken}`);
      
      const cartItem1 = cartResponse.body.items.find(
        (item) => item.productId === product1.id,
      );
      const cartItem2 = cartResponse.body.items.find(
        (item) => item.productId === product2.id,
      );

      // Simulate concurrent updates
      const updatePromises = [
        request(app.getHttpServer())
          .put(`/cart/${cartItem1.id}`)
          .set('Authorization', `Bearer ${authToken}`)
          .send({ quantity: 2 }),
        request(app.getHttpServer())
          .put(`/cart/${cartItem2.id}`)
          .set('Authorization', `Bearer ${authToken}`)
          .send({ quantity: 2 }),
      ];

      await Promise.all(updatePromises);

      // Verify final cart state
      const finalCart = await request(app.getHttpServer())
        .get('/cart')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(finalCart.body.items).toHaveLength(2);
      expect(finalCart.body.totalItems).toBe(4); // 2 + 2
    });
  });
});
