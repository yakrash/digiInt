import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { MikroORM } from '@mikro-orm/core';

@Injectable()
export class MigrationsService implements OnModuleInit {
  readonly logger = new Logger(MigrationsService.name);

  constructor(
    private readonly orm: MikroORM,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit() {
    const env = this.configService.get<string>('NODE_ENV');
    if (env !== 'local') {
      const migrator = this.orm.getMigrator();
      await migrator.up();
      this.logger.log('Migrations applied successfully');
    } else {
      this.logger.log('Development mode, migrations not applied');
    }
  }
}
