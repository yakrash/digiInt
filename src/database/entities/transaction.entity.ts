import { ApiProperty } from '@nestjs/swagger';

import { Entity, Enum, Index, ManyToOne, Property } from '@mikro-orm/postgresql';

import { BaseEntity } from './base.entity';
import { User } from './user.entity';

export enum TransactionAction {
  DEBIT = 'DEBIT',
  CREDIT = 'CREDIT',
}

@Entity({ tableName: 'transactions' })
@Index({ properties: ['user'] })
export class Transaction extends BaseEntity {
  @ManyToOne(() => User)
  @ApiProperty({ description: 'User associated with this transaction' })
  user!: User;

  @Enum(() => TransactionAction)
  @ApiProperty({ enum: TransactionAction })
  action!: TransactionAction;

  @Property({ type: 'decimal', precision: 12, scale: 2 })
  @ApiProperty({ description: 'Amount of the transaction' })
  amount!: number;
}
