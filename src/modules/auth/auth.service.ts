import { BadRequestException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Device, User } from '../database/models/index.js';
import { OTPService } from './otp.service.js';
import { AuthDTO, SendOTPDTO } from './dto/auth.dto.js';
import {
  normalizePhone,
  responseSender,
} from '@/lib/helpers/function.helper.js';
import { createLookupHash, encrypt } from '@/lib/helpers/crypto.helper.js';
import { RESPONSE_MESSAGE } from '@/lib/constant/response-message.constant.js';
import { JwtService } from '@nestjs/jwt';
import { IDeviceUpsert } from '@/lib/interfaces/auth.interface.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(Device) private readonly deviceModel: typeof Device,
    @InjectModel(User) private readonly userModel: typeof User,
    private readonly otpService: OTPService,
    private readonly jwtService: JwtService,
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
    const {
      firstName,
      lastName,
      countryCode,
      phoneNo,
      email,
      otp,
      deviceId,
      deviceToken,
    } = dto;

    const isValid = await this.otpService.verifyOTP(email, otp);

    if (!isValid) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    const phone = normalizePhone(countryCode, phoneNo);

    const [phoneHash, encryptPhone, emailHash, encryptEmail] = [
      createLookupHash(phone),
      encrypt(phone),
      createLookupHash(email),
      encrypt(email),
    ];

    const [user, created] = await this.userModel.findOrCreate({
      where: {
        phone_lookup_hash: phoneHash,
      },
      defaults: {
        firstName,
        lastName,
        countryCode,
        phone_encrypted: JSON.stringify(encryptPhone),
        phone_lookup_hash: phoneHash,
        email_encrypted: JSON.stringify(encryptEmail),
        email_lookup_hash: emailHash,
      },
    });
    const { accessToken, refreshToken } = await this.generateAuthTokens({
      userId: user.id,
      deviceId,
    });
    
    const refreshHash = createLookupHash(refreshToken);
    
    await this.upsertDeviceInfo({
      userId: user.id,
      deviceId,
      deviceToken,
      otp,
      refreshHash,
    });

    const statusCode = created ? HttpStatus.CREATED : HttpStatus.OK;

    return responseSender(RESPONSE_MESSAGE.USER_ONBOARD, statusCode, true, {
      accessToken,
      refreshHash,
    });
  }

  // private async findUserByPhoneNo(normalizePhone: string) {
  //   const hash = createLookupHash(normalizePhone);
  //   return this.userModel.findOne({ where: { phone_lookup_hash: hash } });
  // }

  // private async findUserByEmail(email: string) {
  //   const hash = createLookupHash(email);
  //   return this.userModel.findOne({ where: { email_lookup_hash: hash } });
  // }

  private async upsertDeviceInfo({
    userId,
    deviceId,
    deviceToken,
    refreshHash,
    otp,
  }: IDeviceUpsert) {
    const device = await this.deviceModel.upsert({
      userId,
      deviceId,
      deviceToken,
      refreshHash,
      otp,
    });
    return device;
  }

  private async generateAuthTokens(data: { userId: string; deviceId: string }) {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(data, {
        secret: process.env.JWT_ACCESS_SECRET,
        expiresIn: '15m',
      }),
      this.jwtService.signAsync(data, {
        secret: process.env.JWT_REFRESH_EXPIRES,
        expiresIn: '7d',
      }),
    ]);
    return { accessToken, refreshToken };
  }
}
