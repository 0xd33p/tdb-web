import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "policies" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"seller_name" varchar,
  	"contact_email" varchar,
  	"privacy" jsonb,
  	"terms" jsonb,
  	"refund" jsonb,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  `)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "policies" CASCADE;`)
}
