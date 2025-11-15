# 🔥 Firebase Cloud Messaging (FCM) Integration Guide

This guide covers implementing push notifications in the UniClub system.

## 1. Firebase Setup

### Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter project name: `UniClub`
4. Enable Google Analytics (optional)
5. Create project

### Add Android App

1. In Project Overview, click Android icon
2. Enter package name: `alaotach.uniclub` (or your package)
3. Enter app nickname: `UniClub Android`
4. Download `google-services.json`
5. Place in `app/` directory

### Add Server Key

1. Go to Project Settings → Cloud Messaging
2. Copy **Server Key** (for backend)
3. Copy **Sender ID**

---

## 2. Android App Configuration

### Update `build.gradle.kts` (Project level)

```kotlin
plugins {
    id("com.android.application") version "8.2.0" apply false
    id("org.jetbrains.kotlin.android") version "1.9.20" apply false
    id("com.google.dagger.hilt.android") version "2.48" apply false
    id("com.google.gms.google-services") version "4.4.0" apply false  // Add this
}
```

### Update `build.gradle.kts` (App level)

```kotlin
plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("com.google.dagger.hilt.android")
    id("kotlin-kapt")
    id("kotlinx-serialization")
    id("com.google.gms.google-services")  // Add this
}

dependencies {
    // Existing dependencies...
    
    // Firebase
    implementation(platform("com.google.firebase:firebase-bom:32.7.0"))
    implementation("com.google.firebase:firebase-messaging-ktx")
    implementation("com.google.firebase:firebase-analytics-ktx")
}
```

---

## 3. Android Implementation

### Create FCM Service

**File**: `/app/src/main/java/alaotach/uniclub/fcm/UniClubFirebaseMessagingService.kt`

```kotlin
package alaotach.uniclub.fcm

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage
import alaotach.uniclub.MainActivity
import alaotach.uniclub.R
import alaotach.uniclub.data.repository.UniClubRepository
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import javax.inject.Inject

@AndroidEntryPoint
class UniClubFirebaseMessagingService : FirebaseMessagingService() {

    @Inject
    lateinit var repository: UniClubRepository

    override fun onNewToken(token: String) {
        super.onNewToken(token)
        
        // Send token to backend
        CoroutineScope(Dispatchers.IO).launch {
            repository.updateFcmToken(token)
        }
    }

    override fun onMessageReceived(message: RemoteMessage) {
        super.onMessageReceived(message)

        message.notification?.let {
            showNotification(
                title = it.title ?: "UniClub",
                body = it.body ?: "",
                data = message.data
            )
        }
    }

    private fun showNotification(title: String, body: String, data: Map<String, String>) {
        val channelId = "uniclub_notifications"
        val channelName = "UniClub Notifications"

        val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

        // Create notification channel for Android O+
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                channelId,
                channelName,
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Notifications for club events and announcements"
                enableVibration(true)
            }
            notificationManager.createNotificationChannel(channel)
        }

        // Create intent for notification tap
        val intent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
            // Add deep link data
            data.forEach { (key, value) ->
                putExtra(key, value)
            }
        }

        val pendingIntent = PendingIntent.getActivity(
            this,
            0,
            intent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        // Build notification
        val notification = NotificationCompat.Builder(this, channelId)
            .setContentTitle(title)
            .setContentText(body)
            .setSmallIcon(R.drawable.ic_launcher_foreground)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .build()

        notificationManager.notify(System.currentTimeMillis().toInt(), notification)
    }
}
```

### Update AndroidManifest.xml

Add inside `<application>` tag:

```xml
<!-- Firebase Messaging Service -->
<service
    android:name=".fcm.UniClubFirebaseMessagingService"
    android:exported="false">
    <intent-filter>
        <action android:name="com.google.firebase.MESSAGING_EVENT" />
    </intent-filter>
</service>

<!-- Notification permission (Android 13+) -->
<uses-permission android:name="android.permission.POST_NOTIFICATIONS"/>
```

### Add Repository Method

**File**: `/app/src/main/java/alaotach/uniclub/data/repository/UniClubRepository.kt`

```kotlin
suspend fun updateFcmToken(token: String): Result<Unit> = withContext(Dispatchers.IO) {
    try {
        apiService.updateFcmToken(mapOf("token" to token))
        Result.success(Unit)
    } catch (e: Exception) {
        Result.failure(e)
    }
}
```

### Add API Method

**File**: `/app/src/main/java/alaotach/uniclub/data/remote/ApiService.kt`

```kotlin
@POST("auth/fcm-token")
suspend fun updateFcmToken(@Body request: Map<String, String>)
```

### Request Permission (Android 13+)

**File**: `/app/src/main/java/alaotach/uniclub/ui/home/HomeScreen.kt`

```kotlin
import android.Manifest
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts

@Composable
fun HomeScreen(...) {
    // Request notification permission
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        val notificationPermissionLauncher = rememberLauncherForActivityResult(
            contract = ActivityResultContracts.RequestPermission()
        ) { isGranted ->
            // Handle permission result
        }

        LaunchedEffect(Unit) {
            notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
        }
    }
    
    // ... rest of screen
}
```

---

## 4. Backend Implementation

### Install Firebase Admin SDK

```bash
cd backend
npm install firebase-admin
```

### Initialize Firebase

**File**: `/backend/src/config/firebase.js`

```javascript
const admin = require('firebase-admin');

// Download service account key from Firebase Console
const serviceAccount = require('../firebase-service-account.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const messaging = admin.messaging();

module.exports = { messaging };
```

### Update Database Schema

Add to `push_tokens` table (already exists in schema.sql):

```sql
-- Already implemented in schema.sql
CREATE TABLE push_tokens (
    token_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    device_token TEXT NOT NULL,
    device_type VARCHAR(20) DEFAULT 'android',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, device_token)
);
```

### Create Notification Controller

**File**: `/backend/src/controllers/notificationController.js`

```javascript
const { messaging } = require('../config/firebase');
const { supabase } = require('../config/database');

exports.sendNotification = async (userId, title, body, data = {}) => {
    try {
        // Get user's FCM tokens
        const { data: tokens } = await supabase
            .from('push_tokens')
            .select('device_token')
            .eq('user_id', userId);

        if (!tokens || tokens.length === 0) {
            return { success: false, message: 'No FCM tokens found' };
        }

        // Send to all user devices
        const messages = tokens.map(({ device_token }) => ({
            notification: {
                title,
                body
            },
            data,
            token: device_token
        }));

        const response = await messaging.sendAll(messages);
        
        return {
            success: true,
            successCount: response.successCount,
            failureCount: response.failureCount
        };
    } catch (error) {
        console.error('Notification error:', error);
        return { success: false, error: error.message };
    }
};

exports.sendToMultipleUsers = async (userIds, title, body, data = {}) => {
    try {
        const { data: tokens } = await supabase
            .from('push_tokens')
            .select('device_token')
            .in('user_id', userIds);

        if (!tokens || tokens.length === 0) {
            return { success: false, message: 'No FCM tokens found' };
        }

        const message = {
            notification: { title, body },
            data,
            tokens: tokens.map(t => t.device_token)
        };

        const response = await messaging.sendMulticast(message);
        
        return {
            success: true,
            successCount: response.successCount,
            failureCount: response.failureCount
        };
    } catch (error) {
        console.error('Bulk notification error:', error);
        return { success: false, error: error.message };
    }
};

exports.updateFcmToken = async (req, res) => {
    try {
        const { token } = req.body;
        const userId = req.user.user_id;

        await supabase
            .from('push_tokens')
            .upsert({
                user_id: userId,
                device_token: token,
                device_type: 'android'
            });

        res.json({ success: true, message: 'FCM token updated' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
```

### Update Event/Announcement Controllers

**File**: `/backend/src/controllers/announcementController.js`

Add notification after creating announcement:

```javascript
const { sendToMultipleUsers } = require('./notificationController');

exports.createAnnouncement = async (req, res) => {
    try {
        // ... existing announcement creation code ...

        // Send push notifications to all club members
        if (clubId) {
            const { data: members } = await supabase
                .from('club_members')
                .select('user_id')
                .eq('club_id', clubId);

            const userIds = members.map(m => m.user_id);
            
            await sendToMultipleUsers(
                userIds,
                announcement.title,
                announcement.content,
                {
                    type: 'announcement',
                    announcement_id: announcement.announcement_id
                }
            );
        }

        res.json({ success: true, announcement });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
```

### Add Routes

**File**: `/backend/src/routes/authRoutes.js`

```javascript
const { updateFcmToken } = require('../controllers/notificationController');

router.post('/fcm-token', authenticateToken, updateFcmToken);
```

---

## 5. Notification Triggers

### Event Creation
```javascript
// When event is created
await sendToMultipleUsers(
    clubMemberIds,
    `New Event: ${eventName}`,
    `${clubName} is organizing an event on ${startTime}`,
    { type: 'event', event_id: eventId }
);
```

### Event Reminder (24 hours before)
```javascript
// Scheduled job
await sendToMultipleUsers(
    registeredUserIds,
    `Event Reminder: ${eventName}`,
    `Event starts tomorrow at ${startTime}`,
    { type: 'event_reminder', event_id: eventId }
);
```

### Announcement
```javascript
// When announcement is created
await sendToMultipleUsers(
    clubMemberIds,
    announcement.title,
    announcement.content,
    { type: 'announcement', announcement_id: announcementId }
);
```

### Join Request Approved
```javascript
// When join request is approved
await sendNotification(
    userId,
    `Welcome to ${clubName}!`,
    `Your request to join ${clubName} has been approved`,
    { type: 'club_join', club_id: clubId }
);
```

---

## 6. Testing

### Test with Firebase Console

1. Go to Firebase Console → Cloud Messaging
2. Click "Send test message"
3. Enter your device FCM token
4. Send notification

### Get FCM Token in App

Add to your ViewModel:

```kotlin
import com.google.firebase.messaging.FirebaseMessaging

FirebaseMessaging.getInstance().token.addOnCompleteListener { task ->
    if (task.isSuccessful) {
        val token = task.result
        Log.d("FCM", "Token: $token")
        // Send to backend
        viewModelScope.launch {
            repository.updateFcmToken(token)
        }
    }
}
```

---

## 7. Production Considerations

1. **Error Handling**: Remove invalid tokens from database
2. **Rate Limiting**: Implement notification throttling
3. **User Preferences**: Allow users to configure notification settings
4. **Analytics**: Track notification delivery and open rates
5. **Localization**: Support multiple languages
6. **Rich Notifications**: Add images and action buttons

---

## 📋 Checklist

- [ ] Create Firebase project
- [ ] Add Android app and download google-services.json
- [ ] Update build.gradle files
- [ ] Implement FCM service
- [ ] Update AndroidManifest.xml
- [ ] Add backend Firebase Admin SDK
- [ ] Create notification controller
- [ ] Add FCM token update endpoint
- [ ] Integrate notifications in event/announcement creation
- [ ] Test notifications
- [ ] Deploy to production

---

**Status**: Ready for implementation. Estimated time: 2-3 hours.
