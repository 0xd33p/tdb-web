import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "workflows" ADD COLUMN "file_key" varchar;
  ALTER TABLE "workflows" ADD COLUMN "file_name" varchar;
  ALTER TABLE "workflows" ADD COLUMN "file_size" numeric;
  ALTER TABLE "orders" ADD COLUMN "emailed_at" timestamp(3) with time zone;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "workflows" DROP COLUMN "file_key";
  ALTER TABLE "workflows" DROP COLUMN "file_name";
  ALTER TABLE "workflows" DROP COLUMN "file_size";
  ALTER TABLE "orders" DROP COLUMN "emailed_at";`)
}
