-- Kòbnoo VPN Database Schema
-- Generated from Drizzle ORM schema
-- Run this file to create all tables in a fresh database

-- Users table
CREATE TABLE IF NOT EXISTS "users" (
    "id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "email" text NOT NULL,
    "password_hash" text NOT NULL,
    "tier" text DEFAULT 'free' NOT NULL,
    "fcm_token" text,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "last_login" timestamp,
    CONSTRAINT "users_email_unique" UNIQUE("email")
);

-- Admin Users table
CREATE TABLE IF NOT EXISTS "admin_users" (
    "id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "email" text NOT NULL,
    "password_hash" text NOT NULL,
    "name" text NOT NULL,
    "role" text DEFAULT 'admin' NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "last_login" timestamp,
    CONSTRAINT "admin_users_email_unique" UNIQUE("email")
);

-- VPN Servers table
CREATE TABLE IF NOT EXISTS "servers" (
    "id" text PRIMARY KEY NOT NULL,
    "country" text NOT NULL,
    "city" text NOT NULL,
    "flag" text NOT NULL,
    "ip_address" text NOT NULL,
    "capacity" integer DEFAULT 1000 NOT NULL,
    "current_load" integer DEFAULT 0 NOT NULL,
    "tier" text DEFAULT 'free' NOT NULL,
    "category" text DEFAULT 'standard' NOT NULL,
    "status" text DEFAULT 'active' NOT NULL,
    "ping" integer DEFAULT 0
);

-- VPN Sessions table
CREATE TABLE IF NOT EXISTS "sessions" (
    "id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "user_id" varchar NOT NULL,
    "server_id" text NOT NULL,
    "start_time" timestamp DEFAULT now() NOT NULL,
    "end_time" timestamp,
    "bytes_received" integer DEFAULT 0,
    "bytes_sent" integer DEFAULT 0,
    "protocol" text DEFAULT 'wireguard' NOT NULL,
    CONSTRAINT "sessions_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id")
);

-- Subscriptions table
CREATE TABLE IF NOT EXISTS "subscriptions" (
    "id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "user_id" varchar NOT NULL,
    "plan" text NOT NULL,
    "status" text DEFAULT 'active' NOT NULL,
    "start_date" timestamp DEFAULT now() NOT NULL,
    "expires_at" timestamp NOT NULL,
    "stripe_subscription_id" text,
    CONSTRAINT "subscriptions_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id")
);

-- Admin Settings table
CREATE TABLE IF NOT EXISTS "admin_settings" (
    "id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "category" text NOT NULL,
    "config" jsonb NOT NULL,
    "enabled" boolean DEFAULT true NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
);

-- App Branding table
CREATE TABLE IF NOT EXISTS "app_branding" (
    "id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "app_name" text DEFAULT 'Kòbnoo' NOT NULL,
    "logo_url" text,
    "tagline" text DEFAULT 'Secure Your Digital Life',
    "hero_title" text DEFAULT 'Ultimate Privacy Protection',
    "hero_subtitle" text DEFAULT 'Experience lightning-fast, military-grade encryption that keeps your data safe from prying eyes.',
    "hero_badge" text DEFAULT 'Trusted by 2M+ Users',
    "hero_cta_primary" text DEFAULT 'Get Protected Now',
    "hero_cta_secondary" text DEFAULT 'View Plans',
    "features" jsonb,
    "stats" jsonb,
    "pricing_plans" jsonb,
    "testimonials" jsonb,
    "footer_text" text DEFAULT 'Secure browsing for everyone.',
    "updated_at" timestamp DEFAULT now() NOT NULL
);

-- Notifications table
CREATE TABLE IF NOT EXISTS "notifications" (
    "id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "user_id" varchar,
    "title" text NOT NULL,
    "body" text NOT NULL,
    "type" text DEFAULT 'general' NOT NULL,
    "is_read" boolean DEFAULT false NOT NULL,
    "data" jsonb,
    "created_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "notifications_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id")
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS "idx_users_email" ON "users"("email");
CREATE INDEX IF NOT EXISTS "idx_sessions_user_id" ON "sessions"("user_id");
CREATE INDEX IF NOT EXISTS "idx_subscriptions_user_id" ON "subscriptions"("user_id");
CREATE INDEX IF NOT EXISTS "idx_notifications_user_id" ON "notifications"("user_id");
CREATE INDEX IF NOT EXISTS "idx_servers_category" ON "servers"("category");
CREATE INDEX IF NOT EXISTS "idx_servers_tier" ON "servers"("tier");
