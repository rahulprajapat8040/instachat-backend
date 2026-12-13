import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { SendOTPDTO } from './dto/auth.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('send-otp')
  sendOTP(@Body() dto: SendOTPDTO) {
    return this.authService.sendOTP(dto);
  }
}
