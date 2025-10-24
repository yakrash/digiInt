import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { MikroOrmModule } from '@mikro-orm/nestjs';
import { LoggerModule } from 'nestjs-pino';

import { AppController } from './app.controller';
import { validationOptions, validationSchema } from './configs/env.validation';
import mikroOrmConfig from './configs/mikro-orm.config';
import { pinoConfig } from './configs/pino.config';
import { BRUTE_FORCE_DEFAULT_LIMIT, BRUTE_FORCE_DEFAULT_TTL } from './constants/auth.constants';
import { MigrationModule } from './database/migration.module';
import { AuthModule } from './modules/auth/auth.module';
import { JwtGlobalGuard } from './modules/auth/guards/jwt-global.guard';
import { RoleGlobalGuard } from './modules/auth/guards/role-global.guard';
import { TransactionModule } from './modules/transaction/transaction.module';
import { UserModule } from './modules/user/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validationSchema,
      validationOptions,
    }),
    LoggerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        pinoHttp: pinoConfig(
          configService.get('LOG_LEVEL') ?? 'debug',
          configService.get('NODE_ENV') ?? 'production',
          configService.get('LOG_PATH') ?? './file.log',
        ),
      }),
    }),
    MikroOrmModule.forRoot(mikroOrmConfig),
    ThrottlerModule.forRoot([
      {
        ttl: +BRUTE_FORCE_DEFAULT_TTL,
        limit: +BRUTE_FORCE_DEFAULT_LIMIT,
      },
    ]),
    MigrationModule,
    UserModule,
    AuthModule,
    TransactionModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtGlobalGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RoleGlobalGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
