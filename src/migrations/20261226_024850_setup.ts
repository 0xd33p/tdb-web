import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site_name" varchar,
  	"site_url" varchar,
  	"description" varchar,
  	"avatar_id" integer,
  	"youtube" varchar,
  	"tiktok" varchar,
  	"facebook" varchar,
  	"umami_script_url" varchar,
  	"umami_website_id" varchar,
  	"setup_completed_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "integrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"resend_api_key" varchar,
  	"email_from" varchar,
  	"email_from_name" varchar,
  	"r2_account_id" varchar,
  	"r2_bucket" varchar,
  	"r2_access_key_id" varchar,
  	"r2_secret_access_key" varchar,
  	"bank_code" varchar,
  	"bank_account_number" varchar,
  	"bank_account_name" varchar,
  	"sepay_webhook_secret" varchar,
  	"google_client_id" varchar,
  	"google_client_secret" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_avatar_id_media_id_fk" FOREIGN KEY ("avatar_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "site_settings_avatar_idx" ON "site_settings" USING btree ("avatar_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "site_settings" CASCADE;
  DROP TABLE "integrations" CASCADE;`)
}
