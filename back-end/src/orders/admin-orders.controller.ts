import {
  Controller,
  Get,
  Put,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
  ValidationPipe,
  Query,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { 
  ApiTags, 
  ApiOperation, 
  ApiResponse, 
  ApiBearerAuth,
  ApiBody,
  ApiParam,
  ApiQuery,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiBadRequestResponse
} from '@nestjs/swagger';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { OrderStatus } from './entities/order.entity';

@ApiTags('Admin Orders')
@Controller('admin/orders')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@ApiBearerAuth('JWT-auth')
@ApiResponse({ status: 400, description: 'Bad Request' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden - Admin role required' })
@ApiResponse({ status: 500, description: 'Internal Server Error' })
export class AdminOrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  @ApiOperation({ 
    summary: 'Get all orders (Admin)',
    description: 'Retrieve all orders with pagination, filtering, and search capabilities'
  })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ 
    name: 'status', 
    required: false, 
    enum: OrderStatus, 
    description: 'Filter by order status' 
  })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search in order details' })
  @ApiResponse({ 
    status: 200, 
    description: 'Orders retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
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
        },
        total: { type: 'number' },
        page: { type: 'number' },
        limit: { type: 'number' },
        totalPages: { type: 'number' }
      }
    }
  })
  async getAllOrders(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('status') status?: OrderStatus,
    @Query('search') search?: string,
  ) {
    return this.ordersService.getAllOrders({
      page: Number(page),
      limit: Number(limit),
      status,
      search,
    });
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Get order by ID (Admin)',
    description: 'Retrieve a specific order by ID with full details'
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
  async getOrderById(@Param('id', ParseUUIDPipe) orderId: string) {
    return this.ordersService.getOrderByIdForAdmin(orderId);
  }

  @Put(':id/status')
  @ApiOperation({ 
    summary: 'Update order status (Admin)',
    description: 'Update the status of a specific order'
  })
  @ApiParam({ 
    name: 'id', 
    description: 'Order ID',
    type: 'string',
    format: 'uuid'
  })
  @ApiBody({ 
    type: UpdateOrderStatusDto,
    description: 'New order status'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Order status updated successfully',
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
  @ApiBadRequestResponse({ description: 'Invalid status value' })
  async updateOrderStatus(
    @Param('id', ParseUUIDPipe) orderId: string,
    @Body(ValidationPipe) updateOrderStatusDto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateOrderStatus(orderId, updateOrderStatusDto.status);
  }
}
