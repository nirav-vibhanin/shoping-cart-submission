import { DocumentBuilder } from '@nestjs/swagger';

export const swaggerConfig = new DocumentBuilder()
  .setTitle('Shopping Cart API')
  .setDescription('API documentation for the Shopping Cart application')
  .setVersion('1.0')
  .addBearerAuth(
    {
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      name: 'JWT',
      description: 'Enter JWT token',
      in: 'header',
    },
    'JWT-auth',
  )
  .addTag('Auth', 'Authentication related endpoints')
  .addTag('Users', 'User management endpoints')
  .addTag('Products', 'Product management endpoints')
  .addTag('Cart', 'Shopping cart management endpoints')
  .addTag('Orders', 'Order management endpoints')
  .build();
