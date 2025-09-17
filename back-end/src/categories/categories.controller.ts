import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
}

@ApiTags('Categories')
@Controller('categories')
export class CategoriesController {
  private readonly categories: Category[] = [
    {
      id: 'electronics',
      name: 'Electronics',
      slug: 'electronics',
      description: 'Electronic devices and gadgets',
      icon: ''
    },
    {
      id: 'clothing',
      name: 'Clothing',
      slug: 'clothing',
      description: 'Fashion and apparel',
      icon: ''
    },
    {
      id: 'home',
      name: 'Home & Living',
      slug: 'home-living',
      description: 'Home decor and furniture',
      icon: ''
    },
    {
      id: 'beauty',
      name: 'Beauty & Health',
      slug: 'beauty-health',
      description: 'Beauty products and health items',
      icon: ''
    },
    {
      id: 'books',
      name: 'Books & Media',
      slug: 'books-media',
      description: 'Books, movies, and music',
      icon: ''
    },
    {
      id: 'sports',
      name: 'Sports & Outdoors',
      slug: 'sports-outdoors',
      description: 'Sports equipment and outdoor gear',
      icon: ''
    },
    {
      id: 'automotive',
      name: 'Automotive',
      slug: 'automotive',
      description: 'Car parts and accessories',
      icon: ''
    },
    {
      id: 'toys',
      name: 'Toys & Games',
      slug: 'toys-games',
      description: 'Toys and gaming products',
      icon: ''
    }
  ];

  @Get()
  @ApiOperation({ 
    summary: 'Get all product categories',
    description: 'Returns a list of all available product categories with their details'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'List of categories retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'electronics' },
          name: { type: 'string', example: 'Electronics' },
          slug: { type: 'string', example: 'electronics' },
          description: { type: 'string', example: 'Electronic devices and gadgets' },
          icon: { type: 'string', example: '📱' }
        }
      }
    }
  })
  findAll(): Category[] {
    return this.categories;
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Get category by ID',
    description: 'Returns a specific category by its ID'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Category retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', example: 'electronics' },
        name: { type: 'string', example: 'Electronics' },
        slug: { type: 'string', example: 'electronics' },
        description: { type: 'string', example: 'Electronic devices and gadgets' },
        icon: { type: 'string', example: '' }
      }
    }
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Category not found' 
  })
  findOne(id: string): Category | null {
    const category = this.categories.find(cat => cat.id === id || cat.slug === id);
    return category || null;
  }
}
