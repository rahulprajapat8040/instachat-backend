import { Module } from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { AuthController } from "./auth.controller.js";
import { OTPService } from "./otp.service.js";

@Module({ controllers: [AuthController], providers: [AuthService, OTPService] })
export class AuthModule {}