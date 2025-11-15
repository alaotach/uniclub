package com.alaotach.uniclub.ui.profile

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.alaotach.uniclub.data.model.AttendanceRecord
import com.alaotach.uniclub.data.model.User
import com.alaotach.uniclub.data.repository.UniClubRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class ProfileUiState(
    val user: User? = null,
    val attendanceHistory: List<AttendanceRecord> = emptyList(),
    val totalEvents: Int = 0,
    val totalPoints: Int = 0,
    val clubsJoined: Int = 0,
    val loading: Boolean = false,
    val error: String? = null
)

@HiltViewModel
class ProfileViewModel @Inject constructor(
    private val repository: UniClubRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(ProfileUiState())
    val uiState: StateFlow<ProfileUiState> = _uiState.asStateFlow()

    init {
        loadProfile()
    }

    fun loadProfile() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(loading = true)

            // Load user profile
            repository.getCurrentUser().fold(
                onSuccess = { user ->
                    _uiState.value = _uiState.value.copy(
                        user = user,
                        totalPoints = user.totalPoints ?: 0,
                        loading = false
                    )
                    loadAttendanceHistory()
                },
                onFailure = { throwable ->
                    _uiState.value = _uiState.value.copy(
                        loading = false,
                        error = throwable.message ?: "Failed to load profile"
                    )
                }
            )
        }
    }

    private fun loadAttendanceHistory() {
        viewModelScope.launch {
            repository.getMyAttendanceHistory().fold(
                onSuccess = { records ->
                    _uiState.value = _uiState.value.copy(
                        attendanceHistory = records,
                        totalEvents = records.size
                    )
                },
                onFailure = { /* Ignore error for attendance */ }
            )
        }
    }

    fun logout() {
        viewModelScope.launch {
            repository.logout()
        }
    }

    fun updateProfile(fullName: String, phone: String) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(loading = true)

            repository.updateProfile(fullName, phone).fold(
                onSuccess = {
                    loadProfile()
                },
                onFailure = { throwable ->
                    _uiState.value = _uiState.value.copy(
                        loading = false,
                        error = throwable.message ?: "Failed to update profile"
                    )
                }
            )
        }
    }
}
