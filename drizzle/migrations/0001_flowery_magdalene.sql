CREATE TABLE "stockup"."brand" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar NOT NULL,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "brand_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "stockup"."canonical" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar NOT NULL,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "canonical_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "stockup"."category" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar NOT NULL,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "category_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "stockup"."product" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar NOT NULL,
	"image" varchar,
	"description" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"brand_id" integer,
	"canonical_id" integer,
	"categories" jsonb DEFAULT '[]'::jsonb,
	"packaging" varchar,
	"unit" integer,
	"stock" integer,
	"price" integer,
	"tags" text,
	"attributes" jsonb DEFAULT '[]'::jsonb,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "stockup"."product" ADD CONSTRAINT "product_brand_id_brand_id_fk" FOREIGN KEY ("brand_id") REFERENCES "stockup"."brand"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stockup"."product" ADD CONSTRAINT "product_canonical_id_canonical_id_fk" FOREIGN KEY ("canonical_id") REFERENCES "stockup"."canonical"("id") ON DELETE no action ON UPDATE no action;