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
import { eq, desc, or, isNull, count, sql, gte, lte, and, sum } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByGoogleId(googleId: string): Promise<User | undefined>;
  getUserByAppleId(appleId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserTier(userId: string, tier: string): Promise<void>;
  updateLastLogin(userId: string): Promise<void>;
  updateFcmToken(userId: string, fcmToken: string): Promise<void>;
  updateUserProfile(userId: string, data: { name?: string; email?: string; avatarUrl?: string }): Promise<User | undefined>;
  updateUserPassword(userId: string, newPasswordHash: string): Promise<void>;
  getAllUsers(): Promise<User[]>;
  getUserWithDetails(userId: string): Promise<{user: User; subscription: Subscription | null; sessions: Session[]; totalBandwidth: {received: number; sent: number}} | undefined>;
  deleteUser(userId: string): Promise<void>;

  // Servers
  getAllServers(): Promise<Server[]>;
  getServerById(id: string): Promise<Server | undefined>;
  getRecommendedServer(tier: string): Promise<Server | undefined>;
  createServer(server: InsertServer): Promise<Server>;
  updateServerLoad(serverId: string, load: number): Promise<void>;
  updateServer(serverId: string, data: Partial<InsertServer>): Promise<Server | undefined>;
  deleteServer(serverId: string): Promise<void>;

  // Sessions
  createSession(session: InsertSession): Promise<Session>;
  endSession(sessionId: string, bytesReceived: number, bytesSent: number): Promise<void>;
  getActiveSession(userId: string): Promise<Session | undefined>;
  getUserSessions(userId: string): Promise<Session[]>;

  // Subscriptions
  getUserSubscription(userId: string): Promise<Subscription | undefined>;
  createSubscription(subscription: InsertSubscription): Promise<Subscription>;
  cancelSubscription(userId: string): Promise<void>;
  getAllSubscriptions(): Promise<(Subscription & {userEmail: string})[]>;
  updateSubscription(subscriptionId: string, data: Partial<{status: string; plan: string; expiresAt: Date}>): Promise<Subscription | undefined>;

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
  getAdminUserById(adminId: string): Promise<AdminUser | undefined>;
  createAdminUser(admin: InsertAdminUser): Promise<AdminUser>;
  updateAdminLastLogin(adminId: string): Promise<void>;
  updateAdminProfile(adminId: string, data: { name?: string; email?: string }): Promise<AdminUser | undefined>;
  updateAdminPassword(adminId: string, newPasswordHash: string): Promise<void>;

  // App Branding
  getBranding(): Promise<AppBranding | undefined>;
  upsertBranding(branding: Partial<InsertAppBranding>): Promise<AppBranding>;

  // Analytics
  getAnalyticsOverview(): Promise<{
    totalUsers: number;
    premiumUsers: number;
    freeUsers: number;
    totalServers: number;
    activeServers: number;
    totalSessions: number;
    activeSessions: number;
    totalBandwidth: { received: number; sent: number };
  }>;
  getUserGrowth(days: number): Promise<{ date: string; users: number; premium: number }[]>;
  getSessionStats(days: number): Promise<{ date: string; sessions: number; bandwidth: number }[]>;
  getServerUsage(): Promise<{ serverId: string; country: string; city: string; load: number; sessions: number }[]>;
  getSubscriptionStats(): Promise<{ plan: string; count: number; revenue: number }[]>;
  getGeographicDistribution(): Promise<{ country: string; users: number; percentage: number }[]>;
  getRecentActivity(limit: number): Promise<{ type: string; description: string; timestamp: Date }[]>;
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

  async getUserByGoogleId(googleId: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.googleId, googleId)).limit(1);
    return result[0];
  }

  async getUserByAppleId(appleId: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.appleId, appleId)).limit(1);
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

  async updateUserProfile(userId: string, data: { name?: string; email?: string; avatarUrl?: string }): Promise<User | undefined> {
    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.email !== undefined) updateData.email = data.email;
    if (data.avatarUrl !== undefined) updateData.avatarUrl = data.avatarUrl;
    
    if (Object.keys(updateData).length === 0) {
      return await this.getUser(userId);
    }
    
    const result = await db.update(users).set(updateData).where(eq(users.id, userId)).returning();
    return result[0];
  }

  async updateUserPassword(userId: string, newPasswordHash: string): Promise<void> {
    await db.update(users).set({ passwordHash: newPasswordHash }).where(eq(users.id, userId));
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async getUserWithDetails(userId: string) {
    const user = await this.getUser(userId);
    if (!user) return undefined;

    const subscription = await this.getUserSubscription(userId);
    const userSessions = await this.getUserSessions(userId);
    
    const totalReceived = userSessions.reduce((sum, s) => sum + (s.bytesReceived || 0), 0);
    const totalSent = userSessions.reduce((sum, s) => sum + (s.bytesSent || 0), 0);

    return {
      user,
      subscription: subscription || null,
      sessions: userSessions,
      totalBandwidth: { received: totalReceived, sent: totalSent }
    };
  }

  async deleteUser(userId: string): Promise<void> {
    await db.delete(notifications).where(eq(notifications.userId, userId));
    await db.delete(sessions).where(eq(sessions.userId, userId));
    await db.delete(subscriptions).where(eq(subscriptions.userId, userId));
    await db.delete(users).where(eq(users.id, userId));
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

  async updateServer(serverId: string, data: Partial<InsertServer>): Promise<Server | undefined> {
    const result = await db.update(servers).set(data).where(eq(servers.id, serverId)).returning();
    return result[0];
  }

  async deleteServer(serverId: string): Promise<void> {
    await db.delete(servers).where(eq(servers.id, serverId));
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

  async getAllSubscriptions(): Promise<(Subscription & {userEmail: string})[]> {
    const result = await db.select({
      id: subscriptions.id,
      userId: subscriptions.userId,
      plan: subscriptions.plan,
      status: subscriptions.status,
      startDate: subscriptions.startDate,
      expiresAt: subscriptions.expiresAt,
      stripeSubscriptionId: subscriptions.stripeSubscriptionId,
      userEmail: users.email
    })
    .from(subscriptions)
    .leftJoin(users, eq(subscriptions.userId, users.id))
    .orderBy(desc(subscriptions.startDate));
    
    return result.map(r => ({
      ...r,
      userEmail: r.userEmail || 'Unknown'
    }));
  }

  async updateSubscription(subscriptionId: string, data: Partial<{status: string; plan: string; expiresAt: Date}>): Promise<Subscription | undefined> {
    const result = await db.update(subscriptions).set(data).where(eq(subscriptions.id, subscriptionId)).returning();
    return result[0];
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

  async getAdminUserById(adminId: string): Promise<AdminUser | undefined> {
    const result = await db.select().from(adminUsers).where(eq(adminUsers.id, adminId)).limit(1);
    return result[0];
  }

  async updateAdminProfile(adminId: string, data: { name?: string; email?: string }): Promise<AdminUser | undefined> {
    const updateData: any = {};
    if (data.name) updateData.name = data.name;
    if (data.email) updateData.email = data.email;
    
    if (Object.keys(updateData).length === 0) return this.getAdminUserById(adminId);
    
    const result = await db.update(adminUsers).set(updateData).where(eq(adminUsers.id, adminId)).returning();
    return result[0];
  }

  async updateAdminPassword(adminId: string, newPasswordHash: string): Promise<void> {
    await db.update(adminUsers).set({ passwordHash: newPasswordHash }).where(eq(adminUsers.id, adminId));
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

  // Analytics
  async getAnalyticsOverview() {
    const [userStats] = await db.select({
      total: count(),
      premium: sql<number>`count(*) filter (where ${users.tier} = 'premium')`,
      free: sql<number>`count(*) filter (where ${users.tier} = 'free')`
    }).from(users);

    const [serverStats] = await db.select({
      total: count(),
      active: sql<number>`count(*) filter (where ${servers.status} = 'active')`
    }).from(servers);

    const [sessionStats] = await db.select({
      total: count(),
      active: sql<number>`count(*) filter (where ${sessions.endTime} is null)`,
      bytesReceived: sql<number>`coalesce(sum(${sessions.bytesReceived}), 0)`,
      bytesSent: sql<number>`coalesce(sum(${sessions.bytesSent}), 0)`
    }).from(sessions);

    return {
      totalUsers: Number(userStats.total) || 0,
      premiumUsers: Number(userStats.premium) || 0,
      freeUsers: Number(userStats.free) || 0,
      totalServers: Number(serverStats.total) || 0,
      activeServers: Number(serverStats.active) || 0,
      totalSessions: Number(sessionStats.total) || 0,
      activeSessions: Number(sessionStats.active) || 0,
      totalBandwidth: {
        received: Number(sessionStats.bytesReceived) || 0,
        sent: Number(sessionStats.bytesSent) || 0
      }
    };
  }

  async getUserGrowth(days: number) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const result = await db.select({
      date: sql<string>`date(${users.createdAt})`,
      users: count(),
      premium: sql<number>`count(*) filter (where ${users.tier} = 'premium')`
    })
    .from(users)
    .where(gte(users.createdAt, startDate))
    .groupBy(sql`date(${users.createdAt})`)
    .orderBy(sql`date(${users.createdAt})`);

    const dateMap = new Map<string, { users: number; premium: number }>();
    for (let i = 0; i < days; i++) {
      const d = new Date();
      d.setDate(d.getDate() - (days - 1 - i));
      const dateStr = d.toISOString().split('T')[0];
      dateMap.set(dateStr, { users: 0, premium: 0 });
    }

    result.forEach(r => {
      dateMap.set(r.date, { users: Number(r.users), premium: Number(r.premium) });
    });

    return Array.from(dateMap.entries()).map(([date, data]) => ({
      date,
      users: data.users,
      premium: data.premium
    }));
  }

  async getSessionStats(days: number) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const result = await db.select({
      date: sql<string>`date(${sessions.startTime})`,
      sessions: count(),
      bandwidth: sql<number>`coalesce(sum(${sessions.bytesReceived}) + sum(${sessions.bytesSent}), 0)`
    })
    .from(sessions)
    .where(gte(sessions.startTime, startDate))
    .groupBy(sql`date(${sessions.startTime})`)
    .orderBy(sql`date(${sessions.startTime})`);

    const dateMap = new Map<string, { sessions: number; bandwidth: number }>();
    for (let i = 0; i < days; i++) {
      const d = new Date();
      d.setDate(d.getDate() - (days - 1 - i));
      const dateStr = d.toISOString().split('T')[0];
      dateMap.set(dateStr, { sessions: 0, bandwidth: 0 });
    }

    result.forEach(r => {
      dateMap.set(r.date, { sessions: Number(r.sessions), bandwidth: Number(r.bandwidth) });
    });

    return Array.from(dateMap.entries()).map(([date, data]) => ({
      date,
      sessions: data.sessions,
      bandwidth: data.bandwidth
    }));
  }

  async getServerUsage() {
    const allServers = await db.select().from(servers);
    
    const sessionCounts = await db.select({
      serverId: sessions.serverId,
      count: count()
    })
    .from(sessions)
    .groupBy(sessions.serverId);

    const sessionMap = new Map(sessionCounts.map(s => [s.serverId, Number(s.count)]));

    return allServers.map(server => ({
      serverId: server.id,
      country: server.country,
      city: server.city,
      load: server.currentLoad,
      sessions: sessionMap.get(server.id) || 0
    }));
  }

  async getSubscriptionStats() {
    const result = await db.select({
      plan: subscriptions.plan,
      count: count()
    })
    .from(subscriptions)
    .where(eq(subscriptions.status, 'active'))
    .groupBy(subscriptions.plan);

    const planPrices: Record<string, number> = {
      'free': 0,
      'premium_monthly': 9.99,
      'premium_yearly': 89.99
    };

    return result.map(r => ({
      plan: r.plan,
      count: Number(r.count),
      revenue: Number(r.count) * (planPrices[r.plan] || 0)
    }));
  }

  async getGeographicDistribution() {
    const allServers = await db.select().from(servers);
    
    const sessionsByServer = await db.select({
      serverId: sessions.serverId,
      count: count()
    })
    .from(sessions)
    .groupBy(sessions.serverId);

    const serverMap = new Map(allServers.map(s => [s.id, s.country]));
    const countryMap = new Map<string, number>();

    sessionsByServer.forEach(s => {
      const country = serverMap.get(s.serverId) || 'Unknown';
      countryMap.set(country, (countryMap.get(country) || 0) + Number(s.count));
    });

    const total = Array.from(countryMap.values()).reduce((a, b) => a + b, 0) || 1;

    return Array.from(countryMap.entries())
      .map(([country, users]) => ({
        country,
        users,
        percentage: Math.round((users / total) * 100)
      }))
      .sort((a, b) => b.users - a.users);
  }

  async getRecentActivity(limit: number) {
    const recentUsers = await db.select({
      type: sql<string>`'user_registered'`,
      description: sql<string>`'New user: ' || ${users.email}`,
      timestamp: users.createdAt
    })
    .from(users)
    .orderBy(desc(users.createdAt))
    .limit(limit);

    const recentSessions = await db.select({
      type: sql<string>`'session_started'`,
      description: sql<string>`'VPN session on server ' || ${sessions.serverId}`,
      timestamp: sessions.startTime
    })
    .from(sessions)
    .orderBy(desc(sessions.startTime))
    .limit(limit);

    const combined = [...recentUsers, ...recentSessions]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);

    return combined.map(item => ({
      type: item.type,
      description: item.description,
      timestamp: new Date(item.timestamp)
    }));
  }
}

export const storage = new DbStorage();
