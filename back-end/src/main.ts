// back-end/src/main.ts
import { NestFactory, HttpAdapterHost } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Request, Response, NextFunction } from 'express';
import { join } from 'path';
import * as express from 'express';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.setGlobalPrefix('api/v1');


  app.enableCors({
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'],
    allowedHeaders: ['*'],
    exposedHeaders: ['*'],
    credentials: true,
    maxAge: 86400,
    preflightContinue: false,
    optionsSuccessStatus: 204
  });

  app.use((req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin || '*';
    res.header('Access-Control-Allow-Origin', origin);
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS, HEAD');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-Custom-Header');
    res.header('Access-Control-Allow-Credentials', 'true');
    
    if (req.method === 'OPTIONS') {
      return res.status(204).send();
    }
    
    next();
  });

  // Setup Swagger
  const config = new DocumentBuilder()
    .setTitle('E-Commerce REST API')
    .setDescription(`
# E-Commerce Platform API Documentation

Welcome to the E-Commerce Platform API documentation. This API provides a comprehensive set of endpoints to build a full-featured online shopping experience.

## Table of Contents
- [Authentication](#-authentication)
- [API Endpoints](#-api-endpoints)
- [File Uploads](#-file-uploads)
- [Rate Limiting](#-rate-limiting)
- [Error Handling](#-error-handling)
- [Response Formats](#-response-formats)
- [Environments](#-environments)

## Authentication

Most API endpoints require authentication using JWT (JSON Web Tokens). Include the token in the \`Authorization\` header as follows:

\`\`\`
Authorization: Bearer <your-jwt-token>
\`\`\`

### Authentication Flow
1. **Login** - Obtain JWT token using valid credentials
2. **Protected Routes** - Include token in Authorization header
3. **Token Expiry** - Default 24 hours (configurable)

## File Uploads

| Feature          | Details                                      |
|------------------|----------------------------------------------|
| Max File Size    | 50MB                                         |
| Allowed Formats  | JPEG, PNG, GIF, WEBP                         |
| Storage Location | \`/public/uploads/\`                        |
| Access URL       | \`/uploads/<filename>\`                     |

## 🚦 Rate Limiting

| Endpoint Type    | Rate Limit         |
|------------------|--------------------|
| Public           | 100 req/15 min     |
| Authenticated    | 1000 req/15 min    |
| File Uploads     | 20 req/hour        |

## Error Handling

All error responses follow this format:

\`\`\`json
{
  "statusCode": 400,
  "message": "Detailed error description",
  "error": "Error Type",
  "timestamp": "2023-01-01T12:00:00.000Z",
  "path": "/api/v1/endpoint"
}
\`\`\`

### Common HTTP Status Codes
- \`200 OK\` - Request successful
- \`201 Created\` - Resource created
- \`400 Bad Request\` - Invalid request data
- \`401 Unauthorized\` - Authentication required
- \`403 Forbidden\` - Insufficient permissions
- \`404 Not Found\` - Resource not found
- \`500 Internal Server Error\` - Server error

## Response Formats

### Success Response
\`\`\`json
{
  "status": "success",
  "data": {},
  "meta": {}
}
\`\`\`

### Paginated Response
\`\`\`json
{
  "status": "success",
  "data": [],
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10
  }
}
\`\`\`

## Environments

| Environment | Base URL                     | Description           |
|-------------|-----------------------------|----------------------|
| Production  | https://api.example.com     | Live production      |
| Staging     | https://staging.example.com | Pre-production testing|
| Development | http://localhost:3000      | Local development    |

##  Order Status Flow

\`PENDING\` → \`PROCESSING\` → \`SHIPPED\` → \`DELIVERED\`

Additional statuses:
- \`CANCELLED\` - Can be set at any stage
- \`FAILED\` - Payment/processing failure

## Cart Behavior

- Items persist across sessions when user is logged in
- Guest carts expire after 30 days of inactivity
- Automatic price updates for products in cart
- Real-time inventory validation
- Support for multiple payment methods
- Tax and shipping calculations
- Discount code application

## Mobile Support

- Responsive design for all endpoints
- Optimized payloads for mobile
- Push notification endpoints
- Mobile-optimized image sizes

##  Security

- HTTPS enforced on all endpoints
- JWT token-based authentication
- Role-based access control (RBAC)
- Input validation and sanitization
- CORS protection
- Rate limiting
- Request validation
- SQL injection protection
- XSS protection
- CSRF protection

## API Versioning

Current Version: \`v1\`

Versioning is handled through the URL path:
\`\`\`
/api/v1/endpoint
\`\`\`

##  Changelog

### v1.0.0 (Current)
- Initial release with core e-commerce functionality
- User authentication and authorization
- Product catalog management
- Shopping cart functionality
- Order processing system
- Admin dashboard endpoints
- File upload capabilities

## Support

For support, please contact:
- Email: support@example.com
- Slack: #ecommerce-support
- Documentation: https://docs.example.com/api
    `)
    .setVersion('1.0.0')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      name: 'JWT',
      description: 'Enter JWT token (without Bearer prefix)',
      in: 'header',
    }, 'JWT-auth')
    .addTag('Authentication', 'User authentication and profile management')
    .addTag('Products', 'Product management with image upload support')
    .addTag('Cart', 'Shopping cart operations')
    .addTag('Orders', 'Customer order management')
    .addTag('Admin Orders', 'Admin order management and status updates')
    .addTag('Users', ' User management (Admin only)')
    .addServer('http://localhost:3000', 'Development Server')
    .addServer('https://api.yourdomain.com', 'Production Server')
    .build();

  const document = SwaggerModule.createDocument(app, config, {
    operationIdFactory: (controllerKey: string, methodKey: string) => methodKey,
  });
  
  const options = {
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: 'none',
      filter: true,
      showRequestDuration: true,
      defaultModelExpandDepth: 3,
      defaultModelsExpandDepth: 3,
      defaultModelRendering: 'model',
      displayRequestDuration: true,
      tryItOutEnabled: true,
    },
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'E-Commerce API Documentation',
    customfavIcon: 'https://yourdomain.com/favicon.ico',
  };

  SwaggerModule.setup('api/docs', app, document, options);

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  app.use('/uploads', express.static(join(__dirname, '..', 'public', 'uploads')));

  await app.listen(process.env.PORT || 3000);
}
bootstrap();