import { db } from "../db";
import { 
  users, insertUserSchema, type User, type InsertUser,
  servers, type Server, type InsertServer,
  sessions, type Session, type InsertSession,
  subscriptions, type Subscription, type InsertSubscription,
  adminSettings, type AdminSettings, type InsertAdminSettings
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserTier(userId: string, tier: string): Promise<void>;
  updateLastLogin(userId: string): Promise<void>;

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

  // Servers
  async getAllServers(): Promise<Server[]> {
    return await db.select().from(servers);
  }

  async getServerById(id: string): Promise<Server | undefined> {
    const result = await db.select().from(servers).where(eq(servers.id, id)).limit(1);
    return result[0];
  }

  async getRecommendedServer(tier: string): Promise<Server | undefined> {
    const tierFilter = tier === 'premium' ? undefined : eq(servers.tier, 'free');
    const query = db.select().from(servers).where(eq(servers.status, 'active'));
    
    if (tierFilter) {
      query.where(tierFilter);
    }
    
    const allServers = await query;
    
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
}

export const storage = new DbStorage();
