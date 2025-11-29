# Kòbnoo VPN API Documentation

## Overview

Kòbnoo VPN provides a RESTful API for mobile app integration and admin management. All endpoints follow a consistent response format.

**Base URL**: `https://your-domain.com/api/v1`

## Response Format

All API responses follow this structure:

```json
{
  "status": "success" | "error",
  "data": { ... },           // Present on success
  "error": {                 // Present on error
    "code": "ERROR_CODE",
    "message": "Human readable message"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Error Codes

| Code | Description |
|------|-------------|
| AUTH_001 | User already exists / Email already in use |
| AUTH_002 | Invalid credentials / Incorrect password |
| AUTH_003 | Google/Apple ID already linked to another account |
| AUTH_004 | User not found |
| AUTH_005 | Password change not allowed for social login users |
| VALIDATION_ERROR | Invalid request data |
| NOT_FOUND | Resource not found |
| SERVER_ERROR | Internal server error |
| CONNECTION_ERROR | VPN connection failed |
| CONFIG_ERROR | Service not configured |
| UPLOAD_ERROR | File upload failed |
| DELETE_ERROR | Delete operation failed |
| NOTIFICATION_ERROR | Push notification failed |
| SUBSCRIPTION_001 | No active subscription found |

---

## Authentication Endpoints

### Register User

Create a new user account.

```
POST /api/v1/auth/register
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "passwordHash": "user_password"
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "tier": "free"
    }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### User Login

Authenticate an existing user.

```
POST /api/v1/auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "passwordHash": "user_password"
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "John Doe",
      "avatarUrl": "https://example.com/avatar.jpg",
      "tier": "free",
      "authProvider": "email"
    }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Google Login

Authenticate user via Google. The mobile app handles Google Sign-In and sends the verified user data.

```
POST /api/v1/auth/google
```

**Request Body:**
```json
{
  "googleId": "google-user-id-from-sdk",
  "email": "user@gmail.com",
  "name": "John Doe",
  "avatarUrl": "https://lh3.googleusercontent.com/..."
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@gmail.com",
      "name": "John Doe",
      "avatarUrl": "https://lh3.googleusercontent.com/...",
      "tier": "free",
      "authProvider": "google"
    },
    "isNewUser": true
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

**Note:** The mobile client should verify the Google ID token using Firebase Auth or Google Sign-In SDK before sending to this endpoint.

---

### Apple Login

Authenticate user via Apple. The mobile app handles Apple Sign-In and sends the verified user data.

```
POST /api/v1/auth/apple
```

**Request Body:**
```json
{
  "appleId": "apple-user-id-from-sdk",
  "email": "user@privaterelay.appleid.com",
  "name": "John Doe"
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@privaterelay.appleid.com",
      "name": "John Doe",
      "tier": "free",
      "authProvider": "apple"
    },
    "isNewUser": true
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

**Note:** Apple only provides user's name on first sign-in. The mobile client should cache and send the name on subsequent logins.

---

### Admin Login

Authenticate an admin user.

```
POST /api/v1/admin/login
```

**Request Body:**
```json
{
  "email": "admin@kobnoo.com",
  "password": "Admin@123"
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "admin": {
      "id": "uuid",
      "email": "admin@kobnoo.com",
      "name": "Super Admin",
      "role": "super_admin"
    }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## Server Endpoints

### Get All Servers

Retrieve list of all VPN servers.

```
GET /api/v1/servers
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": [
    {
      "id": "1",
      "country": "United States",
      "city": "New York",
      "flag": "🇺🇸",
      "ipAddress": "104.22.11.1",
      "ping": 24,
      "currentLoad": 45,
      "tier": "free",
      "category": "standard",
      "status": "active",
      "capacity": 1000
    }
  ],
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Get Recommended Server

Get the best server based on user tier.

```
GET /api/v1/servers/recommended?tier=free
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| tier | string | "free" | User subscription tier (free/premium) |

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "id": "1",
    "country": "United States",
    "city": "New York",
    "flag": "🇺🇸",
    "ipAddress": "104.22.11.1",
    "ping": 24,
    "currentLoad": 45,
    "tier": "free",
    "category": "standard",
    "status": "active"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Get Server Status

Get real-time status of a specific server.

```
GET /api/v1/servers/:id/status
```

**URL Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | string | Server ID |

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "status": "active",
    "load": 45
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## Connection Endpoints

### Start VPN Connection

Initiate a VPN connection session.

```
POST /api/v1/connection/start
```

**Request Body:**
```json
{
  "userId": "user-uuid",
  "serverId": "1"
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "sessionId": "session-uuid",
    "config": "wireguard_config_placeholder"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Stop VPN Connection

End an active VPN connection.

```
POST /api/v1/connection/stop
```

**Request Body:**
```json
{
  "sessionId": "session-uuid",
  "bytesReceived": 1024000,
  "bytesSent": 512000
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "message": "Connection stopped"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Get Connection Status

Check if user has an active connection.

```
GET /api/v1/connection/status?userId=user-uuid
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| userId | string | User ID |

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "connected": true,
    "sessionId": "session-uuid"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## User Endpoints

### Update User Profile

Update user's profile information. All profile fields are optional - only provided fields will be updated.

```
PUT /api/v1/user/profile
```

**Request Body:**
```json
{
  "userId": "user-uuid",
  "name": "New Name",
  "email": "newemail@example.com",
  "avatarUrl": "https://example.com/new-avatar.jpg"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| userId | string | Yes | User ID |
| name | string | No | Display name |
| email | string | No | Email address (must be unique) |
| avatarUrl | string | No | Avatar image URL |

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "user": {
      "id": "uuid",
      "email": "newemail@example.com",
      "name": "New Name",
      "avatarUrl": "https://example.com/new-avatar.jpg",
      "tier": "free"
    }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

**Error Responses:**
- `AUTH_004`: User not found
- `AUTH_001`: Email already in use by another account

---

### Change User Password

Change password for email-authenticated users only. Social login users (Google/Apple) cannot change passwords.

```
PUT /api/v1/user/password
```

**Request Body:**
```json
{
  "userId": "user-uuid",
  "currentPassword": "current_password",
  "newPassword": "new_secure_password"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| userId | string | Yes | User ID |
| currentPassword | string | Yes | Current password for verification |
| newPassword | string | Yes | New password (min 6 characters) |

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "message": "Password updated successfully"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

**Error Responses:**
- `AUTH_004`: User not found
- `AUTH_005`: Password change not allowed for social login users (Google/Apple accounts)
- `AUTH_002`: Current password is incorrect
- `VALIDATION_ERROR`: Missing required fields or invalid data

---

### Cancel Subscription

Cancel user's active subscription.

```
POST /api/v1/user/subscription/cancel
```

**Request Body:**
```json
{
  "userId": "user-uuid"
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "message": "Subscription cancelled successfully"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

**Error Responses:**
- `AUTH_004`: User not found
- `SUBSCRIPTION_001`: No active subscription found
- `VALIDATION_ERROR`: Missing userId

---

### Delete User Account

Permanently delete user account and all associated data. This action cannot be undone.

```
DELETE /api/v1/user/account
```

**Request Body:**
```json
{
  "userId": "user-uuid",
  "password": "user_password"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| userId | string | Yes | User ID |
| password | string | Conditional | Required for email-authenticated users. Social login users (Google/Apple) can omit this field. |

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "message": "Account deleted successfully"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

**Error Responses:**
- `AUTH_004`: User not found
- `AUTH_002`: Password is incorrect (for email users)
- `DELETE_ERROR`: Failed to delete account
- `VALIDATION_ERROR`: Missing userId

---

### Get User Subscription

Get the user's current subscription.

```
GET /api/v1/user/subscription?userId=user-uuid
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| userId | string | User ID |

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "id": "sub-uuid",
    "userId": "user-uuid",
    "plan": "premium_monthly",
    "status": "active",
    "startDate": "2024-01-01T00:00:00.000Z",
    "endDate": "2024-02-01T00:00:00.000Z"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Update FCM Token

Register device for push notifications.

```
POST /api/v1/user/fcm-token
```

**Request Body:**
```json
{
  "userId": "user-uuid",
  "fcmToken": "firebase-cloud-messaging-token"
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "message": "FCM token updated successfully"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Get User Notifications

Retrieve user's notifications.

```
GET /api/v1/user/notifications?userId=user-uuid
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| userId | string | User ID |

**Success Response (200):**
```json
{
  "status": "success",
  "data": [
    {
      "id": "notif-uuid",
      "title": "Welcome!",
      "body": "Thanks for joining Kòbnoo VPN",
      "type": "general",
      "read": false,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Mark Notifications Read

Mark notification(s) as read.

```
POST /api/v1/user/notifications/read
```

**Request Body:**
```json
{
  "userId": "user-uuid",
  "notificationId": "notif-uuid",
  "markAll": false
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "message": "Notification(s) marked as read"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## Settings Endpoints

### Get Client Settings (Public)

Retrieve app configuration settings (public keys only).

```
GET /api/v1/settings/client
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "admob": {
      "androidAppId": "ca-app-pub-xxx",
      "iosAppId": "ca-app-pub-xxx",
      "bannerAdUnitId": "ca-app-pub-xxx/xxx"
    },
    "revenuecat": {
      "publicKey": "pk_xxx"
    }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Get Branding Settings (Public)

Retrieve app branding and landing page content.

```
GET /api/v1/settings/branding
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "id": "uuid",
    "appName": "Kòbnoo",
    "logoUrl": "/uploads/logo-xxx.png",
    "tagline": "Secure Your Digital Life",
    "heroTitle": "Ultimate Privacy Protection",
    "heroSubtitle": "Experience lightning-fast encryption",
    "heroBadge": "Trusted by 2M+ Users",
    "heroCtaPrimary": "Get Protected Now",
    "heroCtaSecondary": "View Plans",
    "features": [
      {
        "title": "Military-Grade Encryption",
        "description": "AES-256 encryption protects all your data",
        "icon": "Shield"
      }
    ],
    "stats": [
      { "value": "2M+", "label": "Active Users" }
    ],
    "pricingPlans": [
      {
        "name": "Free",
        "price": "$0",
        "period": "/month",
        "features": ["5GB/month bandwidth"],
        "popular": false
      }
    ],
    "testimonials": [
      {
        "name": "Alex Chen",
        "role": "Developer",
        "content": "Amazing VPN service!",
        "rating": 5
      }
    ],
    "footerText": "Secure browsing for everyone."
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## Admin Endpoints

### Get Admin Settings

Retrieve admin configuration by category.

```
GET /api/v1/admin/settings/:category
```

**URL Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| category | string | Settings category (firebase, stripe, admob, revenuecat) |

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "id": "uuid",
    "category": "firebase",
    "config": {
      "serverKey": "xxx",
      "projectId": "project-id"
    }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Update Admin Settings

Update admin configuration settings.

```
POST /api/v1/admin/settings
```

**Request Body:**
```json
{
  "category": "firebase",
  "config": {
    "serverKey": "new-server-key",
    "projectId": "project-id"
  }
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "id": "uuid",
    "category": "firebase",
    "config": { ... }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Update Branding

Update app branding and landing page content.

```
PUT /api/v1/admin/branding
```

**Request Body:**
```json
{
  "appName": "New App Name",
  "heroTitle": "New Hero Title",
  "features": [
    {
      "title": "Feature 1",
      "description": "Description",
      "icon": "Shield"
    }
  ]
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": { ... },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Upload Logo

Upload app logo image.

```
POST /api/v1/admin/upload-logo
Content-Type: multipart/form-data
```

**Form Data:**
| Field | Type | Description |
|-------|------|-------------|
| logo | File | Image file (JPEG, PNG, GIF, WebP, SVG). Max 5MB |

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "logoUrl": "/uploads/logo-1234567890.png"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Delete Logo

Remove the current logo.

```
DELETE /api/v1/admin/logo
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "message": "Logo deleted"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Send Push Notification

Send push notification via Firebase FCM.

```
POST /api/v1/admin/push-notification
```

**Request Body:**
```json
{
  "title": "Notification Title",
  "body": "Notification message body",
  "userId": "user-uuid",
  "topic": "all",
  "type": "general"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| title | string | Yes | Notification title |
| body | string | Yes | Notification body |
| userId | string | No | Target specific user |
| topic | string | No | FCM topic (default: "all") |
| type | string | No | Notification type (default: "general") |

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "message": "Push notification sent and stored",
    "fcmResponse": { ... }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Get Users with FCM Tokens

Retrieve users registered for push notifications.

```
GET /api/v1/admin/users-with-fcm
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": [
    {
      "id": "user-uuid",
      "email": "user@example.com",
      "fcmToken": "firebase-token"
    }
  ],
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## Analytics Endpoints

### Get Analytics Overview

Get high-level metrics summary.

```
GET /api/v1/admin/analytics/overview
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "totalUsers": 1250,
    "premiumUsers": 320,
    "freeUsers": 930,
    "activeSessions": 45,
    "totalSessions": 15000,
    "activeServers": 8,
    "totalServers": 8,
    "totalBandwidth": {
      "received": 1073741824,
      "sent": 536870912
    }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Get User Growth

Get user registration trends over time.

```
GET /api/v1/admin/analytics/user-growth?days=30
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| days | number | 30 | Number of days to retrieve |

**Success Response (200):**
```json
{
  "status": "success",
  "data": [
    {
      "date": "2024-01-01",
      "users": 50,
      "premium": 10
    }
  ],
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Get Session Stats

Get VPN session statistics over time.

```
GET /api/v1/admin/analytics/sessions?days=30
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| days | number | 30 | Number of days to retrieve |

**Success Response (200):**
```json
{
  "status": "success",
  "data": [
    {
      "date": "2024-01-01",
      "sessions": 120,
      "avgDuration": 1800,
      "totalBandwidth": 1073741824
    }
  ],
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Get Server Usage

Get current server load and usage statistics.

```
GET /api/v1/admin/analytics/server-usage
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": [
    {
      "id": "1",
      "country": "United States",
      "city": "New York",
      "load": 45,
      "sessions": 120,
      "bandwidth": 1073741824
    }
  ],
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Get Subscription Stats

Get subscription breakdown by plan.

```
GET /api/v1/admin/analytics/subscriptions
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": [
    {
      "plan": "premium_monthly",
      "count": 150,
      "revenue": 1498.50
    },
    {
      "plan": "premium_yearly",
      "count": 80,
      "revenue": 7199.20
    }
  ],
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Get Geographic Distribution

Get user distribution by country.

```
GET /api/v1/admin/analytics/geographic
```

**Success Response (200):**
```json
{
  "status": "success",
  "data": [
    {
      "country": "United States",
      "users": 450,
      "percentage": 36
    },
    {
      "country": "United Kingdom",
      "users": 180,
      "percentage": 14.4
    }
  ],
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Get Recent Activity

Get recent system events and user activity.

```
GET /api/v1/admin/analytics/activity?limit=10
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| limit | number | 20 | Maximum events to retrieve |

**Success Response (200):**
```json
{
  "status": "success",
  "data": [
    {
      "type": "user_registered",
      "description": "New user registered: user@example.com",
      "timestamp": "2024-01-01T00:00:00.000Z"
    },
    {
      "type": "session_started",
      "description": "VPN session started on New York server",
      "timestamp": "2024-01-01T00:00:00.000Z"
    }
  ],
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## Default Credentials

For development and testing:

**Admin Login:**
- Email: `admin@kobnoo.com`
- Password: `Admin@123`

---

## Rate Limiting

API rate limits are not currently enforced but recommended client-side implementation:
- Authentication endpoints: 5 requests/minute
- General endpoints: 60 requests/minute
- Analytics endpoints: 30 requests/minute

---

## Changelog

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2024-01 | Initial API release |
| 1.1.0 | 2024-01 | Added analytics endpoints |
| 1.2.0 | 2024-01 | Added push notification support |
| 1.3.0 | 2024-01 | Added logo upload and branding customization |
| 1.4.0 | 2024-11 | Added mobile app APIs: Google/Apple login, profile management, password change, subscription cancel, account deletion |
