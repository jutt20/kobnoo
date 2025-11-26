# Kòbnoo VPN - Flutter Integration Guide

Complete guide for integrating Kòbnoo VPN API into your Flutter mobile application.

---

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [API Service Setup](#api-service-setup)
4. [Authentication](#authentication)
5. [Server Management](#server-management)
6. [VPN Connection](#vpn-connection)
7. [Third-Party Integrations](#third-party-integrations)
8. [Push Notifications](#push-notifications)
9. [Best Practices](#best-practices)

---

## Prerequisites

Before you begin, ensure you have:
- Flutter SDK 3.0 or higher
- Dart 3.0 or higher
- Android Studio / Xcode for mobile development
- Kòbnoo API access credentials

---

## Installation

### Step 1: Add Dependencies

Add the following packages to your `pubspec.yaml`:

```yaml
dependencies:
  flutter:
    sdk: flutter
  
  # HTTP client
  http: ^1.1.0
  
  # Local storage
  shared_preferences: ^2.2.2
  flutter_secure_storage: ^9.0.0
  
  # Firebase (for push notifications)
  firebase_core: ^2.24.0
  firebase_messaging: ^14.7.0
  
  # Google AdMob
  google_mobile_ads: ^4.0.0
  
  # In-app purchases (RevenueCat)
  purchases_flutter: ^6.0.0
  
  # Stripe payments
  flutter_stripe: ^10.0.0
```

### Step 2: Install Packages

```bash
flutter pub get
```

---

## API Service Setup

### Create API Service Class

Create a new file: `lib/services/kobnoo_api.dart`

```dart
import 'dart:convert';
import 'package:http/http.dart' as http;

class KobnooAPI {
  static const String baseUrl = 'https://api.kobnoo.com/api/v1';
  
  // ============================================
  // AUTHENTICATION
  // ============================================
  
  /// Register a new user account
  static Future<Map<String, dynamic>> register(String email, String password) async {
    final response = await http.post(
      Uri.parse('$baseUrl/auth/register'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'email': email,
        'passwordHash': password, // Hash this in production with bcrypt
      }),
    );
    
    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      return data['data'];
    } else {
      final error = jsonDecode(response.body);
      throw Exception(error['error']['message']);
    }
  }
  
  /// Login existing user
  static Future<Map<String, dynamic>> login(String email, String password) async {
    final response = await http.post(
      Uri.parse('$baseUrl/auth/login'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'email': email,
        'passwordHash': password,
      }),
    );
    
    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      return data['data'];
    } else {
      final error = jsonDecode(response.body);
      throw Exception(error['error']['message']);
    }
  }
  
  // ============================================
  // SERVER MANAGEMENT
  // ============================================
  
  /// Get all available VPN servers
  static Future<List<dynamic>> getServers() async {
    final response = await http.get(
      Uri.parse('$baseUrl/servers'),
      headers: {'Content-Type': 'application/json'},
    );
    
    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      return data['data'] as List;
    } else {
      throw Exception('Failed to fetch servers');
    }
  }
  
  /// Get recommended server based on user tier
  static Future<Map<String, dynamic>> getRecommendedServer(String tier) async {
    final response = await http.get(
      Uri.parse('$baseUrl/servers/recommended?tier=$tier'),
      headers: {'Content-Type': 'application/json'},
    );
    
    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      return data['data'];
    } else {
      throw Exception('Failed to get recommended server');
    }
  }
  
  /// Get server status and load
  static Future<Map<String, dynamic>> getServerStatus(String serverId) async {
    final response = await http.get(
      Uri.parse('$baseUrl/servers/$serverId/status'),
      headers: {'Content-Type': 'application/json'},
    );
    
    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      return data['data'];
    } else {
      throw Exception('Failed to get server status');
    }
  }
  
  // ============================================
  // VPN CONNECTION
  // ============================================
  
  /// Start VPN connection to a server
  static Future<Map<String, dynamic>> startConnection(String userId, String serverId) async {
    final response = await http.post(
      Uri.parse('$baseUrl/connection/start'),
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
  
  /// Stop active VPN connection
  static Future<void> stopConnection(
    String sessionId, 
    int bytesReceived, 
    int bytesSent
  ) async {
    final response = await http.post(
      Uri.parse('$baseUrl/connection/stop'),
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
  
  /// Check if user has active connection
  static Future<Map<String, dynamic>> getConnectionStatus(String userId) async {
    final response = await http.get(
      Uri.parse('$baseUrl/connection/status?userId=$userId'),
      headers: {'Content-Type': 'application/json'},
    );
    
    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      return data['data'];
    } else {
      throw Exception('Failed to get connection status');
    }
  }
  
  // ============================================
  // USER MANAGEMENT
  // ============================================
  
  /// Update FCM token for push notifications
  static Future<void> updateFcmToken(String userId, String fcmToken) async {
    final response = await http.post(
      Uri.parse('$baseUrl/user/fcm-token'),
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
  
  /// Get user subscription details
  static Future<Map<String, dynamic>> getUserSubscription(String userId) async {
    final response = await http.get(
      Uri.parse('$baseUrl/user/subscription?userId=$userId'),
      headers: {'Content-Type': 'application/json'},
    );
    
    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      return data['data'];
    } else {
      throw Exception('Failed to get subscription');
    }
  }
  
  // ============================================
  // SETTINGS & CONFIGURATION
  // ============================================
  
  /// Get all client settings (AdMob, Firebase, Stripe, RevenueCat)
  static Future<Map<String, dynamic>> getClientSettings() async {
    final response = await http.get(
      Uri.parse('$baseUrl/settings/client'),
      headers: {'Content-Type': 'application/json'},
    );
    
    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      return data['data'];
    } else {
      throw Exception('Failed to fetch client settings');
    }
  }
}
```

---

## Authentication

### Login Screen Example

```dart
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'services/kobnoo_api.dart';

class LoginScreen extends StatefulWidget {
  @override
  _LoginScreenState createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  bool _isLoading = false;

  Future<void> _handleLogin() async {
    setState(() => _isLoading = true);
    
    try {
      final result = await KobnooAPI.login(
        _emailController.text,
        _passwordController.text,
      );
      
      // Save user data locally
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('userId', result['user']['id']);
      await prefs.setString('userEmail', result['user']['email']);
      await prefs.setString('userTier', result['user']['tier']);
      
      // Navigate to home
      Navigator.pushReplacementNamed(context, '/home');
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Login failed: $e')),
      );
    } finally {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Login')),
      body: Padding(
        padding: EdgeInsets.all(16),
        child: Column(
          children: [
            TextField(
              controller: _emailController,
              decoration: InputDecoration(labelText: 'Email'),
            ),
            TextField(
              controller: _passwordController,
              decoration: InputDecoration(labelText: 'Password'),
              obscureText: true,
            ),
            SizedBox(height: 20),
            _isLoading
                ? CircularProgressIndicator()
                : ElevatedButton(
                    onPressed: _handleLogin,
                    child: Text('Login'),
                  ),
          ],
        ),
      ),
    );
  }
}
```

---

## Server Management

### Server List Screen

```dart
import 'package:flutter/material.dart';
import 'services/kobnoo_api.dart';

class ServerListScreen extends StatefulWidget {
  @override
  _ServerListScreenState createState() => _ServerListScreenState();
}

class _ServerListScreenState extends State<ServerListScreen> {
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
      setState(() => isLoading = false);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Failed to load servers: $e')),
      );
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
          leading: Text(
            server['flag'],
            style: TextStyle(fontSize: 32),
          ),
          title: Text('${server['city']}, ${server['country']}'),
          subtitle: Text(
            'Load: ${server['currentLoad']}% • Ping: ${server['ping']}ms',
          ),
          trailing: server['tier'] == 'premium'
              ? Icon(Icons.star, color: Colors.amber)
              : null,
          onTap: () {
            // Connect to this server
            Navigator.pop(context, server);
          },
        );
      },
    );
  }
}
```

---

## VPN Connection

### Connection Manager

```dart
import 'package:shared_preferences/shared_preferences.dart';
import 'services/kobnoo_api.dart';

class VPNConnectionManager {
  static String? _sessionId;
  static bool _isConnected = false;
  
  /// Connect to VPN server
  static Future<bool> connect(String serverId) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final userId = prefs.getString('userId');
      
      if (userId == null) {
        throw Exception('User not logged in');
      }
      
      final result = await KobnooAPI.startConnection(userId, serverId);
      _sessionId = result['sessionId'];
      _isConnected = true;
      
      // Save session info
      await prefs.setString('sessionId', _sessionId!);
      await prefs.setString('connectedServerId', serverId);
      
      return true;
    } catch (e) {
      print('Connection failed: $e');
      return false;
    }
  }
  
  /// Disconnect from VPN
  static Future<bool> disconnect(int bytesReceived, int bytesSent) async {
    try {
      if (_sessionId == null) return false;
      
      await KobnooAPI.stopConnection(_sessionId!, bytesReceived, bytesSent);
      
      // Clear session
      _sessionId = null;
      _isConnected = false;
      
      final prefs = await SharedPreferences.getInstance();
      await prefs.remove('sessionId');
      await prefs.remove('connectedServerId');
      
      return true;
    } catch (e) {
      print('Disconnect failed: $e');
      return false;
    }
  }
  
  /// Check connection status
  static bool get isConnected => _isConnected;
}
```

---

## Third-Party Integrations

### Initialize All Services on App Startup

Create `lib/services/app_initialization.dart`:

```dart
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:google_mobile_ads/google_mobile_ads.dart';
import 'package:purchases_flutter/purchases_flutter.dart';
import 'package:flutter_stripe/flutter_stripe.dart';
import 'kobnoo_api.dart';

class AppInitialization {
  static Future<void> initialize() async {
    // Fetch client settings from API
    final settings = await KobnooAPI.getClientSettings();
    
    // Initialize Firebase
    if (settings['firebase'] != null) {
      await Firebase.initializeApp(
        options: FirebaseOptions(
          apiKey: settings['firebase']['apiKey'],
          appId: settings['firebase']['appId'],
          messagingSenderId: settings['firebase']['messagingSenderId'],
          projectId: settings['firebase']['projectId'],
          storageBucket: settings['firebase']['storageBucket'],
        ),
      );
    }
    
    // Initialize AdMob
    if (settings['admob'] != null) {
      await MobileAds.instance.initialize();
    }
    
    // Initialize RevenueCat
    if (settings['revenuecat'] != null) {
      await Purchases.setup(
        settings['revenuecat']['apiKeyAndroid'], // Use platform-specific key
      );
    }
    
    // Initialize Stripe
    if (settings['stripe'] != null) {
      Stripe.publishableKey = settings['stripe']['publishableKey'];
      await Stripe.instance.applySettings();
    }
  }
}
```

### Use in main.dart

```dart
import 'package:flutter/material.dart';
import 'services/app_initialization.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  // Initialize all third-party services
  await AppInitialization.initialize();
  
  runApp(MyApp());
}

class MyApp extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Kòbnoo VPN',
      home: HomeScreen(),
    );
  }
}
```

---

## Push Notifications

### Setup FCM Token

```dart
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'services/kobnoo_api.dart';

class NotificationService {
  static Future<void> setupPushNotifications() async {
    final messaging = FirebaseMessaging.instance;
    
    // Request permission
    await messaging.requestPermission(
      alert: true,
      badge: true,
      sound: true,
    );
    
    // Get FCM token
    final fcmToken = await messaging.getToken();
    
    if (fcmToken != null) {
      // Save to server
      final prefs = await SharedPreferences.getInstance();
      final userId = prefs.getString('userId');
      
      if (userId != null) {
        await KobnooAPI.updateFcmToken(userId, fcmToken);
      }
    }
    
    // Listen for token refresh
    messaging.onTokenRefresh.listen((newToken) async {
      final prefs = await SharedPreferences.getInstance();
      final userId = prefs.getString('userId');
      
      if (userId != null) {
        await KobnooAPI.updateFcmToken(userId, newToken);
      }
    });
  }
}
```

---

## Best Practices

### 1. **Security**

```dart
// NEVER store passwords in plain text
// Use bcrypt or similar hashing before sending to API
import 'package:bcrypt/bcrypt.dart';

String hashPassword(String password) {
  return BCrypt.hashpw(password, BCrypt.gensalt());
}
```

### 2. **Error Handling**

```dart
try {
  final servers = await KobnooAPI.getServers();
  // Handle success
} on SocketException {
  // No internet connection
  showDialog(context, 'No internet connection');
} catch (e) {
  // Other errors
  showDialog(context, 'An error occurred: $e');
}
```

### 3. **Loading States**

```dart
class DataProvider with ChangeNotifier {
  bool _isLoading = false;
  bool get isLoading => _isLoading;
  
  Future<void> fetchData() async {
    _isLoading = true;
    notifyListeners();
    
    try {
      // Fetch data
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }
}
```

### 4. **Secure Storage**

```dart
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

final storage = FlutterSecureStorage();

// Store sensitive data
await storage.write(key: 'userId', value: userId);

// Read sensitive data
final userId = await storage.read(key: 'userId');
```

---

## Complete Integration Checklist

- [ ] Add all dependencies to `pubspec.yaml`
- [ ] Create API service class (`kobnoo_api.dart`)
- [ ] Implement authentication screens (login/register)
- [ ] Build server selection UI
- [ ] Implement VPN connection manager
- [ ] Initialize Firebase on app startup
- [ ] Setup AdMob ads
- [ ] Configure RevenueCat for in-app purchases
- [ ] Initialize Stripe for payments
- [ ] Implement push notifications with FCM
- [ ] Add error handling throughout the app
- [ ] Test on both Android and iOS devices
- [ ] Implement proper state management (Provider/Riverpod/Bloc)
- [ ] Add loading indicators for all async operations
- [ ] Store user session securely

---

## Support

For API issues or questions:
- **API Documentation:** https://api.kobnoo.com/docs
- **Base URL:** https://api.kobnoo.com/api/v1
- **Support Email:** support@kobnoo.com

---

**Last Updated:** November 26, 2024  
**API Version:** v1.0.0
