import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "topics" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "workflows" ADD COLUMN "topic_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "topics_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "hero_label" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "about_title" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "about_text" varchar;
  CREATE UNIQUE INDEX "topics_name_idx" ON "topics" USING btree ("name");
  CREATE UNIQUE INDEX "topics_slug_idx" ON "topics" USING btree ("slug");
  CREATE INDEX "topics_updated_at_idx" ON "topics" USING btree ("updated_at");
  CREATE INDEX "topics_created_at_idx" ON "topics" USING btree ("created_at");
  ALTER TABLE "workflows" ADD CONSTRAINT "workflows_topic_id_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "public"."topics"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_topics_fk" FOREIGN KEY ("topics_id") REFERENCES "public"."topics"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "workflows_topic_idx" ON "workflows" USING btree ("topic_id");
  CREATE INDEX "payload_locked_documents_rels_topics_id_idx" ON "payload_locked_documents_rels" USING btree ("topics_id");`)
  // Initial topics; the owner renames, reorders or removes them in /admin.
  await db.execute(sql`
   INSERT INTO "topics" ("name", "slug", "order") VALUES
    ('Hoạt hình 2D (Sticky Man)', 'hoat-hinh-2d', 1),
    ('Motion graphics', 'motion-graphics', 2),
    ('Hoạt hình 3D', 'hoat-hinh-3d', 3),
    ('Marketing & Quảng cáo', 'marketing-quang-cao', 4),
    ('Review & Bán hàng', 'review-ban-hang', 5),
    ('Giáo dục & Giải thích', 'giao-duc-giai-thich', 6),
    ('Kể chuyện', 'ke-chuyen', 7),
    ('Phụ đề, Lồng tiếng & Dựng', 'phu-de-long-tieng-dung', 8);`)
}


export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "topics" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "topics" CASCADE;
  ALTER TABLE "workflows" DROP CONSTRAINT "workflows_topic_id_topics_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_topics_fk";
  
  DROP INDEX "workflows_topic_idx";
  DROP INDEX "payload_locked_documents_rels_topics_id_idx";
  ALTER TABLE "workflows" DROP COLUMN "topic_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "topics_id";
  ALTER TABLE "site_settings" DROP COLUMN "hero_label";
  ALTER TABLE "site_settings" DROP COLUMN "about_title";
  ALTER TABLE "site_settings" DROP COLUMN "about_text";`)
}
