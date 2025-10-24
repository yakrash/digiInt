import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { ACCESS_TIMEOUT } from '../../constants/auth.constants';
import jwtKeys from '../../utils/jwt-key';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    JwtModule.register({
      secret: jwtKeys.keys.publicKey,
      signOptions: {
        expiresIn: ACCESS_TIMEOUT,
      },
    }),
    UserModule,
  ],
  exports: [JwtModule],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
})
export class AuthModule {}
