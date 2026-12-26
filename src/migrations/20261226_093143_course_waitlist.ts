import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "subscribers" ADD COLUMN "course_waitlist" boolean DEFAULT false;
  ALTER TABLE "marketing" ADD COLUMN "course_title" varchar;
  ALTER TABLE "marketing" ADD COLUMN "course_description" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "subscribers" DROP COLUMN "course_waitlist";
  ALTER TABLE "marketing" DROP COLUMN "course_title";
  ALTER TABLE "marketing" DROP COLUMN "course_description";`)
}
