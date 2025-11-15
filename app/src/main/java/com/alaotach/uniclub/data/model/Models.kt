package com.alaotach.uniclub.data.model

import kotlinx.serialization.Serializable
import kotlinx.serialization.SerialName

@Serializable
data class User(
    @SerialName("id") val id: String,
    @SerialName("email") val email: String,
    @SerialName("full_name") val fullName: String,
    @SerialName("roll_number") val rollNumber: String,
    @SerialName("batch_year") val batchYear: Int,
    @SerialName("department") val department: String,
    @SerialName("cgpa") val cgpa: Double? = null,
    @SerialName("phone") val phone: String? = null,
    @SerialName("profile_photo_url") val profilePhotoUrl: String? = null,
    @SerialName("linkedin_url") val linkedinUrl: String? = null,
    @SerialName("is_email_verified") val isEmailVerified: Boolean = false,
    @SerialName("is_active") val isActive: Boolean = true,
    @SerialName("total_points") val totalPoints: Int? = null
)

@Serializable
data class Club(
    @SerialName("id") val id: String,
    @SerialName("club_name") val clubName: String,
    @SerialName("club_code") val clubCode: String,
    @SerialName("category") val category: String,
    @SerialName("description") val description: String? = null,
    @SerialName("logo_url") val logoUrl: String? = null,
    @SerialName("purpose") val purpose: String? = null,
    @SerialName("is_approved") val isApproved: Boolean = false,
    @SerialName("is_active") val isActive: Boolean = true,
    @SerialName("established_date") val establishedDate: String? = null,
    @SerialName("compliance_score") val complianceScore: Int = 0
){
    // Backwards-compat alias properties for UI using snake_case
    val logo_url: String?
        get() = this.logoUrl
    val club_name: String
        get() = this.clubName
}

@Serializable
data class Event(
    @SerialName("id") val id: String,
    @SerialName("club_id") val clubId: String,
    @SerialName("event_name") val eventName: String,
    @SerialName("event_type") val eventType: String,
    @SerialName("description") val description: String? = null,
    @SerialName("venue") val venue: String? = null,
    @SerialName("start_time") val startTime: String,
    @SerialName("end_time") val endTime: String,
    @SerialName("max_participants") val maxParticipants: Int? = null,
    @SerialName("registration_deadline") val registrationDeadline: String? = null,
    @SerialName("event_status") val eventStatus: String,
    @SerialName("qr_code_data") val qrCodeData: String? = null,
    @SerialName("banner_url") val bannerUrl: String? = null,
    @SerialName("created_at") val createdAt: String
){
    // Backwards-compat alias properties for UI using snake_case
    val banner_url: String?
        get() = this.bannerUrl
    val event_name: String
        get() = this.eventName
    val event_type: String
        get() = this.eventType
    val start_time: String
        get() = this.startTime
    val event_status: String
        get() = this.eventStatus
}

@Serializable
data class Announcement(
    @SerialName("id") val id: String,
    @SerialName("club_id") val clubId: String? = null,
    @SerialName("title") val title: String,
    @SerialName("content") val content: String,
    @SerialName("announcement_type") val announcementType: String,
    @SerialName("target_audience") val targetAudience: String = "all",
    @SerialName("is_pinned") val isPinned: Boolean = false,
    // Some UIs expect createdAt; backend uses posted_at
    @SerialName("posted_at") val createdAt: String,
    @SerialName("expires_at") val expiresAt: String? = null,
    // Optional fields that may be present in responses
    @SerialName("priority") val priority: String? = null,
    @SerialName("attachments") val attachments: List<String>? = null,
    @SerialName("club_name") val clubName: String? = null
){
    // Alias for UI expecting `type`
    val type: String
        get() = this.announcementType
}

@Serializable
data class LeaderboardEntry(
    @SerialName("user_id") val userId: String,
    @SerialName("full_name") val fullName: String,
    @SerialName("total_points") val totalPoints: Int,
    @SerialName("rank") val rank: Int,
    @SerialName("events_attended") val eventsAttended: Int = 0,
    @SerialName("clubs_joined") val clubsJoined: Int = 0,
    @SerialName("is_current_user") val isCurrentUser: Boolean = false
)

@Serializable
data class AttendanceRecord(
    @SerialName("attendance_id") val attendanceId: String,
    @SerialName("event_id") val eventId: String,
    @SerialName("event_name") val eventName: String,
    @SerialName("club_name") val clubName: String?,
    @SerialName("marked_at") val markedAt: String,
    @SerialName("scan_type") val scanType: String,
    @SerialName("points_awarded") val pointsAwarded: Int
)

@Serializable
data class Transaction(
    @SerialName("id") val id: String,
    @SerialName("club_id") val clubId: String,
    @SerialName("event_id") val eventId: String? = null,
    @SerialName("transaction_type") val transactionType: String,
    @SerialName("category") val category: String = "General",
    @SerialName("amount") val amount: Double,
    @SerialName("description") val description: String,
    @SerialName("transaction_date") val transactionDate: String,
    @SerialName("status") val status: String = "pending"
)

@Serializable
data class ClubBudget(
    @SerialName("club_id") val clubId: String,
    @SerialName("academic_year") val academicYear: String,
    @SerialName("allocated_budget") val allocatedBudget: Double = 0.0,
    @SerialName("current_balance") val currentBalance: Double = 0.0,
    @SerialName("total_income") val totalIncome: Double = 0.0,
    @SerialName("total_expense") val totalExpense: Double = 0.0
)
