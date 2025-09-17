// check-db-config.ts
import { DataSource } from 'typeorm';
import { User } from '../src/users/entities/user.entity';

async function checkDbConfig() {
  const AppDataSource = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgress',
    password: 'Nirav@1996',
    database: 'postgress',
    entities: [User],
    synchronize: false,
    logging: true
  });

  try {
    await AppDataSource.initialize();
    
    const userRepository = AppDataSource.getRepository(User);
    const users = await userRepository.find({ select: ['email', 'role', 'isActive'] });
    
    console.log('Users in database:');
    console.table(users);
    
  } catch (error) {
    console.error('Error connecting to database:');
    console.error(error);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

checkDbConfig();
