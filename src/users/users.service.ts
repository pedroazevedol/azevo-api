// src/users/users.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository, DataSource, EntityManager } from 'typeorm';
import { User } from './users.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private dataSource: DataSource,
  ) {}

  // Criação de usuário com transação
  async create(user: Partial<User>): Promise<User> {
    return this.dataSource.transaction(async (manager: EntityManager) => {
      const newUser = manager.create(User, user);
      return manager.save(newUser);
    });
  }

  async findByUsername(username: string): Promise<User | undefined> {
    const user = await this.usersRepository.findOne({ where: { username } });
    return user ?? undefined;
  }

  async findById(id: number): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findAll(): Promise<Partial<User>[]> {
    return this.usersRepository.find({ select: ['id', 'username', 'email', 'name'] });
  }

  async updateUser(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Usuário não encontrado');
    Object.assign(user, updateUserDto);
    return this.usersRepository.save(user);
  }

  async updatePassword(id: number, hashedPassword: string): Promise<void> {
    await this.dataSource.transaction(async (manager: EntityManager) => {
      const user = await manager.findOne(User, { where: { id } });
      if (!user) throw new NotFoundException('User not found');
      user.password = hashedPassword;
      user.changed_at = new Date();
      await manager.save(user);
    });
  }
}
