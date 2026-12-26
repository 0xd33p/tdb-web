import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "workflows_demo_videos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "workflows_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL
  );
  
  CREATE TABLE "workflows" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"published" boolean DEFAULT false,
  	"featured" boolean DEFAULT false,
  	"order" numeric DEFAULT 0,
  	"summary" varchar NOT NULL,
  	"price" numeric NOT NULL,
  	"cover_id" integer,
  	"description" jsonb,
  	"input" varchar,
  	"output" varchar,
  	"requirements" varchar,
  	"cost_per_video" varchar,
  	"time_per_video" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "workflows_id" integer;
  ALTER TABLE "workflows_demo_videos" ADD CONSTRAINT "workflows_demo_videos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."workflows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "workflows_faq" ADD CONSTRAINT "workflows_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."workflows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "workflows" ADD CONSTRAINT "workflows_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "workflows_demo_videos_order_idx" ON "workflows_demo_videos" USING btree ("_order");
  CREATE INDEX "workflows_demo_videos_parent_id_idx" ON "workflows_demo_videos" USING btree ("_parent_id");
  CREATE INDEX "workflows_faq_order_idx" ON "workflows_faq" USING btree ("_order");
  CREATE INDEX "workflows_faq_parent_id_idx" ON "workflows_faq" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "workflows_slug_idx" ON "workflows" USING btree ("slug");
  CREATE INDEX "workflows_cover_idx" ON "workflows" USING btree ("cover_id");
  CREATE INDEX "workflows_updated_at_idx" ON "workflows" USING btree ("updated_at");
  CREATE INDEX "workflows_created_at_idx" ON "workflows" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_workflows_fk" FOREIGN KEY ("workflows_id") REFERENCES "public"."workflows"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_workflows_id_idx" ON "payload_locked_documents_rels" USING btree ("workflows_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "workflows_demo_videos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "workflows_faq" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "workflows" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "workflows_demo_videos" CASCADE;
  DROP TABLE "workflows_faq" CASCADE;
  DROP TABLE "workflows" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_workflows_fk";
  
  DROP INDEX "payload_locked_documents_rels_workflows_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "workflows_id";`)
}
