import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../src/users/entities/user.entity';

async function createAdmin() {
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
    
    // Create or update admin@example.com
    await createOrUpdateAdmin(userRepository, 'Admin', 'admin@example.com', 'Admin@123');
    
    // Create or update admin@yopmail.com
    await createOrUpdateAdmin(userRepository, 'Yopmail Admin', 'admin@yopmail.com', 'Admin@123');

    console.log('\nYou can now login with:');
    console.log('Email: admin@example.com');
    console.log('Password: Admin@123');
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

async function createOrUpdateAdmin(
  userRepository: any,
  name: string,
  email: string,
  password: string
) {
  const existingAdmin = await userRepository.findOne({ 
    where: { email } 
  });

  if (existingAdmin) {
    console.log(`Admin ${email} already exists. Updating password...`);
    const salt = await bcrypt.genSalt();
    existingAdmin.password = await bcrypt.hash(password, salt);
    existingAdmin.name = name;
    existingAdmin.isActive = true;
    existingAdmin.isEmailVerified = true;
    await userRepository.save(existingAdmin);
    console.log(`Admin ${email} updated successfully!`);
  } else {
    console.log(`Creating new admin user: ${email}...`);
    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const admin = new User();
    admin.name = name;
    admin.email = email;
    admin.password = hashedPassword;
    admin.role = UserRole.ADMIN;
    admin.isActive = true;
    admin.isEmailVerified = true;
    admin.tokenVersion = 1;

    await userRepository.save(admin);
    console.log(`Admin user ${email} created successfully!`);
  }
  
  console.log(`You can now login with:\nEmail: ${email}\nPassword: ${password}\n`);
}

createAdmin();
