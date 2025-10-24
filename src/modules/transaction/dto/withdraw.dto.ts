import { ApiProperty } from '@nestjs/swagger';

import { IsInt, Min } from 'class-validator';

export class WithdrawDto {
  @ApiProperty({ example: 100, description: 'Amount to withdraw' })
  @IsInt()
  @Min(1)
  amount: number;
}
