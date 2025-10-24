import { Entity, Property, Unique } from '@mikro-orm/core';

import { BaseEntity } from './base.entity';
import { DEFAULT_SESSION_ID } from '../../constants/auth.constants';

@Entity({ tableName: 'sessions' })
export class Session extends BaseEntity {
  @Property()
  @Unique({ properties: ['login', 'sessionId'] })
  login: string;

  @Property({ default: DEFAULT_SESSION_ID })
  sessionId: string;

  @Property({ columnType: 'text' })
  refreshToken: string;
}
