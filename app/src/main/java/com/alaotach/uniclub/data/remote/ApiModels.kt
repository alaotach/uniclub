package com.alaotach.uniclub.data.remote

import kotlinx.serialization.Serializable
import com.alaotach.uniclub.data.model.*

@Serializable
data class ApiResponse<T>(
    val success: Boolean,
    val message: String? = null,
    val data: T? = null,
    val errors: List<ValidationError>? = null
)

@Serializable
data class ValidationError(
    val msg: String,
    val param: String? = null,
    val location: String? = null
)

@Serializable
data class LoginRequest(
    val email: String,
    val password: String
)

@Serializable
data class RegisterRequest(
    val email: String,
    val password: String,
    val full_name: String,
    val roll_number: String,
    val batch_year: Int,
    val department: String,
    val cgpa: Double? = null,
    val phone: String? = null,
    val linkedin_url: String? = null
)

@Serializable
data class AuthResponse(
    val user: User,
    val token: String,
    val roles: List<UserRole>? = null
)

@Serializable
data class UserRole(
    val roles: RoleInfo,
    val clubs: ClubInfo? = null
)

@Serializable
data class RoleInfo(
    val role_name: String,
    val role_level: Int
)

@Serializable
data class ClubInfo(
    val club_name: String
)

@Serializable
data class EventRequest(
    val club_id: String,
    val event_name: String,
    val event_type: String,
    val description: String? = null,
    val venue: String? = null,
    val start_time: String,
    val end_time: String,
    val max_participants: Int? = null,
    val registration_deadline: String? = null
)

@Serializable
data class AttendanceRequest(
    val qr_code_data: String,
    val device_id: String? = null,
    val latitude: Double? = null,
    val longitude: Double? = null
)

@Serializable
data class JoinClubRequest(
    val message: String? = null
)

@Serializable
data class UserResponse(
    val user: User
)

@Serializable
data class AttendanceHistoryResponse(
    val records: List<AttendanceRecord>
)

@Serializable
data class TransactionsResponse(
    val transactions: List<Transaction>
)

@Serializable
data class LeaderboardResponse(
    val leaderboard: List<LeaderboardEntry>
)
