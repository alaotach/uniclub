package com.alaotach.uniclub.ui.leaderboard

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.alaotach.uniclub.data.model.LeaderboardEntry
import com.alaotach.uniclub.data.repository.UniClubRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class LeaderboardUiState(
    val entries: List<LeaderboardEntry> = emptyList(),
    val myRank: Int? = null,
    val myEntry: LeaderboardEntry? = null,
    val loading: Boolean = false,
    val error: String? = null,
    val selectedType: LeaderboardType = LeaderboardType.OVERALL
)

enum class LeaderboardType {
    OVERALL, MONTHLY, WEEKLY
}

@HiltViewModel
class LeaderboardViewModel @Inject constructor(
    private val repository: UniClubRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(LeaderboardUiState())
    val uiState: StateFlow<LeaderboardUiState> = _uiState.asStateFlow()

    init {
        loadLeaderboard()
    }

    fun loadLeaderboard(type: LeaderboardType = LeaderboardType.OVERALL) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(
                loading = true,
                selectedType = type
            )

            val timeFilter = when (type) {
                LeaderboardType.OVERALL -> null
                LeaderboardType.MONTHLY -> "month"
                LeaderboardType.WEEKLY -> "week"
            }

            repository.getLeaderboard(timeFilter).fold(
                onSuccess = { entries ->
                    // Find current user's position
                    val myEntry = entries.find { it.isCurrentUser }
                    val myRank = myEntry?.let { entries.indexOf(it) + 1 }

                    _uiState.value = _uiState.value.copy(
                        entries = entries,
                        myRank = myRank,
                        myEntry = myEntry,
                        loading = false,
                        error = null
                    )
                },
                onFailure = { throwable ->
                    _uiState.value = _uiState.value.copy(
                        loading = false,
                        error = throwable.message ?: "Failed to load leaderboard"
                    )
                }
            )
        }
    }
}
