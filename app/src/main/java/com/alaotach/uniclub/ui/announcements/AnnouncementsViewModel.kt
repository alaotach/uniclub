package com.alaotach.uniclub.ui.announcements

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.alaotach.uniclub.data.model.Announcement
import com.alaotach.uniclub.data.repository.UniClubRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class AnnouncementsUiState(
    val announcements: List<Announcement> = emptyList(),
    val loading: Boolean = false,
    val error: String? = null,
    val selectedFilter: AnnouncementFilter = AnnouncementFilter.ALL
)

enum class AnnouncementFilter {
    ALL, GENERAL, EVENT, URGENT
}

@HiltViewModel
class AnnouncementsViewModel @Inject constructor(
    private val repository: UniClubRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(AnnouncementsUiState())
    val uiState: StateFlow<AnnouncementsUiState> = _uiState.asStateFlow()

    init {
        loadAnnouncements()
    }

    fun loadAnnouncements(filter: AnnouncementFilter = AnnouncementFilter.ALL) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(
                loading = true,
                selectedFilter = filter
            )

            repository.getAnnouncements().fold(
                onSuccess = { announcements ->
                    val filtered = when (filter) {
                        AnnouncementFilter.ALL -> announcements
                        AnnouncementFilter.GENERAL -> announcements.filter { it.type == "general" }
                        AnnouncementFilter.EVENT -> announcements.filter { it.type == "event" }
                        AnnouncementFilter.URGENT -> announcements.filter { it.priority == "high" }
                    }
                    _uiState.value = _uiState.value.copy(
                        announcements = filtered,
                        loading = false,
                        error = null
                    )
                },
                onFailure = { throwable ->
                    _uiState.value = _uiState.value.copy(
                        loading = false,
                        error = throwable.message ?: "Failed to load announcements"
                    )
                }
            )
        }
    }
}
