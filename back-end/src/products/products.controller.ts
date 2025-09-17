import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  Put, 
  Delete, 
  UseInterceptors, 
  UploadedFile, 
  UseGuards,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  Req,
  UsePipes,
  Query,
  ValidationPipe,
} from '@nestjs/common';
import { PaginatedResult } from './products.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { FileUploadService, FileType } from '../common/services/file-upload.service';
import { ProductsService } from './products.service';
import { Product } from './entities/product.entity';
import { CreateProductWithFileDto } from './dto/create-product-with-file.dto';
import { UpdateProductWithFileDto } from './dto/update-product-with-file.dto';

@ApiTags('products')
@Controller('products')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
    private readonly fileUploadService: FileUploadService,
  ) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({ 
    summary: 'Create a new product',
    description: 'Creates a new product with optional image upload. Only accessible by admin users.'
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Product data with optional image file',
    type: CreateProductWithFileDto,
    examples: {
      basic: {
        summary: 'Basic product creation',
        value: {
          name: 'Premium Headphones',
          description: 'High-quality wireless headphones with noise cancellation',
          price: 299.99,
          category: 'Electronics',
          stock: 50,
          discount: 10
        }
      },
      withImage: {
        summary: 'Product with image upload',
        value: {
          name: 'Smartphone X',
          description: 'Latest smartphone with advanced features',
          price: 999.99,
          category: 'Electronics',
          stock: 30,
          discount: 5,
          image: 'binary file data here'
        }
      }
    }
  })
  async create(
    @Body() createProductDto: any,
    @UploadedFile(
      new ParseFilePipe({
        fileIsRequired: false,
        validators: [
          new MaxFileSizeValidator({ maxSize: 50 * 1024 * 1024 }), // 50MB
          new FileTypeValidator({ fileType: 'image\/(jpeg|jpg|png|gif|webp)' }),
        ],
      }),
    ) file?: Express.Multer.File,
  ): Promise<Product> {
    let imageUrl: string | undefined;
    
    if (file) {
      const filename = await this.fileUploadService.saveFile(file, FileType.PRODUCT_IMAGE);
      imageUrl = this.fileUploadService.getPublicUrl(filename, FileType.PRODUCT_IMAGE);
    }
    
    return this.productsService.create({
      ...createProductDto,
      image: imageUrl,
    });
  }

  @Get()
  @ApiOperation({ summary: 'Get all products with pagination' })
  @ApiResponse({ 
    status: 200, 
    description: 'Return paginated products.',
    schema: {
      type: 'object',
      properties: {
        data: { type: 'array', items: { $ref: '#/components/schemas/Product' } },
        total: { type: 'number' },
        page: { type: 'number' },
        limit: { type: 'number' },
        totalPages: { type: 'number' }
      }
    }
  })
  async findAll(
    @Query('page') page: any = 1,
    @Query('limit') limit: any = 10,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: string,
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('minPrice') minPrice?: any,
    @Query('maxPrice') maxPrice?: any,
    @Query('inStock') inStock?: any,
    @Query('isActive') isActive?: any,
  ): Promise<PaginatedResult<Product>> {
    try {
      console.log('findAll called with params:', { page, limit, sortBy, sortOrder, search, category, minPrice, maxPrice, inStock, isActive });
      return this.productsService.findAll({
        page: Number(page) || 1,
        limit: Number(limit) || 10,
        sortBy,
        sortOrder: sortOrder as 'ASC' | 'DESC',
        search,
        category,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        inStock: inStock === 'true' ? true : inStock === 'false' ? false : undefined,
        isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
      });
    } catch (error) {
      console.error('Error in findAll:', error);
      throw error;
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a product by ID' })
  @ApiResponse({ status: 200, description: 'Return the product.', type: Product })
  @ApiResponse({ status: 404, description: 'Product not found.' })
  findOne(@Param('id') id: string): Promise<Product> {
    return this.productsService.findOne(id);
  }

  @Put(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update a product' })
  @ApiResponse({ status: 200, description: 'The product has been successfully updated.', type: Product })
  @ApiResponse({ status: 403, description: 'Forbidden.' })
  @ApiResponse({ status: 404, description: 'Product not found.' })
  @UseInterceptors(FileInterceptor('image'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    type: UpdateProductWithFileDto,
  })
  async update(
    @Param('id') id: string,
    @Body() updateProductDto: any,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 50 * 1024 * 1024 }), // 50MB
          new FileTypeValidator({ fileType: 'image\/(jpeg|jpg|png|gif|webp)' }),
        ],
        fileIsRequired: false,
      }),
    ) file?: Express.Multer.File,
  ): Promise<Product> {
    const currentProduct = await this.productsService.findOne(id);
    
    let imageUrl: string | undefined;
    if (file) {
      if (currentProduct?.image) {
        await this.fileUploadService.deleteFile(currentProduct.image, FileType.PRODUCT_IMAGE);
      }
      
      const filename = await this.fileUploadService.saveFile(file, FileType.PRODUCT_IMAGE);
      imageUrl = this.fileUploadService.getPublicUrl(filename, FileType.PRODUCT_IMAGE);
    }
    
    return this.productsService.update(id, {
      ...updateProductDto,
      ...(imageUrl && { image: imageUrl }),
    });
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete a product' })
  @ApiResponse({ status: 200, description: 'The product has been successfully deleted.' })
  @ApiResponse({ status: 403, description: 'Forbidden.' })
  @ApiResponse({ status: 404, description: 'Product not found.' })
  async remove(@Param('id') id: string): Promise<void> {
    const product = await this.productsService.findOne(id);
    if (product?.image) {
      await this.fileUploadService.deleteFile(product.image, FileType.PRODUCT_IMAGE);
    }
    return this.productsService.remove(id);
  }
}