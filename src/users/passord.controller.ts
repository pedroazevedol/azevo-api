import { Controller, Patch, Param, Body, ParseIntPipe } from '@nestjs/common';
import { PasswordService } from './password.service';
import { UpdatePasswordDto } from './dto/update-password.dto';

@Controller('users/password')
export class PasswordController {
  constructor(private readonly passwordService: PasswordService) {}

  @Patch(':id')
  async updatePassword(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePasswordDto: UpdatePasswordDto,
  ) {
    await this.passwordService.updatePassword(id, updatePasswordDto.oldPassword, updatePasswordDto.newPassword);
    return { message: 'Senha atualizada com sucesso' };
  }
}
