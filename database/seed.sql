-- Kòbnoo VPN Database Seed Data
-- Run this after schema.sql to populate initial data

-- Insert default admin user (password: Admin@123)
INSERT INTO "admin_users" ("email", "password_hash", "name", "role") 
VALUES ('admin@kobnoo.com', '$2a$10$rQnM8J5K3z5z5z5z5z5z5uQnM8J5K3z5z5z5z5z5z5z5z5z5z5z5z', 'Super Admin', 'super_admin')
ON CONFLICT ("email") DO NOTHING;

-- Insert VPN servers
INSERT INTO "servers" ("id", "country", "city", "flag", "ip_address", "capacity", "current_load", "tier", "category", "status", "ping") VALUES
('srv-us-ny', 'United States', 'New York', '🇺🇸', '104.22.1.100', 1000, 45, 'free', 'standard', 'active', 25),
('srv-us-la', 'United States', 'Los Angeles', '🇺🇸', '104.22.1.101', 1000, 38, 'free', 'streaming', 'active', 35),
('srv-uk-ldn', 'United Kingdom', 'London', '🇬🇧', '104.22.1.102', 800, 52, 'free', 'standard', 'active', 45),
('srv-de-fra', 'Germany', 'Frankfurt', '🇩🇪', '104.22.1.103', 800, 41, 'premium', 'gaming', 'active', 50),
('srv-jp-tky', 'Japan', 'Tokyo', '🇯🇵', '104.22.1.104', 600, 67, 'premium', 'streaming', 'active', 120),
('srv-sg-sg', 'Singapore', 'Singapore', '🇸🇬', '104.22.1.105', 500, 33, 'free', 'standard', 'active', 90),
('srv-nl-ams', 'Netherlands', 'Amsterdam', '🇳🇱', '104.22.1.106', 700, 28, 'premium', 'p2p', 'active', 55),
('srv-au-syd', 'Australia', 'Sydney', '🇦🇺', '104.22.1.107', 400, 44, 'free', 'standard', 'active', 180)
ON CONFLICT DO NOTHING;

-- Insert app branding
INSERT INTO "app_branding" (
    "app_name", 
    "tagline", 
    "hero_title", 
    "hero_subtitle", 
    "hero_badge", 
    "hero_cta_primary", 
    "hero_cta_secondary",
    "features",
    "stats",
    "pricing_plans",
    "testimonials",
    "footer_text"
) VALUES (
    'Kòbnoo',
    'Secure Your Digital Life',
    'Ultimate Privacy Protection',
    'Experience lightning-fast, military-grade encryption that keeps your data safe from prying eyes.',
    'Trusted by 2M+ Users',
    'Get Protected Now',
    'View Plans',
    '[
        {"title": "Military-Grade Encryption", "description": "AES-256 encryption protects all your data in transit", "icon": "Shield"},
        {"title": "Lightning Fast", "description": "Optimized servers ensure minimal speed impact", "icon": "Zap"},
        {"title": "No-Log Policy", "description": "We never track, store, or share your activity", "icon": "Eye"},
        {"title": "Kill Switch", "description": "Automatic protection if connection drops", "icon": "Lock"},
        {"title": "Global Coverage", "description": "100+ servers in 50+ countries worldwide", "icon": "Globe"},
        {"title": "24/7 Support", "description": "Expert help available around the clock", "icon": "Headphones"}
    ]'::jsonb,
    '[
        {"value": "2M+", "label": "Active Users"},
        {"value": "100+", "label": "Server Locations"},
        {"value": "99.9%", "label": "Uptime"},
        {"value": "24/7", "label": "Support"}
    ]'::jsonb,
    '[
        {"name": "Free", "price": "$0", "period": "/month", "features": ["5GB/month bandwidth", "3 server locations", "Basic encryption", "Email support"], "popular": false},
        {"name": "Pro", "price": "$9.99", "period": "/month", "features": ["Unlimited bandwidth", "All server locations", "Military-grade encryption", "Priority support", "5 devices"], "popular": true},
        {"name": "Enterprise", "price": "$29.99", "period": "/month", "features": ["Unlimited everything", "Dedicated servers", "Custom configurations", "24/7 phone support", "Unlimited devices"], "popular": false}
    ]'::jsonb,
    '[
        {"name": "Alex Chen", "role": "Software Developer", "content": "Finally, a VPN that doesnt slow me down. Kòbnoo is incredibly fast and reliable.", "rating": 5},
        {"name": "Sarah Miller", "role": "Digital Nomad", "content": "I travel constantly and Kòbnoo keeps me connected securely everywhere I go.", "rating": 5},
        {"name": "James Wilson", "role": "Business Owner", "content": "Our entire team uses Kòbnoo. The enterprise features are exactly what we needed.", "rating": 5}
    ]'::jsonb,
    'Secure browsing for everyone.'
)
ON CONFLICT DO NOTHING;

-- Insert default admin settings
INSERT INTO "admin_settings" ("category", "config", "enabled") VALUES
('firebase', '{"serverKey": "", "projectId": "", "enabled": false}'::jsonb, false),
('stripe', '{"secretKey": "", "publishableKey": "", "webhookSecret": "", "enabled": false}'::jsonb, false),
('admob', '{"appIdAndroid": "", "appIdIos": "", "bannerId": "", "interstitialId": "", "rewardedId": "", "enabled": false}'::jsonb, false),
('revenuecat', '{"apiKey": "", "appUserIdPrefix": "kobnoo_", "enabled": false}'::jsonb, false)
ON CONFLICT DO NOTHING;
