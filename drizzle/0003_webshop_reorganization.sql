CREATE TABLE IF NOT EXISTS "homepage_banners" (
	"id" text PRIMARY KEY NOT NULL,
	"desktop_image" text NOT NULL,
	"mobile_image" text,
	"title_sr" text NOT NULL,
	"title_en" text,
	"description_sr" text,
	"description_en" text,
	"show_logo" boolean DEFAULT false NOT NULL,
	"button_text_sr" text,
	"button_text_en" text,
	"button_href" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "partners" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"logo" text,
	"href" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"active" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "testimonials" (
	"id" text PRIMARY KEY NOT NULL,
	"author_name" text NOT NULL,
	"quote_sr" text NOT NULL,
	"quote_en" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"active" boolean DEFAULT false NOT NULL,
	"approved" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "homepage_picks" (
	"id" text PRIMARY KEY NOT NULL,
	"slot" text NOT NULL,
	"product_id" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "homepage_picks" ADD CONSTRAINT "homepage_picks_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "homepage_picks_slot_product_idx" ON "homepage_picks" USING btree ("slot","product_id");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "realized_works" (
	"id" text PRIMARY KEY NOT NULL,
	"title_sr" text NOT NULL,
	"title_en" text,
	"description_sr" text,
	"description_en" text,
	"image" text,
	"client_name" text,
	"client_logo" text,
	"client_approved" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "orders_email_normalized_idx" ON "orders" USING btree (lower(trim("email")));
--> statement-breakpoint
ALTER TABLE "email_outbox" ADD COLUMN IF NOT EXISTS "html" text;
