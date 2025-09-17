// check-users.ts
import { DataSource } from 'typeorm';
import { User } from '../src/users/entities/user.entity';

async function checkUsers() {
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
    console.log('Successfully connected to database');

    const userRepository = AppDataSource.getRepository(User);
    
    // Check for admin@yopmail.com
    const admin = await userRepository.findOne({
      where: { email: 'admin@yopmail.com' },
      select: ['id', 'email', 'name', 'role', 'isActive', 'isEmailVerified']
    });

    console.log('\nUser Details:');
    console.log(admin || 'User not found');

    // List all users (email and role only)
    const allUsers = await userRepository.find({
      select: ['email', 'role', 'isActive']
    });
    
    console.log('\n All Users:');
    console.table(allUsers);
    
  } catch (error) {
    console.error('Error connecting to database:');
    console.error(error);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

checkUsers();
