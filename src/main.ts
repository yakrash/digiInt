import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import cookieParser from 'cookie-parser';
import { Logger, LoggerErrorInterceptor } from 'nestjs-pino';
import { writeFileSync } from 'node:fs';

import { AppModule } from './app.module';
import jwtKeys from './utils/jwt-key';

async function bootstrap() {
  await jwtKeys.init();

  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });
  const config: ConfigService = app.get(ConfigService);
  const port: number = config.get<number>('PORT') || 3333;
  const apiPrefix = config.get<string>('API_PREFIX') || 'api';

  app.setGlobalPrefix(apiPrefix);
  app.use(cookieParser());
  app.useLogger(app.get(Logger));
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, enableDebugMessages: true }));
  app.useGlobalInterceptors(new LoggerErrorInterceptor());
  app.enableShutdownHooks();

  const allowedOrigins = config.get<string>('CORS_ORIGINS')?.split(',');
  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });

  if (config.get<string>('NODE_ENV') === 'dev') {
    setupSwagger(app);
  }

  await app.listen(port);
}

bootstrap();

function setupSwagger(app: INestApplication) {
  const configSwagger = new DocumentBuilder().setTitle('Temp').setDescription('Temp desc').setVersion('1.0.0').build();

  const document = SwaggerModule.createDocument(app, configSwagger);
  writeFileSync('./swagger.json', JSON.stringify(document, null, 2));
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: { docExpansion: 'none' },
  });
}
