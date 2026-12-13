import {
  BadRequestException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Device, User } from '../database/models/index.js';
import { OTPService } from './otp.service.js';
import { AuthDTO, SendOTPDTO } from './dto/auth.dto.js';
import { OtpPurpose } from '@/lib/constant/enum.js';
import {
  normalizePhone,
  responseSender,
} from '@/lib/helpers/function.helper.js';
import { createLookupHash, encrypt } from '@/lib/helpers/crypto.helper.js';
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
    const { firstName, lastName, countryCode, phoneNo, email, otp } = dto;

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

    const statusCode = created ? HttpStatus.CREATED : HttpStatus.OK;

    return responseSender(
      RESPONSE_MESSAGE.USER_ONBOARD,
      statusCode,
      true,
      user,
    );
  }

  private async findUserByPhoneNo(normalizePhone: string) {
    const hash = createLookupHash(normalizePhone);
    return this.userModel.findOne({ where: { phone_lookup_hash: hash } });
  }

  private async findUserByEmail(email: string) {
    const hash = createLookupHash(email);
    return this.userModel.findOne({ where: { email_lookup_hash: hash } });
  }
}
