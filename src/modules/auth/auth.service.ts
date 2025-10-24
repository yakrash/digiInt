import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

import { EntityManager } from '@mikro-orm/postgresql';
import * as bcrypt from 'bcrypt';
import { sign, SignOptions } from 'jsonwebtoken';

import { JwtPair, SessionStat } from './auth.interface';
import { getPasswordHash, verifyToken } from './auth.utils';
import { LoginDto } from './dto/login.dto';
import { LogoutDto } from './dto/logout.dto';
import { RegisterDto } from './dto/register.dto';
import {
  ACCESS_TIMEOUT,
  CHECK_SESSION_TOKEN_INTERVAL,
  DEFAULT_SESSION_ID,
  REFRESH_TIMEOUT,
} from '../../constants/auth.constants';
import {
  ERROR_REFRESH_TOKEN,
  ERROR_REGISTER_USER,
  ERROR_SESSION_NOT_FOUND,
  ERROR_USER_LOCKED,
  ERROR_USER_WITH_LOGIN_NOT_FOUND,
  ERROR_WRONG_PASSWORD,
} from '../../constants/errors.constants';
import { Session } from '../../database/entities/session.entity';
import { UserRole } from '../../database/entities/user.entity';
import { handleError } from '../../helpers/utils';
import jwtKeys from '../../utils/jwt-key';
import { UserItemDto } from '../user/dto/user-item.dto';
import { UserService } from '../user/user.service';

@Injectable()
export class AuthService {
  readonly logger = new Logger(AuthService.name);
  privateKey: string;
  publicKey: string;

  constructor(
    private readonly em: EntityManager,
    private readonly userService: UserService,
  ) {
    const { privateKey, publicKey } = jwtKeys.keys;
    this.privateKey = privateKey;
    this.publicKey = publicKey;

    setInterval(() => {
      this.checkSessionsToken()
        .then(({ total, totalRemoved }: SessionStat) => {
          this.logger.log(`sessions token checked ${total}, removed ${totalRemoved}`);
        })
        .catch((e) => {
          this.logger.error('catch error in checkSessionsToken', e);
        });
    }, CHECK_SESSION_TOKEN_INTERVAL * 1000);
  }

  async checkSessionsToken(): Promise<SessionStat> {
    const sessions = await this.em.findAll(Session);
    let totalRemoved = 0;
    for (const { id, refreshToken, login } of sessions) {
      if (!(await verifyToken(refreshToken, this.publicKey).catch(() => null))) {
        await this.em.nativeDelete(Session, { id });
        totalRemoved++;
        this.logger.log(`remove user [${login}] session id [${id}] with invalid refresh token`);
      }
    }
    return {
      totalRemoved,
      total: sessions.length,
    };
  }

  regenJwtPairByLogin({
    login,
    role = UserRole.USER,
    sessionId = DEFAULT_SESSION_ID,
  }: {
    login: string;
    role: string;
    sessionId: string;
  }): JwtPair {
    const accessToken = sign({ login, role, sessionId, type: 'access' }, this.privateKey, {
      algorithm: 'RS256',
      expiresIn: ACCESS_TIMEOUT,
    } as SignOptions);

    const refreshToken = sign({ login, role, sessionId, type: 'refresh' }, this.privateKey, {
      algorithm: 'RS256',
      expiresIn: REFRESH_TIMEOUT,
    } as SignOptions);

    return {
      access: accessToken,
      refresh: refreshToken,
    };
  }

  async register(payload: RegisterDto) {
    try {
      const login = await this.userService.cleanAndCheckLogin(payload.login);
      const password = await getPasswordHash(payload.password);

      return await this.userService.create({
        login,
        password,
        role: UserRole.USER,
      });
    } catch (err) {
      handleError(err, ERROR_REGISTER_USER, this.logger);
    }
  }

  async login(params: LoginDto): Promise<JwtPair> {
    const { password, sessionId = DEFAULT_SESSION_ID } = params;
    const login = params.login.toLowerCase().trim();
    const user = await this.userService.findByLogin(login);

    if (!user) throw new NotFoundException(ERROR_USER_WITH_LOGIN_NOT_FOUND(login));

    if (!user.password) {
      throw new ForbiddenException(ERROR_USER_LOCKED);
    }

    const isMatchPassword = await bcrypt.compare(password, user.password);
    if (!isMatchPassword) throw new UnauthorizedException(ERROR_WRONG_PASSWORD);

    const tokens = this.regenJwtPairByLogin({
      login,
      role: user.role as string,
      sessionId,
    });

    const session = await this.em.findOne(Session, { login, sessionId });
    if (session) {
      session.refreshToken = tokens.refresh;
    } else {
      const newSession = this.em.create(Session, {
        login,
        sessionId,
        refreshToken: tokens.refresh,
      });
      this.em.persist(newSession);
    }
    await this.em.flush();

    return tokens;
  }

  async logout({ login, sessionId }: LogoutDto): Promise<number> {
    return this.em.nativeDelete(Session, { login, sessionId });
  }

  async refresh(refreshToken: string): Promise<JwtPair> {
    const check = await verifyToken(refreshToken, this.publicKey).catch(() => {
      throw new BadRequestException(ERROR_REFRESH_TOKEN);
    });
    const user = await this.userService.findByLogin(check.login);
    if (!user) throw new NotFoundException(ERROR_USER_WITH_LOGIN_NOT_FOUND(check.login));

    const session = await this.em.findOne(Session, {
      refreshToken,
      login: check.login,
      sessionId: check.sessionId,
    });
    if (session) {
      const { login, sessionId } = session;
      const pair = this.regenJwtPairByLogin({
        login,
        role: check.role,
        sessionId,
      });
      session.refreshToken = pair.refresh;
      await this.em.flush();

      return pair;
    }

    throw new BadRequestException(ERROR_SESSION_NOT_FOUND);
  }

  async getUserInfoByToken(accessToken: string): Promise<UserItemDto> {
    const { login } = await verifyToken(accessToken, this.publicKey).catch(() => {
      throw new UnauthorizedException();
    });

    const user = await this.userService.findByLogin(login);

    if (!user) {
      throw new NotFoundException(ERROR_USER_WITH_LOGIN_NOT_FOUND(login));
    }

    return {
      id: user.id,
      login: user.login,
      role: user.role as UserRole,
      balance: user.balance,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
