import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './users.entity';
import { AuthModule } from '../auth/auth.module';
import { PasswordService } from './password.service';
import { PasswordController } from './passord.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    forwardRef(() => AuthModule),
  ],
  providers: [UsersService, PasswordService],
  controllers: [UsersController, PasswordController],
  exports: [UsersService, PasswordService],
})
export class UsersModule {}
