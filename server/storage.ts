import { db } from "../db";
import { 
  users, insertUserSchema, type User, type InsertUser,
  servers, type Server, type InsertServer,
  sessions, type Session, type InsertSession,
  subscriptions, type Subscription, type InsertSubscription,
  adminSettings, type AdminSettings, type InsertAdminSettings,
  notifications, type Notification, type InsertNotification,
  adminUsers, type AdminUser, type InsertAdminUser,
  appBranding, type AppBranding, type InsertAppBranding
} from "@shared/schema";
import { eq, desc, or, isNull } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserTier(userId: string, tier: string): Promise<void>;
  updateLastLogin(userId: string): Promise<void>;
  updateFcmToken(userId: string, fcmToken: string): Promise<void>;

  // Servers
  getAllServers(): Promise<Server[]>;
  getServerById(id: string): Promise<Server | undefined>;
  getRecommendedServer(tier: string): Promise<Server | undefined>;
  createServer(server: InsertServer): Promise<Server>;
  updateServerLoad(serverId: string, load: number): Promise<void>;

  // Sessions
  createSession(session: InsertSession): Promise<Session>;
  endSession(sessionId: string, bytesReceived: number, bytesSent: number): Promise<void>;
  getActiveSession(userId: string): Promise<Session | undefined>;
  getUserSessions(userId: string): Promise<Session[]>;

  // Subscriptions
  getUserSubscription(userId: string): Promise<Subscription | undefined>;
  createSubscription(subscription: InsertSubscription): Promise<Subscription>;
  cancelSubscription(userId: string): Promise<void>;

  // Admin Settings
  getAdminSettings(category: string): Promise<AdminSettings | undefined>;
  upsertAdminSettings(settings: InsertAdminSettings): Promise<AdminSettings>;
  getAllClientSettings(): Promise<Record<string, any>>;
  getUsersWithFcmTokens(): Promise<{ id: string; email: string; fcmToken: string }[]>;

  // Notifications
  createNotification(notification: InsertNotification): Promise<Notification>;
  getUserNotifications(userId: string): Promise<Notification[]>;
  markNotificationRead(notificationId: string): Promise<void>;
  markAllNotificationsRead(userId: string): Promise<void>;

  // Admin Users
  getAdminUserByEmail(email: string): Promise<AdminUser | undefined>;
  createAdminUser(admin: InsertAdminUser): Promise<AdminUser>;
  updateAdminLastLogin(adminId: string): Promise<void>;

  // App Branding
  getBranding(): Promise<AppBranding | undefined>;
  upsertBranding(branding: Partial<InsertAppBranding>): Promise<AppBranding>;
}

export class DbStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async updateUserTier(userId: string, tier: string): Promise<void> {
    await db.update(users).set({ tier }).where(eq(users.id, userId));
  }

  async updateLastLogin(userId: string): Promise<void> {
    await db.update(users).set({ lastLogin: new Date() }).where(eq(users.id, userId));
  }

  async updateFcmToken(userId: string, fcmToken: string): Promise<void> {
    await db.update(users).set({ fcmToken }).where(eq(users.id, userId));
  }

  // Servers
  async getAllServers(): Promise<Server[]> {
    return await db.select().from(servers);
  }

  async getServerById(id: string): Promise<Server | undefined> {
    const result = await db.select().from(servers).where(eq(servers.id, id)).limit(1);
    return result[0];
  }

  async getRecommendedServer(tier: string): Promise<Server | undefined> {
    // Get all active servers
    let allServers = await db.select().from(servers).where(eq(servers.status, 'active'));
    
    // Filter by tier if needed
    if (tier !== 'premium') {
      allServers = allServers.filter(s => s.tier === 'free');
    }
    
    // Find server with lowest load
    const sorted = allServers.sort((a: Server, b: Server) => a.currentLoad - b.currentLoad);
    return sorted[0];
  }

  async createServer(server: InsertServer): Promise<Server> {
    const result = await db.insert(servers).values(server).returning();
    return result[0];
  }

  async updateServerLoad(serverId: string, load: number): Promise<void> {
    await db.update(servers).set({ currentLoad: load }).where(eq(servers.id, serverId));
  }

  // Sessions
  async createSession(session: InsertSession): Promise<Session> {
    const result = await db.insert(sessions).values(session).returning();
    return result[0];
  }

  async endSession(sessionId: string, bytesReceived: number, bytesSent: number): Promise<void> {
    await db.update(sessions).set({
      endTime: new Date(),
      bytesReceived,
      bytesSent
    }).where(eq(sessions.id, sessionId));
  }

  async getActiveSession(userId: string): Promise<Session | undefined> {
    const result = await db.select().from(sessions)
      .where(eq(sessions.userId, userId))
      .orderBy(desc(sessions.startTime))
      .limit(1);
    
    const session = result[0];
    return session && !session.endTime ? session : undefined;
  }

  async getUserSessions(userId: string): Promise<Session[]> {
    return await db.select().from(sessions)
      .where(eq(sessions.userId, userId))
      .orderBy(desc(sessions.startTime));
  }

  // Subscriptions
  async getUserSubscription(userId: string): Promise<Subscription | undefined> {
    const result = await db.select().from(subscriptions)
      .where(eq(subscriptions.userId, userId))
      .orderBy(desc(subscriptions.startDate))
      .limit(1);
    return result[0];
  }

  async createSubscription(subscription: InsertSubscription): Promise<Subscription> {
    const result = await db.insert(subscriptions).values(subscription).returning();
    return result[0];
  }

  async cancelSubscription(userId: string): Promise<void> {
    await db.update(subscriptions)
      .set({ status: 'cancelled' })
      .where(eq(subscriptions.userId, userId));
  }

  // Admin Settings
  async getAdminSettings(category: string): Promise<AdminSettings | undefined> {
    const result = await db.select().from(adminSettings)
      .where(eq(adminSettings.category, category))
      .limit(1);
    return result[0];
  }

  async upsertAdminSettings(settings: InsertAdminSettings): Promise<AdminSettings> {
    const existing = await this.getAdminSettings(settings.category);
    
    if (existing) {
      const result = await db.update(adminSettings)
        .set({ config: settings.config, enabled: settings.enabled, updatedAt: new Date() })
        .where(eq(adminSettings.category, settings.category))
        .returning();
      return result[0];
    } else {
      const result = await db.insert(adminSettings).values(settings).returning();
      return result[0];
    }
  }

  async getAllClientSettings(): Promise<Record<string, any>> {
    const allSettings = await db.select().from(adminSettings).where(eq(adminSettings.enabled, true));
    
    const clientSafeSettings: Record<string, any> = {};
    
    for (const setting of allSettings) {
      const config = setting.config as Record<string, any>;
      
      // Only return client-safe (public) keys, never secret keys
      if (setting.category === 'stripe') {
        clientSafeSettings.stripe = {
          publishableKey: config.publishableKey || null,
          // secretKey is NEVER sent to clients
        };
      } else if (setting.category === 'admob') {
        clientSafeSettings.admob = {
          appIdAndroid: config.appIdAndroid || null,
          appIdIos: config.appIdIos || null,
          bannerUnitId: config.bannerUnitId || null,
          interstitialUnitId: config.interstitialUnitId || null,
          rewardedUnitId: config.rewardedUnitId || null,
        };
      } else if (setting.category === 'firebase') {
        clientSafeSettings.firebase = {
          apiKey: config.apiKey || null,
          authDomain: config.authDomain || null,
          projectId: config.projectId || null,
          storageBucket: config.storageBucket || null,
          messagingSenderId: config.messagingSenderId || null,
          appId: config.appId || null,
          measurementId: config.measurementId || null,
        };
      } else if (setting.category === 'revenuecat') {
        clientSafeSettings.revenuecat = {
          apiKeyAndroid: config.apiKeyAndroid || null,
          apiKeyIos: config.apiKeyIos || null,
          // secretKey is NEVER sent to clients
        };
      }
    }
    
    return clientSafeSettings;
  }

  async getUsersWithFcmTokens(): Promise<{ id: string; email: string; fcmToken: string }[]> {
    const result = await db.select({
      id: users.id,
      email: users.email,
      fcmToken: users.fcmToken
    }).from(users);
    
    return result.filter(u => u.fcmToken !== null) as { id: string; email: string; fcmToken: string }[];
  }

  // Notifications
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const result = await db.insert(notifications).values(notification).returning();
    return result[0];
  }

  async getUserNotifications(userId: string): Promise<Notification[]> {
    // Get notifications for this user OR broadcast notifications (userId is null)
    const result = await db.select()
      .from(notifications)
      .where(or(eq(notifications.userId, userId), isNull(notifications.userId)))
      .orderBy(desc(notifications.createdAt));
    return result;
  }

  async markNotificationRead(notificationId: string): Promise<void> {
    await db.update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, notificationId));
  }

  async markAllNotificationsRead(userId: string): Promise<void> {
    await db.update(notifications)
      .set({ isRead: true })
      .where(or(eq(notifications.userId, userId), isNull(notifications.userId)));
  }

  // Admin Users
  async getAdminUserByEmail(email: string): Promise<AdminUser | undefined> {
    const result = await db.select().from(adminUsers).where(eq(adminUsers.email, email)).limit(1);
    return result[0];
  }

  async createAdminUser(admin: InsertAdminUser): Promise<AdminUser> {
    const result = await db.insert(adminUsers).values(admin).returning();
    return result[0];
  }

  async updateAdminLastLogin(adminId: string): Promise<void> {
    await db.update(adminUsers).set({ lastLogin: new Date() }).where(eq(adminUsers.id, adminId));
  }

  // App Branding
  async getBranding(): Promise<AppBranding | undefined> {
    const result = await db.select().from(appBranding).limit(1);
    if (result[0]) {
      return {
        ...result[0],
        features: result[0].features || [],
        stats: result[0].stats || [],
        pricingPlans: result[0].pricingPlans || [],
        testimonials: result[0].testimonials || []
      };
    }
    return result[0];
  }

  async upsertBranding(branding: Partial<InsertAppBranding>): Promise<AppBranding> {
    const existing = await this.getBranding();
    
    if (existing) {
      const merged = {
        ...existing,
        ...branding,
        features: branding.features !== undefined ? branding.features : existing.features,
        stats: branding.stats !== undefined ? branding.stats : existing.stats,
        pricingPlans: branding.pricingPlans !== undefined ? branding.pricingPlans : existing.pricingPlans,
        testimonials: branding.testimonials !== undefined ? branding.testimonials : existing.testimonials,
        updatedAt: new Date()
      };
      const result = await db.update(appBranding)
        .set(merged)
        .where(eq(appBranding.id, existing.id))
        .returning();
      return {
        ...result[0],
        features: result[0].features || [],
        stats: result[0].stats || [],
        pricingPlans: result[0].pricingPlans || [],
        testimonials: result[0].testimonials || []
      };
    } else {
      const result = await db.insert(appBranding).values(branding as InsertAppBranding).returning();
      return {
        ...result[0],
        features: result[0].features || [],
        stats: result[0].stats || [],
        pricingPlans: result[0].pricingPlans || [],
        testimonials: result[0].testimonials || []
      };
    }
  }
}

export const storage = new DbStorage();
