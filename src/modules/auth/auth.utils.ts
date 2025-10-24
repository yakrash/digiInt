import * as bcrypt from 'bcrypt';
import { Response } from 'express';
import { verify } from 'jsonwebtoken';

import type { JwtTokenPayload } from './auth.interface';
import { ACCESS_TOKEN_COOKIE_MAX_AGE, ACCESS_TOKEN_COOKIE_NAME } from '../../constants/auth.constants';

export function setCookie(response: Response, value: string) {
  if ('cookie' in response) {
    response.cookie(ACCESS_TOKEN_COOKIE_NAME, value, {
      httpOnly: true,
      maxAge: +ACCESS_TOKEN_COOKIE_MAX_AGE,
    });
  }
}

export async function verifyToken(token: string, publicKey: string): Promise<JwtTokenPayload> {
  return new Promise((resolve, reject) => {
    verify(token, publicKey, (err, decoded) => {
      if (err) reject(err);
      resolve(decoded as JwtTokenPayload);
    });
  });
}

export async function getPasswordHash(password: string): Promise<string> {
  const salt = await bcrypt.genSalt();
  return bcrypt.hash(password, salt);
}
