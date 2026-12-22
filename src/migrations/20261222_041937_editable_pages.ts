import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'
import { fillPageContent } from '../payload/fillPageContent'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_homepage_why_us_items_icon" AS ENUM('wallet', 'badgeCheck', 'chat', 'grid', 'fileCheck', 'shieldCheck', 'gauge', 'smartphone', 'creditCard', 'mapPin', 'zap', 'sliders', 'fileText', 'userCheck', 'packageCheck', 'store', 'handshake', 'banknote', 'checkCircle');
  CREATE TYPE "public"."enum_homepage_how_it_works_tabs_steps_icon" AS ENUM('form', 'evaluate', 'sign', 'key', 'calendar', 'inspect', 'offer', 'paid', 'bike', 'documents', 'showroom');
  CREATE TYPE "public"."enum_shop_pages_motorcycles_filters_source" AS ENUM('brand', 'type', 'deposit', 'year', 'cc', 'availability');
  CREATE TYPE "public"."enum_shop_pages_rider_gear_filters_source" AS ENUM('brand', 'type', 'size', 'price', 'availability');
  CREATE TYPE "public"."enum_shop_pages_accessories_filters_source" AS ENUM('brand', 'type', 'model', 'price', 'availability');
  CREATE TYPE "public"."enum_sell_page_requirements_items_icon" AS ENUM('wallet', 'badgeCheck', 'chat', 'grid', 'fileCheck', 'shieldCheck', 'gauge', 'smartphone', 'creditCard', 'mapPin', 'zap', 'sliders', 'fileText', 'userCheck', 'packageCheck', 'store', 'handshake', 'banknote', 'checkCircle');
  CREATE TABLE "homepage_categories_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link" varchar NOT NULL,
  	"image_id" integer
  );
  
  CREATE TABLE "homepage_categories_cards_locales" (
  	"title" varchar NOT NULL,
  	"blurb" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "homepage_brand_wall_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link" varchar NOT NULL
  );
  
  CREATE TABLE "homepage_brand_wall_keywords_locales" (
  	"keyword" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "homepage_services_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"link" varchar
  );
  
  CREATE TABLE "homepage_services_items_locales" (
  	"title" varchar NOT NULL,
  	"image_alt" varchar,
  	"message" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "homepage_why_us_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_homepage_why_us_items_icon" NOT NULL
  );
  
  CREATE TABLE "homepage_why_us_items_locales" (
  	"title" varchar NOT NULL,
  	"body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "homepage_how_it_works_tabs_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_homepage_how_it_works_tabs_steps_icon" NOT NULL
  );
  
  CREATE TABLE "homepage_how_it_works_tabs_steps_locales" (
  	"title" varchar NOT NULL,
  	"body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "homepage_how_it_works_tabs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "homepage_how_it_works_tabs_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "homepage_locales" (
  	"categories_kicker" varchar,
  	"categories_title" varchar,
  	"categories_see_more_label" varchar,
  	"brand_wall_kicker" varchar,
  	"brand_wall_title" varchar,
  	"brand_wall_search_placeholder" varchar,
  	"services_kicker" varchar,
  	"services_title" varchar,
  	"services_whatsapp_label" varchar,
  	"arrivals_kicker" varchar,
  	"arrivals_title" varchar,
  	"arrivals_lead" varchar,
  	"arrivals_view_all_label" varchar,
  	"arrivals_bikes_title" varchar,
  	"arrivals_gear_title" varchar,
  	"why_us_kicker" varchar,
  	"why_us_title" varchar,
  	"how_it_works_kicker" varchar,
  	"how_it_works_title" varchar,
  	"how_it_works_lead" varchar,
  	"cta_title" varchar,
  	"cta_body" varchar,
  	"cta_cta_label" varchar,
  	"cta_message" varchar,
  	"cta_secondary_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "homepage_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar,
  	"locale" "_locales"
  );
  
  CREATE TABLE "homepage_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"brands_id" integer,
  	"motorcycles_id" integer,
  	"rider_gear_id" integer,
  	"accessories_id" integer
  );
  
  CREATE TABLE "shop_pages_motorcycles_filters_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"min" numeric,
  	"max" numeric
  );
  
  CREATE TABLE "shop_pages_motorcycles_filters_options_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "shop_pages_motorcycles_filters" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"source" "enum_shop_pages_motorcycles_filters_source" NOT NULL
  );
  
  CREATE TABLE "shop_pages_motorcycles_filters_locales" (
  	"title" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "shop_pages_rider_gear_filters_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"min" numeric,
  	"max" numeric
  );
  
  CREATE TABLE "shop_pages_rider_gear_filters_options_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "shop_pages_rider_gear_filters" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"source" "enum_shop_pages_rider_gear_filters_source" NOT NULL
  );
  
  CREATE TABLE "shop_pages_rider_gear_filters_locales" (
  	"title" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "shop_pages_accessories_filters_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"min" numeric,
  	"max" numeric
  );
  
  CREATE TABLE "shop_pages_accessories_filters_options_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "shop_pages_accessories_filters" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"source" "enum_shop_pages_accessories_filters_source" NOT NULL
  );
  
  CREATE TABLE "shop_pages_accessories_filters_locales" (
  	"title" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "shop_pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "shop_pages_locales" (
  	"motorcycles_intro" varchar,
  	"rider_gear_intro" varchar,
  	"accessories_intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "sell_page_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "sell_page_steps_locales" (
  	"title" varchar NOT NULL,
  	"body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "sell_page_requirements_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_sell_page_requirements_items_icon" NOT NULL
  );
  
  CREATE TABLE "sell_page_requirements_items_locales" (
  	"title" varchar NOT NULL,
  	"body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "sell_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "sell_page_locales" (
  	"hero_eyebrow" varchar,
  	"hero_title" varchar,
  	"hero_lead" varchar,
  	"hero_image_alt" varchar,
  	"hero_sell_label" varchar,
  	"hero_trade_in_label" varchar,
  	"hero_sell_message" varchar,
  	"hero_trade_in_message" varchar,
  	"requirements_kicker" varchar,
  	"requirements_title" varchar,
  	"requirements_lead" varchar,
  	"branches_kicker" varchar,
  	"branches_title" varchar,
  	"branches_lead" varchar,
  	"final_cta_title" varchar,
  	"final_cta_body" varchar,
  	"final_cta_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "smartphone_page_locales" (
  	"notice" varchar,
  	"hero_eyebrow" varchar,
  	"hero_title" varchar,
  	"hero_lead" varchar,
  	"hero_cta_label" varchar,
  	"collection_kicker" varchar,
  	"collection_title" varchar,
  	"collection_lead" varchar,
  	"collection_hours" varchar,
  	"collection_phones" varchar,
  	"collection_bring" varchar,
  	"collection_cta_label" varchar,
  	"final_cta_title" varchar,
  	"final_cta_body" varchar,
  	"final_cta_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "about_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "about_page_locales" (
  	"eyebrow" varchar,
  	"title" varchar,
  	"intro" varchar,
  	"image_alt" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "navigation_header_menu_children" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link" varchar NOT NULL
  );
  
  CREATE TABLE "navigation_header_menu_children_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "navigation_header_menu" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link" varchar NOT NULL
  );
  
  CREATE TABLE "navigation_header_menu_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "navigation_footer_navigate_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link" varchar NOT NULL
  );
  
  CREATE TABLE "navigation_footer_navigate_links_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "navigation_footer_resources_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link" varchar NOT NULL
  );
  
  CREATE TABLE "navigation_footer_resources_links_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "navigation" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_logo_id" integer,
  	"footer_logo_id" integer,
  	"footer_show_socials" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "navigation_locales" (
  	"header_search_placeholder" varchar,
  	"footer_blurb" varchar,
  	"footer_navigate_title" varchar,
  	"footer_hours_title" varchar,
  	"footer_resources_title" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "site_settings_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"facebook" varchar,
  	"instagram" varchar,
  	"tiktok" varchar
  );
  
  ALTER TABLE "motorcycles" ALTER COLUMN "type" SET DATA TYPE varchar;
  ALTER TABLE "_motorcycles_v" ALTER COLUMN "version_type" SET DATA TYPE varchar;
  ALTER TABLE "rider_gear" ALTER COLUMN "gear_type" SET DATA TYPE varchar;
  ALTER TABLE "_rider_gear_v" ALTER COLUMN "version_gear_type" SET DATA TYPE varchar;
  ALTER TABLE "accessories" ALTER COLUMN "accessory_type" SET DATA TYPE varchar;
  ALTER TABLE "_accessories_v" ALTER COLUMN "version_accessory_type" SET DATA TYPE varchar;
  ALTER TABLE "branches" ALTER COLUMN "region" SET DATA TYPE varchar;
  ALTER TABLE "homepage" ADD COLUMN "arrivals_bikes_link" varchar;
  ALTER TABLE "homepage" ADD COLUMN "arrivals_gear_link" varchar;
  ALTER TABLE "homepage" ADD COLUMN "cta_secondary_link" varchar;
  ALTER TABLE "smartphone_page" ADD COLUMN "hero_desktop_id" integer;
  ALTER TABLE "smartphone_page" ADD COLUMN "hero_mobile_id" integer;
  ALTER TABLE "smartphone_page" ADD COLUMN "collection_branch_id" integer;
  ALTER TABLE "smartphone_page" ADD COLUMN "collection_map_query" varchar;
  ALTER TABLE "homepage_categories_cards" ADD CONSTRAINT "homepage_categories_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_categories_cards" ADD CONSTRAINT "homepage_categories_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_categories_cards_locales" ADD CONSTRAINT "homepage_categories_cards_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_categories_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_brand_wall_keywords" ADD CONSTRAINT "homepage_brand_wall_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_brand_wall_keywords_locales" ADD CONSTRAINT "homepage_brand_wall_keywords_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_brand_wall_keywords"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_services_items" ADD CONSTRAINT "homepage_services_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_services_items" ADD CONSTRAINT "homepage_services_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_services_items_locales" ADD CONSTRAINT "homepage_services_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_services_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_why_us_items" ADD CONSTRAINT "homepage_why_us_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_why_us_items_locales" ADD CONSTRAINT "homepage_why_us_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_why_us_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_how_it_works_tabs_steps" ADD CONSTRAINT "homepage_how_it_works_tabs_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_how_it_works_tabs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_how_it_works_tabs_steps_locales" ADD CONSTRAINT "homepage_how_it_works_tabs_steps_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_how_it_works_tabs_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_how_it_works_tabs" ADD CONSTRAINT "homepage_how_it_works_tabs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_how_it_works_tabs_locales" ADD CONSTRAINT "homepage_how_it_works_tabs_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_how_it_works_tabs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_locales" ADD CONSTRAINT "homepage_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_texts" ADD CONSTRAINT "homepage_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_rels" ADD CONSTRAINT "homepage_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_rels" ADD CONSTRAINT "homepage_rels_brands_fk" FOREIGN KEY ("brands_id") REFERENCES "public"."brands"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_rels" ADD CONSTRAINT "homepage_rels_motorcycles_fk" FOREIGN KEY ("motorcycles_id") REFERENCES "public"."motorcycles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_rels" ADD CONSTRAINT "homepage_rels_rider_gear_fk" FOREIGN KEY ("rider_gear_id") REFERENCES "public"."rider_gear"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_rels" ADD CONSTRAINT "homepage_rels_accessories_fk" FOREIGN KEY ("accessories_id") REFERENCES "public"."accessories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shop_pages_motorcycles_filters_options" ADD CONSTRAINT "shop_pages_motorcycles_filters_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shop_pages_motorcycles_filters"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shop_pages_motorcycles_filters_options_locales" ADD CONSTRAINT "shop_pages_motorcycles_filters_options_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shop_pages_motorcycles_filters_options"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shop_pages_motorcycles_filters" ADD CONSTRAINT "shop_pages_motorcycles_filters_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shop_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shop_pages_motorcycles_filters_locales" ADD CONSTRAINT "shop_pages_motorcycles_filters_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shop_pages_motorcycles_filters"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shop_pages_rider_gear_filters_options" ADD CONSTRAINT "shop_pages_rider_gear_filters_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shop_pages_rider_gear_filters"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shop_pages_rider_gear_filters_options_locales" ADD CONSTRAINT "shop_pages_rider_gear_filters_options_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shop_pages_rider_gear_filters_options"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shop_pages_rider_gear_filters" ADD CONSTRAINT "shop_pages_rider_gear_filters_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shop_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shop_pages_rider_gear_filters_locales" ADD CONSTRAINT "shop_pages_rider_gear_filters_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shop_pages_rider_gear_filters"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shop_pages_accessories_filters_options" ADD CONSTRAINT "shop_pages_accessories_filters_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shop_pages_accessories_filters"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shop_pages_accessories_filters_options_locales" ADD CONSTRAINT "shop_pages_accessories_filters_options_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shop_pages_accessories_filters_options"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shop_pages_accessories_filters" ADD CONSTRAINT "shop_pages_accessories_filters_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shop_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shop_pages_accessories_filters_locales" ADD CONSTRAINT "shop_pages_accessories_filters_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shop_pages_accessories_filters"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shop_pages_locales" ADD CONSTRAINT "shop_pages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shop_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sell_page_steps" ADD CONSTRAINT "sell_page_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sell_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sell_page_steps_locales" ADD CONSTRAINT "sell_page_steps_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sell_page_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sell_page_requirements_items" ADD CONSTRAINT "sell_page_requirements_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sell_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sell_page_requirements_items_locales" ADD CONSTRAINT "sell_page_requirements_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sell_page_requirements_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sell_page" ADD CONSTRAINT "sell_page_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "sell_page_locales" ADD CONSTRAINT "sell_page_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sell_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "smartphone_page_locales" ADD CONSTRAINT "smartphone_page_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."smartphone_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_page" ADD CONSTRAINT "about_page_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_page_locales" ADD CONSTRAINT "about_page_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_header_menu_children" ADD CONSTRAINT "navigation_header_menu_children_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation_header_menu"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_header_menu_children_locales" ADD CONSTRAINT "navigation_header_menu_children_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation_header_menu_children"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_header_menu" ADD CONSTRAINT "navigation_header_menu_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_header_menu_locales" ADD CONSTRAINT "navigation_header_menu_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation_header_menu"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_footer_navigate_links" ADD CONSTRAINT "navigation_footer_navigate_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_footer_navigate_links_locales" ADD CONSTRAINT "navigation_footer_navigate_links_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation_footer_navigate_links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_footer_resources_links" ADD CONSTRAINT "navigation_footer_resources_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_footer_resources_links_locales" ADD CONSTRAINT "navigation_footer_resources_links_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation_footer_resources_links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation" ADD CONSTRAINT "navigation_header_logo_id_media_id_fk" FOREIGN KEY ("header_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "navigation" ADD CONSTRAINT "navigation_footer_logo_id_media_id_fk" FOREIGN KEY ("footer_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "navigation_locales" ADD CONSTRAINT "navigation_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_socials" ADD CONSTRAINT "site_settings_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "homepage_categories_cards_order_idx" ON "homepage_categories_cards" USING btree ("_order");
  CREATE INDEX "homepage_categories_cards_parent_id_idx" ON "homepage_categories_cards" USING btree ("_parent_id");
  CREATE INDEX "homepage_categories_cards_image_idx" ON "homepage_categories_cards" USING btree ("image_id");
  CREATE UNIQUE INDEX "homepage_categories_cards_locales_locale_parent_id_unique" ON "homepage_categories_cards_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "homepage_categories_cards_locales_parent_id_idx" ON "homepage_categories_cards_locales" USING btree ("_parent_id");
  CREATE INDEX "homepage_brand_wall_keywords_order_idx" ON "homepage_brand_wall_keywords" USING btree ("_order");
  CREATE INDEX "homepage_brand_wall_keywords_parent_id_idx" ON "homepage_brand_wall_keywords" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "homepage_brand_wall_keywords_locales_locale_parent_id_unique" ON "homepage_brand_wall_keywords_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "homepage_brand_wall_keywords_locales_parent_id_idx" ON "homepage_brand_wall_keywords_locales" USING btree ("_parent_id");
  CREATE INDEX "homepage_services_items_order_idx" ON "homepage_services_items" USING btree ("_order");
  CREATE INDEX "homepage_services_items_parent_id_idx" ON "homepage_services_items" USING btree ("_parent_id");
  CREATE INDEX "homepage_services_items_image_idx" ON "homepage_services_items" USING btree ("image_id");
  CREATE UNIQUE INDEX "homepage_services_items_locales_locale_parent_id_unique" ON "homepage_services_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "homepage_services_items_locales_parent_id_idx" ON "homepage_services_items_locales" USING btree ("_parent_id");
  CREATE INDEX "homepage_why_us_items_order_idx" ON "homepage_why_us_items" USING btree ("_order");
  CREATE INDEX "homepage_why_us_items_parent_id_idx" ON "homepage_why_us_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "homepage_why_us_items_locales_locale_parent_id_unique" ON "homepage_why_us_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "homepage_why_us_items_locales_parent_id_idx" ON "homepage_why_us_items_locales" USING btree ("_parent_id");
  CREATE INDEX "homepage_how_it_works_tabs_steps_order_idx" ON "homepage_how_it_works_tabs_steps" USING btree ("_order");
  CREATE INDEX "homepage_how_it_works_tabs_steps_parent_id_idx" ON "homepage_how_it_works_tabs_steps" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "homepage_how_it_works_tabs_steps_locales_locale_parent_id_un" ON "homepage_how_it_works_tabs_steps_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "homepage_how_it_works_tabs_steps_locales_parent_id_idx" ON "homepage_how_it_works_tabs_steps_locales" USING btree ("_parent_id");
  CREATE INDEX "homepage_how_it_works_tabs_order_idx" ON "homepage_how_it_works_tabs" USING btree ("_order");
  CREATE INDEX "homepage_how_it_works_tabs_parent_id_idx" ON "homepage_how_it_works_tabs" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "homepage_how_it_works_tabs_locales_locale_parent_id_unique" ON "homepage_how_it_works_tabs_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "homepage_how_it_works_tabs_locales_parent_id_idx" ON "homepage_how_it_works_tabs_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "homepage_locales_locale_parent_id_unique" ON "homepage_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "homepage_locales_parent_id_idx" ON "homepage_locales" USING btree ("_parent_id");
  CREATE INDEX "homepage_texts_order_parent" ON "homepage_texts" USING btree ("order","parent_id");
  CREATE INDEX "homepage_texts_locale_parent" ON "homepage_texts" USING btree ("locale","parent_id");
  CREATE INDEX "homepage_rels_order_idx" ON "homepage_rels" USING btree ("order");
  CREATE INDEX "homepage_rels_parent_idx" ON "homepage_rels" USING btree ("parent_id");
  CREATE INDEX "homepage_rels_path_idx" ON "homepage_rels" USING btree ("path");
  CREATE INDEX "homepage_rels_brands_id_idx" ON "homepage_rels" USING btree ("brands_id");
  CREATE INDEX "homepage_rels_motorcycles_id_idx" ON "homepage_rels" USING btree ("motorcycles_id");
  CREATE INDEX "homepage_rels_rider_gear_id_idx" ON "homepage_rels" USING btree ("rider_gear_id");
  CREATE INDEX "homepage_rels_accessories_id_idx" ON "homepage_rels" USING btree ("accessories_id");
  CREATE INDEX "shop_pages_motorcycles_filters_options_order_idx" ON "shop_pages_motorcycles_filters_options" USING btree ("_order");
  CREATE INDEX "shop_pages_motorcycles_filters_options_parent_id_idx" ON "shop_pages_motorcycles_filters_options" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "shop_pages_motorcycles_filters_options_locales_locale_parent" ON "shop_pages_motorcycles_filters_options_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "shop_pages_motorcycles_filters_options_locales_parent_id_idx" ON "shop_pages_motorcycles_filters_options_locales" USING btree ("_parent_id");
  CREATE INDEX "shop_pages_motorcycles_filters_order_idx" ON "shop_pages_motorcycles_filters" USING btree ("_order");
  CREATE INDEX "shop_pages_motorcycles_filters_parent_id_idx" ON "shop_pages_motorcycles_filters" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "shop_pages_motorcycles_filters_locales_locale_parent_id_uniq" ON "shop_pages_motorcycles_filters_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "shop_pages_motorcycles_filters_locales_parent_id_idx" ON "shop_pages_motorcycles_filters_locales" USING btree ("_parent_id");
  CREATE INDEX "shop_pages_rider_gear_filters_options_order_idx" ON "shop_pages_rider_gear_filters_options" USING btree ("_order");
  CREATE INDEX "shop_pages_rider_gear_filters_options_parent_id_idx" ON "shop_pages_rider_gear_filters_options" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "shop_pages_rider_gear_filters_options_locales_locale_parent_" ON "shop_pages_rider_gear_filters_options_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "shop_pages_rider_gear_filters_options_locales_parent_id_idx" ON "shop_pages_rider_gear_filters_options_locales" USING btree ("_parent_id");
  CREATE INDEX "shop_pages_rider_gear_filters_order_idx" ON "shop_pages_rider_gear_filters" USING btree ("_order");
  CREATE INDEX "shop_pages_rider_gear_filters_parent_id_idx" ON "shop_pages_rider_gear_filters" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "shop_pages_rider_gear_filters_locales_locale_parent_id_uniqu" ON "shop_pages_rider_gear_filters_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "shop_pages_rider_gear_filters_locales_parent_id_idx" ON "shop_pages_rider_gear_filters_locales" USING btree ("_parent_id");
  CREATE INDEX "shop_pages_accessories_filters_options_order_idx" ON "shop_pages_accessories_filters_options" USING btree ("_order");
  CREATE INDEX "shop_pages_accessories_filters_options_parent_id_idx" ON "shop_pages_accessories_filters_options" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "shop_pages_accessories_filters_options_locales_locale_parent" ON "shop_pages_accessories_filters_options_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "shop_pages_accessories_filters_options_locales_parent_id_idx" ON "shop_pages_accessories_filters_options_locales" USING btree ("_parent_id");
  CREATE INDEX "shop_pages_accessories_filters_order_idx" ON "shop_pages_accessories_filters" USING btree ("_order");
  CREATE INDEX "shop_pages_accessories_filters_parent_id_idx" ON "shop_pages_accessories_filters" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "shop_pages_accessories_filters_locales_locale_parent_id_uniq" ON "shop_pages_accessories_filters_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "shop_pages_accessories_filters_locales_parent_id_idx" ON "shop_pages_accessories_filters_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "shop_pages_locales_locale_parent_id_unique" ON "shop_pages_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "shop_pages_locales_parent_id_idx" ON "shop_pages_locales" USING btree ("_parent_id");
  CREATE INDEX "sell_page_steps_order_idx" ON "sell_page_steps" USING btree ("_order");
  CREATE INDEX "sell_page_steps_parent_id_idx" ON "sell_page_steps" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "sell_page_steps_locales_locale_parent_id_unique" ON "sell_page_steps_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "sell_page_steps_locales_parent_id_idx" ON "sell_page_steps_locales" USING btree ("_parent_id");
  CREATE INDEX "sell_page_requirements_items_order_idx" ON "sell_page_requirements_items" USING btree ("_order");
  CREATE INDEX "sell_page_requirements_items_parent_id_idx" ON "sell_page_requirements_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "sell_page_requirements_items_locales_locale_parent_id_unique" ON "sell_page_requirements_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "sell_page_requirements_items_locales_parent_id_idx" ON "sell_page_requirements_items_locales" USING btree ("_parent_id");
  CREATE INDEX "sell_page_hero_hero_image_idx" ON "sell_page" USING btree ("hero_image_id");
  CREATE UNIQUE INDEX "sell_page_locales_locale_parent_id_unique" ON "sell_page_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "sell_page_locales_parent_id_idx" ON "sell_page_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "smartphone_page_locales_locale_parent_id_unique" ON "smartphone_page_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "smartphone_page_locales_parent_id_idx" ON "smartphone_page_locales" USING btree ("_parent_id");
  CREATE INDEX "about_page_image_idx" ON "about_page" USING btree ("image_id");
  CREATE UNIQUE INDEX "about_page_locales_locale_parent_id_unique" ON "about_page_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "about_page_locales_parent_id_idx" ON "about_page_locales" USING btree ("_parent_id");
  CREATE INDEX "navigation_header_menu_children_order_idx" ON "navigation_header_menu_children" USING btree ("_order");
  CREATE INDEX "navigation_header_menu_children_parent_id_idx" ON "navigation_header_menu_children" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "navigation_header_menu_children_locales_locale_parent_id_uni" ON "navigation_header_menu_children_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "navigation_header_menu_children_locales_parent_id_idx" ON "navigation_header_menu_children_locales" USING btree ("_parent_id");
  CREATE INDEX "navigation_header_menu_order_idx" ON "navigation_header_menu" USING btree ("_order");
  CREATE INDEX "navigation_header_menu_parent_id_idx" ON "navigation_header_menu" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "navigation_header_menu_locales_locale_parent_id_unique" ON "navigation_header_menu_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "navigation_header_menu_locales_parent_id_idx" ON "navigation_header_menu_locales" USING btree ("_parent_id");
  CREATE INDEX "navigation_footer_navigate_links_order_idx" ON "navigation_footer_navigate_links" USING btree ("_order");
  CREATE INDEX "navigation_footer_navigate_links_parent_id_idx" ON "navigation_footer_navigate_links" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "navigation_footer_navigate_links_locales_locale_parent_id_un" ON "navigation_footer_navigate_links_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "navigation_footer_navigate_links_locales_parent_id_idx" ON "navigation_footer_navigate_links_locales" USING btree ("_parent_id");
  CREATE INDEX "navigation_footer_resources_links_order_idx" ON "navigation_footer_resources_links" USING btree ("_order");
  CREATE INDEX "navigation_footer_resources_links_parent_id_idx" ON "navigation_footer_resources_links" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "navigation_footer_resources_links_locales_locale_parent_id_u" ON "navigation_footer_resources_links_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "navigation_footer_resources_links_locales_parent_id_idx" ON "navigation_footer_resources_links_locales" USING btree ("_parent_id");
  CREATE INDEX "navigation_header_header_logo_idx" ON "navigation" USING btree ("header_logo_id");
  CREATE INDEX "navigation_footer_footer_logo_idx" ON "navigation" USING btree ("footer_logo_id");
  CREATE UNIQUE INDEX "navigation_locales_locale_parent_id_unique" ON "navigation_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "navigation_locales_parent_id_idx" ON "navigation_locales" USING btree ("_parent_id");
  CREATE INDEX "site_settings_socials_order_idx" ON "site_settings_socials" USING btree ("_order");
  CREATE INDEX "site_settings_socials_parent_id_idx" ON "site_settings_socials" USING btree ("_parent_id");
  ALTER TABLE "smartphone_page" ADD CONSTRAINT "smartphone_page_hero_desktop_id_media_id_fk" FOREIGN KEY ("hero_desktop_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "smartphone_page" ADD CONSTRAINT "smartphone_page_hero_mobile_id_media_id_fk" FOREIGN KEY ("hero_mobile_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "smartphone_page" ADD CONSTRAINT "smartphone_page_collection_branch_id_branches_id_fk" FOREIGN KEY ("collection_branch_id") REFERENCES "public"."branches"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "smartphone_page_hero_hero_desktop_idx" ON "smartphone_page" USING btree ("hero_desktop_id");
  CREATE INDEX "smartphone_page_hero_hero_mobile_idx" ON "smartphone_page" USING btree ("hero_mobile_id");
  CREATE INDEX "smartphone_page_collection_collection_branch_idx" ON "smartphone_page" USING btree ("collection_branch_id");
  -- Social accounts move from two fixed groups to a list, KL & Selangor first as the footer showed them
  INSERT INTO "site_settings_socials" ("_order", "_parent_id", "id", "label", "facebook", "instagram", "tiktok")
    SELECT 1, "id", substr(md5('kl' || random()::text || clock_timestamp()::text), 1, 24), "kl_label", "kl_facebook", "kl_instagram", "kl_tiktok"
    FROM "site_settings" WHERE coalesce("kl_label", '') <> ''
    UNION ALL
    SELECT 2, "id", substr(md5('sarawak' || random()::text || clock_timestamp()::text), 1, 24), "sarawak_label", "sarawak_facebook", "sarawak_instagram", "sarawak_tiktok"
    FROM "site_settings" WHERE coalesce("sarawak_label", '') <> '';
  ALTER TABLE "site_settings" DROP COLUMN "sarawak_label";
  ALTER TABLE "site_settings" DROP COLUMN "sarawak_facebook";
  ALTER TABLE "site_settings" DROP COLUMN "sarawak_instagram";
  ALTER TABLE "site_settings" DROP COLUMN "sarawak_tiktok";
  ALTER TABLE "site_settings" DROP COLUMN "kl_label";
  ALTER TABLE "site_settings" DROP COLUMN "kl_facebook";
  ALTER TABLE "site_settings" DROP COLUMN "kl_instagram";
  ALTER TABLE "site_settings" DROP COLUMN "kl_tiktok";
  DROP TYPE "public"."enum_motorcycles_type";
  DROP TYPE "public"."enum__motorcycles_v_version_type";
  DROP TYPE "public"."enum_rider_gear_gear_type";
  DROP TYPE "public"."enum__rider_gear_v_version_gear_type";
  DROP TYPE "public"."enum_accessories_accessory_type";
  DROP TYPE "public"."enum__accessories_v_version_accessory_type";
  DROP TYPE "public"."enum_branches_region";`)

  // Start the new sections from the wording and pictures the site already shows
  await fillPageContent(payload, req)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_motorcycles_type" AS ENUM('Underbone', 'Scooter', 'Cafe Racer', 'Mini-sport', 'Sport', 'Naked');
  CREATE TYPE "public"."enum__motorcycles_v_version_type" AS ENUM('Underbone', 'Scooter', 'Cafe Racer', 'Mini-sport', 'Sport', 'Naked');
  CREATE TYPE "public"."enum_rider_gear_gear_type" AS ENUM('Helmet', 'Helmet Visor', 'Helmet Spoiler', 'Raincoat');
  CREATE TYPE "public"."enum__rider_gear_v_version_gear_type" AS ENUM('Helmet', 'Helmet Visor', 'Helmet Spoiler', 'Raincoat');
  CREATE TYPE "public"."enum_accessories_accessory_type" AS ENUM('Sport Rims', 'Fork Lay');
  CREATE TYPE "public"."enum__accessories_v_version_accessory_type" AS ENUM('Sport Rims', 'Fork Lay');
  CREATE TYPE "public"."enum_branches_region" AS ENUM('Sarawak', 'KL & Selangor');
  ALTER TABLE "homepage_categories_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_categories_cards_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_brand_wall_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_brand_wall_keywords_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_services_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_services_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_why_us_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_why_us_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_how_it_works_tabs_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_how_it_works_tabs_steps_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_how_it_works_tabs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_how_it_works_tabs_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shop_pages_motorcycles_filters_options" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shop_pages_motorcycles_filters_options_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shop_pages_motorcycles_filters" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shop_pages_motorcycles_filters_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shop_pages_rider_gear_filters_options" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shop_pages_rider_gear_filters_options_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shop_pages_rider_gear_filters" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shop_pages_rider_gear_filters_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shop_pages_accessories_filters_options" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shop_pages_accessories_filters_options_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shop_pages_accessories_filters" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shop_pages_accessories_filters_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shop_pages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shop_pages_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sell_page_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sell_page_steps_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sell_page_requirements_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sell_page_requirements_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sell_page" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sell_page_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "smartphone_page_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_page" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_page_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_header_menu_children" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_header_menu_children_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_header_menu" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_header_menu_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_footer_navigate_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_footer_navigate_links_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_footer_resources_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_footer_resources_links_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_socials" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "homepage_categories_cards" CASCADE;
  DROP TABLE "homepage_categories_cards_locales" CASCADE;
  DROP TABLE "homepage_brand_wall_keywords" CASCADE;
  DROP TABLE "homepage_brand_wall_keywords_locales" CASCADE;
  DROP TABLE "homepage_services_items" CASCADE;
  DROP TABLE "homepage_services_items_locales" CASCADE;
  DROP TABLE "homepage_why_us_items" CASCADE;
  DROP TABLE "homepage_why_us_items_locales" CASCADE;
  DROP TABLE "homepage_how_it_works_tabs_steps" CASCADE;
  DROP TABLE "homepage_how_it_works_tabs_steps_locales" CASCADE;
  DROP TABLE "homepage_how_it_works_tabs" CASCADE;
  DROP TABLE "homepage_how_it_works_tabs_locales" CASCADE;
  DROP TABLE "homepage_locales" CASCADE;
  DROP TABLE "homepage_texts" CASCADE;
  DROP TABLE "homepage_rels" CASCADE;
  DROP TABLE "shop_pages_motorcycles_filters_options" CASCADE;
  DROP TABLE "shop_pages_motorcycles_filters_options_locales" CASCADE;
  DROP TABLE "shop_pages_motorcycles_filters" CASCADE;
  DROP TABLE "shop_pages_motorcycles_filters_locales" CASCADE;
  DROP TABLE "shop_pages_rider_gear_filters_options" CASCADE;
  DROP TABLE "shop_pages_rider_gear_filters_options_locales" CASCADE;
  DROP TABLE "shop_pages_rider_gear_filters" CASCADE;
  DROP TABLE "shop_pages_rider_gear_filters_locales" CASCADE;
  DROP TABLE "shop_pages_accessories_filters_options" CASCADE;
  DROP TABLE "shop_pages_accessories_filters_options_locales" CASCADE;
  DROP TABLE "shop_pages_accessories_filters" CASCADE;
  DROP TABLE "shop_pages_accessories_filters_locales" CASCADE;
  DROP TABLE "shop_pages" CASCADE;
  DROP TABLE "shop_pages_locales" CASCADE;
  DROP TABLE "sell_page_steps" CASCADE;
  DROP TABLE "sell_page_steps_locales" CASCADE;
  DROP TABLE "sell_page_requirements_items" CASCADE;
  DROP TABLE "sell_page_requirements_items_locales" CASCADE;
  DROP TABLE "sell_page" CASCADE;
  DROP TABLE "sell_page_locales" CASCADE;
  DROP TABLE "smartphone_page_locales" CASCADE;
  DROP TABLE "about_page" CASCADE;
  DROP TABLE "about_page_locales" CASCADE;
  DROP TABLE "navigation_header_menu_children" CASCADE;
  DROP TABLE "navigation_header_menu_children_locales" CASCADE;
  DROP TABLE "navigation_header_menu" CASCADE;
  DROP TABLE "navigation_header_menu_locales" CASCADE;
  DROP TABLE "navigation_footer_navigate_links" CASCADE;
  DROP TABLE "navigation_footer_navigate_links_locales" CASCADE;
  DROP TABLE "navigation_footer_resources_links" CASCADE;
  DROP TABLE "navigation_footer_resources_links_locales" CASCADE;
  DROP TABLE "navigation" CASCADE;
  DROP TABLE "navigation_locales" CASCADE;
  ALTER TABLE "site_settings" ADD COLUMN "sarawak_label" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "sarawak_facebook" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "sarawak_instagram" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "sarawak_tiktok" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "kl_label" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "kl_facebook" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "kl_instagram" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "kl_tiktok" varchar;
  -- The first two accounts go back to the fixed KL & Selangor and Sarawak groups
  UPDATE "site_settings" s SET "kl_label" = x."label", "kl_facebook" = x."facebook", "kl_instagram" = x."instagram", "kl_tiktok" = x."tiktok"
    FROM (SELECT * FROM "site_settings_socials" ORDER BY "_order" LIMIT 1) x WHERE x."_parent_id" = s."id";
  UPDATE "site_settings" s SET "sarawak_label" = x."label", "sarawak_facebook" = x."facebook", "sarawak_instagram" = x."instagram", "sarawak_tiktok" = x."tiktok"
    FROM (SELECT * FROM "site_settings_socials" ORDER BY "_order" OFFSET 1 LIMIT 1) x WHERE x."_parent_id" = s."id";
  DROP TABLE "site_settings_socials" CASCADE;
  ALTER TABLE "smartphone_page" DROP CONSTRAINT "smartphone_page_hero_desktop_id_media_id_fk";
  
  ALTER TABLE "smartphone_page" DROP CONSTRAINT "smartphone_page_hero_mobile_id_media_id_fk";
  
  ALTER TABLE "smartphone_page" DROP CONSTRAINT "smartphone_page_collection_branch_id_branches_id_fk";
  
  DROP INDEX "smartphone_page_hero_hero_desktop_idx";
  DROP INDEX "smartphone_page_hero_hero_mobile_idx";
  DROP INDEX "smartphone_page_collection_collection_branch_idx";
  ALTER TABLE "motorcycles" ALTER COLUMN "type" SET DATA TYPE "public"."enum_motorcycles_type" USING "type"::"public"."enum_motorcycles_type";
  ALTER TABLE "_motorcycles_v" ALTER COLUMN "version_type" SET DATA TYPE "public"."enum__motorcycles_v_version_type" USING "version_type"::"public"."enum__motorcycles_v_version_type";
  ALTER TABLE "rider_gear" ALTER COLUMN "gear_type" SET DATA TYPE "public"."enum_rider_gear_gear_type" USING "gear_type"::"public"."enum_rider_gear_gear_type";
  ALTER TABLE "_rider_gear_v" ALTER COLUMN "version_gear_type" SET DATA TYPE "public"."enum__rider_gear_v_version_gear_type" USING "version_gear_type"::"public"."enum__rider_gear_v_version_gear_type";
  ALTER TABLE "accessories" ALTER COLUMN "accessory_type" SET DATA TYPE "public"."enum_accessories_accessory_type" USING "accessory_type"::"public"."enum_accessories_accessory_type";
  ALTER TABLE "_accessories_v" ALTER COLUMN "version_accessory_type" SET DATA TYPE "public"."enum__accessories_v_version_accessory_type" USING "version_accessory_type"::"public"."enum__accessories_v_version_accessory_type";
  ALTER TABLE "branches" ALTER COLUMN "region" SET DATA TYPE "public"."enum_branches_region" USING "region"::"public"."enum_branches_region";
  ALTER TABLE "homepage" DROP COLUMN "arrivals_bikes_link";
  ALTER TABLE "homepage" DROP COLUMN "arrivals_gear_link";
  ALTER TABLE "homepage" DROP COLUMN "cta_secondary_link";
  ALTER TABLE "smartphone_page" DROP COLUMN "hero_desktop_id";
  ALTER TABLE "smartphone_page" DROP COLUMN "hero_mobile_id";
  ALTER TABLE "smartphone_page" DROP COLUMN "collection_branch_id";
  ALTER TABLE "smartphone_page" DROP COLUMN "collection_map_query";
  DROP TYPE "public"."enum_homepage_why_us_items_icon";
  DROP TYPE "public"."enum_homepage_how_it_works_tabs_steps_icon";
  DROP TYPE "public"."enum_shop_pages_motorcycles_filters_source";
  DROP TYPE "public"."enum_shop_pages_rider_gear_filters_source";
  DROP TYPE "public"."enum_shop_pages_accessories_filters_source";
  DROP TYPE "public"."enum_sell_page_requirements_items_icon";`)
}
