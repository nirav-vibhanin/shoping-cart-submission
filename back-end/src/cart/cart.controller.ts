import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  ParseUUIDPipe,
  ValidationPipe,
} from '@nestjs/common';
import { Request as ExpressRequest } from 'express';
import { CartService } from './cart.service';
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
import { AddToCartDto } from './dto/add-to-cart.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('Cart')
@Controller('cart')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.CUSTOMER)
@ApiBearerAuth('JWT-auth')
@ApiResponse({ status: 400, description: 'Bad Request' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden - Customer role required' })
@ApiResponse({ status: 500, description: 'Internal Server Error' })
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  @ApiOperation({ 
    summary: 'Get cart items',
    description: 'Retrieve all items in the user\'s shopping cart with product details and calculated totals'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Cart items retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              quantity: { type: 'number' },
              product: { $ref: '#/components/schemas/Product' },
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' }
            }
          }
        },
        totalItems: { type: 'number' },
        totalAmount: { type: 'number' }
      }
    }
  })
  async getCartItems(@Request() req: RequestWithUser) {
    return this.cartService.getCartItems(req.user.id);
  }

  @Post()
  @ApiOperation({ 
    summary: 'Add item to cart',
    description: 'Add a product to the user\'s shopping cart or update quantity if already exists'
  })
  @ApiBody({ 
    type: AddToCartDto,
    description: 'Product ID and quantity to add to cart'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Item added to cart successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', format: 'uuid' },
        quantity: { type: 'number' },
        product: { $ref: '#/components/schemas/Product' },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' }
      }
    }
  })
  @ApiBadRequestResponse({ description: 'Invalid product ID or quantity' })
  @ApiNotFoundResponse({ description: 'Product not found' })
  async addToCart(
    @Request() req: RequestWithUser,
    @Body(ValidationPipe) addToCartDto: AddToCartDto,
  ) {
    return this.cartService.addToCart(req.user.id, addToCartDto);
  }

  @Put(':id')
  @ApiOperation({ 
    summary: 'Update cart item quantity',
    description: 'Update the quantity of a specific item in the cart'
  })
  @ApiParam({ 
    name: 'id', 
    description: 'Cart item ID',
    type: 'string',
    format: 'uuid'
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        quantity: { 
          type: 'number', 
          minimum: 1,
          description: 'New quantity for the cart item'
        }
      },
      required: ['quantity']
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Cart item updated successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', format: 'uuid' },
        quantity: { type: 'number' },
        product: { $ref: '#/components/schemas/Product' },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' }
      }
    }
  })
  @ApiNotFoundResponse({ description: 'Cart item not found' })
  @ApiBadRequestResponse({ description: 'Invalid quantity' })
  async updateCartItem(
    @Request() req: RequestWithUser,
    @Param('id', ParseUUIDPipe) cartItemId: string,
    @Body('quantity') quantity: number,
  ) {
    return this.cartService.updateCartItem(req.user.id, cartItemId, quantity);
  }

  @Delete(':id')
  @ApiOperation({ 
    summary: 'Remove item from cart',
    description: 'Remove a specific item from the user\'s shopping cart'
  })
  @ApiParam({ 
    name: 'id', 
    description: 'Cart item ID to remove',
    type: 'string',
    format: 'uuid'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Item removed from cart successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Item removed from cart successfully' }
      }
    }
  })
  @ApiNotFoundResponse({ description: 'Cart item not found' })
  async removeFromCart(
    @Request() req: RequestWithUser,
    @Param('id', ParseUUIDPipe) cartItemId: string,
  ) {
    return this.cartService.removeFromCart(req.user.id, cartItemId);
  }

  @Delete()
  @ApiOperation({ 
    summary: 'Clear entire cart',
    description: 'Remove all items from the user\'s shopping cart'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Cart cleared successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Cart cleared successfully' }
      }
    }
  })
  async clearCart(@Request() req: RequestWithUser) {
    return this.cartService.clearCart(req.user.id);
  }
}