import React from "react";
import { Link } from "wouter";
import { Shield, Globe, Zap, Lock, Smartphone, Check, ChevronRight, Menu, X, FileText, Eye, Headphones } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import heroBg from "@assets/generated_images/cyberpunk_shield_protecting_globe_data_stream.png";
import speedBg from "@assets/generated_images/abstract_high_speed_data_tunnel.png";
import logo from "@assets/generated_images/abstract_shield_logo_for_vpn_app_kòbnoo.png";

const iconMap: Record<string, React.ComponentType<any>> = {
  Shield, Globe, Zap, Lock, Eye, Headphones
};

interface Branding {
  appName: string;
  logoUrl: string | null;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroBadge: string;
  heroCtaPrimary: string;
  heroCtaSecondary: string;
  features: { title: string; description: string; icon: string }[];
  stats: { value: string; label: string }[];
  pricingPlans: { name: string; price: string; period: string; features: string[]; popular: boolean }[];
  testimonials: { name: string; role: string; content: string; rating: number }[];
  footerText: string;
}

const defaultBranding: Branding = {
  appName: "Kòbnoo",
  logoUrl: null,
  tagline: "Secure Your Digital Life",
  heroTitle: "Ultimate Privacy Protection",
  heroSubtitle: "Experience lightning-fast, military-grade encryption that keeps your data safe from prying eyes.",
  heroBadge: "Trusted by 2M+ Users",
  heroCtaPrimary: "Get Protected Now",
  heroCtaSecondary: "View Plans",
  features: [
    { title: "Military-Grade Encryption", description: "AES-256 encryption protects your data", icon: "Shield" },
    { title: "Lightning Fast", description: "Optimized servers for minimal speed impact", icon: "Zap" },
    { title: "Global Coverage", description: "100+ servers in 50+ countries", icon: "Globe" }
  ],
  stats: [
    { value: "5,000+", label: "Global Servers" },
    { value: "60+", label: "Countries" },
    { value: "99.9%", label: "Uptime" },
    { value: "10M+", label: "Happy Users" }
  ],
  pricingPlans: [],
  testimonials: [],
  footerText: "Secure browsing for everyone."
};

export function Landing() {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [branding, setBranding] = React.useState<Branding>(defaultBranding);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetch('/api/v1/settings/branding')
      .then(res => res.json())
      .then(result => {
        if (result.status === 'success' && result.data) {
          const data = result.data;
          setBranding({
            ...defaultBranding,
            ...data,
            features: data.features && data.features.length > 0 ? data.features : defaultBranding.features,
            stats: data.stats && data.stats.length > 0 ? data.stats : defaultBranding.stats,
            pricingPlans: data.pricingPlans || [],
            testimonials: data.testimonials || []
          });
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const displayLogo = branding.logoUrl || logo;
  const appName = branding.appName || "Kòbnoo";

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-sans overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-white/5">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={displayLogo} alt={`${appName} Logo`} className="w-10 h-10" />
            <span className="font-display font-bold text-2xl tracking-wide text-white">{appName.toUpperCase()}</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Features</a>
            <a href="#servers" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Servers</a>
            <a href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Pricing</a>
            <Link href="/docs">
              <a className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-1">
                <FileText className="w-4 h-4" /> Developers
              </a>
            </Link>
            <Link href="/admin">
              <a className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Admin Demo</a>
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <Link href="/app">
              <Button className="bg-white/5 text-white hover:bg-white/10 border border-white/10">Log In</Button>
            </Link>
            <Link href="/app">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_20px_rgba(6,182,212,0.3)]">
                Get {appName}
              </Button>
            </Link>
          </div>

          <button className="md:hidden text-white" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden absolute top-20 left-0 w-full bg-background border-b border-white/5 p-6 flex flex-col gap-4">
            <a href="#features" className="text-lg font-medium text-white">Features</a>
            <a href="#pricing" className="text-lg font-medium text-white">Pricing</a>
            <Link href="/docs">
              <a className="text-lg font-medium text-white">API Docs</a>
            </Link>
            <Link href="/app">
              <Button className="w-full bg-primary text-primary-foreground">Launch App</Button>
            </Link>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background z-10" />
          <div className="absolute inset-0 bg-background/60 z-10" />
          <img src={heroBg} alt="Hero Background" className="w-full h-full object-cover" />
        </div>

        <div className="container mx-auto px-6 relative z-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-8">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm font-medium text-green-400" data-testid="text-hero-badge">{branding.heroBadge}</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-display font-bold text-white mb-6 leading-tight" data-testid="text-hero-title">
              {branding.heroTitle} <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary neon-text">
                {branding.tagline}
              </span>
            </h1>
            
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10" data-testid="text-hero-subtitle">
              {branding.heroSubtitle}
            </p>
            
            <div className="flex flex-col md:flex-row items-center justify-center gap-4">
              <Link href="/app">
                <Button size="lg" className="h-14 px-8 text-lg rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_30px_rgba(6,182,212,0.4)]" data-testid="button-cta-primary">
                  {branding.heroCtaPrimary} <ChevronRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full border-white/20 hover:bg-white/5 text-white" data-testid="button-cta-secondary">
                {branding.heroCtaSecondary}
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 border-y border-white/5 bg-background/50">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {(branding.stats || defaultBranding.stats).map((stat, i) => (
              <div key={i} data-testid={`stat-${i}`}>
                <h3 className="text-4xl font-display font-bold text-white mb-2">{stat.value}</h3>
                <p className="text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 relative">
        <div className="container mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-6">Why Choose {appName}?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We don't just hide your IP. We rebuild your connection from the ground up for speed and security.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {(branding.features || defaultBranding.features).map((feature, i) => {
              const IconComponent = iconMap[feature.icon] || Shield;
              return (
                <div key={i} className="p-8 rounded-2xl glass-panel border border-white/10 hover:border-primary/50 transition-colors group" data-testid={`feature-${i}`}>
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                    <IconComponent className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-4">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      {branding.pricingPlans && branding.pricingPlans.length > 0 && (
        <section id="pricing" className="py-32 bg-gradient-to-b from-background to-primary/5">
          <div className="container mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-6">Choose Your Plan</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Simple, transparent pricing that scales with your needs.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {branding.pricingPlans.map((plan, i) => (
                <div 
                  key={i} 
                  className={`p-8 rounded-2xl glass-panel border ${plan.popular ? 'border-primary ring-2 ring-primary/20' : 'border-white/10'} relative`}
                  data-testid={`pricing-plan-${i}`}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary text-primary-foreground text-sm font-bold rounded-full">
                      Most Popular
                    </div>
                  )}
                  <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                  <div className="mb-6">
                    <span className="text-4xl font-display font-bold text-white">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, j) => (
                      <li key={j} className="flex items-center gap-2 text-muted-foreground">
                        <Check className="w-5 h-5 text-green-500" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link href="/app">
                    <Button 
                      className={`w-full ${plan.popular ? 'bg-primary text-primary-foreground' : 'bg-white/5 text-white hover:bg-white/10'}`}
                    >
                      Get Started
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials Section */}
      {branding.testimonials && branding.testimonials.length > 0 && (
        <section className="py-32 bg-background">
          <div className="container mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-6">What Our Users Say</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {branding.testimonials.map((testimonial, i) => (
                <div key={i} className="p-8 rounded-2xl glass-panel border border-white/10" data-testid={`testimonial-${i}`}>
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, j) => (
                      <span key={j} className="text-yellow-500">★</span>
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-6 italic">"{testimonial.content}"</p>
                  <div>
                    <div className="font-bold text-white">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* App Showcase */}
      <section className="py-32 bg-gradient-to-b from-background to-primary/5 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
           <img src={speedBg} alt="Speed Background" className="w-full h-full object-cover" />
        </div>
        <div className="container mx-auto px-6 relative z-10 flex flex-col md:flex-row items-center gap-16">
          <div className="flex-1">
            <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-6">
              One Tap to <br />
              <span className="text-primary">Total Privacy</span>
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Our award-winning app makes privacy simple. Connect instantly, choose your location, and browse safely on all your devices.
            </p>
            <ul className="space-y-4 mb-10">
              {[
                "Available on iOS, Android, Mac, and Windows",
                "Connect up to 10 devices simultaneously",
                "24/7 Customer Support",
                "30-Day Money-Back Guarantee"
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-white">
                  <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center">
                    <Check className="w-4 h-4 text-green-500" />
                  </div>
                  {item}
                </li>
              ))}
            </ul>
            <div className="flex gap-4">
               <Button size="lg" className="bg-white text-black hover:bg-white/90">
                  <Smartphone className="mr-2 w-5 h-5" /> iOS App
               </Button>
               <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10">
                  <Smartphone className="mr-2 w-5 h-5" /> Android App
               </Button>
            </div>
          </div>
          <div className="flex-1 flex justify-center">
             {/* Mockup of the mobile app */}
             <div className="relative w-[300px] h-[600px] bg-black rounded-[3rem] border-8 border-zinc-800 shadow-2xl overflow-hidden">
                <iframe src="/app" className="w-full h-full pointer-events-none opacity-80" />
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />
             </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5 bg-background">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <img src={displayLogo} alt="Logo" className="w-8 h-8 opacity-80" />
              <span className="font-display font-bold text-xl text-white/80">{appName.toUpperCase()}</span>
            </div>
            <p className="text-sm text-muted-foreground" data-testid="text-footer">
              © 2024 {appName} VPN. {branding.footerText}
            </p>
            <div className="flex gap-6">
              <Link href="/docs">
                <a className="text-sm text-muted-foreground hover:text-white">API Documentation</a>
              </Link>
              <a href="#" className="text-sm text-muted-foreground hover:text-white">Privacy Policy</a>
              <a href="#" className="text-sm text-muted-foreground hover:text-white">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
