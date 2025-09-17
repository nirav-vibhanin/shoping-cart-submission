// seed-database.ts
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { Product } from '../src/products/entities/product.entity';
import { seedProducts } from '../src/seeds/product.seed';

// Load environment variables
config({ path: '.env' });

async function runSeed() {
  console.log('Starting database seeding...');
  
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'postgress',
    entities: [Product],
    synchronize: false,
    logging: true,
  });

  try {
    await dataSource.initialize();
    console.log('Data Source has been initialized!');
    
    // Run seeds
    await seedProducts(dataSource);
    
    console.log('Database seeding completed successfully!');
  } catch (error) {
    console.error('Error during database seeding:', error);
    process.exit(1);
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  }
}

runSeed();
