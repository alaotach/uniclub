package com.alaotach.uniclub.ui.events

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.alaotach.uniclub.data.model.Event
import com.alaotach.uniclub.data.repository.UniClubRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class EventsUiState(
    val events: List<Event> = emptyList(),
    val isLoading: Boolean = false,
    val error: String? = null,
    val filter: EventFilter = EventFilter.UPCOMING
)

enum class EventFilter {
    UPCOMING, ALL, MY_EVENTS
}

@HiltViewModel
class EventsViewModel @Inject constructor(
    private val repository: UniClubRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(EventsUiState())
    val uiState: StateFlow<EventsUiState> = _uiState.asStateFlow()

    init {
        loadEvents()
    }

    fun loadEvents(filter: EventFilter = EventFilter.UPCOMING) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, error = null, filter = filter)
            
            val upcoming = when (filter) {
                EventFilter.UPCOMING -> true
                EventFilter.ALL -> null
                EventFilter.MY_EVENTS -> null // TODO: Filter by user registration
            }
            
            val result = repository.getAllEvents(upcoming = upcoming)
            
            result.fold(
                onSuccess = { events ->
                    _uiState.value = _uiState.value.copy(
                        events = events,
                        isLoading = false
                    )
                },
                onFailure = { error ->
                    _uiState.value = _uiState.value.copy(
                        isLoading = false,
                        error = error.message ?: "Failed to load events"
                    )
                }
            )
        }
    }

    fun registerForEvent(eventId: String) {
        viewModelScope.launch {
            val result = repository.registerForEvent(eventId)
            result.fold(
                onSuccess = {
                    // Show success message
                    loadEvents(_uiState.value.filter)
                },
                onFailure = { error ->
                    _uiState.value = _uiState.value.copy(
                        error = error.message ?: "Failed to register"
                    )
                }
            )
        }
    }

    fun clearError() {
        _uiState.value = _uiState.value.copy(error = null)
    }
}
