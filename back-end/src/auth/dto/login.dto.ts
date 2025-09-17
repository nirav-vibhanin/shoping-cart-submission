import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { IsValidPassword } from '../../common/decorators/password-validator.decorator';

export class LoginDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  @IsValidPassword()
  password: string;
}
