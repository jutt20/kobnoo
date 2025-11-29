import { db } from "../db";
import { servers, adminUsers, adminSettings, appBranding } from "../shared/schema";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("🌱 Starting database seed...");

  try {
    // Seed Admin User
    console.log("Creating admin user...");
    const adminPassword = await bcrypt.hash("Admin@123", 10);
    await db.insert(adminUsers).values({
      email: "admin@kobnoo.com",
      passwordHash: adminPassword,
      name: "Super Admin",
      role: "super_admin"
    }).onConflictDoNothing();

    // Seed VPN Servers
    console.log("Creating VPN servers...");
    const serverData = [
      { id: "srv-us-ny", country: "United States", city: "New York", ipAddress: "104.22.1.100", currentLoad: 45, capacity: 1000, category: "standard", flag: "🇺🇸", ping: 25, tier: "free", status: "active" },
      { id: "srv-us-la", country: "United States", city: "Los Angeles", ipAddress: "104.22.1.101", currentLoad: 38, capacity: 1000, category: "streaming", flag: "🇺🇸", ping: 35, tier: "free", status: "active" },
      { id: "srv-uk-ldn", country: "United Kingdom", city: "London", ipAddress: "104.22.1.102", currentLoad: 52, capacity: 800, category: "standard", flag: "🇬🇧", ping: 45, tier: "free", status: "active" },
      { id: "srv-de-fra", country: "Germany", city: "Frankfurt", ipAddress: "104.22.1.103", currentLoad: 41, capacity: 800, category: "gaming", flag: "🇩🇪", ping: 50, tier: "premium", status: "active" },
      { id: "srv-jp-tky", country: "Japan", city: "Tokyo", ipAddress: "104.22.1.104", currentLoad: 67, capacity: 600, category: "streaming", flag: "🇯🇵", ping: 120, tier: "premium", status: "active" },
      { id: "srv-sg-sg", country: "Singapore", city: "Singapore", ipAddress: "104.22.1.105", currentLoad: 33, capacity: 500, category: "standard", flag: "🇸🇬", ping: 90, tier: "free", status: "active" },
      { id: "srv-nl-ams", country: "Netherlands", city: "Amsterdam", ipAddress: "104.22.1.106", currentLoad: 28, capacity: 700, category: "p2p", flag: "🇳🇱", ping: 55, tier: "premium", status: "active" },
      { id: "srv-au-syd", country: "Australia", city: "Sydney", ipAddress: "104.22.1.107", currentLoad: 44, capacity: 400, category: "standard", flag: "🇦🇺", ping: 180, tier: "free", status: "active" }
    ];

    for (const server of serverData) {
      await db.insert(servers).values(server).onConflictDoNothing();
    }

    // Seed App Branding
    console.log("Creating app branding...");
    await db.insert(appBranding).values({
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
    }).onConflictDoNothing();

    // Seed Admin Settings
    console.log("Creating admin settings...");
    const settingsData = [
      {
        category: "firebase",
        config: {
          serverKey: "",
          projectId: "",
          enabled: false
        }
      },
      {
        category: "stripe",
        config: {
          secretKey: "",
          publishableKey: "",
          webhookSecret: "",
          enabled: false
        }
      },
      {
        category: "admob",
        config: {
          appIdAndroid: "",
          appIdIos: "",
          bannerId: "",
          interstitialId: "",
          rewardedId: "",
          enabled: false
        }
      },
      {
        category: "revenuecat",
        config: {
          apiKey: "",
          appUserIdPrefix: "kobnoo_",
          enabled: false
        }
      }
    ];

    for (const setting of settingsData) {
      await db.insert(adminSettings).values(setting).onConflictDoNothing();
    }

    console.log("✅ Database seed completed successfully!");
  } catch (error) {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  }

  process.exit(0);
}

seed();
