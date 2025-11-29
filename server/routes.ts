import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcryptjs";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs";
import { insertUserSchema, insertServerSchema, insertSessionSchema, insertSubscriptionSchema, insertAdminSettingsSchema, insertAdminUserSchema } from "@shared/schema";

const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const logoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'logo-' + uniqueSuffix + ext);
  }
});

const uploadLogo = multer({
  storage: logoStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, GIF, WebP, and SVG are allowed.'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  app.use('/uploads', (req, res, next) => {
    res.setHeader('Cache-Control', 'public, max-age=31536000');
    next();
  }, (await import('express')).default.static(uploadsDir));
  
  // Auth endpoints
  app.post("/api/v1/auth/register", async (req, res) => {
    try {
      const { email, passwordHash: password } = z.object({
        email: z.string().email(),
        passwordHash: z.string().min(6)
      }).parse(req.body);
      
      // Check if user exists
      const existing = await storage.getUserByEmail(email);
      if (existing) {
        return res.status(400).json({ 
          status: "error", 
          error: { code: "AUTH_001", message: "User already exists" },
          timestamp: new Date().toISOString()
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
      
      const user = await storage.createUser({ email, passwordHash: hashedPassword, authProvider: "email" });
      
      res.json({ 
        status: "success", 
        data: { user: { id: user.id, email: user.email, tier: user.tier } },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({ 
        status: "error", 
        error: { code: "VALIDATION_ERROR", message: "Invalid request data" },
        timestamp: new Date().toISOString()
      });
    }
  });

  app.post("/api/v1/auth/login", async (req, res) => {
    try {
      const { email, passwordHash: password } = z.object({
        email: z.string().email(),
        passwordHash: z.string()
      }).parse(req.body);
      
      const user = await storage.getUserByEmail(email);
      if (!user || !user.passwordHash) {
        return res.status(401).json({ 
          status: "error", 
          error: { code: "AUTH_002", message: "Invalid credentials" },
          timestamp: new Date().toISOString()
        });
      }

      const validPassword = await bcrypt.compare(password, user.passwordHash);
      if (!validPassword) {
        return res.status(401).json({ 
          status: "error", 
          error: { code: "AUTH_002", message: "Invalid credentials" },
          timestamp: new Date().toISOString()
        });
      }

      await storage.updateLastLogin(user.id);
      
      res.json({ 
        status: "success", 
        data: { user: { id: user.id, email: user.email, name: user.name, avatarUrl: user.avatarUrl, tier: user.tier, authProvider: user.authProvider } },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ 
        status: "error", 
        error: { code: "SERVER_ERROR", message: "Internal server error" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Google Social Login
  app.post("/api/v1/auth/google", async (req, res) => {
    try {
      const { googleId, email, name, avatarUrl } = z.object({
        googleId: z.string(),
        email: z.string().email(),
        name: z.string().optional(),
        avatarUrl: z.string().optional()
      }).parse(req.body);

      let user = await storage.getUserByGoogleId(googleId);
      
      if (!user) {
        const existingUser = await storage.getUserByEmail(email);
        if (existingUser) {
          return res.status(400).json({
            status: "error",
            error: { code: "AUTH_003", message: "Email already registered with different method" },
            timestamp: new Date().toISOString()
          });
        }
        
        user = await storage.createUser({
          email,
          name: name || null,
          avatarUrl: avatarUrl || null,
          googleId,
          authProvider: "google",
          tier: "free"
        });
      }

      await storage.updateLastLogin(user.id);
      
      res.json({
        status: "success",
        data: { user: { id: user.id, email: user.email, name: user.name, avatarUrl: user.avatarUrl, tier: user.tier, authProvider: user.authProvider } },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({
        status: "error",
        error: { code: "VALIDATION_ERROR", message: "Invalid request data" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Apple Social Login
  app.post("/api/v1/auth/apple", async (req, res) => {
    try {
      const { appleId, email, name } = z.object({
        appleId: z.string(),
        email: z.string().email(),
        name: z.string().optional()
      }).parse(req.body);

      let user = await storage.getUserByAppleId(appleId);
      
      if (!user) {
        const existingUser = await storage.getUserByEmail(email);
        if (existingUser) {
          return res.status(400).json({
            status: "error",
            error: { code: "AUTH_003", message: "Email already registered with different method" },
            timestamp: new Date().toISOString()
          });
        }
        
        user = await storage.createUser({
          email,
          name: name || null,
          appleId,
          authProvider: "apple",
          tier: "free"
        });
      }

      await storage.updateLastLogin(user.id);
      
      res.json({
        status: "success",
        data: { user: { id: user.id, email: user.email, name: user.name, avatarUrl: user.avatarUrl, tier: user.tier, authProvider: user.authProvider } },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({
        status: "error",
        error: { code: "VALIDATION_ERROR", message: "Invalid request data" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Update User Profile
  app.put("/api/v1/user/profile", async (req, res) => {
    try {
      const { userId, name, email, avatarUrl } = z.object({
        userId: z.string(),
        name: z.string().optional(),
        email: z.string().email().optional(),
        avatarUrl: z.string().optional()
      }).parse(req.body);

      const existingUser = await storage.getUser(userId);
      if (!existingUser) {
        return res.status(404).json({
          status: "error",
          error: { code: "USER_NOT_FOUND", message: "User not found" },
          timestamp: new Date().toISOString()
        });
      }

      if (email && email !== existingUser.email) {
        const emailExists = await storage.getUserByEmail(email);
        if (emailExists) {
          return res.status(400).json({
            status: "error",
            error: { code: "EMAIL_EXISTS", message: "Email already in use" },
            timestamp: new Date().toISOString()
          });
        }
      }

      const updatedUser = await storage.updateUserProfile(userId, { name, email, avatarUrl });
      
      res.json({
        status: "success",
        data: { user: { id: updatedUser!.id, email: updatedUser!.email, name: updatedUser!.name, avatarUrl: updatedUser!.avatarUrl, tier: updatedUser!.tier } },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({
        status: "error",
        error: { code: "VALIDATION_ERROR", message: "Invalid request data" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Update User Password
  app.put("/api/v1/user/password", async (req, res) => {
    try {
      const { userId, currentPassword, newPassword } = z.object({
        userId: z.string(),
        currentPassword: z.string(),
        newPassword: z.string().min(6)
      }).parse(req.body);

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({
          status: "error",
          error: { code: "USER_NOT_FOUND", message: "User not found" },
          timestamp: new Date().toISOString()
        });
      }

      if (user.authProvider !== "email" || !user.passwordHash) {
        return res.status(400).json({
          status: "error",
          error: { code: "INVALID_AUTH_METHOD", message: "Password change not available for social login accounts" },
          timestamp: new Date().toISOString()
        });
      }

      const validPassword = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!validPassword) {
        return res.status(401).json({
          status: "error",
          error: { code: "INVALID_PASSWORD", message: "Current password is incorrect" },
          timestamp: new Date().toISOString()
        });
      }

      const newPasswordHash = await bcrypt.hash(newPassword, 10);
      await storage.updateUserPassword(userId, newPasswordHash);
      
      res.json({
        status: "success",
        data: { message: "Password updated successfully" },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({
        status: "error",
        error: { code: "VALIDATION_ERROR", message: "Invalid request data" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Cancel User Subscription
  app.post("/api/v1/user/subscription/cancel", async (req, res) => {
    try {
      const { userId } = z.object({
        userId: z.string()
      }).parse(req.body);

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({
          status: "error",
          error: { code: "USER_NOT_FOUND", message: "User not found" },
          timestamp: new Date().toISOString()
        });
      }

      const subscription = await storage.getUserSubscription(userId);
      if (!subscription) {
        return res.status(404).json({
          status: "error",
          error: { code: "NO_SUBSCRIPTION", message: "No active subscription found" },
          timestamp: new Date().toISOString()
        });
      }

      if (subscription.status === "cancelled") {
        return res.status(400).json({
          status: "error",
          error: { code: "ALREADY_CANCELLED", message: "Subscription is already cancelled" },
          timestamp: new Date().toISOString()
        });
      }

      await storage.cancelSubscription(userId);
      await storage.updateUserTier(userId, "free");
      
      res.json({
        status: "success",
        data: { message: "Subscription cancelled successfully" },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({
        status: "error",
        error: { code: "VALIDATION_ERROR", message: "Invalid request data" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Delete User Account
  app.delete("/api/v1/user/account", async (req, res) => {
    try {
      const { userId, password } = z.object({
        userId: z.string(),
        password: z.string().optional()
      }).parse(req.body);

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({
          status: "error",
          error: { code: "USER_NOT_FOUND", message: "User not found" },
          timestamp: new Date().toISOString()
        });
      }

      if (user.authProvider === "email" && user.passwordHash) {
        if (!password) {
          return res.status(400).json({
            status: "error",
            error: { code: "PASSWORD_REQUIRED", message: "Password is required to delete account" },
            timestamp: new Date().toISOString()
          });
        }
        
        const validPassword = await bcrypt.compare(password, user.passwordHash);
        if (!validPassword) {
          return res.status(401).json({
            status: "error",
            error: { code: "INVALID_PASSWORD", message: "Password is incorrect" },
            timestamp: new Date().toISOString()
          });
        }
      }

      await storage.deleteUser(userId);
      
      res.json({
        status: "success",
        data: { message: "Account deleted successfully" },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({
        status: "error",
        error: { code: "VALIDATION_ERROR", message: "Invalid request data" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Admin login
  app.post("/api/v1/admin/login", async (req, res) => {
    try {
      const { email, password } = z.object({
        email: z.string().email(),
        password: z.string()
      }).parse(req.body);
      
      const admin = await storage.getAdminUserByEmail(email);
      if (!admin) {
        return res.status(401).json({ 
          status: "error", 
          error: { code: "AUTH_002", message: "Invalid admin credentials" },
          timestamp: new Date().toISOString()
        });
      }

      const validPassword = await bcrypt.compare(password, admin.passwordHash);
      if (!validPassword) {
        return res.status(401).json({ 
          status: "error", 
          error: { code: "AUTH_002", message: "Invalid admin credentials" },
          timestamp: new Date().toISOString()
        });
      }

      await storage.updateAdminLastLogin(admin.id);
      
      res.json({ 
        status: "success", 
        data: { 
          admin: { 
            id: admin.id, 
            email: admin.email, 
            name: admin.name,
            role: admin.role 
          } 
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ 
        status: "error", 
        error: { code: "SERVER_ERROR", message: "Internal server error" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Server endpoints
  app.get("/api/v1/servers", async (req, res) => {
    try {
      const servers = await storage.getAllServers();
      res.json({ 
        status: "success", 
        data: servers,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ 
        status: "error", 
        error: { code: "SERVER_ERROR", message: "Failed to fetch servers" },
        timestamp: new Date().toISOString()
      });
    }
  });

  app.get("/api/v1/servers/recommended", async (req, res) => {
    try {
      const tier = req.query.tier as string || 'free';
      const server = await storage.getRecommendedServer(tier);
      
      if (!server) {
        return res.status(404).json({ 
          status: "error", 
          error: { code: "NOT_FOUND", message: "No servers available" },
          timestamp: new Date().toISOString()
        });
      }
      
      res.json({ 
        status: "success", 
        data: server,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ 
        status: "error", 
        error: { code: "SERVER_ERROR", message: "Failed to get recommendation" },
        timestamp: new Date().toISOString()
      });
    }
  });

  app.get("/api/v1/servers/:id/status", async (req, res) => {
    try {
      const server = await storage.getServerById(req.params.id);
      
      if (!server) {
        return res.status(404).json({ 
          status: "error", 
          error: { code: "NOT_FOUND", message: "Server not found" },
          timestamp: new Date().toISOString()
        });
      }
      
      res.json({ 
        status: "success", 
        data: { status: server.status, load: server.currentLoad },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ 
        status: "error", 
        error: { code: "SERVER_ERROR", message: "Failed to get server status" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Connection endpoints
  app.post("/api/v1/connection/start", async (req, res) => {
    try {
      const { userId, serverId } = req.body;
      
      const session = await storage.createSession({
        userId,
        serverId,
        protocol: 'wireguard',
        endTime: null,
        bytesReceived: 0,
        bytesSent: 0
      });
      
      res.json({ 
        status: "success", 
        data: { sessionId: session.id, config: "wireguard_config_placeholder" },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ 
        status: "error", 
        error: { code: "CONNECTION_ERROR", message: "Failed to start connection" },
        timestamp: new Date().toISOString()
      });
    }
  });

  app.post("/api/v1/connection/stop", async (req, res) => {
    try {
      const { sessionId, bytesReceived, bytesSent } = req.body;
      
      await storage.endSession(sessionId, bytesReceived || 0, bytesSent || 0);
      
      res.json({ 
        status: "success", 
        data: { message: "Connection stopped" },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ 
        status: "error", 
        error: { code: "CONNECTION_ERROR", message: "Failed to stop connection" },
        timestamp: new Date().toISOString()
      });
    }
  });

  app.get("/api/v1/connection/status", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      const session = await storage.getActiveSession(userId);
      
      res.json({ 
        status: "success", 
        data: session ? { connected: true, sessionId: session.id } : { connected: false },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ 
        status: "error", 
        error: { code: "SERVER_ERROR", message: "Failed to get connection status" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Subscription endpoints
  app.get("/api/v1/user/subscription", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      const subscription = await storage.getUserSubscription(userId);
      
      res.json({ 
        status: "success", 
        data: subscription || null,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ 
        status: "error", 
        error: { code: "SERVER_ERROR", message: "Failed to fetch subscription" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Admin endpoints
  app.get("/api/v1/admin/settings/:category", async (req, res) => {
    try {
      const settings = await storage.getAdminSettings(req.params.category);
      res.json({ 
        status: "success", 
        data: settings || null,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ 
        status: "error", 
        error: { code: "SERVER_ERROR", message: "Failed to fetch settings" },
        timestamp: new Date().toISOString()
      });
    }
  });

  app.post("/api/v1/admin/settings", async (req, res) => {
    try {
      const settings = insertAdminSettingsSchema.parse(req.body);
      const result = await storage.upsertAdminSettings(settings);
      
      res.json({ 
        status: "success", 
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({ 
        status: "error", 
        error: { code: "VALIDATION_ERROR", message: "Invalid settings data" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Admin profile update
  app.put("/api/v1/admin/profile", async (req, res) => {
    try {
      const { adminId, name, email } = z.object({
        adminId: z.string(),
        name: z.string().optional(),
        email: z.string().email().optional()
      }).parse(req.body);
      
      // Check if email is already taken by another admin
      if (email) {
        const existingAdmin = await storage.getAdminUserByEmail(email);
        if (existingAdmin && existingAdmin.id !== adminId) {
          return res.status(400).json({
            status: "error",
            error: { code: "EMAIL_EXISTS", message: "Email is already in use by another admin" },
            timestamp: new Date().toISOString()
          });
        }
      }
      
      const updatedAdmin = await storage.updateAdminProfile(adminId, { name, email });
      
      if (!updatedAdmin) {
        return res.status(404).json({
          status: "error",
          error: { code: "NOT_FOUND", message: "Admin user not found" },
          timestamp: new Date().toISOString()
        });
      }
      
      res.json({ 
        status: "success", 
        data: { 
          admin: {
            id: updatedAdmin.id,
            email: updatedAdmin.email,
            name: updatedAdmin.name,
            role: updatedAdmin.role
          }
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({ 
        status: "error", 
        error: { code: "VALIDATION_ERROR", message: "Invalid profile data" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Admin password change
  app.put("/api/v1/admin/password", async (req, res) => {
    try {
      const { adminId, currentPassword, newPassword } = z.object({
        adminId: z.string(),
        currentPassword: z.string(),
        newPassword: z.string().min(6, "Password must be at least 6 characters")
      }).parse(req.body);
      
      // Get admin and verify current password
      const admin = await storage.getAdminUserById(adminId);
      if (!admin) {
        return res.status(404).json({
          status: "error",
          error: { code: "NOT_FOUND", message: "Admin user not found" },
          timestamp: new Date().toISOString()
        });
      }
      
      const validPassword = await bcrypt.compare(currentPassword, admin.passwordHash);
      if (!validPassword) {
        return res.status(401).json({
          status: "error",
          error: { code: "INVALID_PASSWORD", message: "Current password is incorrect" },
          timestamp: new Date().toISOString()
        });
      }
      
      // Hash and save new password
      const newPasswordHash = await bcrypt.hash(newPassword, 10);
      await storage.updateAdminPassword(adminId, newPasswordHash);
      
      res.json({ 
        status: "success", 
        data: { message: "Password updated successfully" },
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      if (error.issues) {
        return res.status(400).json({ 
          status: "error", 
          error: { code: "VALIDATION_ERROR", message: error.issues[0]?.message || "Invalid password data" },
          timestamp: new Date().toISOString()
        });
      }
      res.status(400).json({ 
        status: "error", 
        error: { code: "VALIDATION_ERROR", message: "Invalid password data" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Update FCM token - App calls this to register device for push notifications
  app.post("/api/v1/user/fcm-token", async (req, res) => {
    try {
      const { userId, fcmToken } = z.object({
        userId: z.string(),
        fcmToken: z.string()
      }).parse(req.body);

      await storage.updateFcmToken(userId, fcmToken);
      
      res.json({ 
        status: "success", 
        data: { message: "FCM token updated successfully" },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({ 
        status: "error", 
        error: { code: "VALIDATION_ERROR", message: "Invalid request data" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Get user notifications
  app.get("/api/v1/user/notifications", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({
          status: "error",
          error: { code: "VALIDATION_ERROR", message: "userId is required" },
          timestamp: new Date().toISOString()
        });
      }

      const notificationsList = await storage.getUserNotifications(userId);
      
      res.json({ 
        status: "success", 
        data: notificationsList,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ 
        status: "error", 
        error: { code: "SERVER_ERROR", message: "Failed to fetch notifications" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Mark notification as read
  app.post("/api/v1/user/notifications/read", async (req, res) => {
    try {
      const { notificationId, userId, markAll } = z.object({
        notificationId: z.string().optional(),
        userId: z.string(),
        markAll: z.boolean().optional()
      }).parse(req.body);

      if (markAll) {
        await storage.markAllNotificationsRead(userId);
      } else if (notificationId) {
        await storage.markNotificationRead(notificationId);
      }
      
      res.json({ 
        status: "success", 
        data: { message: "Notification(s) marked as read" },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({ 
        status: "error", 
        error: { code: "VALIDATION_ERROR", message: "Invalid request data" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Get all client-safe settings
  app.get("/api/v1/settings/client", async (req, res) => {
    try {
      const settings = await storage.getAllClientSettings();
      
      res.json({ 
        status: "success", 
        data: settings,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ 
        status: "error", 
        error: { code: "SERVER_ERROR", message: "Failed to fetch settings" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Get branding settings (public - for landing page)
  app.get("/api/v1/settings/branding", async (req, res) => {
    try {
      let branding = await storage.getBranding();
      
      if (!branding) {
        branding = await storage.upsertBranding({
          appName: "Kòbnoo",
          tagline: "Secure Your Digital Life",
          heroTitle: "Ultimate Privacy Protection",
          heroSubtitle: "Experience lightning-fast, military-grade encryption that keeps your data safe from prying eyes.",
          heroBadge: "Trusted by 2M+ Users",
          heroCtaPrimary: "Get Protected Now",
          heroCtaSecondary: "View Plans",
          features: [
            { title: "Military-Grade Encryption", description: "AES-256 encryption protects all your data in transit", icon: "Shield" },
            { title: "Lightning Fast", description: "Optimized servers ensure minimal speed impact", icon: "Zap" },
            { title: "No-Log Policy", description: "We never track, store, or share your activity", icon: "Eye" },
            { title: "Kill Switch", description: "Automatic protection if connection drops", icon: "Lock" },
            { title: "Global Coverage", description: "100+ servers in 50+ countries worldwide", icon: "Globe" },
            { title: "24/7 Support", description: "Expert help available around the clock", icon: "Headphones" }
          ],
          stats: [
            { value: "2M+", label: "Active Users" },
            { value: "100+", label: "Server Locations" },
            { value: "99.9%", label: "Uptime" },
            { value: "24/7", label: "Support" }
          ],
          pricingPlans: [
            { name: "Free", price: "$0", period: "/month", features: ["5GB/month bandwidth", "3 server locations", "Basic encryption", "Email support"], popular: false },
            { name: "Pro", price: "$9.99", period: "/month", features: ["Unlimited bandwidth", "All server locations", "Military-grade encryption", "Priority support", "5 devices"], popular: true },
            { name: "Enterprise", price: "$29.99", period: "/month", features: ["Unlimited everything", "Dedicated servers", "Custom configurations", "24/7 phone support", "Unlimited devices"], popular: false }
          ],
          testimonials: [
            { name: "Alex Chen", role: "Software Developer", content: "Finally, a VPN that doesn't slow me down. Kòbnoo is incredibly fast and reliable.", rating: 5 },
            { name: "Sarah Miller", role: "Digital Nomad", content: "I travel constantly and Kòbnoo keeps me connected securely everywhere I go.", rating: 5 },
            { name: "James Wilson", role: "Business Owner", content: "Our entire team uses Kòbnoo. The enterprise features are exactly what we needed.", rating: 5 }
          ],
          footerText: "Secure browsing for everyone."
        });
      }
      
      res.json({ 
        status: "success", 
        data: branding,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ 
        status: "error", 
        error: { code: "SERVER_ERROR", message: "Failed to fetch branding settings" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Update branding settings (admin only)
  app.put("/api/v1/admin/branding", async (req, res) => {
    try {
      const branding = req.body;
      const result = await storage.upsertBranding(branding);
      
      res.json({ 
        status: "success", 
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({ 
        status: "error", 
        error: { code: "VALIDATION_ERROR", message: "Invalid branding data" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Upload logo file (admin only)
  app.post("/api/v1/admin/upload-logo", uploadLogo.single('logo'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          status: "error",
          error: { code: "UPLOAD_ERROR", message: "No file uploaded" },
          timestamp: new Date().toISOString()
        });
      }

      const logoUrl = `/uploads/${req.file.filename}`;
      
      // Update branding with new logo URL
      await storage.upsertBranding({ logoUrl });

      res.json({
        status: "success",
        data: { logoUrl },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        status: "error",
        error: { code: "UPLOAD_ERROR", message: "Failed to upload logo" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Delete logo file (admin only)
  app.delete("/api/v1/admin/logo", async (req, res) => {
    try {
      const branding = await storage.getBranding();
      if (branding?.logoUrl && branding.logoUrl.startsWith('/uploads/')) {
        const filePath = path.join(uploadsDir, branding.logoUrl.replace('/uploads/', ''));
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
      
      await storage.upsertBranding({ logoUrl: null });
      
      res.json({
        status: "success",
        data: { message: "Logo deleted" },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        status: "error",
        error: { code: "DELETE_ERROR", message: "Failed to delete logo" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Analytics endpoints
  app.get("/api/v1/admin/analytics/overview", async (req, res) => {
    try {
      const overview = await storage.getAnalyticsOverview();
      res.json({
        status: "success",
        data: overview,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        status: "error",
        error: { code: "SERVER_ERROR", message: "Failed to fetch analytics overview" },
        timestamp: new Date().toISOString()
      });
    }
  });

  app.get("/api/v1/admin/analytics/user-growth", async (req, res) => {
    try {
      const days = parseInt(req.query.days as string) || 30;
      const data = await storage.getUserGrowth(days);
      res.json({
        status: "success",
        data,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        status: "error",
        error: { code: "SERVER_ERROR", message: "Failed to fetch user growth data" },
        timestamp: new Date().toISOString()
      });
    }
  });

  app.get("/api/v1/admin/analytics/sessions", async (req, res) => {
    try {
      const days = parseInt(req.query.days as string) || 30;
      const data = await storage.getSessionStats(days);
      res.json({
        status: "success",
        data,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        status: "error",
        error: { code: "SERVER_ERROR", message: "Failed to fetch session stats" },
        timestamp: new Date().toISOString()
      });
    }
  });

  app.get("/api/v1/admin/analytics/server-usage", async (req, res) => {
    try {
      const data = await storage.getServerUsage();
      res.json({
        status: "success",
        data,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        status: "error",
        error: { code: "SERVER_ERROR", message: "Failed to fetch server usage" },
        timestamp: new Date().toISOString()
      });
    }
  });

  app.get("/api/v1/admin/analytics/subscriptions", async (req, res) => {
    try {
      const data = await storage.getSubscriptionStats();
      res.json({
        status: "success",
        data,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        status: "error",
        error: { code: "SERVER_ERROR", message: "Failed to fetch subscription stats" },
        timestamp: new Date().toISOString()
      });
    }
  });

  app.get("/api/v1/admin/analytics/geographic", async (req, res) => {
    try {
      const data = await storage.getGeographicDistribution();
      res.json({
        status: "success",
        data,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        status: "error",
        error: { code: "SERVER_ERROR", message: "Failed to fetch geographic distribution" },
        timestamp: new Date().toISOString()
      });
    }
  });

  app.get("/api/v1/admin/analytics/activity", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const data = await storage.getRecentActivity(limit);
      res.json({
        status: "success",
        data,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        status: "error",
        error: { code: "SERVER_ERROR", message: "Failed to fetch recent activity" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Send push notification via Firebase FCM
  app.post("/api/v1/admin/push-notification", async (req, res) => {
    try {
      const { title, body, userId, topic, type } = z.object({
        title: z.string(),
        body: z.string(),
        userId: z.string().optional(),
        topic: z.string().optional(),
        type: z.string().optional().default("general")
      }).parse(req.body);

      // Get Firebase settings
      const firebaseSettings = await storage.getAdminSettings('firebase');
      
      if (!firebaseSettings || !(firebaseSettings.config as any).serverKey) {
        return res.status(400).json({
          status: "error",
          error: { code: "CONFIG_ERROR", message: "Firebase server key not configured" },
          timestamp: new Date().toISOString()
        });
      }

      const serverKey = (firebaseSettings.config as any).serverKey;
      let fcmToken = null;

      // Get user's FCM token if userId provided
      if (userId) {
        const user = await storage.getUser(userId);
        if (user && user.fcmToken) {
          fcmToken = user.fcmToken;
        }
      }

      // Store notification in database (userId is null for broadcast)
      await storage.createNotification({
        userId: userId || null,
        title,
        body,
        type: type || "general",
        data: { topic: topic || "all" }
      });

      // Build FCM payload
      const fcmPayload: any = {
        notification: { title, body },
        data: { title, body, type, timestamp: new Date().toISOString() }
      };

      if (fcmToken) {
        fcmPayload.to = fcmToken;
      } else if (topic) {
        fcmPayload.to = `/topics/${topic}`;
      } else {
        fcmPayload.to = '/topics/all';
      }

      // Send to FCM
      const fcmResponse = await fetch('https://fcm.googleapis.com/fcm/send', {
        method: 'POST',
        headers: {
          'Authorization': `key=${serverKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(fcmPayload)
      });

      const fcmResult = await fcmResponse.json();

      res.json({
        status: "success",
        data: { 
          message: "Push notification sent and stored",
          fcmResponse: fcmResult
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({
        status: "error",
        error: { code: "NOTIFICATION_ERROR", message: "Failed to send push notification" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Get all users with FCM tokens (for broadcast notifications)
  app.get("/api/v1/admin/users-with-fcm", async (req, res) => {
    try {
      const users = await storage.getUsersWithFcmTokens();
      res.json({
        status: "success",
        data: users,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        status: "error",
        error: { code: "SERVER_ERROR", message: "Failed to fetch users" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Admin User Management endpoints
  app.get("/api/v1/admin/users", async (req, res) => {
    try {
      const allUsers = await storage.getAllUsers();
      res.json({
        status: "success",
        data: allUsers,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        status: "error",
        error: { code: "SERVER_ERROR", message: "Failed to fetch users" },
        timestamp: new Date().toISOString()
      });
    }
  });

  app.get("/api/v1/admin/users/:id", async (req, res) => {
    try {
      const userDetails = await storage.getUserWithDetails(req.params.id);
      if (!userDetails) {
        return res.status(404).json({
          status: "error",
          error: { code: "NOT_FOUND", message: "User not found" },
          timestamp: new Date().toISOString()
        });
      }
      res.json({
        status: "success",
        data: userDetails,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        status: "error",
        error: { code: "SERVER_ERROR", message: "Failed to fetch user details" },
        timestamp: new Date().toISOString()
      });
    }
  });

  app.put("/api/v1/admin/users/:id/tier", async (req, res) => {
    try {
      const { tier } = z.object({ tier: z.enum(['free', 'premium']) }).parse(req.body);
      await storage.updateUserTier(req.params.id, tier);
      res.json({
        status: "success",
        data: { message: "User tier updated" },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({
        status: "error",
        error: { code: "VALIDATION_ERROR", message: "Invalid tier value" },
        timestamp: new Date().toISOString()
      });
    }
  });

  app.delete("/api/v1/admin/users/:id", async (req, res) => {
    try {
      await storage.deleteUser(req.params.id);
      res.json({
        status: "success",
        data: { message: "User deleted" },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        status: "error",
        error: { code: "SERVER_ERROR", message: "Failed to delete user" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Admin Subscription Management endpoints
  app.get("/api/v1/admin/subscriptions", async (req, res) => {
    try {
      const allSubscriptions = await storage.getAllSubscriptions();
      res.json({
        status: "success",
        data: allSubscriptions,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        status: "error",
        error: { code: "SERVER_ERROR", message: "Failed to fetch subscriptions" },
        timestamp: new Date().toISOString()
      });
    }
  });

  app.put("/api/v1/admin/subscriptions/:id", async (req, res) => {
    try {
      const data = z.object({
        status: z.enum(['active', 'cancelled', 'expired']).optional(),
        plan: z.enum(['free', 'premium_monthly', 'premium_yearly']).optional(),
        expiresAt: z.string().optional()
      }).parse(req.body);

      const updateData: any = {};
      if (data.status) updateData.status = data.status;
      if (data.plan) updateData.plan = data.plan;
      if (data.expiresAt) updateData.expiresAt = new Date(data.expiresAt);

      const updated = await storage.updateSubscription(req.params.id, updateData);
      if (!updated) {
        return res.status(404).json({
          status: "error",
          error: { code: "NOT_FOUND", message: "Subscription not found" },
          timestamp: new Date().toISOString()
        });
      }
      res.json({
        status: "success",
        data: updated,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({
        status: "error",
        error: { code: "VALIDATION_ERROR", message: "Invalid subscription data" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Admin Server Management endpoints
  app.post("/api/v1/admin/servers", async (req, res) => {
    try {
      const serverData = insertServerSchema.parse(req.body);
      const server = await storage.createServer(serverData);
      res.json({
        status: "success",
        data: server,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({
        status: "error",
        error: { code: "VALIDATION_ERROR", message: "Invalid server data" },
        timestamp: new Date().toISOString()
      });
    }
  });

  app.put("/api/v1/admin/servers/:id", async (req, res) => {
    try {
      const updateData = req.body;
      const server = await storage.updateServer(req.params.id, updateData);
      if (!server) {
        return res.status(404).json({
          status: "error",
          error: { code: "NOT_FOUND", message: "Server not found" },
          timestamp: new Date().toISOString()
        });
      }
      res.json({
        status: "success",
        data: server,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({
        status: "error",
        error: { code: "VALIDATION_ERROR", message: "Invalid server data" },
        timestamp: new Date().toISOString()
      });
    }
  });

  app.delete("/api/v1/admin/servers/:id", async (req, res) => {
    try {
      await storage.deleteServer(req.params.id);
      res.json({
        status: "success",
        data: { message: "Server deleted" },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        status: "error",
        error: { code: "SERVER_ERROR", message: "Failed to delete server" },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Seed initial servers if none exist
  const existingServers = await storage.getAllServers();
  if (existingServers.length === 0) {
    const initialServers = [
      { id: '1', country: 'United States', city: 'New York', flag: '🇺🇸', ipAddress: '104.22.11.1', ping: 24, currentLoad: 45, tier: 'free', category: 'standard', status: 'active', capacity: 1000 },
      { id: '2', country: 'United States', city: 'Los Angeles', flag: '🇺🇸', ipAddress: '104.22.11.2', ping: 65, currentLoad: 30, tier: 'premium', category: 'streaming', status: 'active', capacity: 1000 },
      { id: '3', country: 'United Kingdom', city: 'London', flag: '🇬🇧', ipAddress: '104.22.11.3', ping: 110, currentLoad: 60, tier: 'premium', category: 'streaming', status: 'active', capacity: 1000 },
      { id: '4', country: 'Germany', city: 'Frankfurt', flag: '🇩🇪', ipAddress: '104.22.11.4', ping: 120, currentLoad: 25, tier: 'free', category: 'gaming', status: 'active', capacity: 1000 },
      { id: '5', country: 'Japan', city: 'Tokyo', flag: '🇯🇵', ipAddress: '104.22.11.5', ping: 180, currentLoad: 15, tier: 'premium', category: 'gaming', status: 'active', capacity: 1000 },
      { id: '6', country: 'Singapore', city: 'Singapore', flag: '🇸🇬', ipAddress: '104.22.11.6', ping: 210, currentLoad: 40, tier: 'free', category: 'standard', status: 'active', capacity: 1000 },
      { id: '7', country: 'Canada', city: 'Toronto', flag: '🇨🇦', ipAddress: '104.22.11.7', ping: 45, currentLoad: 20, tier: 'free', category: 'standard', status: 'active', capacity: 1000 },
      { id: '8', country: 'Australia', city: 'Sydney', flag: '🇦🇺', ipAddress: '104.22.11.8', ping: 250, currentLoad: 10, tier: 'premium', category: 'streaming', status: 'active', capacity: 1000 },
    ];

    for (const server of initialServers) {
      await storage.createServer(server);
    }
  }

  // Seed default admin user if none exists
  const existingAdmin = await storage.getAdminUserByEmail('admin@kobnoo.com');
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('Admin@123', 10);
    await storage.createAdminUser({
      email: 'admin@kobnoo.com',
      passwordHash: hashedPassword,
      name: 'Super Admin',
      role: 'super_admin'
    });
    console.log('Default admin created: admin@kobnoo.com / Admin@123');
  }

  const httpServer = createServer(app);
  return httpServer;
}
