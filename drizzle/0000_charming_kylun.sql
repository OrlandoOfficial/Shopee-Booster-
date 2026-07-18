CREATE TABLE "orders" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"username_shopee" text NOT NULL,
	"live_link" text NOT NULL,
	"views" integer NOT NULL,
	"duration" integer NOT NULL,
	"notes" text,
	"view_price" double precision NOT NULL,
	"duration_price" double precision NOT NULL,
	"discount_applied" double precision NOT NULL,
	"voucher_discount" double precision NOT NULL,
	"admin_fee" double precision NOT NULL,
	"total_payment" double precision NOT NULL,
	"payment_method" text NOT NULL,
	"status" text NOT NULL,
	"payment_proof_url" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"website_name" text NOT NULL,
	"logo_url" text,
	"banner_url" text,
	"banner_text" text,
	"whatsapp_number" text,
	"contact_email" text,
	"min_withdraw" double precision DEFAULT 0 NOT NULL,
	"bonus_referral" double precision DEFAULT 0 NOT NULL,
	"min_top_up" double precision DEFAULT 0 NOT NULL,
	"max_top_up" double precision DEFAULT 0 NOT NULL,
	"admin_fee" double precision DEFAULT 0 NOT NULL,
	"pricing" jsonb NOT NULL,
	"duration_pricing" jsonb NOT NULL,
	"vips" jsonb NOT NULL,
	"qris_list" jsonb NOT NULL,
	"seo" jsonb NOT NULL,
	"faq" jsonb NOT NULL,
	"theme_color" jsonb NOT NULL,
	"footer_text" text,
	"copyright" text
);
--> statement-breakpoint
CREATE TABLE "topups" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"amount" double precision NOT NULL,
	"status" text NOT NULL,
	"payment_proof_url" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"uid" text NOT NULL,
	"username" text NOT NULL,
	"email" text NOT NULL,
	"whatsapp" text,
	"role" text DEFAULT 'user' NOT NULL,
	"balance" double precision DEFAULT 0 NOT NULL,
	"referral_code" text NOT NULL,
	"referred_by" text,
	"referral_balance" double precision DEFAULT 0 NOT NULL,
	"vip_type" text DEFAULT 'Regular' NOT NULL,
	"vip_expires_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_uid_unique" UNIQUE("uid"),
	CONSTRAINT "users_username_unique" UNIQUE("username"),
	CONSTRAINT "users_referral_code_unique" UNIQUE("referral_code")
);
--> statement-breakpoint
CREATE TABLE "vip_requests" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"username" text NOT NULL,
	"vip_type" text NOT NULL,
	"amount" double precision NOT NULL,
	"status" text NOT NULL,
	"payment_proof_url" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vouchers" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"discount_type" text NOT NULL,
	"value" double precision NOT NULL,
	"min_order" double precision DEFAULT 0 NOT NULL,
	"max_uses" integer DEFAULT 1 NOT NULL,
	"uses_count" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"expires_at" timestamp,
	CONSTRAINT "vouchers_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "withdraws" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"amount" double precision NOT NULL,
	"bank_name" text NOT NULL,
	"account_number" text NOT NULL,
	"account_name" text NOT NULL,
	"status" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "topups" ADD CONSTRAINT "topups_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vip_requests" ADD CONSTRAINT "vip_requests_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "withdraws" ADD CONSTRAINT "withdraws_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;