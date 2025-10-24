import { ACCESS_TIMEOUT } from '../constants/auth.constants';
import jwtKeys from '../utils/jwt-key';

export async function jwtConfig() {
  return {
    secret: jwtKeys.keys.publicKey,
    signOptions: { expiresIn: ACCESS_TIMEOUT },
  };
}
