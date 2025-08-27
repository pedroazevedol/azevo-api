import { Injectable, BadRequestException, UnauthorizedException, forwardRef, Inject } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
  const existingUser = await this.usersService.findByUsername(registerDto.username);
  if (existingUser) {
    throw new BadRequestException('Username already exists');
  }
  const hashedPassword = await bcrypt.hash(registerDto.password, 10);

  await this.usersService.create({ ...registerDto, password: hashedPassword });

  return { message: 'Usuário criado com sucesso' };
}

  async validateUser(username: string, password: string) {
    const user = await this.usersService.findByUsername(username);
    if (user && await bcrypt.compare(password, user.password)) {
      const { password, ...result } = user;
      return result;
    }
    throw new UnauthorizedException();
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByUsername(loginDto.username);
    if (!user) throw new UnauthorizedException('Usuário ou senha inválidos');

    const passwordMatch = await bcrypt.compare(loginDto.password, user.password);
    if (!passwordMatch) throw new UnauthorizedException('Usuário ou senha inválidos');

    const token = this.jwtService.sign({ sub: user.id, username: user.username });
    return { access_token: token };
  }
}
