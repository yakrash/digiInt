import { Migration } from '@mikro-orm/migrations';

export class Migration20251024141938 extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `create table "sessions" ("id" serial primary key, "created_at" timestamptz not null default now(), "updated_at" timestamptz null default now(), "login" varchar(255) not null, "session_id" varchar(255) not null default '-', "refresh_token" text not null);`,
    );
    this.addSql(`alter table "sessions" add constraint "sessions_login_session_id_unique" unique ("login", "session_id");`);

    this.addSql(
      `create table "users"
       (
         "id"         serial primary key,
         "created_at" timestamptz                              not null default now(),
         "updated_at" timestamptz null default now(),
         "login"      varchar(255)                             not null,
         "password"   varchar(255) null,
         "role"       text check ("role" in ('admin', 'user')) not null default 'user',
         "balance"    numeric(12, 2)                           not null default 0
       );`,
    );
    this.addSql(`alter table "users" add constraint "users_login_unique" unique ("login");`);
    this.addSql(`create index "users_balance_index" on "users" ("balance");`);

    this.addSql(
      `create table "transactions"
       (
         "id"         serial primary key,
         "created_at" timestamptz                                  not null default now(),
         "updated_at" timestamptz null default now(),
         "user_id"    int                                          not null,
         "action"     text check ("action" in ('DEBIT', 'CREDIT')) not null,
         "amount"     numeric(12, 2)                               not null
       );`,
    );
    this.addSql(`create index "transactions_user_id_index" on "transactions" ("user_id");`);

    this.addSql(
      `alter table "transactions" add constraint "transactions_user_id_foreign" foreign key ("user_id") references "users" ("id") on update cascade;`,
    );
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "transactions" drop constraint "transactions_user_id_foreign";`);

    this.addSql(`drop table if exists "sessions" cascade;`);

    this.addSql(`drop table if exists "users" cascade;`);

    this.addSql(`drop table if exists "transactions" cascade;`);
  }
}
