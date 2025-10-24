import { ApiProperty } from '@nestjs/swagger';

import { Enum, Index, Unique } from '@mikro-orm/core';
import { Entity, Property } from '@mikro-orm/postgresql';

import { BaseEntity } from './base.entity';

export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
}

@Entity({ tableName: 'users' })
export class User extends BaseEntity {
  @Property()
  @Unique()
  @ApiProperty({ description: 'Login name of the user', required: true })
  login!: string;

  @Property({ nullable: true, hidden: true })
  @ApiProperty({ description: 'Password of the user' })
  password?: string;

  @Enum({ items: () => UserRole, default: UserRole.USER })
  @ApiProperty({ description: 'User role', enum: UserRole })
  role: UserRole = UserRole.USER;

  @Property({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  @Index()
  @ApiProperty({ description: 'User account balance' })
  balance: number = 0;
}
