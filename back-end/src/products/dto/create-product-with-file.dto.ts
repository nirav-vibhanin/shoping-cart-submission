import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { 
  IsNumber, 
  IsOptional, 
  IsString, 
  Min, 
  Max, 
  IsNotEmpty,
  IsPositive,
  IsInt
} from 'class-validator';

export class CreateProductWithFileDto {
  @ApiProperty({
    description: 'Name of the product',
    example: 'Wireless Headphones',
    minLength: 3,
    maxLength: 100
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Product description',
    example: 'High-quality wireless headphones with noise cancellation',
    required: false,
    maxLength: 1000
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Price of the product',
    example: 199.99,
    minimum: 0.01,
    maximum: 1000000
  })
  @IsString()
  @IsNotEmpty()
  price: string;

  @ApiProperty({
    description: 'Product category',
    example: 'Electronics',
    maxLength: 50
  })
  @IsString()
  @IsNotEmpty()
  category: string;

  @ApiProperty({
    description: 'Number of items in stock',
    example: 50,
    minimum: 0,
    maximum: 100000
  })
  @IsString()
  @IsNotEmpty()
  stock: string;

  @ApiPropertyOptional({
    description: 'Discount percentage (0-100)',
    example: 10,
    minimum: 0,
    maximum: 100,
    default: 0
  })
  @IsString()
  @IsOptional()
  discount?: string;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Product image file (JPEG, PNG, GIF, WEBP up to 5MB)'
  })
  @IsOptional()
  image?: any;
}
