import * as Joi from 'joi';

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string().required(),
  BASE_URL: Joi.string().required(),
  PORT: Joi.number().port().default(3333),
  API_PREFIX: Joi.string().required(),
  ADMIN_PASSWORD: Joi.string().required(),

  LOG_LEVEL: Joi.string().required(),
  LOG_PATH: Joi.string().required(),

  POSTGRES_HOST: Joi.string().required(),
  POSTGRES_PORT: Joi.number().port().default(5432),
  POSTGRES_USER: Joi.string().required(),
  POSTGRES_PASSWORD: Joi.string().required(),
  POSTGRES_DB: Joi.string().required(),

  ACCESS_TIMEOUT: Joi.string().required(),
  REFRESH_TIMEOUT: Joi.string().required(),
  STORE_PATH: Joi.string().required(),
});

export const validationOptions = {
  allowUnknown: true,
  abortEarly: true,
};
