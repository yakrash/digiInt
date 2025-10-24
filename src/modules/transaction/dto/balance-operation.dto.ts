import { ApiProperty } from '@nestjs/swagger';

import { IsInt, Min } from 'class-validator';

export class BalanceOperationDto {
  @ApiProperty({ example: 1, description: 'User ID' })
  @IsInt()
  userId: number;

  @ApiProperty({ example: 200, description: 'Amount' })
  @IsInt()
  @Min(1)
  amount: number;
}
