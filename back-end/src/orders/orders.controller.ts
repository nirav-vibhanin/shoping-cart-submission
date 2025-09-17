import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
  ParseUUIDPipe,
  ValidationPipe,
} from '@nestjs/common';
import { Request as ExpressRequest } from 'express';
import { OrdersService } from './orders.service';
import { 
  ApiTags, 
  ApiOperation, 
  ApiResponse, 
  ApiBearerAuth,
  ApiBody,
  ApiParam,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiBadRequestResponse
} from '@nestjs/swagger';

interface RequestWithUser extends ExpressRequest {
  user: {
    id: string;
    email: string;
    role: string;
  };
}
import { CreateOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('Orders')
@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.CUSTOMER)
@ApiBearerAuth('JWT-auth')
@ApiResponse({ status: 400, description: 'Bad Request' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden - Customer role required' })
@ApiResponse({ status: 500, description: 'Internal Server Error' })
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiOperation({ 
    summary: 'Create new order',
    description: 'Create a new order from the user\'s cart items. Cart will be cleared after successful order creation.'
  })
  @ApiBody({ 
    type: CreateOrderDto,
    description: 'Order details including shipping address and notes'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Order created successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', format: 'uuid' },
        userId: { type: 'string', format: 'uuid' },
        totalAmount: { type: 'string' },
        totalItems: { type: 'number' },
        status: { type: 'string', enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] },
        shippingAddress: { type: 'string', nullable: true },
        notes: { type: 'string', nullable: true },
        orderItems: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              quantity: { type: 'number' },
              price: { type: 'string' },
              discount: { type: 'string' },
              product: { $ref: '#/components/schemas/Product' }
            }
          }
        },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' }
      }
    }
  })
  @ApiBadRequestResponse({ description: 'Invalid order data or empty cart' })
  async createOrder(
    @Request() req: RequestWithUser,
    @Body(ValidationPipe) createOrderDto: CreateOrderDto,
  ) {
    return this.ordersService.createOrder(req.user.id, createOrderDto);
  }

  @Get()
  @ApiOperation({ 
    summary: 'Get user orders',
    description: 'Retrieve all orders for the authenticated user'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Orders retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          userId: { type: 'string', format: 'uuid' },
          totalAmount: { type: 'string' },
          totalItems: { type: 'number' },
          status: { type: 'string', enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] },
          shippingAddress: { type: 'string', nullable: true },
          notes: { type: 'string', nullable: true },
          orderItems: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string', format: 'uuid' },
                quantity: { type: 'number' },
                price: { type: 'string' },
                discount: { type: 'string' },
                product: { $ref: '#/components/schemas/Product' }
              }
            }
          },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' }
        }
      }
    }
  })
  async getOrders(@Request() req: RequestWithUser) {
    return this.ordersService.getOrders(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Get order by ID',
    description: 'Retrieve a specific order by ID for the authenticated user'
  })
  @ApiParam({ 
    name: 'id', 
    description: 'Order ID',
    type: 'string',
    format: 'uuid'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Order retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', format: 'uuid' },
        userId: { type: 'string', format: 'uuid' },
        totalAmount: { type: 'string' },
        totalItems: { type: 'number' },
        status: { type: 'string', enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] },
        shippingAddress: { type: 'string', nullable: true },
        notes: { type: 'string', nullable: true },
        orderItems: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              quantity: { type: 'number' },
              price: { type: 'string' },
              discount: { type: 'string' },
              product: { $ref: '#/components/schemas/Product' }
            }
          }
        },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' }
      }
    }
  })
  @ApiNotFoundResponse({ description: 'Order not found' })
  async getOrderById(
    @Request() req: RequestWithUser,
    @Param('id', ParseUUIDPipe) orderId: string,
  ) {
    return this.ordersService.getOrderById(req.user.id, orderId);
  }
}