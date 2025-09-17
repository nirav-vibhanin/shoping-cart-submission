import { DataSource } from 'typeorm';
import { Product } from '../products/entities/product.entity';

export async function seedProducts(dataSource: DataSource): Promise<void> {
  const productRepository = dataSource.getRepository(Product);
  
  const products = [
    {
      name: 'Wireless Earbuds',
      description: 'High-quality wireless earbuds with noise cancellation',
      price: 99.99,
      stock: 50,
      isActive: true,
      image: 'https://example.com/images/earbuds.jpg',
    },
    {
      name: 'Smartphone',
      description: 'Latest smartphone with advanced camera features',
      price: 699.99,
      stock: 30,
      isActive: true,
      image: 'https://example.com/images/phone.jpg',
    },
    {
      name: 'Laptop',
      description: 'Thin and light laptop with long battery life',
      price: 1299.99,
      stock: 20,
      isActive: true,
      image: 'https://example.com/images/laptop.jpg',
    },
    {
      name: 'Smart Watch',
      description: 'Fitness tracking smartwatch with heart rate monitor',
      price: 199.99,
      stock: 40,
      isActive: true,
      image: 'https://example.com/images/watch.jpg',
    },
    {
      name: 'Wireless Charger',
      description: 'Fast wireless charging pad for all Qi-enabled devices',
      price: 29.99,
      stock: 100,
      isActive: true,
      image: 'https://example.com/images/charger.jpg',
    },
  ];

  await productRepository.clear();
  
  for (const productData of products) {
    const product = productRepository.create(productData);
    await productRepository.save(product);
  }
  
  console.log('Successfully seeded products');
}
