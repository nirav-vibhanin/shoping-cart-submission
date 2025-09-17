import { Injectable, OnModuleInit } from '@nestjs/common';
import { UsersService } from '../../users/users.service';
import { UserRole } from '../../users/entities/user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class InitializationService implements OnModuleInit {
  constructor(private readonly usersService: UsersService) {}

  async onModuleInit() {
    await this.initializeAdmin();
  }

  private async initializeAdmin() {
    const adminEmail = 'admin@example.com';
    
    try {
      // Check if admin already exists
      const adminExists = await this.usersService.findByEmail(adminEmail);
      
      if (adminExists === null) {
        const adminData = {
          name: 'Admin User',
          email: adminEmail,
          password: 'Admin@123',
          role: UserRole.ADMIN,
          isActive: true,
        };

        adminData.password = await bcrypt.hash(adminData.password, 10);
        await this.usersService.create(adminData);
        
        console.log('Admin user created successfully');
        console.log('Email:', adminEmail);
        console.log('Password: Admin@123');
      }
    } catch (error) {
      console.error('Error initializing admin user:', error);
    }
  }
}
