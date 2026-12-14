import { OtpPurpose } from '@/lib/constant/enum.js';
import { ApiProperty, ApiPropertyOptional, IntersectionType } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { randomUUID } from 'crypto';

export class PhoneNoDTO {
  @ApiProperty({ example: '+91', description: 'selected country code' })
  @IsNotEmpty()
  @IsString()
  countryCode: string;

  @ApiProperty({ example: '987654321', description: 'user phone no' })
  @IsNotEmpty()
  @IsString()
  phoneNo: string;
}

export class SendOTPDTO {
  @ApiProperty({
    example: 'test@gmail.com',
    description: 'Email on which want to send otp',
  })
  @IsNotEmpty()
  @IsString()
  email: string;
}

export class DeviceDTO {
  @ApiProperty({ example: randomUUID(), description: 'Unique device id' })
  @IsNotEmpty()
  @IsString()
  deviceId: string;

  @ApiPropertyOptional({
    example: 'fcj-tokensdw-ers-ssslskeifc',
    description: 'fcm device token',
  })
  @IsOptional()
  deviceToken: string;
}

export class AuthDTO extends IntersectionType(
  PhoneNoDTO,
  SendOTPDTO,
  DeviceDTO,
) {
  @ApiProperty({ example: 'John', description: 'first name of the user' })
  @IsNotEmpty()
  @IsString()
  firstName: string;

  @ApiPropertyOptional({ example: 'doe', description: 'last name of the user' })
  @IsOptional()
  @IsString()
  lastName: string;

  @ApiProperty({ example: '123456', description: 'OTP for the verfication' })
  @IsNotEmpty()
  @MaxLength(6)
  otp: string;
}
