import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "workflows_audience" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "workflows_includes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "workflows_guide" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"free" boolean DEFAULT false,
  	"content" jsonb,
  	"command" varchar,
  	"video" varchar
  );
  
  ALTER TABLE "workflows_audience" ADD CONSTRAINT "workflows_audience_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."workflows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "workflows_includes" ADD CONSTRAINT "workflows_includes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."workflows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "workflows_guide" ADD CONSTRAINT "workflows_guide_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."workflows"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "workflows_audience_order_idx" ON "workflows_audience" USING btree ("_order");
  CREATE INDEX "workflows_audience_parent_id_idx" ON "workflows_audience" USING btree ("_parent_id");
  CREATE INDEX "workflows_includes_order_idx" ON "workflows_includes" USING btree ("_order");
  CREATE INDEX "workflows_includes_parent_id_idx" ON "workflows_includes" USING btree ("_parent_id");
  CREATE INDEX "workflows_guide_order_idx" ON "workflows_guide" USING btree ("_order");
  CREATE INDEX "workflows_guide_parent_id_idx" ON "workflows_guide" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "workflows_audience" CASCADE;
  DROP TABLE "workflows_includes" CASCADE;
  DROP TABLE "workflows_guide" CASCADE;`)
}
