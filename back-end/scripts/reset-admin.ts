import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { UsersService } from '../src/users/users.service';
import * as bcrypt from 'bcrypt';

async function resetAdmin() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  try {
    const adminEmail = 'admin@example.com';
    const newPassword = 'Admin@123';
    
    // Find the admin user
    const adminUser = await usersService.findByEmail(adminEmail, true);
    
    if (!adminUser) {
      console.log('Admin user not found');
      return;
    }
    
    console.log('Admin user found:', adminUser.email);
    
    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // Update the password
    await usersService.updateProfile(adminUser.id, { password: hashedPassword });
    
    console.log('Admin password reset successfully');
    console.log('Email:', adminEmail);
    console.log('Password:', newPassword);
    
  } catch (error) {
    console.error('Error resetting admin password:', error);
  } finally {
    await app.close();
    process.exit(0);
  }
}

resetAdmin();
