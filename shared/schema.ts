import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"),
  name: text("name"),
  avatarUrl: text("avatar_url"),
  tier: text("tier").notNull().default("free"), // free | premium
  fcmToken: text("fcm_token"), // Firebase Cloud Messaging token for push notifications
  googleId: text("google_id").unique(),
  appleId: text("apple_id").unique(),
  authProvider: text("auth_provider").notNull().default("email"), // email | google | apple
  createdAt: timestamp("created_at").notNull().defaultNow(),
  lastLogin: timestamp("last_login"),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  lastLogin: true,
  fcmToken: true,
});
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Sessions table for VPN connections
export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  serverId: text("server_id").notNull(),
  startTime: timestamp("start_time").notNull().defaultNow(),
  endTime: timestamp("end_time"),
  bytesReceived: integer("bytes_received").default(0),
  bytesSent: integer("bytes_sent").default(0),
  protocol: text("protocol").notNull().default("wireguard"),
});

export const insertSessionSchema = createInsertSchema(sessions).omit({
  id: true,
  startTime: true,
});
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Session = typeof sessions.$inferSelect;

// Servers table
export const servers = pgTable("servers", {
  id: text("id").primaryKey(),
  country: text("country").notNull(),
  city: text("city").notNull(),
  flag: text("flag").notNull(),
  ipAddress: text("ip_address").notNull(),
  capacity: integer("capacity").notNull().default(1000),
  currentLoad: integer("current_load").notNull().default(0),
  tier: text("tier").notNull().default("free"), // free | premium
  category: text("category").notNull().default("standard"), // standard | streaming | gaming
  status: text("status").notNull().default("active"), // active | maintenance | offline
  ping: integer("ping").default(0),
});

export const insertServerSchema = createInsertSchema(servers);
export type InsertServer = z.infer<typeof insertServerSchema>;
export type Server = typeof servers.$inferSelect;

// Subscriptions table
export const subscriptions = pgTable("subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  plan: text("plan").notNull(), // free | premium_monthly | premium_yearly
  status: text("status").notNull().default("active"), // active | cancelled | expired
  startDate: timestamp("start_date").notNull().defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
  stripeSubscriptionId: text("stripe_subscription_id"),
});

export const insertSubscriptionSchema = createInsertSchema(subscriptions).omit({
  id: true,
  startDate: true,
});
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;
export type Subscription = typeof subscriptions.$inferSelect;

// Admin Settings table for storing integration configs
export const adminSettings = pgTable("admin_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: text("category").notNull(), // stripe | admob | firebase
  config: jsonb("config").notNull(),
  enabled: boolean("enabled").notNull().default(true),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertAdminSettingsSchema = createInsertSchema(adminSettings).omit({
  id: true,
  updatedAt: true,
});
export type InsertAdminSettings = z.infer<typeof insertAdminSettingsSchema>;
export type AdminSettings = typeof adminSettings.$inferSelect;

// Admin users table
export const adminUsers = pgTable("admin_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("admin"), // admin | super_admin
  createdAt: timestamp("created_at").notNull().defaultNow(),
  lastLogin: timestamp("last_login"),
});

export const insertAdminUserSchema = createInsertSchema(adminUsers).omit({
  id: true,
  createdAt: true,
  lastLogin: true,
});
export type InsertAdminUser = z.infer<typeof insertAdminUserSchema>;
export type AdminUser = typeof adminUsers.$inferSelect;

// App Branding table for storing app name, logo, and landing page content
export const appBranding = pgTable("app_branding", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  appName: text("app_name").notNull().default("Kòbnoo"),
  logoUrl: text("logo_url"),
  tagline: text("tagline").default("Secure Your Digital Life"),
  heroTitle: text("hero_title").default("Ultimate Privacy Protection"),
  heroSubtitle: text("hero_subtitle").default("Experience lightning-fast, military-grade encryption that keeps your data safe from prying eyes."),
  heroBadge: text("hero_badge").default("Trusted by 2M+ Users"),
  heroCtaPrimary: text("hero_cta_primary").default("Get Protected Now"),
  heroCtaSecondary: text("hero_cta_secondary").default("View Plans"),
  features: jsonb("features").$type<{title: string; description: string; icon: string}[]>(),
  stats: jsonb("stats").$type<{value: string; label: string}[]>(),
  pricingPlans: jsonb("pricing_plans").$type<{name: string; price: string; period: string; features: string[]; popular: boolean}[]>(),
  testimonials: jsonb("testimonials").$type<{name: string; role: string; content: string; rating: number}[]>(),
  footerText: text("footer_text").default("Secure browsing for everyone."),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertAppBrandingSchema = createInsertSchema(appBranding).omit({
  id: true,
  updatedAt: true,
});
export type InsertAppBranding = z.infer<typeof insertAppBrandingSchema>;
export type AppBranding = typeof appBranding.$inferSelect;

// Notifications table for storing push notifications
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id), // null for broadcast notifications
  title: text("title").notNull(),
  body: text("body").notNull(),
  type: text("type").notNull().default("general"), // general | promo | system | update
  isRead: boolean("is_read").notNull().default(false),
  data: jsonb("data"), // Additional data payload
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
  isRead: true,
});
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;
