import { ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';

import { EntityManager, Populate } from '@mikro-orm/postgresql';

import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ERROR_CREATING_USER, ERROR_USER_EXIST, ERROR_USER_WITH_ID_NOT_FOUND } from '../../constants/errors.constants';
import { User } from '../../database/entities/user.entity';
import { handleError } from '../../helpers/utils';
import { getPasswordHash } from '../auth/auth.utils';

@Injectable()
export class UserService {
  readonly logger = new Logger(UserService.name);

  constructor(private readonly em: EntityManager) {}

  async create(payload: CreateUserDto) {
    try {
      const login = await this.cleanAndCheckLogin(payload.login);
      const { password, role } = payload;

      const newUser = this.em.create(User, {
        login,
        role,
        balance: 0,
      });
      newUser.password = await getPasswordHash(password);
      await this.em.persistAndFlush(newUser);

      return await this.findByLogin(login);
    } catch (err) {
      handleError(err, ERROR_CREATING_USER, this.logger);
    }
  }

  async findAll(): Promise<User[]> {
    return await this.em.findAll(User);
  }

  async findOne(id: number): Promise<User> {
    const user = await this.em.findOne(User, id);
    if (!user) {
      throw new NotFoundException(ERROR_USER_WITH_ID_NOT_FOUND(id));
    }
    return user;
  }

  async findByLogin(login: string, populate?: Populate<User>): Promise<User | null> {
    return await this.em.findOne(User, { login }, { populate });
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const user = await this.em.findOne(User, { id });
    if (!user) {
      throw new NotFoundException(ERROR_USER_WITH_ID_NOT_FOUND(id));
    }

    if (updateUserDto.password) {
      user.password = await getPasswordHash(updateUserDto.password);
    }

    const allowedFields = ['notificationsEnabled', 'preferredChannels'];

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(updateUserDto, field) && updateUserDto[field] !== undefined) {
        user[field] = updateUserDto[field];
      }
    }

    await this.em.flush();

    return user;
  }

  async cleanAndCheckLogin(login: string) {
    login = login.toLowerCase().trim();
    const user = await this.findByLogin(login);
    if (user) {
      throw new ConflictException(ERROR_USER_EXIST);
    }
    return login;
  }
}
