package com.alaotach.uniclub.data.repository

import com.alaotach.uniclub.data.model.*
import com.alaotach.uniclub.data.remote.*
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.withContext
import kotlinx.coroutines.Dispatchers
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class UniClubRepository @Inject constructor(
    private val apiService: ApiService,
    private val dataStore: DataStore<Preferences>
) {
    
    companion object {
        val TOKEN_KEY = stringPreferencesKey("auth_token")
        val USER_ID_KEY = stringPreferencesKey("user_id")
        val USER_EMAIL_KEY = stringPreferencesKey("user_email")
        val BACKEND_URL_KEY = stringPreferencesKey("backend_url")
    }
    
    // ============ Auth ============
    
    suspend fun login(email: String, password: String): Result<AuthResponse> {
        return try {
            val response = apiService.login(LoginRequest(email, password))
            if (response.success && response.data != null) {
                saveAuthToken(response.data.token)
                saveUserId(response.data.user.id)
                saveUserEmail(response.data.user.email)
                Result.success(response.data)
            } else {
                Result.failure(Exception(response.message ?: "Login failed"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun register(request: RegisterRequest): Result<AuthResponse> {
        return try {
            val response = apiService.register(request)
            if (response.success && response.data != null) {
                saveAuthToken(response.data.token)
                saveUserId(response.data.user.id)
                saveUserEmail(response.data.user.email)
                Result.success(response.data)
            } else {
                Result.failure(Exception(response.message ?: "Registration failed"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun getProfile(): Result<User> {
        return try {
            val response = apiService.getProfile()
            if (response.success && response.data != null) {
                Result.success(response.data)
            } else {
                Result.failure(Exception(response.message ?: "Failed to fetch profile"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun logout() {
        dataStore.edit { prefs ->
            prefs.clear()
        }
    }
    
    // ============ Clubs ============
    
    suspend fun getAllClubs(category: String? = null): Result<List<Club>> {
        return try {
            val response = apiService.getAllClubs(category = category)
            if (response.success && response.data != null) {
                Result.success(response.data)
            } else {
                Result.failure(Exception(response.message ?: "Failed to fetch clubs"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun getClubById(clubId: String): Result<Club> {
        return try {
            val response = apiService.getClubById(clubId)
            if (response.success && response.data != null) {
                Result.success(response.data)
            } else {
                Result.failure(Exception(response.message ?: "Failed to fetch club"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun joinClub(clubId: String, message: String?): Result<Unit> {
        return try {
            val response = apiService.joinClub(clubId, JoinClubRequest(message))
            if (response.success) {
                Result.success(Unit)
            } else {
                Result.failure(Exception(response.message ?: "Failed to join club"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    // ============ Events ============
    
    suspend fun getAllEvents(
        clubId: String? = null,
        upcoming: Boolean? = true
    ): Result<List<Event>> {
        return try {
            val response = apiService.getAllEvents(clubId = clubId, upcoming = upcoming)
            if (response.success && response.data != null) {
                Result.success(response.data)
            } else {
                Result.failure(Exception(response.message ?: "Failed to fetch events"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun getEventById(eventId: String): Result<Event> {
        return try {
            val response = apiService.getEventById(eventId)
            if (response.success && response.data != null) {
                Result.success(response.data)
            } else {
                Result.failure(Exception(response.message ?: "Failed to fetch event"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun registerForEvent(eventId: String): Result<Unit> {
        return try {
            val response = apiService.registerForEvent(eventId)
            if (response.success) {
                Result.success(Unit)
            } else {
                Result.failure(Exception(response.message ?: "Failed to register"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun markAttendanceWithQr(qrData: String): Result<Map<String, Any>> {
        return try {
            val response = apiService.markAttendanceQR(AttendanceRequest(qr_code_data = qrData))
            if (response.success && response.data != null) {
                Result.success(response.data)
            } else {
                Result.failure(Exception(response.message ?: "Failed to mark attendance"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    // ============ Attendance ============
    
    suspend fun markAttendanceQR(qrData: String): Result<Map<String, Any>> {
        return try {
            val response = apiService.markAttendanceQR(
                AttendanceRequest(qr_code_data = qrData)
            )
            if (response.success && response.data != null) {
                Result.success(response.data)
            } else {
                Result.failure(Exception(response.message ?: "Failed to mark attendance"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    // ============ Announcements ============
    
    suspend fun getAnnouncements(clubId: String? = null): Result<List<Announcement>> {
        return try {
            val response = apiService.getAnnouncements(clubId = clubId)
            if (response.success && response.data != null) {
                Result.success(response.data)
            } else {
                Result.failure(Exception(response.message ?: "Failed to fetch announcements"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    // ============ Leaderboard ============
    
    suspend fun getLeaderboard(timeFilter: String? = null): Result<List<LeaderboardEntry>> = withContext(Dispatchers.IO) {
        try {
            val response = apiService.getLeaderboard()
            if (response.success && response.data != null) {
                Result.success(response.data)
            } else {
                Result.failure(Exception(response.message ?: "Failed to get leaderboard"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getCurrentUser(): Result<User> = withContext(Dispatchers.IO) {
        try {
            val response = apiService.getProfile()
            if (response.success && response.data != null) {
                Result.success(response.data)
            } else {
                Result.failure(Exception(response.message ?: "Failed to get profile"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getMyAttendanceHistory(): Result<List<AttendanceRecord>> = withContext(Dispatchers.IO) {
        try {
            // Assuming backend supports "me" alias
            val response = apiService.getUserAttendance("me")
            if (response.success && response.data != null) {
                Result.success(response.data)
            } else {
                Result.failure(Exception(response.message ?: "Failed to get attendance"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun updateProfile(updates: Map<String, String>): Result<Unit> = withContext(Dispatchers.IO) {
        try {
            apiService.updateProfile(updates)
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // Overload to match UI calls
    suspend fun updateProfile(fullName: String, phone: String): Result<Unit> = withContext(Dispatchers.IO) {
        val updates = mapOf(
            "full_name" to fullName,
            "phone" to phone
        )
        updateProfile(updates)
    }

    suspend fun getClubTransactions(clubId: String): Result<List<Transaction>> = withContext(Dispatchers.IO) {
        try {
            val response = apiService.getClubTransactions(clubId)
            if (response.success && response.data != null) {
                Result.success(response.data)
            } else {
                Result.failure(Exception(response.message ?: "Failed to get transactions"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun createTransaction(
        clubId: String,
        amount: Double,
        type: String,
        category: String,
        description: String
    ): Result<Unit> = withContext(Dispatchers.IO) {
        try {
            val transaction = Transaction(
                id = "",  // Will be generated by server
                clubId = clubId,
                transactionType = type,
                amount = amount,
                category = category,
                description = description,
                transactionDate = java.time.LocalDate.now().toString()
            )
            apiService.createTransaction(transaction)
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    // ============ Local Storage ============
    
    private suspend fun saveAuthToken(token: String) {
        dataStore.edit { prefs ->
            prefs[TOKEN_KEY] = token
        }
    }
    
    private suspend fun saveUserId(userId: String) {
        dataStore.edit { prefs ->
            prefs[USER_ID_KEY] = userId
        }
    }
    
    private suspend fun saveUserEmail(email: String) {
        dataStore.edit { prefs ->
            prefs[USER_EMAIL_KEY] = email
        }
    }
    
    suspend fun saveBackendUrl(url: String) {
        dataStore.edit { prefs ->
            prefs[BACKEND_URL_KEY] = url
        }
    }
    
    fun getAuthToken(): Flow<String?> {
        return dataStore.data.map { prefs ->
            prefs[TOKEN_KEY]
        }
    }
    
    fun getUserId(): Flow<String?> {
        return dataStore.data.map { prefs ->
            prefs[USER_ID_KEY]
        }
    }
    
    fun getBackendUrl(): Flow<String?> {
        return dataStore.data.map { prefs ->
            prefs[BACKEND_URL_KEY]
        }
    }
    
    suspend fun isLoggedIn(): Boolean {
        return getAuthToken().first() != null
    }
}
