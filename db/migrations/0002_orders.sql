CREATE TABLE "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"number" integer GENERATED ALWAYS AS IDENTITY (sequence name "orders_number_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1001 CACHE 1),
	"token" text NOT NULL,
	"kind" text NOT NULL,
	"stage" text DEFAULT 'waiting' NOT NULL,
	"rug_id" uuid,
	"title" text NOT NULL,
	"customer_name" text NOT NULL,
	"customer_phone" text NOT NULL,
	"area" text NOT NULL,
	"price_kes" integer NOT NULL,
	"deposit_kes" integer,
	"delivery_kes" integer,
	"held_until" timestamp with time zone,
	"address" text,
	"problem" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "orders_token_unique" UNIQUE("token"),
	CONSTRAINT "orders_kind_known" CHECK ("orders"."kind" in ('shop', 'custom')),
	CONSTRAINT "orders_stage_known" CHECK ("orders"."stage" in ('waiting', 'paid', 'packed', 'sent', 'delivered', 'cancelled')),
	CONSTRAINT "orders_money" CHECK ("orders"."price_kes" > 0 and "orders"."delivery_kes" >= 0 and "orders"."deposit_kes" > 0 and "orders"."deposit_kes" <= "orders"."price_kes")
);
--> statement-breakpoint
ALTER TABLE "orders" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"amount_kes" integer NOT NULL,
	"phone" text NOT NULL,
	"state" text DEFAULT 'waiting' NOT NULL,
	"provider" text NOT NULL,
	"provider_ref" text,
	"receipt" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"paid_at" timestamp with time zone,
	CONSTRAINT "payments_amount_positive" CHECK ("payments"."amount_kes" > 0),
	CONSTRAINT "payments_state_known" CHECK ("payments"."state" in ('waiting', 'paid', 'failed'))
);
--> statement-breakpoint
ALTER TABLE "payments" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_rug_id_rugs_id_fk" FOREIGN KEY ("rug_id") REFERENCES "public"."rugs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "orders_rug" ON "orders" USING btree ("rug_id");--> statement-breakpoint
CREATE INDEX "payments_order" ON "payments" USING btree ("order_id","created_at");--> statement-breakpoint
CREATE INDEX "payments_phone" ON "payments" USING btree ("phone","created_at");