import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthDTO, SendOTPDTO } from './dto/auth.dto.js';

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
}
