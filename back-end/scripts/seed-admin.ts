//seed-admin.ts
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../src/users/entities/user.entity';
import { UserRole } from '../src/users/entities/user.entity';

async function seedAdmin() {
  // Load environment variables from your existing configuration
  require('dotenv').config({ path: __dirname + '/../.env' });

  const AppDataSource = new DataSource({
    type: 'postgres',
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '5432', 10),
    username: process.env.DATABASE_USERNAME || 'postgres',
    password: process.env.DATABASE_PASSWORD || 'postgres',
    database: process.env.DATABASE_NAME || 'shopping_cart',
    entities: [User],
    synchronize: true,
  });

  try {
    await AppDataSource.initialize();
    console.log('Data Source has been initialized!');

    const userRepository = AppDataSource.getRepository(User);
    
    const adminExists = await userRepository.findOne({ 
      where: { email: 'admin@example.com' } 
    });

    if (adminExists) {
      console.log('Admin user already exists');
      return;
    }

    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash('Admin@123', salt);

    const admin = userRepository.create({
      name: 'Admin',
      email: 'admin@example.com',
      password: hashedPassword,
      role: UserRole.ADMIN,
      isActive: true,
      isEmailVerified: true,
    });

    await userRepository.save(admin);
    console.log('Admin user created successfully!');
  } catch (error) {
    console.error('Error during admin seeding:', error);
  } finally {
    await AppDataSource.destroy();
  }
}

seedAdmin();
