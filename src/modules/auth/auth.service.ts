import { HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Device, User } from '../database/models/index.js';
import { OTPService } from './otp.service.js';
import { AuthDTO, SendOTPDTO } from './dto/auth.dto.js';
import { OtpPurpose } from '@/lib/constant/enum.js';
import {
  normalizePhone,
  responseSender,
} from '@/lib/helpers/function.helper.js';
import { createLookupHash } from '@/lib/helpers/crypto.helper.js';
import { RESPONSE_MESSAGE } from '@/lib/constant/response-message.constant.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(Device) private readonly deviceModel: typeof Device,
    @InjectModel(User) private readonly userModel: typeof User,
    private readonly otpService: OTPService,
  ) {}

  async sendOTP(dto: SendOTPDTO) {
    const { email } = dto;
    const otp = await this.otpService.sendOTP(email);
    return responseSender(
      RESPONSE_MESSAGE.OTP_SENT,
      HttpStatus.CREATED,
      true,
      otp,
    );
  }

  async registerOrLogin(dto: AuthDTO) {
    const {} = dto;
  }

  private async findUserByPhoneNo(normalizePhone: string) {
    const hash = createLookupHash(normalizePhone);
    return this.userModel.findOne({ where: { phone_lookup_hash: hash } });
  }
}
