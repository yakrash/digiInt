import { LoadStrategy, UnderscoreNamingStrategy } from '@mikro-orm/core';
import { defineConfig } from '@mikro-orm/postgresql';
import { TsMorphMetadataProvider } from '@mikro-orm/reflection';
import { SqlHighlighter } from '@mikro-orm/sql-highlighter';
import 'dotenv/config';
import * as process from 'node:process';

export default defineConfig({
  dbName: process.env.POSTGRES_DB,
  host: process.env.POSTGRES_HOST,
  port: Number(process.env.POSTGRES_PORT),
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  entities: [__dirname + '/../database/entities/*.entity.js'],
  entitiesTs: ['src/**/*.entity.ts'],
  debug: process.env.NODE_ENV === 'local' || process.env.NODE_ENV === 'dev',
  loadStrategy: LoadStrategy.JOINED,
  highlighter: new SqlHighlighter(),
  metadataProvider: TsMorphMetadataProvider,
  namingStrategy: UnderscoreNamingStrategy,
  migrations: {
    tableName: 'orm_migrations',
    path: './dist/database/migrations',
    pathTs: './src/database/migrations',
    glob: '!(*.d).{js,ts}',
    transactional: true,
    allOrNothing: true,
    emit: 'ts',
    snapshot: true,
    disableForeignKeys: false,
  },
  seeder: {
    path: __dirname + '/../database/seeders',
    pathTs: './src/database/seeders',
    defaultSeeder: 'InitSeeder',
    glob: '!(*.d).{js,ts}',
    emit: 'ts',
    fileName: (className: string) => {
      const now = new Date();
      const timestamp = now.toISOString().replace(/[-T:]/g, '').slice(0, 12); // YYYYMMDDHHMM
      return `${timestamp}-${className}`;
    },
  },
  driverOptions: {
    connection: {
      ssl: false,
    },
  },
});
