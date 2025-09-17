import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindOptionsWhere, FindManyOptions, Between, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import { Product } from './entities/product.entity';

export interface PaginationOptions {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  isActive?: boolean;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
  ) {}

  async create(createProductDto: any): Promise<Product> {
    // Convert string values to numbers for FormData
    const processedDto: any = {
      ...createProductDto,
    };
    
    // Handle price conversion
    if (createProductDto.price !== undefined) {
      processedDto.price = typeof createProductDto.price === 'string' ? parseFloat(createProductDto.price) : createProductDto.price;
    }
    
    // Handle stock conversion
    if (createProductDto.stock !== undefined) {
      processedDto.stock = typeof createProductDto.stock === 'string' ? parseInt(createProductDto.stock) : createProductDto.stock;
    }
    
    // Handle discount conversion (only for CreateProductWithFileDto)
    if ('discount' in createProductDto && createProductDto.discount !== undefined) {
      processedDto.discount = typeof createProductDto.discount === 'string' ? parseFloat(createProductDto.discount) : createProductDto.discount;
    } else {
      processedDto.discount = 0; // Default discount
    }
    
    const product = this.productsRepository.create(processedDto);
    const savedProduct = await this.productsRepository.save(product);
    return Array.isArray(savedProduct) ? savedProduct[0] : savedProduct;
  }

  async findAll(
    options: PaginationOptions = { page: 1, limit: 10 }
  ): Promise<PaginatedResult<Product>> {
    const { 
      page, 
      limit, 
      sortBy, 
      sortOrder, 
      search, 
      category, 
      minPrice, 
      maxPrice, 
      inStock, 
      isActive 
    } = options;
    const skip = (page - 1) * limit;
    
    const where: FindOptionsWhere<Product> = {};
    
    // Search by name or description
    if (search) {
      where.name = Like(`%${search}%`);
    }
    
    // Filter by category
    if (category) {
      where.category = category;
    }
    
    // Filter by price range
    if (minPrice !== undefined && maxPrice !== undefined) {
      where.price = Between(minPrice, maxPrice);
    } else if (minPrice !== undefined) {
      where.price = MoreThanOrEqual(minPrice);
    } else if (maxPrice !== undefined) {
      where.price = LessThanOrEqual(maxPrice);
    }
    
    // Filter by stock availability
    if (inStock !== undefined) {
      if (inStock) {
        where.stock = MoreThanOrEqual(1);
      } else {
        where.stock = 0;
      }
    }
    
    // Filter by active status
    if (isActive !== undefined) {
      where.isActive = isActive;
    }
    
    const findOptions: FindManyOptions<Product> = {
      where,
      skip,
      take: limit,
    };
    
    // Sorting
    if (sortBy) {
      findOptions.order = {
        [sortBy]: sortOrder || 'ASC',
      };
    } else {
      // Default sorting by creation date
      findOptions.order = {
        createdAt: 'DESC',
      };
    }
    
    const [data, total] = await this.productsRepository.findAndCount(findOptions);
    const totalPages = Math.ceil(total / limit);
    
    return {
      data,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages,
    };
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productsRepository.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }

  async update(id: string, updateProductDto: any): Promise<Product> {
    const product = await this.findOne(id);
    
    // Convert string values to numbers for FormData
    const processedDto: any = {
      ...updateProductDto,
    };
    
    // Handle price conversion
    if (updateProductDto.price !== undefined) {
      processedDto.price = typeof updateProductDto.price === 'string' ? parseFloat(updateProductDto.price) : updateProductDto.price;
    }
    
    // Handle stock conversion
    if (updateProductDto.stock !== undefined) {
      processedDto.stock = typeof updateProductDto.stock === 'string' ? parseInt(updateProductDto.stock) : updateProductDto.stock;
    }
    
    // Handle discount conversion (only for UpdateProductWithFileDto)
    if ('discount' in updateProductDto && updateProductDto.discount !== undefined) {
      processedDto.discount = typeof updateProductDto.discount === 'string' ? parseFloat(updateProductDto.discount) : updateProductDto.discount;
    }
    
    const savedProduct = await this.productsRepository.save({ ...product, ...processedDto });
    return Array.isArray(savedProduct) ? savedProduct[0] : savedProduct;
  }

  async remove(id: string): Promise<void> {
    const result = await this.productsRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
  }
}