import { RedisService } from '@/infra/redis/redis.service.js';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { createHmac, randomInt, timingSafeEqual } from 'crypto';

@Injectable()
export class OTPService {
  private readonly otpSecret = process.env.OTP_SECRET!;

  private readonly otpExpiry = Number(process.env.OTP_EXPIRY_SECONDS ?? 300);

  private readonly maxAttempts = Number(process.env.OTP_MAX_ATTEMPTS ?? 5);

  private readonly resendCooldown = Number(
    process.env.OTP_RESEND_COOLDOWN ?? 60,
  );

  constructor(private readonly redisService: RedisService) {}

  private generateOtp(): string {
    return randomInt(0, 1_000_000).toString().padStart(6, '0');
  }

  private hashOTP(identifier: string, otp: string): string {
    return createHmac('sha256', this.otpSecret)
      .update(`${identifier}:${otp}`)
      .digest('hex');
  }

  private safeCompare(a: string, b: string): boolean {
    const bufferA = Buffer.from(a, 'hex');
    const bufferB = Buffer.from(b, 'hex');

    return (
      bufferA.length === bufferB.length && timingSafeEqual(bufferA, bufferB)
    );
  }

  async sendOTP(identifier: string) {
    const cooldownKey = `otp:cooldown:${identifier}`;
    const otpKey = `otp:${identifier}`;

    const cooldown = await this.redisService.get(cooldownKey);

    if (cooldown) {
      throw new BadRequestException(
        'Please wait before requesting another OTP',
      );
    }

    const otp = this.generateOtp();

    const hashedOtp = this.hashOTP(identifier, otp);

    await this.redisService.set(
      identifier,
      JSON.stringify({
        hash: hashedOtp,
        attempts: 0,
      }),
      300,
    );

    await this.redisService.set(cooldownKey, '1', this.resendCooldown);
    return otp;
  }

  async verifyOTP(identifier: string, value: string) {
    const otpKey = `otp:${identifier}`;

    const stored = await this.redisService.get(otpKey);

    if (!stored) {
      throw new NotFoundException('OTP is not sent');
    }

    const data = JSON.parse(stored);

    if (data.attempts >= this.maxAttempts) {
      await this.redisService.del(otpKey);

      throw new BadRequestException('Maximum OTP attempts exceeded');
    }

    const inputHash = this.hashOTP(identifier, value);

    if (!this.safeCompare(data.hash, inputHash)) {
      data.attempts += 1;

      if (data.attempts >= this.maxAttempts) {
        await this.redisService.del(otpKey);
      } else {
        await this.redisService.set(
          otpKey,
          JSON.stringify(data),
          this.otpExpiry,
        );
      }

      return false;
    }

    await this.redisService.del(otpKey);

    return true;
  }
}
