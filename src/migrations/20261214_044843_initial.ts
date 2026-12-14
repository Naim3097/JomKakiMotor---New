import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('en', 'ms');
  CREATE TYPE "public"."enum_motorcycles_availability" AS ENUM('In Stock', 'Pre-Order');
  CREATE TYPE "public"."enum_motorcycles_type" AS ENUM('Underbone', 'Scooter', 'Cafe Racer', 'Mini-sport', 'Sport', 'Naked');
  CREATE TYPE "public"."enum_motorcycles_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__motorcycles_v_version_availability" AS ENUM('In Stock', 'Pre-Order');
  CREATE TYPE "public"."enum__motorcycles_v_version_type" AS ENUM('Underbone', 'Scooter', 'Cafe Racer', 'Mini-sport', 'Sport', 'Naked');
  CREATE TYPE "public"."enum__motorcycles_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__motorcycles_v_published_locale" AS ENUM('en', 'ms');
  CREATE TYPE "public"."enum_rider_gear_availability" AS ENUM('In Stock', 'Pre-Order');
  CREATE TYPE "public"."enum_rider_gear_share_variant" AS ENUM('full', 'compact');
  CREATE TYPE "public"."enum_rider_gear_gear_type" AS ENUM('Helmet', 'Helmet Visor', 'Helmet Spoiler', 'Raincoat');
  CREATE TYPE "public"."enum_rider_gear_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__rider_gear_v_version_availability" AS ENUM('In Stock', 'Pre-Order');
  CREATE TYPE "public"."enum__rider_gear_v_version_share_variant" AS ENUM('full', 'compact');
  CREATE TYPE "public"."enum__rider_gear_v_version_gear_type" AS ENUM('Helmet', 'Helmet Visor', 'Helmet Spoiler', 'Raincoat');
  CREATE TYPE "public"."enum__rider_gear_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__rider_gear_v_published_locale" AS ENUM('en', 'ms');
  CREATE TYPE "public"."enum_accessories_availability" AS ENUM('In Stock', 'Pre-Order');
  CREATE TYPE "public"."enum_accessories_share_variant" AS ENUM('full', 'compact');
  CREATE TYPE "public"."enum_accessories_accessory_type" AS ENUM('Sport Rims', 'Fork Lay');
  CREATE TYPE "public"."enum_accessories_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__accessories_v_version_availability" AS ENUM('In Stock', 'Pre-Order');
  CREATE TYPE "public"."enum__accessories_v_version_share_variant" AS ENUM('full', 'compact');
  CREATE TYPE "public"."enum__accessories_v_version_accessory_type" AS ENUM('Sport Rims', 'Fork Lay');
  CREATE TYPE "public"."enum__accessories_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__accessories_v_published_locale" AS ENUM('en', 'ms');
  CREATE TYPE "public"."enum_phones_make" AS ENUM('Apple', 'Samsung');
  CREATE TYPE "public"."enum_brands_catalogue" AS ENUM('motorcycles', 'rider-gear', 'accessories');
  CREATE TYPE "public"."enum_posts_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__posts_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__posts_v_published_locale" AS ENUM('en', 'ms');
  CREATE TYPE "public"."enum_faqs_group" AS ENUM('shop', 'buying', 'selling', 'sell-page', 'phone', 'road-tax');
  CREATE TYPE "public"."enum_branches_region" AS ENUM('Sarawak', 'KL & Selangor');
  CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'editor');
  CREATE TYPE "public"."enum_payload_folders_folder_type" AS ENUM('media');
  CREATE TYPE "public"."enum_homepage_hero_slides_ctas_kind" AS ENUM('link', 'whatsapp');
  CREATE TYPE "public"."enum_homepage_hero_slides_ctas_whatsapp_line" AS ENUM('motor', 'phone');
  CREATE TYPE "public"."enum_homepage_hero_slides_tone" AS ENUM('dark', 'light');
  CREATE TYPE "public"."enum_homepage_hero_slides_focus" AS ENUM('md:object-left', 'md:object-center', 'md:object-[65%_center]', 'md:object-right', 'md:object-[92%_center]');
  CREATE TYPE "public"."enum_smartphone_page_financing_points_icon" AS ENUM('wallet', 'badgeCheck', 'chat', 'grid', 'fileCheck', 'shieldCheck', 'gauge', 'smartphone', 'creditCard', 'mapPin', 'zap', 'sliders', 'fileText', 'userCheck', 'packageCheck', 'store', 'handshake', 'banknote', 'checkCircle');
  CREATE TYPE "public"."enum_smartphone_page_steps_icon" AS ENUM('wallet', 'badgeCheck', 'chat', 'grid', 'fileCheck', 'shieldCheck', 'gauge', 'smartphone', 'creditCard', 'mapPin', 'zap', 'sliders', 'fileText', 'userCheck', 'packageCheck', 'store', 'handshake', 'banknote', 'checkCircle');
  CREATE TYPE "public"."enum_smartphone_page_why_icon" AS ENUM('wallet', 'badgeCheck', 'chat', 'grid', 'fileCheck', 'shieldCheck', 'gauge', 'smartphone', 'creditCard', 'mapPin', 'zap', 'sliders', 'fileText', 'userCheck', 'packageCheck', 'store', 'handshake', 'banknote', 'checkCircle');
  CREATE TABLE "motorcycles_colours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"image_id" integer
  );
  
  CREATE TABLE "motorcycles_feature_blocks" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"body" varchar
  );
  
  CREATE TABLE "motorcycles_specs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar
  );
  
  CREATE TABLE "motorcycles_stock" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"colour" varchar,
  	"branch_id" integer,
  	"quantity" numeric DEFAULT 0
  );
  
  CREATE TABLE "motorcycles" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"availability" "enum_motorcycles_availability" DEFAULT 'In Stock',
  	"total_stock" numeric,
  	"arrival" timestamp(3) with time zone,
  	"popular" boolean,
  	"brand_id" integer,
  	"model" varchar,
  	"type" "enum_motorcycles_type",
  	"cc" numeric,
  	"year" numeric,
  	"deposit" numeric DEFAULT 0,
  	"monthly" varchar,
  	"price" numeric,
  	"image_id" integer,
  	"track_stock" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_motorcycles_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "motorcycles_locales" (
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "motorcycles_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar,
  	"locale" "_locales"
  );
  
  CREATE TABLE "motorcycles_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"financing_partners_id" integer,
  	"media_id" integer
  );
  
  CREATE TABLE "_motorcycles_v_version_colours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_motorcycles_v_version_feature_blocks" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"body" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_motorcycles_v_version_specs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_motorcycles_v_version_stock" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"colour" varchar,
  	"branch_id" integer,
  	"quantity" numeric DEFAULT 0,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_motorcycles_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_availability" "enum__motorcycles_v_version_availability" DEFAULT 'In Stock',
  	"version_total_stock" numeric,
  	"version_arrival" timestamp(3) with time zone,
  	"version_popular" boolean,
  	"version_brand_id" integer,
  	"version_model" varchar,
  	"version_type" "enum__motorcycles_v_version_type",
  	"version_cc" numeric,
  	"version_year" numeric,
  	"version_deposit" numeric DEFAULT 0,
  	"version_monthly" varchar,
  	"version_price" numeric,
  	"version_image_id" integer,
  	"version_track_stock" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__motorcycles_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__motorcycles_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_motorcycles_v_locales" (
  	"version_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_motorcycles_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar,
  	"locale" "_locales"
  );
  
  CREATE TABLE "_motorcycles_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"financing_partners_id" integer,
  	"media_id" integer
  );
  
  CREATE TABLE "rider_gear_colour_sizes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"colour" varchar
  );
  
  CREATE TABLE "rider_gear_colours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"image_id" integer
  );
  
  CREATE TABLE "rider_gear_specs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar
  );
  
  CREATE TABLE "rider_gear_stock" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"colour" varchar,
  	"size" varchar,
  	"branch_id" integer,
  	"quantity" numeric DEFAULT 0
  );
  
  CREATE TABLE "rider_gear" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"availability" "enum_rider_gear_availability" DEFAULT 'In Stock',
  	"total_stock" numeric,
  	"arrival" timestamp(3) with time zone,
  	"share_variant" "enum_rider_gear_share_variant" DEFAULT 'compact',
  	"name" varchar,
  	"brand_id" integer,
  	"gear_type" "enum_rider_gear_gear_type",
  	"price" numeric,
  	"image_id" integer,
  	"track_stock" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_rider_gear_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "rider_gear_locales" (
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "rider_gear_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar,
  	"locale" "_locales"
  );
  
  CREATE TABLE "rider_gear_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_rider_gear_v_version_colour_sizes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"colour" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_rider_gear_v_version_colours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_rider_gear_v_version_specs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_rider_gear_v_version_stock" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"colour" varchar,
  	"size" varchar,
  	"branch_id" integer,
  	"quantity" numeric DEFAULT 0,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_rider_gear_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_availability" "enum__rider_gear_v_version_availability" DEFAULT 'In Stock',
  	"version_total_stock" numeric,
  	"version_arrival" timestamp(3) with time zone,
  	"version_share_variant" "enum__rider_gear_v_version_share_variant" DEFAULT 'compact',
  	"version_name" varchar,
  	"version_brand_id" integer,
  	"version_gear_type" "enum__rider_gear_v_version_gear_type",
  	"version_price" numeric,
  	"version_image_id" integer,
  	"version_track_stock" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__rider_gear_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__rider_gear_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_rider_gear_v_locales" (
  	"version_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_rider_gear_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar,
  	"locale" "_locales"
  );
  
  CREATE TABLE "_rider_gear_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "accessories_fitment" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"colour" varchar
  );
  
  CREATE TABLE "accessories_colours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"image_id" integer
  );
  
  CREATE TABLE "accessories_specs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar
  );
  
  CREATE TABLE "accessories_stock" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"colour" varchar,
  	"model" varchar,
  	"branch_id" integer,
  	"quantity" numeric DEFAULT 0
  );
  
  CREATE TABLE "accessories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"availability" "enum_accessories_availability" DEFAULT 'In Stock',
  	"total_stock" numeric,
  	"arrival" timestamp(3) with time zone,
  	"share_variant" "enum_accessories_share_variant" DEFAULT 'compact',
  	"name" varchar,
  	"brand_id" integer,
  	"accessory_type" "enum_accessories_accessory_type",
  	"price" numeric,
  	"image_id" integer,
  	"track_stock" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_accessories_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "accessories_locales" (
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "accessories_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar,
  	"locale" "_locales"
  );
  
  CREATE TABLE "accessories_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_accessories_v_version_fitment" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"colour" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_accessories_v_version_colours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_accessories_v_version_specs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_accessories_v_version_stock" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"colour" varchar,
  	"model" varchar,
  	"branch_id" integer,
  	"quantity" numeric DEFAULT 0,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_accessories_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_availability" "enum__accessories_v_version_availability" DEFAULT 'In Stock',
  	"version_total_stock" numeric,
  	"version_arrival" timestamp(3) with time zone,
  	"version_share_variant" "enum__accessories_v_version_share_variant" DEFAULT 'compact',
  	"version_name" varchar,
  	"version_brand_id" integer,
  	"version_accessory_type" "enum__accessories_v_version_accessory_type",
  	"version_price" numeric,
  	"version_image_id" integer,
  	"version_track_stock" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__accessories_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__accessories_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_accessories_v_locales" (
  	"version_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_accessories_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar,
  	"locale" "_locales"
  );
  
  CREATE TABLE "_accessories_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "phones_storage" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"size" varchar NOT NULL,
  	"monthly" varchar NOT NULL
  );
  
  CREATE TABLE "phones" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"make" "enum_phones_make" NOT NULL,
  	"image_id" integer,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "brands" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"logo_id" integer,
  	"catalogue" "enum_brands_catalogue" DEFAULT 'motorcycles' NOT NULL,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "financing_partners" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"logo_id" integer,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "posts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"date" timestamp(3) with time zone,
  	"updated" timestamp(3) with time zone,
  	"image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_posts_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "posts_locales" (
  	"title" varchar,
  	"excerpt" varchar,
  	"content" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_posts_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_date" timestamp(3) with time zone,
  	"version_updated" timestamp(3) with time zone,
  	"version_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__posts_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__posts_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_posts_v_locales" (
  	"version_title" varchar,
  	"version_excerpt" varchar,
  	"version_content" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "faqs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"group" "enum_faqs_group" NOT NULL,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "faqs_locales" (
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "reviews" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"rating" numeric DEFAULT 5 NOT NULL,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "reviews_locales" (
  	"text" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"prefix" varchar DEFAULT '',
  	"_objectkey" varchar,
  	"folder_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "media_locales" (
  	"alt" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "branches_staff" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"whatsapp" varchar NOT NULL
  );
  
  CREATE TABLE "branches" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"region" "enum_branches_region" NOT NULL,
  	"code" varchar NOT NULL,
  	"address" varchar NOT NULL,
  	"map_url" varchar NOT NULL,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" "enum_users_role" DEFAULT 'editor' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_folders_folder_type" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_payload_folders_folder_type",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "payload_folders" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"folder_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"motorcycles_id" integer,
  	"rider_gear_id" integer,
  	"accessories_id" integer,
  	"phones_id" integer,
  	"brands_id" integer,
  	"financing_partners_id" integer,
  	"posts_id" integer,
  	"faqs_id" integer,
  	"reviews_id" integer,
  	"media_id" integer,
  	"branches_id" integer,
  	"users_id" integer,
  	"payload_folders_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "homepage_hero_slides_ctas" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"kind" "enum_homepage_hero_slides_ctas_kind" DEFAULT 'link' NOT NULL,
  	"href" varchar,
  	"whatsapp_line" "enum_homepage_hero_slides_ctas_whatsapp_line" DEFAULT 'motor'
  );
  
  CREATE TABLE "homepage_hero_slides_ctas_locales" (
  	"label" varchar NOT NULL,
  	"message" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "homepage_hero_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"desktop_id" integer NOT NULL,
  	"mobile_id" integer NOT NULL,
  	"tone" "enum_homepage_hero_slides_tone" DEFAULT 'dark' NOT NULL,
  	"focus" "enum_homepage_hero_slides_focus" DEFAULT 'md:object-center'
  );
  
  CREATE TABLE "homepage_hero_slides_locales" (
  	"tag" varchar,
  	"headline" varchar NOT NULL,
  	"body" varchar,
  	"alt" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "homepage" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "smartphone_page_financing_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar NOT NULL,
  	"icon" "enum_smartphone_page_financing_points_icon" NOT NULL
  );
  
  CREATE TABLE "smartphone_page_financing" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"logo_id" integer
  );
  
  CREATE TABLE "smartphone_page_financing_locales" (
  	"tagline" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "smartphone_page_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"icon" "enum_smartphone_page_steps_icon" NOT NULL
  );
  
  CREATE TABLE "smartphone_page_why" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"icon" "enum_smartphone_page_why_icon" NOT NULL
  );
  
  CREATE TABLE "smartphone_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "site_settings_hours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"days" varchar NOT NULL,
  	"time" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"whatsapp_motor" varchar NOT NULL,
  	"whatsapp_phone" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"sarawak_label" varchar NOT NULL,
  	"sarawak_facebook" varchar,
  	"sarawak_instagram" varchar,
  	"sarawak_tiktok" varchar,
  	"kl_label" varchar NOT NULL,
  	"kl_facebook" varchar,
  	"kl_instagram" varchar,
  	"kl_tiktok" varchar,
  	"reviews_profile_url" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "site_settings_locales" (
  	"copyright" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "legal_pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "legal_pages_locales" (
  	"disclaimer" jsonb,
  	"privacy" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "motorcycles_colours" ADD CONSTRAINT "motorcycles_colours_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "motorcycles_colours" ADD CONSTRAINT "motorcycles_colours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."motorcycles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "motorcycles_feature_blocks" ADD CONSTRAINT "motorcycles_feature_blocks_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."motorcycles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "motorcycles_specs" ADD CONSTRAINT "motorcycles_specs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."motorcycles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "motorcycles_stock" ADD CONSTRAINT "motorcycles_stock_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "motorcycles_stock" ADD CONSTRAINT "motorcycles_stock_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."motorcycles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "motorcycles" ADD CONSTRAINT "motorcycles_brand_id_brands_id_fk" FOREIGN KEY ("brand_id") REFERENCES "public"."brands"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "motorcycles" ADD CONSTRAINT "motorcycles_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "motorcycles_locales" ADD CONSTRAINT "motorcycles_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."motorcycles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "motorcycles_texts" ADD CONSTRAINT "motorcycles_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."motorcycles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "motorcycles_rels" ADD CONSTRAINT "motorcycles_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."motorcycles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "motorcycles_rels" ADD CONSTRAINT "motorcycles_rels_financing_partners_fk" FOREIGN KEY ("financing_partners_id") REFERENCES "public"."financing_partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "motorcycles_rels" ADD CONSTRAINT "motorcycles_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_motorcycles_v_version_colours" ADD CONSTRAINT "_motorcycles_v_version_colours_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_motorcycles_v_version_colours" ADD CONSTRAINT "_motorcycles_v_version_colours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_motorcycles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_motorcycles_v_version_feature_blocks" ADD CONSTRAINT "_motorcycles_v_version_feature_blocks_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_motorcycles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_motorcycles_v_version_specs" ADD CONSTRAINT "_motorcycles_v_version_specs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_motorcycles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_motorcycles_v_version_stock" ADD CONSTRAINT "_motorcycles_v_version_stock_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_motorcycles_v_version_stock" ADD CONSTRAINT "_motorcycles_v_version_stock_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_motorcycles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_motorcycles_v" ADD CONSTRAINT "_motorcycles_v_parent_id_motorcycles_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."motorcycles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_motorcycles_v" ADD CONSTRAINT "_motorcycles_v_version_brand_id_brands_id_fk" FOREIGN KEY ("version_brand_id") REFERENCES "public"."brands"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_motorcycles_v" ADD CONSTRAINT "_motorcycles_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_motorcycles_v_locales" ADD CONSTRAINT "_motorcycles_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_motorcycles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_motorcycles_v_texts" ADD CONSTRAINT "_motorcycles_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_motorcycles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_motorcycles_v_rels" ADD CONSTRAINT "_motorcycles_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_motorcycles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_motorcycles_v_rels" ADD CONSTRAINT "_motorcycles_v_rels_financing_partners_fk" FOREIGN KEY ("financing_partners_id") REFERENCES "public"."financing_partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_motorcycles_v_rels" ADD CONSTRAINT "_motorcycles_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rider_gear_colour_sizes" ADD CONSTRAINT "rider_gear_colour_sizes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rider_gear"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rider_gear_colours" ADD CONSTRAINT "rider_gear_colours_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "rider_gear_colours" ADD CONSTRAINT "rider_gear_colours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rider_gear"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rider_gear_specs" ADD CONSTRAINT "rider_gear_specs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rider_gear"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rider_gear_stock" ADD CONSTRAINT "rider_gear_stock_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "rider_gear_stock" ADD CONSTRAINT "rider_gear_stock_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rider_gear"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rider_gear" ADD CONSTRAINT "rider_gear_brand_id_brands_id_fk" FOREIGN KEY ("brand_id") REFERENCES "public"."brands"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "rider_gear" ADD CONSTRAINT "rider_gear_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "rider_gear_locales" ADD CONSTRAINT "rider_gear_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rider_gear"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rider_gear_texts" ADD CONSTRAINT "rider_gear_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."rider_gear"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rider_gear_rels" ADD CONSTRAINT "rider_gear_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."rider_gear"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rider_gear_rels" ADD CONSTRAINT "rider_gear_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rider_gear_v_version_colour_sizes" ADD CONSTRAINT "_rider_gear_v_version_colour_sizes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rider_gear_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rider_gear_v_version_colours" ADD CONSTRAINT "_rider_gear_v_version_colours_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_rider_gear_v_version_colours" ADD CONSTRAINT "_rider_gear_v_version_colours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rider_gear_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rider_gear_v_version_specs" ADD CONSTRAINT "_rider_gear_v_version_specs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rider_gear_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rider_gear_v_version_stock" ADD CONSTRAINT "_rider_gear_v_version_stock_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_rider_gear_v_version_stock" ADD CONSTRAINT "_rider_gear_v_version_stock_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rider_gear_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rider_gear_v" ADD CONSTRAINT "_rider_gear_v_parent_id_rider_gear_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."rider_gear"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_rider_gear_v" ADD CONSTRAINT "_rider_gear_v_version_brand_id_brands_id_fk" FOREIGN KEY ("version_brand_id") REFERENCES "public"."brands"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_rider_gear_v" ADD CONSTRAINT "_rider_gear_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_rider_gear_v_locales" ADD CONSTRAINT "_rider_gear_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rider_gear_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rider_gear_v_texts" ADD CONSTRAINT "_rider_gear_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_rider_gear_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rider_gear_v_rels" ADD CONSTRAINT "_rider_gear_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_rider_gear_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rider_gear_v_rels" ADD CONSTRAINT "_rider_gear_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "accessories_fitment" ADD CONSTRAINT "accessories_fitment_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."accessories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "accessories_colours" ADD CONSTRAINT "accessories_colours_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "accessories_colours" ADD CONSTRAINT "accessories_colours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."accessories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "accessories_specs" ADD CONSTRAINT "accessories_specs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."accessories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "accessories_stock" ADD CONSTRAINT "accessories_stock_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "accessories_stock" ADD CONSTRAINT "accessories_stock_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."accessories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "accessories" ADD CONSTRAINT "accessories_brand_id_brands_id_fk" FOREIGN KEY ("brand_id") REFERENCES "public"."brands"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "accessories" ADD CONSTRAINT "accessories_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "accessories_locales" ADD CONSTRAINT "accessories_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."accessories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "accessories_texts" ADD CONSTRAINT "accessories_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."accessories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "accessories_rels" ADD CONSTRAINT "accessories_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."accessories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "accessories_rels" ADD CONSTRAINT "accessories_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_accessories_v_version_fitment" ADD CONSTRAINT "_accessories_v_version_fitment_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_accessories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_accessories_v_version_colours" ADD CONSTRAINT "_accessories_v_version_colours_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_accessories_v_version_colours" ADD CONSTRAINT "_accessories_v_version_colours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_accessories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_accessories_v_version_specs" ADD CONSTRAINT "_accessories_v_version_specs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_accessories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_accessories_v_version_stock" ADD CONSTRAINT "_accessories_v_version_stock_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_accessories_v_version_stock" ADD CONSTRAINT "_accessories_v_version_stock_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_accessories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_accessories_v" ADD CONSTRAINT "_accessories_v_parent_id_accessories_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."accessories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_accessories_v" ADD CONSTRAINT "_accessories_v_version_brand_id_brands_id_fk" FOREIGN KEY ("version_brand_id") REFERENCES "public"."brands"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_accessories_v" ADD CONSTRAINT "_accessories_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_accessories_v_locales" ADD CONSTRAINT "_accessories_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_accessories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_accessories_v_texts" ADD CONSTRAINT "_accessories_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_accessories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_accessories_v_rels" ADD CONSTRAINT "_accessories_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_accessories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_accessories_v_rels" ADD CONSTRAINT "_accessories_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "phones_storage" ADD CONSTRAINT "phones_storage_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."phones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "phones" ADD CONSTRAINT "phones_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "brands" ADD CONSTRAINT "brands_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "financing_partners" ADD CONSTRAINT "financing_partners_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts_locales" ADD CONSTRAINT "posts_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_parent_id_posts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v_locales" ADD CONSTRAINT "_posts_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "faqs_locales" ADD CONSTRAINT "faqs_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "reviews_locales" ADD CONSTRAINT "reviews_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."reviews"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media" ADD CONSTRAINT "media_folder_id_payload_folders_id_fk" FOREIGN KEY ("folder_id") REFERENCES "public"."payload_folders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "media_locales" ADD CONSTRAINT "media_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "branches_staff" ADD CONSTRAINT "branches_staff_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."branches"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_folders_folder_type" ADD CONSTRAINT "payload_folders_folder_type_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_folders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_folders" ADD CONSTRAINT "payload_folders_folder_id_payload_folders_id_fk" FOREIGN KEY ("folder_id") REFERENCES "public"."payload_folders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_motorcycles_fk" FOREIGN KEY ("motorcycles_id") REFERENCES "public"."motorcycles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_rider_gear_fk" FOREIGN KEY ("rider_gear_id") REFERENCES "public"."rider_gear"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_accessories_fk" FOREIGN KEY ("accessories_id") REFERENCES "public"."accessories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_phones_fk" FOREIGN KEY ("phones_id") REFERENCES "public"."phones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_brands_fk" FOREIGN KEY ("brands_id") REFERENCES "public"."brands"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_financing_partners_fk" FOREIGN KEY ("financing_partners_id") REFERENCES "public"."financing_partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_reviews_fk" FOREIGN KEY ("reviews_id") REFERENCES "public"."reviews"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_branches_fk" FOREIGN KEY ("branches_id") REFERENCES "public"."branches"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_payload_folders_fk" FOREIGN KEY ("payload_folders_id") REFERENCES "public"."payload_folders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_hero_slides_ctas" ADD CONSTRAINT "homepage_hero_slides_ctas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_hero_slides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_hero_slides_ctas_locales" ADD CONSTRAINT "homepage_hero_slides_ctas_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_hero_slides_ctas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_hero_slides" ADD CONSTRAINT "homepage_hero_slides_desktop_id_media_id_fk" FOREIGN KEY ("desktop_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_hero_slides" ADD CONSTRAINT "homepage_hero_slides_mobile_id_media_id_fk" FOREIGN KEY ("mobile_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_hero_slides" ADD CONSTRAINT "homepage_hero_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_hero_slides_locales" ADD CONSTRAINT "homepage_hero_slides_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_hero_slides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "smartphone_page_financing_points" ADD CONSTRAINT "smartphone_page_financing_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."smartphone_page_financing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "smartphone_page_financing" ADD CONSTRAINT "smartphone_page_financing_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "smartphone_page_financing" ADD CONSTRAINT "smartphone_page_financing_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."smartphone_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "smartphone_page_financing_locales" ADD CONSTRAINT "smartphone_page_financing_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."smartphone_page_financing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "smartphone_page_steps" ADD CONSTRAINT "smartphone_page_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."smartphone_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "smartphone_page_why" ADD CONSTRAINT "smartphone_page_why_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."smartphone_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_hours" ADD CONSTRAINT "site_settings_hours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_locales" ADD CONSTRAINT "site_settings_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "legal_pages_locales" ADD CONSTRAINT "legal_pages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."legal_pages"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "motorcycles_colours_order_idx" ON "motorcycles_colours" USING btree ("_order");
  CREATE INDEX "motorcycles_colours_parent_id_idx" ON "motorcycles_colours" USING btree ("_parent_id");
  CREATE INDEX "motorcycles_colours_image_idx" ON "motorcycles_colours" USING btree ("image_id");
  CREATE INDEX "motorcycles_feature_blocks_order_idx" ON "motorcycles_feature_blocks" USING btree ("_order");
  CREATE INDEX "motorcycles_feature_blocks_parent_id_idx" ON "motorcycles_feature_blocks" USING btree ("_parent_id");
  CREATE INDEX "motorcycles_feature_blocks_locale_idx" ON "motorcycles_feature_blocks" USING btree ("_locale");
  CREATE INDEX "motorcycles_specs_order_idx" ON "motorcycles_specs" USING btree ("_order");
  CREATE INDEX "motorcycles_specs_parent_id_idx" ON "motorcycles_specs" USING btree ("_parent_id");
  CREATE INDEX "motorcycles_specs_locale_idx" ON "motorcycles_specs" USING btree ("_locale");
  CREATE INDEX "motorcycles_stock_order_idx" ON "motorcycles_stock" USING btree ("_order");
  CREATE INDEX "motorcycles_stock_parent_id_idx" ON "motorcycles_stock" USING btree ("_parent_id");
  CREATE INDEX "motorcycles_stock_branch_idx" ON "motorcycles_stock" USING btree ("branch_id");
  CREATE UNIQUE INDEX "motorcycles_slug_idx" ON "motorcycles" USING btree ("slug");
  CREATE INDEX "motorcycles_brand_idx" ON "motorcycles" USING btree ("brand_id");
  CREATE INDEX "motorcycles_image_idx" ON "motorcycles" USING btree ("image_id");
  CREATE INDEX "motorcycles_updated_at_idx" ON "motorcycles" USING btree ("updated_at");
  CREATE INDEX "motorcycles_created_at_idx" ON "motorcycles" USING btree ("created_at");
  CREATE INDEX "motorcycles__status_idx" ON "motorcycles" USING btree ("_status");
  CREATE UNIQUE INDEX "motorcycles_locales_locale_parent_id_unique" ON "motorcycles_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "motorcycles_locales_parent_id_idx" ON "motorcycles_locales" USING btree ("_parent_id");
  CREATE INDEX "motorcycles_texts_order_parent" ON "motorcycles_texts" USING btree ("order","parent_id");
  CREATE INDEX "motorcycles_texts_locale_parent" ON "motorcycles_texts" USING btree ("locale","parent_id");
  CREATE INDEX "motorcycles_rels_order_idx" ON "motorcycles_rels" USING btree ("order");
  CREATE INDEX "motorcycles_rels_parent_idx" ON "motorcycles_rels" USING btree ("parent_id");
  CREATE INDEX "motorcycles_rels_path_idx" ON "motorcycles_rels" USING btree ("path");
  CREATE INDEX "motorcycles_rels_financing_partners_id_idx" ON "motorcycles_rels" USING btree ("financing_partners_id");
  CREATE INDEX "motorcycles_rels_media_id_idx" ON "motorcycles_rels" USING btree ("media_id");
  CREATE INDEX "_motorcycles_v_version_colours_order_idx" ON "_motorcycles_v_version_colours" USING btree ("_order");
  CREATE INDEX "_motorcycles_v_version_colours_parent_id_idx" ON "_motorcycles_v_version_colours" USING btree ("_parent_id");
  CREATE INDEX "_motorcycles_v_version_colours_image_idx" ON "_motorcycles_v_version_colours" USING btree ("image_id");
  CREATE INDEX "_motorcycles_v_version_feature_blocks_order_idx" ON "_motorcycles_v_version_feature_blocks" USING btree ("_order");
  CREATE INDEX "_motorcycles_v_version_feature_blocks_parent_id_idx" ON "_motorcycles_v_version_feature_blocks" USING btree ("_parent_id");
  CREATE INDEX "_motorcycles_v_version_feature_blocks_locale_idx" ON "_motorcycles_v_version_feature_blocks" USING btree ("_locale");
  CREATE INDEX "_motorcycles_v_version_specs_order_idx" ON "_motorcycles_v_version_specs" USING btree ("_order");
  CREATE INDEX "_motorcycles_v_version_specs_parent_id_idx" ON "_motorcycles_v_version_specs" USING btree ("_parent_id");
  CREATE INDEX "_motorcycles_v_version_specs_locale_idx" ON "_motorcycles_v_version_specs" USING btree ("_locale");
  CREATE INDEX "_motorcycles_v_version_stock_order_idx" ON "_motorcycles_v_version_stock" USING btree ("_order");
  CREATE INDEX "_motorcycles_v_version_stock_parent_id_idx" ON "_motorcycles_v_version_stock" USING btree ("_parent_id");
  CREATE INDEX "_motorcycles_v_version_stock_branch_idx" ON "_motorcycles_v_version_stock" USING btree ("branch_id");
  CREATE INDEX "_motorcycles_v_parent_idx" ON "_motorcycles_v" USING btree ("parent_id");
  CREATE INDEX "_motorcycles_v_version_version_slug_idx" ON "_motorcycles_v" USING btree ("version_slug");
  CREATE INDEX "_motorcycles_v_version_version_brand_idx" ON "_motorcycles_v" USING btree ("version_brand_id");
  CREATE INDEX "_motorcycles_v_version_version_image_idx" ON "_motorcycles_v" USING btree ("version_image_id");
  CREATE INDEX "_motorcycles_v_version_version_updated_at_idx" ON "_motorcycles_v" USING btree ("version_updated_at");
  CREATE INDEX "_motorcycles_v_version_version_created_at_idx" ON "_motorcycles_v" USING btree ("version_created_at");
  CREATE INDEX "_motorcycles_v_version_version__status_idx" ON "_motorcycles_v" USING btree ("version__status");
  CREATE INDEX "_motorcycles_v_created_at_idx" ON "_motorcycles_v" USING btree ("created_at");
  CREATE INDEX "_motorcycles_v_updated_at_idx" ON "_motorcycles_v" USING btree ("updated_at");
  CREATE INDEX "_motorcycles_v_snapshot_idx" ON "_motorcycles_v" USING btree ("snapshot");
  CREATE INDEX "_motorcycles_v_published_locale_idx" ON "_motorcycles_v" USING btree ("published_locale");
  CREATE INDEX "_motorcycles_v_latest_idx" ON "_motorcycles_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_motorcycles_v_locales_locale_parent_id_unique" ON "_motorcycles_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_motorcycles_v_locales_parent_id_idx" ON "_motorcycles_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_motorcycles_v_texts_order_parent" ON "_motorcycles_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "_motorcycles_v_texts_locale_parent" ON "_motorcycles_v_texts" USING btree ("locale","parent_id");
  CREATE INDEX "_motorcycles_v_rels_order_idx" ON "_motorcycles_v_rels" USING btree ("order");
  CREATE INDEX "_motorcycles_v_rels_parent_idx" ON "_motorcycles_v_rels" USING btree ("parent_id");
  CREATE INDEX "_motorcycles_v_rels_path_idx" ON "_motorcycles_v_rels" USING btree ("path");
  CREATE INDEX "_motorcycles_v_rels_financing_partners_id_idx" ON "_motorcycles_v_rels" USING btree ("financing_partners_id");
  CREATE INDEX "_motorcycles_v_rels_media_id_idx" ON "_motorcycles_v_rels" USING btree ("media_id");
  CREATE INDEX "rider_gear_colour_sizes_order_idx" ON "rider_gear_colour_sizes" USING btree ("_order");
  CREATE INDEX "rider_gear_colour_sizes_parent_id_idx" ON "rider_gear_colour_sizes" USING btree ("_parent_id");
  CREATE INDEX "rider_gear_colours_order_idx" ON "rider_gear_colours" USING btree ("_order");
  CREATE INDEX "rider_gear_colours_parent_id_idx" ON "rider_gear_colours" USING btree ("_parent_id");
  CREATE INDEX "rider_gear_colours_image_idx" ON "rider_gear_colours" USING btree ("image_id");
  CREATE INDEX "rider_gear_specs_order_idx" ON "rider_gear_specs" USING btree ("_order");
  CREATE INDEX "rider_gear_specs_parent_id_idx" ON "rider_gear_specs" USING btree ("_parent_id");
  CREATE INDEX "rider_gear_specs_locale_idx" ON "rider_gear_specs" USING btree ("_locale");
  CREATE INDEX "rider_gear_stock_order_idx" ON "rider_gear_stock" USING btree ("_order");
  CREATE INDEX "rider_gear_stock_parent_id_idx" ON "rider_gear_stock" USING btree ("_parent_id");
  CREATE INDEX "rider_gear_stock_branch_idx" ON "rider_gear_stock" USING btree ("branch_id");
  CREATE UNIQUE INDEX "rider_gear_slug_idx" ON "rider_gear" USING btree ("slug");
  CREATE INDEX "rider_gear_brand_idx" ON "rider_gear" USING btree ("brand_id");
  CREATE INDEX "rider_gear_image_idx" ON "rider_gear" USING btree ("image_id");
  CREATE INDEX "rider_gear_updated_at_idx" ON "rider_gear" USING btree ("updated_at");
  CREATE INDEX "rider_gear_created_at_idx" ON "rider_gear" USING btree ("created_at");
  CREATE INDEX "rider_gear__status_idx" ON "rider_gear" USING btree ("_status");
  CREATE UNIQUE INDEX "rider_gear_locales_locale_parent_id_unique" ON "rider_gear_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "rider_gear_locales_parent_id_idx" ON "rider_gear_locales" USING btree ("_parent_id");
  CREATE INDEX "rider_gear_texts_order_parent" ON "rider_gear_texts" USING btree ("order","parent_id");
  CREATE INDEX "rider_gear_texts_locale_parent" ON "rider_gear_texts" USING btree ("locale","parent_id");
  CREATE INDEX "rider_gear_rels_order_idx" ON "rider_gear_rels" USING btree ("order");
  CREATE INDEX "rider_gear_rels_parent_idx" ON "rider_gear_rels" USING btree ("parent_id");
  CREATE INDEX "rider_gear_rels_path_idx" ON "rider_gear_rels" USING btree ("path");
  CREATE INDEX "rider_gear_rels_media_id_idx" ON "rider_gear_rels" USING btree ("media_id");
  CREATE INDEX "_rider_gear_v_version_colour_sizes_order_idx" ON "_rider_gear_v_version_colour_sizes" USING btree ("_order");
  CREATE INDEX "_rider_gear_v_version_colour_sizes_parent_id_idx" ON "_rider_gear_v_version_colour_sizes" USING btree ("_parent_id");
  CREATE INDEX "_rider_gear_v_version_colours_order_idx" ON "_rider_gear_v_version_colours" USING btree ("_order");
  CREATE INDEX "_rider_gear_v_version_colours_parent_id_idx" ON "_rider_gear_v_version_colours" USING btree ("_parent_id");
  CREATE INDEX "_rider_gear_v_version_colours_image_idx" ON "_rider_gear_v_version_colours" USING btree ("image_id");
  CREATE INDEX "_rider_gear_v_version_specs_order_idx" ON "_rider_gear_v_version_specs" USING btree ("_order");
  CREATE INDEX "_rider_gear_v_version_specs_parent_id_idx" ON "_rider_gear_v_version_specs" USING btree ("_parent_id");
  CREATE INDEX "_rider_gear_v_version_specs_locale_idx" ON "_rider_gear_v_version_specs" USING btree ("_locale");
  CREATE INDEX "_rider_gear_v_version_stock_order_idx" ON "_rider_gear_v_version_stock" USING btree ("_order");
  CREATE INDEX "_rider_gear_v_version_stock_parent_id_idx" ON "_rider_gear_v_version_stock" USING btree ("_parent_id");
  CREATE INDEX "_rider_gear_v_version_stock_branch_idx" ON "_rider_gear_v_version_stock" USING btree ("branch_id");
  CREATE INDEX "_rider_gear_v_parent_idx" ON "_rider_gear_v" USING btree ("parent_id");
  CREATE INDEX "_rider_gear_v_version_version_slug_idx" ON "_rider_gear_v" USING btree ("version_slug");
  CREATE INDEX "_rider_gear_v_version_version_brand_idx" ON "_rider_gear_v" USING btree ("version_brand_id");
  CREATE INDEX "_rider_gear_v_version_version_image_idx" ON "_rider_gear_v" USING btree ("version_image_id");
  CREATE INDEX "_rider_gear_v_version_version_updated_at_idx" ON "_rider_gear_v" USING btree ("version_updated_at");
  CREATE INDEX "_rider_gear_v_version_version_created_at_idx" ON "_rider_gear_v" USING btree ("version_created_at");
  CREATE INDEX "_rider_gear_v_version_version__status_idx" ON "_rider_gear_v" USING btree ("version__status");
  CREATE INDEX "_rider_gear_v_created_at_idx" ON "_rider_gear_v" USING btree ("created_at");
  CREATE INDEX "_rider_gear_v_updated_at_idx" ON "_rider_gear_v" USING btree ("updated_at");
  CREATE INDEX "_rider_gear_v_snapshot_idx" ON "_rider_gear_v" USING btree ("snapshot");
  CREATE INDEX "_rider_gear_v_published_locale_idx" ON "_rider_gear_v" USING btree ("published_locale");
  CREATE INDEX "_rider_gear_v_latest_idx" ON "_rider_gear_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_rider_gear_v_locales_locale_parent_id_unique" ON "_rider_gear_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_rider_gear_v_locales_parent_id_idx" ON "_rider_gear_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_rider_gear_v_texts_order_parent" ON "_rider_gear_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "_rider_gear_v_texts_locale_parent" ON "_rider_gear_v_texts" USING btree ("locale","parent_id");
  CREATE INDEX "_rider_gear_v_rels_order_idx" ON "_rider_gear_v_rels" USING btree ("order");
  CREATE INDEX "_rider_gear_v_rels_parent_idx" ON "_rider_gear_v_rels" USING btree ("parent_id");
  CREATE INDEX "_rider_gear_v_rels_path_idx" ON "_rider_gear_v_rels" USING btree ("path");
  CREATE INDEX "_rider_gear_v_rels_media_id_idx" ON "_rider_gear_v_rels" USING btree ("media_id");
  CREATE INDEX "accessories_fitment_order_idx" ON "accessories_fitment" USING btree ("_order");
  CREATE INDEX "accessories_fitment_parent_id_idx" ON "accessories_fitment" USING btree ("_parent_id");
  CREATE INDEX "accessories_colours_order_idx" ON "accessories_colours" USING btree ("_order");
  CREATE INDEX "accessories_colours_parent_id_idx" ON "accessories_colours" USING btree ("_parent_id");
  CREATE INDEX "accessories_colours_image_idx" ON "accessories_colours" USING btree ("image_id");
  CREATE INDEX "accessories_specs_order_idx" ON "accessories_specs" USING btree ("_order");
  CREATE INDEX "accessories_specs_parent_id_idx" ON "accessories_specs" USING btree ("_parent_id");
  CREATE INDEX "accessories_specs_locale_idx" ON "accessories_specs" USING btree ("_locale");
  CREATE INDEX "accessories_stock_order_idx" ON "accessories_stock" USING btree ("_order");
  CREATE INDEX "accessories_stock_parent_id_idx" ON "accessories_stock" USING btree ("_parent_id");
  CREATE INDEX "accessories_stock_branch_idx" ON "accessories_stock" USING btree ("branch_id");
  CREATE UNIQUE INDEX "accessories_slug_idx" ON "accessories" USING btree ("slug");
  CREATE INDEX "accessories_brand_idx" ON "accessories" USING btree ("brand_id");
  CREATE INDEX "accessories_image_idx" ON "accessories" USING btree ("image_id");
  CREATE INDEX "accessories_updated_at_idx" ON "accessories" USING btree ("updated_at");
  CREATE INDEX "accessories_created_at_idx" ON "accessories" USING btree ("created_at");
  CREATE INDEX "accessories__status_idx" ON "accessories" USING btree ("_status");
  CREATE UNIQUE INDEX "accessories_locales_locale_parent_id_unique" ON "accessories_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "accessories_locales_parent_id_idx" ON "accessories_locales" USING btree ("_parent_id");
  CREATE INDEX "accessories_texts_order_parent" ON "accessories_texts" USING btree ("order","parent_id");
  CREATE INDEX "accessories_texts_locale_parent" ON "accessories_texts" USING btree ("locale","parent_id");
  CREATE INDEX "accessories_rels_order_idx" ON "accessories_rels" USING btree ("order");
  CREATE INDEX "accessories_rels_parent_idx" ON "accessories_rels" USING btree ("parent_id");
  CREATE INDEX "accessories_rels_path_idx" ON "accessories_rels" USING btree ("path");
  CREATE INDEX "accessories_rels_media_id_idx" ON "accessories_rels" USING btree ("media_id");
  CREATE INDEX "_accessories_v_version_fitment_order_idx" ON "_accessories_v_version_fitment" USING btree ("_order");
  CREATE INDEX "_accessories_v_version_fitment_parent_id_idx" ON "_accessories_v_version_fitment" USING btree ("_parent_id");
  CREATE INDEX "_accessories_v_version_colours_order_idx" ON "_accessories_v_version_colours" USING btree ("_order");
  CREATE INDEX "_accessories_v_version_colours_parent_id_idx" ON "_accessories_v_version_colours" USING btree ("_parent_id");
  CREATE INDEX "_accessories_v_version_colours_image_idx" ON "_accessories_v_version_colours" USING btree ("image_id");
  CREATE INDEX "_accessories_v_version_specs_order_idx" ON "_accessories_v_version_specs" USING btree ("_order");
  CREATE INDEX "_accessories_v_version_specs_parent_id_idx" ON "_accessories_v_version_specs" USING btree ("_parent_id");
  CREATE INDEX "_accessories_v_version_specs_locale_idx" ON "_accessories_v_version_specs" USING btree ("_locale");
  CREATE INDEX "_accessories_v_version_stock_order_idx" ON "_accessories_v_version_stock" USING btree ("_order");
  CREATE INDEX "_accessories_v_version_stock_parent_id_idx" ON "_accessories_v_version_stock" USING btree ("_parent_id");
  CREATE INDEX "_accessories_v_version_stock_branch_idx" ON "_accessories_v_version_stock" USING btree ("branch_id");
  CREATE INDEX "_accessories_v_parent_idx" ON "_accessories_v" USING btree ("parent_id");
  CREATE INDEX "_accessories_v_version_version_slug_idx" ON "_accessories_v" USING btree ("version_slug");
  CREATE INDEX "_accessories_v_version_version_brand_idx" ON "_accessories_v" USING btree ("version_brand_id");
  CREATE INDEX "_accessories_v_version_version_image_idx" ON "_accessories_v" USING btree ("version_image_id");
  CREATE INDEX "_accessories_v_version_version_updated_at_idx" ON "_accessories_v" USING btree ("version_updated_at");
  CREATE INDEX "_accessories_v_version_version_created_at_idx" ON "_accessories_v" USING btree ("version_created_at");
  CREATE INDEX "_accessories_v_version_version__status_idx" ON "_accessories_v" USING btree ("version__status");
  CREATE INDEX "_accessories_v_created_at_idx" ON "_accessories_v" USING btree ("created_at");
  CREATE INDEX "_accessories_v_updated_at_idx" ON "_accessories_v" USING btree ("updated_at");
  CREATE INDEX "_accessories_v_snapshot_idx" ON "_accessories_v" USING btree ("snapshot");
  CREATE INDEX "_accessories_v_published_locale_idx" ON "_accessories_v" USING btree ("published_locale");
  CREATE INDEX "_accessories_v_latest_idx" ON "_accessories_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_accessories_v_locales_locale_parent_id_unique" ON "_accessories_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_accessories_v_locales_parent_id_idx" ON "_accessories_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_accessories_v_texts_order_parent" ON "_accessories_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "_accessories_v_texts_locale_parent" ON "_accessories_v_texts" USING btree ("locale","parent_id");
  CREATE INDEX "_accessories_v_rels_order_idx" ON "_accessories_v_rels" USING btree ("order");
  CREATE INDEX "_accessories_v_rels_parent_idx" ON "_accessories_v_rels" USING btree ("parent_id");
  CREATE INDEX "_accessories_v_rels_path_idx" ON "_accessories_v_rels" USING btree ("path");
  CREATE INDEX "_accessories_v_rels_media_id_idx" ON "_accessories_v_rels" USING btree ("media_id");
  CREATE INDEX "phones_storage_order_idx" ON "phones_storage" USING btree ("_order");
  CREATE INDEX "phones_storage_parent_id_idx" ON "phones_storage" USING btree ("_parent_id");
  CREATE INDEX "phones_image_idx" ON "phones" USING btree ("image_id");
  CREATE INDEX "phones_updated_at_idx" ON "phones" USING btree ("updated_at");
  CREATE INDEX "phones_created_at_idx" ON "phones" USING btree ("created_at");
  CREATE UNIQUE INDEX "brands_name_idx" ON "brands" USING btree ("name");
  CREATE INDEX "brands_logo_idx" ON "brands" USING btree ("logo_id");
  CREATE INDEX "brands_updated_at_idx" ON "brands" USING btree ("updated_at");
  CREATE INDEX "brands_created_at_idx" ON "brands" USING btree ("created_at");
  CREATE UNIQUE INDEX "financing_partners_name_idx" ON "financing_partners" USING btree ("name");
  CREATE INDEX "financing_partners_logo_idx" ON "financing_partners" USING btree ("logo_id");
  CREATE INDEX "financing_partners_updated_at_idx" ON "financing_partners" USING btree ("updated_at");
  CREATE INDEX "financing_partners_created_at_idx" ON "financing_partners" USING btree ("created_at");
  CREATE UNIQUE INDEX "posts_slug_idx" ON "posts" USING btree ("slug");
  CREATE INDEX "posts_image_idx" ON "posts" USING btree ("image_id");
  CREATE INDEX "posts_updated_at_idx" ON "posts" USING btree ("updated_at");
  CREATE INDEX "posts_created_at_idx" ON "posts" USING btree ("created_at");
  CREATE INDEX "posts__status_idx" ON "posts" USING btree ("_status");
  CREATE UNIQUE INDEX "posts_locales_locale_parent_id_unique" ON "posts_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "posts_locales_parent_id_idx" ON "posts_locales" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_parent_idx" ON "_posts_v" USING btree ("parent_id");
  CREATE INDEX "_posts_v_version_version_slug_idx" ON "_posts_v" USING btree ("version_slug");
  CREATE INDEX "_posts_v_version_version_image_idx" ON "_posts_v" USING btree ("version_image_id");
  CREATE INDEX "_posts_v_version_version_updated_at_idx" ON "_posts_v" USING btree ("version_updated_at");
  CREATE INDEX "_posts_v_version_version_created_at_idx" ON "_posts_v" USING btree ("version_created_at");
  CREATE INDEX "_posts_v_version_version__status_idx" ON "_posts_v" USING btree ("version__status");
  CREATE INDEX "_posts_v_created_at_idx" ON "_posts_v" USING btree ("created_at");
  CREATE INDEX "_posts_v_updated_at_idx" ON "_posts_v" USING btree ("updated_at");
  CREATE INDEX "_posts_v_snapshot_idx" ON "_posts_v" USING btree ("snapshot");
  CREATE INDEX "_posts_v_published_locale_idx" ON "_posts_v" USING btree ("published_locale");
  CREATE INDEX "_posts_v_latest_idx" ON "_posts_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_posts_v_locales_locale_parent_id_unique" ON "_posts_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_posts_v_locales_parent_id_idx" ON "_posts_v_locales" USING btree ("_parent_id");
  CREATE INDEX "faqs_updated_at_idx" ON "faqs" USING btree ("updated_at");
  CREATE INDEX "faqs_created_at_idx" ON "faqs" USING btree ("created_at");
  CREATE UNIQUE INDEX "faqs_locales_locale_parent_id_unique" ON "faqs_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "faqs_locales_parent_id_idx" ON "faqs_locales" USING btree ("_parent_id");
  CREATE INDEX "reviews_updated_at_idx" ON "reviews" USING btree ("updated_at");
  CREATE INDEX "reviews_created_at_idx" ON "reviews" USING btree ("created_at");
  CREATE UNIQUE INDEX "reviews_locales_locale_parent_id_unique" ON "reviews_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "reviews_locales_parent_id_idx" ON "reviews_locales" USING btree ("_parent_id");
  CREATE INDEX "media_folder_idx" ON "media" USING btree ("folder_id");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE UNIQUE INDEX "media_locales_locale_parent_id_unique" ON "media_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "media_locales_parent_id_idx" ON "media_locales" USING btree ("_parent_id");
  CREATE INDEX "branches_staff_order_idx" ON "branches_staff" USING btree ("_order");
  CREATE INDEX "branches_staff_parent_id_idx" ON "branches_staff" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "branches_code_idx" ON "branches" USING btree ("code");
  CREATE INDEX "branches_updated_at_idx" ON "branches" USING btree ("updated_at");
  CREATE INDEX "branches_created_at_idx" ON "branches" USING btree ("created_at");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_folders_folder_type_order_idx" ON "payload_folders_folder_type" USING btree ("order");
  CREATE INDEX "payload_folders_folder_type_parent_idx" ON "payload_folders_folder_type" USING btree ("parent_id");
  CREATE INDEX "payload_folders_name_idx" ON "payload_folders" USING btree ("name");
  CREATE INDEX "payload_folders_folder_idx" ON "payload_folders" USING btree ("folder_id");
  CREATE INDEX "payload_folders_updated_at_idx" ON "payload_folders" USING btree ("updated_at");
  CREATE INDEX "payload_folders_created_at_idx" ON "payload_folders" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_motorcycles_id_idx" ON "payload_locked_documents_rels" USING btree ("motorcycles_id");
  CREATE INDEX "payload_locked_documents_rels_rider_gear_id_idx" ON "payload_locked_documents_rels" USING btree ("rider_gear_id");
  CREATE INDEX "payload_locked_documents_rels_accessories_id_idx" ON "payload_locked_documents_rels" USING btree ("accessories_id");
  CREATE INDEX "payload_locked_documents_rels_phones_id_idx" ON "payload_locked_documents_rels" USING btree ("phones_id");
  CREATE INDEX "payload_locked_documents_rels_brands_id_idx" ON "payload_locked_documents_rels" USING btree ("brands_id");
  CREATE INDEX "payload_locked_documents_rels_financing_partners_id_idx" ON "payload_locked_documents_rels" USING btree ("financing_partners_id");
  CREATE INDEX "payload_locked_documents_rels_posts_id_idx" ON "payload_locked_documents_rels" USING btree ("posts_id");
  CREATE INDEX "payload_locked_documents_rels_faqs_id_idx" ON "payload_locked_documents_rels" USING btree ("faqs_id");
  CREATE INDEX "payload_locked_documents_rels_reviews_id_idx" ON "payload_locked_documents_rels" USING btree ("reviews_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_branches_id_idx" ON "payload_locked_documents_rels" USING btree ("branches_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_payload_folders_id_idx" ON "payload_locked_documents_rels" USING btree ("payload_folders_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "homepage_hero_slides_ctas_order_idx" ON "homepage_hero_slides_ctas" USING btree ("_order");
  CREATE INDEX "homepage_hero_slides_ctas_parent_id_idx" ON "homepage_hero_slides_ctas" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "homepage_hero_slides_ctas_locales_locale_parent_id_unique" ON "homepage_hero_slides_ctas_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "homepage_hero_slides_ctas_locales_parent_id_idx" ON "homepage_hero_slides_ctas_locales" USING btree ("_parent_id");
  CREATE INDEX "homepage_hero_slides_order_idx" ON "homepage_hero_slides" USING btree ("_order");
  CREATE INDEX "homepage_hero_slides_parent_id_idx" ON "homepage_hero_slides" USING btree ("_parent_id");
  CREATE INDEX "homepage_hero_slides_desktop_idx" ON "homepage_hero_slides" USING btree ("desktop_id");
  CREATE INDEX "homepage_hero_slides_mobile_idx" ON "homepage_hero_slides" USING btree ("mobile_id");
  CREATE UNIQUE INDEX "homepage_hero_slides_locales_locale_parent_id_unique" ON "homepage_hero_slides_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "homepage_hero_slides_locales_parent_id_idx" ON "homepage_hero_slides_locales" USING btree ("_parent_id");
  CREATE INDEX "smartphone_page_financing_points_order_idx" ON "smartphone_page_financing_points" USING btree ("_order");
  CREATE INDEX "smartphone_page_financing_points_parent_id_idx" ON "smartphone_page_financing_points" USING btree ("_parent_id");
  CREATE INDEX "smartphone_page_financing_points_locale_idx" ON "smartphone_page_financing_points" USING btree ("_locale");
  CREATE INDEX "smartphone_page_financing_order_idx" ON "smartphone_page_financing" USING btree ("_order");
  CREATE INDEX "smartphone_page_financing_parent_id_idx" ON "smartphone_page_financing" USING btree ("_parent_id");
  CREATE INDEX "smartphone_page_financing_logo_idx" ON "smartphone_page_financing" USING btree ("logo_id");
  CREATE UNIQUE INDEX "smartphone_page_financing_locales_locale_parent_id_unique" ON "smartphone_page_financing_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "smartphone_page_financing_locales_parent_id_idx" ON "smartphone_page_financing_locales" USING btree ("_parent_id");
  CREATE INDEX "smartphone_page_steps_order_idx" ON "smartphone_page_steps" USING btree ("_order");
  CREATE INDEX "smartphone_page_steps_parent_id_idx" ON "smartphone_page_steps" USING btree ("_parent_id");
  CREATE INDEX "smartphone_page_steps_locale_idx" ON "smartphone_page_steps" USING btree ("_locale");
  CREATE INDEX "smartphone_page_why_order_idx" ON "smartphone_page_why" USING btree ("_order");
  CREATE INDEX "smartphone_page_why_parent_id_idx" ON "smartphone_page_why" USING btree ("_parent_id");
  CREATE INDEX "smartphone_page_why_locale_idx" ON "smartphone_page_why" USING btree ("_locale");
  CREATE INDEX "site_settings_hours_order_idx" ON "site_settings_hours" USING btree ("_order");
  CREATE INDEX "site_settings_hours_parent_id_idx" ON "site_settings_hours" USING btree ("_parent_id");
  CREATE INDEX "site_settings_hours_locale_idx" ON "site_settings_hours" USING btree ("_locale");
  CREATE UNIQUE INDEX "site_settings_locales_locale_parent_id_unique" ON "site_settings_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_settings_locales_parent_id_idx" ON "site_settings_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "legal_pages_locales_locale_parent_id_unique" ON "legal_pages_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "legal_pages_locales_parent_id_idx" ON "legal_pages_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "motorcycles_colours" CASCADE;
  DROP TABLE "motorcycles_feature_blocks" CASCADE;
  DROP TABLE "motorcycles_specs" CASCADE;
  DROP TABLE "motorcycles_stock" CASCADE;
  DROP TABLE "motorcycles" CASCADE;
  DROP TABLE "motorcycles_locales" CASCADE;
  DROP TABLE "motorcycles_texts" CASCADE;
  DROP TABLE "motorcycles_rels" CASCADE;
  DROP TABLE "_motorcycles_v_version_colours" CASCADE;
  DROP TABLE "_motorcycles_v_version_feature_blocks" CASCADE;
  DROP TABLE "_motorcycles_v_version_specs" CASCADE;
  DROP TABLE "_motorcycles_v_version_stock" CASCADE;
  DROP TABLE "_motorcycles_v" CASCADE;
  DROP TABLE "_motorcycles_v_locales" CASCADE;
  DROP TABLE "_motorcycles_v_texts" CASCADE;
  DROP TABLE "_motorcycles_v_rels" CASCADE;
  DROP TABLE "rider_gear_colour_sizes" CASCADE;
  DROP TABLE "rider_gear_colours" CASCADE;
  DROP TABLE "rider_gear_specs" CASCADE;
  DROP TABLE "rider_gear_stock" CASCADE;
  DROP TABLE "rider_gear" CASCADE;
  DROP TABLE "rider_gear_locales" CASCADE;
  DROP TABLE "rider_gear_texts" CASCADE;
  DROP TABLE "rider_gear_rels" CASCADE;
  DROP TABLE "_rider_gear_v_version_colour_sizes" CASCADE;
  DROP TABLE "_rider_gear_v_version_colours" CASCADE;
  DROP TABLE "_rider_gear_v_version_specs" CASCADE;
  DROP TABLE "_rider_gear_v_version_stock" CASCADE;
  DROP TABLE "_rider_gear_v" CASCADE;
  DROP TABLE "_rider_gear_v_locales" CASCADE;
  DROP TABLE "_rider_gear_v_texts" CASCADE;
  DROP TABLE "_rider_gear_v_rels" CASCADE;
  DROP TABLE "accessories_fitment" CASCADE;
  DROP TABLE "accessories_colours" CASCADE;
  DROP TABLE "accessories_specs" CASCADE;
  DROP TABLE "accessories_stock" CASCADE;
  DROP TABLE "accessories" CASCADE;
  DROP TABLE "accessories_locales" CASCADE;
  DROP TABLE "accessories_texts" CASCADE;
  DROP TABLE "accessories_rels" CASCADE;
  DROP TABLE "_accessories_v_version_fitment" CASCADE;
  DROP TABLE "_accessories_v_version_colours" CASCADE;
  DROP TABLE "_accessories_v_version_specs" CASCADE;
  DROP TABLE "_accessories_v_version_stock" CASCADE;
  DROP TABLE "_accessories_v" CASCADE;
  DROP TABLE "_accessories_v_locales" CASCADE;
  DROP TABLE "_accessories_v_texts" CASCADE;
  DROP TABLE "_accessories_v_rels" CASCADE;
  DROP TABLE "phones_storage" CASCADE;
  DROP TABLE "phones" CASCADE;
  DROP TABLE "brands" CASCADE;
  DROP TABLE "financing_partners" CASCADE;
  DROP TABLE "posts" CASCADE;
  DROP TABLE "posts_locales" CASCADE;
  DROP TABLE "_posts_v" CASCADE;
  DROP TABLE "_posts_v_locales" CASCADE;
  DROP TABLE "faqs" CASCADE;
  DROP TABLE "faqs_locales" CASCADE;
  DROP TABLE "reviews" CASCADE;
  DROP TABLE "reviews_locales" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "media_locales" CASCADE;
  DROP TABLE "branches_staff" CASCADE;
  DROP TABLE "branches" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_folders_folder_type" CASCADE;
  DROP TABLE "payload_folders" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "homepage_hero_slides_ctas" CASCADE;
  DROP TABLE "homepage_hero_slides_ctas_locales" CASCADE;
  DROP TABLE "homepage_hero_slides" CASCADE;
  DROP TABLE "homepage_hero_slides_locales" CASCADE;
  DROP TABLE "homepage" CASCADE;
  DROP TABLE "smartphone_page_financing_points" CASCADE;
  DROP TABLE "smartphone_page_financing" CASCADE;
  DROP TABLE "smartphone_page_financing_locales" CASCADE;
  DROP TABLE "smartphone_page_steps" CASCADE;
  DROP TABLE "smartphone_page_why" CASCADE;
  DROP TABLE "smartphone_page" CASCADE;
  DROP TABLE "site_settings_hours" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TABLE "site_settings_locales" CASCADE;
  DROP TABLE "legal_pages" CASCADE;
  DROP TABLE "legal_pages_locales" CASCADE;
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum_motorcycles_availability";
  DROP TYPE "public"."enum_motorcycles_type";
  DROP TYPE "public"."enum_motorcycles_status";
  DROP TYPE "public"."enum__motorcycles_v_version_availability";
  DROP TYPE "public"."enum__motorcycles_v_version_type";
  DROP TYPE "public"."enum__motorcycles_v_version_status";
  DROP TYPE "public"."enum__motorcycles_v_published_locale";
  DROP TYPE "public"."enum_rider_gear_availability";
  DROP TYPE "public"."enum_rider_gear_share_variant";
  DROP TYPE "public"."enum_rider_gear_gear_type";
  DROP TYPE "public"."enum_rider_gear_status";
  DROP TYPE "public"."enum__rider_gear_v_version_availability";
  DROP TYPE "public"."enum__rider_gear_v_version_share_variant";
  DROP TYPE "public"."enum__rider_gear_v_version_gear_type";
  DROP TYPE "public"."enum__rider_gear_v_version_status";
  DROP TYPE "public"."enum__rider_gear_v_published_locale";
  DROP TYPE "public"."enum_accessories_availability";
  DROP TYPE "public"."enum_accessories_share_variant";
  DROP TYPE "public"."enum_accessories_accessory_type";
  DROP TYPE "public"."enum_accessories_status";
  DROP TYPE "public"."enum__accessories_v_version_availability";
  DROP TYPE "public"."enum__accessories_v_version_share_variant";
  DROP TYPE "public"."enum__accessories_v_version_accessory_type";
  DROP TYPE "public"."enum__accessories_v_version_status";
  DROP TYPE "public"."enum__accessories_v_published_locale";
  DROP TYPE "public"."enum_phones_make";
  DROP TYPE "public"."enum_brands_catalogue";
  DROP TYPE "public"."enum_posts_status";
  DROP TYPE "public"."enum__posts_v_version_status";
  DROP TYPE "public"."enum__posts_v_published_locale";
  DROP TYPE "public"."enum_faqs_group";
  DROP TYPE "public"."enum_branches_region";
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_payload_folders_folder_type";
  DROP TYPE "public"."enum_homepage_hero_slides_ctas_kind";
  DROP TYPE "public"."enum_homepage_hero_slides_ctas_whatsapp_line";
  DROP TYPE "public"."enum_homepage_hero_slides_tone";
  DROP TYPE "public"."enum_homepage_hero_slides_focus";
  DROP TYPE "public"."enum_smartphone_page_financing_points_icon";
  DROP TYPE "public"."enum_smartphone_page_steps_icon";
  DROP TYPE "public"."enum_smartphone_page_why_icon";`)
}
