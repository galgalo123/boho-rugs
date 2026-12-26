CREATE TABLE "owner" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"password_hash" text NOT NULL,
	CONSTRAINT "owner_one_row" CHECK ("owner"."id" = 1)
);
--> statement-breakpoint
ALTER TABLE "owner" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "photos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"rug_id" uuid NOT NULL,
	"key" text NOT NULL,
	"width" integer NOT NULL,
	"height" integer NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "photos" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "rugs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"price_kes" integer,
	"length_cm" double precision NOT NULL,
	"width_cm" double precision NOT NULL,
	"shape" text NOT NULL,
	"status" text NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rugs_slug_unique" UNIQUE("slug"),
	CONSTRAINT "rugs_price_positive" CHECK ("rugs"."price_kes" > 0),
	CONSTRAINT "rugs_size_positive" CHECK ("rugs"."length_cm" > 0 and "rugs"."width_cm" > 0),
	CONSTRAINT "rugs_shape_known" CHECK ("rugs"."shape" in ('rectangle', 'round', 'runner', 'irregular')),
	CONSTRAINT "rugs_status_known" CHECK ("rugs"."status" in ('for_sale', 'reserved', 'past_work', 'hidden'))
);
--> statement-breakpoint
ALTER TABLE "rugs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "settings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"whatsapp_number" text NOT NULL,
	"about" text NOT NULL,
	"care" text NOT NULL,
	"faq" text NOT NULL,
	"policies" text NOT NULL,
	CONSTRAINT "settings_one_row" CHECK ("settings"."id" = 1)
);
--> statement-breakpoint
ALTER TABLE "settings" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "photos" ADD CONSTRAINT "photos_rug_id_rugs_id_fk" FOREIGN KEY ("rug_id") REFERENCES "public"."rugs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "photos_rug_position" ON "photos" USING btree ("rug_id","position");