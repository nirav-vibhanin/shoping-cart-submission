import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as path from 'path';
import * as fs from 'fs';

const testUploadsPath = path.join(__dirname, '..', 'test-uploads');
if (!fs.existsSync(testUploadsPath)) {
  fs.mkdirSync(testUploadsPath, { recursive: true });
}

const testModule = Test.createTestingModule({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env.test',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: +configService.get<number>('DB_PORT', 5432),
        username: configService.get('DB_USERNAME', 'postgres'),
        password: configService.get('DB_PASSWORD', 'postgres'),
        database: configService.get('DB_NAME', 'test_shopping_cart'),
        entities: [__dirname + '/../src/**/*.entity{.ts,.js}'],
        synchronize: true,
        dropSchema: true,
      }),
      inject: [ConfigService],
    }),
  ],
});

let app: INestApplication;

beforeAll(async () => {
  const moduleFixture = await testModule.compile();
  app = moduleFixture.createNestApplication();
  await app.init();
});

afterAll(async () => {
  await app.close();
  if (fs.existsSync(testUploadsPath)) {
    fs.rmSync(testUploadsPath, { recursive: true, force: true });
  }
});

export { app };
