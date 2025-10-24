import { Injectable, NotFoundException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';

import { ExtractJwt, Strategy } from 'passport-jwt';

import type { JwtValidate } from './jwt.types';
import { ACCESS_TOKEN_COOKIE_NAME } from '../../../constants/auth.constants';
import { ERROR_USER_WITH_LOGIN_NOT_FOUND } from '../../../constants/errors.constants';
import jwtKeys from '../../../utils/jwt-key';
import { UserService } from '../../user/user.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly usersService: UserService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req) => {
          return req && req.cookies ? req.cookies[ACCESS_TOKEN_COOKIE_NAME] : null;
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: jwtKeys.keys.publicKey,
    });
  }

  async validate({ login }): Promise<JwtValidate> {
    const user = await this.usersService.findByLogin(login);
    if (!user) {
      throw new NotFoundException(ERROR_USER_WITH_LOGIN_NOT_FOUND(login));
    }
    return {
      id: user.id,
      role: user.role,
      login: user.login,
    };
  }
}
