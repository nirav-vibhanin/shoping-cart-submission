import { Injectable, ConflictException, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { validatePassword, hashPassword } from '../common/utils/password.utils';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    try {
      const existingUser = await this.findByEmail(createUserDto.email);
      if (existingUser) {
        throw new ConflictException('Email already in use');
      }
      
      const user = this.usersRepository.create({
        ...createUserDto,
        password: createUserDto.password,
        isActive: true,
        isEmailVerified: false,
        tokenVersion: 1
      });
      
      const savedUser = await this.usersRepository.save(user);
      
      const { password, ...userWithoutPassword } = savedUser;
      
      return savedUser;
      
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to create user');
    }
  }

  async findByEmail(email: string, withPassword = false): Promise<User | null> {
    try {
      const query = this.usersRepository.createQueryBuilder('user')
        .where('user.email = :email', { email });
      
      if (withPassword) {
        query.addSelect(['user.password']);
      }
      
      const user = await query.getOne();
      
      if (!user) {
        return null;
      }
      
      return user;
    } catch (error) {
      return null;
    }
  }

  async findOne(id: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async updateTokenVersion(userId: string, tokenVersion: number): Promise<void> {
    await this.usersRepository.update(userId, { tokenVersion });
  }

  async findAll(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const [users, total] = await this.usersRepository.findAndCount({
      skip,
      take: limit,
      select: ['id', 'name', 'email', 'role', 'isActive', 'createdAt', 'updatedAt'],
    });

    return {
      data: users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async updateProfile(id: string, updateData: Partial<User>): Promise<User> {
    const user = await this.findById(id);
    Object.assign(user, updateData);
    user.updatedAt = new Date();
    return this.usersRepository.save(user);
  }

  async updatePassword(id: string, newPassword: string): Promise<void> {
    const user = await this.findById(id);
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.updatedAt = new Date();
    await this.usersRepository.save(user);
  }

  async deactivateUser(id: string): Promise<User> {
    const user = await this.findById(id);
    user.isActive = false;
    user.updatedAt = new Date();
    return this.usersRepository.save(user);
  }

  async activateUser(id: string): Promise<User> {
    const user = await this.findById(id);
    user.isActive = true;
    user.updatedAt = new Date();
    return this.usersRepository.save(user);
  }

  async getUserStats() {
    const totalUsers = await this.usersRepository.count();
    const activeUsers = await this.usersRepository.count({ where: { isActive: true } });
    const adminUsers = await this.usersRepository.count({ where: { role: UserRole.ADMIN } });
    
    const recentUsers = await this.usersRepository.find({
      order: { createdAt: 'DESC' },
      take: 10,
    });
    
    return {
      totalUsers,
      activeUsers,
      inactiveUsers: totalUsers - activeUsers,
      adminUsers,
      regularUsers: totalUsers - adminUsers,
      recentUsers,
    };
  }
}
