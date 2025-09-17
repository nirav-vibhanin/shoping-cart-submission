import { Injectable, UnauthorizedException, ConflictException, BadRequestException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { User } from '../users/entities/user.entity';
import { LoginResponseDto } from './dto/login-response.dto';
import { validatePassword } from '../common/utils/password.utils';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async login(loginDto: LoginDto): Promise<LoginResponseDto> {
    console.log('\n=== Login Attempt ===');
    console.log('Email:', loginDto.email);

    const user = await this.usersService.findByEmail(loginDto.email, true);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    const isPasswordValid = await user.validatePassword(loginDto.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Create JWT payload
    const payload = { 
      sub: user.id, 
      email: user.email, 
      role: user.role,
      tokenVersion: user.tokenVersion || 1,
    };

    const token = this.jwtService.sign(payload);
    const { password, ...userData } = user;

    return {
      accessToken: token,
      user: userData,
    };
  }

  async register(registerDto: RegisterDto): Promise<LoginResponseDto> {
    console.log('\n=== Registration Attempt ===');

    const passwordValidation = validatePassword(registerDto.password);
    if (!passwordValidation.isValid) {
      throw new BadRequestException(passwordValidation.error);
    }

    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new ConflictException('Email already in use');
    }

    const user = await this.usersService.create({
      ...registerDto,
      isActive: true,
      isEmailVerified: false,
    });

    const payload = { 
      sub: user.id, 
      email: user.email, 
      role: user.role,
      tokenVersion: user.tokenVersion || 1,
    };

    const token = this.jwtService.sign(payload);
    const { password, ...userData } = user;

    return {
      accessToken: token,
      user: userData,
    };
  }

  async logout(userId: string): Promise<{ message: string }> {
    return { message: 'Logged out successfully' };
  }

  async getProfile(userId: string): Promise<Partial<User>> {
    const user = await this.usersService.findOne(userId);
    if (!user) {
      throw new BadRequestException('User not found');
    }
    const { password, tokenVersion, ...result } = user;
    return result;
  }

  async refreshToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const payload = this.jwtService.verify(refreshToken, { secret: this.configService.get('JWT_REFRESH_SECRET') });
      const user = await this.usersService.findOne(payload.sub);
      
      if (!user || !user.isActive) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const newAccessToken = this.jwtService.sign(
        { sub: user.id, email: user.email, role: user.role },
        { secret: this.configService.get('JWT_SECRET'), expiresIn: '15m' }
      );

      const newRefreshToken = this.jwtService.sign(
        { sub: user.id, tokenVersion: user.tokenVersion },
        { secret: this.configService.get('JWT_REFRESH_SECRET'), expiresIn: '7d' }
      );

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

}
