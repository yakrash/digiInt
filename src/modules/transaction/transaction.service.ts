import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';

import { LockMode } from '@mikro-orm/core';
import { EntityManager } from '@mikro-orm/postgresql';

import { BalanceOperationDto } from './dto/balance-operation.dto';
import { WithdrawDto } from './dto/withdraw.dto';
import { Transaction, TransactionAction } from '../../database/entities/transaction.entity';
import { User } from '../../database/entities/user.entity';
import { handleError } from '../../helpers/utils';

@Injectable()
export class TransactionService {
  readonly logger = new Logger(TransactionService.name);

  constructor(private readonly em: EntityManager) {}

  async withdraw(payload: WithdrawDto, userId): Promise<User> {
    const { amount } = payload;
    try {
      return await this.em.transactional(async (em) => {
        const user = await em.findOne(User, { id: userId }, { lockMode: LockMode.PESSIMISTIC_WRITE });
        if (!user) throw new NotFoundException(`User ${userId} not found`);
        if (user.balance < amount) throw new BadRequestException('Insufficient balance');

        user.balance -= amount;
        await em.persistAndFlush(user);

        const transaction = em.create(Transaction, {
          user,
          amount,
          action: TransactionAction.DEBIT,
        });
        await em.persistAndFlush(transaction);

        return user;
      });
    } catch (error) {
      handleError(error, 'Withdraw error', this.logger);
    }
  }

  async deposit(payload: BalanceOperationDto): Promise<User> {
    const { userId, amount } = payload;

    try {
      return await this.em.transactional(async (em) => {
        const user = await em.findOne(User, { id: userId }, { lockMode: LockMode.PESSIMISTIC_WRITE });
        if (!user) throw new NotFoundException(`User ${userId} not found`);

        user.balance += amount;
        await em.persistAndFlush(user);

        const transaction = em.create(Transaction, {
          user,
          amount,
          action: TransactionAction.CREDIT,
        });
        await em.persistAndFlush(transaction);

        return user;
      });
    } catch (error) {
      handleError(error, 'Withdraw error', this.logger);
    }
  }
}
