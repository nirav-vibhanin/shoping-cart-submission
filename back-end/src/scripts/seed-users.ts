import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/entities/user.entity';
import * as bcrypt from 'bcrypt';

async function seedUsers() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  try {
    // Create admin user
    const adminData = {
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'Admin@123',
      role: UserRole.ADMIN,
      isActive: true,
    };

    // Create regular user
    const userData = {
      name: 'Test User',
      email: 'user@example.com',
      password: 'User@123',
      role: UserRole.CUSTOMER,
      isActive: true,
    };

    // Hash passwords
    adminData.password = await bcrypt.hash(adminData.password, 10);
    userData.password = await bcrypt.hash(userData.password, 10);

    // Create users
    await usersService.create(adminData);
    await usersService.create(userData);

    console.log('Default users created successfully:');
    console.log('Admin:', { email: adminData.email, password: 'Admin@123' });
    console.log('User:', { email: userData.email, password: 'User@123' });
  } catch (error) {
    console.error('Error seeding users:', error);
  } finally {
    await app.close();
    process.exit(0);
  }
}

seedUsers();