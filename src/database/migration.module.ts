import { Module } from '@nestjs/common';

import { MigrationsService } from './migration.service';

@Module({
  providers: [MigrationsService],
})
export class MigrationModule {}
