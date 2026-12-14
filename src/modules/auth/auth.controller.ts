import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthDTO, SendOTPDTO } from './dto/auth.dto.js';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '@/config/guards/jwt-auth.guard.js';
import { CurrentUser } from '@/config/decorators/current-user.decorator.js';
import type { IJwtPayload } from '@/lib/interfaces/auth.interface.js';

@ApiBearerAuth('access-token')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('send-otp')
  sendOTP(@Body() dto: SendOTPDTO) {
    return this.authService.sendOTP(dto);
  }

  @Post('onboard')
  registerOrLogin(@Body() dto: AuthDTO) {
    return this.authService.registerOrLogin(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  getUserInfo(@CurrentUser() user: IJwtPayload) {
    return this.authService.getMe(user);
  }
}
