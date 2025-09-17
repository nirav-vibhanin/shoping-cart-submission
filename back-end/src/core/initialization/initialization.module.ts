import { Module } from '@nestjs/common';
import { InitializationService } from './initialization.service';
import { UsersModule } from '../../users/users.module';

@Module({
  imports: [UsersModule],
  providers: [InitializationService],
  exports: [InitializationService],
})
export class InitializationModule {}
