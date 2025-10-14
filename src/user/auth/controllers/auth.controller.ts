import {
  Body,
  Controller,
  Headers,
  HttpCode,
  Ip,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';

import { AuthService } from '../services/auth.service';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { UAParser } from 'ua-parser-js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { SuccessResponse } from 'src/common/types/success-response';
import { AccessTokenData } from '../types/jwt';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  public async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
    @Headers('user-agent') userAgent?: string,
    @Ip() ip?: string,
  ): Promise<SuccessResponse<AccessTokenData>> {
    const device = this.getDeviceInfo(userAgent);

    const { accessToken, refreshToken, refreshExpiresIn } =
      await this.authService.register(
        dto.login,
        dto.email,
        dto.password,
        device,
        ip,
      );

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      maxAge: refreshExpiresIn,
    });

    return { message: 'User registered successfully', data: { accessToken } };
  }

  @Post('login')
  @HttpCode(200)
  public async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
    @Headers('user-agent') userAgent?: string,
    @Ip() ip?: string,
  ): Promise<SuccessResponse<AccessTokenData>> {
    const device = this.getDeviceInfo(userAgent);

    const { accessToken, refreshToken, refreshExpiresIn } =
      await this.authService.login(dto.email, dto.password, device, ip);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      maxAge: refreshExpiresIn,
    });

    return { message: 'User logged in successfully', data: { accessToken } };
  }

  @Post('refresh')
  @HttpCode(200)
  public async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Headers('user-agent') userAgent?: string,
    @Ip() ip?: string,
  ): Promise<SuccessResponse<AccessTokenData>> {
    const oldRefreshToken = req.cookies['refreshToken'] as string;
    const device = this.getDeviceInfo(userAgent);

    const { accessToken, refreshToken, refreshExpiresIn } =
      await this.authService.refresh(oldRefreshToken, device, ip);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      maxAge: refreshExpiresIn,
    });

    return { message: 'Token refreshed successfully', data: { accessToken } };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(200)
  public async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<SuccessResponse> {
    const refreshToken = req.cookies['refreshToken'] as string;

    await this.authService.logout(refreshToken);

    res.clearCookie('refreshToken');
    return { message: 'User logged out successfully' };
  }

  // --- Utils ---
  private getDeviceInfo(userAgent?: string): string {
    if (!userAgent) return 'unknown';

    const parser = new UAParser(userAgent);
    const result = parser.getResult();

    const os = result.os.name || 'Unknown OS';
    const osVersion = result.os.version || '';
    const browser = result.browser.name || 'Unknown Browser';
    const browserVersion = result.browser.major || '';

    return `${os} ${osVersion} / ${browser} ${browserVersion}`;
  }
}
