import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { BalanceOperationDto } from './dto/balance-operation.dto';
import { WithdrawDto } from './dto/withdraw.dto';
import { TransactionService } from './transaction.service';
import { User, UserRole } from '../../database/entities/user.entity';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { Roles } from '../../decorators/roles.decorator';

@ApiTags('transactions')
@Controller('transactions')
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Post('withdraw')
  @ApiOperation({ summary: 'Withdraw user balance' })
  @ApiResponse({ status: 200, type: User })
  @Roles([UserRole.USER, UserRole.ADMIN])
  async withdraw(@Body() dto: WithdrawDto, @CurrentUser('id') userId: number): Promise<User> {
    return this.transactionService.withdraw(dto, userId);
  }

  @Post('deposit')
  @ApiOperation({ summary: 'Deposit user balance' })
  @ApiResponse({ status: 200, type: User })
  @Roles([UserRole.ADMIN])
  async deposit(@Body() dto: BalanceOperationDto): Promise<User> {
    return this.transactionService.deposit(dto);
  }
}
