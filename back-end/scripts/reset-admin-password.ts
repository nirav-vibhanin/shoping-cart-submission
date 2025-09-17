import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../src/users/entities/user.entity';

async function resetAdminPassword() {
  const AppDataSource = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgress',
    password: 'Nirav@1996',
    database: 'postgress',
    entities: [User],
    synchronize: false,
  });

  try {
    await AppDataSource.initialize();
    console.log('Connected to database');

    const userRepository = AppDataSource.getRepository(User);
    const email = 'admin@yopmail.com';
    const newPassword = 'Admin@123';
    
    // Find the admin user
    const admin = await userRepository.findOne({ where: { email } });
    
    if (!admin) {
      console.log('Admin user not found');
      return;
    }

    console.log(`\n Resetting password for: ${admin.email}`);
    
    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    admin.password = await bcrypt.hash(newPassword, salt);
    
    // Save the updated user
    await userRepository.save(admin);
    
    console.log('Password reset successfully!');
    console.log(`\nYou can now login with:`);
    console.log(`Email: ${email}`);
    console.log(`Password: ${newPassword}`);
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

resetAdminPassword();
