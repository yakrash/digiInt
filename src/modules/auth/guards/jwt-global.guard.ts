import { ExecutionContext, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthGuard } from '@nestjs/passport';

import { ACCESS_TOKEN_COOKIE_NAME } from '../../../constants/auth.constants';
import jwtKeys from '../../../utils/jwt-key';
import { verifyToken } from '../auth.utils';

@Injectable()
export class JwtGlobalGuard extends AuthGuard('jwt') {
  constructor(private readonly configService: ConfigService) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const request = context.getArgs()[0];
    const url = request.url.split('?')[0];
    const cookies = request.cookies;
    if ('args' in context) {
      const apiPrefix = this.configService.get<string>('API_PREFIX');

      switch (url) {
        case `/${apiPrefix}/auth/login`:
        case `/${apiPrefix}/auth/verify`:
        case `/${apiPrefix}/auth/register`:
          return true;
        case `/${apiPrefix}/auth/refresh`: {
          const access = cookies[ACCESS_TOKEN_COOKIE_NAME];
          return verifyToken(access, jwtKeys.keys.publicKey)
            .then(() => true)
            .catch((err) => err.name === 'TokenExpiredError');
        }
      }
    }
    return super.canActivate(context);
  }
}
