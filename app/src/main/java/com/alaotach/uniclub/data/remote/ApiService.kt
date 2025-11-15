package com.alaotach.uniclub.data.remote

import com.alaotach.uniclub.data.model.*
import retrofit2.http.*

interface ApiService {
    
    // ============ Authentication ============
    @POST("auth/register")
    suspend fun register(@Body request: RegisterRequest): ApiResponse<AuthResponse>
    
    @POST("auth/login")
    suspend fun login(@Body request: LoginRequest): ApiResponse<AuthResponse>
    
    @GET("auth/profile")
    suspend fun getProfile(): ApiResponse<User>
    
    @PUT("auth/profile")
    suspend fun updateProfile(@Body updates: Map<String, String>): ApiResponse<User>
    
    @POST("auth/request-password-reset")
    suspend fun requestPasswordReset(@Body email: Map<String, String>): ApiResponse<Unit>
    
    // ============ Clubs ============
    @GET("clubs")
    suspend fun getAllClubs(
        @Query("category") category: String? = null,
        @Query("is_active") isActive: Boolean? = true
    ): ApiResponse<List<Club>>
    
    @GET("clubs/{id}")
    suspend fun getClubById(@Path("id") clubId: String): ApiResponse<Club>
    
    @POST("clubs/{clubId}/join")
    suspend fun joinClub(
        @Path("clubId") clubId: String,
        @Body request: JoinClubRequest
    ): ApiResponse<Unit>
    
    @GET("clubs/{clubId}/stats")
    suspend fun getClubStats(@Path("clubId") clubId: String): ApiResponse<Map<String, Any>>
    
    // ============ Events ============
    @GET("events")
    suspend fun getAllEvents(
        @Query("club_id") clubId: String? = null,
        @Query("event_type") eventType: String? = null,
        @Query("event_status") eventStatus: String? = null,
        @Query("upcoming") upcoming: Boolean? = null
    ): ApiResponse<List<Event>>
    
    @GET("events/{id}")
    suspend fun getEventById(@Path("id") eventId: String): ApiResponse<Event>
    
    @POST("events")
    suspend fun createEvent(@Body request: EventRequest): ApiResponse<Event>
    
    @POST("events/{eventId}/register")
    suspend fun registerForEvent(@Path("eventId") eventId: String): ApiResponse<Unit>
    
    @GET("events/{eventId}/statistics")
    suspend fun getEventStatistics(@Path("eventId") eventId: String): ApiResponse<Map<String, Any>>
    
    // ============ Attendance ============
    @POST("attendance/qr-scan")
    suspend fun markAttendanceQR(@Body request: AttendanceRequest): ApiResponse<Map<String, Any>>
    
    @GET("attendance/users/{userId}")
    suspend fun getUserAttendance(
        @Path("userId") userId: String
    ): ApiResponse<List<AttendanceRecord>>
    
    @GET("attendance/events/{eventId}")
    suspend fun getEventAttendance(@Path("eventId") eventId: String): ApiResponse<List<AttendanceRecord>>
    
    // ============ Announcements ============
    @GET("announcements")
    suspend fun getAnnouncements(
        @Query("club_id") clubId: String? = null,
        @Query("announcement_type") type: String? = null
    ): ApiResponse<List<Announcement>>
    
    @GET("announcements/{id}")
    suspend fun getAnnouncementById(@Path("id") announcementId: String): ApiResponse<Announcement>
    
    @POST("announcements")
    suspend fun createAnnouncement(@Body announcement: Announcement): ApiResponse<Announcement>
    
    // ============ Transactions ============
    @GET("transactions/clubs/{clubId}")
    suspend fun getClubTransactions(
        @Path("clubId") clubId: String,
        @Query("status") status: String? = null,
        @Query("transaction_type") type: String? = null,
        @Query("academic_year") academicYear: String? = null
    ): ApiResponse<List<Transaction>>
    
    @GET("transactions/clubs/{clubId}/budget")
    suspend fun getClubBudget(
        @Path("clubId") clubId: String,
        @Query("academic_year") academicYear: String? = null
    ): ApiResponse<ClubBudget>
    
    @POST("transactions")
    suspend fun createTransaction(@Body transaction: Transaction): ApiResponse<Transaction>
    
    // ============ Leaderboard ============
    @GET("leaderboard/users")
    suspend fun getLeaderboard(): ApiResponse<List<LeaderboardEntry>>
    
    @GET("leaderboard/users/{userId}/points")
    suspend fun getUserPoints(@Path("userId") userId: String): ApiResponse<Map<String, Any>>
    
    @GET("leaderboard/clubs")
    suspend fun getClubLeaderboard(): ApiResponse<List<Map<String, Any>>>
    
    // ============ Admin ============
    @GET("admin/analytics")
    suspend fun getAnalytics(): ApiResponse<Map<String, Any>>
    
    @GET("admin/proposals")
    suspend fun getPendingProposals(): ApiResponse<List<Any>>
}
