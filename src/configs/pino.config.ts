import { Options } from 'pino-http';

export const pinoConfig = (level: string, env: string, path: string): Options => ({
  level,
  transport:
    env === 'local'
      ? {
          target: 'pino-pretty',
          options: {
            singleLine: true,
          },
        }
      : {
          targets: [
            {
              target: 'pino/file',
              options: {
                destination: path,
                mkdir: true,
                append: true,
              },
              level,
            },
            {
              target: 'pino/file',
              level,
            },
          ],
        },
  serializers: {
    req: (req) => ({
      id: req.id,
      method: req.method,
      url: req.url,
      body: req.raw.body,
      query: req.raw.query,
    }),
    res: (res) => ({
      statusCode: res.statusCode,
    }),
  },
  customLogLevel: (req, res, err: Error) => {
    if (res.statusCode >= 400 && res.statusCode < 500) {
      return 'warn';
    } else if (res.statusCode >= 500 || err) {
      return 'error';
    }
    return 'info';
  },
  redact: {
    paths: ['req.body.password', 'req.body.token'],
    remove: true,
  },
  timestamp: () => `,"timestamp":"${new Date(Date.now()).toISOString()}"`,
});
