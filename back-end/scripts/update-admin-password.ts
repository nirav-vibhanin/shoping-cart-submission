import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../src/users/entities/user.entity';

async function updateAdminPassword() {
  // Load environment variables
  require('dotenv').config({ path: __dirname + '/../.env' });

  const AppDataSource = new DataSource({
    type: 'postgres',
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '5432', 10),
    username: process.env.DATABASE_USERNAME || 'postgres',
    password: process.env.DATABASE_PASSWORD || 'postgres',
    database: process.env.DATABASE_NAME || 'shopping_cart',
    entities: [User],
    synchronize: false,
  });

  try {
    await AppDataSource.initialize();
    console.log('Connected to database');

    const userRepository = AppDataSource.getRepository(User);
    
    // Find admin user
    const admin = await userRepository.findOne({ 
      where: { email: 'admin@example.com' } 
    });

    if (!admin) {
      console.log('Admin user not found. Creating one...');
      const salt = await bcrypt.genSalt();
      const hashedPassword = await bcrypt.hash('Admin@123', salt);
      
      const newAdmin = userRepository.create({
        name: 'Admin',
        email: 'admin@example.com',
        password: hashedPassword,
        role: UserRole.ADMIN,
        isActive: true,
        isEmailVerified: true,
      } as Partial<User>);

      await userRepository.save(newAdmin);
      console.log('Admin user created successfully!');
      return;
    }

    // Update existing admin password
    console.log('Updating admin password...');
    const salt = await bcrypt.genSalt();
    admin.password = await bcrypt.hash('Admin@123', salt);
    await userRepository.save(admin);
    
    console.log('Admin password updated successfully!');
  } catch (error) {
    console.error('Error updating admin password:', error);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

updateAdminPassword();
