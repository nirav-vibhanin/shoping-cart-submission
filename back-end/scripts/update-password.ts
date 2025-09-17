import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../src/users/entities/user.entity';

async function updateAdminPassword() {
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
    const admin = await userRepository.findOne({ where: { email: 'admin@example.com' } });

    if (admin) {
      console.log('Updating admin password...');
      const salt = await bcrypt.genSalt();
      admin.password = await bcrypt.hash('Admin@123', salt);
      await userRepository.save(admin);
      console.log('Admin password updated successfully!');
      console.log('You can now login with:');
      console.log('Email: admin@example.com');
      console.log('Password: Admin@123');
    } else {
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
    }
  } catch (error) {
    console.error('Error updating admin password:', error);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

updateAdminPassword();
