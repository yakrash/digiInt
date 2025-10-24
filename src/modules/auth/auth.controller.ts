import { BadRequestException, Body, Controller, Get, HttpCode, Post, Req, Res } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';

import type { Request, Response } from 'express';

import { AuthService } from './auth.service';
import { setCookie } from './auth.utils';
import { JwtRefreshDto } from './dto/jwt-refresh.dto';
import { LoginDto } from './dto/login.dto';
import { LogoutDto } from './dto/logout.dto';
import { RegisterDto } from './dto/register.dto';
import {
  ACCESS_TOKEN_COOKIE_NAME,
  BRUTE_FORCE_LOGIN_DELAY,
  BRUTE_FORCE_LOGIN_LIMIT,
  BRUTE_FORCE_LOGIN_TTL,
  BRUTE_FORCE_WHOAMI_LIMIT,
  BRUTE_FORCE_WHOAMI_TTL,
} from '../../constants/auth.constants';
import { delay } from '../../utils/time';
import { UserItemDto } from '../user/dto/user-item.dto';

@ApiTags('Authorization')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 200 })
  @HttpCode(200)
  @Post('register')
  async register(@Body() body: RegisterDto) {
    return await this.authService.register(body);
  }

  @Throttle({
    default: {
      limit: +BRUTE_FORCE_LOGIN_LIMIT,
      ttl: +BRUTE_FORCE_LOGIN_TTL,
    },
  })
  @ApiOperation({
    summary: 'Log in (access token is installed in the cookie server!!!)',
  })
  @ApiResponse({ status: 200, type: JwtRefreshDto })
  @HttpCode(200)
  @Post('login')
  async login(@Body() body: LoginDto, @Res({ passthrough: true }) response: Response): Promise<JwtRefreshDto> {
    try {
      const tokens = await this.authService.login(body);
      setCookie(response, tokens.access);
      return {
        refreshToken: tokens.refresh,
      };
    } catch (e) {
      await delay(+BRUTE_FORCE_LOGIN_DELAY);
      throw e;
    }
  }

  @ApiOperation({ summary: 'Log out' })
  @ApiResponse({ status: 204 })
  @HttpCode(204)
  @Post('logout')
  async logout(
    @Body() body: LogoutDto,
    @Res({ passthrough: true }) response: Response,
    @Req() request: Request,
  ): Promise<number> {
    if ('cookies' in request) {
      const accessToken = request.cookies[ACCESS_TOKEN_COOKIE_NAME];
      const { login } = await this.authService.getUserInfoByToken(accessToken);
      if (login === body.login) {
        setCookie(response, '');
        return this.authService.logout(body);
      }
    }
    throw new BadRequestException();
  }

  @ApiOperation({ summary: 'Get a new access token' })
  @ApiResponse({ status: 200, type: JwtRefreshDto })
  @HttpCode(200)
  @Post('refresh')
  async refresh(@Body() { refreshToken }: JwtRefreshDto, @Res({ passthrough: true }) response: Response): Promise<JwtRefreshDto> {
    const tokens = await this.authService.refresh(refreshToken);
    setCookie(response, tokens.access);
    return {
      refreshToken: tokens.refresh,
    };
  }

  @Throttle({
    default: { limit: +BRUTE_FORCE_WHOAMI_LIMIT, ttl: +BRUTE_FORCE_WHOAMI_TTL },
  })
  @ApiOperation({
    summary: 'Get information about the user using an access token',
  })
  @ApiResponse({ status: 200, type: UserItemDto })
  @Get()
  async whoAmi(@Req() request: Request): Promise<UserItemDto> {
    if ('cookies' in request) {
      const accessToken = request.cookies[ACCESS_TOKEN_COOKIE_NAME];
      return this.authService.getUserInfoByToken(accessToken);
    }
    throw new BadRequestException();
  }
}
