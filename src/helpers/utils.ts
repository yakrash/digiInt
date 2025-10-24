import { HttpException, HttpStatus, Logger } from '@nestjs/common';

export function handleError(error: Error, message: string, logger: Logger): never {
  logger.error({ errorMessage: error.message, stack: error.stack }, message);

  if (error instanceof HttpException) {
    throw error;
  }

  throw new HttpException(message, HttpStatus.INTERNAL_SERVER_ERROR);
}
