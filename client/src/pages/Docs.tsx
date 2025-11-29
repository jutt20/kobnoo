import React from "react";
import { Link } from "wouter";
import { ChevronLeft, Copy, Check, Server, Shield, Zap, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function Docs() {
  const [activeSection, setActiveSection] = React.useState("introduction");

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans flex flex-col">
      {/* Header */}
      <header className="border-b border-white/10 bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-lg">Kòbnoo API</span>
              <Badge variant="secondary" className="text-xs font-mono">v1.0.0</Badge>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <Button variant="outline" className="border-white/10 text-sm">Download OpenAPI Spec</Button>
            <Button className="bg-primary text-primary-foreground">Get API Key</Button>
          </div>
        </div>
      </header>

      <div className="flex-1 container mx-auto flex overflow-hidden">
        {/* Sidebar Navigation */}
        <aside className="w-64 border-r border-white/10 hidden md:block h-[calc(100vh-64px)] sticky top-16 overflow-y-auto py-8 pr-4">
          <div className="space-y-6">
            <div>
              <h4 className="font-bold text-white mb-2 px-2">Getting Started</h4>
              <nav className="space-y-1">
                <NavItem id="introduction" label="Introduction" active={activeSection} onClick={scrollToSection} />
                <NavItem id="flutter-setup" label="Flutter Integration" active={activeSection} onClick={scrollToSection} />
                <NavItem id="authentication" label="Authentication" active={activeSection} onClick={scrollToSection} />
                <NavItem id="errors" label="Error Handling" active={activeSection} onClick={scrollToSection} />
              </nav>
            </div>
            <div>
              <h4 className="font-bold text-white mb-2 px-2">Endpoints</h4>
              <nav className="space-y-1">
                <NavItem id="auth-endpoints" label="Authentication" active={activeSection} onClick={scrollToSection} />
                <NavItem id="servers-endpoints" label="Server Management" active={activeSection} onClick={scrollToSection} />
                <NavItem id="connection-endpoints" label="VPN Connection" active={activeSection} onClick={scrollToSection} />
                <NavItem id="subscription-endpoints" label="Subscriptions" active={activeSection} onClick={scrollToSection} />
                <NavItem id="settings-endpoints" label="Client Settings" active={activeSection} onClick={scrollToSection} />
                <NavItem id="admin-endpoints" label="Admin Settings" active={activeSection} onClick={scrollToSection} />
              </nav>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto h-[calc(100vh-64px)] py-8 md:px-12">
          <div className="max-w-4xl mx-auto space-y-16 pb-24">
            
            {/* Introduction */}
            <section id="introduction" className="space-y-4">
              <h1 className="text-4xl font-display font-bold text-white">API Documentation</h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                The Kòbnoo VPN API provides comprehensive access to our global VPN infrastructure. 
                This RESTful API enables developers to build custom VPN clients, manage user accounts, 
                monitor server health, and integrate secure connectivity into any application.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <Shield className="w-5 h-5 text-primary" />
                    <h3 className="font-bold text-white">Base URL</h3>
                  </div>
                  <code className="text-sm text-primary font-mono">https://api.kobnoo.com/api/v1</code>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <Lock className="w-5 h-5 text-green-500" />
                    <h3 className="font-bold text-white">Protocol</h3>
                  </div>
                  <code className="text-sm text-green-400 font-mono">HTTPS only (TLS 1.3)</code>
                </div>
              </div>
            </section>

            {/* Flutter Integration Guide */}
            <section id="flutter-setup" className="space-y-6">
              <h2 className="text-3xl font-display font-bold text-white">Flutter Mobile Integration</h2>
              <p className="text-muted-foreground">
                Follow this guide to integrate Kòbnoo VPN APIs into your Flutter mobile application.
              </p>

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-white">1. Add Dependencies</h3>
                <p className="text-sm text-muted-foreground">Add the HTTP package to your pubspec.yaml:</p>
                <CodeBlock 
                  language="yaml" 
                  code={`dependencies:
  flutter:
    sdk: flutter
  http: ^1.1.0
  shared_preferences: ^2.2.2`} 
                />
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-white">2. Create API Service Class</h3>
                <p className="text-sm text-muted-foreground">Create a file <code className="text-primary bg-primary/10 px-1 rounded">lib/services/kobnoo_api.dart</code>:</p>
                <CodeBlock 
                  language="dart" 
                  code={`import 'dart:convert';
import 'package:http/http.dart' as http;

class KobnooAPI {
  static const String baseUrl = 'https://api.kobnoo.com/api/v1';
  
  // Register new user
  static Future<Map<String, dynamic>> register(String email, String password) async {
    final response = await http.post(
      Uri.parse('\$baseUrl/auth/register'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'email': email,
        'passwordHash': password, // Hash this in production!
      }),
    );
    
    if (response.statusCode == 200) {
      return jsonDecode(response.body);
    } else {
      throw Exception('Failed to register: \${response.body}');
    }
  }
  
  // Login user
  static Future<Map<String, dynamic>> login(String email, String password) async {
    final response = await http.post(
      Uri.parse('\$baseUrl/auth/login'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'email': email,
        'passwordHash': password,
      }),
    );
    
    if (response.statusCode == 200) {
      return jsonDecode(response.body);
    } else {
      throw Exception('Failed to login: \${response.body}');
    }
  }
  
  // Get all servers
  static Future<List<dynamic>> getServers() async {
    final response = await http.get(
      Uri.parse('\$baseUrl/servers'),
      headers: {'Content-Type': 'application/json'},
    );
    
    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      return data['data'] as List;
    } else {
      throw Exception('Failed to fetch servers');
    }
  }
  
  // Get recommended server
  static Future<Map<String, dynamic>> getRecommendedServer(String tier) async {
    final response = await http.get(
      Uri.parse('\$baseUrl/servers/recommended?tier=\$tier'),
      headers: {'Content-Type': 'application/json'},
    );
    
    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      return data['data'];
    } else {
      throw Exception('Failed to get recommended server');
    }
  }
  
  // Start VPN connection
  static Future<Map<String, dynamic>> startConnection(String userId, String serverId) async {
    final response = await http.post(
      Uri.parse('\$baseUrl/connection/start'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'userId': userId,
        'serverId': serverId,
      }),
    );
    
    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      return data['data'];
    } else {
      throw Exception('Failed to start connection');
    }
  }
  
  // Stop VPN connection
  static Future<void> stopConnection(String sessionId, int bytesReceived, int bytesSent) async {
    final response = await http.post(
      Uri.parse('\$baseUrl/connection/stop'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'sessionId': sessionId,
        'bytesReceived': bytesReceived,
        'bytesSent': bytesSent,
      }),
    );
    
    if (response.statusCode != 200) {
      throw Exception('Failed to stop connection');
    }
  }
  
  // Update FCM token for push notifications
  static Future<void> updateFcmToken(String userId, String fcmToken) async {
    final response = await http.post(
      Uri.parse('\$baseUrl/user/fcm-token'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'userId': userId,
        'fcmToken': fcmToken,
      }),
    );
    
    if (response.statusCode != 200) {
      throw Exception('Failed to update FCM token');
    }
  }
  
  // Get all client settings (AdMob, Firebase, Stripe, RevenueCat)
  static Future<Map<String, dynamic>> getClientSettings() async {
    final response = await http.get(
      Uri.parse('\$baseUrl/settings/client'),
      headers: {'Content-Type': 'application/json'},
    );
    
    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      return data['data'];
    } else {
      throw Exception('Failed to fetch client settings');
    }
  }
}`} 
                />
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-white">3. Usage Example in Flutter Widget</h3>
                <CodeBlock 
                  language="dart" 
                  code={`import 'package:flutter/material.dart';
import 'services/kobnoo_api.dart';

class ServerListPage extends StatefulWidget {
  @override
  _ServerListPageState createState() => _ServerListPageState();
}

class _ServerListPageState extends State<ServerListPage> {
  List<dynamic> servers = [];
  bool isLoading = true;

  @override
  void initState() {
    super.initState();
    loadServers();
  }

  Future<void> loadServers() async {
    try {
      final serverList = await KobnooAPI.getServers();
      setState(() {
        servers = serverList;
        isLoading = false;
      });
    } catch (e) {
      print('Error loading servers: \$e');
      setState(() {
        isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    if (isLoading) {
      return Center(child: CircularProgressIndicator());
    }

    return ListView.builder(
      itemCount: servers.length,
      itemBuilder: (context, index) {
        final server = servers[index];
        return ListTile(
          leading: Text(server['flag'], style: TextStyle(fontSize: 32)),
          title: Text('\${server['city']}, \${server['country']}'),
          subtitle: Text('Load: \${server['currentLoad']}% • Ping: \${server['ping']}ms'),
          onTap: () {
            // Handle server selection
          },
        );
      },
    );
  }
}`} 
                />
              </div>

              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4">
                <h4 className="font-bold text-yellow-400 mb-2">Security Best Practices</h4>
                <ul className="space-y-2 text-sm text-yellow-300">
                  <li>• Always hash passwords using bcrypt or similar before sending to API</li>
                  <li>• Store user tokens securely using flutter_secure_storage package</li>
                  <li>• Never hardcode API keys in your Flutter app - use environment variables</li>
                  <li>• Implement certificate pinning for production apps</li>
                </ul>
              </div>
            </section>

            {/* Authentication */}
            <section id="authentication" className="space-y-4">
              <h2 className="text-3xl font-display font-bold text-white">Authentication</h2>
              <p className="text-muted-foreground">
                All API requests require authentication using Bearer tokens. Include your API key in the Authorization header:
              </p>
              <CodeBlock 
                language="bash" 
                code={`curl https://api.kobnoo.com/api/v1/servers \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json"`} 
              />
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mt-4">
                <p className="text-sm text-blue-400">
                  <strong>Note:</strong> Keep your API keys secure and never commit them to version control. 
                  Use environment variables to store sensitive credentials.
                </p>
              </div>
            </section>

            {/* Error Handling */}
            <section id="errors" className="space-y-4">
              <h2 className="text-3xl font-display font-bold text-white">Error Handling</h2>
              <p className="text-muted-foreground">
                The API uses standard HTTP status codes and returns detailed error messages in a consistent format:
              </p>
              <CodeBlock 
                language="json" 
                code={`{
  "status": "error",
  "error": {
    "code": "AUTH_002",
    "message": "Invalid credentials",
    "details": {}
  },
  "timestamp": "2024-11-26T10:30:00Z"
}`} 
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                <ErrorCode code="200" desc="Success - Request completed successfully" color="green" />
                <ErrorCode code="400" desc="Bad Request - Invalid request parameters" color="yellow" />
                <ErrorCode code="401" desc="Unauthorized - Missing or invalid API key" color="red" />
                <ErrorCode code="404" desc="Not Found - Resource doesn't exist" color="orange" />
                <ErrorCode code="500" desc="Server Error - Internal system failure" color="red" />
              </div>
            </section>

            {/* Auth Endpoints */}
            <section id="auth-endpoints" className="space-y-8">
              <h2 className="text-3xl font-display font-bold text-white border-b border-white/10 pb-2">Authentication Endpoints</h2>
              
              <ApiEndpoint
                method="POST"
                path="/auth/register"
                description="Register a new user account with email and password."
                requestBody={{
                  email: "user@example.com",
                  passwordHash: "hashed_password_string"
                }}
                responseBody={{
                  status: "success",
                  data: {
                    user: {
                      id: "uuid-here",
                      email: "user@example.com",
                      tier: "free"
                    }
                  },
                  timestamp: "2024-11-26T10:30:00Z"
                }}
                flutterExample={`final result = await KobnooAPI.register(
  'user@example.com',
  'password123'
);
print('User ID: \${result['data']['user']['id']}');`}
                errorCodes={[
                  { code: "AUTH_001", message: "User already exists" },
                  { code: "VALIDATION_ERROR", message: "Invalid email or password format" }
                ]}
              />

              <ApiEndpoint
                method="POST"
                path="/auth/login"
                description="Authenticate user and receive session token."
                requestBody={{
                  email: "user@example.com",
                  passwordHash: "hashed_password_string"
                }}
                responseBody={{
                  status: "success",
                  data: {
                    user: {
                      id: "uuid-here",
                      email: "user@example.com",
                      tier: "premium"
                    }
                  },
                  timestamp: "2024-11-26T10:30:00Z"
                }}
                flutterExample={`final result = await KobnooAPI.login(
  'user@example.com',
  'password123'
);
String userId = result['data']['user']['id'];`}
                errorCodes={[
                  { code: "AUTH_002", message: "Invalid credentials" }
                ]}
              />
            </section>

            {/* Server Endpoints */}
            <section id="servers-endpoints" className="space-y-8">
              <h2 className="text-3xl font-display font-bold text-white border-b border-white/10 pb-2">Server Management</h2>
              
              <ApiEndpoint
                method="GET"
                path="/servers"
                description="Retrieve list of all available VPN servers worldwide."
                responseBody={{
                  status: "success",
                  data: [
                    {
                      id: "1",
                      country: "United States",
                      city: "New York",
                      flag: "🇺🇸",
                      ipAddress: "104.22.11.1",
                      ping: 24,
                      currentLoad: 45,
                      tier: "free",
                      category: "standard",
                      status: "active",
                      capacity: 1000
                    }
                  ],
                  timestamp: "2024-11-26T10:30:00Z"
                }}
                flutterExample={`List<dynamic> servers = await KobnooAPI.getServers();
for (var server in servers) {
  print('\${server['city']}: \${server['ping']}ms');
}`}
              />

              <ApiEndpoint
                method="GET"
                path="/servers/recommended"
                description="Get the optimal server based on user tier and current load."
                queryParams={[
                  { name: "tier", type: "string", required: false, description: "User tier (free/premium)", default: "free" }
                ]}
                responseBody={{
                  status: "success",
                  data: {
                    id: "4",
                    country: "Germany",
                    city: "Frankfurt",
                    flag: "🇩🇪",
                    ipAddress: "104.22.11.4",
                    ping: 120,
                    currentLoad: 25,
                    tier: "free",
                    category: "gaming",
                    status: "active"
                  },
                  timestamp: "2024-11-26T10:30:00Z"
                }}
                flutterExample={`var server = await KobnooAPI.getRecommendedServer('premium');
print('Best server: \${server['city']}');`}
                errorCodes={[
                  { code: "NOT_FOUND", message: "No servers available" }
                ]}
              />
            </section>

            {/* Connection Endpoints */}
            <section id="connection-endpoints" className="space-y-8">
              <h2 className="text-3xl font-display font-bold text-white border-b border-white/10 pb-2">VPN Connection</h2>
              
              <ApiEndpoint
                method="POST"
                path="/connection/start"
                description="Initiate a VPN connection session to a specific server."
                requestBody={{
                  userId: "user-uuid",
                  serverId: "1"
                }}
                responseBody={{
                  status: "success",
                  data: {
                    sessionId: "session-uuid",
                    config: "wireguard_config_placeholder"
                  },
                  timestamp: "2024-11-26T10:30:00Z"
                }}
                flutterExample={`var result = await KobnooAPI.startConnection(
  userId,
  serverId
);
String sessionId = result['sessionId'];
// Use config to initialize VPN`}
                errorCodes={[
                  { code: "CONNECTION_ERROR", message: "Failed to start connection" }
                ]}
              />

              <ApiEndpoint
                method="POST"
                path="/connection/stop"
                description="Terminate an active VPN connection and log session data."
                requestBody={{
                  sessionId: "session-uuid",
                  bytesReceived: 1048576,
                  bytesSent: 524288
                }}
                responseBody={{
                  status: "success",
                  data: {
                    message: "Connection stopped"
                  },
                  timestamp: "2024-11-26T10:30:00Z"
                }}
                flutterExample={`await KobnooAPI.stopConnection(
  sessionId,
  1048576, // bytes received
  524288   // bytes sent
);`}
              />
            </section>

            {/* Subscription Endpoints */}
            <section id="subscription-endpoints" className="space-y-8">
              <h2 className="text-3xl font-display font-bold text-white border-b border-white/10 pb-2">Subscription Management</h2>
              
              <ApiEndpoint
                method="GET"
                path="/user/subscription"
                description="Retrieve current subscription details for a user."
                queryParams={[
                  { name: "userId", type: "string", required: true, description: "User ID" }
                ]}
                responseBody={{
                  status: "success",
                  data: {
                    id: "sub-uuid",
                    userId: "user-uuid",
                    plan: "premium_monthly",
                    status: "active",
                    startDate: "2024-01-01T00:00:00Z",
                    expiresAt: "2024-12-31T23:59:59Z",
                    stripeSubscriptionId: "sub_xyz123"
                  },
                  timestamp: "2024-11-26T10:30:00Z"
                }}
              />

              <ApiEndpoint
                method="POST"
                path="/user/fcm-token"
                description="Update Firebase Cloud Messaging token for push notifications."
                requestBody={{
                  userId: "user-uuid",
                  fcmToken: "fcm_token_string_from_firebase"
                }}
                responseBody={{
                  status: "success",
                  data: {
                    message: "FCM token updated successfully"
                  },
                  timestamp: "2024-11-26T10:30:00Z"
                }}
                flutterExample={`// Get FCM token from Firebase
String? fcmToken = await FirebaseMessaging.instance.getToken();

// Update it on the server
await KobnooAPI.updateFcmToken(userId, fcmToken!);`}
                errorCodes={[
                  { code: "VALIDATION_ERROR", message: "Invalid request data" }
                ]}
              />
            </section>

            {/* Settings Endpoints */}
            <section id="settings-endpoints" className="space-y-8">
              <h2 className="text-3xl font-display font-bold text-white border-b border-white/10 pb-2">Client Settings</h2>
              
              <ApiEndpoint
                method="GET"
                path="/settings/client"
                description="Retrieve all client-safe configuration keys including AdMob, Stripe, Firebase, and RevenueCat. This endpoint only returns public/publishable keys that are safe for mobile clients - never secret keys."
                responseBody={{
                  status: "success",
                  data: {
                    stripe: {
                      publishableKey: "pk_live_..."
                    },
                    admob: {
                      appIdAndroid: "ca-app-pub-...",
                      appIdIos: "ca-app-pub-...",
                      bannerUnitId: "ca-app-pub-.../banner",
                      interstitialUnitId: "ca-app-pub-.../interstitial",
                      rewardedUnitId: "ca-app-pub-.../rewarded"
                    },
                    firebase: {
                      apiKey: "AIza...",
                      authDomain: "project.firebaseapp.com",
                      projectId: "project-id",
                      storageBucket: "project.appspot.com",
                      messagingSenderId: "123456789",
                      appId: "1:123:web:abc",
                      measurementId: "G-MEASUREMENT"
                    },
                    revenuecat: {
                      apiKeyAndroid: "android_public_key",
                      apiKeyIos: "ios_public_key"
                    }
                  },
                  timestamp: "2024-11-26T10:30:00Z"
                }}
                flutterExample={`// Fetch all client settings on app launch
var settings = await KobnooAPI.getClientSettings();

// Initialize Firebase
await Firebase.initializeApp(
  options: FirebaseOptions(
    apiKey: settings['firebase']['apiKey'],
    appId: settings['firebase']['appId'],
    messagingSenderId: settings['firebase']['messagingSenderId'],
    projectId: settings['firebase']['projectId'],
  ),
);

// Initialize AdMob
MobileAds.instance.initialize();

// Initialize RevenueCat
await Purchases.setup(settings['revenuecat']['apiKeyAndroid']);`}
              />
            </section>

            {/* Admin Endpoints */}
            <section id="admin-endpoints" className="space-y-8">
              <h2 className="text-3xl font-display font-bold text-white border-b border-white/10 pb-2">Admin Settings</h2>
              
              <ApiEndpoint
                method="GET"
                path="/admin/settings/:category"
                description="Retrieve integration configuration for a specific category."
                pathParams={[
                  { name: "category", type: "string", description: "Category (stripe/admob/firebase)" }
                ]}
                responseBody={{
                  status: "success",
                  data: {
                    id: "setting-uuid",
                    category: "stripe",
                    config: {
                      publishableKey: "pk_live_...",
                      secretKey: "sk_live_..."
                    },
                    enabled: true,
                    updatedAt: "2024-11-26T10:30:00Z"
                  },
                  timestamp: "2024-11-26T10:30:00Z"
                }}
              />

              <ApiEndpoint
                method="POST"
                path="/admin/settings"
                description="Create or update integration configuration settings."
                requestBody={{
                  category: "admob",
                  config: {
                    appIdAndroid: "ca-app-pub-...",
                    appIdIos: "ca-app-pub-...",
                    bannerUnitId: "ca-app-pub-..."
                  },
                  enabled: true
                }}
                responseBody={{
                  status: "success",
                  data: {
                    id: "setting-uuid",
                    category: "admob",
                    config: {},
                    enabled: true,
                    updatedAt: "2024-11-26T10:30:00Z"
                  },
                  timestamp: "2024-11-26T10:30:00Z"
                }}
              />
            </section>

          </div>
        </main>
      </div>
    </div>
  );
}

function NavItem({ id, label, active, onClick }: any) {
  return (
    <button
      onClick={() => onClick(id)}
      className={`w-full text-left px-2 py-1.5 rounded-md text-sm transition-colors ${
        active === id 
          ? "bg-primary/10 text-primary font-medium" 
          : "text-muted-foreground hover:text-white hover:bg-white/5"
      }`}
    >
      {label}
    </button>
  );
}

function ApiEndpoint({ method, path, description, requestBody, responseBody, queryParams, pathParams, errorCodes, flutterExample }: any) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
      <div className="p-4 flex items-center gap-4 border-b border-white/10 bg-white/5">
        <Badge variant="outline" className={`
          ${method === 'GET' ? 'text-blue-400 border-blue-400/30 bg-blue-400/10' : ''}
          ${method === 'POST' ? 'text-green-400 border-green-400/30 bg-green-400/10' : ''}
          ${method === 'PUT' ? 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10' : ''}
          ${method === 'DELETE' ? 'text-red-400 border-red-400/30 bg-red-400/10' : ''}
          font-mono font-bold
        `}>
          {method}
        </Badge>
        <code className="text-sm text-white font-mono">{path}</code>
      </div>
      <div className="p-6 space-y-6">
        <p className="text-muted-foreground">{description}</p>
        
        {pathParams && (
          <div>
            <h4 className="text-sm font-bold text-white mb-3">Path Parameters</h4>
            <div className="space-y-2">
              {pathParams.map((param: any, i: number) => (
                <div key={i} className="flex gap-3 text-sm">
                  <code className="text-primary bg-primary/10 px-2 py-0.5 rounded">{param.name}</code>
                  <span className="text-muted-foreground">{param.type}</span>
                  <span className="text-muted-foreground">- {param.description}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {queryParams && (
          <div>
            <h4 className="text-sm font-bold text-white mb-3">Query Parameters</h4>
            <div className="space-y-2">
              {queryParams.map((param: any, i: number) => (
                <div key={i} className="flex gap-3 text-sm items-start">
                  <code className="text-primary bg-primary/10 px-2 py-0.5 rounded">{param.name}</code>
                  <span className="text-muted-foreground">{param.type}</span>
                  {param.required && <Badge variant="outline" className="text-[10px] h-5 text-red-400 border-red-400/30">required</Badge>}
                  <span className="text-muted-foreground flex-1">- {param.description}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {requestBody && (
          <div>
            <h4 className="text-sm font-bold text-white mb-3">Request Body</h4>
            <CodeBlock language="json" code={JSON.stringify(requestBody, null, 2)} />
          </div>
        )}

        <div>
          <h4 className="text-sm font-bold text-white mb-3">Response (200 OK)</h4>
          <CodeBlock language="json" code={JSON.stringify(responseBody, null, 2)} />
        </div>

        {flutterExample && (
          <div>
            <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <span>Flutter Example</span>
              <Badge variant="outline" className="text-[10px] bg-blue-500/10 text-blue-400 border-blue-400/30">Dart</Badge>
            </h4>
            <CodeBlock language="dart" code={flutterExample} />
          </div>
        )}

        {errorCodes && errorCodes.length > 0 && (
          <div>
            <h4 className="text-sm font-bold text-white mb-3">Error Codes</h4>
            <div className="space-y-2">
              {errorCodes.map((error: any, i: number) => (
                <div key={i} className="flex gap-3 text-sm items-center">
                  <code className="text-red-400 bg-red-400/10 px-2 py-0.5 rounded font-mono">{error.code}</code>
                  <span className="text-muted-foreground">{error.message}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ErrorCode({ code, desc, color }: { code: string; desc: string; color: 'green' | 'yellow' | 'red' | 'orange' }) {
  const colorMap: Record<string, string> = {
    green: 'text-green-400 border-green-400/30 bg-green-400/10',
    yellow: 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10',
    red: 'text-red-400 border-red-400/30 bg-red-400/10',
    orange: 'text-orange-400 border-orange-400/30 bg-orange-400/10'
  };
  const colorClass = colorMap[color] || colorMap.green;

  return (
    <div className={`border rounded-lg p-3 ${colorClass}`}>
      <div className="font-mono font-bold mb-1">{code}</div>
      <div className="text-sm opacity-90">{desc}</div>
    </div>
  );
}

function CodeBlock({ language, code }: any) {
  const [copied, setCopied] = React.useState(false);
  
  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group rounded-xl overflow-hidden border border-white/10 bg-[#0d1117]">
      <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <Button variant="ghost" size="sm" onClick={copy} className="h-8 w-8 p-0 text-muted-foreground hover:text-white">
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        </Button>
      </div>
      <pre className="p-4 overflow-x-auto text-sm font-mono text-white/90">
        <code>{code}</code>
      </pre>
    </div>
  );
}
