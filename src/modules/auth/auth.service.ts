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
import {
  normalizePhone,
  notFoundMessage,
  parsePhoneNo,
  responseSender,
} from '@/lib/helpers/function.helper.js';
import {
  createLookupHash,
  decrypt,
  encrypt,
} from '@/lib/helpers/crypto.helper.js';
import { RESPONSE_MESSAGE } from '@/lib/constant/response-message.constant.js';
import { JwtService } from '@nestjs/jwt';
import { IDeviceUpsert, IJwtPayload } from '@/lib/interfaces/auth.interface.js';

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
    const { countryCode, phoneNo, email, otp, deviceId, deviceToken } = dto;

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

  async getMe(user: IJwtPayload) {
    const res = await this.userModel.findByPk(user.userId, {
      attributes: [
        'id',
        'firstName',
        'lastName',
        'countryCode',
        'email_encrypted',
        'phone_encrypted',
        'username',
        'bio',
      ],
    });

    if (!res) {
      throw new NotFoundException(notFoundMessage('User'));
    }
    const [email, phoneNo] = [
      decrypt(JSON.parse(res.email_encrypted)),
      decrypt(JSON.parse(res.phone_encrypted)),
    ];

    const { email_encrypted, phone_encrypted, ...payload } = res.dataValues;

    return responseSender(RESPONSE_MESSAGE.DATA_FETCHED, HttpStatus.OK, true, {
      ...payload,
      email,
      phoneNo: parsePhoneNo(payload.countryCode, phoneNo),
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
