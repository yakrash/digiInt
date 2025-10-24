import { ApiProperty } from '@nestjs/swagger';

import { OptionalProps, PrimaryKey, Property } from '@mikro-orm/postgresql';

export class BaseEntity {
  [OptionalProps]?: 'id' | 'createdAt' | 'updatedAt';

  @PrimaryKey()
  @ApiProperty({ description: 'Unique identifier' })
  id!: number;

  @Property({ onCreate: () => new Date(), defaultRaw: 'now()' })
  @ApiProperty({ description: 'Timestamp when the entity was created' })
  createdAt = new Date();

  @Property({ onUpdate: () => new Date(), nullable: true, defaultRaw: 'now()' })
  @ApiProperty({ description: 'Timestamp when the entity was last updated', nullable: true })
  updatedAt?: Date;
}
