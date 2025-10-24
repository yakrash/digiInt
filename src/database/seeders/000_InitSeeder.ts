import { Logger } from '@nestjs/common';

import { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';

import { getPasswordHash } from '../../modules/auth/auth.utils';
import { User, UserRole } from '../entities/user.entity';
import 'dotenv/config';

export class InitSeeder extends Seeder {
  readonly logger = new Logger(InitSeeder.name);

  async run(em: EntityManager): Promise<void> {
    const existingUser = await em.findOne(User, { login: 'admin' });

    if (!existingUser) {
      const password = process.env.ADMIN_PASSWORD || '12345';
      const hashedPassword = await getPasswordHash(password);

      em.create(User, {
        login: 'admin@test.com',
        password: hashedPassword,
        role: UserRole.ADMIN,
        balance: 0,
      });

      await em.flush();
      this.logger.log('Admin user created.');
    } else {
      this.logger.log('Admin user already exists.');
    }
  }
}
